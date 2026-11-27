// logline · copy buttons and the one reveal (the hero's log lines arrive once).
// The page is complete without this file: <html class="motion"> is only added when motion is wanted,
// and base.css hides [data-reveal] only under .motion.

const root = document.documentElement;

// The one reveal: the hero terminal's log lines arrive together, 60ms apart (base.css), as soon as
// any part of the terminal is on screen, so no line waits below the fold.
if (root.classList.contains('motion')) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
      io.unobserve(e.target);
    }
  });
  document.querySelectorAll('[data-reveal-group]').forEach((el) => io.observe(el));

  // If motion is turned off while the page is open, show everything at once.
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (q) => {
    if (q.matches) { root.classList.remove('motion'); io.disconnect(); }
  });
}

// Copy buttons: copy the command, say so for two seconds.
const status = document.createElement('p');
status.className = 'visually-hidden';
status.setAttribute('role', 'status');
document.body.append(status);

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = 'Copied';
    button.dataset.done = '';
    status.textContent = `Copied: ${button.dataset.copy}`;
  } catch {
    button.textContent = 'Select it';
    status.textContent = 'Copying is blocked here; select the command and copy it.';
  }
  setTimeout(() => { button.textContent = 'Copy'; delete button.dataset.done; }, 2000);
});
