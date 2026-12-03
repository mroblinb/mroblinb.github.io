/* =========================================================
   IDIOMA · Español / English
   - En index.html cada texto traducible lleva su versión inglesa
     en el atributo data-en="..." (también data-en-aria-label,
     data-en-title, data-en-alt y data-en-content).
   - El texto normal del HTML es el español.
   - Se recuerda el idioma elegido; la primera vez se usa el del navegador.
   ========================================================= */
(() => {
  'use strict';
  const KEY = 'lang';
  const root = document.documentElement;
  const ATTRS = ['aria-label', 'title', 'alt', 'content', 'placeholder'];
  const listeners = [];

  const saved = (() => { try { return localStorage.getItem(KEY); } catch (e) { return null; } })();
  const browser = ((navigator.languages && navigator.languages[0]) || navigator.language || 'es').toLowerCase();
  let lang = saved === 'es' || saved === 'en' ? saved : (browser.startsWith('es') ? 'es' : 'en');

  function apply() {
    root.lang = lang;
    // Textos
    document.querySelectorAll('[data-en]').forEach((el) => {
      if (el.dataset.es === undefined) el.dataset.es = el.innerHTML;
      el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.es;
    });
    // Atributos
    ATTRS.forEach((a) => {
      document.querySelectorAll(`[data-en-${a}]`).forEach((el) => {
        const store = `data-es-${a}`;
        if (!el.hasAttribute(store)) el.setAttribute(store, el.getAttribute(a) || '');
        el.setAttribute(a, lang === 'en' ? el.getAttribute(`data-en-${a}`) : el.getAttribute(store));
      });
    });
    const t = document.querySelector('title');
    if (t) document.title = lang === 'en' ? (t.dataset.en || t.textContent) : (t.dataset.es || t.textContent);
    // Botones del selector
    document.querySelectorAll('[data-set-lang]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.setLang === lang));
    });
    root.classList.remove('i18n-wait');
  }

  const I18N = {
    get lang() { return lang; },
    /** Devuelve el texto en el idioma actual: I18N.t('Hola', 'Hello') */
    t: (es, en) => (lang === 'en' && en !== undefined ? en : es),
    set(next) {
      if (next !== 'es' && next !== 'en') return;
      if (next === lang) return;
      lang = next;
      try { localStorage.setItem(KEY, lang); } catch (e) { /* sin almacenamiento */ }
      apply();
      listeners.forEach((fn) => { try { fn(lang); } catch (e) { console.error(e); } });
    },
    /** Avisa a los scripts para que regeneren sus textos */
    onChange(fn) { listeners.push(fn); },
  };
  window.I18N = I18N;

  apply();
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-set-lang]');
    if (b) I18N.set(b.dataset.setLang);
  });
})();
