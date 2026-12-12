"use strict";
// ============================================================ Desi Girl reel TEMPLATE: the fan's photos take the heroine's places.
// Loaded after reel.js. Everything else in the reel (backdrops, type, ornaments, the two singers, lyrics, transitions, song) stays as it was.
// Heroine places in the reel: 10 stills (her_*), three spins (H4, H8, A8), two hair shots (H5, A5), the eye strip (H6, A1) and the eye planet (A6).
window.TPL = (() => {
  const T0 = 24.0, T1 = 50.5, FPS = 30;
  // every place she appears, in reel order, and the kind of photo that suits it best
  const PLACES = [
    ["her_walk", "full"], ["her_lookback", "any"], ["her_laugh", "half"],          // H1 24.0
    ["her_sit", "any"], ["her_profile", "half"],                                     // H3 27.0
    ["spin1_0", "full"], ["spin1_1", "full"], ["spin1_2", "full"], ["spin1_3", "full"],      // H4 28.5 (one photo per "Na")
    ["hair1", "face"],                                                               // H5 30.0
    ["her_kajal", "half"],                                                           // H6 31.5 (+ the eye strip)
    ["her_pose", "full"],                                                            // H7 33.0
    ["spin2_0", "full"], ["spin2_1", "full"], ["spin2_2", "full"], ["spin2_3", "full"],      // H8 34.5
    ["her_chin", "half"], ["her_wag", "any"], ["hair2", "face"], ["her_stand", "full"],      // A3 39.0, A4 40.5, A5 42.0, A7 45.0
    ["spin3_0", "full"], ["spin3_1", "full"], ["spin3_2", "full"], ["spin3_3", "full"],      // A8 46.5
  ];
  const slot = {};          // place -> photo
  let photos = [], eyePhoto = null, EYES = null;
  const TYPEIMG = {};

  function loadImage(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error("image " + src)); im.src = src; }); }
  const ready = (async () => {
    await window.ready;
    const M = window.TYPE_META, base = (window.TPL_ROOT || "reel/") + "type/";
    TYPEIMG.lock = await loadImage(base + "lockup_72.png");
    await Promise.all(Object.keys(M.tags).map(async k => { TYPEIMG[k] = await loadImage(base + "tag_" + k + ".png"); }));
    return true;
  })();

  // ------------------------------------------------------------ photos -> places
  const kindOf = p => (p.cutBottom ? "half" : "full");
  const faceSize = p => (p.srcFace && p.srcFace.eyes ? Math.hypot(p.srcFace.eyes[1][0] - p.srcFace.eyes[0][0], p.srcFace.eyes[1][1] - p.srcFace.eyes[0][1]) : 0);
  function assign() {
    for (const k in slot) delete slot[k];
    const last = new Map(photos.map(p => [p, -99]));       // least recently used first, so the photos take turns
    PLACES.forEach(([name, want], i) => {
      const fits = p => want === "any" || (want === "face" ? !!p.srcFace : kindOf(p) === want);
      const pool = photos.filter(fits).length ? photos.filter(fits) : photos;
      let best = null; for (const p of pool) if (!best || last.get(p) < last.get(best)) best = p;
      // never the same photo twice in a row, when there is a choice
      const prev = i > 0 ? slot[PLACES[i - 1][0]] : null;
      if (best === prev && photos.length > 1) { const alt = photos.filter(p => p !== prev).sort((a, b) => last.get(a) - last.get(b))[0]; if (alt) best = alt; }
      slot[name] = best; last.set(best, i);
    });
    for (const [name] of PLACES) if (name.startsWith("her_")) IMG[name] = slot[name].cut;
  }

  // the eye strip (840 x 258 at 2x, the shape of the film's eye window) and a single-eye macro, from the photo with the biggest face
  function eyesOf(p) {
    const f = p.srcFace;
    if (f && f.eyes) return { a: f.eyes[0], b: f.eyes[1] };
    const [bx, by, bw] = p.box, cx = bx + bw / 2, cy = by + bw * .34;       // no face found: the top of the figure
    return { a: [cx - bw * .12, cy], b: [cx + bw * .12, cy] };
  }
  function buildEyes() {
    const p = eyePhoto, { a, b } = eyesOf(p), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.max(8, Math.hypot(b[0] - a[0], b[1] - a[1]));
    let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if (Math.abs(ang) > Math.PI / 2) ang += Math.PI;
    const strip = mk(1680, 516), g = strip.getContext("2d"), sw = d * 2.75, k = 1680 / sw;
    g.fillStyle = "#3a2418"; g.fillRect(0, 0, 1680, 516); g.imageSmoothingQuality = "high";
    g.translate(840, 258 + d * .06 * k); g.rotate(-ang); g.scale(k, k); g.drawImage(p.src, -mx, -my); g.setTransform(1, 0, 0, 1, 0, 0);
    // one eye, for the planet: the eye on the left of the picture
    const mac = mk(1200, 800), m = mac.getContext("2d"), mw = d * 1.25, km = 1200 / mw;
    m.fillStyle = "#3a2418"; m.fillRect(0, 0, 1200, 800); m.imageSmoothingQuality = "high";
    m.translate(600, 400); m.rotate(-ang); m.scale(km, km); m.drawImage(p.src, -a[0], -a[1]);
    return new Promise(res => mac.toBlob(bl => { const im = new Image(); im.onload = () => { IMG.eye_macro = im; res(strip); }; im.src = URL.createObjectURL(bl); }, "image/jpeg", .92));
  }

  async function setPhotos(list) {
    photos = list.slice(); if (!photos.length) throw new Error("no photos"); photos.forEach(mark);
    eyePhoto = photos.slice().sort((x, y) => faceSize(y) - faceSize(x))[0];
    assign(); EYES = await buildEyes(); BLUR.clear();
    return { eyePhoto: photos.indexOf(eyePhoto) };
  }

  // ------------------------------------------------------------ drawing the fan in the heroine's places
  // a photo cut off at its bottom edge (half length): keep its top where the full figure's head would be and let it run past the bottom of the frame
  const _spr = window.spr;
  window.spr = function (c, img, x, y, h, o = {}) {
    if (img && img._cutBottom && (o.ay ?? 1) === 1 && y < H + 40) { const ext = H + 40 - y; h += ext; y += ext; }
    return _spr(c, img, x, y, h, o);
  };
  function mark(p) { p.cut._cutBottom = p.cutBottom; p.cut._k = 1; return p.cut; }

  // spins: on every "Na" the picture turns like a card and comes round as the next photo
  const SPINS = () => [["spin1", 28.5, 30.0, NA1], ["spin2", 34.5, 36.0, NA2], ["spin3", 46.5, 48.0, LW("H2", 7)]];
  window.footSpr = function (c, u, s, x, base, ht, o = {}) {
    const sp = SPINS().find(r => s >= r[1] - .2 && s < r[2] + .2) || SPINS()[0], ts = sp[3];
    let k = 0; ts.forEach((t, i) => { if (s >= t) k = i; });
    const p = slot[sp[0] + "_" + Math.min(3, k)] || photos[0]; if (!p) return;
    let fx = 1; for (const t of ts.slice(1)) { const q = (s - (t - .07)) / .14; if (q > 0 && q < 1) fx = Math.max(.03, Math.abs(Math.cos(q * Math.PI))); }
    const sway = Math.sin((s - sp[1]) * 3.1) * .025;
    c.save(); c.translate(x, base); c.rotate(sway); c.scale(fx * (k % 2 ? -1 : 1), 1); c.translate(-x, -base);
    spr(c, mark(p), x, base, ht, Object.assign({}, o, { still: undefined }));
    c.restore();
  };
  // where to look in a photo: the face (its middle), else the top of the figure; in cut-out px
  function focus(p) {
    if (p.face) { const [fx, fy, fw, fh] = p.face.box; return { x: fx + fw / 2, y: fy + fh * .55, fh }; }
    const w = p.cut.width; return { x: w / 2, y: w * .35, fh: w * .3 };
  }
  // H5 "Zulfein hain Kaali": her hair clip filled the frame and dove into the black of her hair -> the fan's head, large, the same push and dive
  window.atClip = function (c, u, s, name, rx, ry, sx, sy, sc, o = {}) {
    const p = slot.hair1 || photos[0]; if (!p) return;
    const f = focus(p), z = sc / 1.07, d = Math.max(0, z - 1.13) / 6, k = (560 / f.fh) * z;
    const px = f.x, py = f.y - f.fh * (.25 + d * .9);          // the dive aims at the hair above the face
    c.save(); c.shadowColor = "rgba(10,8,20,.5)"; c.shadowBlur = o.blur ?? 50; c.shadowOffsetX = -16; c.shadowOffsetY = 20; c.imageSmoothingQuality = "high";
    c.drawImage(p.cut, sx - px * k, sy - 60 - py * k, p.cut.width * k, p.cut.height * k); c.restore();
  };
  // A5 "Zulfein hain Kaali": the hair-in-the-wind clip -> her own photo blurred as the backdrop, the cut-out large, panning from her hair to her face
  const BLUR = new Map();
  function blurOf(p) { let b = BLUR.get(p); if (!b) { b = mk(W / 6, H / 6); const g = b.getContext("2d"); g.filter = "blur(5px)"; drawCover(g, p.src, -12, -12, W / 6 + 24, H / 6 + 24, .5, .4, 1.1); BLUR.set(p, b); } return b; }
  window.foot = function (c, u, s, x = 0, y = 0, w = W, h = H, z = 1, o = {}) {
    const p = slot.hair2 || photos[0]; if (!p) return;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.drawImage(blurOf(p), x, y, w, h); c.fillStyle = "rgba(120,22,30,.34)"; c.globalCompositeOperation = "multiply"; c.fillRect(x, y, w, h); c.globalCompositeOperation = "source-over";
    const f = focus(p), k = (480 / f.fh) * z, pan = ((o.fx ?? .4) - .4) * -260;
    c.shadowColor = "rgba(10,8,20,.5)"; c.shadowBlur = 50; c.shadowOffsetX = -16; c.shadowOffsetY = 20; c.imageSmoothingQuality = "high";
    const top = 860 - f.y * k, left = 540 + pan - f.x * k, bottom = top + p.cut.height * k;
    const extra = p.cutBottom && bottom < H + 40 ? H + 40 - bottom : 0, kk = k * (1 + extra / (p.cut.height * k));      // half-length photo: never show its cut edge
    c.drawImage(p.cut, 540 + pan - f.x * kk, 860 - f.y * kk, p.cut.width * kk, p.cut.height * kk);
    c.restore();
  };
  // H6 / A1: the eye window, drawn exactly like the film's (same frame, tones, shadow), with the fan's eyes; a slow push keeps it alive
  window.eyeWin = function (c, s, u, cx, cy, w, o = {}) {
    const g = STRIP2.getContext("2d"), SW = 840, SH = 258, h = w * SH / SW, tone = o.tone || "nat";
    g.save(); g.setTransform(2, 0, 0, 2, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, SW, SH); g.imageSmoothingQuality = "high";
    g.filter = tone === "nat" ? "saturate(1.05) contrast(1.04)" : "grayscale(1) contrast(1.4) brightness(1.1)";
    if (EYES) { const zz = 1 + ((s % 1.5) / 1.5) * .05; g.drawImage(EYES, SW / 2 - SW * zz / 2, SH / 2 - SH * zz / 2, SW * zz, SH * zz); }
    g.filter = "none";
    if (tone !== "nat") { const T2 = tone === "gold" ? ["#E9B45A", "#3A2206"] : ["#DC2A2E", "#3B070B"]; g.globalCompositeOperation = "multiply"; g.fillStyle = T2[0]; g.fillRect(0, 0, SW, SH); g.globalCompositeOperation = "lighten"; g.fillStyle = T2[1]; g.fillRect(0, 0, SW, SH);
      g.globalCompositeOperation = "overlay"; g.globalAlpha = .5; for (let x = 0; x < SW; x += 512) g.drawImage(paperTex, x, 0); }
    g.restore();
    c.save(); c.translate(cx, cy); c.rotate(o.rot || 0); c.scale(o.sc || 1, o.sc || 1); if (o.al !== undefined) c.globalAlpha *= o.al;
    if (o.sh !== false) { c.shadowColor = "rgba(20,4,4,.55)"; c.shadowBlur = 34; c.shadowOffsetX = -8; c.shadowOffsetY = 16; }
    c.imageSmoothingQuality = "high"; const cw = o.crop || 1; c.drawImage(STRIP2, SW * (1 - cw), 0, SW * cw * 2, SH * 2, -w * cw / 2, -h / 2, w * cw, h);
    c.shadowColor = "transparent"; if (o.rim !== false) { c.strokeStyle = o.rimCol || "rgba(250,236,206,.9)"; c.lineWidth = o.rim || 5; c.strokeRect(-w * cw / 2, -h / 2, w * cw, h); }
    c.restore(); return h;
  };

  // ------------------------------------------------------------ the title lettering, from pictures (the font itself is not on the web)
  window.lockup = function (c, x, y, size, o = {}) {
    const im = TYPEIMG.lock, M = window.TYPE_META.lock; if (!im || (o.al ?? 1) <= 0) return;
    const k = size / 72, sc = o.sc ?? 1;
    c.save(); c.translate(x, y); c.scale(sc, sc); if (o.rot) c.rotate(o.rot); c.globalAlpha *= o.al ?? 1;
    c.shadowColor = "rgba(30,6,30,.5)"; c.shadowBlur = size * .22; c.shadowOffsetX = -size * .04; c.shadowOffsetY = size * .09;
    c.drawImage(im, -M.cx * k, -M.cy * k, im.width * k, im.height * k); c.restore();
  };
  window.nameTag = function (c, str, x, y, size, a) {
    if (a <= 0) return; const key = str + "_" + size, im = TYPEIMG[key], m = window.TYPE_META.tags[key]; if (!im) return;
    c.save(); c.globalAlpha *= a; c.drawImage(im, x - m.ax, y - m.ay); c.restore();
  };

  // ------------------------------------------------------------ lighter render for phones: the main canvas at S x (720 x 1280 for S = 2/3), same picture.
  // Only the main context is scaled (the engine's other canvases stay full size): its transform, and the things a transform does not scale -
  // shadow blur / offsets and filter blur radii - are multiplied by S; self-copies (glitch bars) read source pixels at S.
  let SCALE = 1;
  function setScale(S) {
    const cv = document.getElementById("c"), ctx = CTX, P = CanvasRenderingContext2D.prototype;
    cv.width = Math.round(W * S); cv.height = Math.round(H * S); SCALE = S;
    for (const k of ["setTransform", "resetTransform", "drawImage", "shadowBlur", "shadowOffsetX", "shadowOffsetY", "filter"]) delete ctx[k];
    if (S === 1) return;
    const st = P.setTransform, di = P.drawImage;
    ctx.setTransform = function (a, b, c, d, e, f) { if (a && typeof a === "object") ({ a, b, c, d, e, f } = a); return st.call(this, a * S, b * S, c * S, d * S, e * S, f * S); };
    ctx.resetTransform = function () { return st.call(this, S, 0, 0, S, 0, 0); };
    ctx.drawImage = function (im, ...a) { if (im === this.canvas && a.length === 8) { a[0] *= S; a[1] *= S; a[2] *= S; a[3] *= S; } return di.call(this, im, ...a); };
    for (const k of ["shadowBlur", "shadowOffsetX", "shadowOffsetY"]) { const d = Object.getOwnPropertyDescriptor(P, k);
      Object.defineProperty(ctx, k, { get() { return d.get.call(this) / S; }, set(v) { d.set.call(this, v * S); }, configurable: true }); }
    const fd = Object.getOwnPropertyDescriptor(P, "filter");
    Object.defineProperty(ctx, "filter", { get() { return fd.get.call(this); }, set(v) { fd.set.call(this, typeof v === "string" ? v.replace(/blur\(([\d.]+)px\)/g, (m, n) => `blur(${(+n * S).toFixed(2)}px)`) : v); }, configurable: true });
    st.call(ctx, S, 0, 0, S, 0, 0);
  }

  return { T0, T1, FPS, ready, setPhotos, setScale, get scale() { return SCALE; }, PLACES, slot };
})();
