"use strict";
// ============================================================ Desi Girl (Darsh x Shoonya) - sample 0 .. 36 s, Bairan type.
// Grammar from the frame-by-frame Bairan breakdown (NOTES.md): slow title with two heads at the edges -> flower rises in 0.2 s -> punch-in ->
// flower becomes a halo behind the small boy -> whip to him + thought cloud -> flower flies into the lens (hidden cut) -> she drops in from the top ->
// one tilt down her braid to her feet and on to him -> stickers slide out from BEHIND his head (one right, two left) -> pop-outs on the riff ->
// still characters while the whole background switches -> sticker grows into the backdrop -> eye band cycling 0.1 s pictures -> film gate.
// Hook also borrows the Sajani reference: dancing girl on a red sheet with giant condensed type behind her.
const T = { title: 0, flower: 7.875, punch: 8.5, halo: 9.375, whip: 9.75, riff1: 10.5, girl1: 12.0, zulf: 13.5, alag: 15.0, riff2: 16.5, girl2: 18.0, saree: 19.5,
  gajab: 21.0, riff3: 22.5, drop: 24.0, h_saree: 25.5, h_gajab: 27.0, nana1: 28.5, h_zulf: 30.0, h_eyes: 31.5, h_alag: 33.0, nana2: 34.5 };
const BG_SAND = { c0: "#F5E8CF", c1: "#DEC59E", c2: "#A88962" };
const BG_STONE = { c0: "#E2DACE", c1: "#B7AD9F", c2: "#786F64" };
const BG_CRIMSON = { c0: "#DA2C3D", c1: "#B4162B", c2: "#6B0A1C" };
const BG_NAVY = { c0: "#3C4688", c1: "#272D65", c2: "#12153B" };
const BG_AMBER = { c0: "#F3BC78", c1: "#DB8B45", c2: "#8F4C20" };
// v2 look = the client's mood board: candle-lit haveli, dark warm walls, near-black navy + antique gold (v1 look is in scenes_v1.js)
const BG_UMBER = { c0: "#8E6039", c1: "#573622", c2: "#1E110A" };
const BG_SLATE = { c0: "#4A5652", c1: "#2A3331", c2: "#0E1413" };
const BG_MAROON = { c0: "#8C2631", c1: "#58121B", c2: "#22060A" };
const BG_GOLD = { c0: "#E8BC74", c1: "#B9813A", c2: "#5C3411" };
const BG_SEPIA = { c0: "#D8BE92", c1: "#AB8A5C", c2: "#57401F" };
const GOLD = "#EBC98F";
const CREAM = "#F7E8C9";
const has = n => IMG[n] instanceof HTMLImageElement;
// ------------------------------------------------------------ two versions of her: drawn (film.html) / realistic photos + Flow clips of her moving (film_real.html)
const REAL = window.VARIANT === "real";
// raw-picture points the shots hang on, per version: point between her eyes, eye spacing factor, eye-strip crop, hair sweep path (start, face, into the black)
const HP = REAL ? { eye: [793, 383], faceK: 1.358, crop: [631, 318, 325, 130], hair: [[540, 640], [790, 450], [370, 600]], macro: [2.45, 2.65], push: 2.2 }      // macro / push kept gentler: the clips are 720p
                : { eye: [820, 385], faceK: 1, crop: [600, 296, 440, 176], hair: [[250, 600], [730, 360], [400, 560]], macro: [3.0, 3.3], push: 2.7 };
// moving shots (user, 26 Nov: "moving shots like in Sajani ... small clips on Flow"): song time a..b plays clip time off.. at real speed
const CU = (name, a, b, off = 0, rate = 1) => (REAL && FT[name]) ? useFoot(name, a, b, off, rate) : null;
// v3 (user, 26 Nov, after the first realistic render): no clips of her dancing - photos there instead. Clips stay only on "Na Na Na Na" (spin),
// "Zulfein hain Kaali" (hair) and "Aankhein" (eyes). The clips "pose", "thumka" and "dance" are still baked in footage/ but are not used.
const HAIR_CLIP = "hair";      // the cleaned copy footage/hair_s (work/hair_bake.py) is NOT used: the user, 2 Dec: "not hair clip" - the client's 0:31 grain note is the face of "Aankhein" (H6)
const FACE_CLIP = FT.face_s ? "face_s" : "face";      // 2 Dec, client: "0:31 - grains on the girl's face"; the user: "he wants a clear girl face, there are wrinkles" -> the face clip with the worm texture taken off her skin (work/face_bake.py)
const CL = { pose1: null, pose2: null, thumka: null, eyes1: null, dance1: null, dance2: null, dance3: null,
  spin: CU("spin", 28.5, 30.0, .5), hair: CU(HAIR_CLIP, 30.0, 31.5, .4), eyes2: CU(FACE_CLIP, 31.5, 33.0, 1.9),
  spin2: CU("spin", 34.5, 36.0, 2.35) };      // second "Na Na Na Na": the end of the same turn - she comes round to face us, laughing
function her(c, u, s, still, x, base, h, o = {}) { if (u) footSpr(c, u, s, x, base, h, Object.assign({ still }, o)); else spr(c, I(still), x, base, h, o); }
const TONE = [undefined, "grayscale(1) sepia(1) hue-rotate(175deg) saturate(2.6) brightness(1.08)", undefined, "grayscale(1) sepia(.85) saturate(1.5) brightness(1.05)"];   // Sajani: the dancer toned ice-blue / gold on a beat
const put = (c, name, x, y, h, o) => spr(c, I(name), x, y, h, o);
const BUF_S = mk(W, H);

// ------------------------------------------------------------ backdrops
// dusk sky in the poster's colours: watercolour washes on paper with gold flecks (painted once in code; a generated plate "sky" would replace it)
const SKYC = mk(2200, 1240); let _skyDone = false;
function buildSky() {
  const g = SKYC.getContext("2d"), w = 2200, h = 1240, r = rng(77);
  const lg = g.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, "#4E3230"); lg.addColorStop(.36, "#A4633F"); lg.addColorStop(.66, "#E3A765"); lg.addColorStop(.88, "#F8DCA6"); lg.addColorStop(1, "#FBE9C4"); g.fillStyle = lg; g.fillRect(0, 0, w, h);
  const cols = ["96,52,44", "168,96,60", "236,170,110", "250,216,160", "70,40,40", "214,140,96"];
  for (let i = 0; i < 54; i++) {
    const x = r() * w, y = r() * h, rad = 130 + r() * 420, col = cols[Math.floor(r() * cols.length)], a = .03 + r() * .07;
    const rg = g.createRadialGradient(x, y, rad * .1, x, y, rad); rg.addColorStop(0, `rgba(${col},${a})`); rg.addColorStop(.7, `rgba(${col},${a * .6})`); rg.addColorStop(1, `rgba(${col},0)`);
    g.save(); g.translate(x, y); g.rotate(r() * 3); g.scale(1 + r() * .8, .5 + r() * .5); g.translate(-x, -y); g.fillStyle = rg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); g.restore();
  }
  g.save(); g.globalAlpha = .5; g.globalCompositeOperation = "overlay"; for (let y = 0; y < h; y += 512) for (let x = 0; x < w; x += 512) g.drawImage(paperTex, x, y); g.restore();
  for (let i = 0; i < 280; i++) { const x = r() * w, y = r() * h, q = .8 + r() * r() * 5; g.fillStyle = `rgba(${r() < .7 ? "232,188,110" : "250,226,170"},${(.22 + r() * .5).toFixed(2)})`; g.beginPath(); g.ellipse(x, y, q, q * (.6 + r() * .6), r() * 3, 0, TAU); g.fill(); }
}
function sky(c) {
  if (has("sky")) { platePaint(c, I("sky"), { bleed: 1.14 }); return; }
  if (!_skyDone) { buildSky(); _skyDone = true; }
  c.drawImage(SKYC, (W - 2200) / 2, (H - 1240) / 2);
}
function bgPlate(c, name, o = {}) { if (has(name)) platePaint(c, I(name), { bleed: o.bleed || 1.12, fx: o.fx, fy: o.fy }); else sky(c); }
// paper clouds: real hand-cut paper (p_cloud1..4)
function cloud(c, k, x, y, w, o = {}) {
  const im = IMG["p_cloud" + k];
  if (!(im instanceof HTMLImageElement)) { paperCloud(c, x, y, w, o); return; }
  const sc = o.sc ?? 1;
  spr(c, im, x, y, w * im.height / im.width, { ax: .5, ay: .5, rot: o.rot || 0, sc, al: o.al ?? 1, blur: 26, sx: -8, sy: 14, flip: o.flip });
  if (o.inside) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(sc, sc); o.inside(c, w); c.restore(); }
}
function skyClouds(c, s, k = 1) {
  cloud(c, 2, 440 - s * 9 * k, 240, 460); cloud(c, 3, 1500 + s * 8 * k, 190, 320, { rot: .04 }); cloud(c, 1, 1200 + s * 5 * k, 910, 520, { flip: 1 });
  cloud(c, 4, 300 - s * 5 * k, 840, 260, { rot: -.05 });
}
// the two singers' heads at the frame edges (the poster's set-up; Bairan opens the same way with two half faces).
// The pictures are cut by their own outer / top / bottom edges, so those always stay outside the frame.
function edges(c, dxL, dxR, k = 1.25, y = -100, o = {}) {
  spr(c, I("edgeL"), -60 + dxL, y, 1024 * k, { ax: 0, ay: 0, blur: 50, sx: 16, al: o.al });
  spr(c, I("edgeR"), W + 60 + dxR, y, 1024 * k, { ax: 1, ay: 0, blur: 50, sx: -16, al: o.al });
}

// ------------------------------------------------------------ the poster's title lettering: Wide Latin, slanted, maroon body with gold stripes, echo lines above
const _lock = {};
function lockCanvas(size) {
  if (_lock[size]) return _lock[size];
  const K = .26, m = mk(8, 8).getContext("2d"); m.font = `${size}px "WideLatin"`;
  const tw = m.measureText("DESI GIRL").width, pad = size * .6, cw = Math.ceil(tw + pad * 2 + size * .5), ch = Math.ceil(size * 1.75 + pad), bx = pad, by = ch - pad * .75;
  const cv = mk(cw, ch), g = cv.getContext("2d"), f = mk(cw, ch), fg = f.getContext("2d");
  const setup = q => { q.setTransform(1, 0, -K, 1, K * by, 0); q.font = `${size}px "WideLatin"`; q.textBaseline = "alphabetic"; q.lineJoin = "round"; };
  setup(g);
  for (let i = 3; i >= 1; i--) { g.strokeStyle = `rgba(236,190,132,${(.85 - i * .2).toFixed(2)})`; g.lineWidth = size * .02; g.strokeText("DESI GIRL", bx - i * size * .028, by - i * size * .085); }
  const n = Math.max(3, Math.round(size * .1)); g.fillStyle = "#5E0A35";
  for (let i = n; i >= 1; i--) g.fillText("DESI GIRL", bx + i * .9, by + i);
  setup(fg); fg.fillStyle = "#EDBE84"; fg.fillText("DESI GIRL", bx, by);
  fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = "source-atop"; fg.fillStyle = "#8A1050";
  const top = by - size * .76, per = size * .105;
  for (let y = top + per * .55; y < by - size * .26; y += per) fg.fillRect(0, y, cw, per * .46);
  fg.fillRect(0, by - size * .26, cw, size * .4);
  fg.globalCompositeOperation = "source-over"; setup(fg); fg.strokeStyle = "#8A1050"; fg.lineWidth = size * .03; fg.strokeText("DESI GIRL", bx, by);
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(f, 0, 0);
  return _lock[size] = { cv, cx: bx + tw / 2 + K * size * .36, cy: by - size * .36 };
}
function lockup(c, x, y, size, o = {}) {
  const L = lockCanvas(size), sc = o.sc ?? 1; if ((o.al ?? 1) <= 0) return;
  c.save(); c.translate(x, y); c.scale(sc, sc); if (o.rot) c.rotate(o.rot); c.globalAlpha *= o.al ?? 1;
  c.shadowColor = "rgba(30,6,30,.5)"; c.shadowBlur = size * .22; c.shadowOffsetX = -size * .04; c.shadowOffsetY = size * .09;
  c.drawImage(L.cv, -L.cx, -L.cy); c.restore();
}
function nameTag(c, str, x, y, size, a, align = "center") {
  if (a <= 0) return;
  c.save(); c.globalAlpha *= a; c.font = `${size}px "WideLatin"`; c.textAlign = align; c.textBaseline = "alphabetic"; c.lineJoin = "round";
  c.shadowColor = "rgba(20,6,20,.7)"; c.shadowBlur = size * .5; c.shadowOffsetY = size * .1;
  c.strokeStyle = "#3F2210"; c.lineWidth = size * .16; c.strokeText(str, x, y); c.shadowColor = "transparent"; c.fillStyle = "#E6BC72"; c.fillText(str, x, y); c.restore();
}
// giant condensed word (Sajani reference), fitted to a width; solid cream or hollow
const _gs = {};
function gothic(c, str, x, base, w, o = {}) {
  const k = str + "_" + w; if (!_gs[k]) { c.save(); c.font = '1000px "Gothic"'; _gs[k] = 1000 * w / c.measureText(str).width; c.restore(); }
  const size = _gs[k];
  c.save(); if (o.al !== undefined) c.globalAlpha *= o.al; c.font = `${size}px "Gothic"`; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
  if (o.hollow) { c.strokeStyle = o.col || CREAM; c.lineWidth = o.lw || size * .014; c.strokeText(str, x, base); }
  else { c.shadowColor = o.shc || "rgba(40,0,8,.42)"; c.shadowBlur = 30; c.shadowOffsetX = -10; c.shadowOffsetY = 14; c.fillStyle = o.col || CREAM; c.fillText(str, x, base); }
  c.restore(); return size;
}

// ------------------------------------------------------------ prints
// a strip of her eyes torn out of her portrait (Bairan's cut-out eyes sticker), with a small lotus stuck on its corner
function eyeSticker(c, cx, cy, w, rot, o = {}) {
  const h = w * .40;
  photoPrint(c, cx, cy, w, h, rot, (g, x, y, ww, hh) => {
    g.fillStyle = "#E2AD86"; g.fillRect(x, y, ww, hh);
    const im = I("her_face"), k = im._k || 1, m = (typeof META !== "undefined" && META.her_face) || { off: [0, 0] };
    g.imageSmoothingQuality = "high"; g.drawImage(im, (HP.crop[0] - m.off[0]) * k, (HP.crop[1] - m.off[1]) * k, HP.crop[2] * k, HP.crop[3] * k, x, y, ww, hh);
  }, { rim: w * .028, seed: o.seed || 3, sc: o.sc, al: o.al });
  c.save(); c.translate(cx, cy); c.rotate(rot); if (o.sc !== undefined) c.scale(o.sc, o.sc); if (o.al !== undefined) c.globalAlpha *= o.al;
  spr(c, I("lotus"), -w * .47, -h * .44, w * .2, { ax: .5, ay: .5, rot: -.4, blur: 10, sx: -4, sy: 6 });
  if (has("p_tikka")) spr(c, I("p_tikka"), w * .46, h * .42, w * .2, { ax: .5, ay: .5, rot: .5, blur: 10, sx: -4, sy: 6 });
  c.restore();
}
// instant photo of one of her details (hand-cut rim, wide bottom border)
function snap(c, name, cx, cy, w, rot, o = {}) { photoPrint(c, cx, cy, w, w * .86, rot, cov(name, o.fx ?? .5, o.fy ?? .5, o.z || 1), { foot: w * .18, rim: w * .05, seed: o.seed || 2, sc: o.sc, al: o.al }); }
function sparkle(c, s, t, pts, size = 16, life = .5) { const d = s - t; if (d < 0 || d > life) return; pts.forEach(([x, y, k], i) => { const q = clamp((d - i * .04) / (life - .1)); if (q > 0 && q < 1) glint(c, x, y, size * (k || 1) * Math.sin(Math.PI * q), .95); }); }

// ============================================================ 01  0 - 7.875  title: dusk sky, paper clouds, the two heads close in from the edges
function sh01(c, s) {
  const cam = look(s, [[0, 1.0, 960, 540], [7.9, 1.07, 960, 528]]);
  withLook(c, cam, .3, () => sky(c));
  withLook(c, cam, .55, () => skyClouds(c, s));
  const sa = P(s, .7, 1.4) * (1 - P(s, 5.8, 6.8)); if (sa > 0) scribbles(c, s, { n: 6, al: .3 * sa, rate: 8, seed: 5 });
  withLook(c, cam, .8, () => {
    const p = popIn(s, .34, .45); if (p > 0) cloud(c, 1, 960, 520, 1060, { sc: p, rot: Math.sin(s * .8) * .008 });
    const a = P(s, .6, 1.05); lockup(c, 960, 500 + (1 - eOut(a)) * 26, 84, { al: eOut(a) });
    const b = P(s, 1.3, 1.8); nameTag(c, "DARSH", 950 - 40, 606, 25, b, "right"); nameTag(c, "×", 960, 604, 22, b); nameTag(c, "SHOONYA", 970 + 40, 606, 25, b, "left");
  });
  const pl = eSine(P(s, 1.4, 6.5)), pr = eSine(P(s, 2.7, 7.0));
  withLook(c, cam, 1.15, () => edges(c, lerp(-720, 0, pl), lerp(780, 0, pr)));
  motes(c, s, { n: 26, seed: 5, al: .45 });
}

// ============================================================ 02  7.875 - 12.0  the flower: rise (0.2 s) -> punch-in -> halo behind the small boy -> whip to him + thought cloud -> into the lens
const RIFF1 = [10.50, 10.91, 11.21, 11.44], RIFF1P = ["p_jhumka", "p_bangles", "p_payal", "p_tikka"];
function sh02(c, s) {
  const t = T.flower; let cam;
  if (s < T.punch) cam = { z: 1 + (s - t) * .03, x: 960, y: 540 };
  else if (s < T.whip) { const q = eOut(P(s, T.punch, T.punch + .08)); cam = { z: lerp(1.02, 1.62, q) * (1 + (s - T.punch) * .025), x: lerp(960, 830, q), y: lerp(540, 560, q) }; }
  else { const q = eIO(P(s, T.whip, T.whip + .17)); cam = { z: lerp(1.66, 2.33, q) * (1 + (s - T.whip) * .012), x: lerp(830, 800, q), y: lerp(560, 665, q) }; }
  withLook(c, cam, .25, () => sky(c));
  withLook(c, cam, .5, () => skyClouds(c, s + 20));
  // lotus path (design px)
  const rise = eOut(P(s, t, t + .2)), hq = eOut(P(s, T.halo, T.halo + .07)), dq = eOut(P(s, T.riff1, T.riff1 + .1)), zq = eIn(P(s, 11.62, 12.0));
  let lx = lerp(960, 760, hq), ly = lerp(lerp(1360, 560, rise), 545, hq), lh = lerp(380, 330, hq);
  lx = lerp(lx, 560, dq); ly = lerp(ly, 610, dq); lh = lerp(lh, 150, dq);
  lx = lerp(lx, cam.x, zq); ly = lerp(ly, cam.y, zq); lh *= 1 + zq * 15;
  const lrot = (s - t) * .22 + dq * .8 + zq * .5;
  const drift = (s - t) * 34, out = eIn(P(s, T.whip, T.whip + .15)) * 900;
  withLook(c, cam, 1, () => {
    if (zq <= 0) spr(c, I("lotus"), lx, ly, lh, { ax: .5, ay: .5, rot: lrot, blur: 30 });
    // the small boy, standing in front of the flower (it sits behind his head like a halo)
    const bq = eOut(P(s, T.halo + .02, T.halo + .16)); if (bq > 0) put(c, REAL && has("boy_look") ? "boy_look" : "boy_think", 760, 902 + (1 - bq) * 260, 430, { blur: 22 });
    // thought cloud + the ornaments he is thinking of, one per note of the riff
    if (s > T.whip + .1) {
      for (let i = 0; i < 3; i++) { const q = popIn(s, T.whip + .12 + i * .05, .18); if (q > 0) cloud(c, 4 - (i % 2), 842 + i * 24, 566 - i * 17, (18 + i * 11) * q, { rot: i * .5 }); }
      const p = popIn(s, T.whip + .26, .3);
      if (p > 0) cloud(c, 2, 962, 492, 210, { sc: p, rot: -.03 + Math.sin(s * 1.2) * .012, inside: (g, w) => {
        let k = -1; RIFF1.forEach((x, i) => { if (s >= x) k = i; }); if (k < 0) return;
        const q = popIn(s, RIFF1[k], .13), im = I(RIFF1P[k]); spr(g, im, 0, 4, w * .36, { ax: .5, ay: .5, sc: q, rot: (k % 2 ? .12 : -.1), blur: 6, sx: -2, sy: 3 });
      } });
    }
  });
  // the two big heads: apart on the rise, the right one leaves the frame at the punch-in, the left one on the whip
  withLook(c, cam, 1.08, () => {
    spr(c, I("edgeL"), -120 - drift - out, -330, 1024 * 1.7, { ax: 0, ay: 0, blur: 60, sx: 18 });
    if (s < T.whip) spr(c, I("edgeR"), W + 120 + drift + (s >= T.punch ? 420 : 0), -330, 1024 * 1.7, { ax: 1, ay: 0, blur: 60, sx: -18 });
  });
  if (zq > 0) withLook(c, cam, 1, () => spr(c, I("lotus"), lx, ly, lh, { ax: .5, ay: .5, rot: lrot, sh: false }));
  motes(c, s, { n: 20, seed: 8, al: .4 });
}

// ============================================================ 03  12.0 - 13.5  "Desi Girl": she drops in from the top, a stack of photos of her behind her swaps sides on "-si"
function sh03(c, s) {
  const t = T.girl1, g = WT(0, 1), cam = look(s, [[t, 1.0, 960, 540], [13.5, 1.06, 960, 522]]);
  const pz = s >= g ? 1 + .035 * Math.exp(-(s - g) / .12) : 1;
  withLook(c, cam, .2, () => { if (has("jaali")) { softPlate(c, "jaali", .5, .5, 1.02, 7, "ja3"); wash(c, "rgba(255,228,186,.16)", "soft-light"); } else paperBG(c, BG_SAND); });
  const d = eOut(P(s, t, t + .22)), dy = (1 - d) * -1500, sw = eIO(P(s, 12.40, 12.54));
  withLook(c, cam, .7, () => {
    const x = lerp(1450, 440, sw), y = 520 + dy * .85 + Math.sin(s * 1.4) * 5;
    snap(c, "cu3", x + 70, y + 90, 330, .2, { seed: 5 }); snap(c, "cu2", x - 60, y + 20, 340, -.12, { seed: 4 }); snap(c, "cu1", x + 10, y - 70, 360, .05, { seed: 3, fy: .45 });
  });
  withLook(c, { z: cam.z * pz, x: cam.x, y: cam.y }, 1, () => her(c, CL.pose1, s, "her_pose", 930, 2090 + dy, 2000, { blur: 50 }));
  sparkle(c, s, g, [[934, 160, 1.2], [880, 292], [936, 462, 1.3], [1010, 300, .8], [934, 808, 1.2], [868, 860]], 17, .55);
  const f = 1 - P(s, t, t + .1); if (f > 0) { c.fillStyle = `rgba(255,206,140,${(f * .85).toFixed(3)})`; c.fillRect(0, 0, W, H); }
  petals(c, s, { n: 10, seed: 4, kinds: ["jas", "rose"], size: 11, speed: .7 });
}

// ============================================================ 04  13.5 - 18.0  "Zulfein hain Kaali": one tilt down her braid to her feet ... and on down to him.
// "Sabse Alag": her eyes slide out from behind his head on the right, then two prints on the left; the riff pops a photo on each note.
const RIFF2 = [[16.47, 1, "cu3"], [16.88, -1, "cu4"], [17.14, 1, "cu5"], [17.27, -1, "cu6"]];
function boyBlock(c, s) {
  const a1 = eOut(P(s, 15.04, 15.46)), a2 = eIO(P(s, 15.70, 15.87)), a3 = eIO(P(s, 16.44, 16.80));
  const z = lerp(lerp(1, 1.42, a1), 1.0, a3), lx = lerp(lerp(lerp(960, 1160, a1), 760, a2), 960, a3), ly = lerp(lerp(540, 430, a1), 540, a3);
  withLook(c, { z, x: lx, y: ly }, 1, () => {
    // behind him: stickers come out from behind his head
    const r1 = eOut(P(s, 15.04, 15.25)) * (1 - eIn(P(s, 15.60, 15.70)));
    if (r1 > 0) eyeSticker(c, lerp(1080, 1500, r1), lerp(430, 400, r1), 520, lerp(.3, .05, r1) + Math.sin(s * 2) * .008, { sc: lerp(.6, 1, r1), seed: 3 });
    const l1 = eOut(P(s, 15.72, 15.89)) * (1 - eIn(P(s, 16.36, 16.46))), l2 = eOut(P(s, 15.76, 15.93)) * (1 - eIn(P(s, 16.36, 16.46)));
    if (l2 > 0) photoPrint(c, lerp(930, 430, l2), lerp(480, 590, l2), 460, 190, lerp(-.2, .07, l2), cov("eya2"), { rim: 12, seed: 8, sc: lerp(.6, 1, l2) });
    if (l1 > 0) snap(c, "cu2", lerp(930, 475, l1), lerp(400, 290, l1), 330, lerp(.25, -.14, l1), { seed: 6, sc: lerp(.6, 1, l1) });
    RIFF2.forEach(([t0, side, nm], i) => {
      const nxt = RIFF2.slice(i + 1).find(r => r[1] === side), t1 = nxt ? nxt[0] - .03 : 17.72;
      const p = eBack(P(s, t0, t0 + .15), 1.6) * (1 - eIn(P(s, t1, t1 + .1))); if (s < t0 || p <= 0) return;
      snap(c, nm, lerp(960 + side * 230, 960 + side * (525 + (i > 1 ? 30 : 0)), p), lerp(640, i > 1 ? 520 : 600, p), 340, side * lerp(.5, .16, p), { seed: 10 + i, sc: lerp(.5, 1, p) });
    });
    const nm = s >= 15.10 && s < 15.70 ? "boy_think_r" : s >= 15.78 && s < 16.44 ? "boy_think_l" : "boy_think";
    if (REAL && has("boy_look")) {      // realistic version: he is only ever seen from behind (as on the poster) - he turns towards whatever slides out
      let side = s >= 15.78 && s < 16.44 ? -1 : 1; RIFF2.forEach(r => { if (s >= r[0]) side = r[1]; }); if (s >= 17.72) side = 1;
      at(c, "boy_look", 500, 560, 980 + Math.sin(s * .9) * 3, 380, 1.18, { blur: 44, flip: side < 0 });
    } else at(c, nm, 549, 425, 1000 + Math.sin(s * .9) * 3, 426, 1.066, { blur: 44 });
  });
}
// realistic v4 (client, 26 Nov: "keep only girl hair part as this part shows top to bottom"): "Zulfein hain Kaali" shows ONLY her hair -
// two full-frame hair photographs, a slow move along the hair, a cut on "hain" - then one push down to him. No tilt down her body to her feet.
function sh04hair(c, s) {
  const cut = WT(1, 1), p = eIO(P(s, 14.72, 15.0)), two = s >= cut && has("hairp2");
  paperBG(c, BG_UMBER);
  if (p < 1) {
    c.save(); c.translate(0, -p * (H + 60)); c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.imageSmoothingQuality = "high";
    if (two) { const q = P(s, cut, 15.0); drawCover(c, I("hairp2"), -30, -20, W + 60, H + 40, lerp(HAIR2[0], HAIR2[1], q), HAIR2[2], lerp(HAIR2[3], HAIR2[4], q)); }
    else { const q = P(s, 13.5, has("hairp2") ? cut : 15.0); drawCover(c, I("hairp1"), -30, -20, W + 60, H + 40, HAIR1[0], lerp(HAIR1[1], HAIR1[2], eSine(q)), lerp(HAIR1[3], HAIR1[4], q)); }
    wash(c, "rgba(255,170,90,.10)", "soft-light");
    c.restore();
  }
  if (p > 0) { c.save(); c.translate(0, (1 - p) * (H + 60)); boyBlock(c, s); c.restore(); }
  if (s < 14.72) { petals(c, s, { n: 9, seed: 6, kinds: ["jas"], size: 10, speed: .7 }); glitchBars(c, s, cut, .07, { seed: 14, span: 240 }); whiteFlash(c, s, cut, .08, .35); }
}
const HAIR1 = [.5, .64, .42, 1.16, 1.26], HAIR2 = [.44, .50, .16, 1.04, 1.10];      // plate 1: fx, fy from..to, zoom from..to | plate 2: fx from..to, fy, zoom from..to
function sh04(c, s) {
  if (REAL && has("hairp1")) { sh04hair(c, s); return; }
  const cy = s < 14.72 ? lerp(560, 1900, eSine(P(s, 13.5, 14.55))) : lerp(1900, 3330, eIO(P(s, 14.72, 15.0)));
  paperBG(c, BG_UMBER);
  if (cy < 3000) {
    c.save(); c.translate(0, 540 - cy);
    if (has("p_gajra")) spr(c, I("p_gajra"), 1420, 1180, 300, { ax: .5, ay: .5, rot: .2 + Math.sin(s) * .03 });
    if (has("p_payal")) spr(c, I("p_payal"), 500, 2110, 250, { ax: .5, ay: .5, rot: -.15 + Math.sin(s * 1.2) * .03 });
    put(c, "her_back", 960, 2340, 2300, { blur: 46 });
    c.restore();
    sparkle(c, s, WT(1, 2), [[900, 925], [1010, 930], [956, 880, .8]], 15, .5);
  }
  if (cy > 2260) { c.save(); c.translate(0, 3330 - cy); boyBlock(c, s); c.restore(); }
  petals(c, s, { n: 12, seed: 6, kinds: ["jas"], size: 10, speed: .8 });
}

// ============================================================ 06  18.0 - 21.0  "Desi Girl": the poster - she between the two of them. "Pehne jab Saree": nobody moves, the world behind them switches
const SW6 = [19.50, 19.875, 20.08, 20.31, 20.50, 20.69, 20.875];
// the two singers from behind: small in the bottom corners - they watch her, they never cover her (user, 26 Nov)
function boysBack(c, slide = 0, h = 800) {
  put(c, "boyA_back", 200 - slide, 1150, h, { blur: 44, sx: 14 });
  put(c, "boyB_back", 1722 + slide, 1150, h, { blur: 44, sx: -14 });
}
function trio(c, s, t, cam, o = {}) {      // her in the middle (rises on "-si"), the two men from behind at the edges (slide in on "De-")
  const b = eOut(P(s, t + .02, t + .24)), h = eOut(P(s, t + .40, t + .60));
  withLook(c, cam, 1, () => { if (h > 0) her(c, CL.pose2, s, "her_pose", 960, 1220 + (1 - h) * 1300, 1150, { sc: o.pulse || 1, blur: 40 }); });
  withLook(c, cam, 1.22, () => boysBack(c, (1 - b) * 700));
}
function sarBG(c, k, z = 1) { const im = I("sar" + (k % 6 + 1)); c.save(); c.filter = "sepia(.22) saturate(.94) brightness(.92)"; c.imageSmoothingQuality = "high"; drawCover(c, im, -70, -40, W + 140, H + 80, .5, .34, z); c.restore(); }
function sh06(c, s) {
  const t = T.girl2, cam = look(s, [[t, 1.0, 960, 540], [21.0, 1.07, 960, 522]]);
  let k = -1; SW6.forEach((x, i) => { if (s >= x) k = i; });
  withLook(c, cam, .3, () => { if (k < 0 || k === 6) bgPlate(c, "jharokha"); else sarBG(c, k); });
  const pulse = k >= 0 ? 1 + .022 * Math.exp(-(s - SW6[k]) / .06) : 1;
  trio(c, s, t, cam, { pulse });
  SW6.forEach((x, i) => glitchBars(c, s, x, .08, { seed: 20 + i, span: 240 }));
  sparkle(c, s, WT(3, 1), [[962, 150, 1.2], [925, 228], [964, 330, 1.2], [1000, 232, .8], [962, 530, 1.1]], 15, .5);
  petalBurst(c, s, WT(3, 1), 960, 400, { n: 16, kinds: ["sarson", "rose", "jas"], v: 620, size: 13 });
  motes(c, s, { n: 14, seed: 12, al: .35 });
}

// ============================================================ 08  21.0 - 22.5  "Lagti Gajab": she strikes a pose, the frame flips negative on "Gajab", her ornaments pop round her
const PROPS8 = [["p_jhumka", 21.36, 500, 330, 270, -.12], ["p_bangles", 21.55, 1540, 380, 250, .12], ["p_payal", 21.74, 560, 810, 220, .1], ["p_tikka", 21.90, 1550, 780, 260, -.1]];
function sh08(c, s) {
  const t = T.gajab, cam = look(s, [[t, 1.03, 960, 560], [22.5, 1.1, 960, 524]]), p = eOut(P(s, t, t + .1)), g = WT(5, 1);
  withLook(c, cam, .2, () => { if (has("haveli")) { c.save(); c.translate(96, 0); softPlate(c, "haveli", 0, .5, 1.3, 3, "hv8"); c.restore(); wash(c, "rgba(24,12,6,.18)", "multiply"); } else paperBG(c, BG_UMBER); });
  withLook(c, cam, .6, () => PROPS8.forEach(([n, t0, x, y, h, r], i) => popSpr(c, I(n), x, y, h, s, t0, { ax: .5, ay: .5, rot: r, ph: i, d: .18 })));
  withLook(c, cam, 1, () => her(c, CL.thumka, s, REAL && has("her_jhumka") ? "her_jhumka" : "dance_c", 960, 1076, 1040, { sc: lerp(1.1, 1, p) * (s >= g ? 1 + .04 * Math.exp(-(s - g) / .1) : 1), blur: 44 }));
  negFlash(c, s, g, .07); negFlash(c, s, g + .07, .05, { band: .55, seed: 7 });
  sparkle(c, s, g + .12, REAL && has("her_jhumka") ? [[1002, 206, 1.2], [955, 336, 1.2], [960, 520, 1.2], [890, 150]] : [[975, 130, 1.3], [935, 215], [1010, 215], [975, 330, 1.2], [960, 520, 1.2]], 18, .6);
}

// ============================================================ 09  22.5 - 24.0  the riff: straight into her eyes, strip glitches closing in, white on the drop
// realistic v4 (client, 26 Nov: "agar kuch style Bairi Piya gaane ka use kar sakte ho to wo bhi mix up karlo"): the riff as a Bairi Piya quote -
// her eyes are a red paper strip that stays in place while the world behind it changes on every note; her ornaments take their places round it
// (tikka above, jhumkas at the sides, nath below); 4- and 8-point stars and pink lotus corners as in that video. The eyes move: they are her eyes clip.
const RIFF3 = [22.53, 22.94, 23.14, 23.26, 23.50, 23.69, 23.83];
const EYE_U = CU("face", 22.5, 24.0, .1);
const STRIP = mk(840, 258), NIGHT = { c0: "#2C4A40", c1: "#132620", c2: "#050D0A" };
function star(c, x, y, r, n = 4, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); if (o.al !== undefined) c.globalAlpha *= o.al; c.fillStyle = o.col || "#F6E3B4"; c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * (o.inner ?? .2) : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  c.closePath(); c.fill(); c.restore();
}
function redStrip(c, s, cx, cy, w, o = {}) {      // window of the eyes clip (clip px 505,391 840x258: brows, eyes, bindi - ends where her hair ends), inked dark on red paper
  const g = STRIP.getContext("2d"), SW = 840, SH = 258, X0 = 505, Y0 = 391, h = w * SH / SW;
  g.save(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, SW, SH); g.imageSmoothingQuality = "high";
  g.filter = "grayscale(1) contrast(1.4) brightness(1.1)";
  const F = EYE_U && FT.face, i = F ? footIdx(EYE_U, clamp(s, EYE_U.a, EYE_U.b - 1e-3)) : -1, im = F && F.im[i] && F.im[i]._ok ? F.im[i] : null;
  if (im) { const k = im.width / F.m.w; g.drawImage(im, X0 * k, Y0 * k, SW * k, SH * k, 0, 0, SW, SH); }
  else if (has("her_face")) { const im2 = I("her_face"), k = im2._k || 1, m = (typeof META !== "undefined" && META.her_face) || { off: [0, 0] }, r = 2.2;      // clip px = raw px * 2.2 + (-784.8, -323)
    g.drawImage(im2, ((X0 + 784.8) / r - m.off[0]) * k, ((Y0 + 323) / r - m.off[1]) * k, SW / r * k, SH / r * k, 0, 0, SW, SH); }
  g.filter = "none"; g.globalCompositeOperation = "multiply"; g.fillStyle = "#DC2A2E"; g.fillRect(0, 0, SW, SH);
  g.globalCompositeOperation = "lighten"; g.fillStyle = "#3B070B"; g.fillRect(0, 0, SW, SH);
  g.globalCompositeOperation = "overlay"; g.globalAlpha = .5; for (let x = 0; x < SW; x += 512) g.drawImage(paperTex, x, 0);
  g.restore();
  c.save(); c.translate(cx, cy); c.rotate(o.rot || 0); c.scale(o.sc || 1, o.sc || 1);
  c.shadowColor = "rgba(20,4,4,.55)"; c.shadowBlur = 34; c.shadowOffsetX = -8; c.shadowOffsetY = 16;
  c.imageSmoothingQuality = "high"; c.drawImage(STRIP, -w / 2, -h / 2, w, h);
  c.shadowColor = "transparent"; c.strokeStyle = "rgba(60,8,10,.55)"; c.lineWidth = 3; c.strokeRect(-w / 2, -h / 2, w, h);
  c.restore();
}
function sh09bairi(c, s) {
  let k = 0; RIFF3.forEach((x, i) => { if (s >= x) k = i + 1; });      // world 0 (before the first note) .. 7
  const d = s - (k ? RIFF3[k - 1] : 22.5), q = P(s, 22.5, 24.0), grow = [1, 1, 1, 1, 1, 1, 1.16, 1.42][k] * (1 + .05 * Math.exp(-d / .08));
  const cam = { z: 1 + q * .05, x: 960, y: 540 };
  withLook(c, cam, .3, () => {
    const Wd = [BG_MAROON, BG_SEPIA, NIGHT, 2, BG_GOLD, 4, BG_SLATE, BG_MAROON][k];
    if (typeof Wd === "number") sarBG(c, Wd, 1.04); else paperBG(c, Wd);
    if (Wd === NIGHT) for (let i = 0; i < 46; i++) { const x = hash(i * 7 + 1) * W, y = hash(i * 13 + 5) * H; if (Math.abs(y - 520) < 240 && Math.abs(x - 960) < 660) continue;
      star(c, x, y, 5 + hash(i * 3) * 13, 4, { al: .35 + .6 * Math.abs(Math.sin(s * 5 + i)), rot: i }); }
  });
  if (k <= 1 || k === 7) withLook(c, cam, .7, () => [[70, 70], [1850, 70], [70, 1010], [1850, 1010]].forEach(([x, y], i) => spr(c, I("lotus"), x, y, 400, { ax: .5, ay: .5, rot: s * .25 + i * 1.3, blur: 24 })));
  withLook(c, cam, 1, () => {
    redStrip(c, s, 960, 520, 1180, { sc: grow });
    const O = [["p_tikka", 0, 960, 214, 250, 0], ["p_jhumka", 1, 318, 640, 300, -.06], ["p_jhumka2", 2, 1602, 640, 300, .06], ["p_nath", 3, 1040, 800, 170, .1]];
    if (k < 6) O.forEach(([n, i, x, y, h, r]) => { if (has(n)) popSpr(c, I(n), x, y, h, s, RIFF3[i], { ax: .5, ay: .5, rot: r + Math.sin(s * 3 + i) * .03, ph: i, d: .16 }); });
    if (k >= 4) [[250, 250, 44, 8], [1680, 240, 34, 8], [230, 840, 30, 4], [1700, 850, 46, 8], [960, 930, 26, 4], [640, 180, 22, 4], [1290, 170, 24, 4]].forEach(([x, y, r, n], i) => {
      const pq = popIn(s, RIFF3[4] + i * .03, .2); if (pq > 0) star(c, x, y, r * pq, n, { rot: s * .6 + i, col: "#FFF3D0" }); });
  });
  RIFF3.forEach((x, i) => { if (i < 6) whiteFlash(c, s, x, .06, .28); });      // not on the last note: the flash into the drop starts right after it, and the two together made one darker frame
  const f = P(s, 23.86, 24.0); if (f > 0) flash(c, eIn(f) * .95);
}
function sh09(c, s) {
  if (REAL) { sh09bairi(c, s); return; }
  const t = T.riff3, q = eIn(P(s, t, 23.96)), z = lerp(.92, HP.push, q);
  if (has("haveli")) { softPlate(c, "haveli", .6, .5, 1.1, 14, "hv9"); wash(c, "rgba(30,14,6,.25)", "multiply"); } else paperBG(c, BG_NAVY);
  withLook(c, { z, x: 960, y: lerp(560, 470, q) }, 1, () => atClip(c, CL.eyes1, s, "her_face", HP.eye[0], HP.eye[1], 960, 470, 1.3 * HP.faceK, { blur: 50 }));
  [22.53, 22.94, 23.14, 23.26, 23.50, 23.69, 23.83].forEach((x, i) => glitchBars(c, s, x, .07, { seed: 31 + i, span: 220 + i * 70 }));
  const f = P(s, 23.86, 24.0); if (f > 0) flash(c, eIn(f) * .95);
}

// ============================================================ H1  24.0 - 25.5  the drop, "DESI GIRL": red sheet, giant type slides in behind her, a new dance pose on every syllable
function dancer(c, s, poses, x, base, h, o = {}) {     // poses [[t, name, flip], ...]
  let k = 0; poses.forEach((p, i) => { if (s >= p[0]) k = i; });
  const p = poses[k], d = Math.max(0, s - p[0]);
  put(c, p[1], x + (p[3] || 0), p[5] ?? base, p[4] ?? h, { sc: 1 + .09 * Math.exp(-d / .07), rot: (k % 2 ? 1 : -1) * .02 * Math.exp(-d / .2), flip: p[2], blur: 44 });
  return k;
}
// realistic version, where the dance clips were (user: "add something else like some images"): photos of her ornaments pop out from behind her on the beat
function hookSnaps(c, s, list) {     // [t0, plate, from x, from y, to x, to y, width, rot, fy]
  list.forEach(([t0, nm, x0, y0, x1, y1, w, rot, fy], i) => { if (s < t0 || !has(nm)) return;
    const p = eBack(P(s, t0, t0 + .16), 1.6);
    snap(c, nm, lerp(x0, x1, p), lerp(y0, y1, p) + Math.sin(s * 1.6 + i) * 4, w, rot * lerp(2.4, 1, p), { seed: 30 + i, sc: lerp(.5, 1, p), fy });
  });
}
const H1_CALM = [[24.0, "her_walk", 0], [24.44, "her_lookback", 0], [24.78, "her_laugh", 0, 0, 1000, 1140]];      // realistic v4: no dance poses (client, 26 Nov) - she walks in, looks back, laughs
function h1(c, s) {
  const cam = { z: 1.02 + punch(s, .02), x: 960, y: 540 };
  withLook(c, cam, .2, () => paperBG(c, BG_MAROON));
  const fl = Math.floor(s * 8), jx = (hash(fl * 3) - .5) * 5, jy = (hash(fl * 5) - .5) * 5;
  const a = eOut(P(s, WT(6, 0), WT(6, 0) + .13)), b = eOut(P(s, WT(6, 1), WT(6, 1) + .13));
  withLook(c, cam, .6, () => {
    if (a > 0) gothic(c, "DESI", 70 + jx - (1 - a) * 950, 900 + jy, 760, { col: GOLD });
    if (b > 0) gothic(c, "GIRL", 1090 - jx + (1 - b) * 950, 900 - jy, 760, { col: GOLD });
  });
  if (REAL) withLook(c, cam, .8, () => hookSnaps(c, s, [[24.75, "cu1", 960, 430, 300, 250, 360, -.11, .45], [25.125, "cu3", 960, 640, 1630, 800, 350, .1]]));
  withLook(c, cam, 1, () => { if (CL.dance1) footSpr(c, CL.dance1, s, 960, 1076, 1060, { still: "dance_a", blur: 44, sc: 1 + punch(s, .03) });
    else dancer(c, s, REAL && has("her_walk") ? H1_CALM : REAL ? [[24.0, "dance_a", 0], [24.44, "dance_b", 0], [24.78, "dance_d", 0], [25.125, "dance_c", 0]] : [[24.0, "dance_a", 0], [24.44, "dance_b", 0], [24.78, "dance_d", 0]], 960, 1076, 1060); });
  petalBurst(c, s, 24.04, 960, 560, { n: 26, kinds: ["sarson", "sarson", "rose", "jas"], v: 900, size: 15, life: 1.4 });
  whiteFlash(c, s, 24.0, .18, .9);
}

// ============================================================ H2  25.5 - 27.0  "Pehne jab Saree": a saree painting slides out from behind his head, grows into the whole backdrop on "jab",
// then the backdrop switches on every sixteenth from "Saree" (Bairan: sticker -> backdrop -> fast switching)
const SWH2 = [26.29, 26.48, 26.67, 26.85];
function bwStrips(c, s, t0, t1, seed) {
  if (s < t0 || s >= t1) return;
  const n = 1 + Math.floor((s - t0) / ((t1 - t0) / 3)), sh = Math.floor((s - t0) / .1);
  c.save(); c.filter = "grayscale(1) contrast(1.15) brightness(1.2)";
  for (let i = 0; i < n; i++) { const w = 96 + hash(seed * 3 + i) * 70, x = 1150 + i * 165 + hash(seed + i + sh) * 36, sx = clamp(x - 260 - hash(i + seed + sh) * 520, 0, W - w); c.drawImage(c.canvas, sx, 0, w, H, x, 0, w, H); }
  c.restore();
}
function h2(c, s) {
  const cam = { z: 1.03 + punch(s, .016), x: 960, y: 540 }, p = eOut(P(s, 25.51, 25.72)), g = eIO(P(s, 25.88, 26.09));
  let k = 0; SWH2.forEach((x, i) => { if (s >= x) k = i + 1; });
  withLook(c, cam, .3, () => {
    if (g >= 1) { sarBG(c, k); return; }
    bgPlate(c, "jharokha");
    if (p > 0) { const w = lerp(lerp(300, 430, p), 2140, g); photoPrint(c, lerp(lerp(330, 820, p), 960, g), lerp(lerp(330, 360, p), 540, g), w, w * 9 / 16, lerp(lerp(-.5, -.1, p), 0, g), (q, x, y, ww, hh) => drawCover(q, I("sar1"), x, y, ww, hh, .5, .34, 1), { rim: w * .028, seed: 4 }); }
  });
  bwStrips(c, s, 25.53, 25.88, 7);
  if (has("p_sarees")) fallSpr(c, "p_sarees", s, 25.55, 1410, -140, 1370, 1240, 1.45, 170, { ph: 2, spin: 1.6, sway: 24 });
  withLook(c, cam, 1.22, () => boysBack(c));
  SWH2.forEach((x, i) => glitchBars(c, s, x, .07, { seed: 40 + i, span: 260 }));
}

// ============================================================ H3  27.0 - 28.5  "Lagti Gajab": classical pose, GAJAB slides in behind her, negative flash, jhumkas swing in
function h3(c, s) {
  const cam = { z: 1.02 + punch(s, .018), x: 960, y: 540 }, g = WT(8, 1), a = eOut(P(s, g, g + .13));
  withLook(c, cam, .2, () => paperBG(c, BG_SLATE));
  withLook(c, cam, .6, () => { if (a > 0) gothic(c, "GAJAB", 150 + (1 - a) * 1400, 880, 1620, { col: GOLD }); });
  withLook(c, cam, .8, () => {
    [[330, -1], [1590, 1]].forEach(([x, sd], i) => { const d = eOut(P(s, 27.02 + i * .1, 27.2 + i * .1)); if (d <= 0) return;
      c.save(); c.translate(x, -40 + (1 - d) * -420); c.rotate(Math.sin((s - 27) * 5 + i) * .12 * Math.exp(-(s - 27.1) * .9));
      spr(c, I(i ? "p_jhumka2" : "p_jhumka"), 0, 0, 330, { ax: .5, ay: 0, blur: 20 }); c.restore(); });
  });
  if (REAL) withLook(c, cam, .9, () => hookSnaps(c, s, [[g + .19, "cu4", 960, 640, 320, 810, 340, -.1], [g + .38, "cu5", 960, 640, 1610, 800, 340, .12]]));
  if (REAL && !CL.dance2) withLook(c, cam, 1, () => dancer(c, s, has("her_sit") ? [[27.0, "her_sit", 0, 0, 1010, 1086], [g, "her_profile", 0, 0, 1060, 1170]] : [[27.0, "dance_d", 0], [g, "dance_a", 0]], 960, 1090, 1100));      // photos: a new pose on "Gajab"
  else withLook(c, cam, 1, () => her(c, CL.dance2, s, "dance_d", 960, 1090, 1100, { sc: 1 + .09 * Math.exp(-Math.max(0, s - 27.0) / .07) + (s >= g ? .04 * Math.exp(-(s - g) / .1) : 0), blur: 44 }));
  negFlash(c, s, g, .07); negFlash(c, s, g + .07, .05, { band: .5, seed: 9 });
  sparkle(c, s, g + .12, REAL && has("her_profile") ? [[952, 200, 1.2], [1017, 448], [932, 570, 1.2], [1045, 300, .8]] : [[960, 200, 1.2], [905, 320], [1015, 320], [960, 470, 1.2]], 17, .55);
}

// ============================================================ H4  28.5 - 30.0  "Na Na Na Na": four poses on four sheets, the NAs line up behind her
const NA1 = [28.54, 28.92, 29.09, 29.30], NA2 = [34.54, 34.92, 35.11, 35.29];
function h4(c, s) {
  const BGS = [BG_GOLD, BG_MAROON, BG_SLATE, BG_UMBER];
  const cam = { z: 1.02 + punch(s, .016), x: 960, y: 540 };
  let k = 0; NA1.forEach((x, i) => { if (s >= x) k = i; });
  withLook(c, cam, .2, () => paperBG(c, BGS[k]));
  withLook(c, cam, .6, () => { for (let i = 0; i <= k; i++) if (s >= NA1[i]) gothic(c, "NA", 110 + i * 440, 520 + (i % 2) * 330, 330, { hollow: i !== k, col: k >= 2 ? CREAM : "#FFF7E4", lw: 6, shc: "rgba(40,20,8,.3)" }); });
  withLook(c, cam, 1, () => { if (CL.spin) footSpr(c, CL.spin, s, 960 + [-150, 150, -110, 120][k], 1076, 880, { still: "dance_b", blur: 44, filter: TONE[k], sc: 1 + .07 * Math.exp(-Math.max(0, s - NA1[k]) / .07) });
    else dancer(c, s, [[28.5, "dance_a", 0, -200], [28.92, "dance_c", 0, 220], [29.09, "dance_b", 1, -170], [29.30, "dance_d", 1, 200]], 960, 1076, 1040); });
  NA1.forEach(x => whiteFlash(c, s, x, .07, .45));
}

// ============================================================ H5  30.0 - 31.5  "Zulfein hain Kaali": along the sweep of her loose hair to her face, then into the black of it
function h5(c, s) {
  const q = eSine(P(s, 30.0, 31.12)), d = eIn(P(s, 31.15, 31.48));
  if (has("haveli")) { softPlate(c, "haveli", .4, .5, 1.05, 10, "hv5"); } else paperBG(c, BG_DUSK);
  bloom(c, 300, 300, 700, .18);
  const hp = HP.hair, rx = lerp(lerp(hp[0][0], hp[1][0], q), hp[2][0], d), ry = lerp(lerp(hp[0][1], hp[1][1], q), hp[2][1], d), sc = lerp(1.85, 1.22, q) * (1 + d * 6);
  atClip(c, CL.hair, s, "her_hair", rx, ry, 960, 540, sc, { blur: 50 });
  petals(c, s, { n: 9, seed: 9, kinds: ["jas"], size: 10, speed: .7, wind: .12 });
  if (d > 0) { c.fillStyle = `rgba(8,6,10,${eIn(P(s, 31.24, 31.47)).toFixed(3)})`; c.fillRect(0, 0, W, H); }
}

// ============================================================ H6  31.5 - 33.0  "Aankhein Sharaabi": her eyes fill the frame behind the two of them; from "Sharaabi" a band of eyes
// in a dozen art styles switches every 0.094 s and grows until it is the whole frame (Bairan 0:45)
function h6(c, s) {
  const t = T.h_eyes, q = P(s, t, 33.0), cam = { z: 1.02 + punch(s, .014), x: 960, y: 540 };
  withLook(c, cam, .35, () => {
    paperBG(c, BG_AMBER);
    atClip(c, CL.eyes2, s, "her_face", HP.eye[0], HP.eye[1], 960 + Math.sin(s * 1.7) * 10, 470, lerp(HP.macro[0], HP.macro[1], q), { sh: false, rot: Math.sin(s * 1.3) * .012 });
    wash(c, "rgba(255,150,60,.22)", "soft-light");
  });
  const B = WT(11, 1), dt = S16 / 2;
  if (s >= B) {
    const i = Math.floor((s - B) / dt), nm = (i % 2 ? "eyb" : "eya") + ((i >> 1) % 6 + 1), hh = lerp(250, 1120, eIn(P(s, B, 32.94))), y0 = 470 - hh * .43;
    c.save(); c.beginPath(); c.rect(0, y0, W, hh); c.clip(); c.imageSmoothingQuality = "high"; drawCover(c, I(nm), -30, y0, W + 60, hh, .5, .5, 1); c.restore();
    c.save(); c.globalAlpha = .5; c.fillStyle = "#1a0d05"; c.fillRect(0, y0 - 5, W, 5); c.fillRect(0, y0 + hh, W, 5); c.restore();
    glitchBars(c, s, B + i * dt, .05, { seed: 60 + i, y0: Math.max(0, y0), h: Math.min(H, hh), span: 300 });
  }
  if (has("p_kajal")) fallSpr(c, "p_kajal", s, 31.7, 1640, -160, 1560, 1260, 1.45, 300, { ph: 1, spin: 1.4, sway: 30 });
  const f = 1 - P(s, t, t + .1); if (f > 0) { c.fillStyle = `rgba(8,6,10,${f.toFixed(3)})`; c.fillRect(0, 0, W, H); }
}

// ============================================================ H7  33.0 - 34.5  "Sabse Alag": everyone grey on old film ... and on "Alag" she alone is in colour
function h7(c, s) {
  const g = WT(12, 1), al = s >= g, xs = [300, 630, 1290, 1620], ins = [33.05, 33.05, 33.40, 33.40];
  paperBG(c, al ? BG_UMBER : BG_SEPIA);
  c.save(); c.filter = "sepia(1) saturate(.5) brightness(.72) contrast(.92)"; if (al) c.globalAlpha = .62;
  xs.forEach((x, i) => { const p = eOut(P(s, ins[i], ins[i] + .16)), gw = ["p_gw2", "p_gw3", "p_gw1", "p_gw4"][i], ok = has(gw);      // user, 30 Nov: not four copies of her - four different girls in western clothes; she is the one in a saree
    if (p > 0) put(c, ok ? gw : "her_pose", x + (1 - p) * (i < 2 ? -760 : 760), (ok ? 1030 : 1010) + (al ? 14 : 0), ok ? 830 : 800, { flip: ok ? 0 : i % 2, blur: 26 }); });
  if (!al) { const p = eOut(P(s, 33.40, 33.56)); if (p > 0) put(c, "her_pose", 960, 1060 + (1 - p) * 1100, 980, { blur: 30 }); }
  c.restore();
  if (!al) filmGate(c, s, { al: .9 });
  else {
    put(c, "her_pose", 960, 1066, 1010, { sc: 1 + .12 * Math.exp(-(s - g) / .08), blur: 46 });
    whiteFlash(c, s, g, .16, .85);
    petalBurst(c, s, g, 960, 520, { n: 22, kinds: ["sarson", "rose", "jas"], v: 820, size: 14 });
    sparkle(c, s, g + .1, [[962, 190, 1.2], [930, 262], [964, 350, 1.2], [998, 262, .8], [962, 530, 1.1]], 16, .55);
  }
}

// ============================================================ H8  34.5 - 36.0  "Na Na Na Na": back to the title frame - she dances between the two heads under the title
function h8(c, s) {
  const t = T.nana2, cam = look(s, [[t, 1.0, 960, 540], [36.0, 1.06, 960, 530]]);
  withLook(c, cam, .3, () => sky(c));
  withLook(c, cam, .55, () => skyClouds(c, s - 30));
  withLook(c, cam, .8, () => {
    const p = popIn(s, NA2[0], .3);
    if (p > 0) cloud(c, 1, 960, 150, 1020, { sc: p });      // 2 Dec, client: "0:35 - remove the Desi Girl text from the top" (the pink lockup sat on this cloud)
  });
  motes(c, s, { n: 22, seed: 5, al: .45 });      // behind her now: nothing that glitters lies on her (client, 2 Dec)
  withLook(c, cam, 1, () => { if (CL.spin2) footSpr(c, CL.spin2, s, 960, 1046, 780, { still: "dance_b", blur: 40 }); else dancer(c, s, [[34.5, "dance_b", 0], [34.92, "dance_a", 0], [35.11, "dance_c", 0], [35.29, "her_pose", 0]], 960, 1040, 800); });
  withLook(c, cam, 1.15, () => edges(c, -150, 150));
  const b = P(s, NA2[1], NA2[1] + .25); nameTag(c, "DARSH", 250, 1010, 30, b); nameTag(c, "SHOONYA", 1660, 1010, 30, b);
  NA2.slice(0, 3).forEach(x => whiteFlash(c, s, x, .07, .35));
}      // 2 Dec, client: "0:35 - remove the stars / glitters from the girl's body": the three sparkles on her necklace and waist are gone

// the mood board's light on every frame: warm, low-key, darker towards the edges (drawn before the lyric line so the words stay clean)
function grade(c) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = "none";
  c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(255,160,70,.22)"; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "multiply";
  const g = c.createRadialGradient(W * .5, H * .45, H * .3, W * .5, H * .5, H * 1.08); g.addColorStop(0, "#FFF6E6"); g.addColorStop(.6, "#E9CFA6"); g.addColorStop(1, "#6E4A2C"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.restore();
}
const _lyrics0 = lyrics; window.lyrics = (c, s) => { if (window.NO_GRADE !== true) grade(c); _lyrics0(c, s); };

// ------------------------------------------------------------ scene list (cuts fall on the 1.5 s phrase grid; nothing for a line appears before it is sung)
scene("01 title (two heads at the edges)", 0, T.flower, sh01);
scene("02 flower -> small boy -> thought cloud -> into the lens", T.flower, T.girl1, sh02);
scene("03 Desi Girl (she drops in, photo stack)", T.girl1, T.zulf, sh03);
scene("04 Zulfein (tilt down her braid) -> Sabse Alag (stickers from behind his head)", T.zulf, T.girl2, sh04, { kind: "whip", axis: "x", dir: 1, d: .2, pre: .1 });
scene("06 Desi Girl (poster trio) / Pehne jab Saree (world switches)", T.girl2, T.gajab, sh06, { kind: "strips", d: .24, pre: .12, seed: 3 });
scene("08 Lagti Gajab (pose, negative flash, ornaments)", T.gajab, T.riff3, sh08);
scene("09 riff: into her eyes", T.riff3, T.drop, sh09, { kind: "whip", axis: "y", dir: 1, d: .2, pre: .1 });
scene("H1 DESI GIRL (red sheet, giant type, dance)", T.drop, T.h_saree, h1);
scene("H2 Pehne jab Saree (sticker -> backdrop -> switching)", T.h_saree, T.h_gajab, h2, { kind: "whip", axis: "x", dir: -1, d: .16, pre: .08 });
scene("H3 Lagti Gajab", T.h_gajab, T.nana1, h3);
scene("H4 Na Na Na Na (four poses)", T.nana1, T.h_zulf, h4);
scene("H5 Zulfein (hair sweep)", T.h_zulf, T.h_eyes, h5, { kind: "whip", axis: "x", dir: 1, d: .16, pre: .08 });
scene("H6 Aankhein Sharaabi (eye band)", T.h_eyes, T.h_alag, h6);
scene("H7 Sabse Alag (grey film -> colour)", T.h_alag, T.nana2, h7, { kind: "strips", d: .2, pre: .1, seed: 9 });
scene("H8 Na Na Na Na -> title", T.nana2, 999, h8, { kind: "flash", d: .14, pre: .04 });
// sample ending: fade out after the last "Na" (the second pass of the hook starts at 36.0)
window.FADE = (c, s) => { const a = P(s, 35.62, T1 - .04); if (a > 0) { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, W, H); } };
window.AFTER = window.FADE;

window.ready = (async () => {
  const CUTS = ["boy_think", "boy_think_r", "boy_think_l", "boyA_back", "boyB_back", "edgeL", "edgeR", "lotus", "her_back", "her_pose", "her_face", "her_hair", "her_bun", "boy_look", "her_jhumka", "her_walk", "her_lookback", "her_laugh", "her_profile", "her_sit",
    "dance_a", "dance_b", "dance_c", "dance_d", "p_jhumka", "p_jhumka2", "p_mirror", "p_bangles", "p_kamar", "p_payal", "p_tikka", "p_nath", "p_marigold", "p_gajra", "p_kajal", "p_bindi", "p_mehendi", "p_sarees",
    "p_cloud1", "p_cloud2", "p_cloud3", "p_cloud4"];
  const PLATES = ["sky", "haveli", "jaali", "jharokha", "hairp1", "hairp2"].concat([1, 2, 3, 4, 5, 6].flatMap(i => ["cu" + i, "eya" + i, "eyb" + i, "sar" + i]));
  window.MISSING = [];
  const tryLoad = async (n, paths) => { if (window.ONLY && !window.ONLY.has(n)) { (window.MISSING = window.MISSING || []).push(n); return; } for (const [p0, k] of paths) { const p = window.ASSET_EXT ? p0.replace(/\.(png|jpg)$/, window.ASSET_EXT) : p0; try { await loadImg(n, p); IMG[n]._k = k; return; } catch (e) {} } window.MISSING.push(n); };
  const MB = n => !REAL && /^(her_|dance_)/.test(n) ? [[G + "mb2/" + n + ".png", 2], [G + "mb/" + n + ".png", 1]] : [];      // her cut-outs in the mood board's saree tone
  await Promise.all(CUTS.map(n => tryLoad(n, MB(n).concat([[G + "cut2/" + n + ".png", 2], [G + "cut/" + n + ".png", 1]])))
    .concat(PLATES.map(n => tryLoad(n, [[G + "plate2/" + n + ".jpg", 2], [G + "plate/" + n + ".jpg", 1]]))));
  for (const f of ['500 64px "Vesper"', '900 128px "VesperH"', '30px "Tenor"', '400px "Gothic"']) { try { await document.fonts.load(f, "DESI GIRL Zulfein hain Kaali DARSH SHOONYA NA GAJAB"); } catch (e) {} }
  return true;
})();
