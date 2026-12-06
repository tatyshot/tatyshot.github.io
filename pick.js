// The header's lists (Uses, the menu, the language) and the footer's language list are <details>; this closes them
// as a menu closes: on Esc, on a click elsewhere (opening another one included), and on a link chosen in one, which
// on the home page may only scroll it.
const picks = [...document.querySelectorAll('.pick')];

addEventListener('click', (event) => {
  for (const pick of picks) if (pick.open && (!pick.contains(event.target) || event.target.closest('.langs a'))) pick.open = false;
});

addEventListener('keydown', (event) => {
  const pick = picks.find((p) => p.open);
  if (event.key !== 'Escape' || !pick) return;
  pick.open = false;
  pick.querySelector('summary').focus();
});
