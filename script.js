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
  let revealObserver = null;
  const observeReveals = (root = document) => {
    const revealEls = root.querySelectorAll('.reveal:not(.is-visible)');
    if (revealEls.length === 0) return;

    if ('IntersectionObserver' in window) {
      if (!revealObserver) {
        revealObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
        );
      }
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }
  };
  observeReveals();

  // Image Lightbox (uses event delegation so CMS-rendered cards work automatically)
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
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-lightbox-src]');
      if (!trigger) return;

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

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  // Prefill inquiry category when clicking a product card CTA (delegated)
  const interestSelect = document.getElementById('interest');
  const detailsInput = document.getElementById('details');
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-prefill-interest]');
    if (!link) return;

    const targetInterest = link.getAttribute('data-prefill-interest');
    if (interestSelect && targetInterest) {
      const hasOption = Array.from(interestSelect.options).some(
        (opt) => opt.value === targetInterest
      );
      if (hasOption) {
        interestSelect.value = targetInterest;
      }
    }
    if (detailsInput) {
      setTimeout(() => detailsInput.focus({ preventScroll: true }), 450);
    }
  });

  // Request Draft Builder (100% static — sends via email or copies formatted message for Instagram/Etsy DM)
  const form = document.getElementById('inquiry-form');
  const statusEl = document.getElementById('form-status');
  const copyDraftBtn = document.getElementById('copy-draft');
  let activeHandle = '@aberrant.labs';
  let activeEmail = 'info.aberrantlabs@gmail.com';

  const buildDraft = () => {
    if (!form) return null;
    const interest = form.interest.value;
    const occasion = form.occasion.value.trim();
    const details = form.details.value.trim();

    if (!details) {
      if (statusEl) {
        statusEl.textContent = 'Please add a few details about your scent or custom batch request.';
      }
      return null;
    }

    const subject = `Aberrant Labs Inquiry — ${interest}`;
    const body = [
      `Hi Aberrant Labs! I'd love to inquire about: ${interest}.`,
      occasion ? `Occasion / Inspiration: ${occasion}` : null,
      `Details: ${details}`,
    ]
      .filter(Boolean)
      .join('\n');

    return { subject, body };
  };

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const draft = buildDraft();
      if (!draft) return;

      const mailtoUrl = `mailto:${activeEmail}?subject=${encodeURIComponent(
        draft.subject
      )}&body=${encodeURIComponent(draft.body)}`;
      window.location.href = mailtoUrl;

      if (statusEl) {
        statusEl.textContent = `Opening email draft to ${activeEmail}.`;
      }
    });
  }

  if (copyDraftBtn) {
    copyDraftBtn.addEventListener('click', async () => {
      const draft = buildDraft();
      if (!draft) return;

      try {
        await navigator.clipboard.writeText(draft.body);
        if (statusEl) {
          statusEl.textContent = `Message copied — paste it into a DM to ${activeHandle} or on Etsy.`;
        }
      } catch {
        if (statusEl) {
          statusEl.textContent = `Clipboard unavailable — please select and copy your note to DM ${activeHandle}.`;
        }
      }
    });
  }

  // =========================================================================
  // Pages CMS Content Hydration (loads content/*.json when served over HTTP)
  // =========================================================================

  const normalizeAssetPath = (path) => {
    if (!path) return '';
    if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:')) return path;
    return path.startsWith('/') ? path : `/${path}`;
  };

  const isExternalUrl = (url) => /^https?:\/\//i.test(url || '');

  const getByPath = (obj, path) =>
    path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);

  const renderPillars = (pillars) => {
    const grid = document.getElementById('pillars-grid');
    if (!grid || !Array.isArray(pillars) || pillars.length === 0) return;

    const frag = document.createDocumentFragment();
    pillars.forEach((pillar) => {
      const card = document.createElement('article');
      card.className = 'pillar-card reveal is-visible';

      if (pillar.label) {
        const label = document.createElement('span');
        label.className = 'accent-label';
        label.textContent = pillar.label;
        card.appendChild(label);
      }

      const heading = document.createElement('h3');
      heading.textContent = pillar.title || '';
      card.appendChild(heading);

      const desc = document.createElement('p');
      desc.textContent = pillar.description || '';
      card.appendChild(desc);

      frag.appendChild(card);
    });

    grid.replaceChildren(frag);
  };

  const renderFeaturedGoods = (items) => {
    const grid = document.getElementById('collection-grid');
    if (!grid || !Array.isArray(items) || items.length === 0) return;

    const frag = document.createDocumentFragment();
    items.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'product-card reveal is-visible';

      const imgSrc = normalizeAssetPath(item.image);
      const caption = [item.title, item.tagline].filter(Boolean).join(' — ');

      const mediaBtn = document.createElement('button');
      mediaBtn.className = 'product-media';
      mediaBtn.type = 'button';
      mediaBtn.setAttribute('data-lightbox-src', imgSrc);
      mediaBtn.setAttribute('data-lightbox-caption', caption);
      mediaBtn.setAttribute('aria-label', `Inspect full-size photograph of ${item.title || 'product'}`);

      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = item.imageAlt || item.title || '';
      img.width = 1200;
      img.height = 1200;
      img.loading = 'lazy';
      mediaBtn.appendChild(img);
      card.appendChild(mediaBtn);

      const body = document.createElement('div');
      body.className = 'product-body';

      const meta = document.createElement('div');
      meta.className = 'product-meta';

      if (item.category) {
        const cat = document.createElement('span');
        cat.className = 'accent-label';
        cat.textContent = item.category;
        meta.appendChild(cat);
      }

      if (item.tag) {
        const tag = document.createElement('span');
        tag.className = 'product-tag';
        tag.textContent = item.tag;
        meta.appendChild(tag);
      }

      body.appendChild(meta);

      const h3 = document.createElement('h3');
      h3.textContent = item.title || '';
      body.appendChild(h3);

      if (item.tagline) {
        const tagline = document.createElement('p');
        tagline.className = 'product-tagline';
        tagline.textContent = item.tagline;
        body.appendChild(tagline);
      }

      const desc = document.createElement('p');
      desc.className = 'product-desc';
      desc.textContent = item.description || '';
      body.appendChild(desc);

      if (item.linkLabel && item.linkUrl) {
        const link = document.createElement('a');
        link.className = 'text-link';
        link.href = item.linkUrl;
        if (isExternalUrl(item.linkUrl)) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        if (item.prefillInterest) {
          link.setAttribute('data-prefill-interest', item.prefillInterest);
        }
        link.append(document.createTextNode(`${item.linkLabel} `));
        const arrow = document.createElement('span');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';
        link.appendChild(arrow);
        body.appendChild(link);
      }

      card.appendChild(body);
      frag.appendChild(card);
    });

    grid.replaceChildren(frag);
  };

  const renderAlsoItems = (items) => {
    const grid = document.getElementById('also-grid');
    if (!grid || !Array.isArray(items) || items.length === 0) return;

    const frag = document.createDocumentFragment();
    items.forEach((item) => {
      const box = document.createElement('div');
      box.className = 'also-item';

      const h3 = document.createElement('h3');
      h3.textContent = item.title || '';
      box.appendChild(h3);

      const p = document.createElement('p');
      p.textContent = item.description || '';
      box.appendChild(p);

      frag.appendChild(box);
    });

    grid.replaceChildren(frag);
  };

  const renderInterestOptions = (options) => {
    if (!interestSelect || !Array.isArray(options) || options.length === 0) return;

    const currentVal = interestSelect.value;
    const frag = document.createDocumentFragment();
    options.forEach((optText, idx) => {
      const option = document.createElement('option');
      option.value = optText;
      option.textContent = optText;
      if (optText === currentVal || (idx === 0 && !options.includes(currentVal))) {
        option.selected = true;
      }
      frag.appendChild(option);
    });

    interestSelect.replaceChildren(frag);
  };

  const loadCmsContent = async () => {
    if (window.location.protocol === 'file:') return;

    try {
      const [site, apothecary, collections, bespoke] = await Promise.all([
        fetch('content/site.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)),
        fetch('content/apothecary.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)),
        fetch('content/collections.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)),
        fetch('content/bespoke.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)),
      ]);

      const data = { site, apothecary, collections, bespoke };

      if (site && site.instagramHandle) {
        activeHandle = site.instagramHandle;
      }
      if (site && site.contactEmail) {
        activeEmail = site.contactEmail;
      }

      document.querySelectorAll('[data-cms]').forEach((el) => {
        const val = getByPath(data, el.getAttribute('data-cms'));
        if (typeof val === 'string' && val.length > 0) {
          el.textContent = val;
        }
      });

      document.querySelectorAll('[data-cms-href]').forEach((el) => {
        const val = getByPath(data, el.getAttribute('data-cms-href'));
        if (typeof val === 'string' && val.length > 0) {
          el.setAttribute('href', val);
        }
      });

      document.querySelectorAll('[data-cms-mailto]').forEach((el) => {
        const val = getByPath(data, el.getAttribute('data-cms-mailto'));
        if (typeof val === 'string' && val.length > 0) {
          el.setAttribute('href', `mailto:${val}`);
        }
      });

      document.querySelectorAll('[data-cms-img]').forEach((el) => {
        const val = getByPath(data, el.getAttribute('data-cms-img'));
        if (typeof val === 'string' && val.length > 0) {
          el.setAttribute('src', normalizeAssetPath(val));
        }
      });

      document.querySelectorAll('[data-cms-lightbox]').forEach((el) => {
        const val = getByPath(data, el.getAttribute('data-cms-lightbox'));
        if (typeof val === 'string' && val.length > 0) {
          el.setAttribute('data-lightbox-src', normalizeAssetPath(val));
        }
      });

      if (apothecary && apothecary.pillars) {
        renderPillars(apothecary.pillars);
      }

      if (collections) {
        if (collections.featured) renderFeaturedGoods(collections.featured);
        if (collections.alsoItems) renderAlsoItems(collections.alsoItems);
      }

      if (bespoke && bespoke.interestOptions) {
        renderInterestOptions(bespoke.interestOptions);
      }

      observeReveals();
    } catch {
      // Fall back silently to static HTML embedded in index.html
    }
  };

  loadCmsContent();
})();
