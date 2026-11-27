gsap.registerPlugin(ScrollTrigger);

gsap.from('.hero h1', {
  opacity: 0,
  y: 60,
  duration: 1.2,
  ease: 'back.out(1.7)',
  scrollTrigger: { trigger: '.hero', start: 'top 80%', markers: true },
});

gsap.to('.bar', { width: '100%', repeat: -1, duration: 2 });

window.addEventListener('mousemove', (e) => {
  cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});

VANTA.NET({ el: '#bg', color: 0x8b5cf6 });
AOS.init();
