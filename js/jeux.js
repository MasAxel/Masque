// Les 5 jeux. Les deux téléphones s'échangent les coups en direct.
const NOMS = { morpion:'Morpion', pfc:'Pierre-feuille-ciseaux', questions:'Questions fun', verite:'2 vérités, 1 mensonge', memoire:'Mémoire' };
const TITRES = { morpion:'Morpion contre', pfc:'Pierre-feuille-ciseaux contre', questions:'Questions fun avec', verite:'2 vérités, 1 mensonge avec', memoire:'Mémoire contre' };
// Questions « Tu préfères… » : deux choix chacune (modifiable ici)
const CHOIX = [["manger du piment à chaque repas", "ne plus jamais en manger"], ["le wifi toujours, mais jamais de batterie", "la batterie toujours pleine, mais jamais de wifi"], ["parler uniquement en proverbes", "finir chaque phrase en chantant"], ["un an sans musique", "un an sans réseaux sociaux"], ["perdre ton téléphone", "perdre ton chargeur"], ["l’alloco", "l’attiéké"], ["la pâte rouge", "le riz sauce graine"], ["un fou rire pendant un discours officiel", "trébucher devant tout le monde"], ["toujours arriver en avance", "toujours arriver en retard"], ["grasse matinée tous les jours", "réveil à 5h avec la grande forme"], ["moto-taxi sous la pluie", "marcher sous le soleil"], ["une coupure de courant pendant ton film préféré", "une coupure de courant pendant ton match préféré"], ["parler aux poules", "retrouver n’importe quelle clé perdue"], ["cuisiner pour 50 personnes", "laver la vaisselle de 50 personnes"], ["danser devant tout le monde", "chanter devant tout le monde"], ["un chien qui parle", "un chat qui te juge en silence"], ["toujours avoir trop chaud", "toujours avoir trop froid"], ["la mangue", "l’ananas"], ["le football", "le basket"], ["le maïs grillé", "les arachides grillées"], ["une alarme qui sonne 10 fois", "une alarme qui ne sonne jamais"], ["oublier tous les prénoms", "oublier tous les visages"], ["un voisin qui chante faux", "un voisin qui fait du bruit à 5h"], ["être le meilleur danseur du quartier", "être le meilleur cuisinier du quartier"], ["que tout le monde lise ton historique de recherche", "que tout le monde lise ta dernière conversation"], ["te perdre en ville sans réseau", "te perdre dans la forêt sans réseau"], ["une douche froide à 5h", "un repas froid le soir"], ["toujours faire la queue", "toujours courir"], ["parler toutes les langues africaines", "jouer de tous les instruments"], ["payer tes courses en chantant", "payer tes courses en dansant"], ["des chaussures qui couinent", "un rire de dinde quand tu stresses"], ["les brochettes", "le poisson braisé"], ["le jus de bissap", "le jus de gingembre"], ["la pizza", "le riz"], ["le matin", "le soir"], ["la plage", "la montagne"], ["une série", "un film"], ["appeler", "écrire"], ["un selfie raté publié", "un message envoyé à la mauvaise personne"], ["révéler ta chanson la plus honteuse", "révéler ton film le plus honteux"], ["un pantalon trop long", "un pantalon trop court"], ["perdre une sandale à chaque sortie", "porter des chaussettes dépareillées"], ["un tam-tam dans ton sac", "un mégaphone pour annoncer ton arrivée"], ["un hoquet de 3 jours", "un fou rire de 3 heures"], ["un cadeau surprise nul", "aucun cadeau"], ["un téléphone qui sonne tout le temps", "un téléphone qui ne sonne jamais"], ["un déjeuner de famille bruyant", "un déjeuner seul et calme"], ["un perroquet qui répète tes secrets", "un miroir qui dit toujours ce qu’il pense"], ["un plat très épicé", "un plat sans aucun goût"], ["une voix très aiguë pour toujours", "une voix très grave pour toujours"], ["marcher à reculons partout", "chuchoter toute la journée"], ["gagner à chaque jeu sans jamais fêter", "perdre à chaque jeu mais fêter avec tout le monde"], ["un anniversaire avec 100 personnes", "un anniversaire avec 3 amis"], ["voir 5 minutes dans le futur", "revenir 5 minutes en arrière"], ["une soirée karaoké", "une soirée jeux de société"], ["un râteau en public", "un message d’amour envoyé à la mauvaise personne"], ["un crush qui te répond après 3 jours", "un crush qui te répond tout de suite mais en un mot"], ["un premier rendez-vous au maquis", "un premier rendez-vous au cinéma"], ["que ton crush lise tes vieux messages", "que ton crush voie ta galerie photos"], ["quelqu’un de très drôle mais pas très beau", "quelqu’un de très beau mais pas drôle"], ["te faire ghoster par ton crush", "ghoster quelqu’un qui t’aime bien"], ["un câlin de 10 minutes", "un fou rire à deux de 10 minutes"], ["dire « je t’aime » en premier", "attendre que l’autre le dise"]];
// Questions à réponse libre (modifiable ici)
const LIBRES = ["Quel est le surnom le plus ridicule qu’on t’ait donné ?", "Quelle chanson tu chantes sous la douche ?", "Quel est ton plat préféré quand tu as très faim ?", "Quelle est la pire coupe de cheveux que tu aies eue ?", "Quel emoji tu utilises tout le temps ?", "Quelle est ta plus grosse honte dans un taxi ou au marché ?", "Quel film tu pourrais regarder 100 fois ?", "Qu’est-ce qui t’a fait rire aux larmes la dernière fois ?", "Quel est ton talent le plus inutile ?", "Si tu étais un plat, tu serais lequel et pourquoi ?", "Quel est le pire cadeau que tu aies reçu ?", "Quel mot tu prononces toujours mal ?", "Quelle série tu regardes en cachette ?", "Quelle est ton excuse préférée pour arriver en retard ?", "Quel métier inventé tu aimerais faire ?", "Quelle est ta danse de fête la plus honteuse ?", "Qu’est-ce que tu manges quand personne ne regarde ?", "Quelle est ta pire habitude du matin ?", "Quelle blague nulle te fait toujours rire ?", "Quelle appli tu ouvres sans réfléchir toutes les 5 minutes ?", "Quel est le dernier truc que tu as acheté sans en avoir besoin ?", "Quelle sauce tu mettrais sur absolument tout ?", "Quel prénom tu donnerais à un poulet de compagnie ?", "Quelle est la chose la plus bizarre que tu aies mangée ?", "Raconte ta chute la plus mémorable devant du monde.", "Invente un super-héros africain : son nom et son pouvoir.", "Quel mot te fait toujours rire ?", "Quel est le pire mensonge que tu aies raconté quand tu étais enfant ?", "Que faisais-tu pendant les cours ennuyeux ?", "Quelle est ta réplique préférée dans un film ou une série ?", "Quelle est ta boisson préférée quand il fait très chaud ?", "Quel est ton jeu préféré ?", "Quel serait le titre du film de ta semaine ?", "Quelle est ta plus grosse peur ridicule (cafard, lézard, coupure de courant) ?", "Quand as-tu chanté à tue-tête pour la dernière fois ?", "Quel est le texto le plus bizarre que tu aies reçu ?", "Quel emoji décrit ta journée ?", "Quel compliment tu aimerais entendre aujourd’hui ?", "Quelle est ta plus grosse flemme du moment ?", "Quelle fête ou tradition de chez toi tu préfères ?", "Quel est ton plat de fête préféré ?", "Quel conseil nul tu donnerais à un inconnu ?", "Quelle chanson te donne envie de danser tout de suite ?", "Qu’est-ce que tu ferais avec 10 000 francs à dépenser en une heure ?", "Quel animal tu serais pour une journée et pourquoi ?", "Quelle phrase ta famille répète tout le temps ?", "Quelle est ta plus belle bêtise d’enfance ?", "Quel est le dernier rêve bizarre dont tu te souviens ?", "Quel est ton fruit préféré ?", "Comment seraient tes vacances parfaites ?", "Qu’est-ce qui t’énerve pour rien ?", "Raconte ta pire panne de courant ou de réseau.", "Quelle règle absurde tu ferais respecter si tu étais chef du quartier ?", "Quelle est la dernière chose que tu as faite en cachette sans que personne le sache ?", "Quel est ton plus gros fou rire en cours ou au travail ?", "Quel est le plus gros râteau que tu as pris ?", "Quel est ton pire rendez-vous galant ?", "Quelle est ta phrase de drague la plus nulle ?", "As-tu déjà fait semblant de ne pas voir le message d’un crush ? Raconte.", "Parle-moi de ton plus gros coup de cœur secret (sans donner de nom).", "Qu’est-ce qui te fait craquer chez quelqu’un ?", "Quel est ton plus gros red flag ?", "Quelle est la chose la plus folle que tu aies faite pour un crush ?", "Quand as-tu rougi pour la dernière fois, et pourquoi ?", "Quel est le secret le plus drôle que tu peux avouer à un inconnu ?", "Quelle serait ta pire excuse pour refuser un rendez-vous ?", "Quel est ton pire souvenir de bisou raté ?"];
const PFC = { pierre:'🪨', feuille:'📄', ciseaux:'✂️' };
const LIGNES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const LIEN = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|fr|io|net|org|bj|me|gg)\b)/i;
let J = null;       // partie en cours
let propose = null; // mon invitation en attente

const melanger = (liste) => [...liste].sort(() => Math.random() - 0.5);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const moi = () => actuel.d.moi;
const lui = () => actuel.d.son_pseudo;
const titre = (jeu) => `${TITRES[jeu]} ${lui()}`;
const envoi = (p) => actuel.canal.send({ type:'broadcast', event:'jeu', payload:p });
const jouer = (c) => { envoi({ t:'coup', c }); coup(c, moi()); };
const paires = (p) => Object.values(J.pris).filter((v) => v === p).length / 2; // nombre de paires trouvées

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
const rangee = (...boutons) => { const r = el('div', '', 'rangee'); r.append(...boutons); return r; };
function panneau(titreTexte, ...contenu) {
  $('jeu').replaceChildren(el('h2', titreTexte), ...contenu);
  $('jeu').hidden = false;
}
function fermerJeu() { J = propose = null; $('jeu').hidden = true; }

function demarrer(jeu, data, score = { 1:0, 2:0, n:0 }, n = 0) {
  propose = null;
  J = { jeu, score, fini:false, tour:data.debut, data, g:Array(9).fill(0), choix:{}, ouvertes:[], pris:{}, phase:'ecrire', n };
  dessiner();
}

function jeuRecu(chat, p) {
  if (chat !== actuel || chat.parti) return;
  if (p.t === 'inviter' && NOMS[p.jeu]) {
    if (propose && moi() === 1) return; // invitations croisées
    panneau(`${lui()} propose : ${NOMS[p.jeu]}`,
      rangee(
        el('button', 'Accepter', '', () => { envoi({ t:'accepter', jeu:p.jeu, data:p.data }); demarrer(p.jeu, p.data); }),
        el('button', 'Pas maintenant', 'discret', () => { envoi({ t:'refuser' }); fermerJeu(); })));
  }
  if (p.t === 'accepter' && propose === p.jeu) demarrer(p.jeu, p.data);
  if (p.t === 'refuser') { fermerJeu(); $('alerte').textContent = 'Pas pour le moment.'; setTimeout(() => { $('alerte').textContent = ''; }, 2500); }
  if (p.t === 'rejouer' && J) demarrer(J.jeu, p.data, J.score);
  if (p.t === 'coup' && J) coup(p.c, 3 - moi());
  if (p.t === 'quitter') terminer();
}

// La seule notification dans le chat : le score final, quand on a fini de jouer
function carteScore(nomJeu, a, b) {
  const colonne = (nom, valeur) => { const c = el('span', ''); c.append(el('i', nom), el('b', String(valeur))); return c; };
  const scores = el('div', '', 'sc');
  scores.append(colonne('Toi', a), el('u', '–'), colonne(lui(), b));
  const carte = el('div', '', 'carte');
  carte.append(el('small', `${nomJeu} · score final`), scores,
    el('em', a > b ? '🏆 Tu gagnes !' : a < b ? `🏆 ${lui()} gagne !` : 'Égalité'));
  $('messages').append(carte);
  $('messages').scrollTop = $('messages').scrollHeight;
}

function terminer() {
  if (J && J.score[1] + J.score[2] > 0) carteScore(NOMS[J.jeu], J.score[moi()], J.score[3 - moi()]);
  fermerJeu();
}

// Fin d'une paire ratée (mémoire)
function resoudre() {
  if (J.jeu === 'memoire') { J.ouvertes = []; J.tour = 3 - J.tour; }
  J.attente = false;
}
function plusTard(ms) {
  const partie = J;
  J.attente = true;
  setTimeout(() => { if (J === partie && J.attente) { resoudre(); dessiner(); } }, ms);
}

// Pierre-feuille-ciseaux : les poings secouent, puis on dévoile
function reveler() {
  const bat = { pierre:'ciseaux', feuille:'pierre', ciseaux:'feuille' };
  const [a, b] = [J.choix[1], J.choix[2]];
  J.manches ??= { 1:0, 2:0 };
  J.dernier = a === b ? 0 : (bat[a] === b ? 1 : 2);
  if (J.dernier) J.manches[J.dernier]++;
  J.etape = 'revele';
  const g = [1, 2].find((x) => J.manches[x] === 2);
  if (g) { J.score[g]++; J.fini = true; J.vainqueur = g; return; }
  const partie = J;
  setTimeout(() => { if (J === partie && J.etape === 'revele') { J.choix = {}; J.etape = null; dessiner(); } }, 1800);
}

function coup(c, s) {
  if (J.attente) resoudre();
  if (J.jeu === 'morpion') {
    if (J.fini || s !== J.tour || J.g[c.i]) return;
    J.g[c.i] = s;
    J.gagne = LIGNES.find((l) => l.every((i) => J.g[i] === s));
    if (J.gagne) J.score[s]++;
    J.fini = !!J.gagne || J.g.every(Boolean);
    if (J.fini && !J.gagne) J.score.n++;
    J.tour = 3 - s;
  } else if (J.jeu === 'pfc') {
    if (J.etape === 'revele' && !J.fini) { J.choix = {}; J.etape = null; } // l'autre a déjà relancé
    if (J.fini || J.etape || J.choix[s] || !PFC[c.c]) return;
    J.choix[s] = c.c;
    if (J.choix[1] && J.choix[2]) {
      J.etape = 'secoue';
      const partie = J;
      setTimeout(() => { if (J === partie) { reveler(); dessiner(); } }, 1000);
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
  const bas = rangee();
  const symbole = (s) => (s === J.data.debut ? 'X' : 'O');

  if (J.jeu === 'morpion') {
    const etat = J.fini
      ? (J.gagne ? (J.g[J.gagne[0]] === moi() ? 'Bravo, tu as gagné !' : `${lui()} a gagné.`) : 'Égalité.')
      : (J.tour === moi() ? `À toi de jouer (${symbole(moi())})` : `${lui()} réfléchit… (${symbole(3 - moi())})`);
    const grille = el('div', '', 'grille trois');
    J.g.forEach((v, i) => {
      const b = el('button', v ? symbole(v) : '',
        'case' + (v ? (symbole(v) === 'X' ? ' x' : ' o') : '') + (J.gagne?.includes(i) ? ' gagne' : ''), () => jouer({ i }));
      b.setAttribute('aria-label', `Case ${i + 1}${v ? ', ' + symbole(v) : ''}`);
      grille.append(b);
    });
    contenu.push(el('p', `Toi ${J.score[moi()]} · ${J.score[3 - moi()]} ${lui()} · égalités ${J.score.n || 0}`),
      el('p', etat, 'info'), grille);
  } else if (J.jeu === 'pfc') {
    const a = J.choix[moi()], b = J.choix[3 - moi()], m = J.manches || { 1:0, 2:0 };
    const secoue = J.etape === 'secoue', revele = J.etape === 'revele';
    const issue = (qui) => (!revele || !J.dernier ? '' : J.dernier === qui ? ' gagne' : ' perd');
    const poing = (v, qui) => el('div', revele ? PFC[v] : '✊', 'poing' + (secoue ? ' secoue' : '') + (revele ? ' pop' : '') + issue(qui));
    const arene = el('div', '', 'arene');
    arene.append(poing(a, moi()), el('b', 'VS'), poing(b, 3 - moi()));
    let texte = 'Choisis !';
    if (secoue) texte = 'Pierre… Feuille… Ciseaux…';
    else if (revele) {
      texte = J.dernier === 0 ? 'Égalité, on rejoue !' : J.dernier === moi() ? 'Tu gagnes la manche !' : `${lui()} gagne la manche.`;
      if (J.fini) texte += J.vainqueur === moi() ? ' Tu gagnes la partie !' : ` ${lui()} gagne la partie.`;
    } else if (a) texte = `${lui()} choisit…`;
    contenu.push(el('p', `Toi ${m[moi()]} – ${m[3 - moi()]} ${lui()} · premier à 2`), arene, el('p', texte, 'info'));
    if (!a && !J.etape && !J.fini) {
      contenu.push(rangee(...Object.keys(PFC).map((k) =>
        el('button', `${PFC[k]} ${cap(k)}`, 'discret', () => jouer({ c:k })))));
    }
  } else if (J.jeu === 'memoire') {
    const [pm, pl] = [paires(moi()), paires(3 - moi())];
    const etat = J.fini ? (pm > pl ? 'Tu gagnes la partie !' : pm < pl ? `${lui()} gagne la partie.` : 'Égalité !')
      : (J.tour === moi() ? 'À toi de jouer' : `${lui()} joue…`);
    const grille = el('div', '', 'grille quatre');
    J.data.cartes.forEach((image, i) => {
      const ouverte = J.pris[i] || J.ouvertes.includes(i);
      const b = el('button', ouverte ? image : '?', 'case' + (J.pris[i] ? ' gagne' : ouverte ? ' up' : ''), () => { if (!J.attente) jouer({ i }); });
      b.setAttribute('aria-label', `Carte ${i + 1}`);
      grille.append(b);
    });
    contenu.push(el('p', `Paires : toi ${pm} – ${pl} ${lui()}`), el('p', etat, 'info'), grille);
  } else if (J.jeu === 'verite') {
    const auteur = J.tour === moi();
    contenu.push(el('p', `Toi ${J.score[moi()]} – ${J.score[3 - moi()]} ${lui()}`));
    if (J.phase === 'ecrire' && auteur) {
      const champs = [], radios = [];
      contenu.push(el('p', 'À toi : écris 2 vérités et 1 mensonge, puis coche le mensonge.', 'info'));
      [0, 1, 2].forEach((i) => {
        const champ = Object.assign(el('input', ''), { placeholder:`Phrase ${i + 1}`, maxLength:120 });
        const radio = Object.assign(el('input', ''), { type:'radio', name:'faux' });
        const etiquette = el('label', '');
        etiquette.append(radio, ' mensonge');
        const ligne = el('div', '', 'phrase');
        ligne.append(champ, etiquette);
        champs.push(champ); radios.push(radio); contenu.push(ligne);
      });
      const message = el('p', '', 'info');
      bas.append(el('button', 'Envoyer', '', () => {
        const phrases = champs.map((x) => x.value.trim());
        const faux = radios.findIndex((r) => r.checked);
        if (phrases.some((t) => !t) || faux < 0) { message.textContent = 'Remplis les 3 phrases et coche le mensonge.'; return; }
        if (phrases.some((t) => LIEN.test(t))) { message.textContent = 'Les liens ne sont pas autorisés.'; return; }
        J.secret = faux;
        jouer({ phrases });
      }));
      contenu.push(message);
    } else if (J.phase === 'ecrire') contenu.push(el('p', `${lui()} écrit ses 3 phrases…`, 'info'));
    else {
      let texte;
      if (J.phase === 'revele') {
        const juste = J.devine === J.mensonge;
        texte = !auteur
          ? (juste ? 'Bien vu ! Point pour toi.' : `Raté ! Le mensonge est en rouge. Point pour ${lui()}.`)
          : (juste ? `${lui()} a trouvé ! Point pour ${lui()}.` : `${lui()} s’est trompé ! Point pour toi.`);
      } else texte = auteur ? `${lui()} réfléchit…` : `${lui()} a écrit 3 phrases. Une seule est fausse. Laquelle ?`;
      contenu.push(el('p', texte, 'info'));
      J.phrases.forEach((t, i) => contenu.push(el('button', t,
        'large' + (J.phase === 'revele' ? (i === J.mensonge ? ' faux' : ' gagne') : ' discret'),
        () => { if (!auteur && J.phase === 'deviner') jouer({ g:i }); })));
      if (J.phase === 'revele') bas.append(el('button', 'Manche suivante', '', () => jouer({ suite:true })));
    }
  } else {
    const k = J.data.ordre[J.n % J.data.ordre.length];
    if (k < CHOIX.length) {
      const [x, y] = CHOIX[k];
      const toi = J.choix[moi()], autre = J.choix[3 - moi()];
      contenu.push(el('p', `Tu préfères ${x} ou ${y} ?`, 'question'),
        rangee(...[x, y].map((t, i) => el('button', cap(t), toi === i ? '' : 'discret', () => jouer({ c:i })))));
      if (toi !== undefined) contenu.push(el('p', autre === undefined ? `${lui()} choisit…`
        : `Toi : ${CHOIX[k][toi]} · ${lui()} : ${CHOIX[k][autre]} — ${toi === autre ? 'même choix !' : 'pas d’accord 😄'}`, 'info'));
    } else contenu.push(el('p', LIBRES[k - CHOIX.length], 'question'), el('p', 'Réponds dans le chat, ton inconnu aussi.', 'info'));
    bas.append(el('button', 'Question suivante', '', () => jouer({ n:J.n + 1 })));
  }

  if (J.fini) bas.append(el('button', 'Rejouer', '', () => { const data = donnees(J.jeu); envoi({ t:'rejouer', data }); demarrer(J.jeu, data, J.score); }));
  bas.append(el('button', 'Quitter', 'discret', () => { envoi({ t:'quitter' }); terminer(); }));
  panneau(titre(J.jeu), ...contenu, bas);
}

$('jeux').onclick = () => {
  if (!actuel || actuel.parti || J) return;
  if (!$('jeu').hidden) return fermerJeu();
  panneau('Choisis un jeu', rangee(...Object.keys(NOMS).map((jeu) => el('button', NOMS[jeu], 'discret', () => {
    propose = jeu;
    envoi({ t:'inviter', jeu, data:donnees(jeu) });
    panneau(titre(jeu), el('p', `En attente de ${lui()}…`, 'info'),
      rangee(el('button', 'Annuler', 'discret', () => { envoi({ t:'quitter' }); fermerJeu(); })));
  }))));
};
