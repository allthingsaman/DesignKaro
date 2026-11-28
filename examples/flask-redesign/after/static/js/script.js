// ===== Order form phone validation =====
// Only on pages that have the order form.
const orderForm = document.getElementById('orderForm');

if (orderForm) {
  const phoneInput = document.getElementById('phone');
  const phoneError = document.getElementById('phoneError');
  const phoneHint = phoneError.textContent;

  function validatePhone(value) {
    // Accepts 10-digit Indian mobile numbers, optionally with +91 or 0 prefix
    const cleaned = value.replace(/[\s-]/g, '');
    return /^(\+91|0)?[6-9]\d{9}$/.test(cleaned);
  }

  function clearPhoneError() {
    phoneError.textContent = phoneHint;
    phoneError.classList.remove('is-error');
    phoneInput.classList.remove('invalid');
    phoneInput.removeAttribute('aria-invalid');
  }

  orderForm.addEventListener('submit', (e) => {
    if (!validatePhone(phoneInput.value)) {
      e.preventDefault();
      phoneError.textContent = 'Please enter a valid 10-digit Indian mobile number.';
      phoneError.classList.add('is-error');
      phoneInput.classList.add('invalid');
      phoneInput.setAttribute('aria-invalid', 'true');
      phoneInput.focus();
    } else {
      clearPhoneError();
    }
  });

  phoneInput.addEventListener('input', () => {
    if (phoneInput.classList.contains('invalid') && validatePhone(phoneInput.value)) {
      clearPhoneError();
    }
  });
}

// ===== Order form total =====
// Shows the price of the chosen coffee times the quantity, from the prices the page already lists.
const orderTotal = document.getElementById('orderTotal');

if (orderForm && orderTotal) {
  const coffeeSelect = document.getElementById('coffee');
  const quantityInput = document.getElementById('quantity');
  const freeAbove = Number(orderTotal.dataset.freeAbove);

  function showTotal() {
    const option = coffeeSelect.selectedOptions[0];
    const price = Number(option && option.dataset.price);
    const quantity = Math.floor(Number(quantityInput.value));
    if (!price || !quantity || quantity < 1) {
      orderTotal.textContent = '';
      return;
    }
    const total = price * quantity;
    const name = option.textContent.split(',')[0];
    const shipping = total > freeAbove ? ', shipping free' : '';
    orderTotal.textContent = `${quantity} × ${name}: ₹${total.toLocaleString('en-IN')}${shipping}.`;
  }

  coffeeSelect.addEventListener('change', showTotal);
  quantityInput.addEventListener('input', showTotal);
  showTotal();
}
