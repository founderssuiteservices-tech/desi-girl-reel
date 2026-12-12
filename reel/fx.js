"use strict";
// ============================================================ Saari Saari Raat Jaaga: shot helpers on top of engine.js / text.js / trans.js
const glint4 = glint;
// look-at camera: design point (x, y) brought to the frame centre at zoom z; k = layer depth (parallax)
function withLook(c, cam, k, fn) {
  const z = 1 + (cam.z - 1) * k, x = W / 2 + (cam.x - W / 2) * k, y = H / 2 + (cam.y - H / 2) * k;
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-x, -y); fn(); c.restore();
}
function look(s, keys) { const r = camPath(s, keys); return { z: r.z, x: r.x, y: r.y }; }
function clampLook(cam, rx = 0, ry = 0, rw = W, rh = H) {
  const hw = W / 2 / cam.z, hh = H / 2 / cam.z;
  return { z: cam.z, x: clamp(cam.x, rx + hw, rx + rw - hw), y: clamp(cam.y, ry + hh, ry + rh - hh) };
}
function punched(cam, s, amt = .012) { return { z: cam.z * (1 + punch(s, amt)), x: cam.x, y: cam.y }; }
// full-frame plate in design space (cover-fit) with optional bleed so a parallax layer never shows its edge
function platePaint(c, img, o = {}) {
  const b = o.bleed || 1, w = W * b, h = H * b;
  drawCover(c, img, (W - w) / 2 + (o.dx || 0), (H - h) / 2 + (o.dy || 0), w, h, o.fx ?? .5, o.fy ?? .5, o.zoom || 1);
}
// draw a cut-out so that its point (px, py) [1x cut pixels] lands on (sx, sy); h = displayed height
function placeAt(c, img, px, py, sx, sy, h, o = {}) {
  const k = img._k || 1, ih = img.height / k, sc = h / ih, w = img.width / k * sc;
  const x = sx - px * sc, y = sy - py * sc;
  c.save(); if (o.al !== undefined) c.globalAlpha *= o.al;
  if (o.rot) { c.translate(sx, sy); c.rotate(o.rot); c.translate(-sx, -sy); }
  if (o.sh !== false) { c.shadowColor = o.shc || "rgba(10,8,20,.46)"; c.shadowBlur = o.blur ?? 40; c.shadowOffsetX = o.sx ?? -16; c.shadowOffsetY = o.sy ?? 20; }
  c.drawImage(img, x, y, w, h); c.restore();
  return { x, y, w, h, sc };
}
// place cut-out `name` so that the RAW-picture point (rx, ry) lands on screen (sx, sy); sc = screen px per raw px.
// (gen/cut/meta.js knows where each cut-out sits inside its raw picture.) o.flip mirrors about that point, o.sc scales about it (pop-ins).
function at(c, name, rx, ry, sx, sy, sc, o = {}) {
  const img = I(name), k = img._k || 1, m = (typeof META !== "undefined" && META[name]) || { off: [0, 0] };
  const w = img.width / k * sc, h = img.height / k * sc;
  c.save(); c.translate(sx, sy); if (o.rot) c.rotate(o.rot); if (o.flip) c.scale(-1, 1); if (o.sc !== undefined) c.scale(o.sc, o.sc);
  if (o.al !== undefined) c.globalAlpha *= o.al;
  if (o.sh !== false) { c.shadowColor = o.shc || "rgba(10,8,20,.46)"; c.shadowBlur = o.blur ?? 36; c.shadowOffsetX = o.sx ?? -16; c.shadowOffsetY = o.sy ?? 20; }
  if (o.filter) c.filter = o.filter;
  c.drawImage(img, (m.off[0] - rx) * sc, (m.off[1] - ry) * sc, w, h);
  c.restore();
}
// same, with a pop-in at time t and a gentle idle bob afterwards
function popAt(c, name, rx, ry, sx, sy, sc, s, t, o = {}) {
  const p = popIn(s, t, o.d || .32); if (p <= 0) return;
  const bob = o.bob === false ? 0 : Math.sin((s - t) * (o.bf || 1.6) + (o.ph || 0)) * (o.ba ?? 5);
  const rot = (o.rot || 0) + (o.wob === false ? 0 : Math.sin((s - t) * 1.3 + (o.ph || 0)) * (o.wa ?? .012));
  at(c, name, rx, ry, sx, sy + bob, sc, Object.assign({}, o, { sc: p, rot }));
}
// same, sliding in from an offset (dx, dy)
function slideAt(c, name, rx, ry, sx, sy, sc, s, t, dx, dy, o = {}) {
  const p = P(s, t, t + (o.d || .42)); if (p <= 0) return;
  const e = eOut(p), bob = o.bob === false ? 0 : Math.sin((s - t) * (o.bf || 1.5) + (o.ph || 0)) * (o.ba ?? 5);
  at(c, name, rx, ry, sx + dx * (1 - e), sy + dy * (1 - e) + bob, sc, o);
}
function beatPulse(s, dec = .2) { let v = 0; for (const b of BARS) { const d = s - b; if (d >= 0 && d < 1) v = Math.max(v, Math.exp(-d / dec)); } for (const b of BEATS) { const d = s - b; if (d >= 0 && d < 1) v = Math.max(v, .6 * Math.exp(-d / dec)); } return v; }
function snapPulse(s, dec = .16) { let v = 0; for (const b of SNAPS) { const d = s - b; if (d >= 0 && d < .8) v = Math.max(v, Math.exp(-d / dec)); } return v; }

// ------------------------------------------------------------ paper backdrops (Bairan's flat studio papers with a pool of light)
function paperBG(c, o = {}) {
  const g = c.createRadialGradient(W * (o.cx ?? .5), H * (o.cy ?? .42), 40, W * .5, H * .5, W * .8);
  g.addColorStop(0, o.c0 || "#C9D3E3"); g.addColorStop(.55, o.c1 || "#9EABC2"); g.addColorStop(1, o.c2 || "#6B7896");
  c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400);
  c.save(); c.globalAlpha = o.tex ?? .5; c.globalCompositeOperation = "overlay"; for (let y = -512; y < H + 512; y += 512) for (let x = -512; x < W + 512; x += 512) c.drawImage(paperTex, x, y); c.restore();
}
const BG_BLUE = { c0: "#C9D6E6", c1: "#9DB0C8", c2: "#687C9C" };       // Bairan's cool grey-blue
const BG_GREY = { c0: "#B4B8BE", c1: "#8C929B", c2: "#5E6570" };       // Bairan's studio grey
const BG_CREAM = { c0: "#F8ECD4", c1: "#E9D2A8", c2: "#BC9866" };
const BG_MUSTARD = { c0: "#FBE5A0", c1: "#EFC255", c2: "#BC8424" };
const BG_ROSE = { c0: "#F6D7D6", c1: "#E0A3AC", c2: "#A2637A" };
const BG_TEAL = { c0: "#C6E3DC", c1: "#86BAB2", c2: "#447F7D" };
const BG_DUSK = { c0: "#F1C9B8", c1: "#B98AA6", c2: "#4E4A7E" };

// blurred, enlarged detail of a plate as a soft backdrop, with bleed for parallax
function softPlate(c, name, fx, fy, z, blur, key) {
  c.save(); c.translate(W / 2, H / 2); c.scale(1.1, 1.1); c.translate(-W / 2, -H / 2); blurPlate(c, I(name), fx, fy, z, blur, key); c.restore();
}
// his heartbeat: a chalk pulse line drawn left->right over [ta, tb] that kicks on every beat
function heartbeat(c, s, ta, tb, y, o = {}) {
  if (s <= ta) return;
  const x0 = o.x0 ?? 60, x1 = o.x1 ?? W - 60, pts = [], end = Math.min(s, tb), amp = o.amp || 90;
  const beats = BARS.concat(BEATS).filter(b => b >= ta - .01 && b < tb);
  for (let t = ta; t <= end; t += .012) {
    let k = 0;
    for (const b of beats) { const d = t - b; if (d >= 0 && d < .26) { const q = d / .26; k = q < .2 ? -q / .2 * .35 : q < .4 ? -.35 + (q - .2) / .2 * 1.35 : q < .6 ? 1 - (q - .4) / .2 * 1.5 : q < .8 ? -.5 + (q - .6) / .2 * .5 : 0; } }
    pts.push([lerp(x0, x1, (t - ta) / (tb - ta)), y - k * amp]);
  }
  if (pts.length > 1) chalkPath(c, pts, 1, { w: o.w || 3.6, col: o.col || "rgba(190,52,80,.85)", seed: 21, al: o.al });
  if (pts.length && s < tb) { const l = pts[pts.length - 1]; glint(c, l[0], l[1], 10, .9); }
}

// ------------------------------------------------------------ light
function bloom(c, x, y, r, a, col = "255,238,196") {
  if (a <= 0) return;
  c.save(); c.globalCompositeOperation = "lighter";
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${clamp(a)})`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
}

// ------------------------------------------------------------ petals: mustard blossoms / rose / jasmine, paper-like with a soft shadow
const PETAL_COLS = { sarson: ["#E8B21A", "#FBE169"], rose: ["#B91F45", "#EA6A8C"], jas: ["#FFFDF6", "#EADFC8"], leaf: ["#5E8B3A", "#9CC25E"] };
function petals(c, s, o = {}) {
  const n = o.n || 24, r = rng(o.seed || 3), box = o.box || [-60, -120, W + 120, H + 240], kinds = o.kinds || ["sarson", "sarson", "jas"];
  const a = o.al ?? 1; if (a <= 0) return;
  c.save(); c.globalAlpha *= a;
  for (let i = 0; i < n; i++) {
    const bx = r(), ph = r() * 40, sp = (o.speed || 1) * (70 + r() * 110), sw = 25 + r() * 55, rs = (r() - .5) * 3, size = (o.size || 13) * (.65 + r() * .8), kind = kinds[Math.floor(r() * kinds.length)];
    const tt = s + ph;
    const yy = ((tt * sp) % box[3] + box[3]) % box[3];
    const y = o.up ? box[1] + box[3] - yy : box[1] + yy;
    const x = box[0] + bx * box[2] + Math.sin(tt * 1.1 + i) * sw + (o.wind || 0) * yy;
    const flip = Math.cos(tt * 1.9 + i * 1.7);
    c.save(); c.translate(x, y); c.rotate(tt * rs + i); c.scale(1, Math.max(.18, Math.abs(flip)));
    c.shadowColor = "rgba(30,20,10,.32)"; c.shadowBlur = 5; c.shadowOffsetX = -3; c.shadowOffsetY = 5;
    const col = PETAL_COLS[kind], g = c.createLinearGradient(-size, 0, size, 0); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
    c.fillStyle = g; c.beginPath();
    c.moveTo(-size, 0); c.quadraticCurveTo(-size * .2, -size * .9, size, -size * .05); c.quadraticCurveTo(-size * .1, size * .75, -size, 0); c.fill();
    c.restore();
  }
  c.restore();
}
// a burst of petals thrown outward from (x, y) at time t
function petalBurst(c, s, t, x, y, o = {}) {
  const d = s - t; if (d < 0 || d > (o.life || 1.3)) return;
  const n = o.n || 14, r = rng(o.seed || 17), life = o.life || 1.3, kinds = o.kinds || ["sarson", "sarson", "jas"];
  c.save(); c.globalAlpha *= 1 - P(d, life * .55, life);
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, v = (o.v || 520) * (.35 + r() * .8), size = (o.size || 14) * (.6 + r() * .8), kind = kinds[Math.floor(r() * kinds.length)], rs = (r() - .5) * 9;
    const e = 1 - Math.exp(-d * 3.2), px = x + Math.cos(a) * v * e * .42, py = y + Math.sin(a) * v * e * .42 + 260 * d * d;
    c.save(); c.translate(px, py); c.rotate(rs * d + i); c.scale(1, Math.max(.2, Math.abs(Math.cos(d * 7 + i))));
    const col = PETAL_COLS[kind], g = c.createLinearGradient(-size, 0, size, 0); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
    c.fillStyle = g; c.beginPath(); c.moveTo(-size, 0); c.quadraticCurveTo(-size * .2, -size * .9, size, -size * .05); c.quadraticCurveTo(-size * .1, size * .75, -size, 0); c.fill();
    c.restore();
  }
  c.restore();
}

// ------------------------------------------------------------ chalk bits
// 4-point chalk sparkle drawn on
function chalkSpark(c, x, y, r, p, o = {}) {
  if (p <= 0) return;
  const q = clamp(p), col = o.col || "rgba(255,246,224,.95)";
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + (o.rot || 0); chalkPath(c, [[x + Math.cos(a) * r * .18, y + Math.sin(a) * r * .18], [x + Math.cos(a) * r * (i % 2 ? .7 : 1), y + Math.sin(a) * r * (i % 2 ? .7 : 1)]], q, { w: o.w || 3.4, col, seed: 5 + i, al: o.al }); }
}
// a small chalk music note (filled head, stem, flag), popping in with p
function chalkNote(c, x, y, size, p, o = {}) {
  if (p <= 0) return;
  const q = clamp(p), e = eBack(q, 2.2);
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(e, e); if (o.al !== undefined) c.globalAlpha *= o.al;
  c.shadowColor = "rgba(20,10,4,.35)"; c.shadowBlur = 6; c.shadowOffsetY = 3;
  c.fillStyle = c.strokeStyle = o.col || "rgba(255,246,224,.96)"; c.lineCap = "round"; c.lineWidth = size * .12;
  c.save(); c.rotate(-.35); c.beginPath(); c.ellipse(0, 0, size * .34, size * .25, 0, 0, TAU); c.fill(); c.restore();
  c.beginPath(); c.moveTo(size * .3, -size * .08); c.lineTo(size * .3, -size * 1.1); c.stroke();
  c.beginPath(); c.moveTo(size * .3, -size * 1.1); c.quadraticCurveTo(size * .8, -size * .9, size * .72, -size * .45); c.stroke();
  c.restore();
}
// chalk heart outline centred on (x, y), size r, drawn on with p
function heartPts(x, y, r, n = 60) { return curvePts(u => { const t = u * TAU - Math.PI; return [x + r * 16 * Math.pow(Math.sin(t), 3) / 17, y - r * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]; }, n); }
function chalkHeart(c, x, y, r, p, o = {}) { chalkPath(c, heartPts(x, y, r), p, { w: o.w || 5, col: o.col || "rgba(255,244,222,.95)", seed: o.seed || 9, al: o.al }); }
// the tune as a chalk ribbon: the lead melody's pitch from song time ta to min(s, tb) drawn left->right across [x0, x1]; midi 66..78 spans y1 (low) .. y0 (high)
function melodyRibbon(c, s, ta, tb, x0, x1, y0, y1, o = {}) {
  if (s <= ta) return;
  const end = Math.min(s, tb), pts = []; let last = null;
  const segs = [];
  for (let t = ta; t <= end + 1e-6; t += .02) {
    const m = melAt(t); if (!m) { if (pts.length > 1) segs.push(pts.splice(0)); else pts.length = 0; continue; }
    const u = (t - ta) / (tb - ta), x = lerp(x0, x1, u), y = lerp(y1, y0, clamp((m - 66) / 12)) + (o.wave ? Math.sin(t * 5 + u * 9) * o.wave : 0);
    pts.push([x, y]); last = [x, y];
  }
  if (pts.length > 1) segs.push(pts);
  const fade = o.fade === undefined ? 1 : o.fade;
  for (const g of segs) chalkPath(c, g, 1, { w: o.w || 4, col: o.col || "rgba(255,244,220,.92)", seed: o.seed || 13, al: (o.al ?? .9) * fade });
  if (last && s < tb + .05 && o.pen !== false) glint(c, last[0], last[1], 13, .95 * fade);
  // a chalk dot blooms where each note starts
  for (const nt of NOTES) { if (nt[0] < ta || nt[0] > end) continue; const d = s - nt[0], u = (nt[0] - ta) / (tb - ta), x = lerp(x0, x1, u), y = lerp(y1, y0, clamp((nt[1] - 66) / 12));
    const q = popIn(s, nt[0], .22); c.save(); c.globalAlpha *= (o.al ?? .9) * fade; c.fillStyle = o.dot || "rgba(255,226,150,.95)"; c.beginPath(); c.arc(x, y, (o.r || 7) * q * (1 + .5 * Math.exp(-d / .18)), 0, TAU); c.fill(); c.restore(); }
}

// ------------------------------------------------------------ paper cloud (thought bubble / sky sticker): union of circles, paper white, sticker shadow
const CLOUD_SHAPE = [[-.34, .08, .22], [-.14, -.1, .27], [.1, -.14, .3], [.32, .02, .23], [.14, .14, .24], [-.1, .16, .22], [-.44, .16, .13], [.46, .14, .13]];
function cloudPath(c, w) { c.beginPath(); for (const [x, y, r] of CLOUD_SHAPE) { c.moveTo(x * w + r * w, y * w); c.arc(x * w, y * w, r * w, 0, TAU); } }
function paperCloud(c, x, y, w, o = {}) {
  c.save(); c.translate(x, y); if (o.sc !== undefined) c.scale(o.sc, o.sc); if (o.rot) c.rotate(o.rot); if (o.al !== undefined) c.globalAlpha *= o.al;
  c.save(); c.shadowColor = "rgba(10,8,20,.38)"; c.shadowBlur = 30; c.shadowOffsetX = -12; c.shadowOffsetY = 16; c.fillStyle = "#FDFBF5"; cloudPath(c, w); c.fill(); c.restore();
  c.save(); cloudPath(c, w); c.clip();
  const g = c.createLinearGradient(0, -w * .4, 0, w * .4); g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#E4E9F2"); c.fillStyle = g; c.fillRect(-w, -w, 2 * w, 2 * w);
  for (const [x, y, r] of CLOUD_SHAPE) { const gg = c.createRadialGradient(x * w - r * w * .28, y * w - r * w * .34, r * w * .25, x * w, y * w, r * w * 1.02); gg.addColorStop(0, "rgba(255,255,255,.9)"); gg.addColorStop(.72, "rgba(244,247,252,.55)"); gg.addColorStop(1, "rgba(168,186,214,.42)"); c.fillStyle = gg; c.beginPath(); c.arc(x * w, y * w, r * w, 0, TAU); c.fill(); }
  c.globalAlpha *= .22; c.globalCompositeOperation = "overlay"; c.drawImage(paperTex, 0, 0, 256, 256, -w * .6, -w * .45, w * 1.2, w * .9);
  c.restore();
  if (o.inside) { c.save(); cloudPath(c, w * .93); c.clip(); o.inside(c, w); c.restore(); }
  c.restore();
}
// jute rope between two points (two-tone twisted stroke)
function rope(c, x0, y0, x1, y1, w = 9) {
  c.save(); c.lineCap = "round";
  c.shadowColor = "rgba(10,8,20,.35)"; c.shadowBlur = 10; c.shadowOffsetX = -5; c.shadowOffsetY = 6;
  c.strokeStyle = "#B8935A"; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.shadowColor = "transparent"; c.strokeStyle = "rgba(96,66,30,.75)"; c.lineWidth = w * .34; c.setLineDash([w * .9, w * 1.1]); c.beginPath(); c.moveTo(x0 - w * .2, y0); c.lineTo(x1 - w * .2, y1); c.stroke();
  c.strokeStyle = "rgba(240,214,160,.6)"; c.lineWidth = w * .22; c.setLineDash([w * .8, w * 1.2]); c.lineDashOffset = w; c.beginPath(); c.moveTo(x0 + w * .22, y0); c.lineTo(x1 + w * .22, y1); c.stroke();
  c.restore();
}
// butterfly sticker that flaps (the cut-out is squeezed sideways) and follows a looping path
function butterfly(c, img, s, t, x0, y0, x1, y1, dur, h, o = {}) {
  const u = P(s, t, t + dur); if (u <= 0 || u >= 1) return;
  const x = lerp(x0, x1, u) + Math.sin(u * 7 + (o.ph || 0)) * 46, y = lerp(y0, y1, u) + Math.sin(u * 11 + 1 + (o.ph || 0)) * 54;
  const flap = .35 + .65 * Math.abs(Math.cos((s - t) * 17 + (o.ph || 0)));
  const w = h * img.width / img.height;
  c.save(); c.translate(x, y); c.rotate((o.rot || 0) + Math.sin(u * 9) * .25); c.globalAlpha *= Math.min(1, u * 8) * Math.min(1, (1 - u) * 8);
  c.shadowColor = "rgba(10,8,20,.4)"; c.shadowBlur = 16; c.shadowOffsetX = -8; c.shadowOffsetY = 12;
  c.scale(flap * (x1 < x0 ? -1 : 1), 1); c.drawImage(img, -w / 2, -h / 2, w, h); c.restore();
}

// ------------------------------------------------------------ gold hero words (behind the subject): each word pops on its sung onset
function heroWords(c, s, words, o = {}) {      // words: [[str, t, cx, y, size], ...]
  for (const w of words) {
    const q = P(s, w[1] + .01, w[1] + .26); if (q <= 0) continue;
    const e = eOut(q), settle = 1 + .05 * Math.exp(-(s - w[1]) / .25);
    goldText(c, w[0], w[2], w[3] + (1 - e) * 34, w[4], { al: e * (o.al ?? 1), sc: (.82 + .18 * eBack(q, 2.6)) * settle, fam: o.fam, rot: w[5] || 0 });
  }
}
// a light sweep across gold words (drawn after them): thin diagonal highlight moving left->right once, starting at t
function goldSweep(c, s, t, x0, x1, y, h, d = .9) {
  const u = P(s, t, t + d); if (u <= 0 || u >= 1) return;
  const x = lerp(x0 - 120, x1 + 120, eIO(u));
  c.save(); c.globalCompositeOperation = "source-atop"; c.globalAlpha = .0; c.restore();
  c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = .22 * Math.sin(Math.PI * u);
  const g = c.createLinearGradient(x - 90, 0, x + 90, 0); g.addColorStop(0, "rgba(255,246,214,0)"); g.addColorStop(.5, "rgba(255,246,214,1)"); g.addColorStop(1, "rgba(255,246,214,0)");
  c.fillStyle = g; c.transform(1, 0, -.35, 1, 0, 0); c.fillRect(x - 90 + y * .35, y - h, 180, h * 1.3); c.restore();
}

// ------------------------------------------------------------ extra transitions
// warm gold flash cut
TRANS.gold = (c, A, B, p) => { c.drawImage(p < .5 ? A : B, 0, 0); flash(c, (1 - Math.abs(p - .5) * 2) * .9, "255,232,180"); };
// mustard-petal wipe: a band of petals sweeps across and reveals B behind it
TRANS.petal = (c, A, B, p, tin) => {
  const x = lerp(-260, W + 260, eIO(p));
  c.drawImage(A, 0, 0);
  c.save(); c.beginPath(); c.rect(0, 0, x, H); c.clip(); c.drawImage(B, 0, 0); c.restore();
  petals(c, p * 2.4, { n: 90, seed: tin.seed || 41, box: [x - 240, -80, 420, H + 160], size: 20, speed: .25, kinds: ["sarson", "sarson", "leaf", "jas"] });
};
