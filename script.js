(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.primary-nav');
  const year = document.querySelector('#current-year');
  const themeButton = document.querySelector('[data-theme-toggle]');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const root = document.documentElement;

  if (year) year.textContent = new Date().getFullYear();

  // Keep the chosen appearance between visits; dark mode is the default.
  const savedTheme = (() => {
    try { return localStorage.getItem('mad-theme'); } catch (_) { return null; }
  })();
  const applyTheme = (theme) => {
    const isLight = theme === 'light';
    root.dataset.theme = isLight ? 'light' : 'dark';
    if (themeButton) {
      const action = isLight ? 'night' : 'day';
      const icon = themeButton.querySelector('.theme-toggle-icon');
      const label = themeButton.querySelector('.theme-toggle-label');
      themeButton.setAttribute('aria-label', `Switch to ${action} mode`);
      themeButton.setAttribute('title', `Switch to ${action} mode`);
      if (icon) icon.textContent = isLight ? '☾' : '☼';
      if (label) label.textContent = isLight ? 'Night mode' : 'Day mode';
    }
    if (themeMeta) themeMeta.setAttribute('content', isLight ? '#f4f7f2' : '#0a0d0c');
  };
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');
  if (themeButton) {
    themeButton.addEventListener('click', () => {
      const nextTheme = root.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(nextTheme);
      try { localStorage.setItem('mad-theme', nextTheme); } catch (_) { /* Theme still works for this visit. */ }
    });
  }

  if (menuButton && navigation) {
    const closeMenu = () => {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      navigation.classList.remove('is-open');
    };

    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
      navigation.classList.toggle('is-open', !isOpen);
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  // Highlight the section currently in view in the desktop/mobile navigation.
  if ('IntersectionObserver' in window) {
    const sections = document.querySelectorAll('main section[id], section#contact');
    const navLinks = document.querySelectorAll('.primary-nav a[href^="#"]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });

    sections.forEach((section) => observer.observe(section));
  }
})();
