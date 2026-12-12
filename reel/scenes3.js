"use strict";
// ============================================================ scenes3.js - FULL SONG, part 2: verse 2 (84-108), hook passes 3 + 4 (108-132), verse 3 (132-156),
// last hook (156-168), outro (168-180), end card (180-184.5); then the scene list and the loader for the new pictures.
const U3 = {
  eyeD4: CU(FACE_CLIP, 92.6, 95.4, 0), eyeE6: CU(FACE_CLIP, 115.5, 117.0, 1.0), hairE5: CU(HAIR_CLIP, 114.0, 115.5, .4), spinE8: CU("spin", 118.5, 120.0, .5), eyeF6: CU(FACE_CLIP, 127.5, 129.0, 1.6), spinF8: CU("spin", 130.5, 132.0, 2.35),
  eyeG7: CU(EYE_CLIP, 149.9, 151.4, .4), hairP5: CU(HAIR_CLIP, 162.0, 163.5, .4), spinP8: CU("spin", 166.5, 168.0, .5), eyeO1: CU(EYE_CLIP, 168.0, 169.1, 2.2), spinO8: CU("spin", 178.5, 180.0, 2.35),
  wagF4: CU("wag", 124.5, 126.0, .3), wagO4: CU("wag", 172.5, 174.0, .3), shakeE4: CU("shake", 112.5, 114.0, .2), shakeP4: CU("shake", 160.5, 162.0, 1.2), shakeO2: CU("shake", 169.1, 171.0, .2), shakeO6: CU("shake", 175.1, 177.0, 1.0),
};
const SMOKE_COL = "214,194,168";

// ============================================================ VERSE 2
// D1  84.0  "Kajra tera kaale badal jaisa": through the keyhole - she lines her eye; on "kaale" black clouds roll in
function d1(c, s) {
  const w = LW("V2", 0), cam = look(s, [[84.0, 1.0, 960, 540], [86.6, 1.07, 1010, 520]]), tk = w[2];
  withLook(c, cam, .3, () => { if (has("haveli")) softPlate(c, "haveli", .4, .5, 1.05, 9, "hv_d1"); else paperBG(c, BG_UMBER); });
  withLook(c, cam, .6, () => [["p_cloud1", 330, 250, 800, -1], ["p_cloud3", 1560, 190, 860, 1], ["p_cloud2", 860, 100, 720, -1], ["p_cloud4", 170, 640, 620, -1]].forEach(([nm, x, y, wd, dir], i) => {
    const p = eOut(P(s, tk + i * .1, tk + i * .1 + .5)); if (p > 0 && has(nm)) { const im = I(nm); spr(c, im, x + (1 - p) * dir * 1400 + Math.sin(s * .5 + i) * 22, y, wd * im.height / im.width, { ax: .5, ay: .5, filter: "brightness(.1) saturate(.4)", al: .94, blur: 30 }); } }));
  withLook(c, cam, 1, () => { const p = eOut(P(s, 84.0, 84.25)); put(c, "her_kajal", 1250, 1165 + (1 - p) * 260, 1170, { blur: 46, al: clamp(p * 2) });
    if (has("p_kajal")) popSpr(c, I("p_kajal"), 520, 640, 300, s, w[0], { ax: .5, ay: .5, rot: -.3, d: .2 }); });
  if (s >= w[3]) wash(c, `rgba(12,10,20,${(.3 * eOut(P(s, w[3], w[3] + .4))).toFixed(3)})`, "multiply");
  whiteFlash(c, s, w[3], .09, .3); petals(c, s, { n: 8, seed: 33, kinds: ["jas"], size: 9, speed: .5 });
}
// D2  86.6  "Khushbu se mehke saari fiza": jasmine at her face, attar smoke rising; on "fiza" the smoke takes the whole frame (Bairi Piya 0:51)
function d2(c, s) {
  const w = LW("V2", 1), t0 = w[0] - .06, cam = look(s, [[t0, 1.02, 960, 540], [89.6, 1.09, 930, 520]]), fill = eIn(P(s, w[4], 89.56));
  withLook(c, cam, .3, () => { if (has("jaali")) softPlate(c, "jaali", .5, .5, 1.05, 8, "ja_d2"); else paperBG(c, BG_GOLD); wash(c, "rgba(40,16,8,.3)", "multiply"); });
  withLook(c, cam, 1, () => { put(c, "her_jasmine", 800, 1165, 1170, { blur: 46 }); if (has("p_attar")) popSpr(c, I("p_attar"), 1500, 1010, 330, s, w[0], { d: .2, bob: false }); });
  const a = P(s, w[0], w[0] + .7); smoke(c, s, { x: 1500, y: 720, n: 44, al: 1.5 * a, spread: 1.15, col: SMOKE_COL });
  petals(c, s, { n: 16, seed: 35, kinds: ["jas"], size: 11, speed: .7, wind: .25 });
  if (fill > 0) { smoke(c, s, { x: 960, y: 1200, n: 90, al: 3 * fill, spread: 3.2, size: 2.4, seed: 11, col: SMOKE_COL, rise: 1300 }); c.fillStyle = `rgba(${SMOKE_COL},${fill.toFixed(3)})`; c.fillRect(0, 0, W, H); }
}
// D3  89.6  "Teri adaaon se faile nasha": out of the smoke - eyes over the veil; the picture sways and doubles
function d3(c, s) {
  const w = LW("V2", 2), t0 = w[0] - .06, clear = 1 - eOut(P(s, t0, t0 + .55)), tn = w[4], cam = { z: 1.03 + P(s, t0, 92.6) * .05, x: 960, y: 540 };
  withLook(c, cam, .3, () => { paperBG(c, BG_MAROON); rings(c, s, 960, 520, steps(89.25, 92.7, .75), { r0: 220, r1: 1250, life: 1.7, col: "rgba(233,180,90,.5)", lw: 7 }); });
  withLook(c, cam, 1, () => { const sw = Math.sin(s * 1.7), a = s >= tn ? .26 : .14; [-2, -1, 1, 2].forEach(k => put(c, "her_veil", 960 + k * (70 + 26 * sw), 1165, 1170, { al: a / Math.abs(k), sh: false, rot: k * .008 * sw }));
    put(c, "her_veil", 960, 1165, 1170, { blur: 46, rot: sw * .01, sc: kick(s, [tn], .04) }); });
  wash(c, "rgba(150,20,50,.2)", "soft-light"); petals(c, s, { n: 10, seed: 37, kinds: ["rose"], size: 12, speed: .5 });
  if (clear > 0) { c.fillStyle = `rgba(${SMOKE_COL},${clear.toFixed(3)})`; c.fillRect(0, 0, W, H); }
}
// D4  92.6  "Mujhe ghayal karti teri ada": Bairan's lean - he falls back, struck, a still figure; her eyes run on old film behind him
function d4(c, s) {
  const w = LW("V2", 3), t0 = w[0] - .06, tg = w[1], q = P(s, t0, 95.4);
  paperBG(c, BG_SEPIA);
  atClip(c, U3.eyeD4, s, "her_face", HP.eye[0], HP.eye[1], 1230 + Math.sin(s * 1.3) * 8, 450, lerp(1.85, 2.05, q), { sh: false, filter: "sepia(.55) saturate(.8) contrast(1.05)" });
  filmGate(c, s, { al: .95 });
  const p = eOut(P(s, t0, t0 + .25)); put(c, HAS2("boy_lean", "boy_look"), 300, 1140 + (1 - p) * 500, 800, { blur: 40, rot: -.03 * Math.exp(-Math.max(0, s - tg) / .3) });
  if (s >= tg) { petalBurst(c, s, tg, 330, 620, { n: 24, kinds: ["rose"], v: 760, size: 15, life: 1.6 }); negFlash(c, s, tg, .07); }
}
// D5  95.4  "Teri ada, kare dil ko deewana": a wall of her ways, a torn piece per word (Bairan 1:06); she tucks her hair
const ADA = [["cu1", 300, 215, 330, 250, -.05], ["cu2", 680, 235, 330, 250, .04], ["cu3", 290, 520, 330, 250, .05], ["cu6", 690, 540, 330, 250, -.04], ["cu5", 310, 825, 330, 250, -.03], ["cu4", 680, 840, 330, 250, .05]];
function d5(c, s) {
  const w = LW("V2", 4), cam = { z: 1.02 + punch(s, .012) + P(s, 95.4, 98.6) * .03, x: 960, y: 540 };
  withLook(c, cam, .3, () => paperBG(c, BG_SLATE));
  withLook(c, cam, .8, () => mosaic(c, s, ADA.map((p, i) => p.concat([w[i]])), { rim: 10 }));
  withLook(c, cam, 1, () => put(c, "her_tuck", 1430, 1165, 1170, { blur: 46, sc: kick(s, [w[1], w[5]], .03) }));
  whiteFlash(c, s, w[5], .1, .4); sparkle(c, s, w[5] + .05, [[300, 215, 1.2], [680, 540, 1.1], [690, 840, 1.2]], 18, .5);
}
// D6  98.6  "Mujhe Teri ada, lage hatke zamane se": the world as a row of paper figures on old film (Bairan 2:00); on "hatke" she steps out in colour
function d6(c, s) {
  const w = LW("V2", 5), th = w[4], out = eOut(P(s, th, th + .3)), xs = [150, 420, 690, 1230, 1500, 1770];
  paperBG(c, out > 0 ? BG_UMBER : BG_SEPIA);
  const WK = HAS2("her_step", "her_walk");
  crowd(c, WK, xs.map((x, i) => x + (i < 3 ? -1 : 1) * out * 150), 1010, 760, "#5B4631", { al: 1 - out * .45 });
  if (out <= 0) { silFill(c, WK, 960, 1010, 760, "#4A3828", { blur: 14 }); filmGate(c, s, { al: .55 }); }
  else { put(c, WK, 960, lerp(1010, 1085, out), lerp(760, 1050, out), { blur: 46, sc: 1 + .1 * Math.exp(-(s - th) / .08) }); whiteFlash(c, s, th, .16, .85); petalBurst(c, s, th, 960, 540, { n: 20, kinds: ["sarson", "rose", "jas"], v: 820, size: 14 }); }
}
// D7  101.6  "Teri raza, to baahon me aana zara": a lotus pond, two hands reach for each other (Bairi Piya 3:06)
function d7(c, s) {
  const w = LW("V2", 6), t0 = w[0] - .06, q = P(s, t0, 105.08), tb = w[3], tz = w[6], p = eOut(P(s, tb, tz + .15));
  if (has("pond")) plateMove(c, "pond", eSine(q), [.5, .6, 1.04], [.5, .52, 1.13]); else paperBG(c, BG_MAROON);
  rings(c, s, 960, 640, [w[1], tb, w[5], tz], { r0: 40, r1: 950, life: 1.9, ry: .28, col: "rgba(246,206,134,.8)", lw: 6 });
  if (p > 0 && typeof META !== "undefined") { const K = 1.3, ox = -(1536 * K - W) / 2, oy = -83, bob = Math.sin(s * 1.4) * 6;      // the two arms as photographed, each coming in from its own edge of the frame (their cut ends stay outside it)
    [["p_handL", -1], ["p_handR", 1]].forEach(([nm, dir]) => { const m = META[nm]; if (!has(nm) || !m) return; spr(c, I(nm), ox + m.off[0] * K + dir * (1 - p) * 900, oy + m.off[1] * K + dir * bob, m.size[1] * K, { ax: 0, ay: 0, blur: 36 }); }); }
  if (s >= tz) sparkle(c, s, tz + .08, [[960, 560, 1.5], [930, 520], [990, 600]], 20, .6);
  nightStars(c, s, 16, [960, 600, 900, 330]);
}
// D8  105.1  "Mujhe pata, tu na darti zamane se": the world's eyes on her (Bairan's wall of eyes); on "na darti" they go dark and she stands
const EYEWALL = (() => { const L = []; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const i = r * 4 + q; L.push([(i % 2 ? "eyb" : "eya") + ((i >> 1) % 6 + 1), 240 + q * 480 + (hash(i) - .5) * 30, 185 + r * 355 + (hash(i * 7) - .5) * 24, 452, 330, (hash(i * 3) - .5) * .07]); } return L; })();
function eyeWall(c, s, t0, o = {}) {
  const sh = o.shuffle && s >= o.shuffle ? Math.floor((s - o.shuffle) / (S16 / 2)) + 1 : 0;
  mosaic(c, s, EYEWALL.map((p, i) => [EYEWALL[(i + sh * 5) % 12][0], p[1], p[2], p[3], p[4], p[5], t0 === undefined ? undefined : t0 + ((i * 7) % 12) * (o.step ?? .04)]), { rim: 8 });
}
function d8(c, s) {
  const w = LW("V2", 7), t0 = w[0] - .06, td = w[4], dark = s >= td, cam = { z: 1.02 + P(s, t0, 108) * .06, x: 960, y: 540 };
  withLook(c, cam, .4, () => { paperBG(c, BG_UMBER); eyeWall(c, s, t0); wash(c, dark ? "rgba(10,6,4,.8)" : "rgba(40,20,10,.25)", "multiply"); });
  withLook(c, cam, 1, () => { const p = eOut(P(s, w[1], w[1] + .2)); if (p > 0) put(c, "her_bold", 960, 1085 + (1 - p) * 1100, 1060, { blur: 46, sc: dark ? 1 + .1 * Math.exp(-(s - td) / .09) : 1 }); });
  negFlash(c, s, td, .07); petals(c, s, { n: 12, seed: 41, kinds: ["sarson", "jas"], size: 12, speed: 1.1, wind: .5 });
  [107.62, 107.81].forEach((x, i) => glitchBars(c, s, x, .08, { seed: 90 + i, span: 280 }));
}

// ============================================================ HOOK PASS 3 (108 - 120)
// E1  "Desi Girl": she sits with her back to us before a gold sun, the letters land round her (Sajani 0:11)
const LET = [["D", 400, 320], ["E", 560, 760], ["S", 290, 600], ["I", 650, 210], ["G", 1290, 240], ["I", 1490, 700], ["R", 1630, 370], ["L", 1370, 880]];
function e1(c, s) {
  const w = LW("H3", 0), ts = [0, 1, 2, 3].map(i => w[0] + i * .1).concat([0, 1, 2, 3].map(i => w[1] + i * .1)), cam = sunShot(c, s, w, { bg: BG_MAROON, stars: false, cy: 500, r: 390 });
  withLook(c, cam, .8, () => LET.forEach(([ch, x, y], i) => { const p = popIn(s, ts[i], .16); if (p <= 0) return; c.save(); c.translate(x, y); c.scale(p, p); c.rotate((hash(i * 3) - .5) * .2); c.font = '250px "Gothic"'; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = i % 2 ? CREAM : GOLD; c.shadowColor = "rgba(30,6,4,.5)"; c.shadowBlur = 18; c.shadowOffsetY = 10; c.fillText(ch, 0, 0); c.restore(); }));
  withLook(c, cam, 1, () => { spr(c, I("lotus"), 960, 1000, 800, { ax: .5, ay: .5, blur: 30 }); put(c, "her_backsit", 960, 1010, 780, { blur: 44, sc: kick(s, w, .04) }); });
  whiteFlash(c, s, 108.0, .16, .85);
}
// E2  "Pehne jab Saree": her outline filled with one saree after another (Bairan's paper figures), Banarasi on "Saree"
function e2(c, s) {
  const w = LW("H3", 1), ts = [109.5, w[0], w[0] + .29, w[1], w[2]], k = Math.max(0, lastHit(s, ts)), fin = s >= w[2], cam = { z: 1.02 + punch(s, .014), x: 960, y: 540 };
  withLook(c, cam, .3, () => paperBG(c, BG_GOLD));
  withLook(c, cam, 1, () => { const SIL_N = HAS2("her_drape", "her_pose"); silFill(c, SIL_N, 900, 1100, 1092, CREAM, { blur: 40 }); const HUE = ["hue-rotate(125deg) saturate(1.1)", "hue-rotate(-95deg) saturate(1.2)", "hue-rotate(60deg) saturate(1.15)", "hue-rotate(190deg) saturate(1.1)"];
    silFill(c, SIL_N, 900, 1092, 1072, ribTex(), { sh: false, fx: fin ? .5 : [.2, .8, .4, .65][k % 4], fy: fin ? .3 + .3 * P(s, w[2], 111) : [.2, .5, .8, .35][k % 4], z: fin ? 1.5 : 1.9, filter: fin ? undefined : HUE[k % 4], sc: kick(s, ts, .03) }); });
  withLook(c, cam, .7, () => { if (fin) block(c, s, [["SAREE", w[2], 420, "#58121B"]], 1420, 420, { from: 140 }); });
  ts.slice(1).forEach(x => whiteFlash(c, s, x, .07, .3));
}
// E3  "Lagti Gajab": one jhumka, huge, swinging; rings off it like sound (Sajani 1:53)
function e3(c, s) {
  const w = LW("H3", 2), ts = [w[0], w[1], 111.75, 112.125], cam = { z: 1.02 + punch(s, .014), x: 960, y: 540 };
  withLook(c, cam, .3, () => paperBG(c, BG_NAVY));
  withLook(c, cam, .7, () => rings(c, s, 600, 600, ts, { r0: 160, r1: 1050, life: .9, col: "#D2434A", lw: 13 }));
  withLook(c, cam, 1, () => { c.save(); c.translate(600, -70); c.rotate(Math.sin(s * 3.4) * .1 + .12 * Math.exp(-hitD(s, ts) / .12)); if (has("p_jhumka")) spr(c, I("p_jhumka"), 0, 0, 900, { ax: .5, ay: 0, blur: 40 }); c.restore(); });
  withLook(c, cam, .8, () => block(c, s, [["LAGTI", w[0], 300, CREAM], ["GAJAB", w[1], 500, "#FFF3D6"]], 1180, 200, { from: 140 }));
  sparkle(c, s, w[1] + .05, [[600, 420, 1.4], [520, 700], [690, 720, 1.1]], 20, .5);
}
// E4 / P4  "Na Na Na Na": she shakes her head - no (a single gesture)
function naHead(c, s, ts, u, pal) {
  const cam = { z: 1.02 + punch(s, .016), x: 960, y: 500 };
  withLook(c, cam, .3, () => naWall(c, s, ts, { pal }));
  withLook(c, cam, 1, () => put(c, u, 960, 1240, 1250, { blur: 46, sc: kick(s, ts, .06) }));
  ts.forEach(x => whiteFlash(c, s, x, .07, .4));
}
function e4(c, s) { naHead(c, s, LW("H3", 3), HAS2("her_shrug", "her_front"), [[GOLD, "#58121B"], ["#6E121C", CREAM], [GOLD, "#132620"], ["#132620", GOLD]]); }
// E5  "Zulfein hain Kaali": her hair flies (the clip the client liked), the words either side (Sajani 1:05)
function e5(c, s) {
  const w = LW("H3", 4), q = eSine(P(s, 114.0, 115.5)), cam = { z: 1.02 + punch(s, .012), x: 960, y: 540 };
  withLook(c, cam, .3, () => paperBG(c, BG_MAROON));
  withLook(c, cam, .7, () => { block(c, s, [["ZULFEIN", w[0], 470, CREAM], ["HAIN", w[1], 210, GOLD], ["KAALI", w[2], 400, CREAM]], 80, 90, { from: -140, gap: 10 }); });
  withLook(c, cam, 1, () => atClip(c, U3.hairE5, s, "her_hair", HP.hair[1][0], HP.hair[1][1], 1120, 520, lerp(1.3, 1.45, q), { blur: 50, flip: true }));
  petals(c, s, { n: 8, seed: 43, kinds: ["jas"], size: 10, speed: .8, wind: .2 });
}
// E6  "Aankhein Sharaabi": her eyes, huge, half out of the frame at the right edge (Bairan's giant half-face); he looks up at them, small, from the corner; on "Sharaabi" the picture sways and doubles
function e6(c, s) {
  const w = LW("H3", 5), g = w[1], q = P(s, 115.5, 117.0), z = lerp(2.5, 2.75, q), dr = s >= g, x = 1560 + (dr ? Math.sin((s - g) * 5) * 26 : 0);
  paperBG(c, BG_NAVY);
  const p = eOut(P(s, g, g + .2)); if (p > 0) gothic(c, "SHARAABI", 70 + (1 - p) * 300, 470, 1150, { hollow: true, col: GOLD, lw: 6, al: p });
  if (dr) { c.save(); c.globalAlpha = .34; atClip(c, U3.eyeE6, s, "her_face", HP.eye[0], HP.eye[1], x - 130, 520, z * 1.03, { sh: false }); c.restore(); }
  atClip(c, U3.eyeE6, s, "her_face", HP.eye[0], HP.eye[1], x, 520, z, { sh: false });
  const b = eOut(P(s, 115.5, 115.75)); put(c, HAS2("boy_up", "boy_look"), 300, 1170 + (1 - b) * 600, 620, { blur: 40 });
  if (dr) wash(c, "rgba(150,20,50,.22)", "soft-light");
  whiteFlash(c, s, 115.5, .1, .45);
}
// E7  "Sabse Alag": a wall of old brown prints; on "Alag" hers alone is in colour, up front
const OLDW = [["sar1", 250, 210], ["sar2", 720, 190], ["sar3", 1200, 215], ["sar4", 1680, 200], ["sar5", 240, 800], ["sar6", 1690, 820], ["cu4", 700, 850], ["cu5", 1210, 860]];
function herPrint(c, name, cx, cy, w, h, rot, o = {}) { photoPrint(c, cx, cy, w, h, rot, (g, x, y, ww, hh) => { g.fillStyle = o.bg || "#B9813A"; g.fillRect(x, y, ww, hh); const im = I(name), k = (o.k || 1.25) * hh / im.height; g.save(); if (o.filter) g.filter = o.filter; g.drawImage(im, x + ww / 2 - im.width * k / 2 + (o.dx || 0) * ww, y + (o.dy ?? .04) * hh, im.width * k, im.height * k); g.restore(); }, { rim: o.rim ?? 20, foot: o.foot ?? 80, seed: o.seed || 5, sc: o.sc, al: o.al }); }
function e7(c, s) {
  const w = LW("H3", 6), g = w[1], al = s >= g;
  paperBG(c, BG_SEPIA);
  c.save(); c.filter = SEP; mosaic(c, s, OLDW.map(([nm, x, y], i) => [nm, x, y, 400, 330, (hash(i * 5) - .5) * .12, 117.0 + i * .035, .5, .35]), { rim: 14 }); c.restore();
  if (al) wash(c, "rgba(20,10,4,.4)", "multiply");
  const p = eBack(P(s, w[0], w[0] + .16), 1.5); if (p > 0) herPrint(c, HAS2("her_portrait", "her_profile"), 960, 520, 520, 640, -.03, { sc: p * (al ? 1.18 + .1 * Math.exp(-(s - g) / .08) : .86), filter: al ? undefined : SEP, bg: al ? "#B9813A" : "#8E7448" });
  if (al) { whiteFlash(c, s, g, .16, .85); petalBurst(c, s, g, 960, 520, { n: 20, kinds: ["sarson", "rose", "jas"], v: 820, size: 14 }); }
}
// E8 / F8  "Na Na Na Na": the spin the client kept, before the wall of NA
function naSpin(c, s, ts, u, pal, o = {}) {
  const cam = { z: 1.02 + punch(s, .016), x: 960, y: 540 };
  withLook(c, cam, .3, () => naWall(c, s, ts, { pal }));
  withLook(c, cam, 1, () => { if (u) footSpr(c, u, s, 960, 1076, o.h || 920, { still: "dance_b", blur: 44, sc: kick(s, ts, .06) }); else put(c, "her_walk", 960, 1076, 1000, { blur: 44 }); });
  ts.forEach(x => whiteFlash(c, s, x, .07, .4));
}
function e8(c, s) { naSpin(c, s, LW("H3", 7), U3.spinE8, [["#132620", GOLD], [GOLD, "#58121B"], ["#6E121C", CREAM], [GOLD, "#132620"]]); }

// ============================================================ HOOK PASS 4 (120 - 132)
// F1  "Desi Girl": back to the title frame - dusk sky, the two heads at the edges (Bairan's opening)
function titleBack(c, s, t0) { sh01(c, 5.3 + (s - t0) * .8); whiteFlash(c, s, t0, .16, .8); }
function f1(c, s) { titleBack(c, s, 120.0); }
// F2  "Pehne jab Saree": six strips, a saree in each, drop into place on the words (Bairan's strips); SAREE across them
function f2(c, s) {
  const w = LW("H4", 1), ts = [w[0], w[0] + .19, w[0] + .38, w[1], w[1] + .1, w[2]], n = 6, sw = W / n;
  paperBG(c, BG_UMBER);
  for (let i = 0; i < n; i++) { const p = eOut(P(s, ts[i], ts[i] + .18)); if (p <= 0) continue; c.save(); c.beginPath(); c.rect(i * sw, 0, sw + 1, H); c.clip(); c.translate(0, (1 - p) * H * (i % 2 ? 1 : -1));
    c.filter = "sepia(.22) saturate(.94) brightness(.9)"; c.imageSmoothingQuality = "high"; drawCover(c, I("sar" + (i + 1)), i * sw - 260, -40, sw + 520, H + 80, .5, .34, 1); c.filter = "none";
    c.fillStyle = "rgba(250,236,206,.85)"; c.fillRect(i * sw, 0, 5, H); c.restore(); }
  if (s >= w[2]) { const p = eOut(P(s, w[2], w[2] + .14)); c.save(); c.globalAlpha = p; c.fillStyle = "rgba(60,10,16,.88)"; c.fillRect(0, 380, W, 320); c.restore(); gothic(c, "SAREE", 500 + (1 - p) * 300, 660, 920, { col: CREAM, al: p }); }
  if (has("p_sarees")) fallSpr(c, "p_sarees", s, 121.6, 300, -200, 380, 1300, 1.5, 420, { ph: 2, spin: 1.1, sway: 40 });
  whiteFlash(c, s, w[2], .1, .5);
}
// F3  "Lagti Gajab": her eyes over her mehendi palms, night and stars, lotus corners (Bairi Piya 1:01)
function f3(c, s) {
  const w = LW("H4", 2), g = w[1], cam = { z: 1.02 + punch(s, .014) + P(s, 123, 124.5) * .04, x: 960, y: 540 };
  withLook(c, cam, .3, () => { paperBG(c, NIGHT); nightStars(c, s, 50, [960, 640, 430, 560]); });
  withLook(c, cam, .6, () => { lotusCorners(c, s, 380); const p = eOut(P(s, g, g + .2)); if (p > 0) gothic(c, "GAJAB", 110 + (1 - p) * 1900, 700, 1700, { hollow: true, col: GOLD, lw: 7 }); });
  withLook(c, cam, .8, () => rings(c, s, 960, 620, [g], { r0: 200, r1: 1100, life: 1.0, col: "#F6CE86", lw: 10 }));
  withLook(c, cam, 1, () => put(c, "her_palms", 960, 1165, 1170, { blur: 46, sc: kick(s, w, .05) }));
  whiteFlash(c, s, g, .1, .45);
}
// F4  "Na Na Na Na": the finger again, before the sun
function f4(c, s) {      // she hushes us; the four NAs stack up beside her, one on each Na. (Was an empty gold disc: user, 27 Nov - "the round empty circle is looking off, put some other thing".)
  const ts = LW("H4", 3), cam = { z: 1.02 + punch(s, .016), x: 960, y: 540 }, k = Math.max(0, lastHit(s, ts));
  withLook(c, cam, .3, () => paperBG(c, BG_MAROON));
  withLook(c, cam, .7, () => [[150, 245, 250], [470, 505, 280], [150, 775, 300], [400, 1058, 300]].forEach(([x, b, w], i) => { if (s < ts[i]) return; const p = eOut(P(s, ts[i], ts[i] + .12));
    gothic(c, "NA", x - (1 - p) * 500, b, w, { hollow: i !== k, col: i % 2 ? CREAM : GOLD, lw: 6, al: p }); }));
  withLook(c, cam, 1, () => { if (has("her_hush")) put(c, "her_hush", 1548, 1150, 1160, { blur: 46, sc: kick(s, ts, .03) }); else put(c, "her_wag", 1530, 1150, 1160, { blur: 46, sc: kick(s, ts, .05) }); });
  ts.forEach(x => whiteFlash(c, s, x, .07, .35));
}
// F5  "Zulfein hain Kaali": the wave of hair again, bringing the gajra going into her bun
function f5(c, s) {
  const w = LW("H4", 4), q = P(s, 126.0, 127.5);
  paperBG(c, BG_GOLD);
  hairWipe(c, s, P(s, 125.98, 126.46), () => { plateMove(c, HAS2("hair_gajra", "hairp2"), eSine(q), [.5, .5, 1.05], [.5, .44, 1.15]); wash(c, "rgba(255,170,90,.10)", "soft-light"); });
  petals(c, s, { n: 9, seed: 47, kinds: ["jas"], size: 11, speed: .7 });
  const d = eIn(P(s, w[2] + .12, 127.5)); if (d > 0) { c.fillStyle = `rgba(8,5,4,${(d * .9).toFixed(3)})`; c.fillRect(0, 0, W, H); }
}
// F6  "Aankhein Sharaabi": her eyes full frame in red light (Bairi Piya 3:26); on "Sharaabi" a second, drunk image
function f6(c, s) {
  const w = LW("H4", 5), q = P(s, 127.5, 129.0), g = w[1], x = 960 + Math.sin(s * 1.7) * 12, z = lerp(2.2, 2.42, q);
  paperBG(c, BG_MAROON);
  for (let i = 0; i < 16; i++) bloom(c, hash(i * 7) * W, hash(i * 11 + 3) * H, 120 + hash(i) * 200, .16 + .1 * Math.sin(s * 2 + i), "255,120,80");
  if (s >= g) { c.save(); c.globalAlpha = .38; atClip(c, U3.eyeF6, s, "her_face", HP.eye[0], HP.eye[1], x + 90 * Math.sin((s - g) * 6), 480, z * 1.03, { sh: false }); c.restore(); }
  atClip(c, U3.eyeF6, s, "her_face", HP.eye[0], HP.eye[1], x, 480, z, { sh: false, rot: Math.sin(s * 1.3) * .012 });
  wash(c, "rgba(200,30,40,.26)", "soft-light"); whiteFlash(c, s, 127.5, .1, .5);
  const f = 1 - P(s, 127.5, 127.6); if (f > 0) { c.fillStyle = `rgba(8,6,10,${f.toFixed(3)})`; c.fillRect(0, 0, W, H); }
}
// F7  "Sabse Alag": the same profile twice, face to face across a zigzag (Sajani 2:45) - brown, and on "Alag" one of them in colour
function f7(c, s) {
  const w = LW("H4", 6), g = w[1], al = s >= g, p = eOut(P(s, w[0], w[0] + .2));
  zigHalf(c, -1, 960, 64, 9, () => { paperBG(c, BG_SEPIA); put(c, HAS2("her_side", "her_profile"), 440 - (1 - p) * 900, 1175, 1180, { flip: true, filter: SEP, blur: 40 }); });
  zigHalf(c, 1, 960, 64, 9, () => { paperBG(c, al ? BG_MAROON : BG_UMBER); put(c, HAS2("her_side", "her_profile"), 1480 + (1 - p) * 900, 1175, 1180, { filter: al ? undefined : SEP, blur: 40, sc: al ? 1 + .08 * Math.exp(-(s - g) / .08) : 1 }); });
  zigSeam(c, 960, 64, 9, CREAM, 8);
  if (al) { whiteFlash(c, s, g, .14, .8); sparkle(c, s, g + .08, [[1700, 220, 1.2], [1180, 760], [1760, 700, 1.1]], 18, .5); }
}
function f8(c, s) { naSpin(c, s, LW("H4", 7), U3.spinF8, [[GOLD, "#58121B"], ["#132620", CREAM], [GOLD, "#6E121C"], ["#6E121C", GOLD]], { h: 860 }); }

// a giant word with its capitals centred on (cx, cy) and never taller than maxH - so its top stays inside the frame (user, 30 Nov: BANARASI / SHAYAR / GAJAB were cut by the top edge)
const _gr = {};
function gothicC(c, str, cx, cy, w, maxH, o = {}) {
  if (!_gr[str]) { c.save(); c.font = '1000px "Gothic"'; const m = c.measureText(str); _gr[str] = (m.actualBoundingBoxAscent || 700) / m.width; c.restore(); }
  const ww = Math.min(w, maxH / _gr[str]);
  return gothic(c, str, cx - ww / 2 + (o.dx || 0), cy + ww * _gr[str] / 2 + (o.dy || 0), ww, o);
}
// a glint in gold (the white ones read as stickers on the saree - user: "make that gold shine")
function goldGlint(c, x, y, s, a = 1) {
  if (a <= 0 || s <= 0) return;
  c.save(); c.translate(x, y); c.globalAlpha *= a; c.globalCompositeOperation = "lighter";
  const g = c.createRadialGradient(0, 0, 0, 0, 0, s * 1.7); g.addColorStop(0, "rgba(255,186,64,.8)"); g.addColorStop(.4, "rgba(255,166,48,.28)"); g.addColorStop(1, "rgba(255,160,40,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 1.7, 0, TAU); c.fill();
  c.fillStyle = "rgba(255,204,104,.95)"; const k = s * .1; c.beginPath(); c.moveTo(0, -s * 1.9); c.quadraticCurveTo(k, -k, s * 1.9, 0); c.quadraticCurveTo(k, k, 0, s * 1.9); c.quadraticCurveTo(-k, k, -s * 1.9, 0); c.quadraticCurveTo(-k, -k, 0, -s * 1.9); c.fill();
  c.restore();
}
const _shn = mk(W, H);
function goldSheen(c, s, t, d, drawFig, x0, x1, al = .6) {      // drawFig(g) draws the figure exactly where the film draws it (no shadow); the band runs from x0 to x1
  const q = P(s, t, t + d); if (q <= 0 || q >= 1) return;
  const g = _shn.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.filter = "none"; g.clearRect(0, 0, W, H); drawFig(g);
  const x = lerp(x0 - 220, x1 + 220, eIO(q)), gr = g.createLinearGradient(x - 170, 0, x + 170, 150); gr.addColorStop(0, "rgba(255,186,70,0)"); gr.addColorStop(.5, "rgba(255,212,128,.9)"); gr.addColorStop(1, "rgba(255,186,70,0)");
  g.globalCompositeOperation = "source-in"; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over";
  c.save(); c.beginPath(); c.rect(x0, -200, x1 - x0, H + 400); c.clip(); c.globalCompositeOperation = "lighter"; c.globalAlpha *= al * Math.sin(Math.PI * q); c.drawImage(_shn, 0, 0); c.restore();
}
function goldSparkle(c, s, t, pts, size = 16, life = .6) { const d = s - t; if (d < 0 || d > life + pts.length * .05) return; pts.forEach(([x, y, k], i) => { const q = clamp((d - i * .05) / (life - .1)); if (q > 0 && q < 1) goldGlint(c, x, y, size * (k || 1) * Math.sin(Math.PI * q), .95); }); }

// ============================================================ VERSE 3 - the ornaments, each as the line names it
// G1  132.0  "Saree banarasi hai kamaal": the Banarasi weave fills the frame; she holds the pallu open
function g1(c, s) {
  const w = LW("V3", 0), q = P(s, 132.0, 134.55), cam = { z: 1.02 + q * .04, x: 960, y: 540 };
  withLook(c, cam, .3, () => { plateMove(c, HAS2("brocade", "sar1"), q, [.3, .3, 1.5], [.62, .42, 1.32]); wash(c, "rgba(10,6,12,.5)", "multiply"); });
  withLook(c, cam, .6, () => { const p = eOut(P(s, w[1], w[1] + .22)); if (p > 0) gothicC(c, "BANARASI", 960, 560, 1720, 800, { hollow: true, col: GOLD, lw: 7, dx: (1 - p) * 1900 }); });
  withLook(c, cam, 1, () => { const p = eOut(P(s, 132.0, 132.26)); put(c, "her_drape", 960, 1085 + (1 - p) * 300, 1050, { blur: 46, al: clamp(p * 2), sc: kick(s, [w[3]], .04) });
    [w[1] + .1, w[3]].forEach(t => goldSheen(c, s, t, .8, g => put(g, "her_drape", 960, 1085, 1050, { sh: false, sc: kick(s, [w[3]], .04) }), 1000, 1325, .5));      // the gold of the weave catches the light: once on "banarasi", once on "kamaal"
    goldSparkle(c, s, w[3] + .12, [[1160, 420, 1.3], [1020, 300, 1], [1240, 640, 1.1], [1090, 760, .9], [820, 560, .8]], 22, .7); });      // user, 30 Nov: no border waving over her head; the shine in gold, on the weave
}
// G2  134.6  "aur Kamarbandh bhi lajawaab": the waist chain close; rings off it
function g2(c, s) {
  const w = LW("V3", 1), t0 = w[0] - .06, q = P(s, t0, 137.86);
  plateMove(c, HAS2("kamar", "cu4"), eSine(q), [.5, .5, 1.04], [.5, .5, 1.17]);
  rings(c, s, 960, 560, [w[1], w[3]], { r0: 120, r1: 1100, life: 1.2, col: GOLD, lw: 9 });
  if (!has("kamar") && has("p_kamar") && s >= w[1]) { const d = s - w[1], p = eOut(P(s, w[1], w[1] + .25)); c.save(); c.translate(960, -30 - (1 - p) * 500); c.rotate(Math.sin(d * 3.2) * .05 * Math.exp(-d * .5)); const im = I("p_kamar"); spr(c, im, 0, 0, 1500 * im.height / im.width, { ax: .5, ay: 0, blur: 30 }); c.restore(); }
  block(c, s, [["LAJAWAAB", w[3], 620, CREAM]], 1210, 560, { from: 140 });
  whiteFlash(c, s, w[1], .1, .4);
}
// G3  137.9  "Suni thi kalai maine kangan diladi": his hand, her wrist, the kangan; on "kangan" she swings in sitting in one (Sajani's hoop, 0:55)
function g3(c, s) {
  const w = LW("V3", 2), t0 = w[0] - .06, tk = w[4];
  if (s < tk) { plateMove(c, HAS2("kangan_hands", "cu3"), eSine(P(s, t0, tk)), [.5, .5, 1.04], [.5, .5, 1.14]); }
  else { const d = s - tk, p = eOut(P(s, tk, tk + .3)); paperBG(c, BG_GOLD); rings(c, s, 960, 520, [tk, w[5]], { r0: 420, r1: 1250, life: 1.0, col: "#58121B", lw: 11 });
    c.save(); c.translate(960, -420); c.rotate(Math.sin(d * 4.4) * .15 * Math.exp(-d * .9) + (1 - p) * .9); rope(c, 0, 0, 0, 470, 10); put(c, "her_kangan", 0, 1500, 1060, { blur: 46 }); c.restore();
    whiteFlash(c, s, tk, .14, .75); sparkle(c, s, w[5] + .05, [[700, 300, 1.3], [1230, 280, 1.2], [960, 110, 1.1]], 20, .5); }
}
// G4  140.7  "Mujhe achhi lagi to fir choodi jama di": the bangle stall; from "choodi" the colours change on every sixteenth and stacks pile up
function g4(c, s) {
  const w = LW("V3", 3), t0 = w[0] - .06, tc = w[5], k = s >= tc ? Math.floor((s - tc) / S16) + 1 : 0;
  plateMove(c, HAS2("choodi", "cu3"), eSine(P(s, t0, 143.54)), [.5, .5, 1.04 + (k ? .05 * Math.exp(-((s - tc) % S16) / .05) : 0)], [.5, .5, 1.16 + (k ? .05 * Math.exp(-((s - tc) % S16) / .05) : 0)]);
  if (!has("choodi") && has("p_choodi")) for (let i = 0; i < 6; i++) { const t = tc + i * S16; if (s >= t) popSpr(c, I("p_choodi"), 230 + i * 292, 930, 300, s, t, { filter: `hue-rotate(${i * 61}deg)`, ph: i, d: .14, blur: 30 }); }
  block(c, s, [["CHOODI", tc, 520, CREAM]], 1240, 80, { from: 140 });
}
// G5  143.5  "Mehendi hathon mein, Pairon mein payal": one tilt from her palms down to her feet (Bairan's tilt), a ring for every bell
function g5(c, s) {
  const w = LW("V3", 4), t0 = w[0] - .06, tt = w[3] - .1, p = eIO(P(s, tt, tt + .24)), q = P(s, t0, 146.93);
  c.save(); c.translate(0, -p * (H + 40)); c.imageSmoothingQuality = "high";
  if (p < 1) { c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); drawCover(c, I(HAS2("mehendi", "cu3")), -30, -20, W + 60, H + 40, .5, .5, lerp(1.04, 1.12, q)); c.restore(); }
  if (p > 0) { c.save(); c.beginPath(); c.rect(0, H + 40, W, H); c.clip(); drawCover(c, I(HAS2("payal", "cu5")), -30, H + 20, W + 60, H + 40, .5, .5, lerp(1.04, 1.12, q)); c.restore(); }
  c.restore();
  if (p >= 1) rings(c, s, 960, 640, [w[5], w[5] + .375], { r0: 60, r1: 820, life: 1.0, ry: .5, col: "rgba(250,236,206,.85)", lw: 7 });
  sparkle(c, s, w[0] + .1, [[640, 480, 1.3], [1280, 470, 1.3], [960, 300, 1.1]], 20, .6);
}
// G6  146.9  "Husn dekh main ban gaya shayar": he writes by the lamp, the pages fly up - each one a detail of her (Bairan's sheets)
function g6(c, s) {
  const w = LW("V3", 5), t0 = w[0] - .06, ts = w[5], cam = { z: 1.02 + P(s, t0, 149.97) * .05, x: 960, y: 560 };
  withLook(c, cam, .3, () => { if (has("haveli")) { softPlate(c, "haveli", .5, .5, 1.05, 16, "hv_g6"); wash(c, "rgba(16,8,6,.6)", "multiply"); } else paperBG(c, BG_SLATE); });
  withLook(c, cam, .6, () => { const p = eOut(P(s, ts, ts + .22)); if (p > 0) gothicC(c, "SHAYAR", 960, 500, 1620, 760, { hollow: true, col: GOLD, lw: 7, dx: (1 - p) * 1900 }); });
  withLook(c, cam, .9, () => sheetsUp(c, s, w[1], 960, 760, ["cu1", "cu3", "cu5", "cu2", "cu4", "cu6"], { step: .2 }));
  withLook(c, cam, 1, () => { const p = eOut(P(s, t0, t0 + .25)); put(c, HAS2("boy_shayar", "boy_look"), 960, 1140 + (1 - p) * 600, 760, { blur: 40 }); });
  bloom(c, 960, 800, 520, .16, "255,190,110");
}
// G7  150.0  "Aankhon me jaadu" - her eyes, sparks winding out of them; "Baatein bekabu" - the words run wild in bands behind her laugh
function g7(c, s) {
  const w = LW("V3", 6), tb = w[3];
  if (s < tb) { const d = Math.max(0, s - w[2]);
    paperBG(c, NIGHT); nightStars(c, s, 50, [960, 500, 720, 250]);
    for (let i = 0; i < 70; i++) { const a = i * .42 + s * 2.2, r = 40 + i * 9 * (s >= w[2] ? 1 + d * 1.2 : 1); glint(c, 960 + Math.cos(a) * r * 1.5, 500 + Math.sin(a) * r * .8, 5 + (i % 5) * 3, .35 + .6 * Math.abs(Math.sin(s * 6 + i))); }
    eyeWin(c, s, U3.eyeG7, 960, 500, 1320, { tone: "nat", rim: 6, sc: kick(s, [w[0], w[2]], .04) });
    if (s >= w[2]) { whiteFlash(c, s, w[2], .1, .5); [[330, 200, 44, 8], [1600, 220, 36, 8], [250, 830, 30, 4], [1680, 820, 46, 8]].forEach(([x, y, r, n], i) => { const p = popIn(s, w[2] + i * .04, .2); if (p > 0) star(c, x, y, r * p, n, { rot: s * .6 + i, col: "#FFF3D0" }); }); }
  } else { const str = s >= w[4] ? "baatein  bekabu  " : "baatein  ";
    paperBG(c, BG_MAROON);
    [[-.10, 120, 330, GOLD, "#58121B"], [.07, 350, -420, "#132620", CREAM], [-.05, 600, 520, GOLD, "#58121B"], [.11, 820, -380, "#132620", GOLD]].forEach(([ang, y, sp, bg, col], i) => { c.save(); c.translate(960, 540); c.rotate(ang); c.scale(1.2, 1); c.translate(-960, -540); marquee(c, s + i, str, y, 150, { font: '"CormI"', bg, col, sp, k: .82, base: .76 }); c.restore(); });
    put(c, HAS2("her_chatter", "her_laugh"), 960, 1175, 1120, { blur: 46, sc: kick(s, [w[3], w[4]], .05), rot: Math.sin(s * 8) * .006 });
    whiteFlash(c, s, tb, .1, .5); }
}
// G8  152.9  "Kehde jo pyar se Kaise na manu!": she says it softly; a rose goes from him to her
function g8(c, s) {
  const w = LW("V3", 7), t0 = w[0] - .06, tp = w[2], cam = look(s, [[t0, 1.0, 960, 540], [156.0, 1.08, 1040, 520]]), fl = eIn(P(s, 155.84, 156.0));
  withLook(c, cam, .3, () => { if (has("jharokha")) softPlate(c, "jharokha", .5, .5, 1.05, 10, "jh_g8"); else paperBG(c, BG_GOLD); wash(c, "rgba(40,14,8,.25)", "multiply"); });
  withLook(c, cam, 1, () => { put(c, HAS2("her_whisper", "her_tuck"), 1330, 1170, 1170, { blur: 46, sc: kick(s, [w[0]], .03) }); });
  withLook(c, cam, 1.15, () => { const p = eOut(P(s, t0, t0 + .3)); put(c, HAS2("boy_rose", "boy_look"), 330, 1180 + (1 - p) * 600, 640, { blur: 40 }); });
  if (s >= tp) { const u = eOut(P(s, tp, tp + .7)); chalkHeart(c, 760, 300, 80, P(s, tp, tp + .5), { col: "rgba(245,110,120,.95)", w: 6 }); if (s >= tp + .35) chalkHeart(c, 640, 430, 46, P(s, tp + .35, tp + .75), { col: "rgba(245,110,120,.85)", w: 5, seed: 4 }); void u; }      // user, 30 Nov: the rose that flew over and stayed upside down on her is gone (his rose stays behind his back)
  petals(c, s, { n: 10, seed: 51, kinds: ["rose", "jas"], size: 12, speed: .6 });
  if (fl > 0) flash(c, fl * .95);
}

// ============================================================ LAST HOOK (156 - 168): the first hook's shots come back with new pictures
function p1(c, s) {
  const w = LW("H5", 0), cam = { z: 1.02 + punch(s, .02), x: 960, y: 540 }, fl = Math.floor(s * 8), jx = (hash(fl * 3) - .5) * 5, jy = (hash(fl * 5) - .5) * 5;
  withLook(c, cam, .2, () => paperBG(c, BG_MAROON));
  const a = eOut(P(s, w[0], w[0] + .13)), b = eOut(P(s, w[1], w[1] + .13));
  withLook(c, cam, .6, () => { if (a > 0) gothic(c, "DESI", 70 + jx - (1 - a) * 950, 900 + jy, 760, { col: GOLD }); if (b > 0) gothic(c, "GIRL", 1090 - jx + (1 - b) * 950, 900 - jy, 760, { col: GOLD }); });
  withLook(c, cam, 1, () => put(c, HAS2("her_hero", "her_walk"), 960, 1080, 1060, { blur: 46, sc: kick(s, w, .06) }));
  petalBurst(c, s, w[0], 960, 560, { n: 26, kinds: ["sarson", "sarson", "rose", "jas"], v: 900, size: 15, life: 1.4 }); whiteFlash(c, s, 156.0, .18, .9);
}
function p2(c, s) {
  const w = LW("H5", 1), tj = w[1], ts = w[2], grow = eIO(P(s, tj, tj + .2)), k = s >= ts ? Math.floor((s - ts) / S16) + 1 : 0, cam = { z: 1.02 + punch(s, .016), x: 960, y: 540 };
  withLook(c, cam, .3, () => { if (grow >= 1) { if (k) sarBG(c, k, 1.04); else { plateMove(c, HAS2("brocade", "sar1"), 0, [.5, .3, 1.3], [.5, .3, 1.3]); wash(c, "rgba(10,6,12,.3)", "multiply"); } } else paperBG(c, BG_MAROON); });
  if (grow < 1) { const p = eBack(P(s, w[0], w[0] + .16), 1.5); if (p > 0) { const wd = lerp(430, 2500, grow); photoPrint(c, lerp(lerp(960, 1500, p), 960, grow), lerp(lerp(600, 330, p), 540, grow), wd, wd * .62, .1 * (1 - grow), cov(HAS2("brocade", "sar1"), .5, .3, 1.3), { rim: 14, seed: 9, sc: lerp(.5, 1, p) }); } }
  withLook(c, cam, 1, () => put(c, HAS2("her_hero", "her_walk"), 960, 1080, 1060, { blur: 46, sc: kick(s, [ts], .04) }));
  if (k) glitchBars(c, s, ts + (k - 1) * S16, .05, { seed: 120 + k, span: 260 });
}
function p3(c, s) {
  const w = LW("H5", 2), g = w[1], cam = { z: 1.02 + punch(s, .014) + P(s, 159, 160.5) * .03, x: 960, y: 540 };
  withLook(c, cam, .3, () => paperBG(c, BG_SLATE));
  withLook(c, cam, .6, () => { const p = eOut(P(s, g, g + .16)); if (p > 0) gothicC(c, "GAJAB", 960, 560, 1700, 800, { col: GOLD, al: p, dy: (1 - p) * 200 }); });
  withLook(c, cam, 1, () => { put(c, HAS2("her_pallu", "her_laugh"), 960, 1170, 1170, { blur: 46, sc: kick(s, w, .05) });
    [["p_jhumka", 300, 110, -.08], ["p_jhumka2", 1620, 110, .08]].forEach(([nm, x, y, r], i) => { if (has(nm)) popSpr(c, I(nm), x, y, 330, s, g + i * .08, { ax: .5, ay: 0, rot: r, ph: i, d: .16 }); }); });
  whiteFlash(c, s, g, .1, .5);
}
function p4(c, s) {
  const ts = LW("H5", 3), BGS = [BG_GOLD, BG_MAROON, BG_SLATE, BG_UMBER], k = Math.max(0, lastHit(s, ts)), cam = { z: 1.02 + punch(s, .016), x: 960, y: 500 };
  withLook(c, cam, .2, () => paperBG(c, BGS[k]));
  withLook(c, cam, .6, () => { for (let i = 0; i <= k; i++) if (s >= ts[i]) gothic(c, "NA", 110 + i * 440, 520 + (i % 2) * 330, 330, { hollow: i !== k, col: k >= 2 ? CREAM : "#FFF7E4", lw: 6, shc: "rgba(40,20,8,.3)" }); });
  withLook(c, cam, 1, () => put(c, HAS2("her_stop", "her_front"), 960 + [-140, 140, -100, 110][k], 1240, 1250, { blur: 46, sc: kick(s, ts, .06) }));
  ts.forEach(x => whiteFlash(c, s, x, .07, .45));
}
function p5(c, s) {
  const w = LW("H5", 4), q = eSine(P(s, 162.0, 163.1)), d = eIn(P(s, w[2] + .1, 163.48)), hp = HP.hair;
  if (has("jharokha")) softPlate(c, "jharokha", .5, .5, 1.05, 10, "jh_p5"); else paperBG(c, BG_DUSK);
  bloom(c, 1600, 300, 700, .18);
  atClip(c, U3.hairP5, s, "her_hair", lerp(hp[1][0], hp[0][0], q), lerp(hp[1][1], hp[0][1], q), 960, 540, lerp(1.25, 1.8, q) * (1 + d * 6), { blur: 50 });
  petals(c, s, { n: 9, seed: 53, kinds: ["jas"], size: 10, speed: .7, wind: .12 });
  if (d > 0) { c.fillStyle = `rgba(8,6,10,${eIn(P(s, w[2] + .2, 163.47)).toFixed(3)})`; c.fillRect(0, 0, W, H); }
}
// P6  "Aankhein Sharaabi": the keyhole again - from "Sharaabi" a new pair of eyes in it every 0.094 s while we fall towards it (Bairi's keyhole + Bairan's switching)
function p6(c, s) {
  const w = LW("H5", 5), B = w[1], i = s >= B ? Math.floor((s - B) / (S16 / 2)) : -1, z = 1 + .06 * P(s, 163.5, B) + eIn(P(s, B, 165.0)) * 1.5;
  keyShot(c, s, z, (cc, ex, ey, bot, K) => { if (i < 0) keyEye(cc, HAS2("eye_macro", "eya1"), 510 * K, ex, ey, bot, K); else keyEye(cc, (i % 2 ? "eyb" : "eya") + ((i >> 1) % 6 + 1), 1080 * K, ex, ey, bot, K); }, 1);
  if (i >= 0) glitchBars(c, s, B + i * (S16 / 2), .05, { seed: 130 + i, span: 260 });
  const f = 1 - P(s, 163.5, 163.6); if (f > 0) { c.fillStyle = `rgba(8,6,10,${f.toFixed(3)})`; c.fillRect(0, 0, W, H); }
}
// P7  "Sabse Alag": the poster again - she between the two of them (they from behind), old-photo brown until "Alag"
function p7(c, s) {
  const w = LW("H5", 6), g = w[1], al = s >= g, cam = { z: 1.02 + punch(s, .014), x: 960, y: 540 };
  c.save(); if (!al) c.filter = SEP;
  withLook(c, cam, .3, () => sky(c)); withLook(c, cam, .55, () => skyClouds(c, s - 150));
  { const bb = eOut(P(s, 165.02, 165.24)), hh = eOut(P(s, 165.14, 165.40));
    withLook(c, cam, 1, () => { if (hh > 0) put(c, HAS2("her_poster", "her_pose"), 960, 1100 + (1 - hh) * 1300, 1060, { blur: 40, sc: al ? 1 + .1 * Math.exp(-(s - g) / .08) : 1 }); });
    withLook(c, cam, 1.22, () => boysBack(c, (1 - bb) * 700)); }
  c.restore();
  if (al) { whiteFlash(c, s, g, .16, .85); petalBurst(c, s, g, 960, 520, { n: 22, kinds: ["sarson", "rose", "jas"], v: 820, size: 14 }); }
}
function p8(c, s) { const ts = LW("H5", 7), cam = sunShot(c, s, ts, { bg: BG_MAROON, stars: false }); withLook(c, cam, 1, () => { if (U3.spinP8) footSpr(c, U3.spinP8, s, 960, 1076, 900, { still: "dance_b", blur: 44, sc: kick(s, ts, .05) }); else put(c, "her_walk", 960, 1076, 1000, { blur: 44 }); }); ts.forEach(x => whiteFlash(c, s, x, .07, .32)); }

// ============================================================ OUTRO (168 - 180) and the end card
function o1(c, s) {
  const w0 = LW("OUT", 0), q = P(s, 168.0, 169.1), w = lerp(560, 760, eOut(q)) * kick(s, w0, .06), ih = w * 258 / 840;
  tunnel(c, s, "DESI GIRL", 960 - w / 2, 520 - ih / 2, w, ih, { flow: .55, bg: "#B9813A", col: "#58121B" });
  eyeWin(c, s, U3.eyeO1, 960, 520, w, { tone: "nat", rim: 6 }); whiteFlash(c, s, 168.0, .14, .8);
}
function stutter(c, s, ts, o = {}) {      // "da-da-Desi" again: the whole frame is the word in bands, the two jhumkas swing in on the hits, the frame jumps in on each one
  const k = Math.max(0, lastHit(s, ts)), z = [1.04, 1.2][k] * (1 + .05 * Math.exp(-hitD(s, ts) / .06)), cam = { z, x: 960, y: 540 }, on = s >= ts[0], A = o.a || "#6E121C", B = o.b || "#132620";
  withLook(c, cam, .5, () => { paperBG(c, o.bg || BG_GOLD); if (on) for (let r = 0; r < 4; r++) marquee(c, s * (r % 2 ? -1 : 1) + r * .6, "द-द-Desi  ✦  ", 40 + r * 215, 170, { bg: r % 2 ? B : A, col: r % 2 ? GOLD : undefined, sp: 280 + r * 30 }); });
  if (o.front) withLook(c, cam, 1, () => o.front(c, s, ts));      // 30 Nov (client): the two big jhumkas are gone. O2: her profile in black and white, only her jhumka moves; O6: the bands alone
  ts.forEach((x, i) => { glitchBars(c, s, x, .07, { seed: 140 + i, span: 260 }); whiteFlash(c, s, x, .06, .3); });
}
// O2 (client, 30 Nov): "remove both the jhumkas; keep the girl in side profile in the centre in black and white, just her jhumka in motion".
// her_prof2_bare = her profile with a bare ear (81); the earring of the same photograph (80) is two cut pieces: the stud stays on her ear, the bell hangs from its link and swings on every "da-da" - in gold.
const JHP = { stud: [529.8, 616.4, 117, 89], bell: [529.8, 698.4, 117, 102], link: [596.3, 701.4] };      // raw px of 81_her_profile2_bare (work/jhumka_piece.py)
function profileJhumka(c, s, ts) {
  if (!has("her_prof2_bare") || !has("p_jhumkaP") || !has("p_studP") || typeof META === "undefined" || !META.her_prof2_bare) return;
  const m = META.her_prof2_bare, HS = 1400, K = HS / m.size[1], p = eOut(P(s, 169.1, 169.36)), bx = 940, by = 1470 + (1 - p) * 1000, X0 = bx - m.size[0] * K / 2 - m.off[0] * K, Y0 = by - HS - m.off[1] * K;
  spr(c, I("her_prof2_bare"), bx, by, HS, { filter: "grayscale(1) contrast(1.1) brightness(1.03)", blur: 46 });
  { const g = c.createLinearGradient(0, 900, 0, 1100); g.addColorStop(0, "rgba(10,8,6,0)"); g.addColorStop(1, "rgba(10,8,6,.5)"); c.fillStyle = g; c.fillRect(-200, 900, W + 400, 300); }      // the lyric line reads over her necklace
  const k = lastHit(s, ts), d = k >= 0 ? s - ts[k] : 9, th = (k >= 0 ? .36 * Math.sin(d * 10.5) * Math.exp(-d * 1.9) : 0) + .035 * Math.sin(s * 3.1);
  spr(c, I("p_studP"), X0 + JHP.stud[0] * K, Y0 + JHP.stud[1] * K, JHP.stud[3] * K, { ax: 0, ay: 0, blur: 8, sx: -4, sy: 3, shc: "rgba(20,10,4,.4)" });
  c.save(); c.translate(X0 + JHP.link[0] * K, Y0 + JHP.link[1] * K); c.rotate(th); c.shadowColor = "rgba(20,10,4,.5)"; c.shadowBlur = 18; c.shadowOffsetX = -13; c.shadowOffsetY = 8; c.imageSmoothingQuality = "high";
  c.drawImage(I("p_jhumkaP"), (JHP.bell[0] - JHP.link[0]) * K, (JHP.bell[1] - JHP.link[1]) * K, JHP.bell[2] * K, JHP.bell[3] * K); c.restore();
}
function o2(c, s) { stutter(c, s, LW("OUT", 1), { front: profileJhumka }); }
function o3(c, s) {      // "Desi Girl": the title over the turning wheels of jhumkas
  const w = LW("OUT", 2), cam = { z: 1.02 + punch(s, .016), x: 960, y: 540 };
  withLook(c, cam, .3, () => paperBG(c, BG_MAROON));
  withLook(c, cam, .7, () => { wheel(c, "p_jhumka2", 960, 540, 14, 760, 250, -s * .5); wheel(c, "p_jhumka", 960, 540, 10, 500, 250, s * .8, { al: .95 }); });
  withLook(c, cam, 1, () => { const p = eBack(P(s, w[0], w[0] + .18), 1.5); if (p > 0) { disc(c, 960, 540, 330 * p, SUN); lockup(c, 960, 540, 104, { sc: p * kick(s, [w[1]], .08) }); } });
  whiteFlash(c, s, 171.0, .12, .6);
}
function o4(c, s) { const ts = LW("OUT", 3), cam = { z: 1.02 + punch(s, .016), x: 960, y: 540 }; withLook(c, cam, .3, () => naWall(c, s, ts, { pal: [["#132620", GOLD], ["#6E121C", CREAM], [GOLD, "#58121B"], ["#132620", CREAM]] })); withLook(c, cam, 1, () => { if (has("her_hmph")) put(c, "her_hmph", 960, 1150, 1160, { blur: 46, sc: kick(s, ts, .05) }); else put(c, "her_wag", 390, 1150, 1160, { blur: 46, sc: kick(s, ts, .05), flip: true }); }); ts.forEach(x => whiteFlash(c, s, x, .07, .4)); }
function o5(c, s) { titleBack(c, s, 174.0); }
function o6(c, s) { stutter(c, s, LW("OUT", 5), { flip: true, bg: BG_MAROON, a: "#B9813A", b: "#132620" }); }
function o7(c, s) {      // "Desi Girl": she walks off and looks back at us once
  const w = LW("OUT", 6), q = P(s, 177.0, 178.5), cam = look(s, [[177.0, 1.0, 960, 540], [178.5, 1.07, 960, 520]]);
  withLook(c, cam, .3, () => { if (has("jharokha")) softPlate(c, "jharokha", .5, .5, 1.05, 7, "jh_o7"); else sky(c); });
  withLook(c, cam, 1, () => put(c, HAS2("her_bye", "her_lookback"), 960 + q * 40, 1080 - q * 20, 1040 * (1 - q * .06), { blur: 46 }));
  // 2 Dec, client: "2:58 - remove the Desi Girl text from the top" (the pink lockup came in on "Girl", over her head)
  petals(c, s, { n: 14, seed: 57, kinds: ["sarson", "rose", "jas"], size: 12, speed: .8 }); whiteFlash(c, s, 177.0, .1, .5);
}
function o8(c, s) { const ts = LW("OUT", 7), cam = sunShot(c, s, ts, { bg: NIGHT }); withLook(c, cam, 1, () => { if (U3.spinO8) footSpr(c, U3.spinO8, s, 960, 1076, 900, { still: "dance_b", blur: 44, sc: kick(s, ts, .05) }); else put(c, "her_walk", 960, 1076, 1000, { blur: 44 }); }); ts.forEach(x => whiteFlash(c, s, x, .07, .32)); const f = eIn(P(s, 179.82, 180.0)); if (f > 0) flash(c, f * .95); }
// END  180.0 - 184.5 (the music has stopped): Bairi Piya's end card - a cream starburst with the title, the two names under it
function endCard(c, s) {
  const p = eBack(P(s, 180.0, 180.35), 1.4), cam = { z: 1 + P(s, 180, 184.5) * .04, x: 960, y: 540 };
  withLook(c, cam, .3, () => { paperBG(c, NIGHT); nightStars(c, s, 40, [960, 520, 760, 420]); });
  withLook(c, cam, .6, () => lotusCorners(c, s, 340));
  withLook(c, cam, 1, () => { if (p > 0) { c.save(); c.translate(960, 500); c.scale(p, p); c.translate(-960, -500); burst(c, 960, 500, 400, 13, 5, { rot: Math.sin(s * .4) * .02 }); lockup(c, 960, 480, 104, {}); c.restore(); } });
  const b = P(s, 180.7, 181.1); nameTag(c, "DARSH", 700, 960, 40, b, "center"); nameTag(c, "x", 960, 960, 34, b, "center"); nameTag(c, "SHOONYA", 1240, 960, 40, b, "center");
  const f = 1 - eOut(P(s, 180.0, 180.3)); if (f > 0) flash(c, f * .9);
}

// ------------------------------------------------------------ the keyhole plate (cut-out with its opening keyed out): KEY = raw-picture geometry, set once the picture is in
const KEYH = { h: 1040, cx: 960, cy: 530, hole: [4, -15, 178, 378], head: -98 };      // 30 Nov: plate 900 -> 1040 (user: "make the keyhole a bit more big"); hole / head are for a 900-px plate and scale with h; head = the middle of the round top of the opening, from the hole centre
//       // p_keyhole (brass plate, its opening already transparent): plate height on screen, centre; hole = offset of its centre from the plate centre + box (a little larger than the opening, hidden under the rim)
function keyShot(c, s, z, inside, al = 1, o = {}) {
  const K = KEYH.h / 900, hx = KEYH.cx + KEYH.hole[0] * K, hy = KEYH.cy + KEYH.hole[1] * K, hw = KEYH.hole[2] * K, hh = KEYH.hole[3] * K;
  c.save(); c.translate(hx, hy); c.scale(z, z); c.translate(-hx, -hy);
  c.save(); c.beginPath(); c.rect(-4000, -4000, 9900, 9100); c.rect(hx - hw / 2, hy - hh / 2, hw, hh); c.clip("evenodd"); paperBG(c, BG_UMBER); c.fillStyle = "rgba(14,7,4,.72)"; c.fillRect(-4000, -4000, 9900, 9100); c.restore();      // the door: dark, plain
  if (inside && al > 0) { c.save(); c.globalAlpha *= al; c.beginPath(); c.rect(hx - hw / 2 - 2, hy - hh / 2 - 2, hw + 4, hh + 4); c.clip(); inside(c, hx, hy + KEYH.head * K, hy + hh / 2 + 4, K); c.restore(); }      // inside(c, ex, ey, bottom, K): (ex, ey) = where the iris goes
  if (has("p_keyhole")) put(c, "p_keyhole", KEYH.cx, KEYH.cy + KEYH.h / 2, KEYH.h, { blur: 40 });
  c.restore();
}

// the picture behind the keyhole: the point (fx, fy) of it - the iris - sits in the middle of the round head of the opening (user, 30 Nov: "the eye is off to the right, make it centre and visible").
// Where the picture ends above the bottom of the slot, its own mirror image (cheek) goes on, in shadow. pw = picture width on screen.
const EYF = { eye_macro: [.605, .50], eya1: [.38, .66], eya2: [.385, .65], eya3: [.365, .60], eya4: [.39, .63], eya5: [.37, .57], eya6: [.40, .54], eyb1: [.36, .655], eyb2: [.395, .66], eyb3: [.395, .66], eyb4: [.415, .67], eyb5: [.39, .67], eyb6: [.40, .71] };
function keyEye(cc, name, pw, ex, ey, bottom, K) {
  const im = I(name), f = EYF[name] || [.5, .5], ar = im.height / im.width; pw = Math.max(pw, (bottom - ey) / Math.max(.3, 1.88 - 2 * f[1]) / ar);      // large enough that the mirrored part is only cheek
  const ph = pw * ar, x = ex - f[0] * pw, y = ey - f[1] * ph;
  cc.imageSmoothingQuality = "high"; cc.drawImage(im, x, y, pw, ph);
  if (y + ph < bottom) { cc.save(); cc.translate(0, 2 * (y + ph)); cc.scale(1, -1); cc.drawImage(im, x, y, pw, ph); cc.restore(); }
  const g = cc.createRadialGradient(ex, ey, 52 * K, ex, ey, 150 * K); g.addColorStop(0, "rgba(12,5,2,0)"); g.addColorStop(1, "rgba(12,5,2,.62)"); cc.fillStyle = g; cc.fillRect(ex - 300 * K, ey - 300 * K, 600 * K, bottom - ey + 320 * K);      // light in the round head, shadow down the slot
}

// ------------------------------------------------------------ scene list of the full song
SC[SC.length - 1].t1 = 36.0;                                               // H8 was open-ended in the sample
const WH = (dir, ax = "x") => ({ kind: "whip", axis: ax, dir, d: .16, pre: .08 }), ST = seed => ({ kind: "strips", d: .2, pre: .1, seed }), FL = { kind: "flash", d: .12, pre: .04 };
const F0 = (sec, i) => LYR[LINE0[sec] + i].w[0][2] - .06;                 // a verse shot starts just before its line
[
  ["A1 Desi Girl (type tunnel, her eyes)", 36.0, a1, FL], ["A2 Pehne jab Saree (ribbons)", 37.5, a2, WH(1)], ["A3 Lagti Gajab (portrait, striped sheet)", 39.0, a3], ["A4 Na Na Na Na (finger)", 40.5, a4],
  ["A5 Zulfein (wave of hair)", 42.0, a5], ["A6 Aankhein Sharaabi (eye planet)", 43.5, a6], ["A7 Sabse Alag (three of her)", 45.0, a7, ST(21)], ["A8 Na Na Na Na (sun, spin)", 46.5, a8, FL],
  ["B1 da-da-Desi (bands behind her head)", 48.0, b1, ST(23)], ["B2 Maharani", 51.0, b2, WH(1)], ["B3 Jhumke aur Bindi (wheels)", 54.0, b3, FL], ["B4 Swag hai Nawabi", 57.0, b4], ["B5 hasti / ruk jata hai ye Pal", 60.0, b5, WH(-1)],
  ["B6 Aashiqon ke dil", 63.0, b6, ST(25)], ["B7 Classy / Crazy / Nakhre Hazaar", 66.0, b7, WH(1)], ["B8 Desi vibe (record)", 69.0, b8, WH(-1)],
  ["C1 break: dust, spark, sun, eye", 72.0, c1], ["C2 break: keyhole, through it", 78.0, c2, { kind: "fade", d: .5, pre: .25 }],
  ["D1 Kajra", 84.0, d1], ["D2 Khushbu (smoke)", F0("V2", 1), d2, WH(1)], ["D3 nasha (veil)", F0("V2", 2), d3], ["D4 ghayal (lean, old film)", F0("V2", 3), d4, ST(27)],
  ["D5 Teri ada (wall of her ways)", F0("V2", 4), d5, WH(-1)], ["D6 hatke zamane se", F0("V2", 5), d6, ST(29)], ["D7 baahon me aana (pond, hands)", F0("V2", 6), d7, { kind: "fade", d: .3, pre: .15 }], ["D8 na darti zamane se", F0("V2", 7), d8, WH(1, "y")],
  ["E1 Desi Girl (sun, letters)", 108.0, e1, FL], ["E2 Pehne jab Saree (outline of sarees)", 109.5, e2, WH(-1)], ["E3 Lagti Gajab (jhumka, rings)", 111.0, e3], ["E4 Na Na Na Na (head)", 112.5, e4],
  ["E5 Zulfein (hair clip, words)", 114.0, e5, WH(1)], ["E6 Aankhein Sharaabi (wall of eyes)", 115.5, e6], ["E7 Sabse Alag (old prints)", 117.0, e7, ST(31)], ["E8 Na Na Na Na (spin)", 118.5, e8, FL],
  ["F1 Desi Girl (title frame)", 120.0, f1], ["F2 Pehne jab Saree (strips)", 121.5, f2], ["F3 Lagti Gajab (palms)", 123.0, f3, WH(1, "y")], ["F4 Na Na Na Na (finger, sun)", 124.5, f4, FL],
  ["F5 Zulfein (wave, gajra)", 126.0, f5], ["F6 Aankhein Sharaabi (red light)", 127.5, f6], ["F7 Sabse Alag (zigzag)", 129.0, f7, ST(33)], ["F8 Na Na Na Na (spin)", 130.5, f8, FL],
  ["G1 Saree banarasi", 132.0, g1, WH(1)], ["G2 Kamarbandh", F0("V3", 1), g2, WH(-1)], ["G3 kangan", F0("V3", 2), g3, ST(35)], ["G4 choodi", F0("V3", 3), g4, WH(1)], ["G5 Mehendi / payal (tilt)", F0("V3", 4), g5, ST(37)],
  ["G6 shayar", F0("V3", 5), g6, WH(-1)], ["G7 jaadu / bekabu", F0("V3", 6), g7, FL], ["G8 Kehde jo pyar se", F0("V3", 7), g8, WH(1)],
  ["P1 Desi Girl (red sheet)", 156.0, p1], ["P2 Pehne jab Saree", 157.5, p2], ["P3 Lagti Gajab", 159.0, p3, WH(-1)], ["P4 Na Na Na Na", 160.5, p4], ["P5 Zulfein (hair clip)", 162.0, p5, WH(1)],
  ["P6 Aankhein Sharaabi (keyhole)", 163.5, p6], ["P7 Sabse Alag (poster)", 165.0, p7, ST(39)], ["P8 Na Na Na Na (spin)", 166.5, p8, FL],
  ["O1 Desi Girl (tunnel)", 168.0, o1, FL], ["O2 da-da-Desi", 169.1, o2], ["O3 Desi Girl (title, wheels)", 171.0, o3, WH(1)], ["O4 Na Na Na Na", 172.5, o4], ["O5 Desi Girl (title frame)", 174.0, o5],
  ["O6 da-da-Desi", 175.1, o6, ST(41)], ["O7 Desi Girl (she looks back)", 177.0, o7, WH(-1)], ["O8 Na Na Na Na (spin)", 178.5, o8, FL], ["END card", 180.0, endCard],
].forEach((r, i, A) => scene(r[0], r[1], i + 1 < A.length ? A[i + 1][1] : 999, r[2], r[3]));
// the film ends on the card: fade out over the last 0.8 s
window.FADE = (c, s) => { const a = P(s, T1 - .85, T1 - .05); if (a > 0) { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, W, H); } };
window.AFTER = window.FADE;

// ------------------------------------------------------------ the new pictures (round 4)
window.ready = window.ready.then(async () => {
  const CUTS = ["her_wag", "her_front", "her_queen", "her_shades", "her_classy", "her_wink", "her_veil", "her_palms", "her_kajal", "her_jasmine", "her_tuck", "her_bold", "her_drape", "her_backsit", "her_kangan",
    "her_chin", "her_hero", "her_pallu", "her_whisper", "boy_shayar", "boy_lean", "boys_bow", "p_handL", "p_handR", "p_crown", "p_watch", "p_attar", "p_diary", "p_choodi", "p_rose", "p_keyhole",
    "her_stand", "her_step", "her_shrug", "her_portrait", "her_hush", "her_side", "her_chatter", "her_stop", "her_poster", "her_hmph", "her_bye", "boy_rose", "boy_up", "her_queen_crown", "her_queen_crown2", "p_crownfit", "her_wink2", "her_prof2_bare", "p_jhumkaP", "p_studP", "crowd", "p_heart1", "p_heart2", "p_heart3", "p_gw1", "p_gw2", "p_gw3", "p_gw4", "p_gw5", "p_gw6",
    "p_aq6", "p_aq7", "p_aq8", "p_aq9", "p_aq10", "p_aq11", "p_aq12", "p_aq13", "p_aq14", "p_aq15", "p_aq16", "p_aq17", "p_aq1", "p_aq2", "p_aq3", "p_aq4", "p_aq5"];
  const PLATES = ["eye_macro", "smile_macro", "hair_wind", "hair_gajra", "kangan_hands", "choodi", "mehendi", "payal", "kamar", "pond", "brocade"];
  const tryLoad = async (n, paths) => { if (window.ONLY && !window.ONLY.has(n)) { (window.MISSING = window.MISSING || []).push(n); return; } for (const [p0, k] of paths) { const p = window.ASSET_EXT ? p0.replace(/\.(png|jpg)$/, window.ASSET_EXT) : p0; try { await loadImg(n, p); IMG[n]._k = k; return; } catch (e) {} } (window.MISSING = window.MISSING || []).push(n); };
  await Promise.all(CUTS.map(n => tryLoad(n, [[G + "cut2/" + n + ".png", 2], [G + "cut/" + n + ".png", 1]])).concat(PLATES.map(n => tryLoad(n, [[G + "plate2/" + n + ".jpg", 2], [G + "plate/" + n + ".jpg", 1]]))));
  for (const f of ['700 80px "CormI"', '900 128px "VesperH"']) { try { await document.fonts.load(f, "baatein bekabu द-द-Desi"); } catch (e) {} }
  return true;
});
window.LYR_STOP = 180.0;      // the last "Na Na Na Na" line is gone when the end card comes in
