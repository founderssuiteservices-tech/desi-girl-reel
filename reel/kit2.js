"use strict";
// ============================================================ kit2.js - edit styles for the FULL song, taken from the three references
//  Sajani (Kratex / Manwa): type tunnel round an eye strip, sun disc + expanding rings, saree-border ribbon carrying a word, jhumka kaleidoscope / spiral,
//    vinyl record, eye in a sphere with orbits, zigzag split, copies of one figure in two tones, marquee band behind the head, type blocks
//  Bairi Piya (Shreya Ghoshal visualizer): eye strip that stays while the world changes, night + stars + lotus corners, smoke that fills the frame,
//    wave of black hair, keyhole, sun -> eye in a circle, hands over a lotus pond, starburst end card
//  Bairan (Banjaare): torn-paper mosaic behind a small figure, silhouettes filled with a texture, still figure on an old film gate, sheets flying up
// Everything is drawn by hand-cut rules: no perfect vector circles in the open frame (rough paths), paper texture on flat fills.

// ------------------------------------------------------------ small tools
const steps = (a, b, d) => { const o = []; for (let t = a; t < b - 1e-6; t += d) o.push(+t.toFixed(4)); return o; };
const lastHit = (s, ts) => { let k = -1; for (let i = 0; i < ts.length; i++) if (s >= ts[i]) k = i; return k; };       // index of the newest time that has passed
const hitD = (s, ts) => { const k = lastHit(s, ts); return k < 0 ? 9 : s - ts[k]; };                                 // seconds since it
const kick = (s, ts, amt = .06, dec = .08) => 1 + amt * Math.exp(-hitD(s, ts) / dec);                               // scale punch on every time
function rough(c, cx, cy, rx, ry, seed = 1, jit = .012, n = 72) {          // hand-cut ellipse
  c.beginPath();
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = 1 + (hash(seed * 131 + (i % n)) - .5) * 2 * jit + Math.sin(a * 3 + seed) * jit * .8;
    const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.closePath();
}
function texOn(c, x, y, w, h, a = .45) { c.save(); c.globalAlpha *= a; c.globalCompositeOperation = "overlay"; for (let yy = y; yy < y + h; yy += 512) for (let xx = x; xx < x + w; xx += 512) c.drawImage(paperTex, xx, yy); c.restore(); }
// paper disc: sun / bindi / moon
function disc(c, cx, cy, r, o = {}) {
  if (r <= 0) return;
  c.save(); if (o.al !== undefined) c.globalAlpha *= o.al;
  if (o.sh !== false) { c.shadowColor = "rgba(20,6,4,.5)"; c.shadowBlur = o.blur ?? 40; c.shadowOffsetY = 14; }
  const g = c.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r * 1.05); g.addColorStop(0, o.c0 || "#F3C57C"); g.addColorStop(.7, o.c1 || "#D98E3B"); g.addColorStop(1, o.c2 || "#A85E1F");
  c.fillStyle = g; rough(c, cx, cy, r, r, o.seed || 3, o.jit ?? .008); c.fill(); c.shadowColor = "transparent";
  c.clip(); texOn(c, cx - r, cy - r, 2 * r, 2 * r, .5);
  c.restore();
}
const SUN = { c0: "#F6CE86", c1: "#E09A45", c2: "#A9601F" }, BINDI = { c0: "#D2434A", c1: "#A91C26", c2: "#5E0A12" }, MOON = { c0: "#F4E6C6", c1: "#D8BE8E", c2: "#8E7448" };
// rings born on each time in `ts`, growing and fading
function rings(c, s, cx, cy, ts, o = {}) {
  if (!window.DRAWN_RINGS) return;      // user, 27 Nov (player review): "don't add the circles you created" - no drawn ring lines anywhere
  const life = o.life || 1.1, r0 = o.r0 || 100, r1 = o.r1 || 900;
  c.save(); c.lineJoin = "round";
  for (let i = 0; i < ts.length; i++) { const q = (s - ts[i]) / life; if (q <= 0 || q >= 1) continue;
    c.globalAlpha = (1 - q) * (o.al ?? .9); c.strokeStyle = o.col || CREAM; c.lineWidth = (o.lw || 9) * (1 - q * .6); const r = lerp(r0, r1, eOut(q)); rough(c, cx, cy, r, r * (o.ry || 1), 7 + i, .006); c.stroke(); }
  c.restore();
}
function lotusCorners(c, s, h = 400, k = 1) { [[70, 70], [1850, 70], [70, 1010], [1850, 1010]].forEach(([x, y], i) => spr(c, I("lotus"), x, y, h * k, { ax: .5, ay: .5, rot: s * .25 + i * 1.3, blur: 24 })); }
function nightStars(c, s, n = 46, hole) {          // twinkling 4-point stars; hole = [cx, cy, halfW, halfH] kept free
  for (let i = 0; i < n; i++) { const x = hash(i * 7 + 1) * W, y = hash(i * 13 + 5) * H; if (hole && Math.abs(x - hole[0]) < hole[2] && Math.abs(y - hole[1]) < hole[3]) continue;
    star(c, x, y, 5 + hash(i * 3) * 13, 4, { al: .35 + .6 * Math.abs(Math.sin(s * 5 + i)), rot: i }); }
}
function dust(c, s, o = {}) {                       // drifting gold dust (Bairi's interlude)
  const n = o.n || 70, r = rng(o.seed || 9);
  for (let i = 0; i < n; i++) { const x0 = r() * W, y0 = r() * H, sp = 14 + r() * 40, ph = r() * 9, sz = 3 + r() * 9;
    const x = (x0 + s * sp * (o.dx ?? 1)) % (W + 80) - 40, y = y0 + Math.sin(s * .7 + ph) * 26, a = (.25 + .75 * Math.abs(Math.sin(s * 2.2 + ph))) * (o.al ?? 1);
    glint(c, x, y, sz * (o.size || 1), a); }
}

// ------------------------------------------------------------ type
function block(c, s, rows, x, y, o = {}) {          // Sajani's type blocks: rows [[word, time, width, colour], ...] stacked from y down, each slams in on its time
  let yy = y; const al = o.align || "left";
  for (const [str, t, w, col] of rows) { const k = "b_" + str + w; if (!_gs[k]) { c.save(); c.font = '1000px "Gothic"'; _gs[k] = 1000 * w / c.measureText(str).width; c.restore(); }
    const size = _gs[k], hh = size * .80; yy += hh;
    if (s >= t) { const d = s - t, p = eOut(P(s, t, t + .1)); c.save(); c.globalAlpha *= clamp(p * 1.5); c.font = `${size}px "Gothic"`; c.textBaseline = "alphabetic"; c.textAlign = "left";
      c.shadowColor = "rgba(30,6,4,.45)"; c.shadowBlur = 22; c.shadowOffsetX = -8; c.shadowOffsetY = 10; c.fillStyle = col || CREAM;
      const xx = (al === "right" ? x - w : al === "center" ? x - w / 2 : x) + (1 - p) * (o.from ?? -90) + (hash(Math.floor(s * 8) + str.length) - .5) * 3;
      c.translate(xx, yy); const sc = 1 + .08 * Math.exp(-d / .07); c.scale(sc, sc); c.fillText(str, 0, 0); c.restore(); }
    yy += o.gap ?? 14; }
}
function marquee(c, s, str, y, h, o = {}) {         // a band of repeating words running sideways (Sajani: behind her head)
  c.save(); c.beginPath(); c.rect(-10, y, W + 20, h); c.clip(); c.fillStyle = o.bg || "#6E121C"; c.fillRect(-10, y, W + 20, h); texOn(c, 0, y, W, h, .4);
  c.font = `${h * (o.k || .8)}px ${o.font || '"VesperH"'}`; c.textBaseline = "alphabetic"; c.fillStyle = o.col || CREAM;
  const tw = c.measureText(str).width, off = ((s * (o.sp || 260)) % tw + tw) % tw; for (let x = -off; x < W + 10; x += tw) c.fillText(str, x, y + h * (o.base || .80));
  c.restore();
}
// four walls of running type that lead into a window (ix, iy, iw, ih) - Sajani's tunnel
const WALL = mk(1024, 512);
function wallText(word, s, o = {}) {
  const g = WALL.getContext("2d"); g.fillStyle = o.bg || "#7A131E"; g.fillRect(0, 0, 1024, 512); g.font = '152px "Gothic"'; g.textBaseline = "alphabetic"; g.fillStyle = o.col || CREAM;
  const str = word + "  ", tw = g.measureText(str).width;
  for (let r = 0; r < 4; r++) { const off = ((s * (o.sp || 150) * (r % 2 ? -1 : 1) + r * 173) % tw + tw) % tw; for (let x = -off; x < 1024; x += tw) g.fillText(str, x, 120 + r * 128); }
}
function tunnel(c, s, word, ix, iy, iw, ih, o = {}) {
  const Z = o.Z || 5, N = 80, rep = o.rep || 1.5, flow = s * (o.flow ?? .35), vOf = t => (1 / (1 - t * (1 - 1 / Z)) - 1) / (Z - 1), fr = x => x - Math.floor(x);
  wallText(word, s, o); c.save(); c.imageSmoothingQuality = "high";
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, tm = (t0 + t1) / 2, v0 = vOf(t0), dv = Math.max(.0012, vOf(t1) - v0), f = fr(v0 * rep - flow), sh = Math.min(dv * rep, 1 - f) * 512, sw = Math.min(dv * rep, 1 - f) * 1024;
    const xl = lerp(0, ix, tm), xr = lerp(W, ix + iw, tm), yt = lerp(0, iy, tm), yb = lerp(H, iy + ih, tm);
    c.drawImage(WALL, 0, f * 512, 1024, sh, xl, lerp(0, iy, t0), xr - xl, iy / N + .8);                                        // top wall
    c.drawImage(WALL, 0, (1 - f) * 512 - sh, 1024, sh, xl, lerp(H, iy + ih, t1), xr - xl, (H - iy - ih) / N + .8);            // floor (sampled reversed: the type stays upright)
    c.drawImage(WALL, f * 1024, 0, sw, 512, lerp(0, ix, t0), yt, ix / N + .8, yb - yt);                                         // left wall
    c.drawImage(WALL, (1 - f) * 1024 - sw, 0, sw, 512, lerp(W, ix + iw, t1), yt, (W - ix - iw) / N + .8, yb - yt);            // right wall
  }
  const cx = ix + iw / 2, cy = iy + ih / 2, g = c.createRadialGradient(cx, cy, ih * .4, cx, cy, W * .62); g.addColorStop(0, "rgba(16,2,6,.78)"); g.addColorStop(.45, "rgba(16,2,6,.3)"); g.addColorStop(1, "rgba(16,2,6,0)");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = "rgba(20,4,6,.5)"; c.lineWidth = 3; c.beginPath(); for (const [a, b] of [[0, 0], [W, 0], [0, H], [W, H]]) { c.moveTo(a, b); c.lineTo(a ? ix + iw : ix, b ? iy + ih : iy); } c.stroke();
  c.restore();
}

// ------------------------------------------------------------ her eyes: a window of the eyes clip (clip px 505,391 840x258) in its own colour, red (Bairi) or gold
const STRIP2 = mk(1680, 516);      // drawn at 2x: the strip is shown up to 1320 px wide
function eyeWin(c, s, u, cx, cy, w, o = {}) {
  const g = STRIP2.getContext("2d"), SW = 840, SH = 258, X0 = 505, Y0 = 391, h = w * SH / SW, tone = o.tone || "nat";
  g.save(); g.setTransform(2, 0, 0, 2, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, SW, SH); g.imageSmoothingQuality = "high";
  g.filter = tone === "nat" ? "saturate(1.05) contrast(1.04)" : "grayscale(1) contrast(1.4) brightness(1.1)";
  const F = u && FT[u.name], whole = u && u.name === "eyes", i = F ? footIdx(u, clamp(s, u.a, u.b - 1e-3)) : -1, im = F ? footNear(F, i) : null;      // "eyes" = the strip window baked clean at 2x (work/eyes_bake.py); "face" = the whole clip
  if (im) { if (whole) g.drawImage(im, 0, 0, SW, SH); else { const k = im.width / F.m.w; g.drawImage(im, X0 * k, Y0 * k, SW * k, SH * k, 0, 0, SW, SH); } }
  else if (has("her_face")) { const im2 = I("her_face"), k = im2._k || 1, m = (typeof META !== "undefined" && META.her_face) || { off: [0, 0] }, r = 2.2;
    g.fillStyle = "#C99A78"; g.fillRect(0, 0, SW, SH); g.drawImage(im2, ((X0 + 784.8) / r - m.off[0]) * k, ((Y0 + 323) / r - m.off[1]) * k, SW / r * k, SH / r * k, 0, 0, SW, SH); }
  g.filter = "none";
  if (tone !== "nat") { const T2 = tone === "gold" ? ["#E9B45A", "#3A2206"] : ["#DC2A2E", "#3B070B"]; g.globalCompositeOperation = "multiply"; g.fillStyle = T2[0]; g.fillRect(0, 0, SW, SH); g.globalCompositeOperation = "lighten"; g.fillStyle = T2[1]; g.fillRect(0, 0, SW, SH);
    g.globalCompositeOperation = "overlay"; g.globalAlpha = .5; for (let x = 0; x < SW; x += 512) g.drawImage(paperTex, x, 0); }
  g.restore();
  c.save(); c.translate(cx, cy); c.rotate(o.rot || 0); c.scale(o.sc || 1, o.sc || 1); if (o.al !== undefined) c.globalAlpha *= o.al;
  if (o.sh !== false) { c.shadowColor = "rgba(20,4,4,.55)"; c.shadowBlur = 34; c.shadowOffsetX = -8; c.shadowOffsetY = 16; }
  c.imageSmoothingQuality = "high"; const cw = o.crop || 1; c.drawImage(STRIP2, SW * (1 - cw), 0, SW * cw * 2, SH * 2, -w * cw / 2, -h / 2, w * cw, h);
  c.shadowColor = "transparent"; if (o.rim !== false) { c.strokeStyle = o.rimCol || "rgba(250,236,206,.9)"; c.lineWidth = o.rim || 5; c.strokeRect(-w * cw / 2, -h / 2, w * cw, h); }
  c.restore(); return h;
}

// ------------------------------------------------------------ cloth
// a waving band of Banarasi border (a strip of the brocade plate), drawn in vertical slices; `word` rides on it letter by letter
function ribbonY(o, x, s) { return o.y + (o.slope || 0) * (x - W / 2) + Math.sin(x / o.wl * TAU + s * (o.sp || 1.5) + (o.ph || 0)) * o.amp; }
function ribbon(c, s, img, o) {
  const st = 10, v0 = o.v0 ?? .69, v1 = o.v1 ?? .99, sy = img.height * v0, sh = img.height * (v1 - v0), kx = sh / o.th, iw = img.width, x0 = o.x0 ?? -st, x1 = o.x1 ?? W + st;
  c.save(); c.lineJoin = "round"; c.strokeStyle = "rgba(10,4,2,.42)"; c.lineWidth = o.th; c.beginPath(); for (let x = x0; x <= x1; x += 30) { const y = ribbonY(o, x, s) + 18; if (x === x0) c.moveTo(x - 8, y); else c.lineTo(x - 8, y); } c.stroke();
  c.imageSmoothingQuality = "high";
  for (let x = x0; x < x1; x += st) { const y = ribbonY(o, x, s), sx = (((x + s * (o.scroll || 0)) * kx) % iw + iw) % iw, sw = Math.min(st * kx, iw - sx);
    c.drawImage(img, sx, sy, sw, sh, x, y - o.th / 2, st + 1, o.th); }
  c.restore();
}
function ribbonWord(c, s, str, o, xc, size, t0, col) {      // letters along the ribbon o; each letter lands .04 s after the one before, from t0
  c.save(); c.font = `${size}px "Gothic"`; c.textBaseline = "middle"; c.textAlign = "center"; c.fillStyle = col || CREAM; c.shadowColor = "rgba(20,4,2,.6)"; c.shadowBlur = 16; c.shadowOffsetY = 8;
  const ws = [...str].map(ch => c.measureText(ch).width + size * .05), tot = ws.reduce((a, b) => a + b, 0); let x = xc - tot / 2;
  [...str].forEach((ch, i) => { const xm = x + ws[i] / 2, y = ribbonY(o, xm, s), dy = ribbonY(o, xm + 6, s) - ribbonY(o, xm - 6, s), p = t0 === undefined ? 1 : eBack(P(s, t0 + i * .04, t0 + i * .04 + .14), 1.8);
    if (p > 0) { c.save(); c.translate(xm, y + size * .04); c.rotate(Math.atan2(dy, 12)); c.scale(p, p); c.fillText(ch, 0, 0); c.restore(); } x += ws[i]; });
  c.restore();
}
function ribTex() { return has("brocade") ? I("brocade") : I("sar1"); }

// ------------------------------------------------------------ figures
// the outline of a cut-out filled with a texture or a flat colour (Bairan's silhouettes)
const SIL = mk(1300, 1700);
function silFill(c, name, x, base, h, tex, o = {}) {
  const im = I(name), w = h * im.width / im.height, g = SIL.getContext("2d"), cw = Math.min(1300, Math.ceil(w)), ch = Math.min(1700, Math.ceil(h));
  g.save(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, 1300, 1700); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, cw, ch);
  g.globalCompositeOperation = "source-in"; if (typeof tex === "string") { g.fillStyle = tex; g.fillRect(0, 0, cw, ch); } else { g.filter = o.filter || "none"; drawCover(g, tex, 0, 0, cw, ch, o.fx ?? .5, o.fy ?? .5, o.z || 1); g.filter = "none"; }
  g.restore();
  c.save(); c.translate(x, base); if (o.rot) c.rotate(o.rot); if (o.sc) c.scale(o.sc, o.sc); if (o.flip) c.scale(-1, 1); if (o.al !== undefined) c.globalAlpha *= o.al;
  if (o.sh !== false) { c.shadowColor = o.shc || "rgba(10,6,4,.5)"; c.shadowBlur = o.blur ?? 30; c.shadowOffsetX = -12; c.shadowOffsetY = 18; }
  c.imageSmoothingQuality = "high"; c.drawImage(SIL, 0, 0, cw, ch, -w / 2, -h, w, h); c.restore();
}
// n copies of a sprite set on a wheel / wound into a spiral (Sajani's jhumka kaleidoscope)
function wheel(c, name, cx, cy, n, R, h, rot, o = {}) { if (!has(name)) return; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; spr(c, I(name), cx + Math.cos(a) * R, cy + Math.sin(a) * R, h, { ax: .5, ay: o.ay ?? .1, rot: a + Math.PI / 2 + (o.tw || 0), blur: 18, sx: -5, sy: 8, al: o.al }); } }
function spiral(c, name, cx, cy, n, rot, o = {}) { if (!has(name)) return; for (let i = n - 1; i >= 0; i--) { const u = i / n, a = rot + i * (o.da || .62), R = (o.r0 || 60) + (o.r1 || 760) * Math.pow(u, 1.15); spr(c, I(name), cx + Math.cos(a) * R, cy + Math.sin(a) * R, (o.h0 || 60) + (o.h1 || 250) * u, { ax: .5, ay: .5, rot: a + Math.PI / 2, blur: 14, sx: -4, sy: 6 }); } }
// a record with a picture on its label
function vinyl(c, s, cx, cy, R, label, o = {}) {
  const sp = o.sp || 2.2;
  c.save(); c.translate(cx, cy); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 60; c.shadowOffsetY = 24; c.fillStyle = "#0D0A09"; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.shadowColor = "transparent";
  c.save(); c.rotate(s * sp); c.lineWidth = 1.6; for (let i = 0; i < 30; i++) { const r = R * (.43 + .55 * i / 30), a = hash(i * 3 + 1) * TAU; c.strokeStyle = `rgba(255,232,196,${(.05 + .07 * hash(i * 5)).toFixed(3)})`; c.beginPath(); c.arc(0, 0, r, a, a + 4.4); c.stroke(); } c.restore();
  for (const a of [-.75, Math.PI - .75]) { const g = c.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R); g.addColorStop(.4, "rgba(255,236,200,0)"); g.addColorStop(.75, "rgba(255,236,200,.13)"); g.addColorStop(1, "rgba(255,236,200,.03)");
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * .985, a - .17, a + .17); c.closePath(); c.fill(); }
  c.save(); c.rotate(s * sp); c.beginPath(); c.arc(0, 0, R * .40, 0, TAU); c.clip(); label(c, R * .40); c.restore();
  c.strokeStyle = "rgba(240,210,150,.85)"; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, R * .40, 0, TAU); c.stroke(); c.fillStyle = "#0D0A09"; c.beginPath(); c.arc(0, 0, R * .028, 0, TAU); c.fill();
  c.restore();
}
// a picture inside a rough circle with a round shadow on it: an eye in a planet / a face in a locket
function sphere(c, cx, cy, R, draw, o = {}) {
  c.save(); c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = 50; c.shadowOffsetY = 18; c.fillStyle = "#1a0d08"; rough(c, cx, cy, R, R, o.seed || 4, .006); c.fill(); c.shadowColor = "transparent"; c.clip();
  draw(c, cx - R, cy - R, 2 * R, 2 * R);
  const g = c.createRadialGradient(cx - R * .35, cy - R * .4, R * .2, cx, cy, R * 1.02); g.addColorStop(0, "rgba(255,240,210,.10)"); g.addColorStop(.6, "rgba(40,14,6,.0)"); g.addColorStop(1, "rgba(14,4,2,.72)"); c.fillStyle = g; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  c.restore();
  if (o.rim !== false) { c.save(); c.strokeStyle = o.rimCol || "rgba(240,206,140,.9)"; c.lineWidth = o.rim || 7; rough(c, cx, cy, R, R, o.seed || 4, .006); c.stroke(); c.restore(); }
}
function orbit(c, s, cx, cy, rx, ry, rot, half, o = {}) {       // half -1: the far half (draw before the sphere), +1: the near half (after it). The orbit line stays (user, 27 Nov: "why did you remove the orbit circle from here, you can keep here").
  c.save(); c.translate(cx, cy); c.rotate(rot); c.strokeStyle = o.col || "#D2434A"; c.lineWidth = o.lw || 6; c.lineCap = "round"; c.beginPath();
  for (let i = 0; i <= 40; i++) { const a = (half > 0 ? 0 : Math.PI) + i / 40 * Math.PI, k = 1 + (hash(i + (o.seed || 2) * 50) - .5) * .012; const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.stroke();
  const a = ((s * (o.sp || 1) + (o.ph || 0)) % TAU + TAU) % TAU; if ((a < Math.PI) === (half > 0)) disc(c, Math.cos(a) * rx, Math.sin(a) * ry, (o.r || 34) * (1 + .25 * Math.sin(a)), Object.assign({ blur: 14 }, BINDI));
  c.restore();
}
// left / right halves of the frame with a zigzag seam at x (Sajani's two faces)
function zigHalf(c, side, x, amp, n, draw) {
  c.save(); c.beginPath(); c.moveTo(side < 0 ? -20 : W + 20, -20); for (let i = 0; i <= n; i++) c.lineTo(x + (i % 2 ? amp : -amp), -20 + (H + 40) * i / n); c.lineTo(side < 0 ? -20 : W + 20, H + 20); c.closePath(); c.clip(); draw(); c.restore();
}
function zigSeam(c, x, amp, n, col = CREAM, lw = 7) { c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = "miter"; c.beginPath(); for (let i = 0; i <= n; i++) { const yy = -20 + (H + 40) * i / n, xx = x + (i % 2 ? amp : -amp); if (i) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.stroke(); c.restore(); }
// torn-paper wall: pieces [[plate, cx, cy, w, h, rot, t, fx, fy, zoom], ...] pop in on their times (Bairan's wall of eyes)
function mosaic(c, s, list, o = {}) {
  list.forEach(([nm, cx, cy, w, h, rot, t, fx, fy, z], i) => { const p = t === undefined ? 1 : eBack(P(s, t, t + .14), 1.5); if (p <= 0 || !has(nm)) return;
    photoPrint(c, cx, cy, w, h, rot + Math.sin(s * .8 + i) * .004, cov(nm, fx ?? .5, fy ?? .5, z || 1), { rim: o.rim ?? 9, seed: 40 + i, sc: p, al: o.al, foot: 0 }); });
}

// ------------------------------------------------------------ air
function smoke(c, s, o = {}) {                      // soft wisps rising along sine paths; al near 1 with many puffs fills the frame (Bairi's smoke wipe)
  const n = o.n || 46, x0 = o.x ?? 960, y0 = o.y ?? 900, a = o.al ?? .5, r0 = rng(o.seed || 5), col = o.col || "236,214,186";
  c.save(); c.globalCompositeOperation = o.mode || "screen";
  for (let i = 0; i < n; i++) { const ph = r0(), sp = .12 + r0() * .1, jx = (r0() - .5) * 120, u = (s * sp + ph) % 1, sway = Math.sin(u * 5 + i + s * .6) * (90 + 260 * u) * (o.spread || 1);
    const x = x0 + sway + jx * (o.spread || 1), y = y0 - u * (o.rise || 980), r = (60 + 260 * u) * (o.size || 1), al = a * Math.sin(Math.PI * Math.min(1, u * 1.15)) * .22; if (al <= .003) continue;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${al.toFixed(3)})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  c.restore();
}
// a wave of black hair rolls in from the right; `draw` paints what the wave brings with it (Bairi Piya 2:16)
function hairWipe(c, s, p, draw, o = {}) {
  if (p <= 0) return; const X = lerp(W + 420, -760, eIO(p)), edge = y => X + Math.sin(y / 260 + s * 2.2) * 110 + Math.sin(y / 97 + 1 + s * 3.1) * 34 + (y - 540) * .18;
  const path = dx => { c.beginPath(); c.moveTo(W + 40, -20); for (let y = -20; y <= H + 20; y += 20) c.lineTo(edge(y) + dx, y); c.lineTo(W + 40, H + 20); c.closePath(); };
  c.save(); path(0); c.fillStyle = o.col || "#0B0706"; c.fill();
  if (draw) { c.save(); path(300); c.clip(); draw(); c.restore(); }
  c.lineCap = "round"; for (let k = 0; k < 16; k++) { const dx = 14 + k * 19 + hash(k * 7) * 12; c.strokeStyle = k % 3 ? `rgba(8,5,4,${(.95 - k * .03).toFixed(2)})` : `rgba(92,58,34,${(.5 - k * .02).toFixed(2)})`; c.lineWidth = 2 + hash(k) * 5;
    c.beginPath(); for (let y = -20; y <= H + 20; y += 24) { const x = edge(y + k * 13) + dx + (draw ? 0 : 0); if (y === -20) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); }
  for (let k = 0; k < 7; k++) { c.strokeStyle = "rgba(8,5,4,.9)"; c.lineWidth = 2 + hash(k * 9) * 4; c.beginPath(); for (let y = -20; y <= H + 20; y += 24) { const x = edge(y - k * 21) - 10 - k * 15 - Math.abs(Math.sin(y / 140 + k)) * 46; if (y === -20) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); }
  c.restore();
}
// paper sheets flying up from (x, y): each shows a detail of her (the poet's pages)
function sheetsUp(c, s, t0, x, y, names, o = {}) {
  names.forEach((nm, i) => { const t = t0 + i * (o.step || .19), d = s - t; if (d < 0) return; const u = Math.min(1, d / (o.life || 1.5)), e = eOut(u), tx = x + (o.dx || [-620, -300, 40, 380, 700, -80])[i % 6] * e, ty = y - (360 + (i % 3) * 150) * e - d * 30;
    if (has(nm)) photoPrint(c, tx, ty, o.w || 250, (o.w || 250) * .78, (hash(i * 5) - .5) * .5 + d * (i % 2 ? .12 : -.12), cov(nm, .5, o.fy ?? .45, 1), { rim: 10, seed: 70 + i, sc: lerp(.3, 1, e), foot: 0 }); });
}
// cream starburst (Bairi's end card)
function burst(c, cx, cy, r, n = 13, seed = 5, o = {}) {
  c.save(); if (o.sh !== false) { c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 40; c.shadowOffsetY = 16; } c.fillStyle = o.col || "#F1E2BE"; c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + (o.rot || 0), q = i % 2 ? r * (.55 + hash(seed + i) * .1) : r * (.88 + hash(seed + i * 3) * .24); c.lineTo(cx + Math.cos(a) * q * (o.kx || 1.45), cy + Math.sin(a) * q); }
  c.closePath(); c.fill(); c.shadowColor = "transparent"; c.clip(); texOn(c, cx - r * 2, cy - r * 1.3, r * 4, r * 2.6, .5); c.restore();
}
// frame of a plate with a slow move: [fx0, fy0, z0] -> [fx1, fy1, z1]
function plateMove(c, name, q, a, b, o = {}) { c.save(); c.imageSmoothingQuality = "high"; if (o.filter) c.filter = o.filter; drawCover(c, I(name), -30, -20, W + 60, H + 40, lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)); c.restore(); }
// a row of flat paper silhouettes of one figure (the crowd)
function crowd(c, name, xs, base, h, col, o = {}) { xs.forEach((x, i) => silFill(c, name, x, base + (i % 2) * 14, h * (1 - (i % 3) * .04), col, { flip: o.flip && i % 2, blur: 14, al: o.al })); }
