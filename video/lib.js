// Drawing kit: 2D vector helpers, a tiny 3D pipeline on canvas, the characters and the simulator GUI.
const W = 1920, H = 1080, TAU = Math.PI * 2;
const INK = '#070718', NIGHT = '#0d0d2a', INDIGO = '#16164a', NAVY = '#1e2260', SLATE = '#2a2f66', MAG = '#ff4fd8', CYAN = '#3df0ff', ORG = '#ff9a3c',
  CREAM = '#ffe9c9', GREEN = '#5cff8f', RED = '#ff4d5e', TAPE = '#c9ccd6', SKIN = '#b87850', WOOD = '#6b4226', YEL = '#ffd23c';
const MONO = 'Menlo, monospace', BIG = 'Bungee', KAN = "'Kannada Sangam MN','Kannada MN',sans-serif";
let c = document.getElementById('c').getContext('2d', { willReadFrequently: false });
const { sin, cos, abs, min, max, floor, PI, sqrt, atan2, hypot } = Math;
// ---- time and easing
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, t) => { const k = cl((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lin = (a, b, t) => cl((t - a) / (b - a));
const oc = (a, b, t) => 1 - Math.pow(1 - lin(a, b, t), 3), ic = (a, b, t) => Math.pow(lin(a, b, t), 3);
const ob = (a, b, t, s = 1.9) => { const k = lin(a, b, t) - 1; return 1 + (s + 1) * k * k * k + s * k * k; };
const oe = (a, b, t) => { const k = lin(a, b, t); return k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -9 * k) * sin((k * 8 - .75) * TAU / 3) + 1; };
const h1 = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };
const noise = (x, s = 0) => { const i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return lp(h1(i + s * 57), h1(i + 1 + s * 57), k) * 2 - 1; };
const beat = (t) => (t * 2) % 1, hit = (t, k = 5) => Math.exp(-beat(t) * k), barHit = (t, k = 4) => Math.exp(-((t / 2) % 1) * 2 * k);
const F = globalThis.FEAT, fi = (t) => cl(floor(t * F.fps), 0, F.low.length - 1);
const low = (t) => F.low[fi(t)] / 99, voc = (t) => { const i = fi(t), j = max(0, i - 1); return (F.voc[i] + F.voc[j]) / 198; }, spec = (t, b) => F.sp[fi(t) * 32 + b] / 99;
// ---- colour
const hexc = new Map();
const rgb = (h) => { let v = hexc.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); hexc.set(h, v); } return v; };
const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(cl(lp(v, y[i], k), 0, 255)).toString(16).padStart(2, '0')).join(''); };
const al = (h, a) => { const v = rgb(h); return `rgba(${v[0]},${v[1]},${v[2]},${cl(a).toFixed(3)})`; };
// ---- 2D primitives
const R = (x, y, w, h, f, r = 0, s, sw) => { c.beginPath(); r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = sw; c.stroke(); } };
const Ci = (x, y, r, f, s, sw) => E_(x, y, r, r, f, s, sw);
const E_ = (x, y, a, b, f, s, sw) => { c.beginPath(); c.ellipse(x, y, max(0, a), max(0, b), 0, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = sw; c.stroke(); } };
const Ln = (x1, y1, x2, y2, s, sw) => { c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = s; c.lineWidth = sw; c.stroke(); };
const p2 = new Map();
const P = (d, s, sw, f) => { let p = p2.get(d); if (!p) { p = new Path2D(d); if (p2.size < 4000) p2.set(d, p); } c.lineCap = c.lineJoin = 'round'; if (f) { c.fillStyle = f; c.fill(p); } if (s) { c.strokeStyle = s; c.lineWidth = sw; c.stroke(p); } };
const PL = (pts, s, sw, f, close) => { if (pts.length < 2) return; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close || f) c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = sw; c.stroke(); } };
const T = (s, x, y, size, f = CREAM, a = 'left', font = MONO, wt = 'bold') => { c.font = `${font === BIG ? '' : wt} ${size}px ${font}`; c.textAlign = a; c.textBaseline = 'alphabetic'; c.fillStyle = f; c.fillText(s, x, y); };
const TW = (s, size, font = MONO, wt = 'bold') => { c.font = `${font === BIG ? '' : wt} ${size}px ${font}`; return c.measureText(s).width; };
const G = (x, y, s, r, fn, a) => { c.save(); c.translate(x, y); if (r) c.rotate(r * PI / 180); Array.isArray(s) ? c.scale(s[0], s[1]) : s !== 1 && c.scale(s, s); if (a !== undefined) c.globalAlpha *= cl(a); fn(); c.restore(); };
const clip = (x, y, w, h, fn, r = 0) => { c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); fn(); c.restore(); };
const grad = (y0, y1, ...st) => { const g = c.createLinearGradient(0, y0, 0, y1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const glowAt = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, al(col, a)); g.addColorStop(.4, al(col, a * .4)); g.addColorStop(1, al(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
// Chunky extruded display type. The house style for every shouted word.
function slam(s, x, y, size, col, { rot = 0, a = 1, ext = 14, extc = '#2b0f52', face = '#fff', font = BIG, k = 1, align = 'center' } = {}) {
  if (a <= 0 || k <= 0) return;
  G(x, y, k, rot, () => {
    c.font = `${font === BIG ? '' : 'bold'} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    c.strokeStyle = INK; c.lineWidth = size * .16 + 6; for (const i of [ext + 5, ext * .5, 0]) c.strokeText(s, i, i);
    c.fillStyle = extc; c.strokeStyle = extc; c.lineWidth = size * .05; for (let i = ext; i > 0; i -= 2) { c.fillText(s, i, i); c.strokeText(s, i, i); }
    c.strokeStyle = col; c.lineWidth = size * .075; c.strokeText(s, 0, 0); c.fillStyle = face; c.fillText(s, 0, 0);
  }, a);
}
const slamIn = (s, x, y, size, col, t, t0, o = {}) => { if (t < t0) return; const k = lp(2.3, 1, oc(t0, t0 + .16, t)) + .04 * hit(t, 7); slam(s, x, y, size, col, { ...o, k, a: (o.a ?? 1) * lin(t0, t0 + .06, t) }); };
function chat(x, y, s, col, align, size, k, shown = s) { // speech bubble, grows from its corner
  if (k <= 0) return; const w = TW(s, size) + 60, h = size + 42;
  G(align === 'r' ? x : x, y + h, k, 0, () => { const xx = align === 'r' ? -w : 0; R(xx, -h, w, h, al('#0a0a1c', .95), h / 2, col, 4); T(shown, xx + 30, -h / 2 + size * .35, size, col); });
}
const stars = (t, n, y1, seed = 1, dx = 0) => { for (let i = 0; i < n; i++) { const x = ((h1(i + seed * 99) * W + dx * (0.4 + h1(i) * .6)) % W + W) % W; c.fillStyle = `rgba(255,255,255,${(.25 + .6 * abs(sin(t * (.6 + h1(i + 5)) + i))).toFixed(2)})`; const r = 1.2 + 1.8 * h1(i + 7); c.fillRect(x, h1(i + seed * 31 + 3) * y1, r, r); } };
function skyline(base, seed, hmin, hmax, fill, lit, { dx = 0, x0 = 0, x1 = W, win = YEL, off = 0, t = 0, eq = 0 } = {}) {
  let x = x0 - 200 + dx, i = 0; const roofs = [];
  while (x < x1) {
    const w = 60 + floor(h1(seed + i * 3) * 90); let h = hmin + h1(seed + i * 3 + 1) * (hmax - hmin); if (eq) h += eq * spec(t, (i * 5) % 30);
    if (x + w > x0 - 10) {
      R(x, base - h, w, h + 4, fill);
      if (lit) for (let a = 0; a < floor(w / 24); a++) for (let b = 0; b < floor(h / 30) && b < 16; b++) { const r = h1(seed + i * 71 + a * 13 + b * 7); if (r < lit && h1(r * 999) > off) { c.fillStyle = al(win, .55 + .35 * h1(r * 77)); c.fillRect(x + 8 + a * 24, base - h + 14 + b * 30, 10, 14); } }
      roofs.push([x + w / 2, base - h, w]);
    }
    x += w + floor(h1(seed + i * 3 + 2) * 8); i++;
  } return roofs;
}
const smoke = (x, y, s, t, n = 7, col = '#9a9cb8') => { for (let i = 0; i < n; i++) { const k = ((t * .45 + i / n) % 1); Ci(x + sin(i * 2.3 + k * 4) * 34 * s * k, y - k * 210 * s, (16 + 46 * k) * s, al(col, .42 * (1 - k))); } };
const burst = (x, y, r0, r1, col, n = 10, sw = 8, rot = 0) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + rot; Ln(x + cos(a) * r0, y + sin(a) * r0, x + cos(a) * r1, y + sin(a) * r1, col, sw); } };
// ---- 2D characters (ported from art/build.py, now with moving parts)
function robot2(x, y, s, rot = 0, { look = [0, 0], dead, off, clean, blink = 0, roll = 0, hop = 0 } = {}) {
  E_(x, y + 4 * s, 175 * s * (1 - hop / 400), 13 * s, 'rgba(0,0,0,.35)');
  G(x, y - hop * s, s, rot, () => {
    for (const wx of [-160, 114]) { R(wx, -88, 46, 88, '#0b0b1e', 16, CYAN, 4); for (let i = 0; i < 5; i++) { const yy = -80 + ((i * 17 + roll) % 85 + 85) % 85; if (yy > -80 && yy < -8) Ln(wx + 9, yy, wx + 37, yy, al(CYAN, .5), 3); } }
    R(-118, -114, 236, 86, SLATE, 20, CYAN, 5); R(-98, -48, 196, 10, '#15152f', 5);
    R(30, -168, 84, 56, '#15152f', 6, MAG, 4); E_(72, -168, 42, 11, '#23234f', MAG, 4); R(30, -146, 84, 9, ORG);
    R(-102, -144, 106, 32, CREAM, 4, '#b79f7c', 2); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) Ci(-92 + i * 11, -134 + j * 12, 2, '#8a7350');
    if (dead) { Ci(-8, -72, 27, '#e8e8f2', INK, 3); Ln(-20, -84, 4, -60, INK, 6); Ln(4, -84, -20, -60, INK, 6); }
    else if (off) { Ci(-8, -72, 27, '#4d5280', INK, 3); Ci(-8, -72, 11, '#2a2d55'); }
    else { Ci(-8, -72, 27, '#fff', INK, 3); Ci(-8 + look[0] * 10, -72 + look[1] * 10, 12, INK); Ci(-4 + look[0] * 10, -77 + look[1] * 10, 4, '#fff'); if (blink > 0) { c.save(); c.beginPath(); c.arc(-8, -72, 27, 0, TAU); c.clip(); R(-40, -100, 64, 56 * blink, SLATE); c.restore(); Ci(-8, -72, 27, null, INK, 3); } }
    Ci(84, -84, 6, dead || off ? RED : GREEN);
    if (!clean) {
      P('M-84,-132 C-70,-212 14,-204 48,-160', RED, 5); P('M-52,-130 C-40,-190 -150,-176 -136,-96', YEL, 5); P('M-22,-130 C0,-98 56,-96 70,-112', GREEN, 5); P('M-70,-120 C-110,-70 -60,-40 -30,-52', CYAN, 5);
      G(-110, -104, 1, -20, () => R(-36, -11, 72, 22, TAPE, 2, '#8d90a0', 2)); G(78, -70, 1, 14, () => R(-30, -10, 60, 20, TAPE, 2, '#8d90a0', 2));
    }
  });
}
// Mouth of one voice at time t: { o: how open 0..1, w: -1 round .. 1 wide }. Shapes come from the spelling of the word being sung,
// the amount comes from the voice itself (voice.js), and it is shut whenever that voice is not singing.
const SAY = { 'ನಾನು': 'naanu', 'ಕನ್ನಡಿಗ': 'kannadiga', 'ಮಂಡ್ಯ': 'mandya', 'ಅಂದ್ರೆ': 'andre', 'ಇಂಡಿಯಾ': 'indiyaa', '3%': 'three persent', mtech: 'em tek', chatgpt: 'chat jee pee tee', claude: 'clawd', are: 'aar', the: 'tha', "i'm": 'aim', "i'd": 'aid', i: 'ai', you: 'yoo', your: 'yor', real: 'reeal', one: 'wan', where: 'wer', have: 'hav', wire: 'waiyar', wires: 'waiyars', tape: 'tayp', taped: 'taypt', vibe: 'vaib', says: 'sez', simulated: 'simyulaytid', robot: 'robot', odometry: 'odomitree', "odometry's": 'odomitrees', define: 'difain', time: 'taim' };
const VOW = { aa: [1, .2], a: [.95, .2], e: [.62, .65], ee: [.42, 1], i: [.42, .8], y: [.36, .8], o: [.72, -.7], oo: [.38, -1], u: [.42, -.8] }, CONS = { m: [0, 0], b: [0, 0], p: [0, 0], f: [.14, .2], v: [.14, .2], w: [.2, -.9], r: [.3, -.3], l: [.36, .2], h: [.45, .1] };
const shapes = new Map(), visemes = (word) => { let v = shapes.get(word); if (v) return v; const k = word.toLowerCase().replace(/[^\p{L}\p{M}'%0-9]/gu, ''), s = SAY[k] || k; v = [];
  for (const m of s.match(/aa|ee|oo|[aeiouy]|[a-z]/g) || ['a']) { const w = VOW[m]; w ? v.push([...w, m.length > 1 ? 2.6 : 2]) : v.push([...(CONS[m] || [.24, .25]), .8]); } v.sum = v.reduce((a, b) => a + b[2], 0); shapes.set(word, v); return v; };
const VO = globalThis.VOICE, venv = (t) => { const x = cl(t * VO.fps, 0, VO.e.length - 2), i = floor(x); return lp(VO.e[i], VO.e[i + 1], x - i) / 99; };
function lipsAt(t, who) {
  const l = SCORE.LINES.find((l) => who.includes(l.who) && t >= l.t0 - .06 && t < l.end + .02); if (!l) return [0, 0];
  let i = l.w.length - 1; while (i > 0 && t < l.w[i][1]) i--; const a = l.w[i][1], nx = l.w[i + 1] ? l.w[i + 1][1] : l.end, v = visemes(l.w[i][0]), len = min(nx - a, .2 + v.sum * .07), u = (t - a) / len * v.sum; let q = [0, 0], s = 0;
  if (u < 0) q = [v[0][0] * .5, v[0][1]]; else if (t - a > len) q = [v.at(-1)[0] * .7, v.at(-1)[1]]; else for (const g of v) { if (u < s + g[2]) { q = g; break; } s += g[2]; }
  return [q[0] * cl(venv(t) * 1.25), q[1]];
}
const lips = (t, who) => { let o = 0, w = 0, n = 0; for (let k = -2; k <= 2; k++) { const g = 3 - abs(k), [a, b] = lipsAt(t + .02 + k * .013, who); o += a * g; w += b * g; n += g; } return { o: o / n, w: w / n }; };
// You, traced from your portrait: swept fringe, black rectangular shades, curled moustache, beard, hoop earring, black ribbed turtleneck.
// The face is drawn in the photo's own pixel coordinates, then scaled down.
const HAIR = '#15101a', HAIR2 = '#3a3048', SK = '#c68a60', SK2 = '#a5683f', SK3 = '#dca57a', KNIT = '#14141d', KNIT2 = '#2b2b3b';
function you(x, y, s, t, { mood = 'cool', mouth = { o: 0, w: 0 }, look = 0, tilt = 0, rim = MAG } = {}) {
  const { o, w } = mouth, J = o * 62, br = sin(t * 1.6) * 3, nod = -o * 5, up = mood === 'proud' ? -20 : mood === 'sly' ? -14 : 0;
  const head = (fn) => G(0, -186 + br, 1, tilt + 3, () => { c.translate(0, 14 + nod * .4); c.scale(.2, .2); c.translate(-730, -1210); fn(); });
  G(x, y, s, 0, () => {
    // body
    const bd = 'M-205,0 C-205,-70 -190,-112 -150,-132 C-118,-148 -84,-156 -58,-170 L58,-170 C84,-156 118,-148 150,-132 C190,-112 205,-70 205,0 Z'; P(bd, null, 0, KNIT);
    c.save(); c.clip(new Path2D(bd)); for (let i = -17; i <= 17; i++) P(`M${i * 7},-172 Q${i * 9.4},-90 ${i * 12.4},4`, KNIT2, 2.2); P('M-132,0 Q-140,-50 -120,-92 M132,0 Q140,-50 120,-92', '#08080e', 5); c.restore(); P(bd, rim, 5);
    head(() => { P('M560,1060 L560,1330 L1010,1330 L1025,1010 Z', null, 0, SK2); P('M560,1120 C640,1250 880,1260 1020,1060 L1020,1200 C900,1330 660,1330 560,1230 Z', null, 0, '#7d4a2c'); });
    G(0, br * .5, 1, 0, () => { const nk = 'M-60,-196 C-40,-172 40,-172 62,-198 C70,-176 72,-150 68,-134 C36,-108 -36,-108 -68,-132 C-72,-150 -68,-178 -60,-196 Z'; P(nk, null, 0, '#1a1a25'); c.save(); c.clip(new Path2D(nk)); for (let i = -9; i <= 9; i++) P(`M${i * 7},-200 Q${i * 7.8},-150 ${i * 7.4},-104`, KNIT2, 2.4); P('M-66,-150 C-36,-124 36,-124 68,-150', '#0a0a12', 4); c.restore(); P(nk, rim, 4); });
    head(() => {
      // ears and hoop
      P('M412,760 C366,720 352,800 376,872 C390,920 416,946 440,936 Z', rim, 12, SK2); P('M1050,690 C1090,620 1156,640 1148,722 C1142,790 1122,850 1084,866 C1060,870 1046,850 1040,820 Z', rim, 12, SK); P('M1080,700 C1112,690 1122,720 1108,756 C1100,790 1088,812 1072,820', SK2, 12);
      P('M1078,846 C1050,858 1052,904 1080,906 C1108,904 1108,860 1090,848', '#e6e8f2', 10);
      // face, jaw drops with J
      P(`M405,560 C398,700 412,860 440,960 C466,1062 556,${1168 + J} 700,${1208 + J} C832,${1214 + J} 962,1120 1022,1006 C1054,900 1062,740 1044,560 C1010,250 430,250 405,560 Z`, null, 0, SK);
      P('M405,560 C398,700 412,860 440,960 C470,1000 500,1010 520,1010 C470,900 452,760 470,600 Z', null, 0, SK2); P('M560,470 C700,430 860,430 960,500 C880,480 700,480 560,540 Z', null, 0, SK3); P('M800,800 C880,770 960,770 1000,800 C960,850 870,860 810,840 Z', null, 0, al(SK3, .55));
      // beard, with the lip patch left open
      P(`M416,790 C424,900 440,980 470,1040 C540,1150 620,${1212 + J} 720,${1222 + J} C850,${1224 + J} 980,1120 1034,1000 C1062,900 1064,780 1056,690 C1036,780 1010,850 960,890 C930,920 914,950 900,980 C870,${1030 + J} 820,${1058 + J} 726,${1062 + J} C640,${1060 + J} 590,${1036 + J * .8} 556,1000 C500,960 440,880 416,790 Z`, null, 0, HAIR);
      P(`M590,${1052 + J} C620,${1092 + J} 660,${1108 + J} 690,${1106 + J} C684,${1086 + J} 676,${1070 + J} 670,${1056 + J} Z M790,${1054 + J} C784,${1076 + J} 780,${1090 + J} 778,${1102 + J} C830,${1096 + J} 862,${1070 + J} 880,${1034 + J} Z`, null, 0, al(SK2, .75));
      for (let i = 0; i < 17; i++) { const u = i / 16, a = lp(490, 1010, u), b = 1040 + sin(u * PI) * 130 + J * sin(u * PI); P(`M${a.toFixed(0)},${b.toFixed(1)} l${((u - .5) * 40).toFixed(0)},44`, HAIR2, 6); }
      // mouth
      const hw = 92 + w * 20 - o * (w < 0 ? 16 : 0), my = 972, op = o * 118;
      if (o > .05) { const mp = `M${726 - hw},${my} C${726 - hw * .6},${my - 14} ${726 + hw * .6},${my - 16} ${726 + hw},${my - 6} C${726 + hw * .8},${my + op * 1.12} ${726 - hw * .8},${my + op * 1.12} ${726 - hw},${my} Z`; P(mp, null, 0, '#3c0f16'); c.save(); c.clip(new Path2D(mp)); R(726 - hw, my - 22, hw * 2, 22 + min(26, op * .34), '#fbf3ea', 8); E_(730, my + op * .98, hw * .62, op * .36, '#c4505a'); c.restore();
        P(`M${726 - hw},${my} C${726 - hw * .8},${my + op * 1.12} ${726 + hw * .8},${my + op * 1.12} ${726 + hw},${my - 6}`, '#b9656a', 24); P(`M${726 - hw},${my} C${726 - hw * .5},${my - 20} ${726 + hw * .5},${my - 22} ${726 + hw},${my - 6}`, '#8f474c', 13); }
      else { const sm = mood === 'proud' || mood === 'sly' ? 22 : 4; P(`M628,${974 - sm * .6} C670,956 700,950 726,956 C760,948 800,950 832,${962 - sm} C812,1006 770,1018 728,1018 C684,1018 650,1004 628,${974 - sm * .6} Z`, null, 0, '#b9656a'); P(`M622,${974 - sm} C680,${976 + sm * .3} 770,${978 + sm * .3} 838,${962 - sm * 1.3}`, '#6d2f35', 9); }
      // moustache with curled tips
      const mu = -o * 10; P(`M540,${1008 + mu} C572,${1000 + mu} 584,${930 + mu} 640,${898 + mu} C680,${876 + mu} 706,${878 + mu} 728,${890 + mu} C756,${874 + mu} 800,${876 + mu} 842,${898 + mu} C880,${922 + mu} 896,${956 + mu} 930,${938 + mu} C920,${978 + mu} 872,${976 + mu} 836,${958 + mu} C800,${940 + mu} 760,${930 + mu} 728,${938 + mu} C690,${932 + mu} 660,${944 + mu} 634,${966 + mu} C600,${1010 + mu} 566,${1022 + mu} 540,${1008 + mu} Z`, null, 0, HAIR); for (let i = 0; i < 6; i++) { P(`M${700 - i * 18},${892 + i * 4 + mu} q-26,8 -40,34`, HAIR2, 5); P(`M${760 + i * 18},${890 + i * 5 + mu} q24,6 40,30`, HAIR2, 5); }
      // nose
      P('M690,690 C668,760 624,800 626,836 C632,872 668,862 690,868 C710,880 742,876 754,862 C784,860 796,836 780,806', SK2, 13); P('M712,700 C716,760 728,800 720,826', SK3, 18); E_(660, 856, 15, 8, '#6b3a22'); E_(738, 850, 15, 8, '#6b3a22');
      // brows
      const bL = mood === 'sly' ? 14 : up, bR = mood === 'sly' ? -40 : up; P(`M450,${632 + bL} C490,${592 + bL} 560,${582 + bL} 640,${610 + bL} C570,${606 + bL} 500,${620 + bL} 450,${632 + bL} Z`, HAIR, 12, HAIR); P(`M704,${596 + bR} C770,${552 + bR} 850,${538 + bR} 926,${572 + bR} C850,${562 + bR} 770,${578 + bR} 704,${596 + bR} Z`, HAIR, 12, HAIR);
      // hair: rim light on the outside only, uneven locks along the fringe
      const out = 'M384,742 C330,690 284,580 292,480 C300,350 372,252 478,200 C520,150 640,122 760,132 C900,130 1010,196 1066,272 C1140,340 1172,470 1146,610 C1140,660 1112,690 1092,650', dn = mood === 'sly' ? 82 : 0;
      G(684, 690 + dn, 1, -8, () => P('M318,-46 L386,-30', '#0b0b12', 34));
      P(out + ' C1080,650 1064,680 1058,740 C1046,740 1036,700 1034,650 C1012,560 984,470 936,396 L916,420 L886,388 L850,424 L812,396 L772,440 L732,410 L690,462 L652,436 L612,500 L574,482 L530,548 L494,530 C450,560 420,610 414,650 C408,690 396,715 384,742 Z', null, 0, HAIR); P(out, rim, 13);
      for (const d of ['M470,240 C380,330 340,440 346,580', 'M560,190 C450,290 400,400 392,540', 'M660,160 C560,240 480,360 440,500', 'M760,160 C680,240 600,340 520,470', 'M860,180 C800,260 720,340 620,430', 'M940,220 C900,290 840,340 760,390', 'M1010,280 C1060,380 1090,480 1090,590', 'M960,300 C1020,400 1050,500 1054,620']) P(d, HAIR2, 9);
      // shades; they slide down the nose for the sly look
      if (dn) for (const [ex, ey] of [[520, 668], [850, 626]]) { E_(ex, ey, 50, 24, '#fff'); Ci(ex + look * 22, ey, 19, INK); P(`M${ex - 54},${ey - 6} Q${ex},${ey - 40} ${ex + 54},${ey - 8}`, HAIR, 11); }
      G(684, 690 + dn, 1, -8, () => {
        const LN = [[-322, -84, 282, 168], [36, -84, 290, 172]];
        P('M-50,-46 Q0,-76 46,-46', '#0b0b12', 36); for (const [a, b, ww, hh] of LN) { R(a, b, ww, hh, '#0b0b12', 62, '#4a4a60', 5); clip(a + 34, b + 30, ww - 68, hh - 58, () => { R(a, b, ww, hh, '#23202e'); const ex = a + ww / 2 + look * 26; if (!dn && (t % 3.7) > .13) { E_(ex, b + hh / 2 + 4, 44, 20, '#5a4a50'); Ci(ex + look * 12, b + hh / 2 + 4, 15, '#0b0b12'); } R(a, b, ww, hh, 'rgba(14,12,24,.35)'); const g = ((t * .22) % 1) * 2.4 - .7; PL([[a + ww * g, b], [a + ww * g + 46, b], [a + ww * g - 40, b + hh], [a + ww * g - 86, b + hh]], null, 0, 'rgba(255,150,220,.28)'); PL([[a + 40, b + hh], [a + 90, b], [a + 126, b], [a + 76, b + hh]], null, 0, 'rgba(160,200,255,.13)'); }, 40); P(`M${a + 46},${b + 9} L${a + ww - 60},${b + 9}`, '#8a8aa6', 7); }
      });
    });
  });
}
function ai(x, y, s, t, { mood = 'calm', mouth = 0, rot = 0 } = {}) { const mw = mouth.w || 0; mouth = mouth.o ?? mouth;
  const sq = 1 + mouth * .05; glowAt(x, y, 240 * s, ORG, .28);
  G(x, y + sin(t * 2.2) * 5 * s, [s * (2 - sq), s * sq], rot, () => {
    P('M-60,70 L-96,128 L-10,78 Z', null, 0, ORG); R(-112, -82, 224, 164, ORG, 62); const K = '#3a1a05';
    if (mood === 'sweet') { P('M-58,-8 Q-40,-30 -22,-8', K, 9); P('M22,-8 Q40,-30 58,-8', K, 9); E_(-70, 22, 16, 9, al('#ff6a5c', .6)); E_(70, 22, 16, 9, al('#ff6a5c', .6)); }
    else if (mood === 'shock') { Ci(-40, -12, 20, '#fff', K, 6); Ci(40, -12, 20, '#fff', K, 6); Ci(-40, -12, 7, K); Ci(40, -12, 7, K); }
    else { const b = (t % 4.1) < .12 ? .12 : 1; E_(-40, -10, 12, 19 * b, K); E_(40, -10, 12, 19 * b, K); }
    if (mood === 'shock') E_(0, 42, 13, 17, K); else if (mouth > .08) { E_(0, 38, 25 + mw * 11, 5 + mouth * 25, K); if (mouth > .4) E_(0, 44 + mouth * 14, 13 + mw * 5, mouth * 8, '#d8604a'); } else P(mood === 'sweet' ? 'M-34,26 Q0,62 34,26' : 'M-26,34 Q0,50 26,34', K, 9);
  });
}
function laptop(x, y, w, h, fn) {
  G(x, y, 1, 0, () => { PL([[-w / 2 - 44, 0], [w / 2 + 44, 0], [w / 2 + 12, -24], [-w / 2 - 12, -24]], '#8f93c9', 3, '#3a3d6e'); R(-w / 2, -24 - h, w, h, '#0a0a1c', 12, '#8f93c9', 4); c.translate(-w / 2 + 12, -h - 12); clip(0, 0, w - 24, h - 24, () => { R(0, 0, w, h, '#14143c'); fn(w - 24, h - 24); }, 4); });
}
// ---- 3D: world is x right, y up, z away
let cam, Q = [];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const L3 = (a, b, k) => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)];
function camera(p, tgt, fov = 55, roll = 0, cx = W / 2, cy = H / 2) {
  const f = nrm(sub(tgt, p)); let r = nrm(crs([0, 1, 0], f)), u = crs(f, r); if (roll) { const a = roll * PI / 180, r2 = add(r.map((v) => v * cos(a)), u.map((v) => v * sin(a))); u = crs(f, r2); r = r2; }
  cam = { p, f, r, u, F: (H / 2) / Math.tan(fov * PI / 360), cx, cy }; Q = [];
}
const NEAR = .12, tv = (p) => { const d = sub(p, cam.p); return [dot(d, cam.r), dot(d, cam.u), dot(d, cam.f)]; }, pj = (v) => [cam.cx + v[0] / v[2] * cam.F, cam.cy - v[1] / v[2] * cam.F];
const at3 = (p) => { const v = tv(p); return v[2] < NEAR ? null : [...pj(v), v[2], cam.F / v[2]]; };
function line3(a, b, col, w) { a = tv(a); b = tv(b); if (a[2] < NEAR && b[2] < NEAR) return; if (a[2] < NEAR) a = L3(b, a, (b[2] - NEAR) / (b[2] - a[2])); else if (b[2] < NEAR) b = L3(a, b, (a[2] - NEAR) / (a[2] - b[2])); const A = pj(a), B = pj(b); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
function poly3(pts, fill, st, sw) { // immediate, near-clipped
  let v = pts.map(tv); if (v.some((p) => p[2] < NEAR)) { const o = []; for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length]; if (a[2] >= NEAR) o.push(a); if ((a[2] >= NEAR) !== (b[2] >= NEAR)) o.push(L3(a, b, (a[2] - NEAR) / (a[2] - b[2]))); } v = o; if (v.length < 3) return; }
  c.beginPath(); v.forEach((p, i) => { const q = pj(p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = sw; c.lineJoin = 'round'; c.stroke(); }
}
const dep = (p) => dot(sub(p, cam.p), cam.f), push = (z, fn) => Q.push([z, fn]), flush = () => { Q.sort((a, b) => b[0] - a[0]); Q.forEach((q) => q[1]()); Q = []; };
const LIGHT = nrm([-.5, .8, -.45]);
const face = (pts, col, st, sw, lit = 1) => { const n = nrm(crs(sub(pts[1], pts[0]), sub(pts[2], pts[0]))); if (dot(n, sub(cam.p, pts[0])) <= 0) return; const l = dot(n, LIGHT) * .5 + .5; poly3(pts, lit ? mix(mix(col, '#05051a', .55), mix(col, '#ffffff', .12), l) : col, st, sw); };
// transforms are functions local -> world
const M = (pos, ry = 0, s = 1, rx = 0, rz = 0) => { const a = cos(ry), b = sin(ry), d = cos(rx), e = sin(rx), f = cos(rz), g = sin(rz); return (p) => { let [x, y, z] = p; [x, y] = [x * f - y * g, x * g + y * f];[y, z] = [y * d - z * e, y * e + z * d];[x, z] = [x * a + z * b, -x * b + z * a]; return [pos[0] + x * s, pos[1] + y * s, pos[2] + z * s]; }; };
function box(m, o, s, col, st, sw = 2) {
  const [x, y, z] = o, [a, b, d] = [s[0] / 2, s[1] / 2, s[2] / 2], v = [[-a, -b, -d], [a, -b, -d], [a, b, -d], [-a, b, -d], [-a, -b, d], [a, -b, d], [a, b, d], [-a, b, d]].map((p) => m([p[0] + x, p[1] + y, p[2] + z]));
  for (const f of [[0, 3, 2, 1], [4, 5, 6, 7], [0, 4, 7, 3], [1, 2, 6, 5], [3, 7, 6, 2], [0, 1, 5, 4]]) face(f.map((i) => v[i]), col, st, sw);
}
const qbox = (pos, s, col, st, sw, ry = 0) => { const m = M(pos, ry); push(dep(pos), () => box(m, [0, 0, 0], s, col, st, sw)); };
function cyl(m, o, r, h, ax, col, st, sw = 2, n = 16, spin = 0, cap = null) { // ax: 'x' or 'y'
  const ring = (e) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + spin, u = cos(a) * r, w = sin(a) * r; return m(ax === 'x' ? [o[0] + e * h / 2, o[1] + u, o[2] + w] : [o[0] + w, o[1] + e * h / 2, o[2] + u]); });
  const A = ring(-1), B = ring(1); for (let i = 0; i < n; i++) { const j = (i + 1) % n; face([A[i], A[j], B[j], B[i]], col, null, 0); }
  face([...A].reverse(), cap || col, st, sw); face(B, cap || col, st, sw);
  return [A, B];
}
const orient = (() => { /* winding self-check happens in the test page */ })();
const curve3 = (m, pts, col, w) => { const N = 12, q = []; const [a, b, d, e] = pts; for (let i = 0; i <= N; i++) { const k = i / N, j = 1 - k; q.push(at3(m([0, 1, 2].map((n) => j * j * j * a[n] + 3 * j * j * k * b[n] + 3 * j * k * k * d[n] + k * k * k * e[n])))); } if (q.some((p) => !p)) return; PL(q, col, max(1.5, w * q[6][3])); };
// The robot. ex = exploded view amount (0 assembled). Front is +z.
function drawRobot(pos, ry, s, { clean = 0, wh = 0, look = [0, 0], dead = 0, rx = 0, rz = 0, ex = 0, holo = 0, lid = 0, t = 0, blink = 0, wheels = [1, 1], line = 1 } = {}) {
  const m = M(pos, ry, s, rx, rz), O = m([0, 0, 0]), loc = (p) => { const d = sub(cam.p, m(p)); return d; }, up = sub(m([0, 1, 0]), O), rt = sub(m([1, 0, 0]), O), fw = sub(m([0, 0, 1]), O);
  const D = at3(m([0, .6, 0])); if (!D) return; const lw = cl(D[3] * .016 * s, 1, 7) * line, CY = holo ? CYAN : clean ? CYAN : '#58c8dc', body = holo ? '#10406a' : clean ? '#33409a' : '#3a3f78', dark = '#12122c';
  if (holo) c.globalAlpha *= .5;
  const e = (d, o) => o.map((v, i) => v + d[i] * ex);
  const wheel = (sd) => { const i = sd < 0 ? 0 : 1; if (wheels[i] <= 0) return; const o = e([sd * 1.1, 0, 0], [sd * .95, .42, 0]); const [A, B] = cyl(m, o, .42, .26, 'x', dark, CY, lw, 18, wh); const out = sd < 0 ? A : B; if (dot(loc(o), rt) * sd > 0) { const ce = m([o[0] + sd * .135, o[1], o[2]]), C = at3(ce); if (C) { for (let k = 0; k < 6; k++) { const q = at3(L3(ce, out[k * 3], .78)); q && Ln(C[0], C[1], q[0], q[1], al(CY, .75), lw * .9); } Ci(C[0], C[1], .1 * s * C[3], ORG); } } };
  const near = dot(loc([0, .5, 0]), rt) > 0 ? 1 : -1, above = dot(loc([0, .85, 0]), up) > 0, front = dot(loc([0, .6, .88]), fw) > 0;
  const chassis = () => { box(m, e([0, 0, 0], [0, .58, 0]), [1.5, .52, 1.75], body, CY, lw); box(m, e([0, -.5, 0], [0, .29, 0]), [1.2, .1, 1.5], dark, null, 0); };
  const plate = (pts, col, st, w) => poly3(pts.map(m), col, st, w), disc = (o, r, col, st, w, sq = 1) => { const p = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; p.push(m([o[0] + cos(a) * r, o[1] + sin(a) * r * sq, o[2]])); } poly3(p, col, st, w); };
  const faceF = () => { if (!front) return; const z = .885 + ex * 1.0; disc([0, .6, z], .235, dead ? '#e8e8f2' : '#fff', INK, lw * 1.2);
    if (dead) { for (const q of [1, -1]) { const a = at3(m([-.11, .6 - .11 * q, z])), b = at3(m([.11, .6 + .11 * q, z])); a && b && Ln(a[0], a[1], b[0], b[1], INK, lw * 1.7); } }
    else { disc([look[0] * .09, .6 + look[1] * .09, z + .005], .115, INK); disc([look[0] * .09 + .04, .645 + look[1] * .09, z + .01], .038, '#fff'); if (blink) disc([0, .6, z + .012], .235, body, INK, lw, 1); }
    for (const x of [-.55, .55]) disc([x, .6, z], .085, dead ? '#5a2030' : clean || holo ? '#d8fbff' : ORG, CY, lw * .7); if (!clean) plate([[-.72, .42, z], [-.36, .36, z], [-.34, .46, z], [-.7, .52, z]], TAPE, '#8d90a0', lw * .4); };
  const back = () => { if (front) return; const z = -.88; for (const x of [-.55, .55]) plate([[x - .13, .5, z], [x + .13, .5, z], [x + .13, .7, z], [x - .13, .7, z]], RED); };
  const bb = () => { const o = e([0, .9, -.35], [-.05, .93, -.42]); box(m, o, [1.2, .17, .62], CREAM, '#b79f7c', lw * .6); if (dot(loc(o), up) > 0) for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const q = at3(m([o[0] - .5 + i * .125, o[1] + .09, o[2] - .2 + j * .2])); q && Ci(q[0], q[1], max(.7, .018 * s * q[3]), '#8a7350'); } };
  const lidar = () => { const o = e([0, 1.6, .2], [.1, 1.02, .34]); cyl(m, o, .34, .36, 'y', '#1c1c44', MAG, lw, 18); const n = 18, z = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; z.push([o[0] + sin(a) * .35, o[1], o[2] + cos(a) * .35]); } for (let i = 0; i < n; i++) { const a = z[i], b = z[(i + 1) % n], mid = [(a[0] + b[0]) / 2 - o[0], 0, (a[2] + b[2]) / 2 - o[2]], nw = sub(m(mid), m([0, 0, 0])); if (dot(nw, loc(o)) > 0) plate([[a[0], a[1] - .04, a[2]], [b[0], b[1] - .04, b[2]], [b[0], b[1] + .05, b[2]], [a[0], a[1] + .05, a[2]]], ((i / n + lid) % 1) < .3 ? '#fff' : ORG); } };
  const tops = () => { const a = dep(m([0, 1, -.42])), b = dep(m([.1, 1, .34])); a > b ? (bb(), lidar()) : (lidar(), bb());
    if (!clean && ex < .05) { const w = .035 * s, j = (n) => dead ? 0 : noise(t * 6, n) * .06; curve3(m, [[-.5, 1, -.4], [-.6, 1.7 + j(1), -.3], [.1, 1.75 + j(2), .1], [.1, 1.2, .3]], RED, w); curve3(m, [[-.2, 1, -.3], [-1.1, 1.6 + j(3), -.2], [-1.1, 1.1, .5], [-.7, .7, .6]], YEL, w); curve3(m, [[.3, 1, -.5], [1, 1.5 + j(4), -.6], [1.1, 1.1, .3], [.74, .7, .4]], GREEN, w); curve3(m, [[0, 1, -.5], [.3, 1.5 + j(5), -1.1], [-.3, 1, -1.2], [-.2, .7, -.9]], CYAN, w); } };
  if (!above) tops(); wheel(-near); if (!front) faceF(); chassis(); faceF(); back(); if (above) tops(); wheel(near);
  if (holo) c.globalAlpha /= .5;
}
const qrobot = (pos, ry, s, o) => push(dep(add(pos, [0, .6 * s, 0])), () => { shadow(pos, s * 1.25, o && o.sh); drawRobot(add(pos, [0, (o && o.y) || 0, 0]), ry, s, o); });
function shadow(p, r, a = .4) { const v = []; for (let i = 0; i < 20; i++) v.push([p[0] + cos(i / 20 * TAU) * r, (p[1] || 0) + .005, p[2] + sin(i / 20 * TAU) * r]); poly3(v, `rgba(0,0,0,${a})`); }
function grid3(sz, step, col, a, { ox = 0, oz = 0, w = 2, fade = 40, y = 0 } = {}) { // fading floor grid that follows the camera
  c.lineCap = 'butt'; const X = Math.round(ox / step) * step, Z = Math.round(oz / step) * step, seg = sz / 8;
  for (let i = -sz; i <= sz + .001; i += step) for (let j = -sz; j < sz; j += seg) { for (const v of [0, 1]) { const p = v ? [X + i, y, Z + j] : [X + j, y, Z + i], q = v ? [X + i, y, Z + j + seg] : [X + j + seg, y, Z + i], d = hypot(p[0] - cam.p[0], p[2] - cam.p[2]), k = a * cl(1 - d / fade); if (k > .02) line3(p, q, al(col, k), cl(w * 9 / max(d, 2), .8, 4)); } }
}
const ribbon = (f, a, b, n, wd, col, al0 = 1, y = .02) => { const pt = []; for (let i = 0; i <= n; i++) { const k = lp(a, b, i / n), p = f(k), q = f(k + .01), d = nrm([q[0] - p[0], 0, q[2] - p[2]]); pt.push([[p[0] - d[2] * wd, y, p[2] + d[0] * wd], [p[0] + d[2] * wd, y, p[2] - d[0] * wd]]); } for (let i = 0; i < n; i++) poly3([pt[i][0], pt[i + 1][0], pt[i + 1][1], pt[i][1]], al(col, al0), al(col, al0), 1); };
// a real gazebo, for the world named after it
function pavilion(pos, s, t, col = '#5b4bd0') {
  const m = M(pos, t, s), n = 8, r = 2, pt = (i, R_, y) => [cos(i / n * TAU) * R_, y, sin(i / n * TAU) * R_];
  push(dep(pos), () => {
    const it = []; for (let i = 0; i < n; i++) { const p = pt(i, r * .9, 1.45); it.push([dep(m(p)), () => box(m, p, [.16, 2.3, .16], '#d9d2ff', MAG, 2)]); const a = pt(i, r * .9, .75), b = pt(i + 1, r * .9, .75); it.push([dep(m(L3(a, b, .5))), () => { line3(m(a), m(b), MAG, 4); line3(m([a[0], .5, a[2]]), m([b[0], .5, b[2]]), al(MAG, .6), 3); }]); }
    for (let i = 0; i < n; i++) face([m(pt(i, r * 1.1, 0)), m(pt(i, r * 1.1, .3)), m(pt(i + 1, r * 1.1, .3)), m(pt(i + 1, r * 1.1, 0))], '#3c37a0', CYAN, 2); face(Array.from({ length: n }, (_, i) => m(pt(n - i, r * 1.1, .3))), '#4a46b8', CYAN, 2);
    it.sort((a, b) => b[0] - a[0]).forEach((q) => q[1]());
    const rf = []; for (let i = 0; i < n; i++) { rf.push([m(pt(i, r * 1.3, 2.55)), m([0, 3.9, 0]), m(pt(i + 1, r * 1.3, 2.55))]); } rf.map((f) => [dep(L3(f[0], f[2], .5)), f]).sort((a, b) => b[0] - a[0]).forEach(([, f], i) => { const n_ = nrm(crs(sub(f[1], f[0]), sub(f[2], f[0]))), k = abs(dot(n_, LIGHT)); poly3(f, mix(col, MAG, .15 + .6 * k), '#ffd9f7', 2.5); });
    const q = at3(m([0, 4.05, 0])); q && (glowAt(q[0], q[1], .9 * s * q[3], YEL, .7), Ci(q[0], q[1], .13 * s * q[3], YEL));
  });
}
// ---- simulator window chrome
function gui(t, { title = 'rino_world.sdf', rtf = '1.00', k = 1, tree = ['ground_plane', 'gazebo', 'rino_bot', '  base_link', '  lidar_link', '  duct_tape'], sel = 2, panel = 1, topic = '/cmd_vel' } = {}) {
  const y = lp(-70, 0, k); G(0, y, 1, 0, () => { R(0, 0, W, 58, '#0c0e30'); R(0, 56, W, 3, CYAN); Ci(34, 29, 10, RED); Ci(66, 29, 10, YEL); Ci(98, 29, 10, GREEN); T('SIM  ' + title, 140, 38, 26, '#cfe9ff');
    const ic = [() => PL([[0, -11], [20, 0], [0, 11]], null, 0, GREEN), () => R(0, -10, 20, 20, null, 3, '#8fa0ff', 3), () => Ci(10, 0, 11, null, '#8fa0ff', 3), () => { P('M10,-12 V12 M-2,0 H22', '#8fa0ff', 3); }, () => { c.beginPath(); c.arc(10, 0, 11, .6, 5.4); c.strokeStyle = '#8fa0ff'; c.lineWidth = 3; c.stroke(); }]; ic.forEach((f, i) => { R(840 + i * 52, 9, 42, 40, i ? '#181b4c' : '#123a3a', 8); G(851 + i * 52, 29, 1, 0, f); }); });
  G(0, lp(60, 0, k), 1, 0, () => { R(0, H - 46, W, 46, '#0c0e30'); T('▶', 24, H - 14, 24, GREEN); T(`sim time ${(t).toFixed(2)}`, 62, H - 14, 24, '#cfe9ff'); T('real time factor', W - 420, H - 14, 24, '#8fa0ff'); T(rtf, W - 118, H - 14, 26, +rtf < .9 ? RED : GREEN); });
  if (panel) G(lp(420, 0, k), 0, 1, 0, () => { const x = 1560; R(x, 78, 340, 300, al('#0c0e30', .86), 12, '#3a48b8', 2); T('Entity Tree', x + 20, 112, 24, CYAN); tree.forEach((s, i) => { if (i === sel) R(x + 10, 128 + i * 40, 320, 36, al(MAG, .35), 6); T(s, x + 44, 154 + i * 40, 23, i === sel ? '#fff' : '#a9b4ff'); R(x + 20, 140 + i * 40, 12, 12, i % 3 ? CYAN : MAG, 3); });
    R(x, 396, 340, 170, al('#0c0e30', .86), 12, '#3a48b8', 2); T(topic, x + 20, 428, 23, CYAN); for (let b = 0; b < 26; b++) { const v = spec(t, b); R(x + 20 + b * 11.6, 548 - v * 100, 8, 3 + v * 100, mix(CYAN, MAG, b / 26), 2); } });
}
function realHud(t, s = 'LAB CAM', k = 1) { const m = 46, q = 80; c.globalAlpha *= k; for (const [x, y, a, b] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) PL([[x + q * a, y], [x, y], [x, y + q * b]], ORG, 5); if (t % 1 < .6) Ci(98, 96, 13, RED); T('REALITY', 124, 108, 34, ORG); T(s, W - 90, 108, 30, ORG, 'right'); c.globalAlpha /= k; }
const vign = (a = .5) => { const g = c.createRadialGradient(W / 2, H / 2, 480, W / 2, H / 2, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const planks = (x, y, w, h, col = '#4a2c1a') => clip(x, y, w, h, () => { R(x, y, w, h, col); for (let j = 0; j * 90 < h; j++) { Ln(x, y + j * 90, x + w, y + j * 90, 'rgba(0,0,0,.3)', 3); for (let i = 0; i * 420 < w + 420; i++) { const xx = x + i * 420 - (j % 2) * 210; Ln(xx, y + j * 90, xx, y + j * 90 + 90, 'rgba(0,0,0,.3)', 3); P(`M${xx + 40},${y + j * 90 + 40} q90,-16 200,4`, 'rgba(255,190,130,.06)', 5); } } });
const word = (li, i) => SCORE.LINES[li].w[i][1];
const S = {};
