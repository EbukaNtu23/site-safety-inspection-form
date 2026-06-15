// --- Theme Toggle (Dark / Light) ---
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

// Check saved preference or system preference
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  body.setAttribute('data-theme', 'dark');
  themeToggle.textContent = '☀️';
}

themeToggle.addEventListener('click', () => {
  const isDark = body.getAttribute('data-theme') === 'dark';
  if (isDark) {
    body.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
    themeToggle.textContent = '🌙';
  } else {
    body.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    themeToggle.textContent = '☀️';
  }
});

// --- Smooth Scroll for Anchor Links (already CSS, but ensure for older browsers) ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// --- Metrics Counter Animation (Intersection Observer) ---
const metricValues = document.querySelectorAll('.metric-value');
const observerOptions = { threshold: 0.5 };

const animateCounter = (el) => {
  const target = +el.getAttribute('data-target');
  const duration = 1500;
  const step = target / (duration / 16); // ~60fps
  let current = 0;

  const updateCounter = () => {
    current += step;
    if (current < target) {
      el.textContent = Math.ceil(current);
      requestAnimationFrame(updateCounter);
    } else {
      el.textContent = target;
    }
  };
  updateCounter();
};

const observerCallback = (entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    }
  });
};

const metricsObserver = new IntersectionObserver(observerCallback, observerOptions);
metricValues.forEach(val => metricsObserver.observe(val));

// --- Contact Form Validation & Secure Handling ---
const contactForm = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const successMsg = document.querySelector('.form-success');

// Helper to sanitize output (prevents XSS if dynamically displaying)
function sanitize(str) {
  const temp = document.createElement('div');
  temp.textContent = str;
  return temp.innerHTML;
}

function showError(input, message) {
  const errorDiv = input.parentElement.querySelector('.error-message');
  if (errorDiv) {
    errorDiv.textContent = message; // textContent safe
  }
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function clearErrors(form) {
  form.querySelectorAll('.error-message').forEach(el => el.textContent = '');
  form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
}

function validateField(input) {
  let valid = true;
  let message = '';

  if (input.hasAttribute('required') && !input.value.trim()) {
    valid = false;
    message = `${input.previousElementSibling.textContent.replace(' *', '')} is required.`;
  } else if (input.value.trim()) {
    // Type‑specific validation
    if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
      valid = false;
      message = 'Please enter a valid email address.';
    } else if (input.pattern && !new RegExp(`^${input.pattern}$`).test(input.value)) {
      valid = false;
      message = 'Format is invalid (only letters, spaces, hyphens, apostrophes).';
    } else if (input.maxLength && input.value.length > input.maxLength) {
      valid = false;
      message = `Must be under ${input.maxLength} characters.`;
    }
  }

  showError(input, message);
  return valid;
}

contactForm.addEventListener('submit', function(e) {
  e.preventDefault();
  clearErrors(contactForm);
  successMsg.hidden = true;

  let formValid = true;
  const inputs = contactForm.querySelectorAll('input:not([type=hidden]), textarea');

  inputs.forEach(input => {
    if (!validateField(input)) formValid = false;
  });

  if (!formValid) {
    // Focus first invalid field
    const firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  // Simulate secure submission (in production, send to server via fetch with proper CSRF token)
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  // Simulate network request
  setTimeout(() => {
    contactForm.reset();
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Inquiry';
    successMsg.hidden = false;
    // For real implementation, ensure server returns CSRF token and validate
  }, 1200);
});

// Real‑time field validation on blur
contactForm.querySelectorAll('input, textarea').forEach(input => {
  input.addEventListener('blur', () => validateField(input));
  input.addEventListener('input', () => {
    // Remove error styling while typing
    if (input.getAttribute('aria-invalid') === 'true') {
      showError(input, '');
    }
  });
});