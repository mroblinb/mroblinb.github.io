/* =========================================================
   IDIOMA · Español / English / Italiano
   - En index.html cada texto traducible lleva su versión inglesa
     en data-en="..." y la italiana en data-it="..." (también
     data-en-aria-label / data-it-aria-label, title, alt y content).
   - El texto normal del HTML es el español.
   - Se recuerda el idioma elegido; la primera vez se usa el del navegador.
   ========================================================= */
(() => {
  'use strict';
  const KEY = 'lang';
  const LANGS = ['es', 'en', 'it'];
  const root = document.documentElement;
  const ATTRS = ['aria-label', 'title', 'alt', 'content', 'placeholder'];
  const listeners = [];

  const saved = (() => { try { return localStorage.getItem(KEY); } catch (e) { return null; } })();
  const browser = ((navigator.languages && navigator.languages[0]) || navigator.language || 'es').toLowerCase();
  let lang = LANGS.includes(saved) ? saved : browser.startsWith('es') ? 'es' : browser.startsWith('it') ? 'it' : 'en';

  // Texto de un elemento en el idioma actual (si falta el italiano se usa el inglés)
  const pick = (el, key) => {
    if (lang === 'es') return null;
    const it = key ? el.getAttribute(`data-it-${key}`) : el.getAttribute('data-it');
    const en = key ? el.getAttribute(`data-en-${key}`) : el.getAttribute('data-en');
    return lang === 'it' && it !== null ? it : en;
  };

  function apply() {
    root.lang = lang;
    document.querySelectorAll('[data-en], [data-it]').forEach((el) => {
      if (el.dataset.es === undefined) el.dataset.es = el.innerHTML;
      const v = pick(el);
      el.innerHTML = v === null ? el.dataset.es : v;
    });
    ATTRS.forEach((a) => {
      document.querySelectorAll(`[data-en-${a}], [data-it-${a}]`).forEach((el) => {
        const store = `data-es-${a}`;
        if (!el.hasAttribute(store)) el.setAttribute(store, el.getAttribute(a) || '');
        const v = pick(el, a);
        el.setAttribute(a, v === null ? el.getAttribute(store) : v);
      });
    });
    const t = document.querySelector('title');
    if (t) document.title = t.textContent;
    document.querySelectorAll('[data-set-lang]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.setLang === lang));
    });
    root.classList.remove('i18n-wait');
  }

  const I18N = {
    get lang() { return lang; },
    /** Texto en el idioma actual: I18N.t('Hola', 'Hello', 'Ciao') (sin italiano usa el inglés) */
    t: (es, en, it) => (lang === 'it' ? (it !== undefined ? it : en !== undefined ? en : es) : lang === 'en' && en !== undefined ? en : es),
    set(next) {
      if (!LANGS.includes(next) || next === lang) return;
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
