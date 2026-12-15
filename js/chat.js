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
  ajouter(`${actuel.d.son_pseudo} a quitté la discussion`, 'note');
  $('texte').disabled = $('envoyer').disabled = true; // le texte tapé reste
}

function recevoir(chat, m) {
  if (chat !== actuel || chat.vus.has(m.id)) return;
  chat.vus.add(m.id);
  if (m.auteur === 0) return partir();
  ajouter(m.contenu, m.auteur === chat.d.moi ? 'bulle moi' : 'bulle');
}

function ouvrirChat(d) {
  const canal = db.channel('discussion:' + d.discussion_id, { config: { presence: { key: String(d.moi) } } });
  const chat = actuel = { d, canal, vus: new Set(), parti: false };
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
  $('alerte').textContent = $('texte').value = '';
  $('motifs').hidden = $('emojis').hidden = true;
  $('texte').disabled = $('envoyer').disabled = false;
  ajouter('Vous êtes connectés. Dis bonjour !', 'note');

  canal
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'discussion_id=eq.' + d.discussion_id },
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
  await db.removeChannel(canal);
}

async function envoyer() {
  const texte = $('texte').value.trim();
  if (!texte || !actuel || actuel.parti) return;
  $('texte').value = '';
  const { error } = await db.rpc('envoyer_message', { p_discussion: actuel.d.discussion_id, p_texte: texte });
  $('alerte').textContent = error ? error.message : '';
  if (error && !$('texte').value) $('texte').value = texte;
}

$('envoyer').onclick = envoyer;
$('texte').onkeydown = (e) => { if (e.key === 'Enter') envoyer(); };
