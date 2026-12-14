// Trouver un inconnu, annuler, passer au suivant.
let cherche = false;

function accueil(message = '') {
  $('chat').hidden = true;
  $('accueil').hidden = false;
  $('annuler').hidden = true;
  $('trouver').hidden = false;
  $('trouver').disabled = !$('majeur').checked;
  $('info').textContent = message;
}

async function chercher() {
  cherche = true;
  accueil('Recherche d’un inconnu…');
  $('trouver').hidden = true;
  $('annuler').hidden = false;
  try {
    await pret;
    await connecter();
    let repare = false;
    while (cherche) {
      const { data, error } = await db.rpc('chercher_inconnu');
      // accès refusé : la connexion est abîmée, on la refait une fois
      if (error && error.code === '42501' && !repare) {
        repare = true;
        await db.auth.signOut({ scope: 'local' });
        await connecter();
        continue;
      }
      if (error) throw error;
      if (data && cherche) { cherche = false; return ouvrirChat(data); }
      if (cherche) await new Promise((fin) => setTimeout(fin, 2000));
    }
    await db.rpc('quitter'); // recherche annulée
    accueil();
  } catch (e) {
    cherche = false;
    accueil('Erreur : ' + e.message);
  }
}

$('majeur').onchange = () => { $('trouver').disabled = !$('majeur').checked; };
$('trouver').onclick = chercher;
$('annuler').onclick = () => { cherche = false; $('annuler').hidden = true; };
$('suivant').onclick = async () => {
  $('suivant').disabled = true;
  await fermerChat();
  await db.rpc('quitter');
  $('suivant').disabled = false;
  chercher();
};

pret.catch((e) => { $('enligne').textContent = 'Hors ligne'; $('info').textContent = 'Erreur : ' + e.message; });
