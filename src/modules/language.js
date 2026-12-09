import translations from '../data/translations.json';

const storageKey = 'viptraff-language';

export function initLanguage() {
  const elements = [...document.querySelectorAll('[data-i18n]')].map((element) => ({
    element,
    english: element.textContent.replace(/\s+/g, ' ').trim(),
  }));
  const buttons = [...document.querySelectorAll('[data-language]')];
  const englishTitle = document.title;
  const description = document.querySelector('meta[name="description"]');
  const englishDescription = description.content;

  function setLanguage(language) {
    const translate = (text) => (language === 'ru' ? translations[text] || text : text);
    document.documentElement.lang = language;
    document.title = translate(englishTitle);
    description.content = translate(englishDescription);
    elements.forEach(({ element, english }) => {
      element.textContent = translate(english);
    });
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    });
    document
      .querySelector('.menu-toggle')
      .setAttribute('aria-label', translate('Toggle navigation'));
    document
      .querySelector('.hero__visual')
      .setAttribute(
        'aria-label',
        translate('Approximately 20 percent of subscribers become spenders'),
      );
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      /* Storage may be disabled. */
    }
  }

  const query = new URLSearchParams(window.location.search).get('lang');
  let saved;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    /* English is the fallback. */
  }
  const initial = query === 'ru' || query === 'en' ? query : saved;
  setLanguage(initial === 'ru' ? 'ru' : 'en');
  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      setLanguage(button.dataset.language);
      const url = new URL(window.location.href);
      url.searchParams.set('lang', button.dataset.language);
      history.replaceState(null, '', url);
    }),
  );
}
