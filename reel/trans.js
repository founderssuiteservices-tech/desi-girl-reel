"use strict";
// ============================================================ transitions (Bairan set) + scene system
const BUF_A = mk(W, H), BUF_B = mk(W, H), BUF_C = mk(W, H), MASK = mk(W, H), TMP = mk(W, H);
function crossfade(c, A, B, p) { c.drawImage(A, 0, 0); c.save(); c.globalAlpha = eSine(p); c.drawImage(B, 0, 0); c.restore(); }
function flash(c, a, col = "255,248,232") { if (a <= 0) return; c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = `rgba(${col},${clamp(a)})`; c.fillRect(0, 0, W, H); c.restore(); }
const TRANS = window.TRANS = {};
TRANS.fade = crossfade;
TRANS.flash = (c, A, B, p) => { c.drawImage(p < .5 ? A : B, 0, 0); flash(c, 1 - Math.abs(p - .5) * 2); };
// whip pan with motion smear; axis "x" (dir 1 = new shot comes from the right) or "y" (dir 1 = from below)
TRANS.whip = (c, A, B, p, tin) => {
  const e = eIO(p), dir = tin.dir || 1, ax = tin.axis || "y", L = ax === "x" ? W : H, d = e * L * dir, sm = Math.sin(Math.PI * p) * 150;
  c.save(); c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
  for (let k = 4; k >= 0; k--) { c.globalAlpha = k ? .2 : 1; const o = k * sm / 4 * dir; if (ax === "x") { c.drawImage(A, -d + o, 0); c.drawImage(B, L * dir - d + o, 0); } else { c.drawImage(A, 0, -d + o); c.drawImage(B, 0, L * dir - d + o); } }
  c.restore();
};
// Bairan's vertical strip glitch: strips of the new shot drop in with staggered offsets
TRANS.strips = (c, A, B, p, tin) => {
  const n = tin.n || 6, sw = W / n;
  c.drawImage(A, 0, 0);
  for (let i = 0; i < n; i++) {
    const d = clamp(p * 1.7 - hash(i * 7 + (tin.seed || 3)) * .7); if (d <= 0) continue;
    const e = eOut(d), off = (1 - e) * H * (i % 2 ? 1 : -1) * .85;
    c.save(); c.beginPath(); c.rect(Math.floor(i * sw), 0, Math.ceil(sw) + 1, H); c.clip(); c.drawImage(B, 0, off); c.restore();
  }
};
// zoom through: A blows up towards (cx, cy) and dissolves, B settles from a slight zoom
TRANS.zoom = (c, A, B, p, tin) => {
  const e = eIO(p), cx = tin.cx ?? W / 2, cy = tin.cy ?? H / 2;
  c.save(); c.translate(cx, cy); const za = 1 + e * (tin.za || 1.8); c.scale(za, za); c.translate(-cx, -cy); c.drawImage(A, 0, 0); c.restore();
  c.save(); c.globalAlpha = eSine(clamp(p * 1.35 - .2)); c.translate(W / 2, H / 2); const zb = 1 + (1 - e) * .14; c.scale(zb, zb); c.translate(-W / 2, -H / 2); c.drawImage(B, 0, 0); c.restore();
};
// Bairan's cut: hard cut to the new shot, then 2-3 frames where a torn band / the whole frame flips to its negative
function tornBand(c, seed, q) {                    // q 0..1 = how much of the frame the band has swallowed
  const r = rng(seed), flip = r() < .5, slope = (r() - .5) * 520, n = 22;
  const edge = lerp(-260, H + 260, q);
  c.beginPath(); c.moveTo(0, flip ? H : 0);
  for (let i = 0; i <= n; i++) { const x = i / n * W; let y = edge + (i / n - .5) * slope + (r() - .5) * 70; y = flip ? H - y : y; c.lineTo(x, y); }
  c.lineTo(W, flip ? H : 0); c.closePath();
}
TRANS.neg = (c, A, B, p, tin) => {
  c.drawImage(B, 0, 0);
  const q = p < .22 ? 0 : p < .5 ? .55 : p < .78 ? 1.2 : 0;      // normal -> torn band -> full negative -> normal
  if (q <= 0) return;
  c.save(); tornBand(c, tin.seed || 5, q); c.clip(); c.filter = "invert(1) saturate(.7) brightness(1.06)"; c.drawImage(B, 0, 0); c.restore();
};
// brush wipe: broad wet strokes sweep across; they arrive as paint (tint) and clear to the new picture
function brushMask(g, p, seed, n = 6) {
  g.clearRect(0, 0, W, H); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#fff";
  for (let i = 0; i < n; i++) {
    const r = rng(seed + i * 13), q = clamp((p * 1.3 - i * .11) / .6); if (q <= 0) continue;
    const y0 = (i + .5) / n * H + (r() - .5) * 110, dir = i % 2 ? 1 : -1, x0 = dir > 0 ? -260 : W + 260, x1 = dir > 0 ? W + 260 : -260, tilt = (r() - .5) * 240, wv = 40 + r() * 60;
    const lw = H / n * 1.75 + r() * 70, steps = 16, upto = eOut(q) * steps;
    for (let pass = 0; pass < 3; pass++) {
      g.globalAlpha = pass === 0 ? 1 : .55; g.lineWidth = lw * (pass === 0 ? .82 : pass === 1 ? 1 : 1.12);
      g.beginPath();
      for (let k = 0; k <= upto; k++) { const u = k / steps, x = lerp(x0, x1, u), y = y0 + Math.sin(u * 3.3 + i * 1.7 + pass) * wv + (u - .5) * tilt + pass * 9; k ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}
function brushReveal(c, B, p, o = {}) {              // draws B over the current content through the brush strokes
  if (p <= 0) return; if (p >= 1) { c.drawImage(B, 0, 0); return; }
  const seed = o.seed || 7, mg = MASK.getContext("2d"), tg = TMP.getContext("2d");
  brushMask(mg, clamp(p + .13), seed);                                              // leading wet paint
  tg.globalCompositeOperation = "source-over"; tg.clearRect(0, 0, W, H); tg.fillStyle = o.col || "#5B93C9"; tg.fillRect(0, 0, W, H);
  tg.save(); tg.globalAlpha = .35; tg.globalCompositeOperation = "overlay"; for (let y = 0; y < H; y += 512) for (let x = 0; x < W; x += 512) tg.drawImage(paperTex, x, y); tg.restore();
  tg.globalCompositeOperation = "destination-in"; tg.drawImage(MASK, 0, 0); tg.globalCompositeOperation = "source-over";
  c.save(); c.globalAlpha = .92; c.drawImage(TMP, 0, 0); c.restore();
  brushMask(mg, p, seed);                                                           // the new picture inside the settled strokes
  tg.clearRect(0, 0, W, H); tg.drawImage(B, 0, 0); tg.globalCompositeOperation = "destination-in"; tg.drawImage(MASK, 0, 0); tg.globalCompositeOperation = "source-over";
  c.drawImage(TMP, 0, 0);
  if (p > .86) { c.save(); c.globalAlpha = P(p, .86, 1); c.drawImage(B, 0, 0); c.restore(); }
}
TRANS.brush = (c, A, B, p, tin) => { c.drawImage(A, 0, 0); brushReveal(c, B, p, tin); };

// ============================================================ scenes
const SC = [];   // {name, t0, t1, draw(c, s), tin: {kind, d, pre, ...}}
function scene(name, t0, t1, draw, tin) { SC.push({ name, t0, t1, draw, tin }); }
function drawScene(c, sc, s) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); sc.draw(c, s); c.restore(); }
function render(s) {
  const c = CTX; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.filter = "none"; c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
  let done = false;
  for (let j = 1; j < SC.length && !done; j++) {
    const B = SC[j], tin = B.tin; if (!tin) continue;
    const a = B.t0 - (tin.pre || 0), b = a + tin.d;
    if (s >= a && s < b) {
      const A = SC[j - 1], p = (s - a) / tin.d, gA = BUF_A.getContext("2d"), gB = BUF_B.getContext("2d");
      drawScene(gA, A, s); drawScene(gB, B, s);
      (TRANS[tin.kind] || crossfade)(c, BUF_A, BUF_B, p, tin);
      done = true;
    }
  }
  if (!done) { const sc = SC.find(x => s >= x.t0 && s < x.t1) || (s < SC[0].t0 ? SC[0] : SC[SC.length - 1]); c.save(); sc.draw(c, s); c.restore(); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.filter = "none";
  if (window.SHOW_LYRICS !== false) lyrics(c, s);
  finish(c, s);
  if (window.AFTER) window.AFTER(c, s);
}
window.render = render;
