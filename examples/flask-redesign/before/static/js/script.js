// ===== Navbar scroll effect =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ===== Mobile menu =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('active');
});

// ===== Fade-up on scroll =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

// ===== Order form phone validation =====
const orderForm = document.getElementById('orderForm');
const phoneInput = document.getElementById('phone');
const phoneError = document.getElementById('phoneError');

function validatePhone(value) {
  // Accepts 10-digit Indian mobile numbers, optionally with +91 or 0 prefix
  const cleaned = value.replace(/[\s-]/g, '');
  return /^(\+91|0)?[6-9]\d{9}$/.test(cleaned);
}

orderForm.addEventListener('submit', (e) => {
  if (!validatePhone(phoneInput.value)) {
    e.preventDefault();
    phoneError.textContent = 'Please enter a valid 10-digit Indian mobile number.';
    phoneError.style.display = 'block';
    phoneInput.classList.add('invalid');
    phoneInput.focus();
  } else {
    phoneError.style.display = 'none';
    phoneInput.classList.remove('invalid');
  }
});

phoneInput.addEventListener('input', () => {
  if (phoneInput.classList.contains('invalid') && validatePhone(phoneInput.value)) {
    phoneError.style.display = 'none';
    phoneInput.classList.remove('invalid');
  }
});
