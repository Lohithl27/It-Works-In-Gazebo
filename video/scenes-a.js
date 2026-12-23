// 0:00 to 0:56 · room, verse 1, pre-chorus, chorus 1
const typed = (li, t) => SCORE.LINES[li].w.filter((w) => t >= w[1] - .04).map((w) => w[0]).join(' ');
const full = (li) => SCORE.LINES[li].w.map((w) => w[0]).join(' ');
const nightSky = (t, seed = 3) => { R(0, 0, W, H, grad(0, H, [0, '#0a0a2c'], [.5, '#1c1a5c'], [.8, '#5a2f86'], [1, '#ff8a5c'])); stars(t, 150, 620, seed); };

function room(t, outro) {
  const talk = lips(t, 'm'), aiTalk = lips(t, 'a');
  R(0, 0, W, H, grad(0, H, [0, '#060616'], [1, '#1b1a50']));
  clip(90, 100, 430, 370, () => { R(90, 100, 430, 370, grad(100, 470, [0, '#0a0a2c'], [.5, '#2a2070'], [1, '#c8628a'])); G(90, 100, .4, 0, () => stars(t, 90, 600)); glowAt(420, 190, 120, CREAM, .5); Ci(420, 190, 34, CREAM); skyline(470, 11, 40, 170, '#05051a', .2, { x0: 90, x1: 560, off: .2 + .5 * ss(0, 14, t) }); });
  R(90, 100, 430, 370, null, 0, '#3b3f7a', 12); Ln(305, 100, 305, 470, '#3b3f7a', 8); Ln(90, 285, 520, 285, '#3b3f7a', 8);
  // posters and shelf
  G(1690, 520, 1, 3, () => { R(-110, -130, 220, 260, '#12143c', 4, '#3b3f7a', 4); T('ROS', 0, -40, 64, MAG, 'center', BIG); T('EAT  SLEEP', 0, 20, 26, CYAN, 'center'); T('REBUILD', 0, 58, 30, CYAN, 'center'); Ln(-60, 86, 60, 86, ORG, 5); });
  glowAt(1210, 640, 760, ORG, .42 + .04 * sin(t * 9));
  you(700, 880, 1.6, t, { mood: outro && t > 172.2 ? 'sly' : 'cool', mouth: talk, look: outro ? .9 : .8, tilt: sin(t * .8) * 1.4 + (outro ? 4 * ss(172.2, 172.8, t) : 0) });
  R(0, 800, W, 280, '#1a1538'); R(0, 800, W, 10, '#3b2f6e'); glowAt(1210, 900, 520, ORG, .16);
  laptop(1210, 900, 520, 340, (w, h) => {
    if (outro && t > 172.15) { R(0, 0, w, 44, '#23265a'); R(10, 8, 150, 36, '#14143c', 8); Ci(30, 26, 8, ORG); T('Claude', 46, 33, 20, '#7d82b8'); const k = ob(172.2, 172.5, t); R(170, 4, 170 * k, 40, '#f3f3fa', 8); if (k > .9) T('New Tab', 190, 32, 20, INK); R(0, 44, w, h, '#f3f3fa'); R(70, 130, 360, 50, '#fff', 25, '#b9bcd6', 3); T('hey chatgpt'.slice(0, floor(lin(173, 174.1, t) * 11)), 96, 163, 24, INK); if (t % .5 < .25) R(92 + floor(lin(173, 174.1, t) * 11) * 14.4, 144, 3, 24, INK); G(248, 246, .62, -4, () => ai(0, 0, 1, t, { mouth: aiTalk })); }
    else { ai(248, 150, .95, t, { mouth: aiTalk }); R(40, 268, 300, 12, '#2a2f66', 6); R(40, 290, 200, 12, '#2a2f66', 6); if (aiTalk.o > .05) for (let i = 0; i < 14; i++) R(400 + i * 6, 290 - spec(t, i * 2) * 40, 4, 4 + spec(t, i * 2) * 40, ORG); }
  });
  G(880, 930, 1, 0, () => { PL([[-34, -90], [34, -90], [26, 0], [-26, 0]], CREAM, 4, '#c98a4a'); E_(0, -90, 34, 8, '#8a5226', CREAM, 3); for (let i = 0; i < 3; i++) { const k = (t * .4 + i / 3) % 1; P(`M${-14 + i * 14},${-104 - k * 60} q${10 * sin(t * 2 + i)},-16 0,-34`, `rgba(255,233,201,${(.35 * (1 - k)).toFixed(2)})`, 5); } });
  const wake = !outro && t > 13.4 && ((t * 9 | 0) % 3 > 0 || t > 14.4);
  robot2(1650, 950, .95, outro ? 7 : 0, { off: !wake, dead: outro, look: [-.7, -.2] });
}
S.open = (t) => { // through the hostel window
  const k = ss(.9, 3.75, t), z = lp(3.7, 1, k * k * (2 - k)), fx = lp(300, W / 2, k), fy = lp(270, H / 2, k);
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-fx, -fy); room(t); c.restore(); R(0, 0, W, H, `rgba(5,5,20,${(.6 * (1 - ss(2.6, 3.7, t))).toFixed(2)})`);
  const o = 1 - ss(3.05, 3.5, t), j = t > 2.95 ? noise(t * 40) * 24 * (t - 2.95) * 3 : 0;
  slamIn('IT WORKS', W / 2 + j, 470, 190, MAG, t, .25, { a: o, rot: -3 }); slamIn('IN GAZEBO', W / 2 - j, 680, 190, CYAN, t, 1, { a: o, rot: -3, extc: '#0c3a66' });
  if (t > 1.8) { const s = '* does not work on table'; T(s.slice(0, floor((t - 1.8) * 34)), W / 2 + 60, 790, 40, al(ORG, o), 'left'); }
};
S.room = (t) => {
  const z = lp(1, 1.06, ss(3.7, 10, t)) + 2.3 * ic(13, 15.45, t), k = ss(12.4, 14.6, t), fx = min(lp(W / 2, 1642, k), W - W / 2 / z), fy = min(lp(H / 2, 880, k), H - H / 2 / z);
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-fx, -fy); room(t); c.restore();
  const o = 1 - ss(12.7, 13.2, t); c.globalAlpha = o;
  if (t > 4) chat(1850, 66, full(0), CREAM, 'r', 42, ob(4, 4.25, t), typed(0, t)); if (t > 7.4) chat(775, 172, full(1), ORG, 'l', 42, ob(7.4, 7.65, t), typed(1, t));
  if (t > 10.2) chat(1850, 278, '. . .', CREAM, 'r', 42, ob(10.2, 10.4, t)); if (t > 10.7) chat(1000, 384, full(2), ORG, 'l', 42, ob(10.68, 10.85, t), typed(2, t));
  c.globalAlpha = 1;
  if (t > 12.3) G(1340, 300, ob(12.3, 12.6, t), -3, () => { R(-430, -190, 860, 380, '#efe2c8', 14, '#b79f7c', 5); T('real', -380, -90, 96, INK, 'left', 'Georgia', 'bold'); T('/ˈriː.əl/  adjective', -130, -96, 36, '#5a4628', 'left', 'Georgia', 'italic'); T('1.  works on my laptop', -380, -8, 46, INK, 'left', 'Georgia', ''); if (t > 13.1) T('2.  see: “Gazebo”', -380, 66, 46, '#c8102e', 'left', 'Georgia', ''); if (t > 13.8) T('3.  not the one on the table', -380, 140, 46, INK, 'left', 'Georgia', ''); }, 1 - ss(14.7, 15.1, t));
  if (t > 15.28) R(0, 0, W, H, '#000');
};
S.launch = (t) => {
  const p = t - 15.5, sleep = ss(17.9, 19.6, t); nightSky(t); glowAt(1560, 200, 320, CREAM, .5); Ci(1560, 200, 74, CREAM); Ci(1540, 184, 12, '#e8cfa6'); Ci(1584, 222, 17, '#e8cfa6');
  skyline(930, 5, 120, 330, '#1d1a5e', .12, { dx: -p * 10, win: '#8f93c9', off: sleep * .9 }); skyline(1090, 2, 160, 500, '#0a0a26', .34, { dx: -p * 26, off: sleep * .97 });
  if (t > 18) for (let i = 0; i < 4; i++) { const k = ((t - 18) * .45 + i * .25) % 1; T('z', 1180 + k * 190 + sin(k * 9 + i) * 26, 620 - k * 330, 40 + k * 90, al('#c9d0ff', sin(k * PI) * lin(18, 18.3, t)), 'left', BIG); }
  const lines = [['$ ros2 launch rino_bot nav2.launch.py', CREAM, 15.6], ['[INFO] [launch]: 00:00:00 IST', '#8f93c9', 17.1], ['[INFO] [bengaluru]: state = ASLEEP', CYAN, 18.05], ['[INFO] [map_server]: map loaded', GREEN, 18.75], ['[INFO] [planner]: plan found', GREEN, 19.1], ['[WARN] [reality]: not launched', ORG, 19.4]];
  G(100, 420 - 14 * hit(t), 1, 0, () => { R(14, 18, 1080, 480, 'rgba(0,0,0,.4)', 18); R(0, 0, 1080, 480, al('#08081a', .95), 18, CYAN, 4); R(2, 2, 1076, 50, '#1a1c4a', 16); Ci(34, 27, 9, RED); Ci(64, 27, 9, YEL); Ci(94, 27, 9, GREEN); T('rino@hostel: ~/ws', 540, 36, 24, '#8f93c9', 'center'); let n = 0; lines.forEach(([s, col, a], i) => { if (t < a) return; n = i; const q = i ? 80 : 30; T(s.slice(0, floor((t - a) * q)), 36, 116 + i * 62, 37, col); }); if (t % .5 < .3) R(36, 116 + (n + 1) * 62 - 32, 21, 38, CREAM); });
  robot2(1520, 880, 1.05, 0, { look: [-.8, -.7], hop: abs(sin(t * TAU)) * 16, blink: t % 2 < .12 ? 1 : 0 });
};
const MAP = Array.from({ length: 15 }, (_, i) => Array.from({ length: 15 }, (_, j) => (i % 14 === 0 || j % 14 === 0 || (i === 6 && j < 9) || (j === 9 && i > 3 && i < 10 && i !== 8) || (i === 11 && j > 4 && j < 11)) ? 1 : 0));
const bez = (pts) => (k) => { const n = pts.length - 1, x = cl(k, 0, .9999) * n, i = floor(x), f = x - i, g = (a) => pts[cl(a, 0, n)], A = g(i - 1), B = g(i), C = g(i + 1), D = g(i + 2); return [0, 1, 2].map((m) => .5 * (2 * B[m] + (C[m] - A[m]) * f + (2 * A[m] - 5 * B[m] + 4 * C[m] - D[m]) * f * f + (3 * B[m] - A[m] - 3 * C[m] + D[m]) * f * f * f)); };
const MAPP = bez([[-4.5, 0, 4.5], [-4.5, 0, 0], [-4, 0, -4.2], [-2.2, 0, -5], [-1.8, 0, -2], [-1.8, 0, 3.8], [0, 0, 5], [2, 0, 4], [2.2, 0, -1], [2.5, 0, -4.5], [5, 0, -4.8], [5.2, 0, 1]].map(([x, y, z]) => [x, y, z]));
S.map = (t) => {
  const a = -.9 + (t - 20) * .24; R(0, 0, W, H, grad(0, H, [0, '#0b0d38'], [1, '#1b1f66'])); camera([sin(a) * 15, lp(19, 11, ss(20, 22, t)), -cos(a) * 15], [0, 0, 0], 48, 0, 820, 560); grid3(16, 1, '#4a5cff', .5, { fade: 34, w: 1.5 });
  for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) { const p = [i - 7, 0, j - 7], r = hypot(p[0] + 5, p[2] - 5), k = oc(20 + r * .07, 20.5 + r * .07, t); if (k <= 0) continue; if (MAP[i][j]) { const h = k * (.55 + .45 * spec(t, (i + j) % 28)); qbox([p[0], h / 2, p[2]], [.96, h, .96], '#5a3fd8', MAG, 1.5); } else poly3([[-.47, 0, -.47], [.47, 0, -.47], [.47, 0, .47], [-.47, 0, .47]].map((q) => add(q, p)), al('#b9a7d6', .8 * k)); }
  const sw = (t * .8) % 1, e = lin(22.2, 23.5, t); // lidar sweep ring and the plan
  const rp = MAPP(max(.02, e * .92)), rq = MAPP(e * .92 + .02); { const ring = []; for (let i = 0; i <= 40; i++) ring.push(at3([rp[0] + cos(i / 40 * TAU) * sw * 7, .06, rp[2] + sin(i / 40 * TAU) * sw * 7])); if (ring.every(Boolean)) PL(ring, al(CYAN, 1 - sw), 5); }
  if (t > 21.8) { ribbon(MAPP, 0, oc(21.8, 23, t) * .93, 60, .13, GREEN, .95, .05); }
  qrobot(rp, atan2(rq[0] - rp[0], rq[2] - rp[2]), .62, { clean: 1, wh: t * 9, t }); flush();
  const g = at3(MAPP(.93)); if (g && t > 22.1) { const k = ob(22.1, 22.4, t); G(g[0], g[1], k, 0, () => { Ln(0, 0, 0, -120, CREAM, 7); PL([[0, -120], [80 + 8 * sin(t * 8), -96], [0, -70]], null, 0, MAG); }); T('GOAL', g[0] + 10, g[1] - 140, 36, MAG); }
  gui(t, { title: 'nav2 · occupancy grid', k: ob(20, 20.4, t, 1), tree: ['Map', 'Global Plan', 'LaserScan', 'RobotModel', 'TF  (ignore)', 'Hope'], sel: t < 22.2 ? 0 : 1, topic: '/scan' });
};
function labWorld(t) { R(0, 0, W, H, grad(0, H, [0, '#0a0a26'], [.45, '#231a4c'], [1, '#17154a'])); grid3(20, 1.5, '#7a6cff', .55, { fade: 30, ox: cam.p[0], oz: cam.p[2] }); }
const tag = (p, s, col, k = 1, dy = -90, size = 46) => { const q = at3(p); if (!q || k <= 0) return; const w = TW(s, size) + 48; G(q[0], q[1] + dy, k, 0, () => { PL([[-14, 0], [14, 0], [0, 26]], null, 0, col); R(-w / 2, -size - 26, w, size + 28, al('#0a0a1c', .94), 18, col, 4); T(s, 0, -12, size, col, 'center'); }); };
S.slam = (t) => {
  const p = t - 23.75, a = .5 + p * .12; camera([sin(a) * 9.5, 5.2 - p * .5, -cos(a) * 9.5], [0, .5, 0], 46); labWorld(t);
  const plan = bez([[-1.2, 0, -.8], [-3, 0, 1.5], [-4, 0, 4], [-7, 0, 7]]), dr = bez([[-1.2, 0, -.8], [.8, 0, -.8], [2, 0, .6], [3.4, 0, .4]]); ribbon(plan, 0, 1, 26, .08, GREEN, .7); const d = oc(25.2, 27.2, t);
  ribbon(dr, 0, max(.02, d), 26, .07, ORG, .9); const r = dr(d), sp = t > 25.4 ? sin(t * 26) * .05 : 0; qrobot([-1.2, 0, -.8], PI * .95, 1.05, { holo: 1, wh: t * 5, sh: .15, t }); qrobot(r, PI * .95 + d * 1.6 + sp, 1.05, { wh: -t * 14, look: [sin(t * 5), 0], t }); flush();
  const er = d; if (er > .1) { const A = at3([-1.2, .1, -.8]), B = at3([r[0], .1, r[2]]); if (A && B) { c.setLineDash([16, 14]); Ln(A[0], A[1], B[0], B[1], RED, 5); c.setLineDash([]); } }
  tag([-1.2, 2.1, -.8], "SLAM: I'm here", CYAN, ob(23.95, 24.2, t)); if (t > 25.9) tag([r[0], 2.2, r[2]], t > 26.9 ? 'WHEEL: NO.' : 'WHEEL: ...', ORG, ob(25.9, 26.15, t));
  R(56, 50, 400, 136, al('#0c0e30', .85), 14, '#3a48b8', 3); T('position error', 80, 94, 30, '#8fa0ff'); T((er * 4.62).toFixed(2) + ' m', 80, 164, 60, er > .3 ? RED : GREEN); 
};
S.corner = (t) => {
  const p = t - 27.5, bump = Math.exp(-beat(t) * 7), sh = bump * 5; camera([-5.2 + p * .55 + noise(t * 20) * .02 * bump, 4.6 - p * .25, -6.2 + p * .3], [2.7, .75, 2.9], 31, sin(t) * 1.5); labWorld(t);
  const wall = (a, b, h, col) => { const n = 8; for (let i = 0; i < n; i++) { const u = L3(a, b, i / n), v = L3(a, b, (i + 1) / n); poly3([u, v, add(v, [0, h, 0]), add(u, [0, h, 0])], mix(col, '#0a0a26', .25 + .3 * (1 - i / n)), al(MAG, .25), 1.5); } line3(add(a, [0, h, 0]), add(b, [0, h, 0]), MAG, 6); line3(a, b, al(MAG, .8), 4); };
  wall([4.4, 0, -14], [4.4, 0, 4.6], 3, '#3a3390'); wall([-14, 0, 4.6], [4.4, 0, 4.6], 3, '#2c2a7c');
  const back = Math.abs(sin(beat(t) * PI)) * .32, x = 3.05 - back, z = 3.25 - back; qrobot([x, 0, z], PI / 4 + noise(t * 3) * .12, 1.15, { wh: t * 18, t, rz: bump * .05, look: [sin(t * 3), .2], y: bump * .05 }); flush();
  const q = at3([4.2, 1, 4.4]); q && bump > .1 && burst(q[0], q[1], 40 + 80 * (1 - bump), 70 + 130 * (1 - bump), al(YEL, bump * 1.4), 11, 11, t | 0);
  const dirs = [['FORWARD', 'wall'], ['LEFT', 'wall'], ['RIGHT', 'also wall'], ['BACK', 'pride']]; dirs.forEach(([a, b], i) => { const t0 = 29.2 + i * .5; if (t < t0) return; const k = ob(t0, t0 + .2, t); G(90, 200 + i * 92, [k, 1], 0, () => { R(0, -52, 560, 74, al('#0a0a1c', .92), 14, RED, 3); T(a, 26, -2, 38, CREAM); T(b, 530, -2, 34, RED, 'right'); }); });
};
S.vibe = (t) => {
  R(0, 0, W, H, grad(0, H, [0, '#120d3a'], [1, '#43246e'])); for (let i = 0; i < 26; i++) { const k = (t * .1 + h1(i)) % 1; G(h1(i + 9) * W, H * 1.05 - k * H * 1.2, .5 + h1(i + 3), sin(t + i) * 20, () => P('M0,30 C-70,-30 -30,-80 0,-40 C30,-80 70,-30 0,30 Z', null, 0, al(MAG, .2))); }
  ai(500, 540 - 20 * hit(t, 4), 2.6, t, { mood: 'sweet', mouth: lips(t, 'a'), rot: sin(t * PI) * 5 });
  G(1330, 300, ob(31.6, 31.9, t), 2, () => { R(-430, -200, 860, 400, al('#0a0a1c', .92), 24, CYAN, 4); T('/odom  drift', -390, -140, 38, CYAN); const n = 60, k = lin(31.6, 34.4, t), a = [], b = []; for (let i = 0; i <= n * k; i++) { const x = -390 + i / n * 780; a.push([x, 60 + sin(i * .16) * 40]); b.push([x, 60 + sin(i * .16) * 40 - Math.pow(i / n, 3) * 210 + noise(i * .7) * 8 * (i / n)]); } c.setLineDash([12, 12]); PL(a, GREEN, 6); c.setLineDash([]); PL(b, RED, 8); if (b.length) Ci(b.at(-1)[0], b.at(-1)[1], 13, '#fff', RED, 5); T('truth', -390, 172, 30, GREEN); T('odometry', -240, 172, 30, RED); });
  if (t > 33.6) G(1330, 720, ob(33.6, 33.9, t), -2, () => { R(-430, -120, 860, 240, al('#0a0a1c', .92), 24, MAG, 4); T('/vibe', -390, -56, 38, MAG); const k = oc(33.9, 34.9, t); R(-390, -20, 780, 76, '#1c1440', 38); R(-390, -20, max(76, 780 * k), 76, MAG, 38); T('ON POINT', 0, 34, 50, '#fff', 'center', BIG); T(Math.round(k * 100) + '%', 390, -54, 44, '#fff', 'right'); });
};
const TF = { map: [1290, 150, 0], odom: [1290, 320, 1], base_link: [1290, 500, 2], camera_link: [1180, 780, 3], imu_link: [1460, 780, 3], wheel_left: [1710, 700, 3], laser: [930, 720, 4], base_footprint: [1670, 350, 4] };
S.tree = (t) => {
  R(0, 0, W, H, grad(0, H, [0, '#060616'], [1, '#1b1a58'])); stars(t, 80, 600, 5); const sw = (y) => sin(t * PI) * (y - 100) * .035;
  for (const [x, y, a, b] of [[1180, 250, 430, 190], [1560, 330, 350, 200], [960, 460, 310, 170], [1380, 540, 420, 180]]) E_(x + sw(y), y, a, b, al('#1d3378', .75));
  const lk = [['map', 'odom', 1], ['odom', 'base_link', 1], ['base_link', 'camera_link', 1], ['base_link', 'imu_link', 1], ['base_link', 'wheel_left', 1], ['base_link', 'laser', 0], ['odom', 'base_footprint', 0]], nm = Object.keys(TF), pos = (n) => { const [x, y] = TF[n], bad = n === 'laser' || n === 'base_footprint'; return [x + sw(y) + (bad ? sin(t * 3 + x) * 22 : 0), y + (bad ? 90 * ic(38.4, 39.9, t) + sin(t * 5 + x) * 8 : 0)]; }, born = (n) => 35.3 + nm.indexOf(n) * .22;
  for (const [a, b, ok] of lk) { const k = oc(born(b), born(b) + .35, t); if (k <= 0) continue; const [x1, y1] = pos(a), [x2, y2] = pos(b), pt = []; for (let i = 0; i <= 20 * k; i++) { const u = i / 20, v = 1 - u; pt.push([v * v * v * x1 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x2, v * v * v * y1 + 3 * v * v * u * ((y1 + y2) / 2 + 40) + 3 * v * u * u * ((y1 + y2) / 2 - 60) + u * u * u * y2]); } if (ok) PL(pt, '#7a52d8', 20); else { c.setLineDash([6, 24]); PL(pt, RED, 11); c.setLineDash([]); } }
  nm.forEach((n, i) => { const k = ob(born(n), born(n) + .3, t), [x, y] = pos(n); if (k <= 0) return; const bad = n === 'laser' || n === 'base_footprint'; for (let q = 0; q < 3; q++) P(`M${x - 60 + q * 60},${y + 24} q${(sin(t * 2 + q + i) * 14).toFixed(1)},${40 + h1(i + q) * 40} 0,${80 + h1(i + q) * 90}`, al('#7a52d8', .55 * k), 5); G(x, y, k * (1 + .06 * hit(t)), 0, () => { const w = n.length * 23 + 54; R(-w / 2, -36, w, 72, '#0a0a1c', 36, bad ? RED : CYAN, 5); T(n, 0, 13, 37, bad ? RED : CREAM, 'center'); }); });
  if (t > 36.8) { T('?', 1070, 620, 110, RED, 'center', BIG); T('??', 1500, 300, 84, RED, 'center', BIG); }
  ai(430, 570, 2.3, t, { mood: 'sweet', mouth: lips(t, 'a'), rot: sin(t * PI) * 5 });
  if (t > 38.2) G(430, 230, ob(38.2, 38.5, t), -5, () => { R(-330, -56, 660, 100, CREAM, 50); T('looks great! ship it', 0, 14, 46, INK, 'center'); });
  const cd = floor((t - 39.5) / .125); if (t > 39.55) R(0, 0, W, H, `rgba(5,5,16,${(.95 * lin(39.55, 39.7, t)).toFixed(2)})`);
};
// ---- the perfect world. o.decay 0..1 makes it fall apart.
const TRK = (k) => { const a = k * TAU; return [sin(a) * 11 + sin(a * 2) * 2.4, 0, -cos(a) * 8 + sin(a * 3) * 1.1]; };
function simSky(t, hy, dec = 0) {
  R(0, 0, W, H, grad(0, hy, [0, mix('#0c0b3c', '#0a0a12', dec)], [.6, mix('#4a2a9c', '#15151f', dec)], [1, mix('#ff6ab8', '#2a2430', dec)])); stars(t, 90, hy * .7, 8);
  const sx = W / 2 + 260, sy = hy - 90, r = 210; glowAt(sx, sy, 560, '#ff8a5c', .5 * (1 - dec)); c.save(); c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.clip(); R(sx - r, sy - r, r * 2, r * 2, grad(sy - r, sy + r, [0, YEL], [.55, '#ff7a5c'], [1, MAG])); for (let i = 0; i < 7; i++) { const y = sy + 10 + ((i / 7 + t * .06) % 1) * r; R(sx - r, y, r * 2, 4 + (y - sy) * .1, mix('#8a3fb0', '#1a1622', dec)); } c.restore();
  R(0, hy, W, H - hy, grad(hy, H, [0, mix('#2a1a78', '#0c0a14', dec)], [.35, mix('#12124e', '#08080f', dec)], [1, mix('#0b0c38', '#05050a', dec)]));
}
function simWorld(t, { dec = 0, rob = {}, k, n = 1, eq = 1, pav = 1, scale = 1, spd = .11, y = 0 } = {}) {
  const hy = cam.cy + (cam.f[1] / hypot(cam.f[0], cam.f[2])) * cam.F; simSky(t, cl(hy, -200, H + 100), dec); grid3(28, 1.4, dec > .5 ? '#555' : CYAN, .75 * (1 - dec * .6), { ox: cam.p[0], oz: cam.p[2], fade: 34 }); const u = k ?? (t * spd) % 1;
  ribbon(TRK, u + .012, u + .55 * (1 - dec), 70, .3, GREEN, .28, .015); ribbon(TRK, u + .012, u + .55 * (1 - dec), 70, .12, '#b8ffd0', .95, .025);
  if (eq) for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, r = 19 + (i % 2) * 2.6, v = spec(t, (i * 7) % 30), h = (1.2 + h1(i) * 2.6 + v * 5) * (dec ? 1 - dec * h1(i + 4) : 1), p = [sin(a) * r, h / 2 - dec * dec * 6 * h1(i + 2), cos(a) * r]; if (h > .05) qbox(p, [1.5, h, 1.5], mix('#3a2fb0', MAG, v * .6), i % 3 ? CYAN : MAG, 2, a); }
  if (pav) pavilion([0, -dec * 2, 0], 1.25, t * .15);
  for (let i = 0; i < n; i++) { const q = u - i * .042, p = TRK(q), p1 = TRK(q + .004); qrobot(p, atan2(p1[0] - p[0], p1[2] - p[2]), scale, { clean: 1, wh: t * 12, t, lid: t * 2, y: y + abs(sin((t * 2 + i * .5) * PI)) * .12, look: [sin(t * 2) * .5, 0], ...rob }); } flush(); return u;
}
S.sim1 = (t) => {
  const u = (t * .11) % 1, two = t > 42.5, p = TRK(u), a = TRK(u + .05); if (!two) { const g = TRK(u + .12 + .04 * lin(40, 42.5, t)); camera([g[0] * 1.08 + 1, 1.5 + .7 * lin(40, 42.5, t), g[2] * 1.1], [p[0], 1, p[2]], 58, sin(t * 1.4) * 4, 800); } else { const b = TRK(u - .055); camera([b[0] * 1.1, 2.7, b[2] * 1.1], [a[0], .3, a[2]], 62, -3 + (t - 42.5) * 3, 800); }
  simWorld(t); gui(t, { k: ob(40, 40.35, t, 1) });
  if (!two) slamIn('IN GAZEBO', 780, 330, 170, CYAN, t, 41.4, { rot: -4, extc: '#5a1a8a' }); else slamIn('IN GAZEBO', 780, 330, 170, MAG, t, 43.4, { rot: 3 });
};
function realTable(t, fn, { roll = 0, d = 6.4, h = 3.6, a = .3, fov = 46, ty = .7 } = {}) { // a wooden table under one tired lamp
  const j = .035; camera([sin(a) * d + noise(t * 5) * j, h + noise(t * 5, 1) * j, -cos(a) * d], [0, ty, 0], fov, roll + noise(t * 4, 2) * .8); R(0, 0, W, H, grad(0, H, [0, '#1c0e0c'], [.6, '#4a2416'], [1, '#1a0c08']));
  for (let i = 0; i < 9; i++) { R(i * 230, 0, 6, H, 'rgba(0,0,0,.18)'); } G(300, 330, 1, -2, () => { R(-150, -110, 300, 220, '#5a3a22', 4, '#2a1408', 6); T('DAYS SINCE', 0, -50, 30, CREAM, 'center'); T('LAST CRASH', 0, -14, 30, CREAM, 'center'); T('0', 0, 86, 100, RED, 'center', BIG); });
  const r = 4.6, n = 44, top = [], bot = []; for (let i = 0; i < n; i++) { const q = i / n * TAU; top.push([cos(q) * r, 0, sin(q) * r]); bot.push([cos(q) * r, -.4, sin(q) * r]); } poly3(bot, '#2a1408'); poly3(top, '#8a5530', '#c98a52', 4); for (let i = -4; i <= 4; i++) { const x = i * 1.0, z = sqrt(max(0, r * r - x * x)); line3([x, .002, -z], [x, .002, z], 'rgba(40,16,4,.5)', 3); }
  for (let i = 1; i < 6; i++) poly3(top.map((p) => [p[0] * i / 6, .003, p[2] * i / 6]), 'rgba(255,170,80,.05)'); fn(); flush();
  c.globalCompositeOperation = 'lighter'; PL([[W / 2 - 60, -20], [W / 2 + 60, -20], [W / 2 + 900, H], [W / 2 - 900, H]], null, 0, grad(0, H, [0, 'rgba(255,170,80,.22)'], [1, 'rgba(255,140,60,.02)'])); c.globalCompositeOperation = 'source-over'; G(W / 2, 0, 1, sin(t * 3) * 3, () => { PL([[-46, 0], [46, 0], [120, 84], [-120, 84]], ORG, 5, '#15152f'); E_(0, 84, 116, 14, YEL); });
}
const bits = (t, n, sp = 1) => { for (let i = 0; i < n; i++) { const a = h1(i) * TAU + t * 6 * sp, k = (t * (1 + h1(i + 3)) + h1(i + 1)) % 1, p = [cos(a) * (1.2 + k * 3), .5 + sin(k * PI) * 2.2 * h1(i + 5) + .2, sin(a) * (1.2 + k * 3)]; push(dep(p), () => { const q = at3(p); if (!q) return; G(q[0], q[1], q[3] * .012, t * 500 * (i % 2 ? 1 : -1) + i * 40, () => { i % 3 === 0 ? P('M-20,0 C-8,-16 8,16 20,0', [RED, YEL, GREEN, CYAN][i % 4], 5) : i % 3 === 1 ? R(-14, -5, 28, 10, TAPE) : (Ci(0, 0, 6, '#aab'), R(-2, 0, 4, 16, '#aab')); }); }); } };
S.table = (t) => {
  const p = t - 44.25, sp = p < 1.2 ? 0 : (p - 1.2) * 17, land = oc(44.3, 44.6, t); realTable(t, () => { for (let i = 0; i < 3 && p > 1.2; i++) { const pt = []; for (let j = 0; j <= 12; j++) { const a = -t * 17 + i * 2.1 - j * .11, q = at3([cos(a) * (1.7 + i * .35), .08 + i * .3, sin(a) * (1.7 + i * .35)]); q && pt.push(q); } push(20, () => PL(pt, al(i % 2 ? ORG : CREAM, .7), 9)); }
    qrobot([0, 0, 0], 2.7 + sp, 1.15, { wh: t * 20, t, y: (1 - land) * 5, rz: p > 1.2 ? sin(t * 9) * .1 : 0, rx: p > 1.2 ? cos(t * 11) * .06 : 0, look: [p > 1.2 ? sin(t * 17) : .1, 0] }); if (p > 1.3) bits(t, 14); }, { a: .3 + p * .15, d: 6.6 - p * .3 });
  realHud(t); if (t > 45.95) slamIn('ON THE TABLE', W / 2, 850, 112, ORG, t, 45.95, { rot: -2, extc: '#5a1e0a' });
};
function works(t, t0, w, n = 1, dec = 0, kan) { // the hook
  const p = t - t0, a = t0 + p * .5; camera([sin(a) * 15, 2.6 + p, -cos(a) * 15], [0, 2.7, 0], 52); simWorld(t, { n, scale: 1.3, rob: { ...(kan || {}) } });
  R(0, 0, W, H, 'rgba(8,6,40,.28)'); slamIn(w.length > 1 ? 'IT WORKS' : w[0], W / 2, 500, 230, MAG, t, w[1] ?? t0, { rot: -4 }); slamIn('IN GAZEBO!', W / 2, 760, 250, CYAN, t, w[2], { rot: -4, extc: '#5a1a8a', ext: 20 }); if (w[3]) slamIn('BUT', 330, 270, 110, YEL, t, w[3], { rot: -10 });
}
S.works1 = (t) => works(t, 47, [0, 47.25, 47.6, 47]);
const badge = (x, y, s, col, t, t0, r = 0) => { if (t < t0) return; const k = lp(2, 1, oc(t0, t0 + .15, t)); G(x, y, k, r, () => { const w = TW(s, 62, BIG) + 90; R(-w / 2 + 8, -58, w, 100, INK, 50); R(-w / 2, -66, w, 100, col, 50, '#fff', 6); T(s, 0, 8, 62, INK, 'center', BIG); }, lin(t0, t0 + .05, t)); };
function showroom(t, words, o = {}) { // car-advert turntable
  const a = t > 100 ? (t - 113.6) * .75 : (t - 49.9) * .8; R(0, 0, W, H, grad(0, H, [0, '#160f4c'], [.55, '#5a2aa8'], [.56, '#1a1258'], [1, '#0a0828'])); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + t * .25; PL([[W / 2, 560], [W / 2 + cos(q - .1) * 1500, 560 + sin(q - .1) * 1500], [W / 2 + cos(q + .1) * 1500, 560 + sin(q + .1) * 1500]], null, 0, 'rgba(255,255,255,.05)'); }
  camera([0, 2, -7.6 + sin(t) * .3], [0, .75, 0], 44, sin(t * .7) * 2, W / 2, 610); for (const [r, y, col] of [[2.6, -.02, '#241a78'], [2.25, .06, '#3a2ab0']]) { const v = Array.from({ length: 36 }, (_, i) => [cos(i / 36 * TAU) * r, y - .05, sin(i / 36 * TAU) * r]); poly3(v, col, CYAN, 5); } for (let i = 0; i < 24; i++) { const q = at3([cos(i / 24 * TAU + a) * 2.42, 0, sin(i / 24 * TAU + a) * 2.42]); q && Ci(q[0], q[1], .05 * q[3], (i + floor(t * 4)) % 2 ? YEL : MAG); }
  qrobot([0, .02, 0], PI + a, 1.35, { clean: 1, t, lid: t * 2, ...o }); flush(); for (let i = 0; i < 9; i++) { const k = (t * .9 + h1(i)) % 1, x = W / 2 + (h1(i + 3) - .5) * 900, y = 380 + h1(i + 6) * 420, r = 34 * sin(k * PI); PL([[x, y - r], [x + r * .2, y - r * .2], [x + r, y], [x + r * .2, y + r * .2], [x, y + r], [x - r * .2, y + r * .2], [x - r, y], [x - r * .2, y - r * .2]], null, 0, al('#fff', .9)); } words.forEach((w) => badge(...w.slice(0, 4), t, w[4], w[5]));
}
S.beauty = (t) => { showroom(t, [[400, 260, 'FLAWLESS', CYAN, 48.55, -6], [1500, 260, 'BRILLIANT', MAG, 49.1, 5]]); if (t > 49.8) G(420, 760, ob(49.8, 50.1, t), 3, () => { R(-300, -120, 600, 240, al('#0a0a1c', .92), 20, GREEN, 4); T('jerk (m/s³)', -270, -70, 34, GREEN); Ln(-270, 20, lp(-270, 270, oc(50, 51.2, t)), 20, GREEN, 9); T('0.000', 270, -66, 40, '#fff', 'right'); T('friction: disabled', -270, 84, 30, '#8fa0ff'); }); if (t > 50.6) G(1500, 760, ob(50.6, 50.9, t), -3, () => { R(-300, -120, 600, 240, al('#0a0a1c', .92), 20, YEL, 4); T('★★★★★', 0, -30, 80, YEL, 'center'); T('“so smooth”', 0, 34, 40, '#fff', 'center'); T('- the simulator', 0, 86, 30, '#8fa0ff', 'center'); }); };
function plug(t, t0, boom) { // t0: scene start; boom: when it finally touches (0 = blackout at the end)
  const p = t - t0, danger = lin(t0, t0 + 3.6, t), jit = noise(t * 22) * 6 * danger; R(0, 0, W, H, grad(0, H, [0, '#200a0c'], [1, '#5a1c14'])); G(W / 2, H / 2, 1, t * 6, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; PL([[0, 0], [cos(a) * 1500, sin(a) * 1500], [cos(a + .18) * 1500, sin(a + .18) * 1500]], null, 0, 'rgba(255,120,60,.08)'); } });
  const hot = boom && t > boom, st = min(4, floor((p + .01) / .5) * .5 + ss(0, .2, p % .5) * .5) / 4, x = hot ? 1130 : lp(560, boom ? 1100 : 1085, boom ? lin(t0, boom, t) ** 2 : st);
  R(1290, 270, 460, 540, '#efe6d4', 40, '#8a7350', 8); for (const y of [420, 660]) { Ci(1520, y, 88, '#d8ccb4', '#8a7350', 6); for (const [dx, dy, r] of [[0, -34, 14], [-34, 24, 11], [34, 24, 11]]) Ci(1520 + dx, y + dy, r, INK); } Ci(1690, 330, 15, hot ? RED : GREEN);
  G(x + jit, 540, 1, noise(t * 14, 2) * 2 * danger, () => { P('M-150,0 C-360,20 -420,240 -640,190 S-900,320 -1100,300', INK, 48); P('M-150,0 C-360,20 -420,240 -640,190 S-900,320 -1100,300', '#e31b23', 30); R(-160, -90, 260, 180, '#26263e', 46, CYAN, 7); for (const y of [-46, 46]) R(98, y - 13, 100, 26, '#d8dbe8', 6, '#8d90a0', 4); G(-30, 0, 1, -8, () => R(-60, -100, 46, 200, TAPE, 3, '#8d90a0', 3)); T('ROBOT', 30, 12, 34, CYAN, 'center'); });
  if (danger > .25 && !hot) for (let i = 0; i < 5; i++) { const a = noise(t * 30, i) * 70, b = noise(t * 30, i + 9) * 70; PL([[x + 200, 540 + a], [x + 245, 540 + b], [1290, 540 + a * .4]], al(YEL, danger * (h1(i + floor(t * 20)) > .4 ? 1 : 0)), 6); }
}
S.plug = (t) => {
  plug(t, 51.75, 0); const w = [["PLEASE", 51.8], ["DON'T", 52.15], ['PLUG', 52.55], ['IT IN', 52.86]]; if (t < 53.45) w.forEach(([s, a], i) => slamIn(s, [330, 760, 1160, 1590][i], 210, 92, i === 1 ? RED : YEL, t, a, { rot: i % 2 ? 4 : -4 }));
  else { const k = ob(53.45, 53.75, t); G(720, 470, k, -5, () => { R(-460, -340, 920, 700, 'rgba(0,0,0,.4)', 10); R(-480, -360, 920, 700, '#fdf8ec', 6); clip(-440, -320, 840, 500, () => { c.save(); const sv = cam, W0 = Q; c.translate(-440, -320); c.scale(.4375, .463); const tt = 47.9; camera([sin(tt) * 17, 3, -cos(tt) * 17], [0, 1.8, 0], 46); simWorld(tt, { k: .59, scale: 1.5 }); c.restore(); }); T('EXHIBIT A', -430, 260, 62, INK, 'left', BIG); T('the only proof (screenshot)', -430, 312, 36, '#6a5a44'); if (t > 54.7) G(220, 130, lp(2.4, 1, oc(54.7, 54.85, t)), -14, () => { R(-190, -62, 380, 110, null, 14, RED, 10); T('PROOF', 0, 22, 84, RED, 'center', BIG); }); }); }
  if (t > 55.5) { const f = t - 55.5; if (f < .1) R(0, 0, W, H, '#fff'); else { R(0, 0, W, H, '#040408'); T('*bzzt*', W / 2, 560, 64, al(ORG, 1 - f * 1.8), 'center'); } }
};
