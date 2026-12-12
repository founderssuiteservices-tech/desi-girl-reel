"use strict";
// ============================================================ Bairan-reference toolkit (from the frame-by-frame breakdown of the Banjaare video):
//  - real footage as frame sequences that switch behind a still cut-out, on the music
//  - old film gate (sprocket holes, soft rounded window, scratches)
//  - strip-glitch bars, negative flash (whole frame or a torn band)
//  - photo prints with a hand-cut white rim, and a hand holding a photo whose picture can be anything (hand -> photo moves)
const G = window.G_ROOT || "../gen/";                 // "../genr/" = the realistic set (film_real.html)

// ------------------------------------------------------------ footage: footage/<name>/f_0001.jpg ... (24 fps, 960x540), listed in footage/index.js
const FT = {}, FUSE = [];
(() => { for (const [k, v] of Object.entries(window.FOOT_INDEX || {})) FT[k] = { n: v.n, fps: v.fps || 24, im: new Array(v.n), w: v.w || 960, h: v.h || 540, ext: v.ext || "jpg", m: v }; })();
function footLoad(name, i) {
  const F = FT[name]; if (!F || i < 0 || i >= F.n) return Promise.resolve();
  if (F.im[i]) return F.im[i]._p;
  const im = new Image(); F.im[i] = im;
  im._p = new Promise(res => { im.onload = () => { im._ok = true; res(); }; im.onerror = () => res(); });
  im.src = `../footage/${name}/f_${String(i + 1).padStart(4, "0")}.${F.ext}`;
  return im._p;
}
// a scene says which footage it shows and when: song time [a, b), clip time = off + (s - a) * rate (loops)
function useFoot(name, a, b, off = 0, rate = 1) { const u = { name, a, b, off, rate }; FUSE.push(u); return u; }
// the frame at index i, or - in the live player, when that one is still loading - the nearest loaded frame (never a blank)
function footNear(F, i) { if (!F || i < 0) return null; let im = F.im[i]; if (im && im._ok) return im; for (let d = 1; d <= 10; d++) { const a = F.im[i - d], b = F.im[i + d]; if (a && a._ok) return a; if (b && b._ok) return b; } return null; }
function footIdx(u, s) { const F = FT[u.name]; if (!F) return -1; const t = u.off + (s - u.a) * u.rate; return ((Math.floor(t * F.fps) % F.n) + F.n) % F.n; }
// frames.js calls this before each frame; the live player preloads everything once
window.prepare = async s => { const ps = [];
  for (const u of FUSE) { const F = FT[u.name]; if (!F || window.KEEP_FOOT) continue; const cur = s >= u.a - .7 && s < u.b + .1 ? footIdx(u, Math.max(s, u.a)) : -99; F._want = F._want || {}; F._want[u.a] = cur; }
  for (const F of Object.values(FT)) { if (!F._want) continue; const ws = Object.values(F._want); for (let i = 0; i < F.n; i++) if (F.im[i] && !ws.some(w => w >= 0 && Math.abs(w - i) < (window.FOOT_KEEP || 40))) { F.im[i].onload = F.im[i].onerror = null; F.im[i] = undefined; } }     // drop decoded frames far from any playhead
  for (const u of FUSE) if (s >= u.a - .7 && s < u.b + .1) { const i = footIdx(u, Math.max(s, u.a)); if (i >= 0) ps.push(footLoad(u.name, i)); } await Promise.all(ps); };
// the live player on a long film: keep only the frames from just behind the playhead to <span> s ahead of it, load the missing ones (memory stays small)
window.prepareAhead = (s, span = .6) => { const want = {};
  for (const u of FUSE) { const F = FT[u.name]; if (!F || s + span < u.a || s >= u.b + .1) continue; const S = want[u.name] = want[u.name] || new Set(); for (let t = Math.max(s - .12, u.a); t <= Math.min(s + span, u.b); t += 1 / 60) S.add(footIdx(u, t)); }
  for (const [name, F] of Object.entries(FT)) { const S = want[name]; for (let i = 0; i < F.n; i++) if (F.im[i] && !(S && S.has(i))) { F.im[i].onload = F.im[i].onerror = null; F.im[i] = undefined; } }
  const ps = []; for (const [name, S] of Object.entries(want)) for (const i of S) ps.push(footLoad(name, i)); return Promise.all(ps); };
window.preloadFootage = async () => { const ps = []; for (const u of FUSE) { const F = FT[u.name]; if (!F) continue; for (let s = u.a; s < u.b; s += 1 / 30) ps.push(footLoad(u.name, footIdx(u, s))); } await Promise.all(ps); };
// draw the footage frame for song time s into (x, y, w, h), cover-fit, zoom z about the centre
function foot(c, u, s, x = 0, y = 0, w = W, h = H, z = 1, o = {}) {
  const F = FT[u.name], i = F ? footIdx(u, clamp(s, u.a, u.b - 1e-3)) : -1, im = footNear(F, i);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (!im) { const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, o.ph0 || "#6E7F99"); g.addColorStop(1, o.ph1 || "#C9A77B"); c.fillStyle = g; c.fillRect(x, y, w, h);
    if (!F) { c.fillStyle = "#fff"; c.font = "40px Arial"; c.textAlign = "center"; c.fillText("footage: " + u.name, x + w / 2, y + h / 2); } }
  else { if (o.filter) c.filter = o.filter; c.imageSmoothingQuality = "high"; drawCover(c, im, x - w * (z - 1) / 2, y - h * (z - 1) / 2, w * z, h * z, o.fx ?? .5, o.fy ?? .5, 1); }
  c.restore();
}

// a clip keyed to alpha (her figure only) drawn like a cut-out sticker: (x, base) = middle of her feet in the clip's first frame, ht = her height on screen
function footSpr(c, u, s, x, base, ht, o = {}) {
  const F = FT[u.name]; if (!F) { spr(c, I(o.still || "her_pose"), x, base, ht, o); return; }
  const i = footIdx(u, clamp(s, u.a, u.b - 1e-3)), im = footNear(F, i), m = F.m; if (!im) return;
  let fig = m.fig; const M0 = o.still && m.st && typeof META !== "undefined" && META[o.still] && META[o.still].size ? META[o.still] : null;
  if (M0) { const k0 = m.st[0] * (m.bk || 1), bk = m.bk || 1;        // the box of the still the clip started from: the clip then sits exactly where the still would
    fig = [M0.off[0] * k0 + m.st[1] * bk, M0.off[1] * k0 + m.st[2] * bk, (M0.off[0] + M0.size[0]) * k0 + m.st[1] * bk, (M0.off[1] + M0.size[1]) * k0 + m.st[2] * bk]; }
  const k = o.k ?? ht / (fig[3] - fig[1]), fx = (o.fx ?? (fig[0] + fig[2]) / 2), fy = (o.fy ?? fig[3]);
  spr(c, im, x, base, m.h * k, Object.assign({}, o, { ax: (fx - m.ox) / m.w, ay: (fy - m.oy) / m.h }));
}

// same call as at(): the raw point (rx, ry) of the still the clip was started from lands on (sx, sy), scale sc = screen px per raw px
function atClip(c, u, s, name, rx, ry, sx, sy, sc, o = {}) {
  const F = u && FT[u.name]; if (!F || !F.m.st) { at(c, name, rx, ry, sx, sy, sc, o); return; }
  const m = F.m, bk = m.bk || 1, k = m.st[0] * bk;                    // clip px per raw px; clip frame = raw * st0 + (st1, st2)
  footSpr(c, u, s, sx, sy, 0, Object.assign({}, o, { k: sc / k, fx: rx * k + m.st[1] * bk, fy: ry * k + m.st[2] * bk }));
}

// ------------------------------------------------------------ old film gate
function rrect(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function filmGate(c, s, o = {}) {
  const f = Math.floor(s * 24), jx = (hash(f * 7 + 1) - .5) * 5, jy = (hash(f * 7 + 2) - .5) * 7, a = o.al ?? 1;
  const m = o.m ?? 46, lw = o.strip ?? 118;                       // margin of the picture window, width of the sprocket strip (left)
  c.save(); c.globalAlpha *= a;
  // flicker
  c.save(); c.globalCompositeOperation = "overlay"; c.fillStyle = `rgba(${hash(f * 3) > .5 ? "255,240,210" : "20,10,0"},${(.03 + hash(f * 5) * .07).toFixed(3)})`; c.fillRect(0, 0, W, H); c.restore();
  // scratches + dust
  c.save(); c.globalAlpha *= .5;
  for (let i = 0; i < 3; i++) { if (hash(f * 13 + i) > .55) continue; const x = lw + hash(f * 17 + i * 5) * (W - lw); c.strokeStyle = `rgba(255,250,235,${(.18 + hash(f + i) * .3).toFixed(2)})`; c.lineWidth = 1 + hash(f * 3 + i) * 1.6; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (hash(f * 19 + i) - .5) * 30, H); c.stroke(); }
  for (let i = 0; i < 7; i++) { const x = hash(f * 23 + i * 3) * W, y = hash(f * 29 + i * 7) * H, r = 1.5 + hash(f * 31 + i) * 4.5; c.fillStyle = hash(f + i * 11) > .5 ? "rgba(20,12,6,.7)" : "rgba(255,250,235,.6)"; c.beginPath(); c.ellipse(x, y, r, r * (.5 + hash(i + f) * .9), hash(i * f) * 3, 0, TAU); c.fill(); }
  c.restore();
  // dark surround with a soft, slightly uneven rounded window
  c.save(); c.filter = "blur(9px)"; c.fillStyle = "rgba(8,5,3,.96)"; c.beginPath(); c.rect(-40, -40, W + 80, H + 80);
  rrect(c, lw + m * .2 + jx, m * .55 + jy, W - lw - m * .9, H - m * 1.1, 58); c.fill("evenodd"); c.restore();
  // sprocket holes (lit from behind), drifting with the gate weave
  c.save(); c.filter = "blur(1.6px)"; const pitch = 152, oy = ((s * 46) % pitch) + jy;
  for (let y = -pitch + oy; y < H + pitch; y += pitch) { const k = Math.round((y - oy) / pitch), w2 = 50 + hash(k * 5) * 5, h2 = 70 + hash(k * 9) * 6;
    c.fillStyle = `rgba(236,224,198,${(.72 + hash(k * 3 + f) * .2).toFixed(2)})`; c.beginPath(); rrect(c, 30 + jx + (hash(k) - .5) * 4, y, w2, h2, 11); c.fill(); }
  c.restore();
  c.restore();
}

// ------------------------------------------------------------ strip glitch: bars of stretched, greyed columns at the frame edges (Bairan uses them while pictures switch)
function glitchBars(c, s, t, d = .09, o = {}) {
  if (s < t || s >= t + d) return;
  const r = rng((o.seed || 5) + Math.floor(t * 1000)), side = o.side || "both", y0 = o.y0 ?? 0, hh = o.h ?? H, span = o.span || 300;
  c.save(); c.filter = "grayscale(1) contrast(1.35) brightness(1.05)";
  for (const sd of side === "both" ? ["l", "r"] : [side]) {
    let x = sd === "l" ? 0 : W - span; const end = x + span;
    while (x < end) { const bw = 14 + r() * 58, sx = clamp(x + (r() - .5) * 640, 2, W - 6); if (r() < .78) c.drawImage(c.canvas, sx, y0, 3, hh, x, y0, bw, hh); x += bw; }
  }
  c.restore();
}
// negative flash: the whole frame, or only a torn diagonal band, flips to a blue-white negative for a couple of frames
function negFlash(c, s, t, d = .07, o = {}) {
  if (s < t || s >= t + d) return;
  c.save(); if (o.band) { tornBand(c, o.seed || 5, o.band); c.clip(); }
  c.globalCompositeOperation = "difference"; c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "screen"; c.fillStyle = "rgba(30,70,140,.30)"; c.fillRect(0, 0, W, H);
  c.restore();
}
function whiteFlash(c, s, t, d = .12, a = .8) { const q = P(s, t, t + d); if (s >= t && q < 1) flash(c, a * (1 - q)); }

// ------------------------------------------------------------ photo print: hand-cut white rim (never a perfect rectangle), soft shadow
const _rimCache = {};
function rimPts(w, h, seed, jit) {
  const k = w + "_" + h + "_" + seed; if (_rimCache[k]) return _rimCache[k];
  const r = rng(seed * 17 + 3), pts = [], n = 7;
  for (let i = 0; i <= n; i++) pts.push([-w / 2 + w * i / n, -h / 2 + (r() - .5) * jit]);
  for (let i = 1; i <= n; i++) pts.push([w / 2 + (r() - .5) * jit, -h / 2 + h * i / n]);
  for (let i = 1; i <= n; i++) pts.push([w / 2 - w * i / n, h / 2 + (r() - .5) * jit]);
  for (let i = 1; i < n; i++) pts.push([-w / 2 + (r() - .5) * jit, h / 2 - h * i / n]);
  return _rimCache[k] = pts;
}
// draw(c, x, y, w, h) paints the picture; o.rim = border width, o.foot = extra bottom border (instant photo)
function photoPrint(c, cx, cy, w, h, rot, draw, o = {}) {
  const b = o.rim ?? w * .045, fb = o.foot ?? 0, seed = o.seed || 1, ow = w + 2 * b, oh = h + 2 * b + fb;
  c.save(); c.translate(cx, cy); c.rotate(rot); if (o.sc !== undefined) c.scale(o.sc, o.sc); if (o.al !== undefined) c.globalAlpha *= o.al;
  const pts = rimPts(Math.round(ow), Math.round(oh), seed, Math.max(3, b * .28));
  c.save(); c.translate(0, fb / 2); c.shadowColor = "rgba(10,8,20,.5)"; c.shadowBlur = o.blur ?? 30; c.shadowOffsetX = -12; c.shadowOffsetY = 18;
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = "#FBF7EE"; c.fill(); c.restore();
  c.save(); c.translate(0, fb / 2); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip();
  c.globalAlpha *= .3; c.globalCompositeOperation = "multiply"; c.drawImage(paperTex, 0, 0, 256, 256, -ow / 2, -oh / 2, ow, oh); c.restore();
  c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); draw(c, -w / 2, -h / 2, w, h);
  const v = c.createLinearGradient(0, -h / 2, 0, h / 2); v.addColorStop(0, "rgba(255,255,255,.07)"); v.addColorStop(1, "rgba(30,15,0,.12)"); c.fillStyle = v; c.fillRect(-w / 2, -h / 2, w, h);
  c.restore();
  c.restore();
}
const cov = (name, fx = .5, fy = .5, z = 1) => (c, x, y, w, h) => drawCover(c, I(name), x, y, w, h, fx, fy, z);

// ------------------------------------------------------------ the hand holding a photo (cut-out hand_photo + its picture window from META.hand_photo.win)
// (x, y) = bottom-centre of the cut-out, h = its height on screen. draw(c, x, y, w, h) paints the picture inside the photo.
const _hp = mk(8, 8);
function handPhoto(c, x, y, h, rot, draw, o = {}) {
  const img = I("hand_photo"), k = img._k || 1, iw = img.width / k, ih = img.height / k, sc = h / ih, w = iw * sc;
  const m = (typeof META !== "undefined" && META.hand_photo) || {}, win = m.win || [iw * .2, ih * .06, iw * .8, ih * .52];
  const wx = win[0] * sc, wy = win[1] * sc, ww = (win[2] - win[0]) * sc, wh = (win[3] - win[1]) * sc, pad = 3;
  c.save(); c.translate(x, y); c.rotate(rot); if (o.sc !== undefined) c.scale(o.sc, o.sc); if (o.al !== undefined) c.globalAlpha *= o.al;
  c.save(); c.shadowColor = "rgba(10,8,20,.5)"; c.shadowBlur = 38; c.shadowOffsetX = -16; c.shadowOffsetY = 22; c.drawImage(img, -w / 2, -h, w, h); c.restore();
  // the picture, kept under the thumb with the window mask (if the mask exists)
  const mask = IMG.hand_photo_mask;
  if (mask && mask.width > 16) {
    const rs = clamp(o.res || 1, 1, 4.2), lw = ww + pad * 2, lh = wh + pad * 2, cw = Math.ceil(lw * rs), chh = Math.ceil(lh * rs);   // rs: extra resolution when the photo is zoomed
    if (_hp.width !== cw || _hp.height !== chh) { _hp.width = cw; _hp.height = chh; }
    const g = _hp.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.filter = "none"; g.clearRect(0, 0, cw, chh);
    g.setTransform(rs, 0, 0, rs, 0, 0);
    draw(g, 0, 0, lw, lh);
    g.globalCompositeOperation = "destination-in"; g.globalAlpha = 1; g.filter = "none"; const mk2 = mask._k || 1;
    g.drawImage(mask, (win[0] - pad / sc) * mk2, (win[1] - pad / sc) * mk2, (win[2] - win[0] + 2 * pad / sc) * mk2, (win[3] - win[1] + 2 * pad / sc) * mk2, 0, 0, lw, lh);
    g.globalCompositeOperation = "source-over";
    c.imageSmoothingQuality = "high"; c.drawImage(_hp, -w / 2 + wx - pad, -h + wy - pad, lw, lh);
  } else { c.save(); c.beginPath(); c.rect(-w / 2 + wx - 1, -h + wy - 1, ww + 2, wh + 2); c.clip(); draw(c, -w / 2 + wx - 1, -h + wy - 1, ww + 2, wh + 2); c.restore(); }
  c.restore();
  // centre of the picture on screen (for zoom-through moves)
  const lx = -w / 2 + wx + ww / 2, ly = -h + wy + wh / 2, cs = Math.cos(rot), sn = Math.sin(rot), q = o.sc ?? 1;
  return { cx: x + (lx * cs - ly * sn) * q, cy: y + (lx * sn + ly * cs) * q, w: ww * q, h: wh * q };
}

// where the photo's picture sits on screen for a hand placed at (x, y) with height h (no rotation)
function handGeom(x, y, h) {
  const img = I("hand_photo"), k = img._k || 1, iw = img.width / k, ih = img.height / k, sc = h / ih, w = iw * sc;
  const m = (typeof META !== "undefined" && META.hand_photo) || {}, win = m.win || [iw * .2, ih * .06, iw * .8, ih * .52];
  const ww = (win[2] - win[0]) * sc, wh = (win[3] - win[1]) * sc;
  return { cx: x - w / 2 + win[0] * sc + ww / 2, cy: y - h + win[1] * sc + wh / 2, w: ww, h: wh };
}

// ------------------------------------------------------------ small things
// a cut-out leaf / flower that falls and turns (real cut-out stickers, not drawn shapes)
function fallSpr(c, name, s, t, x0, y0, x1, y1, dur, h, o = {}) {
  const u = P(s, t, t + dur); if (u <= 0 || u >= 1) return;
  const x = lerp(x0, x1, u) + Math.sin(u * 6.3 + (o.ph || 0)) * (o.sway ?? 60), y = lerp(y0, y1, o.ease ? eIn(u) : u);
  spr(c, I(name), x, y, h, { ax: .5, ay: .5, rot: (o.rot || 0) + u * (o.spin ?? 2.4) + Math.sin(u * 9 + (o.ph || 0)) * .3, al: Math.min(1, u * 9) * Math.min(1, (1 - u) * 9), blur: 14, sx: -6, sy: 9 });
}
// rain streaks in front of the picture (thin, slanted, fast)
function rainFront(c, s, o = {}) {
  const n = o.n || 130, r = rng(o.seed || 77), ang = o.ang ?? .16, a = o.al ?? .5;
  c.save(); c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x0 = r() * (W + 400) - 200, sp = 1500 + r() * 1300, len = 50 + r() * 110, ph = r() * 3;
    const y = ((s + ph) * sp) % (H + 300) - 150, x = x0 - y * ang;
    c.strokeStyle = `rgba(232,240,250,${(a * (.25 + r() * .6)).toFixed(3)})`; c.lineWidth = 1 + r() * 1.8;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - len * ang, y + len); c.stroke();
  }
  c.restore();
}
// warm / cool wash over the current picture
function wash(c, col, mode = "soft-light") { c.save(); c.globalCompositeOperation = mode; c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
