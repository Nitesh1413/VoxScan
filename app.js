(() => {
  const sideNav = document.getElementById('sideNav');
  const navBackdrop = document.getElementById('navBackdrop');
  const menuBtn = document.getElementById('menuBtn');
  const logoutNav = document.getElementById('logoutNav');
  const profileBtn = document.getElementById('profileBtn');
  const toast = document.getElementById('toast');
  const pages = [...document.querySelectorAll('.page[data-page]')];
  const navItems = [...document.querySelectorAll('.nav-item[data-route]')];
  const routeButtons = [...document.querySelectorAll('[data-route]')];

  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 1900);
  }

  function setMenu(open) {
    sideNav.classList.toggle('open', open);
    navBackdrop.classList.toggle('open', open);
    menuBtn.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    sideNav.setAttribute('aria-hidden', String(!open));
  }

  function goTo(route) {
    const target = pages.find(page => page.dataset.page === route) || pages[0];
    pages.forEach(page => page.classList.toggle('active-page', page === target));

    navItems.forEach(item => item.classList.toggle('active', item.dataset.route === target.dataset.page));

    setMenu(false);
    history.replaceState({}, '', `#${target.dataset.page}`);
    if (target.dataset.page === 'home') {
      document.title = 'LingoLens — Home';
    } else {
      const label = target.dataset.page.replaceAll('-', ' ').replace(/\b\w/g, ch => ch.toUpperCase());
      document.title = `LingoLens — ${label}`;
    }
  }

  function handleInitialRoute() {
    const route = window.location.hash.replace('#', '') || 'home';
    goTo(pages.some(page => page.dataset.page === route) ? route : 'home');
  }

  menuBtn.addEventListener('click', () => setMenu(!sideNav.classList.contains('open')));
  navBackdrop.addEventListener('click', () => setMenu(false));
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') setMenu(false);
  });

  routeButtons.forEach(button => {
    button.addEventListener('click', () => goTo(button.dataset.route));
  });

  logoutNav.addEventListener('click', () => {
    setMenu(false);
    goTo('home');
    showToast('Logged out — demo profile reset');
  });

  profileBtn.addEventListener('click', () => {
    showToast('Default profile · LL-2048');
  });

  window.addEventListener('hashchange', handleInitialRoute);
  handleInitialRoute();
})();
