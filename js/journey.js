/* Education journey: a short scroll-driven pixel scene.
   Pixel Rihab runs from her lycée (2022) to OFPPT (2024) to YouCode (2027),
   jumping for a diploma at each school. Everything is drawn from pixel maps. */
(() => {
  'use strict';

  // ---------- Character ----------
  // Hijab colours are placeholders (pink -> purple -> navy). Change them here.
  const SKIN = '#f1c7a0';
  const STAGES = [
    // Lycée 2022: casual t-shirt, jeans, sneakers
    { H: '#e0679a', h: '#b84a78', T: '#1d9e75', t: '#157a5a', W: '#1d9e75', L: '#f5c242', B: '#2f5fa5', K: '#ffffff', G: null },
    // OFPPT 2024: white uniform with the blue school mark
    { H: '#6a5acd', h: '#4b3f9a', T: '#f6f7f9', t: '#c9d2dc', W: '#f6f7f9', L: '#185fa5', B: '#3d3d3d', K: '#2c2c2a', G: null },
    // YouCode 2027: blazer, white shirt, thin gold glasses
    { H: '#26215c', h: '#17133d', T: '#2b2b3a', t: '#1b1b26', W: '#ffffff', L: '#e0b84a', B: '#2b2b3a', K: '#7a2a1a', G: '#e0b84a' },
  ];

  // 12 x 20 sprite. H/h hijab, S skin, E eyes, G glasses, M mouth,
  // T/t top, W inner shirt, L logo, B bottoms, K shoes.
  const HEAD = [
    '....HHHH....',
    '..HHHHHHHH..',
    '.HHHHHHHHHH.',
    '.HHSSSSSSHH.',
    '.HHGEGGEGHH.',
    '.HHSSSSSSHH.',
    '.HHSSMMSSHH.',
    '.hHHSSSSHHh.',
    'hhHHHHHHHHhh',
    'hhhHHHHHHhhh',
  ];
  const BODY = [
    '.TTTTWWTTTT.',
    'TTTTTWWTTLTT',
    'TtTTTWWTTTtT',
    'StTTTTTTTTtS',
    '.tTTTTTTTTt.',
    '..BBBBBBBB..',
  ];
  const LEGS = [
    ['...BB..BB...', '...BB..BB...', '...BB..BB...', '..KKK..KKK..'], // 0 stand
    ['...BBB.BB...', '..BB....BB..', '.BB......BB.', '.KK......KKK'], // 1 stride
    ['....BBBB....', '....BBBB....', '....BB.BB...', '...KKK.KKK..'], // 2 pass
    ['...BB.BBB...', '..BB....BB..', '..BB....BB..', '.KKK....KKK.'], // 3 stride
    ['...BBBBBB...', '..BB....BB..', '..KK.....BB.', '..........KK'], // 4 jump
  ];

  function drawChar(c, sx, sy, st, legs, blink) {
    const pal = STAGES[st];
    const rows = HEAD.concat(BODY, LEGS[legs]);
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let k = 0; k < 12; k++) {
        const ch = row[k];
        if (ch === '.') continue;
        let col;
        if (ch === 'S') col = SKIN;
        else if (ch === 'E') col = blink ? SKIN : '#2c2c2a';
        else if (ch === 'M') col = '#c0655a';
        else if (ch === 'G') col = pal.G || SKIN;
        else col = pal[ch];
        c.fillStyle = col;
        c.fillRect(sx + k, sy + r, 1, 1);
      }
    }
  }

  // ---------- 3x5 pixel font ----------
  const FONT = {
    A: '010101111101101', B: '110101110101110', C: '111100100100111', D: '110101101101110',
    E: '111100110100111', F: '111100110100100', G: '111100101101111', H: '101101111101101',
    I: '111010010010111', K: '101101110101101', L: '100100100100111', M: '101111111101101',
    N: '110101101101101', O: '111101101101111', P: '110101110100100', R: '110101110101101',
    S: '111100111001111', T: '111010010010010', U: '101101101101111', V: '101101101101010',
    W: '101101111111101', X: '101101010101101', Y: '101101010010010', '?': '111001011000010',
    '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111',
    '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010',
    '8': '111101111101111', '9': '111101111001111', '.': '000000000000010', '!': '010010010000010',
  };
  function text(c, str, x, y, col) {
    c.fillStyle = col;
    for (let i = 0; i < str.length; i++) {
      const g = FONT[str[i]];
      if (!g) continue;
      for (let k = 0; k < 15; k++) if (g[k] === '1') c.fillRect(x + i * 4 + (k % 3), y + Math.floor(k / 3), 1, 1);
    }
  }

  // Shared with the rest of the page (contact scene, mini-game).
  window.PixelRihab = { drawChar, text, STAGES };

  // ---------- Scene ----------
  const section = document.getElementById('journey');
  const cv = document.getElementById('journey-canvas');
  if (!section || !cv) return;
  const ctx = cv.getContext('2d');

  const H = 80, G = 68, WORLD = 768, START_X = 18, END_X = 714;
  let W = 256, off = 0;

  const STATIONS = [152, 334, 514];          // character x where she jumps
  const STAGE_SWITCH = [243, 424];           // outfit changes here
  const COINS = [40, 52, 64, 76, 196, 208, 220, 232, 262, 274, 376, 388, 400, 436, 448, 460, 566, 578, 590];
  const FLAG = [
    '...........',
    '.....G.....',
    '...GGGGG...',
    '....G.G....',
    '...G...G...',
    '...........',
    '...........',
  ];
  const CLOUDS = [[10, 12], [70, 6], [130, 16], [200, 9], [260, 14]];
  const HILLS = [[30, 22], [140, 30], [250, 20], [370, 28], [490, 24], [610, 30], [730, 22]];

  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x - off), Math.round(y), w, h); };
  const S = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const T = (str, x, y, c) => text(ctx, str, Math.round(x - off), y, c);

  function resize() {
    // Narrower logical width on phones so the scene stays tall enough to read.
    W = window.innerWidth < 480 ? 136 : window.innerWidth < 760 ? 176 : 256;
    if (cv.width !== W) { cv.width = W; cv.height = H; }
  }

  function groundY(x) {
    if (x < 640) return G;
    if (x < 688) return G - 4 * (Math.floor((x - 640) / 8) + 1);
    return G - 24;
  }

  function bricks(x, y, w, h) {
    R(x, y, w, h, '#c84c0c');
    for (let j = 0; j < h; j += 4) {
      R(x, y + j, w, 1, '#7a2a00');
      for (let i = ((j / 4) % 2) * 4; i < w; i += 8) R(x + i, y + j, 1, 4, '#7a2a00');
    }
    R(x, y, w, 1, '#f0a070');
  }

  function board(x, txt) {
    R(x + 9, G - 12, 1, 12, '#7a4a2a');
    R(x, G - 20, 19, 9, '#e8c98a');
    R(x, G - 20, 19, 1, '#fff1cf');
    R(x, G - 12, 19, 1, '#b48a52');
    T(txt, x + 2, G - 18, '#3a2a1a');
  }

  function sparkle(x, y, t) {
    const s = Math.floor(t / 90) % 2;
    S(x, y - 2 - s, 1, 1, '#fff'); S(x - 2 - s, y, 1, 1, '#fff');
    S(x + 2 + s, y, 1, 1, '#fff'); S(x, y + 2 + s, 1, 1, '#fff');
    S(x, y, 1, 1, '#f5c242');
  }

  function lycee(t) {
    const x = 124, top = 30;
    R(x, top, 56, G - top, '#f1e3c6');
    R(x, top, 56, 1, '#fff6e0');
    R(x - 2, top - 2, 60, 3, '#b5651d');
    for (let i = 0; i < 9; i++) R(x + 1 + i * 6, top - 5, 3, 3, '#b5651d');
    // zellige tile band
    for (let i = 0; i < 28; i++) {
      R(x + i * 2, G - 6, 2, 2, i % 2 ? '#1d9e75' : '#2d6a8a');
      R(x + i * 2, G - 4, 2, 2, i % 2 ? '#f6f0e0' : '#1d9e75');
    }
    R(x, G - 2, 56, 2, '#d8c49e');
    // arched windows
    [x + 5, x + 45].forEach(wx => {
      R(wx, 41, 6, 10, '#2d6a8a'); R(wx + 1, 40, 4, 1, '#2d6a8a'); R(wx + 2, 39, 2, 1, '#2d6a8a');
      R(wx + 1, 42, 1, 3, '#6fa8c4'); R(wx - 1, 51, 8, 1, '#d8c49e');
    });
    // arched green door
    const dx = x + 22;
    R(dx, G - 18, 12, 18, '#3b6d11'); R(dx + 1, G - 19, 10, 1, '#3b6d11'); R(dx + 3, G - 20, 6, 1, '#3b6d11');
    R(dx + 6, G - 18, 1, 18, '#2c5209'); R(dx + 8, G - 9, 1, 1, '#f5c242'); R(dx + 4, G - 9, 1, 1, '#f5c242');
    // sign
    R(x + 13, 32, 30, 7, '#3b6d11');
    T('LYCEE', x + 18, 33, '#ffffff');
    // Moroccan flag, gently waving
    R(x + 52, 6, 1, top - 8, '#9a9a9a'); R(x + 51, 5, 3, 1, '#f5c242');
    for (let c = 0; c < 11; c++) {
      const d = Math.round(Math.sin(t / 220 + c / 2) * 0.6);
      for (let r = 0; r < 7; r++) R(x + 53 + c, 7 + r + d, 1, 1, FLAG[r][c] === 'G' ? '#006233' : '#c1272d');
    }
  }

  function ofppt() {
    const x = 305, top = 30;
    R(x, top, 58, G - top, '#eef2f6');
    R(x, top, 58, 1, '#ffffff');
    R(x - 2, top - 2, 62, 3, '#185fa5');
    R(x + 13, top + 3, 32, 9, '#185fa5');
    T('OFPPT', x + 19, top + 5, '#ffffff');
    R(x + 13, top + 12, 11, 1, '#3b9b3b'); R(x + 24, top + 12, 10, 1, '#f28c28'); R(x + 34, top + 12, 11, 1, '#e24b4a');
    [x + 4, x + 12, x + 40, x + 48].forEach(wx => {
      R(wx, top + 17, 6, 5, '#85b7eb'); R(wx, top + 25, 6, 5, '#85b7eb');
      R(wx, top + 17, 6, 1, '#b5d4f4'); R(wx, top + 25, 6, 1, '#b5d4f4');
    });
    R(x + 20, G - 20, 18, 2, '#185fa5');
    R(x + 23, G - 18, 12, 18, '#5f6b7a');
    R(x + 24, G - 17, 5, 17, '#b5d4f4'); R(x + 30, G - 17, 4, 17, '#b5d4f4');
  }

  function youcode(t) {
    const x = 484, top = 20;
    R(x, top, 60, G - top, '#232a3d');
    R(x - 2, top - 2, 64, 3, '#378add');
    R(x + 50, top - 10, 1, 8, '#9a9a9a');
    R(x + 49, top - 11, 3, 2, Math.floor(t / 600) % 2 ? '#ff4d4d' : '#7a1f1f');
    R(x + 9, top + 3, 42, 9, '#0f1424');
    T('YOUCODE', x + 16, top + 5, '#7fd4ff');
    // "in progress" bar on the facade
    R(x + 12, top + 13, 36, 2, '#0f1424');
    R(x + 12, top + 13, 24, 2, '#5bd14a');
    if (Math.floor(t / 400) % 2) R(x + 36, top + 13, 2, 2, '#b8f5a8');
    const lit = Math.floor(t / 1500);
    [x + 5, x + 13, x + 41, x + 49].forEach((wx, i) => {
      [top + 18, top + 26, top + 34].forEach((wy, j) => {
        const on = (i * 3 + j + lit) % 5 === 0;
        R(wx, wy, 6, 5, on ? '#f5c242' : '#7fd4ff');
        R(wx, wy, 6, 1, on ? '#fff3b0' : '#c4ecff');
      });
    });
    R(x + 24, G - 18, 12, 18, '#378add');
    R(x + 25, G - 17, 10, 17, '#b5e0ff');
    R(x + 30, G - 17, 1, 17, '#378add');
  }

  function nextLevel(t) {
    R(618, G - 12, 1, 12, '#7a4a2a');
    R(596, G - 20, 45, 9, '#e8c98a');
    R(596, G - 20, 45, 1, '#fff1cf');
    T('NEXT LEVEL', 599, G - 18, '#3a2a1a');
    for (let i = 0; i < 6; i++) bricks(640 + 8 * i, G - 4 * (i + 1), 8, 4 * (i + 1));
    bricks(688, G - 24, 82, 24);
    const sb = Math.floor(t / 300) % 2;
    R(728, 17, 1, 9, '#f5c242'); R(724, 21, 9, 1, '#f5c242');
    R(726, 19, 5, 5, sb ? '#f5c242' : '#fff3b0');
    T('LV ?', 722, 9, '#1a2140');
    T('LV ?', 721, 8, '#f5c242');
    if (sb) { sparkle(728 - off + 7, 16, t); sparkle(728 - off - 7, 27, t); }
  }

  function scenery(t) {
    // sky
    S(0, 0, W, G, '#5c94fc');
    S(0, 0, W, 2, '#4f86ee');
    // far mountains
    const mo = off * 0.15;
    for (let i = 0; i < 6; i++) {
      const mx = ((i * 90 - mo) % 540 + 540) % 540 - 60;
      for (let dy = 0; dy < 22; dy++) S(mx - dy * 2 + 44, G - 22 + dy, dy * 4 + 1, 1, '#7aa8fb');
    }
    // clouds
    const co = off * 0.3, span = W + 80;
    CLOUDS.forEach(([cx, cy]) => {
      const sx = ((cx - co) % span + span) % span - 40;
      S(sx, cy, 20, 4, '#ffffff'); S(sx + 4, cy - 3, 11, 3, '#ffffff'); S(sx + 2, cy + 4, 16, 1, '#dfe9ff');
    });
    // birds
    for (let b = 0; b < 2; b++) {
      const bx = W + 20 - ((t / 45 + b * 120) % (W + 60));
      const by = 18 + b * 6, f = Math.floor(t / 200 + b) % 2;
      S(bx, by + f, 1, 1, '#22304f'); S(bx + 1, by + 1, 1, 1, '#22304f'); S(bx + 2, by + f, 1, 1, '#22304f');
    }
    // hills
    const ho = off * 0.6;
    HILLS.forEach(([hx, r]) => {
      for (let dy = 0; dy < r; dy++) {
        const hw = Math.round(Math.sqrt(r * r - dy * dy));
        S(hx - ho - hw, G - dy, hw * 2, 1, dy > r - 3 ? '#6fcf5a' : '#3fa34d');
      }
    });
  }

  // ---------- HUD (DOM, crisp at any size) ----------
  const hud = {
    coins: document.getElementById('hud-coins'),
    lv: document.getElementById('hud-lv'),
    xp: document.getElementById('hud-xp'),
    dips: document.querySelectorAll('.hud-dips i'),
    cards: document.querySelectorAll('.edu-card'),
    hint: document.getElementById('scroll-hint'),
  };
  let lastHud = '';
  function updateHud(p, coins, dip, stage, ended) {
    const key = [coins, dip, stage, ended, Math.round(p * 100)].join('|');
    if (key === lastHud) return;
    lastHud = key;
    hud.coins.textContent = String(coins).padStart(2, '0');
    hud.lv.textContent = ended ? 'LV ?' : 'LV ' + (stage + 1);
    hud.xp.style.width = Math.round(p * 100) + '%';
    hud.dips.forEach((el, i) => {
      el.classList.toggle('on', i < dip && i < 2);
      el.classList.toggle('wip', i === 2 && dip >= 3);
    });
    hud.cards.forEach((el, i) => {
      el.classList.toggle('active', i === stage && !ended || (ended && i === 2));
      el.classList.toggle('earned', i < dip);
    });
    if (hud.hint) hud.hint.classList.toggle('gone', p > 0.02);
  }

  // ---------- Render ----------
  let lastX = START_X, lastMove = -1e9;
  function render(p, t) {
    const x = START_X + p * (END_X - START_X);
    if (Math.abs(x - lastX) > 0.05) lastMove = t;
    const moving = t - lastMove < 120;
    lastX = x;
    off = Math.max(0, Math.min(WORLD - W, x - W * 0.38));

    scenery(t);
    lycee(t); board(100, '2022');
    ofppt(); board(281, '2024');
    youcode(t); board(461, '2027');
    nextLevel(t);
    bricks(-10, G, WORLD + 20, 12);

    // coins
    let coins = 0;
    COINS.forEach(c => {
      if (x + 4 >= c) { coins++; return; }
      const w = [4, 3, 1, 3][Math.floor(t / 120 + c) % 4];
      R(c + (4 - w) / 2, G - 15, w, 6, '#f5c242');
      if (w > 2) R(c + (4 - w) / 2 + 1, G - 14, 1, 4, '#fff3b0');
    });

    // jumps and items
    let dip = 0, jh = 0, popAt = -1;
    STATIONS.forEach((cx, i) => {
      if (x > cx) dip++;
      const d = x - (cx - 14);
      if (d > 0 && d < 28) { const k = d / 28; jh = Math.round(4 * k * (1 - k) * 14); popAt = i; }
    });
    const stage = x < STAGE_SWITCH[0] ? 0 : x < STAGE_SWITCH[1] ? 1 : 2;
    const ended = x > 600;

    const sx = Math.round(x - off - 6);
    const sy = groundY(x) - 20 - jh;
    let legs = 0;
    if (jh > 0) legs = 4;
    else if (moving) legs = [1, 2, 3, 2][Math.floor(x / 5) % 4];
    const blink = !moving && (t % 3200) < 140;
    drawChar(ctx, sx, sy, stage, legs, blink);

    // item held in hand after the first diploma
    if (dip > 0 && !(popAt >= 0 && jh > 3)) {
      S(sx + 11, sy + 12, 3, 2, '#fff8e6'); S(sx + 12, sy + 12, 1, 2, '#c1272d');
    }
    // item popping above the head
    if (popAt >= 0 && jh > 3) {
      const ix = sx + 1, iy = sy - 8;
      if (popAt < 2) {
        S(ix, iy, 10, 5, '#fff8e6'); S(ix, iy, 1, 5, '#d9b77a'); S(ix + 9, iy, 1, 5, '#d9b77a');
        S(ix + 4, iy, 2, 5, '#c1272d'); S(ix + 2, iy + 2, 1, 1, '#b8a27a'); S(ix + 7, iy + 2, 1, 1, '#b8a27a');
      } else {
        // YouCode is still in progress: a laptop instead of a diploma
        S(ix + 1, iy - 1, 8, 5, '#2b2b3a'); S(ix + 2, iy, 6, 3, '#7fd4ff');
        S(ix + 3, iy + 1, 2, 1, '#ffffff'); S(ix, iy + 4, 10, 1, '#9aa3bf');
      }
      sparkle(sx - 2, sy - 4, t); sparkle(sx + 14, sy - 6, t);
    }
    // level-up sparkle when the outfit changes
    STAGE_SWITCH.forEach(b => {
      const d = Math.abs(x - b);
      if (d < 9) {
        const rr = 4 + Math.round(9 - d);
        for (let a = 0; a < 8; a++) {
          const ang = a * Math.PI / 4 + t / 300;
          S(sx + 6 + Math.round(Math.cos(ang) * rr), sy + 10 + Math.round(Math.sin(ang) * rr), 1, 1, a % 2 ? '#fff3b0' : '#ffffff');
        }
        sparkle(sx - 3, sy + 4, t); sparkle(sx + 14, sy + 2, t);
      }
    });

    updateHud(p, coins, dip, stage, ended);
  }

  // ---------- Scroll driving ----------
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let target = 0, prog = 0, visible = true;
  function readScroll() {
    const r = section.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    const raw = span > 0 ? -r.top / span : 0;
    target = Math.max(0, Math.min(1, raw / 0.9)); // last 10% holds the ending
  }
  function frame(t) {
    if (visible && !document.documentElement.classList.contains('classic')) {
      if (reduce) prog = target;
      else { prog += (target - prog) * 0.12; if (Math.abs(target - prog) < 0.0004) prog = target; }
      render(prog, t);
    }
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(section);
  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', () => { resize(); readScroll(); });

  const skip = document.getElementById('skip');
  if (skip) skip.addEventListener('click', () => {
    document.getElementById('about').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  resize();
  readScroll();
  prog = target;
  requestAnimationFrame(frame);
})();
