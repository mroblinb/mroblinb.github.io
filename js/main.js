/* =========================================================
   PORTFOLIO · Marco Roblin Bianchi
   Interacción y animaciones (estilo Persona 5)
   ========================================================= */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* =========================================================
     SKILLS: áreas del gráfico
     name  = nombre del área (aparece en la rueda y en la lista).
     note  = subtítulo en rojo.
     skills = las tecnologías que aparecen al elegir el área.
     Sin niveles: la rueda solo sirve para elegir el área.
     ========================================================= */
  const AREAS = [
    { name: 'Redes', note: 'Cisco Networking Academy · CCNA',
      skills: ['Cisco Packet Tracer', 'Configuración de red', 'DNS', 'TFTP', 'DHCP', 'IPv4 / IPv6', 'Enrutamiento estático', 'RIP', 'EIGRP', 'OSPF', 'SSH', 'ACL'] },
    { name: 'Sistemas', note: 'Windows, Linux y virtualización',
      skills: ['Microsoft Windows', 'Linux', 'Administración de servidores', 'Instalación de hardware y software', 'Oracle VirtualBox'] },
    { name: 'Ciberseguridad', note: 'Seguridad en red',
      skills: ['Firewall', 'Seguridad en red', 'VPN'] },
    { name: 'Bases de datos', note: 'Diseño y gestión',
      skills: ['MySQL', 'Oracle', 'Diseño entidad-relación'] },
    { name: 'Desarrollo', note: 'Desarrollo web y de software',
      skills: ['HTML', 'CSS', 'JavaScript', 'XML', 'Python', 'Visual Studio Code'] },
    { name: 'Contenedores', note: 'Docker',
      skills: ['Docker', 'Administración de imágenes'] },
  ];

  /* ---------- 1. Reloj y fecha de la portada ---------- */
  const DAYS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const d = new Date();
    $('clockTime').textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    $('clockDate').textContent = `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${DAYS[d.getDay()]}`;
  };
  tick();
  setInterval(tick, 15000);

  /* ---------- 2. Banda de skills (se genera a partir de AREAS) ---------- */
  const allSkills = [...new Set(AREAS.flatMap((a) => a.skills))];
  const bandGroup = allSkills
    .map((s, i) => `<span class="band__item${i % 2 ? ' is-outline' : ''}">${esc(s)}</span><span class="band__sep">★</span>`)
    .join('');
  $('bandTrack').innerHTML = bandGroup + bandGroup; // duplicado para que el bucle sea continuo

  /* ---------- 3. Secciones: nombres y números ---------- */
  const sections = [...document.querySelectorAll('main section[id]')];
  const info = { inicio: { num: '00', label: 'Inicio' } };
  sections.forEach((s) => {
    const num = s.querySelector('.section__num');
    const title = s.querySelector('.section__title');
    info[s.id] = { num: num ? num.textContent.trim() : '', label: title ? title.textContent.trim() : s.id };
  });
  // Nombre corto en el menú flotante
  if (info['cursos']) info['cursos'].label = 'Cursos';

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
      label.textContent = a.name;
      svg.append(label); names.push(label);
    });

    // Estrella central
    const star = Array.from({ length: 10 }, (_, k) => at(-Math.PI / 2 + (k * Math.PI) / 5, k % 2 ? 17 : 40).join(',')).join(' ');
    svg.append(make('polygon', { class: 'wheel__star', points: star }));

    const list = $('statlist');
    list.innerHTML = AREAS.map((a, i) => `
      <button class="stat" type="button" role="tab" data-i="${i}" aria-selected="false" aria-controls="detail">
        <span class="stat__name"><small>${String(i + 1).padStart(2, '0')}</small>${esc(a.name)}</span>
        <span class="stat__arrow" aria-hidden="true">▶</span>
      </button>`).join('');
    const stats = [...list.querySelectorAll('.stat')];
    const tilt = [-1.2, .8, -.4, 1, -.8, .5];

    const showArea = (i) => {
      stats.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.setAttribute('aria-selected', String(k === i)); });
      wedges.forEach((w, k) => w.classList.toggle('is-active', k === i));
      names.forEach((n, k) => n.classList.toggle('is-active', k === i));
      const a = AREAS[i];
      $('detailTitle').innerHTML = `${esc(a.name)}<span>${esc(a.note)}</span>`;
      $('detailChips').innerHTML = a.skills
        .map((s, k) => `<li class="chip" style="--i:${k};--r:${tilt[k % tilt.length]}deg">${esc(s)}</li>`)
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
  }

  /* ---------- 7. Menú flotante (abajo a la derecha) ---------- */
  const fnav = $('fnav');
  const fnavBtn = $('fnavBtn');
  const fnavMenu = $('fnavMenu');
  const ids = Object.keys(info);
  fnavMenu.innerHTML = ids.map((id, i) => {
    const tiltDeg = i % 2 ? '1deg' : '-1.5deg';
    return `<a href="#${id}" style="--i:${ids.length - 1 - i};--r:${tiltDeg}"><small>${esc(info[id].num)}</small>${esc(info[id].label)}</a>`;
  }).join('');
  const fnavLinks = [...fnavMenu.querySelectorAll('a')];

  function setFnav(open) {
    fnav.classList.toggle('is-open', open);
    fnavBtn.setAttribute('aria-expanded', String(open));
    fnavBtn.setAttribute('aria-label', open ? 'Cerrar menú de secciones' : 'Abrir menú de secciones');
  }
  fnavBtn.addEventListener('click', () => setFnav(!fnav.classList.contains('is-open')));
  document.addEventListener('click', (e) => {
    if (fnav.classList.contains('is-open') && !fnav.contains(e.target)) setFnav(false);
  });

  const setCurrent = (id) => {
    fnavLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
    if (info[id]) { $('fnavNum').textContent = info[id].num; $('fnavLabel').textContent = info[id].label; }
  };

  const hero = $('inicio');
  const onScroll = () => {
    const away = window.scrollY > hero.offsetHeight * 0.65;
    fnav.classList.toggle('is-on', away);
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

  /* ---------- 9. Año del pie de página ---------- */
  $('year').textContent = new Date().getFullYear();
})();
