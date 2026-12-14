// Signaler et bloquer l'inconnu.
$('signaler').onclick = () => { $('motifs').hidden = false; };

$('motifs').onclick = async (e) => {
  const motif = e.target.dataset.motif;
  if (motif === undefined) return;
  $('motifs').hidden = true;
  if (!motif || !actuel) return;

  const { d } = actuel;
  const { error } = await db.rpc('signaler', { p_discussion: d.discussion_id, p_motif: motif });
  if (error) { $('alerte').textContent = error.message; return; }
  await fermerChat();
  accueil(`Signalement envoyé. ${d.son_pseudo} est bloqué·e.`);
};
