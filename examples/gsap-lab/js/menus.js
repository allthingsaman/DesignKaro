// Menu drawer (references/gsap/menus.md). GSAP 3.15.1: core only.
// The menu works for everyone with JavaScript; the timeline is built only when motion is allowed.
(() => {
  const root = document.documentElement;
  const button = document.querySelector(".menu-button");
  const menu = document.getElementById("site-menu");
  if (!button || !menu) return;
  const panel = menu.querySelector(".site-menu__panel");
  const scrim = menu.querySelector(".site-menu__scrim");
  const label = button.querySelector(".menu-button__label");
  const behind = [document.querySelector("main"), document.querySelector("footer"), document.querySelector(".wordmark"), document.querySelector(".skip-link")];

  root.classList.add("js-menu");
  button.hidden = false;
  menu.hidden = true;
  let tl = null;                                                // the drawer's timeline, only with motion

  const { gsap } = window;
  if (gsap) {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      root.classList.add("motion");
      // Forward: expo.out, as things arrive. Backward: power2.in from wherever it is, 1.5 times as fast.
      tl = gsap.timeline({
        paused: true,
        defaults: { duration: 0.42, ease: "expo.out", easeReverse: "power2.in" },
        onReverseComplete: () => { menu.hidden = true; },
      })
        .from(scrim, { opacity: 0, duration: 0.3 })
        .from(panel, { xPercent: 6, opacity: 0 }, 0)
        .from(panel.querySelectorAll("li"), { x: 16, opacity: 0, duration: 0.32, stagger: 0.03 }, 0.06);   // all in by 0.6 s
      return () => { tl.kill(); tl = null; root.classList.remove("motion"); gsap.set([scrim, panel, ...panel.querySelectorAll("li")], { clearProps: "all" }); };
    });
  }

  const isOpen = () => button.getAttribute("aria-expanded") === "true";
  const open = () => {
    menu.hidden = false;
    button.setAttribute("aria-expanded", "true");
    label.textContent = "Close";
    behind.forEach((el) => el && (el.inert = true));           // nothing behind can be reached or clicked
    if (tl) tl.timeScale(1).play();
    panel.querySelector("a").focus();
  };
  const close = ({ returnFocus = true } = {}) => {
    button.setAttribute("aria-expanded", "false");
    label.textContent = "Menu";
    behind.forEach((el) => el && (el.inert = false));
    if (tl && tl.progress() > 0) tl.timeScale(1.5).reverse();  // hidden again in onReverseComplete
    else menu.hidden = true;
    if (returnFocus) button.focus();
  };

  button.addEventListener("click", () => (isOpen() ? close() : open()));
  scrim.addEventListener("click", () => close());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { e.preventDefault(); close(); } });
  // Tab from the last link goes back to the button, Shift+Tab from the button to the last link.
  menu.addEventListener("keydown", (e) => {
    const links = [...panel.querySelectorAll("a")];
    if (e.key === "Tab" && !e.shiftKey && document.activeElement === links.at(-1)) { e.preventDefault(); button.focus(); }
  });
  button.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && e.shiftKey && isOpen()) { e.preventDefault(); [...panel.querySelectorAll("a")].at(-1).focus(); }
    if (e.key === "Tab" && !e.shiftKey && isOpen()) { e.preventDefault(); panel.querySelector("a").focus(); }
  });
})();
