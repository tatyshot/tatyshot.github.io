// The language lists, header and footer, are <details>; this closes them as a menu closes: on Esc, and on a click
// elsewhere (opening the other one included).
const picks = [...document.querySelectorAll('.pick')];

addEventListener('click', (event) => {
  for (const pick of picks) if (pick.open && !pick.contains(event.target)) pick.open = false;
});

addEventListener('keydown', (event) => {
  const pick = picks.find((p) => p.open);
  if (event.key !== 'Escape' || !pick) return;
  pick.open = false;
  pick.querySelector('summary').focus();
});
