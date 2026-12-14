// Connexion à Supabase, visiteur anonyme et nombre de personnes en ligne.
const $ = (id) => document.getElementById(id);
const db = supabase.createClient(CONFIG.url, CONFIG.cle);

const pret = (async () => {
  const { data } = await db.auth.getSession();
  if (!data.session) {
    const { error } = await db.auth.signInAnonymously();
    if (error) throw error;
  }
  await db.rpc('quitter'); // ferme une ancienne discussion restée ouverte

  const salon = db.channel('en-ligne', { config: { presence: { key: crypto.randomUUID() } } });
  salon.on('presence', { event: 'sync' }, () => {
    const n = Object.keys(salon.presenceState()).length;
    $('enligne').textContent = `🟢 ${n} en ligne`;
  }).subscribe((etat) => { if (etat === 'SUBSCRIBED') salon.track({}); });
})();
