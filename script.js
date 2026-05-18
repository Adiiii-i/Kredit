/* ============================================================
   KREDIT — Animation Script
   Pure vanilla JS, no external libraries.
   All motion gated by prefers-reduced-motion.
   ============================================================ */

(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ──────────────────────────────────────────────────────────
     1. SCROLL FADE-UP — IntersectionObserver
     Marks .reveal elements visible. Also stagger-tags children
     inside grids with .reveal-child so CSS delay applies.
  ────────────────────────────────────────────────────────── */
  const staggerParents = document.querySelectorAll(
    '.steps, .testimonials__grid, .hero__pills, .trust__list, .proof-bar__in'
  );
  staggerParents.forEach(parent => {
    Array.from(parent.children).forEach((child, i) => {
      child.classList.add('reveal', 'reveal-child');
    });
  });

  const revealAll = document.querySelectorAll('.reveal');

  if (reducedMotion) {
    revealAll.forEach(el => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -28px 0px' });

    revealAll.forEach(el => observer.observe(el));
  }

  /* ──────────────────────────────────────────────────────────
     3. COUNTER ANIMATION — stats bar
     easeOutQuad: starts fast, decelerates.
  ────────────────────────────────────────────────────────── */
  function easeOutQuad(t) { return t * (2 - t); }

  const counters = document.querySelectorAll('[data-count]');

  if (!reducedMotion && counters.length) {
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 2000;
        const startTime = performance.now();

        function tick(now) {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = easeOutQuad(progress);
          const current = Math.floor(eased * target);
          el.textContent = current.toLocaleString('en-IN') + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
        countObs.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach(el => countObs.observe(el));
  }

  /* ──────────────────────────────────────────────────────────
     5. CURSOR GLOW — lerp follow
     Hidden on touch via CSS media query (hover:none / pointer:coarse).
  ────────────────────────────────────────────────────────── */
  if (!reducedMotion) {
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

    if (!isTouch) {
      const glow = document.createElement('div');
      glow.id = 'cursor-glow';
      document.body.appendChild(glow);

      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let glowX = mouseX;
      let glowY = mouseY;
      const LERP = 0.08;

      window.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
      }, { passive: true });

      function animateGlow() {
        glowX += (mouseX - glowX) * LERP;
        glowY += (mouseY - glowY) * LERP;
        glow.style.left = glowX + 'px';
        glow.style.top  = glowY + 'px';
        requestAnimationFrame(animateGlow);
      }
      requestAnimationFrame(animateGlow);
    }
  }

  /* ──────────────────────────────────────────────────────────
     6. NAV — blur on scroll
     Uses scroll event (spec requirement for this animation).
  ────────────────────────────────────────────────────────── */
  const nav = document.getElementById('nav');
  if (nav) {
    function handleNavScroll() {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    }
    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll(); // run on load
  }

  /* ──────────────────────────────────────────────────────────
     HAMBURGER / MOBILE MENU
  ────────────────────────────────────────────────────────── */
  const burger = document.getElementById('burger');
  const mobMenu = document.getElementById('mob-menu');
  if (burger && mobMenu) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      mobMenu.classList.toggle('open');
      document.body.style.overflow = mobMenu.classList.contains('open') ? 'hidden' : '';
    });
    mobMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        burger.classList.remove('open');
        mobMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ──────────────────────────────────────────────────────────
     SMOOTH ANCHOR SCROLL
  ────────────────────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ──────────────────────────────────────────────────────────
     EMAIL FORM
  ────────────────────────────────────────────────────────── */
  const form = document.getElementById('email-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = document.getElementById('email-input');
      const val = input.value.trim();
      const valid = val.includes('@') &&
        (val.endsWith('.ac.in') || val.endsWith('.edu') || val.includes('.edu.'));
      const btn = form.querySelector('button');
      if (valid) {
        btn.textContent = '✓ Check your inbox!';
        btn.style.background = '#10B981';
        btn.style.color = '#fff';
        input.value = '';
        
        // Seamlessly redirect to Feed / Home page after showing success
        setTimeout(() => {
          const loader = document.createElement('div');
          loader.id = 'kredit-loader';
          document.body.appendChild(loader);
          requestAnimationFrame(() => loader.style.width = '80%');

          document.body.style.transition = 'opacity 0.4s ease-in, transform 0.4s ease-in';
          document.body.style.opacity = '0';
          document.body.style.transform = 'translateY(-16px)';
          
          setTimeout(() => {
            window.location.href = 'feed.html';
          }, 400);
        }, 1500);
      } else {
        input.style.outline = '2px solid #ef4444';
        const prevPH = input.placeholder;
        input.placeholder = 'Use your .ac.in or .edu email';
        setTimeout(() => {
          input.style.outline = '';
          input.placeholder = prevPH;
        }, 2500);
      }
    });
  }

  /* ──────────────────────────────────────────────────────────
     PAGE TRANSITION & LOADING BAR
  ────────────────────────────────────────────────────────── */
  if (!reducedMotion) {
    const loaderStyle = document.createElement('style');
    loaderStyle.textContent = `
      #kredit-loader {
        position: fixed; top: 0; left: 0; height: 2px;
        background: #9bc400; z-index: 99999;
        width: 0%; transition: width 0.3s ease, opacity 0.3s ease;
        pointer-events: none;
      }
    `;
    document.head.appendChild(loaderStyle);

    // Exit Animation (Landing Page -> Feed Page -> Listing Page)
    document.querySelectorAll('a[href="feed.html"], a[href="/feed"], a[href="listing.html"]').forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        const target = this.getAttribute('href');
        
        const loader = document.createElement('div');
        loader.id = 'kredit-loader';
        document.body.appendChild(loader);
        
        requestAnimationFrame(() => loader.style.width = '80%');

        document.body.style.transition = 'opacity 0.4s ease-in, transform 0.4s ease-in';
        document.body.style.opacity = '0';
        document.body.style.transform = 'translateY(-16px)';
        
        setTimeout(() => { window.location.href = target; }, 400);
      });
    });

    // Enter Animation (Feed Page & Listing Page)
    if (window.location.pathname.endsWith('feed.html') || window.location.pathname.endsWith('/feed') || window.location.pathname.endsWith('listing.html')) {
      document.body.style.opacity = '0';
      document.body.style.transform = 'translateY(16px)';
      document.body.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';
      
      const loader = document.createElement('div');
      loader.id = 'kredit-loader';
      loader.style.width = '80%';
      loader.style.transition = 'none';
      document.body.appendChild(loader);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          loader.style.transition = 'width 0.2s ease, opacity 0.3s ease';
          loader.style.width = '100%';
          loader.style.opacity = '0';

          document.body.style.opacity = '1';
          document.body.style.transform = 'translateY(0)';
          
          setTimeout(() => {
            if(loader.parentNode) loader.parentNode.removeChild(loader);
          }, 500);
        });
      });
    }

    // Card click navigation (Feed Page -> Listing Page)
    document.querySelectorAll('.l-card, .mini-card').forEach(card => {
      card.addEventListener('click', (e) => {
        // Prevent if clicking a button inside the card
        if (e.target.closest('button')) return;
        e.preventDefault();
        
        const loader = document.createElement('div');
        loader.id = 'kredit-loader';
        document.body.appendChild(loader);
        requestAnimationFrame(() => loader.style.width = '80%');

        document.body.style.transition = 'opacity 0.4s ease-in, transform 0.4s ease-in';
        document.body.style.opacity = '0';
        document.body.style.transform = 'translateY(-16px)';
        
        setTimeout(() => { window.location.href = 'listing.html'; }, 400);
      });
    });
  }

  /* ──────────────────────────────────────────────────────────
     LISTING DETAIL PAGE INTERACTIONS
  ────────────────────────────────────────────────────────── */
  if (window.location.pathname.endsWith('listing.html')) {
    // 1. Image Gallery Swap
    const mainImg = document.getElementById('main-img');
    const thumbs = document.querySelectorAll('.l-thumb');
    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        thumbs.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        mainImg.style.opacity = '0';
        setTimeout(() => {
          mainImg.src = thumb.src.replace('w=200', 'w=1000');
          mainImg.style.opacity = '1';
        }, 150);
      });
    });

    // 2. Read More / Expand Description
    const descText = document.getElementById('desc-text');
    const descToggle = document.getElementById('desc-toggle');
    if (descToggle) {
      descToggle.addEventListener('click', () => {
        const isCollapsed = descText.classList.contains('collapsed');
        if (isCollapsed) {
          descText.classList.remove('collapsed');
          descText.style.maxHeight = descText.scrollHeight + 'px';
          descToggle.classList.add('expanded');
          descToggle.innerHTML = 'Read less <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="m6 9 6 6 6-6"/></svg>';
        } else {
          descText.classList.add('collapsed');
          descText.style.maxHeight = '108px';
          descToggle.classList.remove('expanded');
          descToggle.innerHTML = 'Read more <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="m6 9 6 6 6-6"/></svg>';
        }
      });
    }

    // 3. Safety Tips Accordion
    const safetyBox = document.getElementById('safety-box');
    if (safetyBox) {
      const safetyTop = safetyBox.querySelector('.l-safety-top');
      safetyTop.addEventListener('click', () => {
        safetyBox.classList.toggle('open');
      });
    }

    // 4. Bookmark & Save Toggle
    const btnBookmark = document.querySelector('.l-main-btn.bookmark');
    const btnSaveLater = document.getElementById('btn-save-later');
    const toggleSaveState = () => {
      if (btnBookmark) btnBookmark.classList.toggle('saved');
      if (btnSaveLater) {
        btnSaveLater.classList.toggle('saved');
        const span = btnSaveLater.querySelector('span');
        if (btnSaveLater.classList.contains('saved')) {
          span.textContent = 'Saved';
        } else {
          span.textContent = 'Save for later';
        }
      }
    };
    if (btnBookmark) btnBookmark.addEventListener('click', toggleSaveState);
    if (btnSaveLater) btnSaveLater.addEventListener('click', toggleSaveState);

    // 5. Share Tooltip
    const btnShare = document.querySelector('.l-main-btn.share');
    const tooltip = document.getElementById('share-tooltip');
    if (btnShare && tooltip) {
      btnShare.addEventListener('click', () => {
        tooltip.classList.add('show');
        setTimeout(() => tooltip.classList.remove('show'), 2000);
      });
    }

    // 6. Report Modal Logic
    const btnReport = document.getElementById('btn-report');
    const reportModal = document.getElementById('report-modal');
    const btnCloseModal = document.getElementById('modal-close');
    const btnCancelReport = document.getElementById('btn-cancel-report');
    const radioRows = document.querySelectorAll('.radio-row');

    const openModal = () => reportModal.classList.add('open');
    const closeModal = () => reportModal.classList.remove('open');

    if (btnReport) btnReport.addEventListener('click', openModal);
    if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);
    if (btnCancelReport) btnCancelReport.addEventListener('click', closeModal);
    
    // Close on overlay click
    if (reportModal) {
      reportModal.addEventListener('click', (e) => {
        if (e.target === reportModal) closeModal();
      });
    }

    // Radio selection
    radioRows.forEach(row => {
      row.addEventListener('click', () => {
        radioRows.forEach(r => r.classList.remove('selected'));
        row.classList.add('selected');
        row.querySelector('input').checked = true;
      });
    });
  }

  /* ──────────────────────────────────────────────────────────
     CATEGORY CAROUSEL
  ────────────────────────────────────────────────────────── */
  const categoryTrack = document.getElementById('categoryTrack');
  const carouselLeft  = document.querySelector('.carousel-arrow-left');
  const carouselRight = document.querySelector('.carousel-arrow-right');

  if (categoryTrack && carouselLeft && carouselRight) {
    carouselLeft.addEventListener('click', () => {
      categoryTrack.scrollBy({ left: -(categoryTrack.clientWidth * 0.75), behavior: 'smooth' });
    });
    carouselRight.addEventListener('click', () => {
      categoryTrack.scrollBy({ left: categoryTrack.clientWidth * 0.75, behavior: 'smooth' });
    });
  }

  // Category card click — highlight matching sidebar category + scroll to grid
  document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', function(e) {
      e.preventDefault();
      const category = this.dataset.category;

      // Highlight sidebar category
      document.querySelectorAll('.cat-row').forEach(item => {
        item.classList.remove('active');
        const name = item.querySelector('.cat-row__name');
        if (name && name.textContent.trim().toLowerCase().includes(category)) {
          item.classList.add('active');
        }
      });

      // Scroll to the listing grid
      const grid = document.querySelector('.feed-grid');
      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

})();
