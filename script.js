/* ==========================================
   R. Laldinsanga — Frontend JavaScript
   ========================================== */

(function () {
  'use strict';

  // ---- DOM Elements ----
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  // ---- Configuration ----
  const API_URL = 'http://localhost:3000/contact';

  // ==========================================
  // SMOOTH SCROLLING
  // ==========================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;

      const navHeight = navbar.offsetHeight;
      const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight - 10;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });

      // Close mobile menu if open
      if (navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        navToggle.classList.remove('active');
      }
    });
  });

  // ==========================================
  // NAVBAR — Scroll Effect
  // ==========================================
  let lastScroll = 0;

  function handleNavScroll() {
    const currentScroll = window.scrollY;

    if (currentScroll > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });

  // ==========================================
  // MOBILE NAVIGATION TOGGLE
  // ==========================================
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.classList.remove('open');
      navToggle.classList.remove('active');
    }
  });

  // ==========================================
  // SCROLL ANIMATIONS — Intersection Observer
  // ==========================================
  const animateElements = document.querySelectorAll('[data-animate]');

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.15
  };

  const animateObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        animateObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animateElements.forEach(el => animateObserver.observe(el));

  // ==========================================
  // ACTIVE NAV LINK ON SCROLL
  // ==========================================
  const sections = document.querySelectorAll('.section');
  const navLinkEls = document.querySelectorAll('.nav-link');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinkEls.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, {
    rootMargin: '-30% 0px -70% 0px'
  });

  sections.forEach(section => sectionObserver.observe(section));

  // ==========================================
  // CONTACT FORM — Validation + Submission
  // ==========================================

  /**
   * Validate a single field
   * @param {HTMLElement} input
   * @returns {boolean}
   */
  function validateField(input) {
    const errorEl = document.getElementById(`${input.name}Error`);
    let message = '';

    // Required check
    if (!input.value.trim()) {
      message = `${capitalize(input.name)} is required.`;
    }

    // Email format check
    if (input.type === 'email' && input.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(input.value.trim())) {
        message = 'Please enter a valid email address.';
      }
    }

    // Min length for message
    if (input.name === 'message' && input.value.trim().length > 0 && input.value.trim().length < 10) {
      message = 'Message must be at least 10 characters.';
    }

    if (message) {
      input.classList.add('error');
      if (errorEl) errorEl.textContent = message;
      return false;
    } else {
      input.classList.remove('error');
      if (errorEl) errorEl.textContent = '';
      return true;
    }
  }

  /**
   * Capitalize first letter
   */
  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Real-time validation on blur
  contactForm.querySelectorAll('.form-input').forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        validateField(input);
      }
    });
  });

  // Form submission handler
  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    // Reset status
    formStatus.className = 'form-status';
    formStatus.textContent = '';
    formStatus.style.display = 'none';

    // Validate all fields
    const inputs = contactForm.querySelectorAll('.form-input');
    let isValid = true;

    inputs.forEach(input => {
      if (!validateField(input)) {
        isValid = false;
      }
    });

    if (!isValid) return;

    // Gather form data
    const formData = {
      name: document.getElementById('name').value.trim(),
      email: document.getElementById('email').value.trim(),
      message: document.getElementById('message').value.trim()
    };

    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        formStatus.className = 'form-status success';
        formStatus.textContent = data.message || 'Message sent successfully! Thank you.';
        formStatus.style.display = 'block';
        contactForm.reset();
        // Clear error states
        inputs.forEach(input => {
          input.classList.remove('error');
          const errorEl = document.getElementById(`${input.name}Error`);
          if (errorEl) errorEl.textContent = '';
        });
      } else {
        throw new Error(data.error || 'Something went wrong.');
      }
    } catch (err) {
      formStatus.className = 'form-status error';
      formStatus.textContent = err.message || 'Failed to send message. Please try again.';
      formStatus.style.display = 'block';
    } finally {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
    }
  });

  // ==========================================
  // LANGUAGE BAR ANIMATION
  // ==========================================
  const langCards = document.querySelectorAll('.lang-card');

  const langObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        langObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  langCards.forEach(card => langObserver.observe(card));

})();
