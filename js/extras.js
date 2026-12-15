// Emojis, et fonctions qui arrivent dans les prochaines mises à jour.
const EMOJIS = ['😂','🤣','😅','😊','😍','😘','😎','🤔','🙄','😴','😭','😡','🥳','🤫',
  '❤️','🔥','💀','👀','👏🏾','👍🏾','🙏🏾','✌🏾','🌶️','🥁','🛵','🍲','🥭','🌴'];

EMOJIS.forEach((emoji) => {
  const b = document.createElement('button');
  b.textContent = emoji;
  b.onclick = () => {
    if (!$('texte').disabled && $('texte').value.length + emoji.length <= 500) $('texte').value += emoji;
  };
  $('emojis').append(b);
});
$('smiley').onclick = () => { $('emojis').hidden = !$('emojis').hidden; };

document.querySelectorAll('[data-bientot]').forEach((b) => {
  b.onclick = () => {
    $('alerte').textContent = b.dataset.bientot + ' : bientôt disponible.';
    setTimeout(() => { $('alerte').textContent = ''; }, 2500);
  };
});
$('retrouver').onclick = () => { $('info').textContent = 'Les retrouvailles : bientôt disponibles.'; };
