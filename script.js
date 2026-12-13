(() => {
  // Footer copyright year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));
  }

  // Mobile menu toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  // Scroll reveal animation
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Image Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  let lastTrigger = null;

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  if (lightbox && lightboxImg && lightboxCaption) {
    document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const src = trigger.getAttribute('data-lightbox-src');
        const caption = trigger.getAttribute('data-lightbox-caption') || '';
        const img = trigger.querySelector('img');
        if (!src) return;

        lastTrigger = trigger;
        lightboxImg.src = src;
        lightboxImg.alt = img ? img.alt : caption;
        lightboxCaption.textContent = caption;
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';

        const closeBtn = lightbox.querySelector('.lightbox-close');
        if (closeBtn) closeBtn.focus();
      });
    });

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  // Prefill inquiry category when clicking a product card CTA
  const interestSelect = document.getElementById('interest');
  const detailsInput = document.getElementById('details');
  document.querySelectorAll('[data-prefill-interest]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetInterest = link.getAttribute('data-prefill-interest');
      if (interestSelect && targetInterest) {
        interestSelect.value = targetInterest;
      }
      if (detailsInput) {
        setTimeout(() => detailsInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  // DM Request Draft Builder (100% static — copies formatted message for @aberrant_labs or Etsy)
  const form = document.getElementById('inquiry-form');
  const statusEl = document.getElementById('form-status');

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const interest = form.interest.value;
      const occasion = form.occasion.value.trim();
      const details = form.details.value.trim();

      if (!details) {
        if (statusEl) {
          statusEl.textContent = 'Please add a few details about your scent or custom batch request.';
        }
        return;
      }

      const lines = [
        `Hi Aberrant Labs! I'd love to inquire about: ${interest}.`,
        occasion ? `Occasion / Inspiration: ${occasion}` : null,
        `Details: ${details}`,
      ].filter(Boolean);

      const draft = lines.join('\n');

      try {
        await navigator.clipboard.writeText(draft);
        if (statusEl) {
          statusEl.textContent = 'Message copied — paste it into a DM to @aberrant_labs or on Etsy.';
        }
      } catch {
        if (statusEl) {
          statusEl.textContent = 'Clipboard unavailable — please select and copy your note to DM @aberrant_labs.';
        }
      }
    });
  }
})();
