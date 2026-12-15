// La discussion : messages en direct et départ de l'inconnu.
let actuel = null; // { d, canal, vus, parti, minuterie }

function ajouter(texte, classe) {
  const el = document.createElement('div');
  el.className = classe;
  el.textContent = texte;
  $('messages').append(el);
  $('messages').scrollTop = $('messages').scrollHeight;
}

function partir() {
  if (!actuel || actuel.parti) return;
  actuel.parti = true;
  fermerJeu();
  fermerBarre();
  ajouter(`${actuel.d.son_pseudo} a quitté la discussion`, 'note');
  $('texte').disabled = $('envoyer').disabled = true; // le texte tapé reste
}

const REACTIONS = ['😂','❤️','🔥','🌶️','👏🏾','💀'];

function recevoir(chat, m) {
  if (chat !== actuel) return;
  if (chat.vus.has(m.id)) return afficherReactions(chat.vus.get(m.id), m);
  if (m.auteur === 0) { chat.vus.set(m.id, null); return partir(); }

  const el = document.createElement('div');
  el.className = m.auteur === chat.d.moi ? 'bulle moi' : 'bulle';
  const cite = chat.vus.get(m.reponse_a);
  if (cite) {
    const q = document.createElement('span');
    q.className = 'cite';
    q.textContent = cite.texte;
    el.append(q);
  }
  const reac = document.createElement('span');
  reac.className = 'reac';
  if (m.vocal) ajouterLecteur(el, m.id);
  else el.append(document.createTextNode(m.contenu));
  el.append(reac);
  verifierVocal();
  el.onclick = () => choisir(chat, m.id);

  const msg = { el, reac, texte: m.contenu, reactions: {} };
  chat.vus.set(m.id, msg);
  $('messages').append(el);
  afficherReactions(msg, m);
  $('messages').scrollTop = $('messages').scrollHeight;
}

function afficherReactions(msg, m) {
  if (!msg) return;
  msg.reactions = m.reactions || {};
  msg.reac.textContent = Object.values(msg.reactions).join(' ');
}

function fermerBarre() {
  $('barre').hidden = true;
  document.querySelector('.bulle.choisie')?.classList.remove('choisie');
}

function annulerReponse() {
  if (actuel) actuel.reponse = null;
  $('reponse').hidden = true;
}

// Barre de réactions quand on touche un message
function choisir(chat, id) {
  if (chat !== actuel || chat.parti) return;
  fermerBarre();
  const msg = chat.vus.get(id);
  msg.el.classList.add('choisie');
  const bouton = (texte, action) => {
    const b = document.createElement('button');
    b.textContent = texte;
    b.onclick = () => { fermerBarre(); action(); };
    return b;
  };
  $('barre').replaceChildren(
    ...REACTIONS.map((emoji) => bouton(emoji, async () => {
      const retire = msg.reactions[chat.d.moi] === emoji;
      const { error } = await db.rpc('reagir', { p_message: id, p_emoji: retire ? '' : emoji });
      if (error) $('alerte').textContent = error.message;
    })),
    bouton('Répondre', () => {
      chat.reponse = id;
      $('reponse-texte').textContent = msg.texte;
      $('reponse').hidden = false;
      $('texte').focus();
    }),
    bouton('✕', () => {})
  );
  $('barre').hidden = false;
}

function ouvrirChat(d) {
  const canal = db.channel('discussion:' + d.discussion_id, { config: { presence: { key: String(d.moi) } } });
  const chat = actuel = { d, canal, vus: new Map(), reponse: null, parti: false };
  const lui = String(3 - d.moi);

  // Si l'autre ferme sa page, il disparaît du canal
  const surveiller = () => {
    clearTimeout(chat.minuterie);
    chat.minuterie = setTimeout(() => {
      if (chat === actuel && !canal.presenceState()[lui]) partir();
    }, 12000);
  };

  $('accueil').hidden = true;
  $('chat').hidden = false;
  $('lui').textContent = d.son_pseudo;
  $('moi').textContent = 'Inconnu·e';
  $('messages').replaceChildren();
  fermerBarre();
  annulerReponse();
  fermerJeu();
  $('alerte').textContent = $('texte').value = '';
  $('motifs').hidden = $('emojis').hidden = true;
  $('texte').disabled = $('envoyer').disabled = false;
  ajouter('Vous êtes connectés. Dis bonjour !', 'note');

  canal
    .on('broadcast', { event: 'jeu' }, ({ payload }) => jeuRecu(chat, payload))
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'discussion_id=eq.' + d.discussion_id },
      (p) => recevoir(chat, p.new))
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages', filter: 'discussion_id=eq.' + d.discussion_id },
      (p) => recevoir(chat, p.new))
    .on('presence', { event: 'leave' }, surveiller)
    .subscribe(async (etat) => {
      if (etat !== 'SUBSCRIBED') return;
      await canal.track({});
      surveiller();
      // rattrape les messages arrivés pendant la connexion
      const { data } = await db.from('messages').select('*').eq('discussion_id', d.discussion_id).order('id');
      (data || []).forEach((m) => recevoir(chat, m));
    });
}

async function fermerChat() {
  if (!actuel) return;
  clearTimeout(actuel.minuterie);
  const { canal } = actuel;
  actuel = null;
  arreterVocal();
  await db.removeChannel(canal);
}

async function envoyer() {
  const texte = $('texte').value.trim();
  if (!texte || !actuel || actuel.parti) return;
  $('texte').value = '';
  const reponse = actuel.reponse;
  annulerReponse();
  const { error } = await db.rpc('envoyer_message', { p_discussion: actuel.d.discussion_id, p_texte: texte, p_reponse: reponse });
  $('alerte').textContent = error ? error.message : '';
  if (error && !$('texte').value) $('texte').value = texte;
}

$('envoyer').onclick = envoyer;
$('reponse-annuler').onclick = annulerReponse;
$('texte').onkeydown = (e) => { if (e.key === 'Enter') envoyer(); };
