/* =========================================================
   LAS ESTRELLAS HERMANAS
   Tres mascotas que te siguen con la mirada:
   - Mayor (blanca): en la portada, junto a tu nombre.
   - Mediana (roja): te acompaña por toda la web, abajo a la izquierda.
   - Pequeña (negra): asomada a la tarjeta de contacto.
   Los textos de cada una se editan en LINES (español), LINES_EN (inglés) y LINES_IT (italiano).
   ========================================================= */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const I18N = window.I18N || { lang: 'es', t: (es) => es, onChange() {} };
  const T = (es, en, it) => I18N.t(es, en, it);

  const LINES = {
    mayor: ['¡Hola! Soy la hermana mayor', '¿Ves la estrella grande? Es nuestra madre', 'Me gusta mirarte', '¡Ay, cosquillas!'],
    mediana: ['¡Hola! Soy la hermana mediana', '¡Aquí sigo!', 'Pulsa Esc para el menú de pausa', 'No me pierdas de vista', '¡Hop!'],
    pequena: ['¡Hola! Soy la pequeña', 'Marco contesta rápido', '¡Escríbele!', 'Me encanta esta tarjeta'],
  };
  const LINES_EN = {
    mayor: ["Hi! I'm the big sister", 'See the big star? That is our mum', 'I like watching you', 'Hey, that tickles!'],
    mediana: ["Hi! I'm the middle sister", 'Still here!', 'Press Esc for the pause menu', "Don't lose sight of me", 'Hop!'],
    pequena: ["Hi! I'm the little one", 'Marco replies fast', 'Write to him!', 'I love this card'],
  };
  const LINES_IT = {
    mayor: ['Ciao! Sono la sorella maggiore', 'Vedi la stella grande? È nostra madre', 'Mi piace guardarti', 'Ehi, mi fai il solletico!'],
    mediana: ['Ciao! Sono la sorella di mezzo', 'Sono ancora qui!', 'Premi Esc per il menu di pausa', 'Non perdermi di vista', 'Hop!'],
    pequena: ['Ciao! Sono la più piccola', 'Marco risponde in fretta', 'Scrivigli!', 'Adoro questo biglietto'],
  };
  const SECTION_LINES_IT = {
    'sobre-mi': 'Questo è Marco',
    skills: "Clicca un'area della ruota",
    experiencia: 'Il suo percorso, passo dopo passo',
    formacion: 'Qui studia ASIR',
    cursos: 'Gira le carte!',
    portfolio: 'Progetti con il loro codice',
    asignaturas: 'Apri un lavoro e sfoglialo',
    laboratorio: 'Prova a fare un ping!',
    idiomas: 'Parla quattro lingue',
    contacto: 'La mia sorellina ti aspetta lì',
  };
  const SECTION_LINES_EN = {
    'sobre-mi': 'This is Marco',
    skills: 'Click an area of the wheel',
    experiencia: 'His path, step by step',
    formacion: 'This is where he studies ASIR',
    cursos: 'Flip the cards!',
    portfolio: 'Projects with their code',
    asignaturas: 'Open any work and flip through it',
    laboratorio: 'Try sending a ping!',
    idiomas: 'He speaks four languages',
    contacto: 'My little sister is waiting there',
  };
  const SECTION_LINES = {
    'sobre-mi': 'Este es Marco',
    skills: 'Pincha un área de la rueda',
    experiencia: 'Su recorrido, paso a paso',
    formacion: 'Aquí estudia ASIR',
    cursos: '¡Dales la vuelta a las tarjetas!',
    portfolio: 'Proyectos con su código',
    asignaturas: 'Abre un trabajo y pasa sus páginas',
    laboratorio: '¡Prueba a hacer un ping!',
    idiomas: 'Habla cuatro idiomas',
    contacto: 'Mi hermana pequeña te espera ahí',
  };

  // Estrella de 5 puntas centrada en 0,0
  const starPoints = (R, r) => Array.from({ length: 10 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 5, rad = k % 2 ? r : R;
    return `${(Math.cos(a) * rad).toFixed(1)},${(Math.sin(a) * rad).toFixed(1)}`;
  }).join(' ');

  function build(el) {
    const name = el.dataset.buddy;
    el.innerHTML = `
      <span class="buddy__bubble" role="status" aria-live="polite"></span>
      <svg class="buddy__svg" viewBox="-62 -62 124 124" aria-hidden="true">
        <g class="buddy__body">
          <polygon class="buddy__star" points="${starPoints(54, 25)}"/>
          <g class="buddy__face">
            <ellipse class="buddy__cheek" cx="-20" cy="9" rx="5" ry="3"/>
            <ellipse class="buddy__cheek" cx="20" cy="9" rx="5" ry="3"/>
            <g class="buddy__eye buddy__eye--l">
              <ellipse class="buddy__white" cx="-11" cy="-3" rx="7.5" ry="9.5"/>
              <g class="buddy__pupil"><circle cx="-11" cy="-3" r="4.3"/><circle class="buddy__shine" cx="-9.6" cy="-5" r="1.4"/></g>
            </g>
            <g class="buddy__eye buddy__eye--r">
              <ellipse class="buddy__white" cx="11" cy="-3" rx="7.5" ry="9.5"/>
              <g class="buddy__pupil"><circle cx="11" cy="-3" r="4.3"/><circle class="buddy__shine" cx="12.4" cy="-5" r="1.4"/></g>
            </g>
            <path class="buddy__happy" d="M-16-4q5-6 10 0M6-4q5-6 10 0"/>
            <path class="buddy__mouth" d="M-5 11q5 5 10 0"/>
            <path class="buddy__mouth--open" d="M-6 9h12q0 9-6 9t-6-9z"/>
            <ellipse class="buddy__mouth--o" cx="0" cy="13" rx="3.2" ry="4"/>
          </g>
        </g>
      </svg>`;
    const b = {
      name, el,
      body: el.querySelector('.buddy__body'),
      face: el.querySelector('.buddy__face'),
      pupils: [...el.querySelectorAll('.buddy__pupil')],
      bubble: el.querySelector('.buddy__bubble'),
      cur: { px: 0, py: 0, fx: 0, fy: 0, tilt: 0 },
      visible: true, bubbleTimer: null, line: 0,
    };
    el.addEventListener('click', () => {
      hop(b); mood(b, 'surprised', 700);
      const lines = I18N.lang === 'it' ? LINES_IT[name] : I18N.lang === 'en' ? LINES_EN[name] : LINES[name];
      say(b, lines[b.line++ % lines.length]);
    });
    return b;
  }

  function hop(b) {
    if (reduced) return;
    b.el.classList.remove('is-hop'); void b.el.offsetWidth; b.el.classList.add('is-hop');
  }
  function mood(b, m, ms) {
    b.el.dataset.mood = m;
    clearTimeout(b.moodTimer);
    if (ms) b.moodTimer = setTimeout(() => { b.el.dataset.mood = ''; }, ms);
  }
  function say(b, text, ms = 2600) {
    b.bubble.textContent = text;
    b.el.classList.add('is-talking');
    clearTimeout(b.bubbleTimer);
    b.bubbleTimer = setTimeout(() => b.el.classList.remove('is-talking'), ms);
  }
  function blinkLoop(b) {
    setTimeout(() => {
      if (!reduced) { b.el.classList.add('is-blink'); setTimeout(() => b.el.classList.remove('is-blink'), 150); }
      blinkLoop(b);
    }, 2200 + Math.random() * 4000);
  }

  const buddies = [...document.querySelectorAll('[data-buddy]')].map(build);
  if (!buddies.length) return;
  const by = Object.fromEntries(buddies.map((b) => [b.name, b]));
  buddies.forEach(blinkLoop);

  // Solo se animan las que están en pantalla
  const vis = new IntersectionObserver((es) => es.forEach((e) => {
    const b = buddies.find((x) => x.el === e.target); if (b) b.visible = e.isIntersecting;
  }));
  buddies.forEach((b) => vis.observe(b.el));

  /* ----- Seguir el ratón (o el dedo) ----- */
  let mouse = null, lastMove = 0;
  const setTarget = (x, y) => { mouse = { x, y }; lastMove = performance.now(); };
  window.addEventListener('pointermove', (e) => setTarget(e.clientX, e.clientY), { passive: true });
  window.addEventListener('pointerdown', (e) => setTarget(e.clientX, e.clientY), { passive: true });

  // Sin ratón un rato: miran a un punto al azar de vez en cuando
  let idleTarget = null;
  setInterval(() => {
    if (performance.now() - lastMove > 3500) {
      idleTarget = Math.random() < .3 ? null : { x: Math.random() * innerWidth, y: Math.random() * innerHeight };
    }
  }, 2600);

  const lerp = (a, b, t) => a + (b - a) * t;
  function frame() {
    const idle = performance.now() - lastMove > 3500;
    const target = idle ? idleTarget : mouse;
    buddies.forEach((b) => {
      if (!b.visible) return;
      const r = b.el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height * .48;
      let px = 0, py = 0, fx = 0, fy = 0, tilt = 0;
      if (target) {
        const dx = target.x - cx, dy = target.y - cy, d = Math.hypot(dx, dy) || 1;
        const near = Math.min(d / 140, 1);
        px = (dx / d) * 3.6 * near; py = (dy / d) * 4.4 * near;            // pupilas
        const far = Math.min(d / 380, 1);
        fx = (dx / d) * 7 * far; fy = (dy / d) * 5 * far;                  // la cara "gira"
        tilt = reduced ? 0 : Math.max(-1, Math.min(1, dx / 500)) * 9;       // la estrella se inclina
      }
      const c = b.cur, k = idle ? .06 : .18;
      c.px = lerp(c.px, px, k); c.py = lerp(c.py, py, k);
      c.fx = lerp(c.fx, fx, k * .7); c.fy = lerp(c.fy, fy, k * .7);
      c.tilt = lerp(c.tilt, tilt, k * .5);
      b.pupils.forEach((p) => p.setAttribute('transform', `translate(${c.px.toFixed(2)} ${c.py.toFixed(2)})`));
      b.face.setAttribute('transform', `translate(${c.fx.toFixed(2)} ${c.fy.toFixed(2)})`);
      b.body.setAttribute('transform', `rotate(${c.tilt.toFixed(2)})`);
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ----- Reacciones de cada hermana ----- */
  // Mayor: saluda una vez y anima con la estrella grande de la portada
  if (by.mayor) {
    setTimeout(() => { if (window.scrollY < innerHeight * .5) { say(by.mayor, window.matchMedia('(hover: hover)').matches ? T('¡Hola! Mueve el ratón', 'Hi! Move your mouse', 'Ciao! Muovi il mouse') : T('¡Hola! Toca la pantalla', 'Hi! Tap the screen', 'Ciao! Tocca lo schermo')); mood(by.mayor, 'happy', 1600); } }, 2200);
    document.addEventListener('star:fill', (e) => {
      const n = e.detail.filled, total = e.detail.total;
      if (n === 1) say(by.mayor, T('¡Eso es! Sigue…', "That's it! Keep going…", 'Così! Continua…'));
      else if (n === Math.ceil(total / 2)) say(by.mayor, T('¡Ya vas por la mitad!', 'Halfway there!', 'Sei a metà!'));
      else if (n === total) { say(by.mayor, T('¡Lo conseguiste!', 'You did it!', 'Ce l\'hai fatta!'), 3200); mood(by.mayor, 'happy', 2500); hop(by.mayor); }
    });
  }

  // Mediana: comenta cada sección la primera vez que llegas
  if (by.mediana) {
    const seen = new Set();
    const so = new IntersectionObserver((es) => es.forEach((e) => {
      const id = e.target.id;
      if (!e.isIntersecting || seen.has(id) || !SECTION_LINES[id]) return;
      if (!by.mediana.el.classList.contains('is-on')) return;
      seen.add(id);
      say(by.mediana, T(SECTION_LINES[id], SECTION_LINES_EN[id], SECTION_LINES_IT[id])); hop(by.mediana);
    }), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach((s) => so.observe(s));
    // Aparece al bajar de la portada, igual que el botón de pausa
    const hero = document.querySelector('.hero');
    const onScroll = () => by.mediana.el.classList.toggle('is-on', window.scrollY > (hero ? hero.offsetHeight * .65 : 400));
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // Pequeña: se alegra cuando pasas por el correo o el teléfono
  if (by.pequena) {
    document.querySelectorAll('.card-call a').forEach((a) => {
      a.addEventListener('mouseenter', () => { mood(by.pequena, 'happy'); say(by.pequena, T('¡Escríbele!', 'Write to him!', 'Scrivigli!')); });
      a.addEventListener('mouseleave', () => mood(by.pequena, ''));
      a.addEventListener('focus', () => mood(by.pequena, 'happy'));
      a.addEventListener('blur', () => mood(by.pequena, ''));
    });
  }
})();
