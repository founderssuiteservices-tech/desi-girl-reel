"use strict";
// ============================================================ scenes2.js - FULL SONG, part 1: hook pass 2 (36-48), verse 1 (48-72), break (72-84)
// Rules kept from the sample: realistic set only; no dance poses (client, 26 Nov) - calm pictures; the two singers only from behind and never over her;
// nothing for a word before it is sung; lyric line small at the bottom (the big words inside the shots are part of the picture, each on its own onset).
const LW = (sec, i) => LYR[LINE0[sec] + i].w.map(w => w[2]);          // word onsets of line i of a section ("H2", "V1", ...)
const HAS2 = (n, fb) => has(n) ? n : fb;                               // picture n, or its stand-in until the batch is in
const EYE_CLIP = FT.eyes ? "eyes" : "face";      // the eye strip: the cleaned bake when it exists (client, 30 Nov: the zoomed eyes looked wrinkled)
const U2 = {      // which moving clip plays where (only the three the client kept + two single gestures; never a dance)
  eyeA1: CU(EYE_CLIP, 36.0, 37.5, .1), spinA8: CU("spin", 46.5, 48.0, .5), wagA4: CU("wag", 40.5, 42.0, .3), shakeB1: CU("shake", 48.0, 51.0, .2), eyeB6: CU(EYE_CLIP, 63.0, 66.0, 0), hairA5: CU("hairwind", 41.9, 43.5, .7),
};
function herU(c, u, s, still, x, base, h, o = {}) { if (u) footSpr(c, u, s, x, base, h, Object.assign({ still }, o)); else put(c, still, x, base, h, o); }
function wavesBG(c, s, col, o = {}) {              // Sajani's wavy striped sheet: bands that travel
  c.save(); c.fillStyle = col; const th = o.th || 62, gap = o.gap || 150, sl = o.slope ?? .22;
  for (let k = -3; k < 13; k++) { const y0 = k * gap + ((s * (o.sp || 60)) % gap); c.beginPath();
    for (let x = -40; x <= W + 40; x += 40) { const y = y0 + (x - 960) * sl + Math.sin(x / 190 + s * 2.4 + k * .7) * 24; if (x === -40) c.moveTo(x, y); else c.lineTo(x, y); }
    for (let x = W + 40; x >= -40; x -= 40) { const y = y0 + th + (x - 960) * sl + Math.sin(x / 190 + s * 2.4 + k * .7 + .5) * 24; c.lineTo(x, y); }
    c.closePath(); c.fill(); }
  c.restore();
}

// ============================================================ A1  36.0  "Desi Girl": Sajani's tunnel of type, her eyes in the window at the end of it
function a1(c, s) {
  const w0 = LW("H2", 0), q = P(s, 36.0, 37.5), w = lerp(540, 780, eOut(q)) * kick(s, w0, .06), ih = w * 258 / 840, cx = 960, cy = 520;
  tunnel(c, s, "DESI GIRL", cx - w / 2, cy - ih / 2, w, ih, { flow: .55, bg: "#7A131E" });
  eyeWin(c, s, U2.eyeA1, cx, cy, w, { tone: "nat", rim: 6 });
  if (has("p_tikka")) popSpr(c, I("p_tikka"), cx, cy - ih / 2 - 6, 150, s, w0[1], { ax: .5, ay: .9, d: .16 });
  whiteFlash(c, s, 36.0, .14, .8); whiteFlash(c, s, w0[1], .08, .35);
}

// ============================================================ A2  37.5  "Pehne jab Saree": bands of Banarasi border wave across; SAREE rides the middle one (Sajani 2:49)
const RIB = [{ y: 235, amp: 44, wl: 900, th: 190, slope: -.06, sp: 1.6, ph: 0, scroll: 140 }, { y: 560, amp: 58, wl: 1150, th: 310, slope: .05, sp: 1.3, ph: 2, scroll: -110, v0: .08, v1: .55 }, { y: 885, amp: 40, wl: 800, th: 170, slope: -.04, sp: 1.9, ph: 4, scroll: 180 }];
function ribbons(c, s, ts, word, o = {}) {
  const tex = ribTex(), cam = { z: 1.03 + punch(s, .014), x: 960, y: 540 };
  withLook(c, cam, .3, () => paperBG(c, o.bg || BG_UMBER));
  const tr = [ts[0], ts[0] + .1, ts[2]];      // top and bottom ribbons both come on the first word, the word ribbon on the third
  if (o.lead && s < ts[2] + .1) withLook(c, cam, .7, () => { const out = 1 - P(s, ts[2] - .02, ts[2] + .08); o.lead.forEach(([str, x, base, w, hollow], i) => { if (s < ts[i]) return; const q = eBack(P(s, ts[i], ts[i] + .14), 1.5); gothic(c, str, x, base + (1 - q) * 60, w, { al: clamp(q) * out, hollow, col: hollow ? CREAM : GOLD, lw: 6 }); }); });
  withLook(c, cam, 1, () => { [0, 2, 1].forEach((k, i) => { const p = eOut(P(s, tr[i], tr[i] + .16)); if (p <= 0) return; c.save(); c.translate((1 - p) * (k % 2 ? 2200 : -2200), 0); ribbon(c, s, tex, RIB[k]); c.restore(); });
    if (s >= ts[2]) ribbonWord(c, s, word, RIB[1], 960, 330, ts[2], CREAM); });
  whiteFlash(c, s, ts[2], .1, .4);
}
function a2(c, s) { ribbons(c, s, LW("H2", 1), "SAREE", { lead: [["PEHNE", 420, 742, 540, false], ["JAB", 1040, 742, 366, true]] }); }      // the two words fill the frame until the saree ribbon lands (it was an empty sheet for half a second)

// ============================================================ A3  39.0  "Lagti Gajab": her portrait, a striped sheet travelling behind, the words as a block (Sajani 0:43)
function a3(c, s) {
  const w = LW("H2", 2), cam = { z: 1.02 + punch(s, .014) + P(s, 39, 40.5) * .03, x: 960, y: 540 };
  withLook(c, cam, .25, () => { paperBG(c, BG_GOLD); wavesBG(c, s, "rgba(88,18,27,.92)"); });
  withLook(c, cam, 1, () => put(c, HAS2("her_chin", "her_classy"), 700, 1150, 1180, { blur: 46, sc: kick(s, w, .03) }));
  withLook(c, cam, .8, () => block(c, s, [["LAGTI", w[0], 420, CREAM], ["GAJAB", w[1], 620, "#FFF3D6"]], 1180, 330, { from: 120 }));
  sparkle(c, s, w[1] + .06, [[1240, 380, 1.2], [1740, 520], [1500, 800, 1.1]], 18, .5);
}

// ============================================================ A4  40.5  "Na Na Na Na": she wags a finger - no, no (a single gesture, not a dance); the wall behind is all NA (Sajani 2:39)
function naWall(c, s, ts, o = {}) {
  const k = Math.max(0, lastHit(s, ts)), PAL = o.pal || [["#6E121C", CREAM], [GOLD, "#58121B"], ["#132620", CREAM], ["#58121B", GOLD]], [bg, col] = PAL[k % PAL.length];
  for (let r = 0; r < 6; r++) marquee(c, s * (r % 2 ? -1 : 1) + r * .37, "NA  NA  NA  NA  ", r * 180, 181, { font: '"Gothic"', bg, col, sp: 230, k: .98, base: .9 });
  return k;
}
function a4(c, s) {
  const ts = LW("H2", 3), cam = { z: 1.02 + punch(s, .016), x: 960, y: 540 };
  withLook(c, cam, .3, () => naWall(c, s, ts));
  withLook(c, cam, 1, () => herU(c, U2.wagA4, s, "her_wag", 1530, 1150, 1160, { blur: 46, sc: kick(s, ts, .05) }));      // the picture is cut at her elbow on its right edge: that edge sits outside the frame
  ts.forEach(x => whiteFlash(c, s, x, .07, .4));
}

// ============================================================ A5  42.0  "Zulfein hain Kaali": a wave of black hair rolls across and brings her hair in the wind (Bairi Piya 2:16)
function a5(c, s) {
  const w = LW("H2", 4), q = P(s, 42.0, 43.5);
  if (s < 42.4) a4(c, 41.985); else paperBG(c, BG_MAROON);      // the wave of hair wipes over the last frame of the shot before (it was a bare maroon sheet for 3 frames)
  hairWipe(c, s, P(s, 41.97, 42.33), () => { if (U2.hairA5) foot(c, U2.hairA5, s, -30, -20, W + 60, H + 40, lerp(1.0, 1.05, eSine(q)), { fx: lerp(.56, .44, eSine(q)), fy: .5 }); else if (has("hair_wind")) plateMove(c, "hair_wind", eSine(q), [.56, .42, 1.06], [.44, .42, 1.14]); else plateMove(c, "hairp1", q, [.5, .6, 1.1], [.5, .5, 1.2]); wash(c, "rgba(255,170,90,.10)", "soft-light"); });
  petals(c, s, { n: 8, seed: 16, kinds: ["jas"], size: 10, speed: .8, wind: .2 });
  const d = eIn(P(s, w[2] + .12, 43.5)); if (d > 0) { c.fillStyle = `rgba(8,5,4,${(d * .9).toFixed(3)})`; c.fillRect(0, 0, W, H); }       // "Kaali": into the black of it
}

// ============================================================ A6  43.5  "Aankhein Sharaabi": her eye is a planet, bindis in orbit; on "Sharaabi" the world sways and doubles (Sajani 1:33)
function a6(c, s) {
  const w = LW("H2", 5), g = w[1], dr = s >= g ? 1 : 0, sway = dr * Math.sin((s - g) * 7) * .05, cx = 960 + dr * Math.sin((s - g) * 5) * 26, cy = 500, R = 330 * kick(s, w, .05);
  paperBG(c, NIGHT); nightStars(c, s, 50, [960, 500, 520, 400]);
  const eye = (cc, x, y, ww, hh) => { if (has("eye_macro")) drawCover(cc, I("eye_macro"), x, y, ww, hh, .5, .5, 1.02); else drawCover(cc, I("eya1"), x, y, ww, hh, .3, .5, 1.6); };
  c.save(); c.translate(960, 500); c.rotate(sway); c.translate(-960, -500);
  orbit(c, s, cx, cy, 640, 150, -.22, -1, { sp: 2.4, ph: 0 }); orbit(c, s, cx, cy, 520, 110, .34, -1, { sp: -1.9, ph: 2, col: "#E9B45A", r: 26 });
  if (dr) { c.save(); c.globalAlpha = .4; sphere(c, cx + 70, cy - 10, R, eye, { rim: false }); c.restore(); }
  sphere(c, cx, cy, R, eye);
  orbit(c, s, cx, cy, 640, 150, -.22, 1, { sp: 2.4, ph: 0 }); orbit(c, s, cx, cy, 520, 110, .34, 1, { sp: -1.9, ph: 2, col: "#E9B45A", r: 26 });
  c.restore();
  if (dr) wash(c, "rgba(150,20,50,.22)", "soft-light");
  whiteFlash(c, s, 43.5, .1, .5); whiteFlash(c, s, g, .08, .3);
}

// ============================================================ A7  45.0  "Sabse Alag": three of her in old-photo brown; on "Alag" the middle one alone is in colour (Sajani 2:41)
const SEP = "sepia(1) saturate(.55) brightness(.74) contrast(.94)";
function a7(c, s) {
  const w = LW("H2", 6), g = w[1], al = s >= g, cam = { z: 1.02 + punch(s, .014), x: 960, y: 540 };
  withLook(c, cam, .3, () => paperBG(c, al ? BG_UMBER : BG_SEPIA));
  withLook(c, cam, .8, () => { [[470, 0, "p_gw5"], [1450, 1, "p_gw6"]].forEach(([x, fl, gw], i) => { const p = eOut(P(s, w[0] + i * .12, w[0] + i * .12 + .16)), ok = has(gw);      // user, 30 Nov: two other girls in western clothes instead of two copies of her
      if (p > 0) put(c, ok ? gw : HAS2("her_stand", "her_jhumka"), x + (1 - p) * (i ? 800 : -800), ok ? 1100 : 1080, ok ? 1010 : 1000, { flip: ok ? 0 : fl, filter: SEP, blur: 26, al: al ? .6 : 1 }); }); });
  if (al) petalBurst(c, s, g, 960, 520, { n: 20, kinds: ["sarson", "rose", "jas"], v: 820, size: 14 });      // 2 Dec, client: "0:45 - remove stars / glitters": the three sparkles on her are gone and the petals fly out from BEHIND her
  withLook(c, cam, 1, () => { const p = eOut(P(s, w[0] + .24, w[0] + .4)); if (p > 0) put(c, HAS2("her_stand", "her_jhumka"), 960, 1090 + (1 - p) * 1100, 1060, { filter: al ? undefined : SEP, blur: 44, sc: al ? 1 + .12 * Math.exp(-(s - g) / .08) : 1 }); });
  if (al) whiteFlash(c, s, g, .16, .85);
}

// ============================================================ A8  46.5  "Na Na Na Na": a gold sun behind her, a ring leaves it on every Na (Sajani 0:11); the spin the client kept
function sunShot(c, s, ts, o = {}) {
  const cam = { z: 1.02 + punch(s, .016), x: 960, y: 540 };
  withLook(c, cam, .3, () => { paperBG(c, o.bg || NIGHT); if (o.stars !== false) nightStars(c, s, 34, [960, 520, 560, 480]); });
  withLook(c, cam, .6, () => { disc(c, o.cx || 960, o.cy || 500, (o.r || 400) * kick(s, ts, .04), SUN); rings(c, s, o.cx || 960, o.cy || 500, ts, { r0: (o.r || 400) * 1.02, r1: 1250, life: .9, col: "#F6CE86", lw: 12 }); });
  return cam;
}
function a8(c, s) {
  const ts = LW("H2", 7), cam = sunShot(c, s, ts);
  withLook(c, cam, 1, () => { if (U2.spinA8) footSpr(c, U2.spinA8, s, 960, 1076, 900, { still: "dance_b", blur: 44, sc: kick(s, ts, .05) }); else put(c, "her_walk", 960, 1076, 1000, { blur: 44 }); });
  withLook(c, cam, 1.1, () => spr(c, I("lotus"), 960, 1190, 560, { ax: .5, ay: .5, rot: s * .3, blur: 30 }));
  ts.forEach(x => whiteFlash(c, s, x, .07, .32));
}

// ============================================================ B1  48.0  "द-द-Desi, द-द-Desi, द-द-Desi Girl": she faces us; bands of the words run behind her head (Sajani 1:47); the frame jumps in on every द-द
function b1(c, s) {
  const w = LW("V1", 0), k = Math.max(0, lastHit(s, w.slice(0, 3))), z = [1, 1.14, 1.3][k] * (1 + .05 * Math.exp(-hitD(s, w) / .06)), cam = { z, x: 960, y: 470 }, on = s >= w[0];
  withLook(c, cam, .35, () => { paperBG(c, BG_GOLD);
    if (on) { marquee(c, s, "द-द-Desi  ✦  ", 150, 150, { bg: "#6E121C", sp: 300 }); marquee(c, -s, "द-द-Desi  ✦  ", 330, 150, { bg: "#132620", col: GOLD, sp: 260 }); marquee(c, s + 3, "द-द-Desi  ✦  ", 510, 150, { bg: "#6E121C", sp: 340 }); } });
  withLook(c, cam, 1, () => herU(c, U2.shakeB1, s, "her_front", 960, 1180, 1200, { blur: 46 }));
  w.slice(0, 3).forEach((x, i) => { glitchBars(c, s, x, .07, { seed: 80 + i, span: 260 }); whiteFlash(c, s, x, .06, .3); });
  negFlash(c, s, w[3], .07); whiteFlash(c, s, w[3] + .07, .14, .7);
}

// ============================================================ B2  51.0  "She is slaying everytime, call her Maharani": she sits like a queen; MAHARANI (hollow, giant) slides behind, a crown lands
const CROWNFIT = [359, 82, 206, 166], CROWN_T = .82;
function b2(c, s) {
  const w = LW("V1", 1), g = w[6], cam = look(s, [[51.0, 1.0, 960, 560], [g - CROWN_T, 1.04, 965, 548], [g - .32, 1.38, 1105, 405], [g + .14, 1.42, 1110, 398], [g + .55, 1.1, 975, 522], [54.0, 1.12, 965, 516]]);      // the frame goes in on her head while the crown comes down, and back out for the big word
  withLook(c, cam, .3, () => { if (has("jharokha")) { softPlate(c, "jharokha", .5, .5, 1.05, 12, "jh_b2"); wash(c, "rgba(40,10,14,.45)", "multiply"); } else paperBG(c, BG_MAROON); });
  withLook(c, cam, .55, () => { const p = eOut(P(s, g, g + .22)); if (p > 0) gothic(c, "MAHARANI", 110 + (1 - p) * 1900, 700, 1700, { hollow: true, col: GOLD, lw: 7 }); });
  withLook(c, cam, .8, () => { const out = 1 - P(s, g - .06, g + .1); if (out > 0) { c.save(); c.globalAlpha = out; block(c, s, [["SHE IS", w[0], 250, CREAM], ["SLAYING", w[2], 430, GOLD], ["EVERYTIME", w[3], 430, CREAM]], 120, 180, { from: -140 }); c.restore(); } });      // the block clears for the big word
  withLook(c, cam, 1, () => {      // user, 27 Nov: "make the crown fit her head" - from "Maharani" she wears it (the same photograph edited: her_queen_crown); until that picture is in, a small crown sits on her hair
    const K = 860 / 1400, m0 = (typeof META !== "undefined" && META.her_queen) || { off: [126, 101] }, X0 = 1180 - 384 * K - m0.off[0] * K, Y0 = 1075 - 860 - m0.off[1] * K, CR = has("her_queen_crown2") && META.her_queen_crown2 ? "her_queen_crown2" : "her_queen_crown", worn = s >= g && has(CR) && META[CR];      // crown2 = the crown re-seated: centred over her bindi, tilted with her head (user: "tilt a bit to fit her head and position properly")
    const nm = worn ? CR : "her_queen", m = META[nm] || m0, im = I(nm), hh = m.size ? m.size[1] * K : 860;
    spr(c, im, X0 + m.off[0] * K, Y0 + m.off[1] * K, hh, { ax: 0, ay: 0, blur: 46 });
    // user, 30 Nov: "the mukut comes instantly ... make the mukut in motion: it comes on her head and fits perfectly, we can see that".
    // p_crownfit = the crown cut out of her_queen_crown2 (work/crown_piece.py; CROWNFIT = its box in the raw picture). It comes down from above the frame through "call her",
    // slows over her head and is in place exactly on "Maharani" - there the film switches to the crowned photograph, which is the same pixels.
    if (CR === "her_queen_crown2" && has("p_crownfit") && s >= g - CROWN_T && s < g) { const q = P(s, g - CROWN_T, g), a = eOut(P(q, 0, .5)), b = eIO(P(q, .5, 1)), cx = X0 + (CROWNFIT[0] + CROWNFIT[2] / 2) * K, by = Y0 + (CROWNFIT[1] + CROWNFIT[3]) * K, dy = lerp(-620, -78, a) * (1 - b);      // down to a hand's width over her head, a breath there, then onto it
      bloom(c, cx, by - 50 + dy, 190, .22 * Math.sin(Math.PI * Math.min(1, q * 1.15)), "255,205,120");
      spr(c, I("p_crownfit"), cx, by + dy, CROWNFIT[3] * K, { ax: .5, ay: 1, rot: lerp(-.34, -.07, a) * (1 - b) + Math.sin(q * 10) * .03 * (1 - q), sc: 1 + lerp(.22, .05, a) * (1 - b), blur: 18, sx: -6, sy: 10 + (1 - b) * 22 }); }
    if (s >= g) goldSparkle(c, s, g + .03, [[1150, 190, 1.15], [1072, 258, .9], [1228, 250, .9], [1112, 214, .7], [1190, 222, .75]], 14, .6);
    if (s >= g && !worn && has("p_crown")) { const p = P(s, g, g + .18); spr(c, I("p_crown"), 1141, lerp(-200, 262, eBack(p, 1.2)), 84, { ax: .5, ay: 1, rot: (1 - p) * -.3 + .02, blur: 10 }); } });
  if (s >= g) whiteFlash(c, s, g, .1, .18);      // no white-out on the landing: we want to see it sit
  petals(c, s, { n: 10, seed: 21, kinds: ["rose", "sarson"], size: 12, speed: .6 });
}

// ============================================================ B3  54.0  "Uske Jhumke aur Bindi kare Qatal": wheels of jhumkas turn (Sajani 1:21); the bindi appears in the middle, and on "Qatal" it takes the frame
function b3(c, s) {
  const w = LW("V1", 2), q = P(s, 54.0, 57.0), tj = w[1], tb = w[3], tq = w[5], out = eIn(P(s, tq, tq + .5));
  paperBG(c, BG_SLATE);
  if (s < tj + .12 && has("p_jhumka")) { const p0 = eBack(P(s, 54.0, 54.16), 1.5), o0 = 1 - P(s, tj, tj + .12); if (p0 > 0) put(c, "p_jhumka", 480, 770, 470 * p0, { al: o0, blur: 30, rot: Math.sin((s - 54.0) * 7) * .1 * Math.exp(-(s - 54.0) * 1.4) }); }      // one jhumka hangs here from the first frame (the sheet was empty until the first word)
  const a = eBack(P(s, tj, tj + .2), 1.4), b = eBack(P(s, tj + .12, tj + .32), 1.4), sp = 1 + (s >= w[4] ? 2.2 : 0);
  c.save(); c.translate(960, 520); c.scale(1 + out * 1.6, 1 + out * 1.6); c.translate(-960, -520);
  if (b > 0) wheel(c, "p_jhumka2", 960, 520, 14, 640 * b, 250, -s * .35 * sp, { al: 1 - out });
  if (a > 0) wheel(c, "p_jhumka", 960, 520, 9, 330 * a, 270, s * .6 * sp, { al: 1 - out });
  c.restore();
  if (s >= tb) { const p = eBack(P(s, tb, tb + .16), 1.6), big = eIn(P(s, tq, 57.0)); disc(c, 960, 520, lerp(118 * p * kick(s, [w[4]], .1), 1400, big), BINDI); }      // fills the frame only in the last two frames (it sat there as a bare red sheet for 8)
  if (s < tj) { const p = eOut(P(s, w[0], w[0] + .2)); gothic(c, "USKE", 720, 640, 480, { al: p, col: GOLD }); }
  negFlash(c, s, tq, .08); whiteFlash(c, s, tj, .1, .5); whiteFlash(c, s, tb, .08, .35);
  if (q > 0) motes(c, s, { n: 16, seed: 8, al: .35 });
}

// ============================================================ B4  57.0  "Sach bolun uska Swag hai Nawabi": out of the red - sunglasses on; SWAG / NAWABI as blocks either side (Sajani 0:37)
const NAWABI_PTS = window.NAWABI_PTS || [[1338, 420, 1.4], [1768, 432, 1.2], [1556, 664, 1.0]];
function b4(c, s) {
  const w = LW("V1", 3), cam = { z: 1.02 + punch(s, .014) + P(s, 57, 60) * .03, x: 960, y: 540 }, sw = s >= w[3];
  withLook(c, cam, .3, () => paperBG(c, sw ? BG_GOLD : BG_MAROON));
  const ink = sw ? "#58121B" : CREAM;
  withLook(c, cam, .7, () => { block(c, s, [["SACH", w[0], 150, ink], ["BOLUN", w[1], 210, ink]], 150, 110, { from: -100, gap: 8 }); block(c, s, [["SWAG", w[3], 430, "#58121B"]], 150, 400, { from: -160 }); block(c, s, [["HAI", w[4], 130, "#58121B"], ["NAWABI", w[5], 440, "#58121B"]], 1330, 250, { from: 160, gap: 8 }); });
  withLook(c, cam, 1.2, () => { const p = eOut(P(s, w[5], w[5] + .3)); if (p > 0) boysBack(c, (1 - p) * 700, 540); });
  withLook(c, cam, 1, () => { const p = eOut(P(s, 57.0, 57.2)); put(c, "her_shades", 960, 1080 + (1 - p) * 300, 1050, { blur: 46, sc: kick(s, [w[3], w[5]], .05) }); });
  whiteFlash(c, s, w[3], .12, .6);
  withLook(c, cam, .7, () => sparkle(c, s, w[5] + .12, NAWABI_PTS, 24, .55));      // 2 Dec, client: "0:59 - remove the stars from the female character and place them at the text Nawabi"
}

// ============================================================ B5  60.0  "Jab wo hasti to ruk jata hai ye Pal": her laugh fills the frame; on "ruk" everything stops - petals in the air, the watch -
// and on "Pal" the moment is a photograph (Bairan: a shot turns into a print)
function b5(c, s) {
  const w = LW("V1", 4), tr = w[4], tp = w[8], sf = Math.min(s, tr), pic = g2 => { if (has("smile_macro")) plateMove(g2, "smile_macro", P(sf, 60.0, 62.0), [.5, .45, 1.04], [.5, .5, 1.14]); else plateMove(g2, "cu2", P(sf, 60, 62), [.5, .5, 1.05], [.5, .5, 1.15]); };
  const fr = eIO(P(s, tp, tp + .28));
  if (fr <= 0) { pic(c); if (s >= tr) wash(c, "rgba(120,80,40,.28)", "color"); }
  else { paperBG(c, BG_UMBER); const sc = lerp(1, .56, fr); photoPrint(c, 960, 500, 1920 * sc, 1080 * sc * .92, -.045 * fr, (g, x, y, ww, hh) => { g.save(); g.translate(x, y); g.scale(ww / W, hh / H); pic(g); g.restore(); g.save(); g.globalCompositeOperation = "color"; g.fillStyle = "rgba(120,80,40,.28)"; g.fillRect(x, y, ww, hh); g.restore(); }, { rim: 26 * fr + 2, foot: 120 * fr, seed: 12 }); }
  petals(c, sf, { n: 16, seed: 23, kinds: ["jas", "rose"], size: 13, speed: .9 });
  if (has("p_watch")) { const a = Math.sin(sf * 4.2) * .34 * (1 - fr); c.save(); c.translate(250, -40); c.rotate(a); spr(c, I("p_watch"), 0, 60, 430, { ax: .5, ay: 0, blur: 30 }); c.restore(); }
  whiteFlash(c, s, tr, .16, .9); if (s >= tp) sparkle(c, s, tp + .2, [[420, 240, 1.2], [1500, 760, 1.1]], 18, .5);
}

// ============================================================ B6  63.0  "Aashiqon ke dil karte Gulami": her eyes above (the strip that stays - Bairi Piya), three admirers on one knee below, a rose from each
// user, 30 Nov: "make more crowd, all from 18 to 60" + "behind and front, a bit circular, crowded" + "instead of gulab make heart pop".
// 17 different admirers (72_aashiq, 76_aashiq2, 77_aashiq3) kneel in three rows of a half-circle: the middle of each row is nearest to us (lowest, largest), its ends curve away (higher, smaller).
// [name, x, row]: row 0 = back, 1 = middle, 2 = front. A foil heart pops up over every head from "dil"; on "Gulami" they all bow and the hearts jump.
const AQ_ROW = [{ h: 356, base: 896, up: 92, shr: .17, t: 63.0, hs: 62 }, { h: 470, base: 1080, up: 70, shr: .12, t: 63.08, hs: 84 }, { h: 640, base: 1312, up: 46, shr: .07, t: 63.16, hs: 112 }];
const AQ = [["p_aq9", 225, 0], ["p_aq4", 435, 0], ["p_aq10", 645, 0], ["p_aq16", 855, 0], ["p_aq5", 1065, 0], ["p_aq8", 1275, 0], ["p_aq13", 1485, 0], ["p_aq11", 1695, 0],
  ["p_aq7", 120, 1], ["p_aq3", 540, 1], ["p_aq2", 960, 1], ["p_aq14", 1380, 1], ["p_aq17", 1800, 1], ["p_aq6", 330, 2], ["p_aq1", 750, 2], ["p_aq15", 1170, 2], ["p_aq12", 1590, 2]];
function crowdB6(c, s, cam, w, bow) {
  const th = w[2], order = [3, 4, 2, 5, 1, 6, 0, 7, 10, 9, 11, 8, 12, 14, 15, 13, 16];      // the hearts come up from the middle outwards
  for (let row = 0; row < 3; row++) withLook(c, cam, [.9, .96, 1.04][row], () => { const R = AQ_ROW[row];
    AQ.forEach(([nm, x, r], i) => { if (r !== row || !has(nm)) return; const u = (x - 960) / 960, k = 1 - R.shr * u * u, h = R.h * k, base = R.base - R.up * u * u;
      const pi = eOut(P(s, R.t + Math.abs(u) * .1, R.t + Math.abs(u) * .1 + .3)), bw = eOut(P(s, w[4] + row * .05, w[4] + row * .05 + .25));
      put(c, nm, x, base + (1 - pi) * 760 + bw * R.h * .045, h, { blur: 22, rot: -u * .03 });
      const t = th + order.indexOf(i) * .045, p = popIn(s, t, .2); if (p <= 0) return;      // the heart over this head
      const hj = Math.exp(-Math.max(0, s - w[4]) / .16) * (s >= w[4] ? 1 : 0), hs = R.hs * k * (1 + .28 * hj), im = I("p_heart" + (i % 3 + 1));
      spr(c, im, x + (i % 2 ? 10 : -10) * k, base - h - hs * .12 - Math.sin((s - t) * 2.2 + i) * 5 - eOut(P(s, w[4], w[4] + .4)) * 26, hs, { ax: .5, ay: 1, sc: p, rot: (i % 2 ? .12 : -.12) + Math.sin((s - t) * 1.6 + i) * .05, blur: 14, sx: -5, sy: 8 }); });
    if (row < 2) { const g = c.createLinearGradient(0, 470, 0, 760); g.addColorStop(0, "rgba(8,20,16,0)"); g.addColorStop(1, `rgba(8,20,16,${row ? .16 : .3})`); c.fillStyle = g; c.fillRect(-200, 470, W + 400, 800); } });      // the rows behind sink into the dark a little
}
// The crowd as ONE photograph (82_crowd: 26 men, three overlapping rows of a half-circle, 20s to 60s) - what the user asked for while the single rows were being made:
// "make the crowd more like behind / front and a bit circular ... crowded, young to mid 30-40 and a bit older also". CROWD_H = the top of every head in the raw picture (x, y, row).
const CROWD_H = [[313, 275, 0], [467, 268, 0], [614, 264, 0], [774, 262, 0], [934, 268, 0], [1094, 270, 0], [1239, 278, 0],
  [243, 330, 1], [403, 324, 1], [566, 324, 1], [710, 324, 1], [860, 326, 1], [1018, 320, 1], [1165, 330, 1], [1338, 324, 1],
  [211, 432, 2], [343, 432, 2], [493, 428, 2], [634, 432, 2], [774, 440, 2], [928, 428, 2], [1082, 420, 2], [1239, 428, 2], [1363, 424, 2]];
const CROWD_ORD = CROWD_H.map((h, i) => i).sort((a, b) => CROWD_H[a][0] - CROWD_H[b][0]);      // the heads from left to right
function crowdPhoto(c, s, cam, w) {
  const m = META.crowd, WS = 1880, K = WS / m.size[0], hh = m.size[1] * K, pi = eOut(P(s, 63.0, 63.36)), bw = eOut(P(s, w[4], w[4] + .25)), base = 1392 + (1 - pi) * 900 + bw * 18, X0 = 960 - WS / 2 - m.off[0] * K, Y0 = base - hh - m.off[1] * K, th = w[2];
  withLook(c, cam, 1, () => { put(c, "crowd", 960, base, hh, { blur: 40 });
    const order = [3, 11, 19, 2, 4, 10, 12, 18, 20, 1, 5, 9, 13, 17, 21, 0, 6, 8, 14, 16, 22, 7, 15, 23];      // the hearts come up from the middle outwards
    CROWD_H.forEach(([rx, ry, row], i) => { const t = th + order.indexOf(i) * .024, p = popIn(s, t, .2); if (p <= 0) return;      // a heart pops out over each head, then floats up and joins the string of hearts under her eyes - so no head stays covered
      const j = CROWD_ORD.indexOf(i), up = eIO(P(s, t + .14, t + .74)), hj = s >= w[4] ? Math.exp(-(s - w[4]) / .16) : 0, hs = lerp([60, 76, 100][row], 64 + (j % 3) * 7, up) * (1 + .26 * hj);
      spr(c, I("p_heart" + (i % 3 + 1)), lerp(X0 + rx * K + (i % 2 ? 8 : -8), 960 + (j - 11.5) * 74, up), lerp(Y0 + ry * K - 8, 488 + (j % 2) * 40, up) - Math.sin((s - t) * 2.2 + i) * 4, hs, { ax: .5, ay: 1, sc: p, rot: (i % 2 ? .12 : -.12) + Math.sin((s - t) * 1.6 + i) * .05, blur: 12, sx: -5, sy: 8 }); }); });
  const g = c.createLinearGradient(0, 880, 0, 1080); g.addColorStop(0, "rgba(6,12,10,0)"); g.addColorStop(1, "rgba(6,12,10,.62)"); c.fillStyle = g; c.fillRect(0, 880, W, 200);      // the lyric line stays readable over the kurtas
}
function b6(c, s) {
  const w = LW("V1", 5), cam = { z: 1.02 + punch(s, .012), x: 960, y: 540 }, bow = eOut(P(s, w[4], w[4] + .25));
  if (has("crowd") && has("p_heart1") && typeof META !== "undefined" && META.crowd && !window.B6_ROWS) { withLook(c, cam, .3, () => { paperBG(c, NIGHT); nightStars(c, s, 46, [960, 300, 640, 230]); }); withLook(c, cam, .6, () => lotusCorners(c, s, 300));
    withLook(c, cam, .86, () => eyeWin(c, s, U2.eyeB6, 960, 250, 1050, { tone: "red", rim: false, sc: kick(s, [w[0]], .04) })); crowdPhoto(c, s, cam, w); whiteFlash(c, s, w[4], .1, .4); return; }
  if (has("p_aq17") && has("p_heart1")) { withLook(c, cam, .3, () => { paperBG(c, NIGHT); nightStars(c, s, 46, [960, 300, 640, 230]); }); withLook(c, cam, .6, () => lotusCorners(c, s, 300));
    withLook(c, cam, .86, () => eyeWin(c, s, U2.eyeB6, 960, 268, 1050, { tone: "red", rim: false, sc: kick(s, [w[0]], .04) })); crowdB6(c, s, cam, w, bow); whiteFlash(c, s, w[4], .1, .4); return; }
  withLook(c, cam, .3, () => { paperBG(c, NIGHT); nightStars(c, s, 46, [960, 330, 640, 230]); });
  withLook(c, cam, .6, () => lotusCorners(c, s, 360));
  withLook(c, cam, .9, () => eyeWin(c, s, U2.eyeB6, 960, 320, 1050, { tone: "red", rim: false, sc: kick(s, [w[0]], .04) }));
  withLook(c, cam, 1, () => { if (has("p_rose")) (has("p_aq1") ? [[330, 690, -.2], [650, 676, -.1], [960, 668, 0], [1270, 676, .1], [1590, 690, .2]] : [[580, 668, -.25], [960, 640, 0], [1340, 668, .25]]).forEach(([x, y, r], i) => popSpr(c, I("p_rose"), x, y - bow * 30, has("p_aq1") ? 170 : 200, s, w[2] + i * .1, { ax: .5, ay: .8, rot: r, ph: i, d: .2 }));      // the roses first: they hold them up towards her, so the stems go behind their backs
  const p = eOut(P(s, w[0], w[0] + .3));
  if (has("p_aq1")) [["p_aq1", 330], ["p_aq2", 650], ["p_aq3", 960], ["p_aq4", 1270], ["p_aq5", 1590]].forEach(([nm, x], i) => { if (!has(nm)) return; const pi = eOut(P(s, w[0] + i * .06, w[0] + i * .06 + .3));      // user, 27 Nov: "add different aashiq" - five different admirers, each a different man
    put(c, nm, x, 1120 + (1 - pi) * 700 + bow * 22 + (i % 2) * 14, 560, { blur: 40 }); });
  else put(c, HAS2("boys_bow", "boy_look"), 960, 1130 + (1 - p) * 700 + bow * 26, has("boys_bow") ? 640 : 700, { blur: 40 }); });
  whiteFlash(c, s, w[4], .1, .4);
}

// ============================================================ B7  66.0  "Thodi Classy Thodi Crazy aur Nakhre Hazaar": two of her either side of a zigzag (Sajani 2:45); then a thousand moods as prints
const MOODS = [["cu1", 150, 215, 270, -.1], ["cu2", 1775, 215, 270, .08], ["cu3", 960, 190, 250, .05], ["cu4", 150, 800, 270, .09], ["cu5", 1775, 800, 270, -.07], ["cu6", 960, 500, 250, -.06], ["eya2", 960, 800, 250, .07]];
function b7(c, s) {
  const w = LW("V1", 6), tR = w[2], seam = lerp(W + 200, 960, eOut(P(s, tR, tR + .22))), tn = w[5], th = w[6];
  zigHalf(c, -1, seam, 60, 9, () => { paperBG(c, BG_GOLD); block(c, s, [["THODI", w[0], 300, "#58121B"], ["CLASSY", w[1], 500, "#58121B"]], 70, 120, { from: -120 }); put(c, "her_classy", 520, 1160, 1120, { blur: 44, sc: kick(s, [w[1]], .04) }); });
  zigHalf(c, 1, seam, 60, 9, () => { paperBG(c, BG_MAROON); block(c, s, [["THODI", w[2], 300, GOLD], ["CRAZY", w[3], 480, GOLD]], 1370, 120, { from: 120 }); put(c, HAS2("her_wink2", "her_wink"), 1420, 1160, 1120, { blur: 44, sc: kick(s, [w[3]], .06), rot: Math.sin(s * 9) * .008 }); });      // her_wink2 = the same photograph with her teeth corrected (user, 30 Nov)
  zigSeam(c, seam, 60, 9, CREAM, 8);
  if (s >= tn) MOODS.forEach(([nm, x, y, wd, r], i) => { const t = tn + i * S16 * .5; if (s < t || !has(nm)) return; const p = eBack(P(s, t, t + .14), 1.6); snap(c, nm, lerp(960, x, p), lerp(560, y, p), wd * (s >= th ? 1.08 : 1), r * lerp(2.2, 1, p), { seed: 50 + i, sc: lerp(.4, 1, p) }); });
  whiteFlash(c, s, tR, .1, .5); whiteFlash(c, s, th, .12, .6);
}

// ============================================================ B8  69.0  "Desi vibe wali Chhori": a record with her on the label (Sajani 1:19), rings off it on the beat
function b8(c, s) {
  const w = LW("V1", 7), cam = { z: 1.02 + punch(s, .014), x: 960, y: 540 }, fade = eIn(P(s, 71.2, 72.0));
  withLook(c, cam, .3, () => paperBG(c, BG_UMBER));
  withLook(c, cam, .7, () => rings(c, s, 640, 540, steps(69.0, 72.0, BEAT), { r0: 440, r1: 1100, life: .7, col: GOLD, lw: 8 }));
  withLook(c, cam, 1, () => { const p = eOut(P(s, 69.0, 69.25)); vinyl(c, s * (1 - fade * .6), 640 - (1 - p) * 1300, 540, 440, (g, r) => { g.fillStyle = "#B9813A"; g.fillRect(-r, -r, 2 * r, 2 * r); if (has("p_jhumka")) { const im = I("p_jhumka"), hh = 1.5 * r, ww = hh * im.width / im.height; g.drawImage(im, -ww / 2, -hh / 2, ww, hh); } }, { sp: 2.6 }); });
  withLook(c, cam, .85, () => block(c, s, [["DESI", w[0], 170, CREAM], ["VIBE", w[1], 300, GOLD], ["WALI", w[2], 170, CREAM], ["CHHORI", w[3], 300, GOLD]], 1300, 70, { from: 140, gap: 8 }));
  if (fade > 0) { c.fillStyle = `rgba(6,10,9,${(fade * .92).toFixed(3)})`; c.fillRect(0, 0, W, H); }
}

// ============================================================ BREAK 72 - 84 (quiet, the hummed riff) - Bairi Piya's interlude: dust in the dark, a spark that becomes a sun, the sun an eye, a keyhole
const HUM = [74.69, 75.78, 76.52, 78.77, 79.97, 80.46];
// user, 27 Nov (player review): the star -> sun sequence "feels very AI ... add real footage". The first half of the break is now real footage (Mixkit, free licence):
// lamps being lit in the dark, cut on the hummed notes - it leads into the lamp-lit haveli of verse 2. Clips: stock/3461, 17426, 38507, 50773 (work/stockbake.py).
const UB = [CU("lampA", 72.0, HUM[0], 0), CU("lampB", HUM[0], HUM[1], 0), CU("lampC", HUM[1], HUM[2], 0), CU("thali", HUM[2], 78.0, 0)], TB = [72.0, HUM[0], HUM[1], HUM[2], 78.0];
function c1(c, s) {      // 72.0 - 78.0
  const k = s < TB[1] ? 0 : s < TB[2] ? 1 : s < TB[3] ? 2 : 3, q = P(s, TB[k], TB[k + 1]);
  c.fillStyle = "#070403"; c.fillRect(0, 0, W, H);
  if (UB[k]) foot(c, UB[k], s, 0, 0, W, H, 1.02 + q * [.05, .04, .04, .07][k], { filter: "saturate(1.04) contrast(1.03)" });
  wash(c, "rgba(60,24,8,.16)", "soft-light");
  const f = 1 - eOut(P(s, 72.0, 72.7)); if (f > 0) { c.fillStyle = `rgba(6,4,3,${f.toFixed(3)})`; c.fillRect(0, 0, W, H); }
  if (k) whiteFlash(c, s, TB[k], .07, .22);
}
function c2(c, s) {      // 78.0 - 84.0: the keyhole (Bairi Piya 1:58), her eye in it; from 81.0 we go through it into the haveli where verse 2 starts
  const q = P(s, 78.0, 81.0), thru = eIn(P(s, 81.0, 83.4)), z = lerp(1, 1.1, q) * (1 + thru * 11);
  if (has("haveli")) softPlate(c, "haveli", .4, .5, 1.05, 9, "hv_d1"); else paperBG(c, BG_UMBER);
  wash(c, `rgba(20,8,4,${(.5 * (1 - thru)).toFixed(3)})`, "multiply");
  if (thru < 1) { c.save(); c.globalAlpha = 1 - eIn(P(thru, .75, 1)); keyShot(c, s, z, (cc, ex, ey, bot, K) => keyEye(cc, HAS2("eye_macro", "eya1"), 510 * K, ex, ey, bot, K), 1 - P(thru, 0, .2)); c.restore(); }
  HUM.slice(3).forEach(x => whiteFlash(c, s, x, .08, .22));
  petals(c, s, { n: 8, seed: 31, kinds: ["jas"], size: 9, speed: .5 });
}
