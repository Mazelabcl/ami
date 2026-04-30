/* =====================================================
   SOMOSEDUCACONSCIENTE — script.js
   Interactividad avanzada: partículas, cursor, stats, etc.
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── 1. NAVBAR: scroll effect ─── */
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ─── 2. HAMBURGER MENU ─── */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target)) {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ─── 3. CURSOR GLOW (desktop only) ─── */
  const cursorGlow = document.getElementById('cursorGlow');
  if (cursorGlow && window.matchMedia('(min-width: 860px)').matches) {
    document.addEventListener('mousemove', (e) => {
      cursorGlow.style.left = e.clientX + 'px';
      cursorGlow.style.top = e.clientY + 'px';
    });
  }

  /* ─── 4. SCROLL REVEAL ─── */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ─── 5. AUDIENCE TABS ─── */
  window.switchTab = function switchTab(id) {
    document.querySelectorAll('.audience-tab').forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    document.querySelectorAll('.audience-panel').forEach(p => {
      p.classList.remove('active');
    });

    const tab   = document.getElementById('tab-' + id);
    const panel = document.getElementById('panel-' + id);

    if (tab)   { tab.classList.add('active');   tab.setAttribute('aria-selected', 'true'); }
    if (panel) { panel.classList.add('active'); }
  };

  /* ─── 6. HERO VIDEO FALLBACK ─── */
  const heroVideo    = document.getElementById('heroVideo');
  const heroFallback = document.getElementById('heroFallback');

  if (heroVideo) {
    heroVideo.addEventListener('error', () => {
      heroVideo.parentElement.style.display = 'none';
      if (heroFallback) heroFallback.style.display = 'block';
    });

    const timeout = setTimeout(() => {
      if (heroVideo.readyState === 0) {
        heroVideo.parentElement.style.display = 'none';
        if (heroFallback) heroFallback.style.display = 'block';
      }
    }, 3000);

    heroVideo.addEventListener('playing', () => clearTimeout(timeout));
  }

  /* ─── 7. SMOOTH SCROLL ─── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = navbar ? navbar.offsetHeight + 12 : 72;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ─── 8. NAV LINK: resaltar sección activa ─── */
  const sections = document.querySelectorAll('section[id], header[id]');
  const navAnchs = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchs.forEach(a => {
          a.style.color = a.getAttribute('href') === '#' + id
            ? 'var(--blue)'
            : '';
        });
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => sectionObserver.observe(s));

  /* ─── 9. STATS: SVG RING + COUNTER ANIMATION ─── */
  const statCircles = document.querySelectorAll('.stat-circle');
  const statNumbers = document.querySelectorAll('.stat-number');
  const circumference = 2 * Math.PI * 54; // r=54

  function animateCount(el, from, to, prefix, suffix, duration) {
    const start = performance.now();
    const update = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * ease);
      el.textContent = (prefix || '') + current + (suffix || '');
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  }

  // Animate circles
  const circleObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const circle = entry.target;
      const percent = parseInt(circle.dataset.percent, 10);
      const offset = circumference - (circumference * percent / 100);
      circle.style.strokeDashoffset = offset;
      circleObserver.unobserve(circle);
    });
  }, { threshold: 0.5 });

  statCircles.forEach(c => circleObserver.observe(c));

  // Animate numbers
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      if (!isNaN(target)) {
        animateCount(el, 0, target, prefix, suffix, 1800);
      }
      countObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(n => countObserver.observe(n));

  /* ─── 10. HERO PARTICLES ─── */
  const particlesContainer = document.getElementById('heroParticles');
  if (particlesContainer) {
    const numParticles = 30;
    for (let i = 0; i < numParticles; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDelay = Math.random() * 6 + 's';
      p.style.animationDuration = (4 + Math.random() * 4) + 's';
      p.style.width = (2 + Math.random() * 4) + 'px';
      p.style.height = p.style.width;
      particlesContainer.appendChild(p);
    }
  }

  /* ─── 11. PARALLAX suave en hero (solo desktop) ─── */
  if (window.matchMedia('(min-width: 860px)').matches) {
    const heroVideoWrap = document.querySelector('.hero-video-wrap');
    if (heroVideoWrap) {
      window.addEventListener('scroll', () => {
        const y = window.scrollY;
        heroVideoWrap.style.transform = `translateY(${y * 0.25}px)`;
      }, { passive: true });
    }
  }

  /* ─── 12. VIDEO PLAY BUTTON ─── */
  const mainVideo = document.getElementById('mainVideo');
  const playBtn = document.getElementById('videoPlayBtn');
  const videoWrap = document.querySelector('.video-wrap');

  if (mainVideo && playBtn) {
    playBtn.addEventListener('click', () => {
      mainVideo.play();
      mainVideo.setAttribute('controls', '');
      videoWrap.classList.add('playing');
    });

    mainVideo.addEventListener('play', () => {
      videoWrap.classList.add('playing');
    });

    mainVideo.addEventListener('pause', () => {
      if (mainVideo.currentTime > 0 && !mainVideo.ended) {
        videoWrap.classList.remove('playing');
      }
    });
  }

  /* ─── 13. BACK TO TOP ─── */
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      backToTop.classList.toggle('visible', window.scrollY > 600);
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ─── 14. GALLERY ITEM TILT EFFECT (desktop) ─── */
  if (window.matchMedia('(min-width: 860px)').matches) {
    document.querySelectorAll('.gallery-item').forEach(item => {
      item.addEventListener('mousemove', (e) => {
        const rect = item.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        item.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) scale(1.02)`;
      });
      item.addEventListener('mouseleave', () => {
        item.style.transform = '';
      });
    });
  }

  /* ─── 15. TYPING EFFECT for hero tagline ─── */
  // Subtle glow pulse on hero h1 em
  const heroEm = document.querySelector('.hero h1 em');
  if (heroEm) {
    setInterval(() => {
      heroEm.style.textShadow = '0 0 30px rgba(201,164,106,0.6)';
      setTimeout(() => {
        heroEm.style.textShadow = '0 0 0px rgba(201,164,106,0)';
      }, 1000);
    }, 3000);
  }

});
