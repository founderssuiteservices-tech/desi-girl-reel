"use strict";
// ============================================================ Saari Saari Raat Jaaga engine: 1920x1080 (16:9), song-time based. Base = Diwaana reel / Ang Sang canvas engine.
const W = window.VERT ? 1080 : 1920, H = window.VERT ? 1920 : 1080, TAU = Math.PI * 2;      // window.VERT = the 9:16 reel (reel_real.html)
const CV = document.getElementById("c"); if (CV.width !== W || CV.height !== H) { CV.width = W; CV.height = H; }
const CTX = CV.getContext("2d");
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const P = (s, a, b) => clamp((s - a) / (b - a));
const eOut = x => 1 - Math.pow(1 - x, 3);
const eIn = x => x * x * x;
const eIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eSine = x => -(Math.cos(Math.PI * x) - 1) / 2;
const eExpo = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
const eBack = (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
function hash(n) { let t = Math.imul(n | 0, 0x9E3779B1) >>> 0; t ^= t >>> 15; t = Math.imul(t, 0x85EBCA6B); t ^= t >>> 13; t = Math.imul(t, 0xC2B2AE35); t ^= t >>> 16; return (t >>> 0) / 4294967296; }
function rng(seed) { let k = seed | 0; return () => hash(++k * 7919 + seed * 104729); }
function mk(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
const C = { cream: "#F8E6B4", gold1: "#FFF1C4", gold2: "#F0BE52", gold3: "#B9771F", chalk: "rgba(255,244,214,.92)", paper: "#FBF6EC", ink: "#2A1A0C" };

// ============================================================ images
const IMG = {};
function loadImg(name, src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[name] = im; res(); }; im.onerror = () => rej(new Error("image failed: " + src)); im.src = src; }); }
// missing pictures render as labelled grey placeholders so the edit can be built before the art arrives
function ph(name, w = 800, h = 1200) { const c = mk(w, h), g = c.getContext("2d"); g.fillStyle = "rgba(120,120,130,.85)"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#fff"; g.font = "52px Arial"; g.textAlign = "center"; g.fillText(name, w / 2, h / 2); return c; }
function I(name) { return IMG[name] || (IMG[name] = ph(name)); }

function drawCover(c, img, x, y, w, h, fx = .5, fy = .5, zoom = 1) {
  const s = Math.max(w / img.width, h / img.height) * zoom, sw = w / s, sh = h / s;
  const sx = clamp(fx * img.width - sw / 2, 0, img.width - sw), sy = clamp(fy * img.height - sh / 2, 0, img.height - sh);
  c.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  return { s, sx, sy };
}
// full-frame plate: focus (fx, fy) in image fractions, zoom z (1 = cover)
function plate(c, img, fx = .5, fy = .5, z = 1) { return drawCover(c, img, 0, 0, W, H, fx, fy, z); }
// blurred, enlarged detail of a picture as a soft backdrop (Bairan uses blurred face macros behind its stickers)
const _blurCache = {};
function blurPlate(c, img, fx, fy, z, blur = 26, key = "") {
  const k = key || (img.src || "") + fx + "_" + fy + "_" + z + "_" + blur;
  let b = _blurCache[k];
  if (!b) { b = mk(W / 4, H / 4); const g = b.getContext("2d"); g.filter = `blur(${blur / 4}px)`; drawCover(g, img, -20, -20, W / 4 + 40, H / 4 + 40, fx, fy, z); _blurCache[k] = b; }
  c.drawImage(b, 0, 0, W, H);
}

// ============================================================ camera
function withCam(c, cam, k, fn) {           // cam {z, x, y}: zoom about the frame centre + pan; k = layer depth (parallax)
  const z = 1 + (cam.z - 1) * k;
  c.save(); c.translate(W / 2 + (cam.x || 0) * k, H / 2 + (cam.y || 0) * k); c.scale(z, z); c.translate(-W / 2, -H / 2); fn(); c.restore();
}
function camPath(s, keys) {                 // keys [[t, z, x, y], ...]
  if (s <= keys[0][0]) return { z: keys[0][1], x: keys[0][2], y: keys[0][3] };
  for (let i = 1; i < keys.length; i++) if (s <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], e = eSine((s - a[0]) / (b[0] - a[0]));
    return { z: lerp(a[1], b[1], e), x: lerp(a[2], b[2], e), y: lerp(a[3], b[3], e) };
  }
  const l = keys[keys.length - 1]; return { z: l[1], x: l[2], y: l[3] };
}
// beat punch: zoom kick that decays; bars hit harder than beats
function punch(s, amt = .014) {
  let v = 0;
  for (const b of BEATS) { const d = s - b; if (d >= 0 && d < .4) v += amt * .55 * Math.exp(-d / .09); }
  for (const b of BARS) { const d = s - b; if (d >= 0 && d < .5) v += amt * Math.exp(-d / .12); }
  return v;
}

// ============================================================ stickers
function spr(c, img, x, y, h, o = {}) {      // anchor (ax, ay) of the sprite, default bottom-centre
  const w = h * img.width / img.height;
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.sc !== undefined) c.scale(o.sc, o.sc); if (o.flip) c.scale(-1, 1);
  if (o.al !== undefined) c.globalAlpha *= o.al;
  if (o.sh !== false) { c.shadowColor = o.shc || "rgba(10,8,20,.46)"; c.shadowBlur = o.blur ?? 34; c.shadowOffsetX = o.sx ?? -16; c.shadowOffsetY = o.sy ?? 20; }
  if (o.filter) c.filter = o.filter;
  c.drawImage(img, -w * (o.ax ?? .5), -h * (o.ay ?? 1), w, h);
  c.restore(); return w;
}
function popIn(s, t, d = .3) { const p = P(s, t, t + d); return p <= 0 ? 0 : p >= 1 ? 1 : eBack(p, 2.2); }
// sticker that pops in at t with a gentle idle bob / wobble
function popSpr(c, img, x, y, h, s, t, o = {}) {
  const p = popIn(s, t, o.d || .3); if (p <= 0) return;
  const bob = o.bob === false ? 0 : Math.sin((s - t) * (o.bf || 1.7) + (o.ph || 0)) * (o.ba ?? 7);
  const rot = (o.rot || 0) + (o.wob === false ? 0 : Math.sin((s - t) * 1.3 + (o.ph || 0)) * (o.wa ?? .022));
  spr(c, img, x, y + bob, h, Object.assign({}, o, { sc: p * (o.sc ?? 1), rot }));
}
// sticker that slides in from an offset (dx, dy) and settles
function slideSpr(c, img, x, y, h, s, t, dx, dy, o = {}) {
  const p = P(s, t, t + (o.d || .42)); if (p <= 0) return;
  const e = eOut(p), bob = o.bob === false ? 0 : Math.sin((s - t) * (o.bf || 1.5) + (o.ph || 0)) * (o.ba ?? 6);
  spr(c, img, x + dx * (1 - e), y + dy * (1 - e) + bob, h, o);
}

// ============================================================ paper, backdrops, cards
const paperTex = mk(512, 512); (() => {
  const g = paperTex.getContext("2d"), im = g.createImageData(512, 512), r = rng(41);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - .5) * 46; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); g.globalAlpha = .18; g.strokeStyle = "#fff";
  for (let i = 0; i < 260; i++) { g.lineWidth = .6 + r() * 1.2; g.beginPath(); const x = r() * 512, y = r() * 512, a = r() * TAU, l = 6 + r() * 26; g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1) * l * .5, y + Math.sin(a + 1) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
})();
function texture(c, a = .45) { c.save(); c.globalAlpha = a; c.globalCompositeOperation = "overlay"; for (let y = 0; y < H; y += 512) for (let x = 0; x < W; x += 512) c.drawImage(paperTex, x, y); c.restore(); }
// Bairan-style studio paper: soft pool of light on a flat colour
function studio(c, o = {}) {
  const g = c.createRadialGradient(W * (o.cx ?? .45), H * (o.cy ?? .40), 60, W * .5, H * .5, W * .78);
  g.addColorStop(0, o.c0 || "#A9AFB8"); g.addColorStop(.55, o.c1 || "#828A97"); g.addColorStop(1, o.c2 || "#565E6C");
  c.fillStyle = g; c.fillRect(0, 0, W, H); texture(c, o.tex ?? .45);
}
function polaroid(c, img, cx, cy, w, rot, o = {}) {
  const h = w * 1.2, b = w * .06, bb = w * .22;
  c.save(); c.translate(cx, cy); c.rotate(rot); if (o.sc !== undefined) c.scale(o.sc, o.sc); if (o.al !== undefined) c.globalAlpha *= o.al;
  c.save(); c.shadowColor = "rgba(10,8,20,.45)"; c.shadowBlur = 26; c.shadowOffsetX = -10; c.shadowOffsetY = 16; c.fillStyle = C.paper; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
  const px = -w / 2 + b, py = -h / 2 + b, pw = w - 2 * b, phh = h - b - bb;
  c.save(); c.beginPath(); c.rect(px, py, pw, phh); c.clip();
  if (o.draw) o.draw(c, px, py, pw, phh); else drawCover(c, img, px, py, pw, phh, o.fx, o.fy, o.zoom);
  if (o.tint) { c.fillStyle = o.tint; c.fillRect(px, py, pw, phh); }
  c.restore();
  c.save(); c.globalAlpha *= .35; c.globalCompositeOperation = "multiply"; c.drawImage(paperTex, 0, 0, 256, 256, -w / 2, -h / 2, w, h); c.restore();
  c.restore();
}
function glint(c, x, y, s, a = 1) {
  if (a <= 0 || s <= 0) return;
  c.save(); c.translate(x, y); c.globalAlpha *= a; c.globalCompositeOperation = "lighter";
  const g = c.createRadialGradient(0, 0, 0, 0, 0, s * 1.1); g.addColorStop(0, "rgba(255,248,225,.75)"); g.addColorStop(1, "rgba(255,248,225,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 1.1, 0, TAU); c.fill();
  c.fillStyle = "rgba(255,252,240,.95)"; c.beginPath();
  const k = s * .11; c.moveTo(0, -s * 1.9); c.quadraticCurveTo(k, -k, s * 1.9, 0); c.quadraticCurveTo(k, k, 0, s * 1.9); c.quadraticCurveTo(-k, k, -s * 1.9, 0); c.quadraticCurveTo(-k, -k, 0, -s * 1.9); c.fill();
  c.restore();
}
// floating light motes / sparkles (Bairan's white specks)
function motes(c, s, o = {}) {
  const n = o.n || 40, r = rng(o.seed || 9), box = o.box || [0, 0, W, H];
  c.save(); c.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const x0 = box[0] + r() * box[2], y0 = box[1] + r() * box[3], sp = .25 + r() * .8, ph0 = r() * TAU, sz = (o.size || 5) * (.4 + r() * 1.2);
    const y = box[1] + ((y0 - box[1] - s * 46 * sp) % box[3] + box[3]) % box[3], x = x0 + Math.sin(s * sp + ph0) * 26;
    const a = (o.al ?? .8) * (.35 + .65 * Math.abs(Math.sin(s * (1.2 + sp) + ph0)));
    const g = c.createRadialGradient(x, y, 0, x, y, sz * 2.4); g.addColorStop(0, `rgba(${o.col || "255,246,220"},${a.toFixed(3)})`); g.addColorStop(1, `rgba(${o.col || "255,246,220"},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, sz * 2.4, 0, TAU); c.fill();
  }
  c.restore();
}

// ============================================================ chalk
function chalkPath(c, pts, p, o = {}) {
  if (p <= 0) return;
  let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  const upto = L * clamp(p);
  c.save(); c.lineCap = "round"; c.lineJoin = "round"; if (o.al !== undefined) c.globalAlpha *= o.al;
  for (let pass = 0; pass < 3; pass++) {
    const r = rng((o.seed || 7) + pass * 31), jit = (o.w || 6) * .35;
    c.strokeStyle = pass === 0 ? (o.col || C.chalk) : `rgba(255,248,232,${pass === 1 ? .45 : .25})`;
    c.lineWidth = (o.w || 6) * (pass === 0 ? 1 : .55);
    c.beginPath(); c.moveTo(pts[0][0] + (r() - .5) * jit * pass, pts[0][1] + (r() - .5) * jit * pass);
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      if (acc + seg[i - 1] <= upto) { c.lineTo(pts[i][0] + (r() - .5) * jit * pass, pts[i][1] + (r() - .5) * jit * pass); acc += seg[i - 1]; }
      else { const f = (upto - acc) / seg[i - 1]; c.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); break; }
    }
    c.stroke();
  }
  c.restore();
}
function curvePts(fn, n = 40) { const out = []; for (let i = 0; i <= n; i++) out.push(fn(i / n)); return out; }
// Bairan's scratchy chalk scribbles: a handful of long thin strokes, re-drawn every few frames
function scribbles(c, s, o = {}) {
  const fr = Math.floor(s * (o.rate || 10)), n = o.n || 7, box = o.box || [0, 0, W, H];
  const cols = o.cols || ["255,255,255", "255,214,222", "255,236,170", "214,232,255"];
  c.save(); c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const r = rng(fr * 131 + i * 17 + (o.seed || 3));
    const x = box[0] + r() * box[2], y = box[1] + r() * box[3], a = r() * TAU, l = 160 + r() * 520, bend = (r() - .5) * 260;
    c.strokeStyle = `rgba(${cols[i % cols.length]},${((o.al ?? .5) * (.35 + r() * .65)).toFixed(3)})`; c.lineWidth = 1.2 + r() * 2.6;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 - Math.sin(a) * bend, y + Math.sin(a) * l * .5 + Math.cos(a) * bend, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
  }
  c.restore();
}

// ============================================================ finish
const grainC = mk(512, 512); (() => { const g = grainC.getContext("2d"), im = g.createImageData(512, 512), r = rng(11); for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - .5) * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); })();
const vigC = mk(W, H); (() => { const g = vigC.getContext("2d"), gr = g.createRadialGradient(W / 2, H * .48, H * .46, W / 2, H / 2, H * 1.06); gr.addColorStop(0, "rgba(20,10,6,0)"); gr.addColorStop(1, "rgba(20,10,6,.32)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); })();
function finish(c, s) {
  const f = Math.round(s * 30);
  c.drawImage(vigC, 0, 0);
  c.save(); c.globalAlpha = .06; c.globalCompositeOperation = "overlay"; const ox = Math.floor(hash(f * 3 + 1) * 512), oy = Math.floor(hash(f * 3 + 2) * 512); for (let y = -oy; y < H; y += 512) for (let x = -ox; x < W; x += 512) c.drawImage(grainC, x, y); c.restore();
}
