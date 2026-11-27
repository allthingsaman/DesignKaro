// Reveal sections as they come into view; nothing moves when motion is turned off.
document.documentElement.classList.add('js');

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const parts = document.querySelectorAll('[data-reveal]');

if (calm || !('IntersectionObserver' in window)) {
  parts.forEach((el) => el.classList.add('is-in'));
} else {
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        seen.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  parts.forEach((el) => seen.observe(el));
}
