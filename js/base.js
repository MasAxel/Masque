// Connexion à Supabase, visiteur anonyme et nombre de personnes en ligne.
const $ = (id) => document.getElementById(id);
const db = supabase.createClient(CONFIG.url, CONFIG.cle);

// Vérifie qu'on est bien connecté, sinon crée un visiteur anonyme
async function connecter() {
  const { data } = await db.auth.getSession();
  if (!data.session) {
    const { error } = await db.auth.signInAnonymously();
    if (error) throw error;
  }
}

const pret = (async () => {
  await connecter();
  await db.rpc('quitter'); // ferme une ancienne discussion restée ouverte

  const salon = db.channel('en-ligne', { config: { presence: { key: crypto.randomUUID() } } });
  salon.on('presence', { event: 'sync' }, () => {
    const n = Object.keys(salon.presenceState()).length;
    $('enligne').innerHTML = `<b>${n}</b> ${n > 1 ? 'personnes' : 'personne'} en ligne`;
  }).subscribe((etat) => { if (etat === 'SUBSCRIBED') salon.track({}); });
})();

// Sur téléphone, garde tout visible quand le clavier est ouvert
if (window.visualViewport) {
  visualViewport.addEventListener('resize', () => {
    document.body.style.height = visualViewport.height + 'px';
    window.scrollTo(0, 0);
    $('messages').scrollTop = $('messages').scrollHeight;
  });
}
