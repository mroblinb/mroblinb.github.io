/* =========================================================
   PORTFOLIO · Marco Roblin Bianchi
   Interacción y animaciones (estilo Persona 5)
   ========================================================= */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Idioma (js/i18n.js): T('texto en español', 'English text', 'testo italiano')
  const I18N = window.I18N || { lang: 'es', t: (es) => es, onChange() {} };
  const T = (es, en, it) => I18N.t(es, en, it);
  const EN = () => I18N.lang === 'en';
  const IT = () => I18N.lang === 'it';

  /* =========================================================
     SKILLS: áreas del gráfico
     name  = nombre del área (aparece en la rueda y en la lista).
     note  = subtítulo en rojo.
     skills = las tecnologías que aparecen al elegir el área.
     name_en / note_en = versión en inglés; name_it / note_it = en italiano.
     Si una skill necesita traducción, añádela a SKILLS_EN y SKILLS_IT.
     Sin niveles: la rueda solo sirve para elegir el área.
     ========================================================= */
  const AREAS = [
    { name: 'Redes', name_en: 'Networking', name_it: 'Reti', note: 'Cisco Networking Academy · CCNA', note_en: 'Cisco Networking Academy · CCNA', note_it: 'Cisco Networking Academy · CCNA',
      skills: ['Cisco Packet Tracer', 'Configuración de red', 'DNS', 'TFTP', 'DHCP', 'IPv4 / IPv6', 'Enrutamiento estático', 'RIP', 'EIGRP', 'OSPF', 'SSH', 'ACL', 'NAT', 'PAT'] },
    { name: 'Sistemas', name_en: 'Systems', name_it: 'Sistemi', note: 'Windows, Linux y virtualización', note_en: 'Windows, Linux and virtualisation', note_it: 'Windows, Linux e virtualizzazione',
      skills: ['Microsoft Windows', 'Linux', 'Administración de servidores', 'Instalación de hardware y software', 'Oracle VirtualBox'] },
    { name: 'Ciberseguridad', name_en: 'Cybersecurity', name_it: 'Cybersicurezza', note: 'Seguridad en red', note_en: 'Network security', note_it: 'Sicurezza di rete',
      skills: ['Firewall', 'Seguridad en red', 'VPN'] },
    { name: 'Bases de datos', name_en: 'Databases', name_it: 'Database', note: 'Diseño y gestión', note_en: 'Design and management', note_it: 'Progettazione e gestione',
      skills: ['MySQL', 'Oracle', 'Diseño entidad-relación'] },
    { name: 'Desarrollo', name_en: 'Development', name_it: 'Sviluppo', note: 'Desarrollo web y de software', note_en: 'Web and software development', note_it: 'Sviluppo web e software',
      skills: ['HTML', 'CSS', 'JavaScript', 'XML', 'Python', 'Visual Studio Code'] },
    { name: 'Contenedores', name_en: 'Containers', name_it: 'Container', note: 'Docker', note_en: 'Docker', note_it: 'Docker',
      skills: ['Docker', 'Administración de imágenes'] },
  ];
  const SKILLS_EN = {
    'Configuración de red': 'Network configuration', 'Enrutamiento estático': 'Static routing',
    'Administración de servidores': 'Server administration', 'Instalación de hardware y software': 'Hardware and software installation',
    'Seguridad en red': 'Network security', 'Diseño entidad-relación': 'Entity-relationship design', 'Administración de imágenes': 'Image management',
  };
  const SKILLS_IT = {
    'Configuración de red': 'Configurazione di rete', 'Enrutamiento estático': 'Routing statico',
    'Administración de servidores': 'Amministrazione di server', 'Instalación de hardware y software': 'Installazione di hardware e software',
    'Seguridad en red': 'Sicurezza di rete', 'Diseño entidad-relación': 'Progettazione entità-relazione', 'Administración de imágenes': 'Gestione delle immagini',
  };
  const skillName = (s) => T(s, SKILLS_EN[s] || s, SKILLS_IT[s] || s);
  const areaName = (a) => T(a.name, a.name_en, a.name_it);
  const areaNote = (a) => T(a.note, a.note_en, a.note_it);

  /* ---------- 1. Reloj y fecha de la portada ---------- */
  const DAYS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
  const DAYS_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const DAYS_IT = ['DOM', 'LUN', 'MAR', 'MER', 'GIO', 'VEN', 'SAB'];
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const d = new Date();
    $('clockTime').textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    $('clockDate').textContent = EN()
      ? `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${DAYS_EN[d.getDay()]}`
      : `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${(IT() ? DAYS_IT : DAYS)[d.getDay()]}`;
  };
  tick();
  setInterval(tick, 15000);

  /* ---------- 2. Banda de skills (se genera a partir de AREAS) ---------- */
  const buildBand = () => {
    const allSkills = [...new Set(AREAS.flatMap((a) => a.skills))];
    const bandGroup = allSkills
      .map((s, i) => `<span class="band__item${i % 2 ? ' is-outline' : ''}">${esc(skillName(s))}</span><span class="band__sep">★</span>`)
      .join('');
    $('bandTrack').innerHTML = bandGroup + bandGroup; // duplicado para que el bucle sea continuo
  };
  buildBand();

  /* ---------- 3. Secciones: nombres y números ---------- */
  const sections = [...document.querySelectorAll('main section[id]')];
  const info = {};
  const buildInfo = () => {
    info.inicio = { num: '00', label: T('Inicio', 'Home', 'Inizio') };
    sections.forEach((s) => {
      const num = s.querySelector('.section__num');
      const title = s.querySelector('.section__title');
      info[s.id] = { num: num ? num.textContent.trim() : '', label: title ? title.textContent.trim() : s.id };
    });
    // Nombre corto en los menús
    if (info['cursos']) info['cursos'].label = T('Cursos', 'Courses', 'Corsi');
    if (info['laboratorio']) info['laboratorio'].label = T('Redes', 'Labs', 'Reti');
    if (info['portfolio']) info['portfolio'].label = T('Proyectos', 'Projects', 'Progetti');
    if (info['asignaturas']) info['asignaturas'].label = T('Asignaturas', 'Coursework', 'Materie');
  };
  buildInfo();

  /* ---------- 4. Cortinilla al cambiar de sección ---------- */
  const wipe = $('wipe');
  let busy = false;

  const jump = (target) => {
    const root = document.documentElement;
    root.style.scrollBehavior = 'auto';
    target.scrollIntoView();
    root.style.scrollBehavior = '';
  };

  function goTo(id) {
    const target = document.getElementById(id);
    if (!target) return;
    setFnav(false);
    if (reduced) { jump(target); return; }
    if (busy) return;
    busy = true;
    $('wipeText').textContent = (info[id] && info[id].label) || '';
    wipe.className = 'wipe in';
    setTimeout(() => {
      jump(target);
      wipe.className = 'wipe out';
      setTimeout(() => { wipe.className = 'wipe'; busy = false; }, 600);
    }, 560);
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault();
    if (id === 'inicio') { setFnav(false); window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); return; }
    goTo(id);
    history.replaceState(null, '', `#${id}`);
  });

  /* ---------- 5. Menú de la portada: ratón y teclado ---------- */
  const items = [...document.querySelectorAll('.menu__item')];
  let current = 0;
  const select = (i, focus = false) => {
    current = (i + items.length) % items.length;
    items.forEach((el, k) => el.classList.toggle('is-active', k === current));
    if (focus) items[current].focus({ preventScroll: true });
  };
  select(0);
  items.forEach((el, i) => {
    el.addEventListener('mouseenter', () => select(i));
    el.addEventListener('focus', () => select(i));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setFnav(false);
    if (document.documentElement.classList.contains('is-paused') || document.documentElement.classList.contains('is-gaming') || document.documentElement.classList.contains('is-viewing')) return;
    const inHero = window.scrollY < window.innerHeight * 0.5;
    if (!inHero || e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); select(current + 1, true); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); select(current - 1, true); }
    else if (e.key === 'Enter' && !document.activeElement.closest('a, button')) {
      e.preventDefault(); items[current].click();
    }
  });

  /* ---------- 6. Skills como estadísticas ---------- */
  const svg = $('radar');
  if (svg) {
    const C = 200, R = 160, N = AREAS.length, NS = 'http://www.w3.org/2000/svg';
    const pt = (i, f) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
      return [C + Math.cos(a) * R * f, C + Math.sin(a) * R * f];
    };
    const make = (tag, attrs) => {
      const n = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      return n;
    };

    const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / N;
    const at = (a, r) => [C + Math.cos(a) * r, C + Math.sin(a) * r];
    const half = Math.PI / N;

    // Anillo exterior decorativo
    svg.append(make('polygon', { class: 'wheel__ring', points: AREAS.map((_, i) => at(ang(i) - half, R + 14).join(',')).join(' ') }));

    // Un sector por área (todos iguales: no indican nivel)
    const wedges = [], names = [];
    AREAS.forEach((a, i) => {
      const g = make('g', { class: 'wheel__wedge', 'data-i': i });
      const p1 = at(ang(i) - half, R), p2 = at(ang(i) + half, R);
      g.append(make('polygon', { points: `${C},${C} ${p1.join(',')} ${p2.join(',')}` }));
      const [nx, ny] = at(ang(i), R * .62);
      const num = make('text', { class: 'wheel__num', x: nx, y: ny + 10, 'text-anchor': 'middle' });
      num.textContent = String(i + 1).padStart(2, '0');
      g.append(num);
      g.addEventListener('click', () => showArea(i));
      g.addEventListener('mouseenter', () => showArea(i));
      svg.append(g); wedges.push(g);

      const [lx, ly] = at(ang(i), R * 1.2);
      const anchor = Math.abs(lx - C) < 10 ? 'middle' : lx > C ? 'start' : 'end';
      const label = make('text', { class: 'radar__name', x: lx, y: ly + 6, 'text-anchor': anchor });
      label.textContent = areaName(a);
      svg.append(label); names.push(label);
    });

    // Estrella central
    const star = Array.from({ length: 10 }, (_, k) => at(-Math.PI / 2 + (k * Math.PI) / 5, k % 2 ? 17 : 40).join(',')).join(' ');
    svg.append(make('polygon', { class: 'wheel__star', points: star }));

    const list = $('statlist');
    list.innerHTML = AREAS.map((a, i) => `
      <button class="stat" type="button" role="tab" data-i="${i}" aria-selected="false" aria-controls="detail">
        <span class="stat__name"><small>${String(i + 1).padStart(2, '0')}</small><span>${esc(areaName(a))}</span></span>
        <span class="stat__arrow" aria-hidden="true">▶</span>
      </button>`).join('');
    const stats = [...list.querySelectorAll('.stat')];
    const tilt = [-1.2, .8, -.4, 1, -.8, .5];

    let areaNow = 0;
    const showArea = (i) => {
      areaNow = i;
      stats.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.setAttribute('aria-selected', String(k === i)); });
      wedges.forEach((w, k) => w.classList.toggle('is-active', k === i));
      names.forEach((n, k) => n.classList.toggle('is-active', k === i));
      const a = AREAS[i];
      $('detailTitle').innerHTML = `${esc(areaName(a))}<span>${esc(areaNote(a))}</span>`;
      $('detailChips').innerHTML = a.skills
        .map((s, k) => `<li class="chip" style="--i:${k};--r:${tilt[k % tilt.length]}deg">${esc(skillName(s))}</li>`)
        .join('');
    };

    stats.forEach((s, i) => {
      s.addEventListener('click', () => showArea(i));
      s.addEventListener('mouseenter', () => showArea(i));
      s.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        const n = (i + (e.key === 'ArrowDown' ? 1 : -1) + N) % N;
        stats[n].focus(); showArea(n);
      });
    });
    showArea(0);
    I18N.onChange(() => {
      AREAS.forEach((a, i) => {
        names[i].textContent = areaName(a);
        stats[i].querySelector('.stat__name > span').textContent = areaName(a);
      });
      showArea(areaNow);
    });
  }

  /* ---------- 6b. Cursos: tarjetas que giran (toque y teclado) ---------- */
  document.querySelectorAll('.flip').forEach((card) => {
    const toggle = () => card.classList.toggle('is-flipped');
    card.addEventListener('click', () => { if (!window.matchMedia('(hover: hover)').matches) toggle(); });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    card.addEventListener('blur', () => card.classList.remove('is-flipped'));
  });

  /* ---------- 6c. Laboratorio de redes: visor + selector ----------
     Los datos (textos y topologías) están en js/labs.js */
  const LABS = window.LABS || [];
  const visor = $('visor');
  if (visor && LABS.length) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = $('netmap');
    const KINDS_ES = {
      router: 'Router', mls: 'Switch multicapa', switch: 'Switch', asa: 'Firewall ASA', server: 'Servidor',
      pc: 'PC', laptop: 'Portátil', phone: 'Teléfono IP', ap: 'Punto de acceso WiFi', iot: 'Dispositivo IoT', isp: 'Internet / ISP', sniffer: 'Sniffer',
    };
    const KINDS_EN = {
      router: 'Router', mls: 'Multilayer switch', switch: 'Switch', asa: 'ASA firewall', server: 'Server',
      pc: 'PC', laptop: 'Laptop', phone: 'IP phone', ap: 'WiFi access point', iot: 'IoT device', isp: 'Internet / ISP', sniffer: 'Sniffer',
    };
    const KINDS_IT = {
      router: 'Router', mls: 'Switch multilayer', switch: 'Switch', asa: 'Firewall ASA', server: 'Server',
      pc: 'PC', laptop: 'Portatile', phone: 'Telefono IP', ap: 'Access point WiFi', iot: 'Dispositivo IoT', isp: 'Internet / ISP', sniffer: 'Sniffer',
    };
    const KINDS = new Proxy({}, { get: (_, k) => (IT() ? KINDS_IT : EN() ? KINDS_EN : KINDS_ES)[k] });
    const IOT_ES = {
      'Door': 'Puerta inteligente', 'Garage Door': 'Puerta de garaje', 'Window': 'Ventana', 'Webcam': 'Webcam',
      'RFID Reader': 'Lector RFID', 'RFID Card': 'Tarjeta RFID', 'Appliance': 'Cafetera', 'Humidifier': 'Humidificador',
      'Fan': 'Ventilador', 'Light': 'Luz', 'Air Conditioner': 'Aire acondicionado',
    };
    const IOT_IT = {
      'Door': 'Porta smart', 'Garage Door': 'Porta del garage', 'Window': 'Finestra', 'Webcam': 'Webcam',
      'RFID Reader': 'Lettore RFID', 'RFID Card': 'Tessera RFID', 'Appliance': 'Macchina del caffè', 'Humidifier': 'Umidificatore',
      'Fan': 'Ventilatore', 'Light': 'Luce', 'Air Conditioner': 'Condizionatore',
    };
    const IOT = new Proxy({}, { get: (_, k) => (IT() ? IOT_IT[k] : EN() ? ({ 'Door': 'Smart door', 'Garage Door': 'Garage door', 'Appliance': 'Coffee maker', 'Air Conditioner': 'Air conditioner' })[k] || k : IOT_ES[k]) });
    // Textos de cada laboratorio en el idioma actual (js/labs.js)
    const L = (lab, f) => {
      const tr = IT() ? lab.it : EN() ? lab.en : null;
      return tr && tr[f] !== undefined ? tr[f] : lab[f];
    };
    const rolesOf = (n) => (IT() && n.ri ? n.ri : EN() && n.re ? n.re : n.r);
    const HINT = () => T(`<h4>Pincha un equipo<small>o pasa el ratón por encima</small></h4>
        <p>Verás sus interfaces, direcciones IP y lo que tiene configurado, sacado del archivo de Packet Tracer.</p>`,
      `<h4>Click a device<small>or hover over it</small></h4>
        <p>You will see its interfaces, IP addresses and configuration, taken from the Packet Tracer file.</p>`,
      `<h4>Clicca un dispositivo<small>o passaci sopra con il mouse</small></h4>
        <p>Vedrai le sue interfacce, gli indirizzi IP e la configurazione, presi dal file di Packet Tracer.</p>`);
    const LABELLED = ['router', 'mls', 'asa', 'isp', 'server', 'ap', 'sniffer'];

    // Iconos (símbolos SVG reutilizables)
    svg.innerHTML = `<defs>
      <symbol id="i-router" viewBox="-20 -20 40 40"><circle r="17" class="ic-red"/><path d="M-9 0h18M0-9v18M5-4l4 4-4 4M-5-4l-4 4 4 4M-4-5l4-4 4 4M-4 5l4 4 4-4" class="ic-line"/></symbol>
      <symbol id="i-isp" viewBox="-20 -20 40 40"><path d="M-14 8a8 8 0 0 1 1-15 10 10 0 0 1 19-2 8 8 0 0 1 9 17z" class="ic-white"/></symbol>
      <symbol id="i-mls" viewBox="-20 -20 40 40"><rect x="-18" y="-12" width="36" height="24" class="ic-white"/><rect x="-18" y="-12" width="7" height="24" class="ic-redfill"/><path d="M-6-4h17M-6 4h17" class="ic-dark"/></symbol>
      <symbol id="i-switch" viewBox="-20 -20 40 40"><rect x="-18" y="-10" width="36" height="20" class="ic-ink"/><path d="M-11-3v6M-5-3v6M1-3v6M7-3v6M13-3v6" class="ic-line"/></symbol>
      <symbol id="i-asa" viewBox="-20 -20 40 40"><path d="M0-18 15-12v9c0 11-7 17-15 21-8-4-15-10-15-21v-9z" class="ic-red"/><path d="M-6 0l4 4 8-9" class="ic-line"/></symbol>
      <symbol id="i-server" viewBox="-20 -20 40 40"><rect x="-10" y="-17" width="20" height="34" class="ic-paper"/><path d="M-6-10h12M-6-4h12M-6 2h12" class="ic-dark"/><circle cx="0" cy="10" r="2" class="ic-redfill"/></symbol>
      <symbol id="i-pc" viewBox="-20 -20 40 40"><rect x="-13" y="-12" width="26" height="18" class="ic-ink"/><path d="M-6 13h12M0 6v7" class="ic-line"/></symbol>
      <symbol id="i-laptop" viewBox="-20 -20 40 40"><rect x="-11" y="-11" width="22" height="15" class="ic-ink"/><path d="M-16 8h32" class="ic-line"/></symbol>
      <symbol id="i-phone" viewBox="-20 -20 40 40"><rect x="-9" y="-13" width="18" height="26" rx="2" class="ic-ink"/><path d="M-4 6h8" class="ic-line"/></symbol>
      <symbol id="i-ap" viewBox="-20 -20 40 40"><rect x="-13" y="2" width="26" height="10" class="ic-white"/><path d="M-9-6a13 13 0 0 1 18 0M-5-1a7 7 0 0 1 10 0" class="ic-line"/></symbol>
      <symbol id="i-sniffer" viewBox="-20 -20 40 40"><circle cx="-3" cy="-3" r="10" class="ic-ink"/><path d="M4 4l10 10" class="ic-line"/><path d="M-9-3h3l2-4 3 8 2-4h3" class="ic-line"/></symbol>
      <symbol id="i-iot" viewBox="-20 -20 40 40"><path d="M0-11 11 0 0 11-11 0z" class="ic-iot"/></symbol>
    </defs><g id="nmLinks"></g><g id="nmNodes"></g>`;
    const gLinks = $('nmLinks'), gNodes = $('nmNodes');
    const el = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      parent.append(n); return n;
    };
    const label = (n) => n.h || n.n;

    let cur = null, nodeEls = [], linkEls = [];

    function renderMap(lab) {
      const { nodes, links } = lab.net;
      const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const span = Math.max(maxX - minX, (maxY - minY) * 1.4, 500);
      const u = span / 620;                // unidad: escala iconos y textos al tamaño del dibujo
      const pad = 46 * u;
      svg.setAttribute('viewBox', `${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2.3}`);
      svg.style.setProperty('--u', u);
      gLinks.innerHTML = ''; gNodes.innerHTML = '';
      linkEls = links.map(([a, b, t]) => el('line', {
        class: `nm-link nm-link--${t}`, x1: nodes[a].x, y1: nodes[a].y, x2: nodes[b].x, y2: nodes[b].y,
        'stroke-width': (t === 'serial' ? 2.6 : 1.8) * u, 'stroke-dasharray': t === 'wifi' ? `${3 * u} ${5 * u}` : t === 'serial' ? `${10 * u} ${4 * u}` : 'none',
      }, gLinks));
      nodeEls = nodes.map((n, i) => {
        const big = ['router', 'mls', 'asa', 'isp'].includes(n.k);
        const size = (big ? 34 : n.k === 'switch' || n.k === 'server' || n.k === 'ap' || n.k === 'sniffer' ? 28 : 20) * u;
        const g = el('g', { class: `nm-node nm-node--${n.k}`, tabindex: 0, role: 'button', 'aria-label': `${label(n)}, ${KINDS[n.k]}` }, gNodes);
        el('circle', { class: 'nm-halo', cx: n.x, cy: n.y, r: size * 0.75 }, g);
        el('use', { href: `#i-${n.k}`, x: n.x - size / 2, y: n.y - size / 2, width: size, height: size }, g);
        if (LABELLED.includes(n.k) || (n.k === 'switch' && n.h)) {
          const t = el('text', { class: 'nm-label', x: n.x, y: n.y + size / 2 + 13 * u, 'font-size': 12.5 * u }, g);
          t.textContent = label(n).replace(/^SSID:\s*/i, 'SSID ').slice(0, 22);
        }
        const pick = () => selectNode(i);
        g.addEventListener('click', pick);
        g.addEventListener('focus', pick);
        g.addEventListener('mouseenter', () => { if (!pingMode && window.matchMedia('(hover: hover)').matches) pick(); });
        return g;
      });
      // Leyenda con los tipos de equipo presentes
      const kinds = [...new Set(nodes.map((n) => n.k))];
      $('legend').innerHTML = kinds.map((k) => `<li><svg viewBox="-20 -20 40 40" aria-hidden="true">${svg.querySelector('#i-' + k).innerHTML}</svg>${esc(KINDS[k])}</li>`).join('')
        + (links.some((l) => l[2] === 'serial') ? `<li><i class="lg-line lg-serial"></i>${T('Enlace serie', 'Serial link', 'Collegamento seriale')}</li>` : '')
        + (links.some((l) => l[2] === 'wifi') ? '<li><i class="lg-line lg-wifi"></i>WiFi</li>' : '');
    }

    function selectNode(i) {
      if (pingMode) { pickPing(i); return; }
      const { nodes, links } = cur.net;
      const n = nodes[i];
      const near = new Set();
      links.forEach(([a, b], k) => {
        const on = a === i || b === i;
        linkEls[k].classList.toggle('is-on', on);
        if (on) near.add(a === i ? b : a);
      });
      nodeEls.forEach((g, k) => { g.classList.toggle('is-on', k === i); g.classList.toggle('is-near', near.has(k)); });
      const kind = n.k === 'iot' ? (IOT[n.m] || KINDS.iot) : KINDS[n.k];
      const ifs = n.i.map(([p, ip]) => `<dt>${esc(p)}</dt><dd>${esc(ip)}</dd>`).join('');
      const roles = rolesOf(n).map((r) => `<li>${esc(r)}</li>`).join('');
      $('readout').innerHTML = `<h4>${esc(label(n))}<small>${esc(kind)}${n.k !== 'iot' ? ' · ' + esc(n.m) : ''}</small></h4>
        ${ifs ? `<dl>${ifs}</dl>` : ''}
        ${roles ? `<ul>${roles}</ul>` : ''}
        ${!ifs && !roles ? `<p>${T('Sin configuración IP propia.', 'No IP configuration of its own.', 'Nessuna configurazione IP propria.')}</p>` : ''}`;
      popReadout();
    }
    function popReadout() {
      const r = $('readout');
      if (!reduced) { r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); }
    }

    /* ----- Simulación de ping: un paquete recorre los cables de origen a destino ----- */
    const pingToggle = $('pingToggle'), pingCtrl = $('pingCtrl');
    const pingFrom = $('pingFrom'), pingTo = $('pingTo');
    let pingMode = false, pickStep = 0, pingRun = 0, hosts = [];
    const L3 = ['router', 'mls', 'asa', 'isp'];
    const ipv4 = (n) => { const f = n.i.find(([, ip]) => /^\d+\.\d+\.\d+\.\d+\//.test(ip)); return f ? f[1].split('/')[0] : null; };

    function bfs(nodes, links, a, b) {
      const adj = nodes.map(() => []);
      links.forEach(([x, y], k) => { adj[x].push([y, k]); adj[y].push([x, k]); });
      const prev = new Map([[a, null]]); const q = [a];
      while (q.length) {
        const v = q.shift();
        if (v === b) break;
        adj[v].forEach(([w, k]) => { if (!prev.has(w)) { prev.set(w, [v, k]); q.push(w); } });
      }
      if (!prev.has(b)) return null;
      const path = [b], via = [];
      for (let v = b; prev.get(v); v = prev.get(v)[0]) { via.unshift(prev.get(v)[1]); path.unshift(prev.get(v)[0]); }
      return { path, via };
    }

    function setupPing(lab) {
      pingRun++;
      const { nodes, links } = lab.net;
      const order = { pc: 0, laptop: 0, server: 1, phone: 2, router: 3, mls: 3, asa: 3, isp: 4 };
      hosts = nodes.map((n, i) => ({ n, i, ip: ipv4(n) })).filter((h) => h.ip && h.n.k in order)
        .sort((a, b) => order[a.n.k] - order[b.n.k] || label(a.n).localeCompare(label(b.n), 'es', { numeric: true }));
      const opts = hosts.map((h) => `<option value="${h.i}">${esc(label(h.n))} · ${esc(h.ip)}</option>`).join('');
      pingFrom.innerHTML = opts; pingTo.innerHTML = opts;
      // Por defecto: dos equipos finales lo más alejados posible
      const ends = hosts.filter((h) => ['pc', 'laptop'].includes(h.n.k));
      if (ends.length > 1) {
        let best = [ends[0].i, ends[1].i], len = -1;
        ends.slice(0, 12).forEach((a) => ends.forEach((b) => {
          const r = a !== b && bfs(nodes, links, a.i, b.i);
          if (r && r.path.length > len) { len = r.path.length; best = [a.i, b.i]; }
        }));
        pingFrom.value = best[0]; pingTo.value = best[1];
      } else if (hosts.length > 1) { pingFrom.value = hosts[0].i; pingTo.value = hosts[1].i; }
      $('ping').hidden = hosts.length < 2;
      if (pingMode) markEnds();
    }

    function setPingMode(on) {
      pingMode = on; pickStep = 0; pingRun++;
      pingToggle.setAttribute('aria-pressed', String(on));
      $('pingToggleText').textContent = on ? T('Salir del modo ping', 'Exit ping mode', 'Esci dalla modalità ping') : T('Simular un ping', 'Simulate a ping', 'Simula un ping');
      pingCtrl.hidden = !on;
      visor.classList.toggle('is-ping', on);
      clearPath();
      if (on) {
        markEnds();
        $('readout').innerHTML = T(`<h4>Modo ping<small>como la simulación de Packet Tracer</small></h4>
          <p>Elige origen y destino en las listas, o pincha dos equipos del esquema, y pulsa <b>Enviar</b>.</p>`,
          `<h4>Ping mode<small>like Packet Tracer's simulation</small></h4>
          <p>Choose source and destination in the lists, or click two devices in the diagram, and press <b>Send</b>.</p>`,
          `<h4>Modalità ping<small>come la simulazione di Packet Tracer</small></h4>
          <p>Scegli origine e destinazione negli elenchi, oppure clicca due dispositivi dello schema, e premi <b>Invia</b>.</p>`);
      } else {
        $('readout').innerHTML = HINT();
      }
    }
    pingToggle.addEventListener('click', () => setPingMode(!pingMode));
    [pingFrom, pingTo].forEach((sel) => sel.addEventListener('change', () => { clearPath(); markEnds(); }));
    $('pingGo').addEventListener('click', () => sendPing());

    function pickPing(i) {
      if (!hosts.some((h) => h.i === i)) return;      // switches sin IP no hacen ping
      (pickStep === 0 ? pingFrom : pingTo).value = i;
      pickStep = 1 - pickStep;
      clearPath(); markEnds();
      if (pickStep === 0) sendPing();
    }

    function clearPath() {
      gNodes.querySelectorAll('.nm-packet').forEach((p) => p.remove());
      nodeEls.forEach((g) => g.classList.remove('is-on', 'is-near', 'is-hop', 'is-src', 'is-dst'));
      linkEls.forEach((l) => l.classList.remove('is-on', 'is-path'));
    }
    function markEnds() {
      nodeEls.forEach((g, k) => {
        g.classList.toggle('is-src', k === +pingFrom.value);
        g.classList.toggle('is-dst', k === +pingTo.value);
      });
    }

    function sendPing() {
      const run = ++pingRun;
      clearPath(); markEnds();
      const { nodes, links } = cur.net;
      const a = +pingFrom.value, b = +pingTo.value;
      const src = nodes[a], dst = nodes[b], dip = ipv4(dst);
      const head = `<h4>ping ${esc(dip)}<small>${esc(label(src))} → ${esc(label(dst))}</small></h4>`;
      if (a === b) { $('readout').innerHTML = head + `<p>${T('Elige un destino distinto del origen.', 'Choose a destination different from the source.', 'Scegli una destinazione diversa dall\'origine.')}</p>`; return; }
      const pingLine = T(`Haciendo ping a ${esc(dip)} con 32 bytes de datos:`, `Pinging ${esc(dip)} with 32 bytes of data:`, `Esecuzione di ping ${esc(dip)} con 32 byte di dati:`);
      const r = bfs(nodes, links, a, b);
      if (!r) {
        $('readout').innerHTML = head + `<pre class="term">${pingLine}\n${T('Tiempo de espera agotado para esta solicitud.', 'Request timed out.', 'Richiesta scaduta.')}</pre>
          <p>${T('No hay ningún cable que una los dos equipos: están en escenarios separados.', 'No cable connects the two devices: they are in separate scenarios.', 'Nessun cavo collega i due dispositivi: sono in scenari separati.')}</p>`;
        popReadout(); return;
      }
      const routers = r.path.slice(1, -1).filter((k) => L3.includes(nodes[k].k)).length;
      const ttl = (['router', 'mls', 'asa', 'isp'].includes(dst.k) ? 255 : 128) - routers;
      const hopsTxt = r.path.map((k) => esc(label(nodes[k]))).join(' → ');
      const done = () => {
        if (run !== pingRun) return;
        $('readout').innerHTML = head + `<pre class="term">${pingLine}\n${T(`Respuesta desde ${esc(dip)}: bytes=32 tiempo&lt;1ms TTL=${ttl}`, `Reply from ${esc(dip)}: bytes=32 time&lt;1ms TTL=${ttl}`, `Risposta da ${esc(dip)}: byte=32 durata&lt;1ms TTL=${ttl}`)}</pre>
          <p class="term__path"><b>${T('Recorrido:', 'Path:', 'Percorso:')}</b> ${hopsTxt}</p>
          <p class="term__note">${T(`${r.path.length - 1} saltos · ${routers} ${routers === 1 ? 'equipo de capa 3' : 'equipos de capa 3'} en el camino. Simulación visual del recorrido por los cables: no tiene en cuenta ACL, NAT ni VPN.`,
            `${r.path.length - 1} hops · ${routers} layer 3 ${routers === 1 ? 'device' : 'devices'} on the way. Visual simulation of the path along the cables: it does not take ACLs, NAT or VPNs into account.`,
            `${r.path.length - 1} salti · ${routers} ${routers === 1 ? 'dispositivo di livello 3' : 'dispositivi di livello 3'} lungo il percorso. Simulazione visiva del percorso lungo i cavi: non tiene conto di ACL, NAT né VPN.`)}</p>`;
        popReadout();
      };
      $('readout').innerHTML = head + `<pre class="term">${pingLine}\n<span class="term__cursor">${T('enviando…', 'sending…', 'invio in corso…')}</span></pre>`;
      r.via.forEach((k) => linkEls[k].classList.add('is-path'));
      if (reduced) { r.path.forEach((k) => nodeEls[k].classList.add('is-hop')); done(); return; }
      const u = parseFloat(svg.style.getPropertyValue('--u')) || 1;
      const pkt = el('g', { class: 'nm-packet' }, gNodes);
      el('rect', { x: -9 * u, y: -6.5 * u, width: 18 * u, height: 13 * u, rx: 1.5 * u, 'stroke-width': 1.6 * u }, pkt);
      el('path', { d: `M${-9 * u} ${-6.5 * u} L0 ${1 * u} L${9 * u} ${-6.5 * u}`, 'stroke-width': 1.6 * u, fill: 'none' }, pkt);
      const travel = (seq, cls, next) => {
        pkt.setAttribute('class', 'nm-packet ' + cls);
        let seg = 0, t0 = null;
        const step = (ts) => {
          if (run !== pingRun) { pkt.remove(); return; }
          const A = nodes[seq[seg]], B = nodes[seq[seg + 1]];
          const dist = Math.hypot(B.x - A.x, B.y - A.y);
          const dur = Math.max(160, (dist / u) * 2.2);
          if (t0 === null) t0 = ts;
          const p = Math.min(1, (ts - t0) / dur);
          const e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
          pkt.setAttribute('transform', `translate(${A.x + (B.x - A.x) * e} ${A.y + (B.y - A.y) * e})`);
          if (p >= 1) {
            nodeEls[seq[seg + 1]].classList.add('is-hop');
            seg++; t0 = null;
            if (seg >= seq.length - 1) { next(); return; }
          }
          requestAnimationFrame(step);
        };
        nodeEls[seq[0]].classList.add('is-hop');
        requestAnimationFrame(step);
      };
      travel(r.path, 'is-req', () => setTimeout(() => {
        if (run !== pingRun) { pkt.remove(); return; }
        travel([...r.path].reverse(), 'is-rep', () => { pkt.remove(); done(); });
      }, 180));
    }

    function stats(nodes) {
      const c = (...k) => nodes.filter((n) => k.includes(n.k)).length;
      const list = [
        [nodes.length, T('equipos', 'devices', 'dispositivi')], [c('router'), T('routers', 'routers', 'router'), 'router'], [c('mls', 'switch'), T('switches', 'switches', 'switch'), 'switch'], [c('asa'), T('firewalls', 'firewalls', 'firewall'), 'firewall'],
        [c('server'), T('servidores', 'servers', 'server'), T('servidor', 'server', 'server')], [c('ap'), T('puntos WiFi', 'WiFi APs', 'punti WiFi'), T('punto WiFi', 'WiFi AP', 'punto WiFi')], [c('iot'), 'IoT', 'IoT'],
        [c('pc', 'laptop', 'phone'), T('equipos finales', 'end devices', 'dispositivi finali'), T('equipo final', 'end device', 'dispositivo finale')],
      ].filter(([v]) => v > 0);
      return list.slice(0, 4).map(([v, t, one]) => `<li><b>${v}</b><span>${v === 1 && one ? one : t}</span></li>`).join('');
    }

    function fill(lab) {
      cur = lab;
      $('vTag').textContent = L(lab, 'tag');
      $('vTitle').textContent = L(lab, 'title');
      $('vDesc').textContent = L(lab, 'desc');
      $('vStats').innerHTML = stats(lab.net.nodes);
      $('vBullets').innerHTML = L(lab, 'bullets').map((b) => `<li>${esc(b)}</li>`).join('');
      $('vChips').innerHTML = L(lab, 'chips').map((c) => `<li class="chip">${esc(c)}</li>`).join('');
      renderMap(lab);
      setupPing(lab);
      if (pingMode) setPingMode(true); else $('readout').innerHTML = HINT();
      cards.forEach((c) => {
        const on = c.dataset.id === lab.id;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
    }

    function show(id, scroll) {
      const lab = LABS.find((l) => l.id === id);
      if (!lab || lab === cur) { if (scroll) visor.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); return; }
      if (scroll) visor.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      if (reduced || !cur) { fill(lab); return; }
      visor.classList.remove('is-switching'); void visor.offsetWidth;
      visor.classList.add('is-switching');
      setTimeout(() => fill(lab), 320);
      setTimeout(() => visor.classList.remove('is-switching'), 800);
    }

    // Tarjetas del selector
    const cardInner = (l, i) => {
      const n = l.net.nodes;
      const c = (...k) => n.filter((x) => k.includes(x.k)).length;
      const meta = [[c('router'), 'router', T('routers', 'routers', 'router')], [c('asa'), 'ASA', 'ASA'], [c('mls', 'switch'), 'switch', T('switches', 'switches', 'switch')],
        [c('server'), T('servidor', 'server', 'server'), T('servidores', 'servers', 'server')], [c('pc', 'laptop', 'phone'), T('equipo', 'device', 'dispositivo'), T('equipos', 'devices', 'dispositivi')]]
        .filter(([v]) => v).map(([v, one, many]) => `${v} ${v === 1 ? one : many}`).join(' · ');
      return `<span class="lab__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <span class="lab__cat">${esc(L(l, 'tag').split(' · ').slice(0, 2).join(' · '))}</span>
        <h4 class="lab__title">${esc(L(l, 'title'))}</h4>
        <ul class="chips chips--static chips--small">${L(l, 'chips').slice(0, 4).map((x) => `<li class="chip">${esc(x)}</li>`).join('')}</ul>
        <span class="lab__meta">${esc(meta)}</span>
        <span class="lab__go">${T('Ver esquema', 'View diagram', 'Vedi schema')} <b aria-hidden="true">→</b><em>${T('En pantalla', 'On screen', 'In primo piano')}</em></span>`;
    };
    $('labs').innerHTML = LABS.map((l, i) =>
      `<article class="lab${l.cat === 'ciber' ? ' lab--ciber' : ''}" data-id="${esc(l.id)}" data-cat="${esc(l.cat)}" tabindex="0" role="button" aria-pressed="false">${cardInner(l, i)}</article>`).join('');
    const cards = [...$('labs').querySelectorAll('.lab')];
    cards.forEach((c) => {
      c.addEventListener('click', () => show(c.dataset.id, true));
      c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(c.dataset.id, true); } });
    });

    // Filtro CCNA / Ciberseguridad
    $('cAll').textContent = LABS.length;
    $('cCcna').textContent = LABS.filter((l) => l.cat === 'ccna').length;
    $('cCiber').textContent = LABS.filter((l) => l.cat === 'ciber').length;
    const filters = [...document.querySelectorAll('.filter')];
    filters.forEach((f) => f.addEventListener('click', () => {
      const cat = f.dataset.filter;
      filters.forEach((b) => { b.classList.toggle('is-active', b === f); b.setAttribute('aria-pressed', String(b === f)); });
      cards.forEach((c) => { c.hidden = cat !== 'all' && c.dataset.cat !== cat; });
    }));

    $('pingToggleText').textContent = T('Simular un ping', 'Simulate a ping', 'Simula un ping');
    fill(LABS.find((l) => l.default) || LABS[0]);

    // Al cambiar de idioma se rehacen los textos del visor y de las tarjetas
    I18N.onChange(() => {
      cards.forEach((c, i) => { c.innerHTML = cardInner(LABS[i], i); });
      $('pingToggleText').textContent = pingMode ? T('Salir del modo ping', 'Exit ping mode', 'Esci dalla modalità ping') : T('Simular un ping', 'Simulate a ping', 'Simula un ping');
      pingRun++;
      fill(cur);
    });
  }

  /* ---------- 7. Menú flotante (abajo a la derecha) ---------- */
  const fnav = $('fnav');
  const fnavBtn = $('fnavBtn');
  const fnavMenu = $('fnavMenu');
  const ids = Object.keys(info);
  fnavMenu.innerHTML = ids.map((id, i) => {
    const tiltDeg = i % 2 ? '1deg' : '-1.5deg';
    return `<a href="#${id}" style="--i:${ids.length - 1 - i};--r:${tiltDeg}"><small>${esc(info[id].num)}</small><span>${esc(info[id].label)}</span></a>`;
  }).join('');
  const fnavLinks = [...fnavMenu.querySelectorAll('a')];

  function setFnav(open) {
    fnav.classList.toggle('is-open', open);
    fnavBtn.setAttribute('aria-expanded', String(open));
    fnavBtn.setAttribute('aria-label', open ? T('Cerrar menú de secciones', 'Close section menu', 'Chiudi il menu delle sezioni') : T('Abrir menú de secciones', 'Open section menu', 'Apri il menu delle sezioni'));
  }
  fnavBtn.addEventListener('click', () => setFnav(!fnav.classList.contains('is-open')));
  document.addEventListener('click', (e) => {
    if (fnav.classList.contains('is-open') && !fnav.contains(e.target)) setFnav(false);
  });

  /* ---------- 7b. Menú de pausa (Esc) ---------- */
  const pause = $('pause');
  const pauseMenu = $('pauseMenu');
  const pauseIds = Object.keys(info);
  pauseMenu.innerHTML = pauseIds.map((id, i) =>
    `<a class="pitem" href="#${id}" style="--i:${i}"><small>${esc(info[id].num)}</small><span>${esc(info[id].label)}</span></a>`).join('');
  const pitems = [...pauseMenu.querySelectorAll('.pitem')];
  let pcur = 0, lastFocus = null, currentId = 'inicio';
  const pselect = (i, focus = true) => {
    pcur = (i + pitems.length) % pitems.length;
    pitems.forEach((a, k) => a.classList.toggle('is-active', k === pcur));
    if (focus) pitems[pcur].focus({ preventScroll: true });
  };
  pitems.forEach((a, i) => {
    a.addEventListener('mouseenter', () => pselect(i, false));
    a.addEventListener('focus', () => pselect(i, false));
    a.addEventListener('click', () => setPause(false, true));
  });

  function setPause(open, viaLink) {
    if (open === !pause.hidden) return;
    if (open) {
      setFnav(false);
      lastFocus = document.activeElement;
      $('pauseWhere').textContent = (info[currentId] && info[currentId].label) || T('Inicio', 'Home', 'Inizio');
      pause.hidden = false;
      document.documentElement.classList.add('is-paused');
      requestAnimationFrame(() => pause.classList.add('is-open'));
      pselect(Math.max(0, pauseIds.indexOf(currentId)));
    } else {
      pause.classList.remove('is-open');
      document.documentElement.classList.remove('is-paused');
      setTimeout(() => { if (!pause.classList.contains('is-open')) pause.hidden = true; }, reduced ? 0 : 350);
      if (!viaLink && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
  }
  $('pauseBtn').addEventListener('click', () => setPause(true));
  $('pauseFab').addEventListener('click', () => setPause(true));
  $('pauseClose').addEventListener('click', () => setPause(false));
  pause.addEventListener('click', (e) => { if (e.target.closest('.pause__bg')) setPause(false); });

  $('pauseCopy').addEventListener('click', (e) => {
    const b = e.currentTarget, mail = b.dataset.mail;
    const ok = () => { b.textContent = T('¡Copiado!', 'Copied!', 'Copiato!'); setTimeout(() => { b.textContent = T('Copiar correo', 'Copy email', 'Copia email'); }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(mail).then(ok, () => { b.textContent = mail; });
    else b.textContent = mail;
  });

  document.addEventListener('keydown', (e) => {
    // el buscaminas y el visor de trabajos usan sus propias teclas
    if (document.documentElement.classList.contains('is-gaming') || document.documentElement.classList.contains('is-viewing')) return;
    const open = !pause.hidden;
    if (e.key === 'Escape') {
      if (!open && fnav.classList.contains('is-open')) return;   // primero se cierra el menú flotante
      e.preventDefault(); e.stopImmediatePropagation(); setPause(!open); return;
    }
    if (!open) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); e.stopImmediatePropagation(); pselect(pcur + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); e.stopImmediatePropagation(); pselect(pcur - 1); }
    else if (e.key === 'Tab') {
      // El foco no sale del menú mientras está abierto
      const f = [...pause.querySelectorAll('a, button')];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }, true);

  const setCurrent = (id) => {
    currentId = id;
    fnavLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
    if (info[id]) { $('fnavNum').textContent = info[id].num; $('fnavLabel').textContent = info[id].label; }
  };

  const hero = $('inicio');
  const onScroll = () => {
    const away = window.scrollY > hero.offsetHeight * 0.65;
    fnav.classList.toggle('is-on', away);
    $('pauseFab').classList.toggle('is-on', away);
    if (!away) { setFnav(false); setCurrent('inicio'); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 8. Sección activa y apariciones al hacer scroll ---------- */
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setCurrent(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => sectionObserver.observe(s));
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        revealObserver.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 8b. Cambio de idioma: textos que genera este script ---------- */
  const pauseCopy = $('pauseCopy');
  const langRefresh = () => {
    buildInfo();
    buildBand();
    tick();
    fnavLinks.forEach((a) => { const id = a.getAttribute('href').slice(1); a.querySelector('span').textContent = info[id].label; });
    pitems.forEach((a) => { const id = a.getAttribute('href').slice(1); a.querySelector('span').textContent = info[id].label; });
    setCurrent(currentId);
    $('pauseWhere').textContent = (info[currentId] && info[currentId].label) || T('Inicio', 'Home', 'Inizio');
    pauseCopy.textContent = T('Copiar correo', 'Copy email', 'Copia email');
    setFnav(fnav.classList.contains('is-open'));
  };
  I18N.onChange(langRefresh);
  pauseCopy.textContent = T('Copiar correo', 'Copy email', 'Copia email');
  $('pauseWhere').textContent = T('Inicio', 'Home', 'Inizio');
  setFnav(false);

  /* ---------- 9. Año del pie de página ---------- */
  $('year').textContent = new Date().getFullYear();
})();
