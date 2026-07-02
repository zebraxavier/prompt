/*
  Glassmorphism Login - Vanilla JS (ES6)
  Features:
  - Client-side validation (email + password length)
  - Inline errors (no alerts)
  - Password show/hide toggle
  - Loading state + disable button while submitting
  - Ripple click animation
  - Shake invalid + success animation
  - Form reset
  - Keyboard support (Enter submits normally; focus management)
  - Background particles (subtle)
*/

(() => {
  const form = document.getElementById('login-form');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const toggleBtn = document.getElementById('toggle-password');
  const loginButton = document.getElementById('login-button');
  const statusEl = document.getElementById('form-status');

  const emailError = document.getElementById('email-error');
  const passwordError = document.getElementById('password-error');

  const forgot = document.getElementById('forgot-password');
  const createAccount = document.getElementById('create-account');

  const particlesHost = document.getElementById('particles');

  let isSubmitting = false;

  // ---------- Utilities ----------
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function setFieldError(inputEl, errorEl, message) {
    const isError = Boolean(message);
    inputEl.setAttribute('aria-invalid', String(isError));
    errorEl.textContent = message || '';
    return isError;
  }

  function clearErrors() {
    setFieldError(emailInput, emailError, '');
    setFieldError(passwordInput, passwordError, '');
    statusEl.classList.remove('is-error', 'is-success');
    statusEl.textContent = '';
  }

  function isValidEmail(value) {
    // Simple pragmatic email validation.
    // Avoids overly complex regex while catching obvious invalids.
    const v = value.trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  function validate() {
    clearErrors();

    const emailValue = emailInput.value;
    const passwordValue = passwordInput.value;

    let hasError = false;

    if (!emailValue.trim()) {
      hasError = true;
      setFieldError(emailInput, emailError, 'Email is required.');
    } else if (!isValidEmail(emailValue)) {
      hasError = true;
      setFieldError(emailInput, emailError, 'Enter a valid email address.');
    }

    if (!passwordValue) {
      hasError = true;
      setFieldError(passwordInput, passwordError, 'Password is required.');
    } else if (passwordValue.length < 8) {
      hasError = true;
      setFieldError(passwordInput, passwordError, 'Password must be at least 8 characters.');
    }

    return !hasError;
  }

  function setLoading(loading) {
    isSubmitting = loading;
    loginButton.disabled = loading;
    loginButton.classList.toggle('is-loading', loading);
  }

  function triggerRipple(event) {
    const btn = event.currentTarget;
    if (!btn || prefersReducedMotion.matches) return;

    const rect = btn.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    btn.style.setProperty('--x', `${x}%`);
    btn.style.setProperty('--y', `${y}%`);

    btn.classList.remove('is-rippling');
    // Force reflow so the animation restarts
    void btn.offsetWidth;
    btn.classList.add('is-rippling');

    window.setTimeout(() => btn.classList.remove('is-rippling'), 320);
  }

  function showShake() {
    const card = document.querySelector('.card');
    card.classList.remove('is-invalid');
    void card.offsetWidth;
    card.classList.add('is-invalid');

    // Remove after animation
    window.setTimeout(() => card.classList.remove('is-invalid'), 460);
  }

  function showSuccess() {
    const card = document.querySelector('.card');
    card.classList.remove('is-success');
    void card.offsetWidth;
    card.classList.add('is-success');

    window.setTimeout(() => card.classList.remove('is-success'), 620);
  }

  function focusFirstInvalid() {
    const firstInvalid =
      (emailError.textContent ? emailInput : null) ||
      (passwordError.textContent ? passwordInput : null) ||
      document.querySelector('[aria-invalid="true"]');

    if (firstInvalid && typeof firstInvalid.focus === 'function') {
      firstInvalid.focus({ preventScroll: true });
    }
  }

  // ---------- Events ----------
  toggleBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';

    toggleBtn.setAttribute('aria-pressed', String(isPassword ? true : false));
    toggleBtn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');

    const text = toggleBtn.querySelector('.toggle__text');
    if (text) text.textContent = isPassword ? 'Hide' : 'Show';
  });

  loginButton.addEventListener('click', (e) => triggerRipple(e));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const isValid = validate();
    if (!isValid) {
      showShake();
      statusEl.classList.add('is-error');
      statusEl.textContent = 'Please fix the highlighted fields and try again.';
      focusFirstInvalid();
      return;
    }

    setLoading(true);

    // Simulate server latency
    await new Promise((r) => window.setTimeout(r, 900));

    // Success path (demo). You can replace with real API call.
    showSuccess();
    statusEl.classList.remove('is-error');
    statusEl.classList.add('is-success');
    statusEl.textContent = `Welcome, ${emailInput.value.trim()}!`;

    // Reset form to satisfy requirement
    form.reset();
    // Clear validation states after reset
    clearErrors();

    setLoading(false);

    // Focus email for keyboard users
    emailInput.focus({ preventScroll: true });
  });

  // Keep keyboard/UX consistent: Enter submits normally (form submit handler).
  // These links/buttons are non-navigational for this demo.
  forgot.addEventListener('click', (e) => {
    e.preventDefault();
    statusEl.classList.remove('is-error');
    statusEl.classList.add('is-success');
    statusEl.textContent = 'Password reset flow would start here.';
  });

  createAccount.addEventListener('click', (e) => {
    e.preventDefault();
    statusEl.classList.remove('is-error');
    statusEl.classList.add('is-success');
    statusEl.textContent = 'Account creation flow would start here.';
  });

  // ---------- Background particles (subtle) ----------
  function initParticles() {
    if (!particlesHost) return;
    if (prefersReducedMotion.matches) return;

    const count = Math.min(45, Math.max(18, Math.floor(window.innerWidth / 26)));

    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const dot = document.createElement('span');
      dot.className = 'particle';

      const startX = Math.random() * 100;
      const startY = Math.random() * 100;
      const dx = (Math.random() * 120 - 60).toFixed(0);
      const dy = (Math.random() * 120 - 60).toFixed(0);

      dot.style.left = `${startX}%`;
      dot.style.top = `${startY}%`;
      dot.style.setProperty('--dx', `${dx}px`);
      dot.style.setProperty('--dy', `${dy}px`);

      const duration = (6 + Math.random() * 10).toFixed(2);
      dot.style.animationDuration = `${duration}s`;

      const delay = (Math.random() * 8).toFixed(2);
      dot.style.animationDelay = `${delay}s`;

      const size = (2 + Math.random() * 2).toFixed(1);
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;

      frag.appendChild(dot);
    }

    particlesHost.appendChild(frag);
  }

  initParticles();

  // Make visual focus states work well immediately
  // Improve floating label feel by ensuring placeholders are removed when typed.
  // Since CSS uses placeholder-shown, we keep placeholders in markup.
})();

