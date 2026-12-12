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

  /* Network dots in the hero. Lines join nearby dots. */
  var canvas = document.getElementById('net');
  if (canvas && !reduce) {
    var ctx = canvas.getContext('2d');
    var dots = [], W = 0, H = 0, raf;

    function resize() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(70, Math.floor((W * H) / 16000));
      dots = [];
      for (var n = 0; n < count; n++) {
        dots.push({ x: Math.random() * W, y: Math.random() * H,
                    vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 });
      }
    }

    function color() {
      return theme() === 'light' ? '47, 127, 168' : '95, 212, 242';
    }

    function frame() {
      ctx.clearRect(0, 0, W, H);
      var rgb = color();
      for (var a = 0; a < dots.length; a++) {
        var p = dots[a];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        for (var b = a + 1; b < dots.length; b++) {
          var q = dots[b];
          var dx = p.x - q.x, dy = p.y - q.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < 130) {
            ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.22 * (1 - d / 130)) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(' + rgb + ',0.7)';
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }

    resize();
    frame();
    window.addEventListener('resize', function () { cancelAnimationFrame(raf); resize(); frame(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) cancelAnimationFrame(raf); else frame();
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
