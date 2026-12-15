// Les 5 jeux. Les deux téléphones s'échangent les coups en direct.
const NOMS = { morpion:'Morpion', pfc:'Pierre-feuille-ciseaux', questions:'Questions fun', verite:'2 vérités, 1 mensonge', memoire:'Mémoire' };
const CHOIX = [['Alloco','Attiéké'],['Perdre ton téléphone','Perdre ton chargeur'],['Toujours en avance','Toujours en retard'],['Zémidjan sous la pluie','Marcher sous le soleil'],['Danser devant tous','Chanter devant tous'],['Mangue','Ananas'],['Brochettes','Poisson braisé'],['Bissap','Jus de gingembre'],['Plage','Montagne'],['Appeler','Écrire'],['Fou rire de 3 heures','Hoquet de 3 jours'],['Ton historique lu par tous','Ta dernière discussion lue par tous'],['Un premier baiser sous la pluie','Un premier baiser devant la famille'],['Draguer en premier','Te faire draguer'],['Jaloux mais drôle','Calme mais distant']];
const LIBRES = ['Le surnom le plus ridicule qu’on t’ait donné ?','La chanson que tu chantes sous la douche ?','Ton talent le plus inutile ?','Si tu étais un plat, lequel ?','Ton excuse préférée pour arriver en retard ?','Ta pire habitude du matin ?','Ta plus grosse peur ridicule ?','Que ferais-tu avec 10 000 F en une heure ?','Ta plus belle bêtise d’enfance ?','Le compliment que tu aimerais entendre ?','La sauce que tu mettrais sur tout ?','Ce qui t’énerve pour rien ?','Ta pire technique de drague ?','Ce qui te fait craquer chez quelqu’un ?','Ton plus gros râteau, en une phrase ?'];
const PFC = { pierre:'🪨', feuille:'📄', ciseaux:'✂️' };
const LIGNES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const LIEN = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|fr|io|net|org|bj|me|gg)\b)/i;
let J = null;      // partie en cours
let propose = null; // mon invitation en attente

const melanger = (liste) => [...liste].sort(() => Math.random() - 0.5);
const moi = () => actuel.d.moi;
const nom = (s) => (s === moi() ? 'Toi' : actuel.d.son_pseudo);
const envoi = (p) => actuel.canal.send({ type:'broadcast', event:'jeu', payload:p });
const jouer = (c) => { envoi({ t:'coup', c }); coup(c, moi()); };

function donnees(jeu) {
  const images = ['🌶️','🥭','🥁','🛵','🍲','🌴','🐔','🍌'];
  return { debut: 1 + Math.floor(Math.random() * 2),
    cartes: jeu === 'memoire' ? melanger([...images, ...images]) : null,
    ordre: jeu === 'questions' ? melanger([...Array(CHOIX.length + LIBRES.length).keys()]) : null };
}

function el(tag, texte, classe, clic) {
  const e = document.createElement(tag);
  e.textContent = texte;
  if (classe) e.className = classe;
  if (clic) e.onclick = clic;
  return e;
}
function panneau(titre, ...contenu) {
  $('jeu').replaceChildren(el('h2', titre), ...contenu);
  $('jeu').hidden = false;
}
function fermerJeu() { J = propose = null; $('jeu').hidden = true; }

function demarrer(jeu, data, score = { 1:0, 2:0 }, n = 0) {
  propose = null;
  J = { jeu, score, fini:false, tour:data.debut, data, g:Array(9).fill(0), choix:{}, ouvertes:[], pris:{}, phase:'ecrire', n };
  dessiner();
}

function jeuRecu(chat, p) {
  if (chat !== actuel || chat.parti) return;
  if (p.t === 'inviter' && NOMS[p.jeu]) {
    if (propose && moi() === 1) return; // invitations croisées
    panneau(`${actuel.d.son_pseudo} propose : ${NOMS[p.jeu]}`,
      el('button', 'Accepter', '', () => { envoi({ t:'accepter', jeu:p.jeu, data:p.data }); demarrer(p.jeu, p.data); }),
      el('button', 'Pas maintenant', 'discret', () => { envoi({ t:'refuser' }); fermerJeu(); }));
  }
  if (p.t === 'accepter' && propose === p.jeu) demarrer(p.jeu, p.data);
  if (p.t === 'refuser') { fermerJeu(); $('alerte').textContent = 'Pas pour le moment.'; setTimeout(() => { $('alerte').textContent = ''; }, 2500); }
  if (p.t === 'rejouer' && J) demarrer(J.jeu, p.data, J.score);
  if (p.t === 'coup' && J) coup(p.c, 3 - moi());
  if (p.t === 'quitter') terminer();
}

function terminer() {
  if (J && J.score[1] + J.score[2] > 0) {
    const a = J.score[moi()], b = J.score[3 - moi()];
    ajouter(`${NOMS[J.jeu]}\nToi ${a} · ${b} ${actuel.d.son_pseudo}\n${a > b ? '🏆 Tu gagnes !' : a < b ? '🏆 ' + actuel.d.son_pseudo + ' gagne !' : '🤝 Égalité !'}`, 'score');
  }
  fermerJeu();
}

// Fin d'une comparaison ou d'une paire ratée
function resoudre() {
  if (J.jeu === 'pfc') J.choix = {};
  if (J.jeu === 'memoire') { J.ouvertes = []; J.tour = 3 - J.tour; }
  J.attente = false;
}
function plusTard(ms) {
  const partie = J;
  J.attente = true;
  setTimeout(() => { if (J === partie && J.attente) { resoudre(); dessiner(); } }, ms);
}

function coup(c, s) {
  if (J.attente) resoudre();
  if (J.jeu === 'morpion') {
    if (J.fini || s !== J.tour || J.g[c.i]) return;
    J.g[c.i] = s;
    J.gagne = LIGNES.find((l) => l.every((i) => J.g[i] === s));
    if (J.gagne) J.score[s]++;
    J.fini = !!J.gagne || J.g.every(Boolean);
    J.tour = 3 - s;
  } else if (J.jeu === 'pfc') {
    if (J.fini || J.choix[s] || !PFC[c.c]) return;
    J.choix[s] = c.c;
    const [a, b] = [J.choix[1], J.choix[2]];
    if (a && b) {
      const bat = { pierre:'ciseaux', feuille:'pierre', ciseaux:'feuille' };
      J.manches ??= { 1:0, 2:0 };
      if (a !== b) J.manches[bat[a] === b ? 1 : 2]++;
      const g = [1, 2].find((x) => J.manches[x] === 2);
      if (g) { J.score[g]++; J.fini = true; } else plusTard(1800);
    }
  } else if (J.jeu === 'memoire') {
    if (J.fini || s !== J.tour || J.pris[c.i] || J.ouvertes.includes(c.i)) return;
    J.ouvertes.push(c.i);
    if (J.ouvertes.length === 2) {
      const [x, y] = J.ouvertes;
      if (J.data.cartes[x] === J.data.cartes[y]) {
        J.pris[x] = J.pris[y] = s;
        J.ouvertes = [];
        if (Object.keys(J.pris).length === 16) {
          J.fini = true;
          const paires = (p) => Object.values(J.pris).filter((v) => v === p).length;
          if (paires(1) !== paires(2)) J.score[paires(1) > paires(2) ? 1 : 2]++;
        }
      } else plusTard(1200);
    }
  } else if (J.jeu === 'verite') {
    if (c.phrases && J.phase === 'ecrire' && s === J.tour) {
      if (c.phrases.some((t) => LIEN.test(t))) return;
      J.phrases = c.phrases.map((t) => String(t).slice(0, 120)); J.phase = 'deviner';
    } else if (c.g !== undefined && J.phase === 'deviner' && s !== J.tour) {
      J.devine = c.g; J.phase = 'attente';
      if (J.tour === moi()) return jouer({ m:J.secret });
    } else if (c.m !== undefined && J.phase === 'attente' && s === J.tour) {
      J.mensonge = c.m; J.phase = 'revele';
      J.score[J.devine === c.m ? 3 - J.tour : J.tour]++;
    } else if (c.suite && J.phase === 'revele') {
      J.tour = 3 - J.tour; J.phase = 'ecrire';
    }
  } else if (J.jeu === 'questions') {
    if (c.n !== undefined) { J.n = c.n; J.choix = {}; } else J.choix[s] = c.c;
  }
  dessiner();
}

function dessiner() {
  const contenu = [];
  if (J.jeu !== 'questions') contenu.push(el('p', `Toi ${J.score[moi()]} · ${J.score[3 - moi()]} ${actuel.d.son_pseudo}`));
  const tour = J.tour === moi() ? 'À toi de jouer' : `Au tour de ${actuel.d.son_pseudo}`;

  if (J.jeu === 'morpion') {
    const grille = el('div', '', 'grille trois');
    J.g.forEach((v, i) => grille.append(el('button', v ? (v === J.data.debut ? '❌' : '⭕') : '',
      'case' + (J.gagne?.includes(i) ? ' gagne' : ''), () => jouer({ i }))));
    contenu.push(el('p', J.fini ? (J.gagne ? `${nom(J.g[J.gagne[0]])} : gagné !` : 'Match nul') : tour), grille);
  } else if (J.jeu === 'pfc') {
    const a = J.choix[moi()], b = J.choix[3 - moi()];
    const m = J.manches || { 1:0, 2:0 };
    contenu.push(el('p', `Manches ${m[moi()]} · ${m[3 - moi()]}`),
      el('div', `${a ? PFC[a] : '✊'}  VS  ${a && b ? PFC[b] : '✊'}`, a && b ? 'mains pop' : 'mains'));
    if (!a && !J.fini) Object.keys(PFC).forEach((k) => contenu.push(el('button', `${PFC[k]} ${k}`, '', () => jouer({ c:k }))));
    else if (!b) contenu.push(el('p', `${actuel.d.son_pseudo} choisit…`));
  } else if (J.jeu === 'memoire') {
    const grille = el('div', '', 'grille quatre');
    J.data.cartes.forEach((image, i) => grille.append(el('button', J.pris[i] || J.ouvertes.includes(i) ? image : '❔',
      'case' + (J.pris[i] ? ' gagne' : ''), () => { if (!J.attente) jouer({ i }); })));
    contenu.push(el('p', J.fini ? 'Terminé !' : tour), grille);
  } else if (J.jeu === 'verite') {
    const auteur = J.tour === moi();
    if (J.phase === 'ecrire' && auteur) {
      const champs = [0, 1, 2].map((i) => Object.assign(el('input', ''), { placeholder:`Phrase ${i + 1}`, maxLength:120 }));
      const faux = el('select', '');
      [0, 1, 2].forEach((i) => faux.append(new Option(`Le mensonge est la phrase ${i + 1}`, i)));
      contenu.push(...champs, faux, el('button', 'Envoyer', '', () => {
        const phrases = champs.map((x) => x.value.trim());
        if (phrases.some((t) => !t || LIEN.test(t))) return;
        J.secret = Number(faux.value);
        jouer({ phrases });
      }));
    } else if (J.phase === 'ecrire') contenu.push(el('p', `${actuel.d.son_pseudo} écrit ses 3 phrases…`));
    else {
      contenu.push(el('p', J.phase === 'revele' ? (J.devine === J.mensonge ? 'Mensonge trouvé !' : 'Raté !') : auteur ? 'Il devine…' : 'Quel est le mensonge ?'));
      J.phrases.forEach((t, i) => contenu.push(el('button', t,
        'large' + (J.phase === 'revele' ? (i === J.mensonge ? ' faux' : ' gagne') : ' discret'),
        () => { if (!auteur && J.phase === 'deviner') jouer({ g:i }); })));
      if (J.phase === 'revele') contenu.push(el('button', 'Manche suivante', '', () => jouer({ suite:true })));
    }
  } else {
    const k = J.data.ordre[J.n % J.data.ordre.length];
    if (k < CHOIX.length) {
      contenu.push(el('p', 'Tu préfères…'));
      CHOIX[k].forEach((t, i) => contenu.push(el('button', t, 'large' + (J.choix[moi()] === i ? ' gagne' : ' discret'), () => jouer({ c:i }))));
      if (J.choix[3 - moi()] !== undefined && J.choix[moi()] !== undefined) contenu.push(el('p', `${actuel.d.son_pseudo} : ${CHOIX[k][J.choix[3 - moi()]] || ''}`));
    } else contenu.push(el('p', LIBRES[k - CHOIX.length]), el('p', 'Répondez dans le chat 👇'));
    contenu.push(el('button', 'Question suivante', '', () => jouer({ n:J.n + 1 })));
  }

  if (J.fini) contenu.push(el('button', 'Rejouer', '', () => { const data = donnees(J.jeu); envoi({ t:'rejouer', data }); demarrer(J.jeu, data, J.score); }));
  contenu.push(el('button', 'Quitter', 'discret', () => { envoi({ t:'quitter' }); terminer(); }));
  panneau(NOMS[J.jeu], ...contenu);
}

$('jeux').onclick = () => {
  if (!actuel || actuel.parti || J) return;
  if (!$('jeu').hidden) return fermerJeu();
  panneau('Choisis un jeu', ...Object.keys(NOMS).map((jeu) => el('button', NOMS[jeu], '', () => {
    propose = jeu;
    envoi({ t:'inviter', jeu, data:donnees(jeu) });
    panneau(NOMS[jeu], el('p', `En attente de ${actuel.d.son_pseudo}…`),
      el('button', 'Annuler', 'discret', () => { envoi({ t:'quitter' }); fermerJeu(); }));
  })));
};
