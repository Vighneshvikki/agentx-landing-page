/* ============================================================
   AGENTX — script.js
   Neural mesh canvas · Scroll animations · Counter · Billing toggle · Navbar
============================================================ */

/* ── Neural Canvas Animation ────────────────────────────────── */
(function initNeuralCanvas() {
  const canvas = document.getElementById('neuralCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, nodes, animId;

  const NODE_COUNT  = 60;
  const CONNECT_DIST = 160;
  const SPEED       = 0.4;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makeNode() {
    return {
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * SPEED,
      vy: (Math.random() - 0.5) * SPEED,
      r:  Math.random() * 2 + 1.2,
    };
  }

  function buildNodes() {
    nodes = Array.from({ length: NODE_COUNT }, makeNode);
  }

  // Palette: cycle between cyan, blue, purple
  const COLOURS = ['#00d4ff', '#3b82f6', '#7c3aed'];
  let hue = 0;

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw edges
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < CONNECT_DIST) {
          const alpha = (1 - d / CONNECT_DIST) * 0.35;
          const colIdx = (i + j) % COLOURS.length;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = COLOURS[colIdx];
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    nodes.forEach((n, i) => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = COLOURS[i % COLOURS.length];
      ctx.globalAlpha = 0.6;
      ctx.fill();
    });

    ctx.globalAlpha = 1;

    // Move nodes
    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    });

    animId = requestAnimationFrame(draw);
  }

  resize();
  buildNodes();
  draw();

  window.addEventListener('resize', () => {
    cancelAnimationFrame(animId);
    resize();
    buildNodes();
    draw();
  });
})();


/* ── Sticky Navbar ──────────────────────────────────────────── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
})();


/* ── Hamburger Menu ─────────────────────────────────────────── */
(function initHamburger() {
  const btn      = document.getElementById('hamburger');
  const links    = document.getElementById('navLinks');

  if (!btn || !links) return;

  btn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);

    // Animate bars
    const bars = btn.querySelectorAll('span');
    if (open) {
      bars[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      bars[1].style.opacity   = '0';
      bars[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      bars.forEach(b => { b.style.transform = ''; b.style.opacity = ''; });
    }
  });

  // Close on link click
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      btn.querySelectorAll('span').forEach(b => { b.style.transform = ''; b.style.opacity = ''; });
    });
  });
})();


/* ── Intersection Observer: scroll-reveal ───────────────────── */
(function initReveal() {
  const targets = document.querySelectorAll(
    '.feature-card, .price-card, .testimonial-card, .cta-box'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Respect data-delay for staggered feature cards
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, Number(delay));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => observer.observe(el));
})();


/* ── Animated Counters ──────────────────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!counters.length) return;

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function animateCounter(el) {
    const target   = parseFloat(el.dataset.target);
    const duration = 1800;
    let start      = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      const elapsed  = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.floor(easeOut(progress) * target);
      el.textContent = value >= 1000
        ? (value / 1000).toFixed(value % 1000 === 0 ? 0 : 1) + 'k'
        : value;
      if (progress < 1) requestAnimationFrame(step);
      else {
        el.textContent = target >= 1000
          ? (target / 1000).toFixed(target % 1000 === 0 ? 0 : 1) + 'k'
          : target;
      }
    }
    requestAnimationFrame(step);
  }

  // Trigger when hero stats enter viewport
  const statsSection = document.querySelector('.hero-stats');
  if (!statsSection) return;

  const obs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      counters.forEach(el => animateCounter(el));
      obs.disconnect();
    }
  }, { threshold: 0.5 });

  obs.observe(statsSection);
})();


/* ── Billing Toggle (Monthly / Annual) ──────────────────────── */
(function initBillingToggle() {
  const toggle      = document.getElementById('billingToggle');
  const monthLabel  = document.getElementById('monthlyLabel');
  const annualLabel = document.getElementById('annualLabel');
  const prices      = document.querySelectorAll('.price-num[data-monthly]');

  if (!toggle) return;

  toggle.addEventListener('change', () => {
    const isAnnual = toggle.checked;

    monthLabel.classList.toggle('active', !isAnnual);
    annualLabel.classList.toggle('active',  isAnnual);

    prices.forEach(el => {
      const val = isAnnual ? el.dataset.annual : el.dataset.monthly;
      // Animate price flip
      el.style.transform   = 'translateY(-6px)';
      el.style.opacity     = '0';
      setTimeout(() => {
        el.textContent       = val;
        el.style.transform   = 'translateY(0)';
        el.style.opacity     = '1';
      }, 180);
    });
  });
})();


/* ── Smooth scroll for nav links ────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


/* ── Active nav link on scroll ──────────────────────────────── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === '#' + entry.target.id) {
            a.style.color = '#00d4ff';
          }
        });
      }
    });
  }, { threshold: 0.5 });

  sections.forEach(s => obs.observe(s));
})();


/* ── Mouse-follow parallax on hero orbs ────────────────────── */
(function initParallax() {
  const orbs = document.querySelectorAll('.orb');
  window.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    orbs.forEach((orb, i) => {
      const factor = (i + 1) * 10;
      orb.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
    });
  }, { passive: true });
})();
