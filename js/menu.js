(function () {
  const hamburger = document.getElementById('hamburgerBtn');
  const overlay   = document.getElementById('menuOverlay');
  const menu      = document.getElementById('sideMenu');
  const closeBtn  = document.getElementById('menuClose');
  if (!hamburger) return;

  function openMenu() {
    menu.classList.add('is-open');
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
  }

  function closeMenu() {
    menu.classList.remove('is-open');
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.focus();
  }

  hamburger.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  overlay.addEventListener('click', closeMenu);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
})();
