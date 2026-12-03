/* =========================================================
   EASTER EGG: la estrella de la portada + BUSCAMINAS
   - Haz clic en la estrella: cada trozo se rellena de blanco.
   - Con los 10 trozos rellenos se puede abrir el buscaminas.
   - Al volver al portfolio la estrella se vacía otra vez.
   ========================================================= */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const I18N = window.I18N || { lang: 'es', t: (es) => es, onChange() {} };
  const T = (es, en, it) => I18N.t(es, en, it);
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } },
  };

  /* ---------------------------------------------------------
     1. LA ESTRELLA
     --------------------------------------------------------- */
  const star = document.querySelector('.hero__star');
  const prompt = $('eggPrompt');
  if (!star || !prompt) return;

  const outline = star.querySelector('polygon');
  const pts = outline.getAttribute('points').trim().split(/\s+/).map((p) => p.split(',').map(Number));
  const C = [50, 53];                                   // centro de la estrella
  const body = document.createElementNS(NS, 'g');
  body.setAttribute('class', 'star__body');
  const pieces = pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const t = document.createElementNS(NS, 'polygon');
    t.setAttribute('points', `${C.join(',')} ${p.join(',')} ${q.join(',')}`);
    t.setAttribute('class', 'star__piece');
    body.append(t);
    return t;
  });
  outline.remove();
  body.append(outline);                                 // el contorno queda encima de los trozos
  star.append(body);
  star.setAttribute('tabindex', '0');
  star.setAttribute('role', 'button');
  const starLabel = (n) => T(`Estrella: ${n} de 10`, `Star: ${n} of 10`, `Stella: ${n} su 10`);
  star.setAttribute('aria-label', starLabel(0));

  const filled = () => pieces.filter((p) => p.classList.contains('is-filled')).length;
  function bump() {
    if (reduced) return;
    body.classList.remove('is-bump'); void body.getBoundingClientRect(); body.classList.add('is-bump');
  }
  function fill(piece) {
    if (piece.classList.contains('is-filled')) { bump(); return; }
    piece.classList.add('is-filled');
    bump();
    const n = filled();
    star.setAttribute('aria-label', starLabel(n));
    document.dispatchEvent(new CustomEvent('star:fill', { detail: { filled: n, total: pieces.length } }));
    if (n === pieces.length) { star.classList.add('is-full'); showPrompt(true); }
  }
  function resetStar() {
    pieces.forEach((p) => p.classList.remove('is-filled'));
    star.classList.remove('is-full');
    star.setAttribute('aria-label', starLabel(0));
  }
  pieces.forEach((p) => p.addEventListener('click', (e) => { e.stopPropagation(); fill(p); }));
  star.addEventListener('click', () => { if (filled() === pieces.length) showPrompt(true); });
  star.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const next = pieces.find((p) => !p.classList.contains('is-filled'));
    if (next) fill(next); else showPrompt(true);
  });

  function showPrompt(on) {
    if (on) {
      prompt.hidden = false;
      requestAnimationFrame(() => prompt.classList.add('is-on'));
      setTimeout(() => $('eggPlay').focus({ preventScroll: true }), 60);
    } else {
      prompt.classList.remove('is-on');
      setTimeout(() => { if (!prompt.classList.contains('is-on')) prompt.hidden = true; }, 300);
    }
  }
  $('eggLater').addEventListener('click', () => { showPrompt(false); star.focus({ preventScroll: true }); });
  $('eggPlay').addEventListener('click', () => { showPrompt(false); openGame(); });

  /* ---------------------------------------------------------
     2. BUSCAMINAS
     --------------------------------------------------------- */
  const game = $('mines');
  const grid = $('mGrid');
  const LEVELS = {
    beginner: { name: 'Principiante', name_en: 'Beginner', name_it: 'Principiante', rows: 8, cols: 8, mines: 10 },
    intermediate: { name: 'Intermedio', name_en: 'Intermediate', name_it: 'Intermedio', rows: 16, cols: 16, mines: 40 },
    expert: { name: 'Experto', name_en: 'Expert', name_it: 'Esperto', rows: 16, cols: 30, mines: 99 },
    custom: { name: 'Personalizado', name_en: 'Custom', name_it: 'Personalizzato', rows: 12, cols: 20, mines: 40 },
  };
  const saved = store.get('mines.custom');
  if (saved) Object.assign(LEVELS.custom, saved);

  let level = store.get('mines.level') || 'beginner';
  if (!LEVELS[level]) level = 'beginner';
  let useQuestion = store.get('mines.question') !== false;
  let flagMode = false;
  let R, Cc, M, cells, state, opened, flags, timer, seconds, paused, focusIdx;
  // state: 'ready' | 'play' | 'won' | 'lost'

  const lvName = (k) => T(LEVELS[k].name, LEVELS[k].name_en, LEVELS[k].name_it);
  const cellLabel = (i) => T(`Casilla ${Math.floor(i / Cc) + 1}, ${(i % Cc) + 1}`, `Square ${Math.floor(i / Cc) + 1}, ${(i % Cc) + 1}`, `Casella ${Math.floor(i / Cc) + 1}, ${(i % Cc) + 1}`);
  const narrow = () => window.matchMedia('(max-width: 700px)').matches;
  function dims() {
    const L = LEVELS[level];
    // En pantallas estrechas el tablero de experto se pone en vertical (30 × 16)
    if (narrow() && L.cols > L.rows) return { rows: L.cols, cols: L.rows, mines: L.mines };
    return { rows: L.rows, cols: L.cols, mines: L.mines };
  }

  const pad3 = (n) => (n < 0 ? '-' + String(Math.min(99, -n)).padStart(2, '0') : String(Math.min(999, n)).padStart(3, '0'));
  const setFace = (f) => { $('mFace').dataset.face = f; };
  const updCounter = () => { $('mCount').textContent = pad3(M - flags); };
  const updTimer = () => { $('mTime').textContent = pad3(seconds); };
  const neighbours = (i) => {
    const r = Math.floor(i / Cc), c = i % Cc, out = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < R && cc >= 0 && cc < Cc) out.push(rr * Cc + cc);
    }
    return out;
  };

  function newGame() {
    ({ rows: R, cols: Cc, mines: M } = dims());
    M = Math.min(M, R * Cc - 1);
    cells = Array.from({ length: R * Cc }, () => ({ mine: false, n: 0, open: false, mark: 0 })); // mark: 0 nada, 1 bandera, 2 ?
    state = 'ready'; opened = 0; flags = 0; seconds = 0; paused = false; focusIdx = 0;
    lastResult = null;
    clearInterval(timer); timer = null;
    setFace('smile'); updCounter(); updTimer();
    $('mResult').hidden = true;
    $('mBoard').classList.remove('is-paused');
    $('mPauseBtn').setAttribute('aria-pressed', 'false');
    grid.style.setProperty('--cols', Cc);
    grid.style.setProperty('--rows', R);
    grid.setAttribute('aria-rowcount', R); grid.setAttribute('aria-colcount', Cc);
    let html = '';
    for (let i = 0; i < R * Cc; i++) html += `<button class="mc" type="button" data-i="${i}" tabindex="${i === 0 ? 0 : -1}" aria-label="${cellLabel(i)}"></button>`;
    grid.innerHTML = html;
    sizeCells();
    renderLevelUI();
    showRecord();
  }

  function sizeCells() {
    // Tamaño de casilla para que el tablero quepa en pantalla
    const wrap = $('mScroll');
    const availW = Math.min(wrap.clientWidth || window.innerWidth, window.innerWidth) - 24;
    const availH = window.innerHeight - (narrow() ? 250 : 330);
    const s = Math.max(16, Math.min(34, Math.floor(availW / Cc), Math.floor(Math.max(availH, 260) / R)));
    grid.style.setProperty('--cell', s + 'px');
  }

  function placeMines(safe) {
    const banned = new Set([safe, ...neighbours(safe)]);
    if (R * Cc - banned.size < M) banned.clear(), banned.add(safe);
    let placed = 0;
    while (placed < M) {
      const k = Math.floor(Math.random() * R * Cc);
      if (banned.has(k) || cells[k].mine) continue;
      cells[k].mine = true; placed++;
    }
    cells.forEach((c, i) => { c.n = neighbours(i).filter((j) => cells[j].mine).length; });
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => { if (!paused && seconds < 999) { seconds++; updTimer(); } }, 1000);
  }

  const btn = (i) => grid.children[i];
  function paint(i) {
    const c = cells[i], b = btn(i);
    b.className = 'mc';
    b.textContent = '';
    if (c.open) {
      b.classList.add('is-open');
      if (c.mine) b.classList.add('is-mine');
      else if (c.n) { b.classList.add('n' + c.n); b.textContent = c.n; }
      b.setAttribute('aria-label', c.mine ? T('Mina', 'Mine', 'Mina') : c.n ? T(`${c.n} minas alrededor`, `${c.n} mines around`, `${c.n} mine intorno`) : T('Vacía', 'Empty', 'Vuota'));
    } else if (c.mark === 1) { b.classList.add('is-flag'); b.setAttribute('aria-label', T('Bandera', 'Flag', 'Bandierina')); }
    else if (c.mark === 2) { b.classList.add('is-q'); b.textContent = '?'; b.setAttribute('aria-label', T('Interrogación', 'Question mark', 'Punto interrogativo')); }
    else b.setAttribute('aria-label', cellLabel(i));
  }

  function open(i) {
    const c = cells[i];
    if (c.open || c.mark === 1) return;
    if (state === 'ready') { placeMines(i); state = 'play'; startTimer(); }
    if (c.mine) { lose(i); return; }
    // Relleno por inundación de las casillas vacías
    const stack = [i];
    while (stack.length) {
      const k = stack.pop(), ck = cells[k];
      if (ck.open || ck.mark === 1) continue;
      ck.open = true; ck.mark = 0; opened++; paint(k);
      if (ck.n === 0) neighbours(k).forEach((j) => { if (!cells[j].open) stack.push(j); });
    }
    if (opened === R * Cc - M) win();
  }

  function chord(i) {
    const c = cells[i];
    if (!c.open || !c.n) return;
    const around = neighbours(i);
    if (around.filter((j) => cells[j].mark === 1).length !== c.n) return;
    around.forEach((j) => { if (state === 'play' && !cells[j].open && cells[j].mark !== 1) open(j); });
  }

  function mark(i) {
    const c = cells[i];
    if (c.open || state === 'won' || state === 'lost') return;
    if (c.mark === 0) { c.mark = 1; flags++; }
    else if (c.mark === 1) { c.mark = useQuestion ? 2 : 0; flags--; }
    else c.mark = 0;
    paint(i); updCounter();
  }

  function act(i, asFlag) {
    if (state === 'won' || state === 'lost' || paused) return;
    if (asFlag) { mark(i); return; }
    if (cells[i].open) chord(i); else open(i);
  }

  function lose(i) {
    state = 'lost'; clearInterval(timer); setFace('dead');
    cells.forEach((c, k) => {
      if (c.mine && c.mark !== 1) { c.open = true; paint(k); }
      else if (!c.mine && c.mark === 1) { btn(k).className = 'mc is-open is-wrong'; btn(k).setAttribute('aria-label', T('Bandera incorrecta', 'Wrong flag', 'Bandierina sbagliata')); }
    });
    btn(i).classList.add('is-boom');
    result(false);
  }

  function win() {
    state = 'won'; clearInterval(timer); setFace('cool');
    cells.forEach((c, k) => { if (c.mine && c.mark !== 1) { c.mark = 1; paint(k); } });
    flags = M; updCounter();
    let rec = false;
    if (level !== 'custom') {
      const best = store.get('mines.best') || {};
      if (!best[level] || seconds < best[level]) { best[level] = seconds; store.set('mines.best', best); rec = true; }
    }
    result(true, rec);
    showRecord();
  }

  let lastResult = null;
  function result(won, rec) {
    lastResult = { won, rec };
    const box = $('mResult');
    box.dataset.kind = won ? 'win' : 'lose';
    resultText();
    box.hidden = false;
    setTimeout(() => {
      $('mRetry').focus({ preventScroll: true });
      box.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
    }, reduced ? 0 : 450);
  }

  function resultText() {
    if (!lastResult) return;
    const { won, rec } = lastResult;
    $('mResultTitle').textContent = won ? T('¡Despejado!', 'Cleared!', 'Sminato!') : T('¡Boom!', 'Boom!', 'Boom!');
    $('mResultText').textContent = won
      ? T(`${lvName(level)} en ${seconds} s${rec ? ' · ¡nuevo récord!' : ''}`, `${lvName(level)} in ${seconds} s${rec ? ' · new record!' : ''}`, `${lvName(level)} in ${seconds} s${rec ? ' · nuovo record!' : ''}`)
      : T('Has pisado una mina. ¿Lo intentas otra vez?', 'You stepped on a mine. Try again?', 'Hai calpestato una mina. Riprovi?');
  }

  function showRecord() {
    const best = store.get('mines.best') || {};
    $('mBest').textContent = level === 'custom' ? T('Sin récord en personalizado', 'No records in custom mode', 'Nessun record in modalità personalizzata')
      : best[level] ? T(`Récord en ${lvName(level).toLowerCase()}: ${best[level]} s`, `${lvName(level)} record: ${best[level]} s`, `Record ${lvName(level).toLowerCase()}: ${best[level]} s`)
        : T(`Aún sin récord en ${lvName(level).toLowerCase()}`, `No ${lvName(level).toLowerCase()} record yet`, `Ancora nessun record in ${lvName(level).toLowerCase()}`);
  }

  function renderLevelUI() {
    document.querySelectorAll('.mlevel').forEach((b) => {
      const on = b.dataset.level === level;
      b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on));
    });
    $('mCustom').hidden = level !== 'custom';
    if (level === 'custom') {
      $('mRows').value = LEVELS.custom.rows; $('mCols').value = LEVELS.custom.cols; $('mMines').value = LEVELS.custom.mines;
    }
    $('mQ').setAttribute('aria-pressed', String(useQuestion));
    $('mFlagMode').setAttribute('aria-pressed', String(flagMode));
    game.classList.toggle('is-flagmode', flagMode);
  }

  function setPause(on) {
    if (state !== 'play' && on) return;
    paused = on;
    $('mBoard').classList.toggle('is-paused', on);
    $('mPauseBtn').setAttribute('aria-pressed', String(on));
  }

  /* ----- Eventos del tablero ----- */
  let pressTimer = null, longPressed = false, touchStart = null;
  grid.addEventListener('contextmenu', (e) => e.preventDefault());
  grid.addEventListener('mousedown', (e) => {
    const b = e.target.closest('.mc'); if (!b || state === 'won' || state === 'lost') return;
    if (e.button === 0) setFace('oh');
  });
  document.addEventListener('mouseup', () => { if (state === 'ready' || state === 'play') setFace('smile'); });
  grid.addEventListener('mouseup', (e) => {
    const b = e.target.closest('.mc'); if (!b || e.pointerType === 'touch') return;
    if (e.button === 2) act(+b.dataset.i, true);
  });
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.mc'); if (!b) return;
    if (longPressed) { longPressed = false; return; }
    act(+b.dataset.i, flagMode);
  });
  // Mantener pulsado (móvil) = bandera
  grid.addEventListener('touchstart', (e) => {
    const b = e.target.closest('.mc'); if (!b) return;
    longPressed = false;
    const t = e.touches[0]; touchStart = [t.clientX, t.clientY];
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      longPressed = true;
      act(+b.dataset.i, !flagMode);
      if (navigator.vibrate) try { navigator.vibrate(25); } catch (er) { /* nada */ }
    }, 380);
  }, { passive: true });
  grid.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    if (touchStart && Math.hypot(t.clientX - touchStart[0], t.clientY - touchStart[1]) > 10) clearTimeout(pressTimer);
  }, { passive: true });
  grid.addEventListener('touchend', () => clearTimeout(pressTimer));

  // Teclado dentro del tablero: flechas para moverse, Enter descubre, F o Espacio pone bandera
  grid.addEventListener('keydown', (e) => {
    const b = e.target.closest('.mc'); if (!b) return;
    let i = +b.dataset.i;
    const moves = { ArrowUp: -Cc, ArrowDown: Cc, ArrowLeft: -1, ArrowRight: 1 };
    if (moves[e.key] !== undefined) {
      e.preventDefault();
      const r = Math.floor(i / Cc), c = i % Cc;
      if (e.key === 'ArrowLeft' && c === 0) return;
      if (e.key === 'ArrowRight' && c === Cc - 1) return;
      const n = i + moves[e.key]; if (n < 0 || n >= R * Cc) return;
      btn(i).tabIndex = -1; btn(n).tabIndex = 0; btn(n).focus(); focusIdx = n;
      return void r;
    }
    if (e.key === 'f' || e.key === 'F' || e.key === ' ') { e.preventDefault(); act(i, true); }
  });

  /* ----- Controles ----- */
  $('mFace').addEventListener('click', newGame);
  $('mRetry').addEventListener('click', newGame);
  $('mResultBack').addEventListener('click', closeGame);
  $('mBack').addEventListener('click', closeGame);
  document.querySelectorAll('.mlevel').forEach((b) => b.addEventListener('click', () => {
    level = b.dataset.level; store.set('mines.level', level); newGame();
  }));
  $('mCustom').addEventListener('submit', (e) => {
    e.preventDefault();
    const rows = Math.max(5, Math.min(24, +$('mRows').value || 9));
    const cols = Math.max(5, Math.min(30, +$('mCols').value || 9));
    const mines = Math.max(1, Math.min(rows * cols - 9, +$('mMines').value || 10));
    Object.assign(LEVELS.custom, { rows, cols, mines });
    store.set('mines.custom', { rows, cols, mines });
    newGame();
  });
  $('mQ').addEventListener('click', () => { useQuestion = !useQuestion; store.set('mines.question', useQuestion); renderLevelUI(); });
  $('mFlagMode').addEventListener('click', () => { flagMode = !flagMode; renderLevelUI(); });
  $('mPauseBtn').addEventListener('click', () => setPause(!paused));
  window.addEventListener('resize', () => { if (!game.hidden) sizeCells(); });

  document.addEventListener('keydown', (e) => {
    if (game.hidden) return;
    if (e.key === 'F2') { e.preventDefault(); newGame(); }
    else if ((e.key === 'p' || e.key === 'P') && !/INPUT/.test(document.activeElement.tagName)) setPause(!paused);
    else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (paused) setPause(false); }
    else if (e.key === 'Tab') {
      // El foco se queda dentro del juego
      const f = [...game.querySelectorAll('button:not([tabindex="-1"]), input, [tabindex="0"]')].filter((x) => x.offsetParent !== null);
      const k = f.indexOf(document.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }, true);

  // Cambio de idioma con el juego abierto
  I18N.onChange(() => {
    star.setAttribute('aria-label', starLabel(filled()));
    if (game.hidden) return;
    showRecord(); resultText();
    if (cells && (state === 'ready' || state === 'play')) cells.forEach((_, i) => paint(i));
  });

  let lastFocus = null;
  function openGame() {
    lastFocus = document.activeElement;
    game.hidden = false;
    document.documentElement.classList.add('is-gaming');
    newGame();
    requestAnimationFrame(() => { game.classList.add('is-open'); sizeCells(); });
    setTimeout(() => $('mFace').focus({ preventScroll: true }), 80);
  }
  function closeGame() {
    clearInterval(timer);
    game.classList.remove('is-open');
    document.documentElement.classList.remove('is-gaming');
    setTimeout(() => { if (!game.classList.contains('is-open')) game.hidden = true; }, reduced ? 0 : 400);
    resetStar();                                   // hay que volver a rellenar la estrella para jugar
    window.scrollTo({ top: 0, behavior: 'auto' });
    star.focus({ preventScroll: true });
    void lastFocus;
  }
})();
