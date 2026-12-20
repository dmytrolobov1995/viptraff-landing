export function initNavigation() {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#mobile-nav');
  const mobile = window.matchMedia('(max-width: 760px)');
  document.documentElement.classList.add('has-navigation');

  function setOpen(open, restoreFocus = false) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    if (restoreFocus) toggle.focus();
  }

  toggle.addEventListener('click', () => setOpen(menu.hidden));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) setOpen(false, true);
  });
  document.addEventListener('click', (event) => {
    if (!menu.hidden && !toggle.contains(event.target) && !menu.contains(event.target))
      setOpen(false);
  });
  document.addEventListener('focusin', (event) => {
    if (!menu.hidden && !event.target.closest('.header')) setOpen(false);
  });
  mobile.addEventListener('change', () => {
    if (!mobile.matches) setOpen(false);
  });
}
