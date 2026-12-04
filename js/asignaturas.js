/* =========================================================
   TRABAJOS POR ASIGNATURA + VISOR
   Pinta las pestañas y tarjetas a partir de js/trabajos.js y
   abre cada trabajo en una ventana:
   - pres / doc → páginas que se pasan (flechas, rueda, deslizar)
   - web        → la página funcionando dentro de la ventana
   - code       → el código con pestañas por archivo
   ========================================================= */
(() => {
  'use strict';
  const DATA = window.TRABAJOS || [];
  const tabs = document.getElementById('subjTabs');
  const panel = document.getElementById('subjPanel');
  if (!DATA.length || !tabs || !panel) return;

  const $ = (id) => document.getElementById(id);
  const I18N = window.I18N || { lang: 'es', t: (es) => es, onChange() {} };
  const T = (es, en, it) => I18N.t(es, en, it);
  const L = (o) => o[I18N.lang] || o.es;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');
  const base = (subj, it) => `asignaturas/${subj.id}/${it.id}/`;

  const KIND = () => ({
    pres: T('Presentación', 'Presentation', 'Presentazione'),
    doc: T('Documento', 'Document', 'Documento'),
    web: T('Web en vivo', 'Live site', 'Sito dal vivo'),
    code: T('Código', 'Code', 'Codice'),
  });

  let current = 0;
  const expanded = new Set();

  /* ---------- Pestañas y tarjetas ---------- */
  function renderTabs() {
    tabs.innerHTML = DATA.map((s, i) => {
      const n = s.items.length;
      return `<button class="subjtab${i === current ? ' is-active' : ''}" type="button" role="tab" aria-selected="${i === current}" data-i="${i}">
        <span>${esc(L(s).short)}</span><small>${n}</small></button>`;
    }).join('') + `<a class="subjtab subjtab--link" href="#laboratorio">${esc(T('Redes · Packet Tracer', 'Networks · Packet Tracer', 'Reti · Packet Tracer'))} <b aria-hidden="true">↓</b></a>`;
  }

  function cardHTML(subj, it, k) {
    const kinds = KIND();
    const thumb = it.type === 'pres' || it.type === 'doc'
      ? `<img src="${base(subj, it)}thumb.webp" alt="" loading="lazy" decoding="async">`
      : it.type === 'web'
        ? `<span class="wcard__icon" aria-hidden="true">&lt;/&gt;<i>${esc(T('Pruébala', 'Try it', 'Provalo'))}</i></span>`
        : `<pre class="wcard__code" aria-hidden="true">${esc(it.files.join('\n'))}</pre>`;
    const meta = it.pages ? `${it.pages} ${it.pages === 1 ? T('pág.', 'page', 'pag.') : T('págs.', 'pages', 'pagg.')}`
      : it.type === 'code' ? `${it.files.length} ${T('archivos', 'files', 'file')}` : '';
    return `<article class="wcard wcard--${it.type}" style="--k:${k}">
      <button class="wcard__open" type="button" data-s="${DATA.indexOf(subj)}" data-it="${esc(it.id)}">
        <span class="wcard__thumb wcard__thumb--${it.type}">${thumb}<span class="wcard__kind">${esc(kinds[it.type])}</span></span>
        <span class="wcard__body">
          <span class="wcard__title">${esc(L(it).t)}</span>
          <span class="wcard__desc">${esc(L(it).d)}</span>
          ${it.team ? `<span class="wcard__team">${esc(T('Con', 'With', 'Con'))} ${esc(it.team)}</span>` : ''}
          <span class="wcard__tags">${(it.tags || []).map((t) => `<em>${esc(t)}</em>`).join('')}</span>
          <span class="wcard__go">${esc(it.type === 'web' ? T('Abrir web', 'Open site', 'Apri sito') : it.type === 'code' ? T('Ver código', 'View code', 'Vedi codice') : T('Abrir', 'Open', 'Apri'))} <b aria-hidden="true">→</b><small>${esc(meta)}</small></span>
        </span>
      </button>
    </article>`;
  }

  function renderPanel() {
    const s = DATA[current];
    const all = expanded.has(s.id);
    const main = s.items.filter((x) => x.main);
    const shown = all || main.length === s.items.length ? s.items : main;
    const hidden = s.items.length - shown.length;
    panel.innerHTML = `
      <div class="subj__head">
        <h3 class="subj__name">${esc(L(s).name)}</h3>
        <span class="subj__count">${s.items.length} ${esc(s.items.length === 1 ? T('trabajo', 'piece of work', 'lavoro') : T('trabajos', 'pieces of work', 'lavori'))}</span>
      </div>
      <div class="wgrid">${shown.map((it, k) => cardHTML(s, it, k)).join('')}</div>
      ${hidden > 0 || all && main.length < s.items.length ? `<button class="subj__more" type="button" data-more>${esc(all ? T('Ver menos', 'Show fewer', 'Mostra meno') : T(`Ver todos (${hidden} más)`, `Show all (${hidden} more)`, `Mostra tutti (altri ${hidden})`))}</button>` : ''}
      ${s.talleres ? `<div class="talleres"><span class="tag tag--red">${esc(T('Talleres en clase', 'In-class workshops', 'Laboratori in classe'))}</span>
        <p>${esc(T('Prácticas guiadas hechas en el aula sobre Windows Server 2019 y Active Directory:', 'Guided practicals done in class on Windows Server 2019 and Active Directory:', 'Esercitazioni guidate svolte in aula su Windows Server 2019 e Active Directory:'))}</p>
        <ul class="list">${s.talleres.map((t) => `<li>${esc(L(t))}</li>`).join('')}</ul></div>` : ''}`;
  }

  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('.subjtab[data-i]'); if (!b) return;
    current = +b.dataset.i; renderTabs(); renderPanel();
  });
  tabs.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    current = (current + (e.key === 'ArrowRight' ? 1 : -1) + DATA.length) % DATA.length;
    renderTabs(); renderPanel(); tabs.querySelector('.is-active').focus();
  });
  panel.addEventListener('click', (e) => {
    if (e.target.closest('[data-more]')) {
      const id = DATA[current].id; expanded.has(id) ? expanded.delete(id) : expanded.add(id); renderPanel(); return;
    }
    const b = e.target.closest('.wcard__open'); if (!b) return;
    const s = DATA[+b.dataset.s];
    open(s, s.items.find((x) => x.id === b.dataset.it), b);
  });

  /* ---------- Visor ---------- */
  const viewer = $('viewer'), stage = $('vwStage'), nav = $('vwNav');
  const range = $('vwRange'), count = $('vwCount');
  let cur = null, page = 1, lastFocus = null, codeTab = 0;

  function open(subj, it, from) {
    cur = { subj, it }; page = 1; codeTab = 0; lastFocus = from;
    viewer.hidden = false;
    viewer.dataset.type = it.type;
    document.documentElement.classList.add('is-viewing');
    fillHeader();
    if (it.type === 'pres' || it.type === 'doc') {
      nav.hidden = false;
      range.max = it.pages; range.value = 1;
      stage.innerHTML = `<div class="viewer__page"><img id="vwImg" alt=""></div>`;
      show(1);
    } else if (it.type === 'web') {
      nav.hidden = true;
      stage.innerHTML = `<iframe class="viewer__frame" src="${esc(it.src)}" title="${esc(L(it).t)}" loading="lazy"></iframe>
        <a class="viewer__ext" href="${esc(it.src)}" target="_blank" rel="noopener">${esc(T('Abrir en otra pestaña', 'Open in a new tab', 'Apri in un\'altra scheda'))} ↗</a>`;
    } else {
      nav.hidden = true;
      stage.innerHTML = `<div class="viewer__code"><div class="codetabs" role="tablist">${it.files.map((f, i) =>
        `<button type="button" role="tab" data-f="${i}" aria-selected="${i === 0}">${esc(f)}</button>`).join('')}</div><pre><code id="vwCode"></code></pre></div>`;
      loadCode(0);
    }
    requestAnimationFrame(() => viewer.classList.add('is-open'));
    setTimeout(() => viewer.querySelector('.viewer__close').focus({ preventScroll: true }), 50);
  }
  function fillHeader() {
    const { subj, it } = cur;
    $('vwSubject').textContent = `${L(subj).short} · ${KIND()[it.type]}`;
    $('vwTitle').textContent = L(it).t;
  }
  function close() {
    viewer.classList.remove('is-open');
    document.documentElement.classList.remove('is-viewing');
    setTimeout(() => { if (!viewer.classList.contains('is-open')) { viewer.hidden = true; stage.innerHTML = ''; } }, reduced ? 0 : 300);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  function src(n) { return `${base(cur.subj, cur.it)}${pad(n)}.webp`; }
  function show(n) {
    const it = cur.it;
    page = Math.max(1, Math.min(it.pages, n));
    const img = $('vwImg');
    img.classList.remove('is-in'); void img.offsetWidth;
    img.src = src(page);
    img.alt = `${L(it).t} · ${page} / ${it.pages}`;
    img.classList.add('is-in');
    stage.scrollTop = 0;
    range.value = page;
    count.textContent = `${page} / ${it.pages}`;
    $('vwPrev').disabled = page === 1;
    $('vwNext').disabled = page === it.pages;
    // precarga la siguiente y la anterior
    [page + 1, page - 1].forEach((k) => { if (k >= 1 && k <= it.pages) { const p = new Image(); p.src = src(k); } });
  }

  async function loadCode(i) {
    codeTab = i;
    stage.querySelectorAll('.codetabs button').forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
    const box = $('vwCode');
    box.textContent = T('Cargando…', 'Loading…', 'Caricamento…');
    try {
      const r = await fetch(cur.it.dir + cur.it.files[i]);
      box.textContent = r.ok ? await r.text() : T('No se pudo cargar el archivo.', 'The file could not be loaded.', 'Impossibile caricare il file.');
    } catch (e) { box.textContent = T('No se pudo cargar el archivo.', 'The file could not be loaded.', 'Impossibile caricare il file.'); }
  }

  viewer.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) close();
    const f = e.target.closest('.codetabs button'); if (f) loadCode(+f.dataset.f);
  });
  $('vwPrev').addEventListener('click', () => show(page - 1));
  $('vwNext').addEventListener('click', () => show(page + 1));
  range.addEventListener('input', () => show(+range.value));
  document.addEventListener('keydown', (e) => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    const paged = cur && (cur.it.type === 'pres' || cur.it.type === 'doc');
    if (paged && (e.key === 'ArrowRight' || e.key === 'PageDown')) { e.preventDefault(); show(page + 1); }
    else if (paged && (e.key === 'ArrowLeft' || e.key === 'PageUp')) { e.preventDefault(); show(page - 1); }
    else if (paged && e.key === 'Home') { e.preventDefault(); show(1); }
    else if (paged && e.key === 'End') { e.preventDefault(); show(cur.it.pages); }
    else if (e.key === 'Tab') {
      const f = [...viewer.querySelectorAll('button:not([disabled]), input, a, iframe')].filter((x) => x.offsetParent !== null);
      const k = f.indexOf(document.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }, true);
  // Deslizar en el móvil (solo en presentaciones; los documentos se desplazan)
  let sx = null, sy = null;
  stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (sx === null || !cur || (cur.it.type !== 'pres' && cur.it.type !== 'doc')) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(page + (dx < 0 ? 1 : -1));
    sx = null;
  });

  I18N.onChange(() => {
    renderTabs(); renderPanel();
    if (!viewer.hidden && cur) {
      fillHeader();
      if (cur.it.type === 'pres' || cur.it.type === 'doc') show(page);
    }
  });

  renderTabs(); renderPanel();
})();
