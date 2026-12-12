(() => {
  "use strict";

  // Edit your email here. Social links are set directly in index.html.
  const CONFIG = { email: "iamamanullahdafader@gmail.com" };

  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Email links and year
  $$("[data-email-link]").forEach(a => (a.href = `mailto:${CONFIG.email}`));
  $$("[data-email-text]").forEach(e => (e.textContent = CONFIG.email));
  $("#year").textContent = new Date().getFullYear();

  // Theme toggle (dark is the default)
  const themeBtn = $("#theme");
  const setTheme = m => {
    root.dataset.theme = m;
    themeBtn.setAttribute("aria-label", m === "dark" ? "Switch to light theme" : "Switch to dark theme");
    try { localStorage.setItem("mad-theme", m); } catch (e) {}
    window.dispatchEvent(new Event("themechange"));
  };
  themeBtn.onclick = () => setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  setTheme(root.dataset.theme || "dark");

  // Header shadow, scroll progress, back to top
  const header = $(".site-header");
  const bar = $("#progress");
  const toTop = $("#to-top");
  const onScroll = () => {
    const y = scrollY, max = root.scrollHeight - innerHeight;
    header.classList.toggle("scrolled", y > 20);
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    toTop.classList.toggle("show", y > 700);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.onclick = () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });

  // Mobile menu
  const menu = $("#menu");
  const setMenu = open => {
    header.classList.toggle("nav-open", open);
    menu.setAttribute("aria-expanded", open);
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  menu.onclick = () => setMenu(!header.classList.contains("nav-open"));
  $$(".nav a").forEach(a => (a.onclick = () => setMenu(false)));
  addEventListener("keydown", e => e.key === "Escape" && setMenu(false));

  // Highlight the nav link for the section in view
  const links = $$(".nav a");
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle("active", a.hash === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  links.forEach(a => { const s = $(a.hash); if (s) spy.observe(s); });

  // Reveal on scroll
  const io = new IntersectionObserver((es, o) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); }
  }), { threshold: 0.15 });
  $$(".reveal").forEach(el => io.observe(el));

  // Cursor spotlight on hover
  $$(".spot").forEach(el => el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", e.clientX - r.left + "px");
    el.style.setProperty("--y", e.clientY - r.top + "px");
  }));

  // Terminal typing in the hero
  const term = $("#term");
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const steps = [
    ["whoami", "Amanullah Dafader (MAD)"],
    ["cat goal.txt", "Red Team operations and ethical hacking"],
    ["ls focus/", "offensive-security  networking  linux  python  infrastructure"],
    ["status --stage", "Early-stage learner, studying full-time"]
  ];
  (async () => {
    term.textContent = "";
    for (const [cmd, out] of steps) {
      const row = document.createElement("div");
      row.className = "t-row";
      row.innerHTML = '<span class="t-prompt">mad@lab:~$</span> <span class="t-cmd"></span>';
      term.append(row);
      const el = row.querySelector(".t-cmd");
      for (const ch of cmd) { el.textContent += ch; await wait(40 + Math.random() * 40); }
      await wait(250);
      const o = document.createElement("div");
      o.className = "t-out";
      o.textContent = out;
      term.append(o);
      await wait(400);
    }
    const end = document.createElement("div");
    end.className = "t-row";
    end.innerHTML = '<span class="t-prompt">mad@lab:~$</span> <span class="caret"></span>';
    term.append(end);
  })();

  // Animated network background in the hero
  const cv = $("#net");
  const ctx = cv.getContext("2d");
  let W, H, pts = [], raf = 0, run = false;
  const rgb = () => (root.dataset.theme === "light" ? "27,24,19" : "236,229,214");
  const size = () => {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    pts = Array.from({ length: Math.min(70, (W * H / 16000) | 0) }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3
    }));
  };
  const draw = () => {
    const c = rgb();
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      if (!reduce) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) {
        ctx.strokeStyle = `rgba(${c},${0.16 * (1 - d / 130)})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    ctx.fillStyle = `rgba(${c},0.55)`;
    for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 6.283); ctx.fill(); }
  };
  const frame = () => { draw(); if (run) raf = requestAnimationFrame(frame); };
  const start = () => { if (!run && !reduce) { run = true; frame(); } };
  const stop = () => { run = false; cancelAnimationFrame(raf); };
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(cv);
  addEventListener("resize", () => { size(); if (reduce) draw(); });
  addEventListener("themechange", () => reduce && draw());
  size();
  if (reduce) draw();

  // Focus area carousel: buttons, dots, keyboard, swipe
  const car = $("[data-carousel]");
  const slides = $$("[data-slide]", car);
  const dots = $$("[data-dot]", car);
  const cur = $("[data-current]", car);
  const stage = $(".car-stage", car);
  let idx = 0;
  const go = n => {
    idx = (n + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle("active", k === idx); s.classList.toggle("prev", k < idx); });
    dots.forEach((d, k) => d.setAttribute("aria-current", k === idx));
    cur.textContent = idx + 1;
  };
  $("[data-prev]", car).onclick = () => go(idx - 1);
  $("[data-next]", car).onclick = () => go(idx + 1);
  dots.forEach((d, k) => (d.onclick = () => go(k)));
  car.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") go(idx + 1);
    if (e.key === "ArrowLeft") go(idx - 1);
  });
  let sx = null;
  stage.addEventListener("touchstart", e => (sx = e.touches[0].clientX), { passive: true });
  stage.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1));
    sx = null;
  });
  go(0);

  // Lab status filters
  const chips = $$(".chip");
  chips.forEach(c => (c.onclick = () => {
    chips.forEach(x => x.setAttribute("aria-pressed", x === c));
    $$(".lab").forEach(l => {
      const on = c.dataset.filter === "all" || l.dataset.status === c.dataset.filter;
      l.classList.toggle("hide", !on);
      if (on) { l.classList.remove("enter"); void l.offsetWidth; l.classList.add("enter"); }
    });
  }));

  // FAQ accordion
  $$(".faq-q").forEach(b => (b.onclick = () => {
    const item = b.parentElement, open = !item.classList.contains("open");
    item.classList.toggle("open", open);
    b.setAttribute("aria-expanded", open);
  }));

  // Photo: hide the frame's image if the file is missing
  const photo = $(".avatar img");
  photo.addEventListener("error", () => photo.remove());

  // Contact form opens the visitor's email app with the message filled in
  $("#form").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const n = f.get("name").trim(), m = f.get("message").trim(), from = f.get("email").trim();
    const subject = encodeURIComponent("Portfolio message from " + n);
    const body = encodeURIComponent(m + "\n\nFrom: " + n + " <" + from + ">");
    location.href = `mailto:${CONFIG.email}?subject=${subject}&body=${body}`;
    $("#note").textContent = "Your email app should open with this message.";
  });
})();
