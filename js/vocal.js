// Vocal : débloqué en silence quand on se connaît assez.
let micro = null; // enregistrement en cours
let annonce = null; // discussion dont le déblocage a été vu

function avis(texte) {
  $('alerte').textContent = texte;
  setTimeout(() => { if ($('alerte').textContent === texte) $('alerte').textContent = ''; }, 4000);
}

async function vocalOuvert() {
  const chat = actuel;
  if (!chat || chat.parti) return false;
  const { data } = await db.rpc('vocal_ouvert', { p_discussion: chat.d.discussion_id });
  return chat === actuel && data === true;
}

async function verifierVocal() {
  const chat = actuel;
  if (!chat || annonce === chat || !(await vocalOuvert()) || annonce === chat) return;
  annonce = chat;
  avis('Vous vous connaissez mieux : vocal débloqué.');
}

async function ajouterLecteur(bulle, id) {
  const audio = document.createElement('audio');
  audio.controls = true;
  audio.onclick = (e) => e.stopPropagation();
  bulle.append(audio);
  const { data } = await db.from('vocaux').select('son').eq('message_id', id).single();
  if (data) audio.src = data.son;
}

function arreterVocal() {
  if (micro && micro.state === 'recording') micro.stop();
}

$('vocal').onclick = async () => {
  if (micro) return arreterVocal();
  const chat = actuel;
  if (!chat || chat.parti) return;
  if (!(await vocalOuvert())) return avis('Vous ne vous connaissez pas encore assez pour ça. Continuez à discuter et à jouer.');
  let flux;
  try {
    flux = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    return avis('Autorise le micro pour envoyer un vocal.');
  }
  if (chat !== actuel || micro) return flux.getTracks().forEach((t) => t.stop());
  const options = { audioBitsPerSecond: 24000 };
  if (MediaRecorder.isTypeSupported('audio/mp4')) options.mimeType = 'audio/mp4'; // lisible sur iPhone
  const enregistreur = micro = new MediaRecorder(flux, options);
  const morceaux = [];
  const limite = setTimeout(arreterVocal, 30000);
  enregistreur.ondataavailable = (e) => morceaux.push(e.data);
  enregistreur.onstop = () => {
    clearTimeout(limite);
    flux.getTracks().forEach((t) => t.stop());
    micro = null;
    $('vocal').textContent = '🎤 Vocal';
    if (chat !== actuel || chat.parti) return;
    const lecteur = new FileReader();
    lecteur.onload = async () => {
      const { error } = await db.rpc('envoyer_vocal', { p_discussion: chat.d.discussion_id, p_son: lecteur.result });
      if (error) avis(error.message);
    };
    lecteur.readAsDataURL(new Blob(morceaux, { type: enregistreur.mimeType }));
  };
  enregistreur.start();
  $('vocal').textContent = '⏹ Envoyer le vocal';
};

// Points des jeux : on les signale à la base quand une manche se termine
const dessinerJeu = dessiner;
dessiner = function () {
  const cle = J.fini ? 'fin'
    : J.jeu === 'verite' && J.phase === 'revele' ? 'r' + J.tour
    : J.jeu === 'questions' && Object.keys(J.choix).length === 2 ? 'q' + J.n : null;
  if (cle && J.compte !== cle && actuel) {
    J.compte = cle;
    db.rpc('points_jeu', { p_discussion: actuel.d.discussion_id, p_jeu: J.jeu }).then(verifierVocal);
  }
  dessinerJeu();
};
