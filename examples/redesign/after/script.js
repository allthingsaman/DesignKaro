// ===== Order form phone validation =====
// Unchanged from the old site. (The scroll header, the menu button and the fade-up code are gone:
// the page no longer has those parts.)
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
