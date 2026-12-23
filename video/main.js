// Master: scene cuts and transitions, captions, bloom and grain. Every frame is a pure function of t.
(async () => {
  for (const f of ['60px Bungee', '800 40px Inter', '700 40px Inter', "40px 'Kannada Sangam MN'"]) await document.fonts.load(f, 'Aಕ');
  const cv = c.canvas, out = c, mk = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k.getContext('2d'); };
  const b1 = mk(480, 270), b2 = mk(480, 270), tmp = mk(W, H), gr = mk(256, 256), id = gr.createImageData(256, 256); for (let i = 0; i < id.data.length; i += 4) { const v = h1(i * .37) * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 13; } gr.putImageData(id, 0, 0);
  const BRIGHT = { mandya: .12, idcard: .3, phone: .35, comic: .3 };
  function draw(name, t) { c.save(); if (S[name]) S[name](t); else { R(0, 0, W, H, '#222'); T(name, 900, 540, 90, '#fff', 'center'); } c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setLineDash([]); }
  function caption(t) {
    const l = SCORE.LINES.find((l) => !l.big && t >= l.t0 - .08 && t < l.end); if (!l) return; const col = l.who === 'a' ? ORG : l.who === 'g' ? CYAN : YEL, kan = /[\u0C80-\u0CFF]/.test(l.w[0][0]), size = kan ? 76 : 58, font = kan ? KAN : 'Inter', wt = kan ? 'bold' : '800';
    const ws = l.w.map((w) => TW(w[0], size, font, wt)), sp = 17, tot = ws.reduce((a, b) => a + b + sp, -sp), y = 968, k = ob(l.t0 - .08, l.t0 + .14, t, 1.2) * 1; let x = W / 2 - tot / 2;
    G(W / 2, y, k, 0, () => { c.translate(-W / 2, -y); R(x - 40, y - 66, tot + 80, 94, 'rgba(7,7,24,.86)', 26); R(x - 40, y - 48, 9, 58, col, 4); l.w.forEach((w, i) => { const on = t >= w[1] - .03, nx = l.w[i + 1] ? l.w[i + 1][1] : l.end, act = on && t < nx, pop = act ? Math.exp(-(t - w[1]) * 9) * 10 : 0; T(w[0], x, y - pop, size, act ? col : on ? '#fff' : 'rgba(255,255,255,.38)', 'left', font, wt); x += ws[i] + sp; }); });
  }
  window.renderAt = (t, fmt = 'png', scale = 1) => {
    const cw = W * scale, ch = H * scale; if (cv.width !== cw) { cv.width = cw; cv.height = ch; } c = out; c.setTransform(scale, 0, 0, scale, 0, 0); c.globalAlpha = 1; c.filter = 'none'; R(0, 0, W, H, '#050510');
    const C = SCORE.CUTS; let i = C.length - 1; while (t < C[i][0]) i--; const [t0, name, tr] = C[i], p = t - t0;
    c.save();
    if (tr === 'punch' && p < .3) { const z = 1 + .14 * Math.exp(-p * 14); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); }
    if (tr === 'flash' && p < .4) { const z = 1 + .2 * Math.exp(-p * 12); c.translate(W / 2 + noise(t * 40) * 18 * Math.exp(-p * 9), H / 2 + noise(t * 40, 3) * 18 * Math.exp(-p * 9)); c.scale(z, z); c.translate(-W / 2, -H / 2); }
    const D = .3; if (tr === 'zig' && p < D) { // the magenta zigzag from the artwork sweeps across
      draw(C[i - 1][1], t); const x = lp(-160, W + 160, p / D), pts = []; for (let y = -20, k = 0; y <= H + 60; y += 60, k++) pts.push([x + (k % 2 ? 34 : -34), y]); c.save(); c.beginPath(); c.moveTo(-400, -20); pts.forEach((q) => c.lineTo(...q)); c.lineTo(-400, H + 60); c.closePath(); c.clip(); draw(name, t); c.restore(); PL(pts, MAG, 30); PL(pts, '#fff', 9);
    } else draw(name, t);
    c.restore(); vign(.42); caption(t);
    if (tr === 'flash' && p < .22) R(0, 0, W, H, `rgba(255,255,255,${(.75 * Math.exp(-p * 16)).toFixed(3)})`);
    // bloom: keep the brights, blur, add back
    c.setTransform(1, 0, 0, 1, 0, 0); b1.globalCompositeOperation = 'copy'; b1.drawImage(cv, 0, 0, 480, 270); b1.globalCompositeOperation = 'multiply'; b1.drawImage(b1.canvas, 0, 0); b2.globalCompositeOperation = 'copy'; b2.filter = 'blur(7px)'; b2.drawImage(b1.canvas, 0, 0); b2.filter = 'none';
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = (BRIGHT[name] ?? .55) + .12 * low(t); c.imageSmoothingQuality = 'high'; c.drawImage(b2.canvas, 0, 0, cw, ch); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // colour split on the hard hits
    const sp = tr !== 'none' && t > 15.5 ? Math.exp(-p * 9) * 12 * scale : 0; if (sp > .6) { tmp.canvas.width = cw; tmp.canvas.height = ch; tmp.drawImage(cv, 0, 0); tmp.globalCompositeOperation = 'multiply'; tmp.fillStyle = '#f00'; tmp.fillRect(0, 0, cw, ch); c.globalCompositeOperation = 'lighten'; c.drawImage(tmp.canvas, sp, 0); c.globalCompositeOperation = 'source-over'; }
    const gx = floor(h1(floor(t * 24)) * 200), gy = floor(h1(floor(t * 24) + 9) * 200); c.fillStyle = c.createPattern(gr.canvas, 'repeat'); c.save(); c.translate(-gx, -gy); c.fillRect(0, 0, cw + 256, ch + 256); c.restore();
    return fmt === 'none' ? '' : cv.toDataURL(fmt === 'jpeg' ? 'image/jpeg' : 'image/png', .95);
  };
  window.READY = true;
})().catch((e) => console.error('boot failed', e.stack));
