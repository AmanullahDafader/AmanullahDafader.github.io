(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Day / night toggle. The button names the mode it switches to. */
  var toggle = document.getElementById('theme-toggle');
  var label = toggle.querySelector('.theme-label');
  function theme() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function syncLabel() { label.textContent = theme() === 'dark' ? 'Day mode' : 'Night mode'; }
  toggle.addEventListener('click', function () {
    var next = theme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('mad-theme', next); } catch (e) {}
    syncLabel();
  });
  syncLabel();

  /* Typing line in the hero */
  var typeEl = document.querySelector('.type');
  if (typeEl) {
    var text = typeEl.getAttribute('data-text');
    if (reduce) {
      typeEl.textContent = text; typeEl.classList.add('done');
    } else {
      var i = 0;
      setTimeout(function step() {
        typeEl.textContent = text.slice(0, ++i);
        if (i < text.length) setTimeout(step, 38);
        else typeEl.classList.add('done');
      }, 700);
    }
  }

  /* Scroll reveal */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* Full-page network background. Dots drift, nearby dots link, and dots link to the cursor. */
  var canvas = document.getElementById('bg');
  if (canvas && !reduce) {
    var ctx = canvas.getContext('2d');
    var dots = [], W = 0, H = 0, raf = null, mouse = { x: -999, y: -999 };
    var LINK = 140, NEAR_MOUSE = 180;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(110, Math.floor((W * H) / 13000));
      dots = [];
      for (var n = 0; n < count; n++) {
        dots.push({ x: Math.random() * W, y: Math.random() * H,
                    vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3 });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, W, H);
      var rgb = theme() === 'light' ? '20, 121, 166' : '95, 212, 242';
      var a, b, p, q, dx, dy, d;
      for (a = 0; a < dots.length; a++) {
        p = dots[a];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        for (b = a + 1; b < dots.length; b++) {
          q = dots[b];
          dx = p.x - q.x; dy = p.y - q.y;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.2 * (1 - d / LINK)) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        dx = p.x - mouse.x; dy = p.y - mouse.y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < NEAR_MOUSE) {
          ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.35 * (1 - d / NEAR_MOUSE)) + ')';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(' + rgb + ',0.65)';
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }

    resize();
    frame();
    window.addEventListener('resize', function () { cancelAnimationFrame(raf); resize(); frame(); });
    window.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseleave', function () { mouse.x = -999; mouse.y = -999; });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) cancelAnimationFrame(raf); else frame();
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
