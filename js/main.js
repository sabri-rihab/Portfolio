/* Page behaviour: night sky, reveals, inventory, projects, mini-game, save point. */
(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isClassic = () => document.documentElement.classList.contains('classic');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ---------- Pixel icons ----------
  // Each icon is a small pixel map plus its own palette.
  const ICONS = {
    plant: { pal: { g: '#2e8b57', L: '#7ed957', P: '#c8643c', p: '#9c4626' }, map: [
      '...gg.....', '..gLLg.gg.', '..gLLggLLg', '...gggLLg.', '....gg.g..',
      '.....g....', '..PPPPPP..', '..PppPPP..', '...PPPP...', '...PPPP...'] },
    book: { pal: { R: '#d9534f', y: '#f5c242', W: '#f4f1e8' }, map: [
      '.RRRRRRR..', '.RyyyyyRW.', '.RyRRRyRW.', '.RyyyyyRW.', '.RRRRRRRW.',
      '.RRRRRRRW.', '.RRyyRRRW.', '.RRRRRRRW.', '.RRRRRRRWW', '..WWWWWWW.'] },
    house: { pal: { R: '#e24b4a', W: '#f4f1e8', b: '#5c94fc', D: '#7a4a2a' }, map: [
      '....RR....', '...RRRR...', '..RRRRRR..', '.RRRRRRRR.', 'RRRRRRRRRR',
      '.WWWWWWWW.', '.WbbWWbbW.', '.WbbWWbbW.', '.WWWDDWWW.', '.WWWDDWWW.'] },
    trophy: { pal: { Y: '#f5c242', y: '#fff3b0', d: '#7a4a2a' }, map: [
      'YYYYYYYYYY', 'Y.YyYYYY.Y', 'Y.YyYYYY.Y', '.YYyYYYYY.', '..YYYYYY..',
      '...YYYY...', '....YY....', '....YY....', '..dddddd..', '..dddddd..'] },
    plan: { pal: { G: '#9aa3bf', a: '#f5c242', b: '#e0679a', c: '#5bd14a', d: '#7fd4ff' }, map: [
      'GGGGGGGGGG', 'G...G....G', 'G.a.G..b.G', 'G...G....G', 'GG.GGGG.GG',
      'G........G', 'G.c...d..G', 'G........G', 'G...GG...G', 'GGGGGGGGGG'] },
    bus: { pal: { Y: '#f5c242', b: '#7fd4ff', R: '#e24b4a', K: '#22242c' }, map: [
      '..........', 'YYYYYYYYY.', 'YbbYbbYbbY', 'YbbYbbYbbY', 'YYYYYYYYYY',
      'YYYYYYYYYY', 'RRRRRRRRRR', 'YKKYYYYKKY', '.KK....KK.', '..........'] },
    gift: { pal: { G: '#2fae6a', R: '#e24b4a' }, map: [
      '..R....R..', '...R..R...', '....RR....', 'GGGGRRGGGG', 'GGGGRRGGGG',
      '.GGGRRGGG.', '.GGGRRGGG.', '.GGGRRGGG.', '.GGGRRGGG.', '.GGGRRGGG.'] },
    brainbox: { pal: { P: '#f08aa8', p: '#c45b7c', Y: '#f5c242' }, map: [
      'YYYYYY....', 'YPPPPYP...', 'YpPPpYPP..', 'YPPPPYPPP.', 'YYYYYYpPPP',
      'PPPpPPPPpP', '.PPPPpPPP.', '..PPPPPP..', '....PP....', '....PP....'] },
    heart: { pal: { R: '#e0679a', r: '#ffc2d6' }, map: [
      '..........', '.RRR..RRR.', 'RrRRRRRRRR', 'RrRRRRRRRR', 'RRRRRRRRRR',
      '.RRRRRRRR.', '..RRRRRR..', '...RRRR...', '....RR....', '..........'] },
    storm: { pal: { W: '#eef2f6', w: '#a9b6c8', Y: '#f5c242', b: '#7fd4ff' }, map: [
      '...WWW....', '..WWWWWW..', '.WWWWWWWW.', 'WWWWWWWWWW', 'wwwwwwwwww',
      '....YY....', '...YY..b..', '..YYYY..b.', '....YY....', '...YY..b..'] },
    scan: { pal: { K: '#9aa3bf', w: '#d7dde8', g: '#7a8296', Y: '#f5c242' }, map: [
      'KKKKKKKKKK', 'K..wwww..K', 'K.wwggww.K', 'KwwgwwgwwK', 'KwgwwwwgwK',
      'KwgwwYYgwK', 'KwwgwYYwwK', 'K.wwggww.K', 'K..wwww..K', 'KKKKKKKKKK'] },
    clock: { pal: { K: '#22242c', W: '#f4f1e8', R: '#e24b4a' }, map: [
      '..KKKKKK..', '.KWWWWWWK.', 'KWWWRWWWWK', 'KWWWRWWWWK', 'KWWWRWWWWK',
      'KWWWRRRWWK', 'KWWWWWWWWK', 'KWWWWWWWWK', '.KWWWWWWK.', '..KKKKKK..'] },
    drop: { pal: { R: '#e24b4a', r: '#ffb3b3' }, map: [
      '....RR....', '....RR....', '...RRRR...', '...RrRR...', '..RrRRRR..',
      '..RrRRRR..', '.RRRRRRRR.', '.RRRRRRRR.', '..RRRRRR..', '...RRRR...'] },
    // inventory categories
    window: { pal: { K: '#9aa3bf', R: '#e24b4a', Y: '#f5c242', G: '#5bd14a', b: '#7fd4ff' }, map: [
      'KKKKKKKKKK', 'KRKYKGKKKK', 'KKKKKKKKKK', 'K........K', 'K.bb.....K',
      'K.bbbbb..K', 'K........K', 'K.bbbb...K', 'K........K', 'KKKKKKKKKK'] },
    server: { pal: { K: '#9aa3bf', k: '#5f6b7a', G: '#5bd14a', Y: '#f5c242' }, map: [
      'KKKKKKKKKK', 'KkkkkkGkYK', 'KKKKKKKKKK', '..........', 'KKKKKKKKKK',
      'KkkkkkGkGK', 'KKKKKKKKKK', '..........', 'KKKKKKKKKK', 'KkkkkkYkGK'] },
    brain: { pal: { P: '#f08aa8', p: '#c45b7c' }, map: [
      '..PPPPPP..', '.PppPPppP.', 'PpPPpPPPpP', 'PPpPPPpPPP', 'PpPPpPPpPP',
      'PPPpPPPPpP', '.PPPPpPPP.', '..PPPPPP..', '....PP....', '....PP....'] },
    db: { pal: { b: '#7fd4ff', B: '#378add' }, map: [
      '..bbbbbb..', '.bBBBBBBb.', '.bbbbbbbb.', '.BBBBBBBB.', '.bbbbbbbb.',
      '.BBBBBBBB.', '.bbbbbbbb.', '.BBBBBBBB.', '.bbbbbbbb.', '..BBBBBB..'] },
    pencil: { pal: { Y: '#f5c242', P: '#e0679a', W: '#f1c7a0', K: '#22242c' }, map: [
      '.......PP.', '......PPPP', '.....YYPP.', '....YYYY..', '...YYYY...',
      '..YYYY....', '.WYYY.....', '.WWY......', 'KWW.......', 'KK........'] },
    wrench: { pal: { K: '#c9d2dc', k: '#7a8296' }, map: [
      '......KK..', '.....K..K.', '.....K..KK', '....KKKKK.', '...KKkK...',
      '..KKkK....', '.KKkK.....', 'KKkK......', 'KkK.......', '.K........'] },
  };

  function drawIcon(canvas, name) {
    const ic = ICONS[name];
    if (!ic) return;
    const h = ic.map.length, w = ic.map[0].length;
    canvas.width = w; canvas.height = h;
    const c = canvas.getContext('2d');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = ic.map[y][x];
      if (ch === '.') continue;
      c.fillStyle = ic.pal[ch] || '#fff';
      c.fillRect(x, y, 1, 1);
    }
  }

  // ---------- Data ----------
  const SKILLS = [
    { title: 'Frontend', icon: 'window', items: ['JavaScript', 'HTML5', 'CSS3', 'Vue.js', 'React.js', 'Alpine.js', 'Tailwind CSS', 'Bootstrap', 'jQuery'] },
    { title: 'Backend', icon: 'server', items: ['PHP', 'Laravel', 'Python', 'FastAPI', 'Node.js', 'Express.js', 'REST APIs', 'Laravel Sanctum', 'C'] },
    { title: 'AI & Data', icon: 'brain', items: ['Scikit-learn', 'TensorFlow / Keras', 'Pandas', 'OpenCV', 'YOLOv8', 'Apache Airflow', 'MLflow', 'Streamlit'] },
    { title: 'Databases', icon: 'db', items: ['MySQL', 'PostgreSQL', 'Redis', 'Relational modeling'] },
    { title: 'Design & Analysis', icon: 'pencil', items: ['Figma', 'UML', 'Merise / MCD', 'ERD', 'Wireframing'] },
    { title: 'Tools & Workflow', icon: 'wrench', items: ['Git', 'GitHub', 'Docker', 'Postman', 'Jira', 'Trello', 'Scrum', 'Kanban'] },
  ];

  const GH = 'https://github.com/sabri-rihab/';
  const PROJECTS = [
    { w: 'fs', icon: 'plant', name: 'Chatla', sub: 'شتلة', date: 'May 2026', featured: true, repo: 'Chatla',
      text: 'A marketplace that connects Moroccan plant nurseries with customers. Visitors search plants by region, family, growth stage, sunlight, watering needs and toxicity. Nursery owners get a dashboard with live KPIs, low-stock alerts and their location on the map.',
      tags: ['Laravel', 'Tailwind CSS', 'Alpine.js', 'REST API', 'Docker'] },
    { w: 'ai', icon: 'brainbox', name: 'Multimodal Brain Tumor Diagnostics', date: '2026', featured: true, repo: 'Diagnostic_multimodal',
      text: 'A two-stage pipeline: InceptionV3 classifies the tumor type, then YOLOv8n draws a box around it. Airflow handles retraining and validation, MLflow tracks the runs, and the model is served through FastAPI with a Streamlit dashboard for clinicians.',
      tags: ['InceptionV3', 'YOLOv8n', 'Airflow', 'MLflow', 'FastAPI', 'Docker'] },
    { w: 'fs', icon: 'book', name: 'GourmetLibrary', date: 'Apr 2026', repo: 'GourmetLibrary',
      text: 'A library of cookbooks and recipes with real-time availability over WebSockets, a token-secured REST API and loan history.',
      tags: ['Laravel', 'Vue.js', 'WebSocket', 'MySQL'] },
    { w: 'fs', icon: 'house', name: 'EasyColoc', date: 'Mar 2026', repo: 'EasyColoc',
      text: 'Shared-flat expense tracker. A graph-based algorithm reduces "who owes whom" to the fewest possible repayments.',
      tags: ['Laravel', 'Blade', 'Tailwind CSS', 'UML'] },
    { w: 'fs', icon: 'trophy', name: 'GGManager', date: 'Mar 2026', repo: 'GGManager-',
      text: 'E-sport tournament platform: brackets, match scheduling, live scores and leaderboards, with three roles secured by Sanctum.',
      tags: ['Laravel', 'Sanctum', 'REST API', 'MySQL'] },
    { w: 'ai', icon: 'heart', name: 'Student Mental Health Predictor', date: '2026', repo: 'MentalHealth_SC_1',
      text: 'End-to-end MLOps: preprocessing, tuning, retraining scheduled with Airflow DAGs, and a Streamlit risk dashboard running in Docker.',
      tags: ['Scikit-learn', 'Airflow', 'Streamlit', 'Docker'] },
    { w: 'ai', icon: 'storm', name: 'Météorisk', date: '2026', repo: 'M-t-orisk',
      text: 'Bronze / Silver / Gold ETL pipeline over Open-Meteo forecasts for Moroccan cities. It produces a 0–100 weather risk score to help plan deliveries.',
      tags: ['Python', 'Airflow', 'PostgreSQL', 'Streamlit'] },
    { w: 'fs', icon: 'plan', name: 'WorkSphere', date: 'Feb 2026', repo: 'Workspher', live: 'https://sabri-rihab.github.io/Workspher/',
      text: 'Interactive office floor plan. Drag workers onto desks while room capacity and role rules are checked as you go.',
      tags: ['Vanilla JS', 'DOM', 'LocalStorage'] },
    { w: 'ai', icon: 'scan', name: 'BrainScan', date: '2026', repo: 'BrainScan',
      text: 'CNN that classifies brain MRI scans, with OpenCV preprocessing, data augmentation and confusion-matrix evaluation.',
      tags: ['TensorFlow / Keras', 'OpenCV', 'CNN'] },
    { w: 'fs', icon: 'bus', name: 'BookBus', date: 'Jan 2026', repo: 'bookbus-laravel',
      text: 'Intercity coach booking. Seat selection uses atomic transactions so a seat can never be booked twice. Includes a fleet and routes back-office.',
      tags: ['Laravel', 'MySQL', 'Tailwind CSS'] },
    { w: 'ai', icon: 'clock', name: 'DeliveryETA', date: '2026', repo: 'DeliveryETA',
      text: 'Regression models (Random Forest, Gradient Boosting) that predict delivery time from traffic, weather and distance. Tuned with GridSearchCV.',
      tags: ['Scikit-learn', 'Pandas', 'GridSearchCV'] },
    { w: 'fs', icon: 'gift', name: 'LoyaltyPoints', date: 'Jan 2026', repo: 'loyaltyPoints',
      text: 'Rewards engine: customers earn points on purchases and spend them as checkout discounts. A ledger keeps every balance consistent.',
      tags: ['PHP OOP / MVC', 'MySQL', 'JavaScript'] },
    { w: 'ai', icon: 'drop', name: 'DiabèteRisque', date: '2026', repo: 'Diab-teRisque',
      text: 'Diabetes risk prediction. SMOTE handles class imbalance, MLflow tracks experiments, and the model is served by FastAPI with a Streamlit app.',
      tags: ['Scikit-learn', 'FastAPI', 'MLflow', 'Streamlit'] },
  ];

  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- Inventory ----------
  const inv = $('#inventory');
  SKILLS.forEach(cat => {
    const panel = document.createElement('div');
    panel.className = 'slot-panel reveal';
    panel.innerHTML = `<h3><canvas aria-hidden="true"></canvas>${esc(cat.title.toUpperCase())}</h3>
      <div class="slots">${cat.items.map(s => `<span class="slot" data-skill="${esc(s)}">${esc(s)}</span>`).join('')}</div>`;
    drawIcon($('canvas', panel), cat.icon);
    inv.appendChild(panel);
  });

  // ---------- Projects ----------
  const grid = $('#project-grid');
  PROJECTS.forEach(p => {
    const el = document.createElement('article');
    el.className = 'project reveal' + (p.featured ? ' featured' : '');
    el.dataset.world = p.w;
    el.innerHTML = `
      <div class="project-top">
        <canvas aria-hidden="true"></canvas>
        <div>
          <span class="project-world"><span class="f">${p.w === 'fs' ? 'WORLD 1 · FULL-STACK' : 'WORLD 2 · AI &amp; DATA'} · </span><span class="c">${p.w === 'fs' ? 'Full-Stack' : 'AI &amp; Data'} · </span>${esc(p.date)}</span>
          <h3>${esc(p.name)}${p.sub ? ` <span lang="ar" dir="rtl">${esc(p.sub)}</span>` : ''}</h3>
        </div>
      </div>
      <p>${esc(p.text)}</p>
      <div class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
      <div class="project-links">
        <a href="${GH + p.repo}" target="_blank" rel="noopener"><span class="f">CODE &gt;</span><span class="c">Code ↗</span></a>
        ${p.live ? `<a href="${p.live}" target="_blank" rel="noopener"><span class="f">LIVE DEMO &gt;</span><span class="c">Live demo ↗</span></a>` : ''}
      </div>`;
    drawIcon($('canvas', el), p.icon);
    grid.appendChild(el);
  });

  $$('.tabs button').forEach(btn => btn.addEventListener('click', () => {
    $$('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b === btn)));
    const f = btn.dataset.filter;
    $$('.project').forEach(card => {
      const show = f === 'all' || card.dataset.world === f;
      card.classList.toggle('hide', !show);
    });
  }));

  // ---------- Reveal on scroll + falling title blocks ----------
  $$('.px-title').forEach(h => {
    const b = document.createElement('span');
    b.className = 'blocks';
    b.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('i');
      s.style.animationDelay = (i * 0.06) + 's';
      b.appendChild(s);
    }
    h.appendChild(b);
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.matches('.px-title')) e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  $$('.reveal, .px-title').forEach(el => io.observe(el));

  // Nav gets a background once we leave the sky
  const nav = $('.nav');
  const journey = $('#journey');
  const onScroll = () => nav.classList.toggle('solid', journey.getBoundingClientRect().bottom < 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Night sky with slowly falling pixels ----------
  (function nightSky() {
    const cv = $('#night-sky');
    const c = cv.getContext('2d');
    const SCALE = 3;
    let w, h, stars = [], drops = [];
    const COLORS = ['#f5c242', '#7fd4ff', '#e0679a', '#5bd14a', '#ffffff'];
    function reset() {
      w = Math.ceil(innerWidth / SCALE); h = Math.ceil(innerHeight / SCALE);
      cv.width = w; cv.height = h;
      stars = Array.from({ length: Math.round(w * h / 700) }, () => ({
        x: Math.random() * w | 0, y: Math.random() * h | 0, ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 1.5,
      }));
      drops = Array.from({ length: Math.min(22, Math.round(w / 24)) }, () => newDrop(true));
    }
    function newDrop(anywhere) {
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -4, v: 0.08 + Math.random() * 0.22,
        s: Math.random() < 0.25 ? 2 : 1, c: COLORS[Math.random() * COLORS.length | 0], a: 0.25 + Math.random() * 0.45 };
    }
    let last = 0;
    function draw(t) {
      c.clearRect(0, 0, w, h);
      stars.forEach(s => {
        const a = reduce ? 0.6 : 0.35 + 0.65 * Math.abs(Math.sin(s.ph + t / 1000 * s.sp));
        c.globalAlpha = a; c.fillStyle = '#ffffff'; c.fillRect(s.x, s.y, 1, 1);
      });
      if (!reduce) drops.forEach((d, i) => {
        d.y += d.v * Math.min(3, (t - last) / 16.7 || 1);
        d.x += Math.sin(t / 1500 + i) * 0.03;
        if (d.y > h + 4) drops[i] = newDrop(false);
        c.globalAlpha = d.a; c.fillStyle = d.c; c.fillRect(d.x | 0, d.y | 0, d.s, d.s);
      });
      c.globalAlpha = 1;
      last = t;
    }
    function loop(t) {
      if (!document.hidden && !isClassic() && journey.getBoundingClientRect().bottom < innerHeight) draw(t);
      requestAnimationFrame(loop);
    }
    reset();
    addEventListener('resize', reset);
    draw(0);
    if (!reduce) requestAnimationFrame(loop);
  })();

  // ---------- Pixelated avatar that "loads in HD" on hover ----------
  (function avatar() {
    const fig = $('.avatar');
    const img = $('img', fig);
    const cv = $('#avatar-px');
    const paint = () => {
      const N = 30;
      cv.width = N; cv.height = N;
      const c = cv.getContext('2d');
      const s = Math.min(img.naturalWidth, img.naturalHeight);
      c.imageSmoothingEnabled = true;
      c.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, N, N);
    };
    if (img.complete && img.naturalWidth) paint(); else img.addEventListener('load', paint);
    fig.addEventListener('click', () => fig.classList.toggle('hd'));
  })();

  // ---------- Side quest: catch my stack ----------
  (function catchGame() {
    const arena = $('#catch-arena');
    const sprite = $('#catcher');
    const overlay = $('#catch-overlay');
    const msg = $('#catch-msg');
    const startBtn = $('#catch-start');
    const timeEl = $('#catch-time');
    const countEl = $('#catch-count');
    const sc = sprite.getContext('2d');
    const P = window.PixelRihab;
    const ALL = SKILLS.flatMap(c => c.items);
    const PW = 36, PH = 60, GROUND = 12, DURATION = 30;

    let running = false, px = 0, targetX = null, keys = 0, drops = [], caught = new Set();
    let tStart = 0, lastSpawn = 0, lastT = 0, penalty = 0, facing = 1;

    function drawSprite(legs) {
      sc.clearRect(0, 0, 12, 20);
      if (P) P.drawChar(sc, 0, 0, 2, legs, false);
      sprite.style.transform = `translateX(${px - PW / 2}px) scaleX(${facing})`;
    }
    function aw() { return arena.clientWidth; }
    px = aw() / 2;
    sprite.style.left = '0';
    drawSprite(0);

    function floatText(txt, x, y, color) {
      const f = document.createElement('span');
      f.className = 'float-txt'; f.textContent = txt;
      f.style.left = x + 'px'; f.style.top = y + 'px'; f.style.color = color;
      arena.appendChild(f);
      setTimeout(() => f.remove(), 800);
    }

    function spawn() {
      const isBug = Math.random() < 0.2;
      const el = document.createElement('span');
      el.className = 'drop' + (isBug ? ' bug' : '');
      const left = ALL.filter(s => !caught.has(s));
      const name = isBug ? 'BUG' : (left.length ? left : ALL)[Math.random() * (left.length || ALL.length) | 0];
      el.textContent = name;
      arena.appendChild(el);
      const w = el.offsetWidth;
      drops.push({ el, name, bug: isBug, w, h: el.offsetHeight, x: Math.random() * (aw() - w), y: -30, v: 70 + Math.random() * 70 });
    }

    function end() {
      running = false;
      drops.forEach(d => d.el.remove());
      drops = [];
      overlay.hidden = false;
      startBtn.textContent = 'PLAY AGAIN';
      const n = caught.size;
      msg.textContent = n === 0
        ? 'No skills caught this time. They are all listed above anyway.'
        : `You caught ${n} of my ${ALL.length} skills! They're glowing in the inventory above.`;
    }

    function tick() {
      if (!running) return;
      const t = performance.now(); // same clock as tStart / lastSpawn
      const dt = Math.min(0.05, (t - lastT) / 1000 || 0);
      lastT = t;
      const left = DURATION - (t - tStart) / 1000 - penalty;
      timeEl.textContent = Math.max(0, Math.ceil(left));
      if (left <= 0) { end(); return; }

      // move player
      const W = aw();
      let moving = false;
      if (keys) { px += keys * 320 * dt; facing = keys; moving = true; targetX = null; }
      else if (targetX !== null && Math.abs(targetX - px) > 2) {
        const d = targetX - px; facing = d > 0 ? 1 : -1;
        px += Math.sign(d) * Math.min(Math.abs(d), 420 * dt); moving = true;
      }
      px = Math.max(PW / 2, Math.min(W - PW / 2, px));
      drawSprite(moving ? [1, 2, 3, 2][Math.floor(t / 90) % 4] : 0);

      // spawn and fall
      if (t - lastSpawn > 620) { spawn(); lastSpawn = t; }
      const H = arena.clientHeight;
      const top = H - GROUND - PH, l = px - PW / 2, r = px + PW / 2;
      drops = drops.filter(d => {
        d.y += d.v * dt;
        d.el.style.transform = `translate(${d.x}px, ${d.y}px)`;
        const hit = d.y + d.h > top + 6 && d.y < H - GROUND && d.x + d.w > l + 4 && d.x < r - 4;
        if (hit) {
          if (d.bug) {
            penalty += 2;
            floatText('-2s', px - 10, top - 10, '#e24b4a');
          } else {
            const first = !caught.has(d.name);
            caught.add(d.name);
            countEl.textContent = caught.size;
            floatText(first ? '+1' : 'GOT IT', px - 10, top - 10, '#f5c242');
            const slot = $$('.slot').find(s => s.dataset.skill === d.name);
            if (slot) slot.classList.add('found');
          }
          d.el.remove();
          return false;
        }
        if (d.y > H) { d.el.remove(); return false; }
        return true;
      });
      requestAnimationFrame(tick);
    }

    startBtn.addEventListener('click', () => {
      overlay.hidden = true;
      running = true; penalty = 0;
      countEl.textContent = caught.size;
      tStart = lastT = lastSpawn = performance.now();
      arena.focus({ preventScroll: true });
      requestAnimationFrame(tick);
    });

    const pointer = e => {
      const rect = arena.getBoundingClientRect();
      targetX = e.clientX - rect.left;
    };
    arena.addEventListener('pointermove', pointer);
    arena.addEventListener('pointerdown', pointer);
    arena.addEventListener('keydown', e => {
      if (!running) return;
      if (e.key === 'ArrowLeft') { keys = -1; e.preventDefault(); }
      if (e.key === 'ArrowRight') { keys = 1; e.preventDefault(); }
    });
    arena.addEventListener('keyup', e => {
      if ((e.key === 'ArrowLeft' && keys < 0) || (e.key === 'ArrowRight' && keys > 0)) keys = 0;
    });
    addEventListener('resize', () => { px = Math.min(px, aw() - PW / 2); drawSprite(0); });
  })();

  // ---------- Save point: campfire scene ----------
  (function campfire() {
    const cv = $('#campfire');
    const c = cv.getContext('2d');
    const P = window.PixelRihab;
    const S = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const starPts = [[6, 4], [18, 9], [33, 3], [70, 6], [84, 12], [90, 3], [58, 2]];
    let visible = false;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(cv);

    function draw(t) {
      S(0, 0, 96, 36, '#1a2140');
      starPts.forEach(([x, y], i) => { if ((Math.floor(t / 400) + i) % 3) S(x, y, 1, 1, '#ffffff'); });
      S(0, 30, 96, 6, '#2b3560');
      S(0, 30, 96, 1, '#3d4a80');
      // warm glow on the ground
      const g = Math.floor(t / 180) % 2;
      S(48 - 12 - g, 30, 30 + g * 2, 1, '#6a4a3a');
      // Rihab, idle, blinking
      if (P) P.drawChar(c, 26, 10, 2, 0, (t % 3000) < 140);
      // logs
      S(52, 28, 12, 2, '#7a4a2a'); S(54, 29, 8, 2, '#5a3218');
      // flames
      const f = [
        ['..Y...', '.YY.Y.', '.YOYY.', 'YOOOY.', 'YORROY', '.ORRO.'],
        ['...Y..', '.Y.YY.', '.YYOY.', '.YOOOY', 'YORROY', '.ORRO.'],
      ][Math.floor(t / 160) % 2];
      const fc = { Y: '#f5c242', O: '#f28c28', R: '#e24b4a' };
      f.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') S(55 + x, 22 + y, 1, 1, fc[ch]); }));
      // sparks
      for (let i = 0; i < 3; i++) {
        const k = ((t / 900) + i / 3) % 1;
        S(57 + Math.round(Math.sin(k * 9 + i) * 2), 21 - Math.round(k * 14), 1, 1, k < 0.6 ? '#f5c242' : '#f28c28');
      }
      // floating save crystal
      const by = 8 + (Math.floor(t / 400) % 2);
      S(76, by, 3, 1, '#7fd4ff'); S(75, by + 1, 5, 2, '#7fd4ff'); S(76, by + 3, 3, 1, '#7fd4ff'); S(77, by + 4, 1, 1, '#7fd4ff');
      S(76, by + 1, 1, 1, '#ffffff');
    }
    function loop(t) { if (visible && !isClassic()) draw(t); requestAnimationFrame(loop); }
    draw(0);
    if (!reduce) requestAnimationFrame(loop);
  })();

  // ---------- Copy email with a coin burst ----------
  const copyBtn = $('#copy-email');
  const copied = $('#copied');
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
    let ok = false;
    try { await navigator.clipboard.writeText(email); ok = true; } catch (_) { /* fall back to mailto */ }
    if (ok) {
      copied.innerHTML = (isClassic() ? 'Email copied: ' + email : 'EMAIL COPIED! +100 COINS') + ' · <a href="mailto:' + email + '">open mail app</a>';
      if (!reduce && !isClassic()) coinBurst(copyBtn);
    } else {
      location.href = 'mailto:' + email;
    }
  });

  function coinBurst(el) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top;
    const coins = Array.from({ length: 16 }, () => {
      const d = document.createElement('span');
      d.className = 'pixel-coin';
      document.body.appendChild(d);
      return { d, x: cx, y: cy, vx: (Math.random() - 0.5) * 7, vy: -5 - Math.random() * 5 };
    });
    let n = 0;
    (function step() {
      n++;
      coins.forEach(c => {
        c.vy += 0.35; c.x += c.vx; c.y += c.vy;
        c.d.style.transform = `translate(${c.x}px, ${c.y}px)`;
        c.d.style.left = '0'; c.d.style.top = '0';
        c.d.style.opacity = String(Math.max(0, 1 - n / 70));
      });
      if (n < 70) requestAnimationFrame(step);
      else coins.forEach(c => c.d.remove());
    })();
  }

  // ---------- Fun / classic mode ----------
  (function modes() {
    const KEY = 'portfolio.mode';
    const pop = $('#mode-pop');
    const toggle = $('#mode-toggle');
    const store = v => { try { localStorage.setItem(KEY, v); } catch (_) { /* private mode */ } };
    const read = () => { try { return localStorage.getItem(KEY); } catch (_) { return null; } };
    let lastFocus = null;

    function setMode(mode, jump) {
      document.documentElement.classList.toggle('classic', mode === 'classic');
      store(mode);
      if (jump) window.scrollTo({ top: 0, behavior: 'auto' });
      window.dispatchEvent(new Event('scroll'));
    }

    // Pixels floating up around the popup
    const field = $('.mode-pixels', pop);
    const COLORS = ['#f5c242', '#7fd4ff', '#e0679a', '#5bd14a', '#ffffff'];
    for (let i = 0; i < 26; i++) {
      const d = document.createElement('i');
      const size = [6, 8, 10, 12][i % 4];
      d.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;background:${COLORS[i % 5]};` +
        `animation-duration:${6 + Math.random() * 8}s;animation-delay:${-Math.random() * 12}s;`;
      field.appendChild(d);
    }
    // Little Rihab on the popup, blinking
    const sc = $('#mode-sprite').getContext('2d');
    let spriteTimer = null;
    function spriteFrame() {
      sc.clearRect(0, 0, 12, 20);
      if (window.PixelRihab) window.PixelRihab.drawChar(sc, 0, 0, 2, 0, (performance.now() % 2600) < 150);
    }

    function open() {
      lastFocus = document.activeElement;
      pop.hidden = false;
      document.body.classList.add('pop-open');
      spriteFrame();
      spriteTimer = setInterval(spriteFrame, 120);
      $('.mode-opt', pop).focus();
    }
    function close() {
      pop.hidden = true;
      document.body.classList.remove('pop-open');
      clearInterval(spriteTimer);
      if (lastFocus && lastFocus !== document.body) lastFocus.focus();
    }

    $$('.mode-opt', pop).forEach(b => b.addEventListener('click', () => { setMode(b.dataset.mode, true); close(); }));
    pop.addEventListener('keydown', e => {
      if (e.key === 'Escape') { setMode(isClassic() ? 'classic' : 'fun', false); close(); }
      if (e.key === 'Tab') { // keep focus inside the dialog
        const opts = $$('.mode-opt', pop);
        const i = opts.indexOf(document.activeElement);
        opts[(i + (e.shiftKey ? opts.length - 1 : 1)) % opts.length].focus();
        e.preventDefault();
      }
    });
    toggle.addEventListener('click', () => setMode(isClassic() ? 'fun' : 'classic', true));

    if (!read()) open();
  })();

  $('#year').textContent = new Date().getFullYear();
})();
