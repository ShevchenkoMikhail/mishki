const i18n = (() => {
  let currentLang = localStorage.getItem('lang') || 'ru';
  let translations = {};

  const loadTranslations = async (lang) => {
    try {
      const response = await fetch(`lang/${lang}.json`);
      if (!response.ok) throw new Error(`Failed to load ${lang}.json`);
      translations = await response.json();
      return translations;
    } catch (error) {
      console.error('i18n: Failed to load translations', error);
      return {};
    }
  };

  const t = (key, defaultText = '') => {
    return key.split('.').reduce((obj, k) => obj?.[k], translations) || defaultText;
  };

  const translateElement = (element) => {
    // Handle data-i18n attribute
    const i18nKey = element.getAttribute('data-i18n');
    if (i18nKey) {
      const text = t(i18nKey, element.textContent);
      element.textContent = text;
    }

    // Handle data-i18n-placeholder
    const i18nPlaceholder = element.getAttribute('data-i18n-placeholder');
    if (i18nPlaceholder) {
      const placeholder = t(i18nPlaceholder, element.placeholder);
      element.placeholder = placeholder;
    }
  };

  const translatePage = () => {
    document.querySelectorAll('[data-i18n], [data-i18n-placeholder]').forEach(translateElement);
    document.documentElement.lang = currentLang;
    localStorage.setItem('lang', currentLang);
  };

  const setLanguage = async (lang) => {
    if (lang === currentLang) return;
    currentLang = lang;
    await loadTranslations(lang);
    translatePage();

    // Update language toggle button
    const langBtn = document.querySelector('.lang-toggle');
    if (langBtn) {
      langBtn.textContent = lang.toUpperCase();
      langBtn.setAttribute('data-lang', lang);
    }
  };

  const init = async () => {
    await loadTranslations(currentLang);
    translatePage();

    // Set up language toggle
    const langBtn = document.querySelector('.lang-toggle');
    if (langBtn) {
      langBtn.textContent = currentLang.toUpperCase();
      langBtn.setAttribute('data-lang', currentLang);

      const toggleLanguage = () => {
        const newLang = currentLang === 'ru' ? 'en' : 'ru';
        setLanguage(newLang);
      };

      // Support both click and touch events for better mobile compatibility
      langBtn.addEventListener('click', toggleLanguage);
      langBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        toggleLanguage();
      }, { passive: false });
    }
  };

  return { init, t, setLanguage, translatePage };
})();

document.addEventListener('DOMContentLoaded', i18n.init);
