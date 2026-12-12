"use strict";
// ============================================================ Desi Girl - REEL 9:16 (1080 x 1920): the hook 24.0 - 48.0 (both passes, 16 shots) + end card to 50.0.
// Every shot is laid out again for the tall frame (the client asked for a reel on 2 Dec; no details given). Song time is kept, so the word times of the film apply.
// Layout rules: the lyric line sits at y 1455 (text.js, VERT); big words end above about 1330; nothing that matters in the top 220 or below 1560 (app bars / caption);
// the client's taste from review 4: nothing glittery on her, no title over her head, clear face (cleaned clips).
SC.length = 0;
window.LYR_STOP = 48.0;                                       // no lyric line over the end card
const VC = (s, a = .016) => ({ z: 1.02 + punch(s, a), x: 540, y: 960 });
const RV = { hair: CU(FT.hair_s ? "hair_s" : "hair", 30.0, 31.5, .4), eyes6: CU(EYE_CLIP, 31.5, 33.0, 1.9), hairw: CU(FT.hairwind_s ? "hairwind_s" : "hairwind", 41.9, 43.5, .7) };      // cleaned copies: in the tall frame her face is larger than in the film
function skyV(c) { if (!_skyDone) { buildSky(); _skyDone = true; } c.imageSmoothingQuality = "high"; c.drawImage(SKYC, (W - 3916) / 2, -143, 3916, 2207); }      // the same part of the painted sky as the film shows (its pale bottom band stays outside)

// ------------------------------------------------------------ H1  24.0  "DESI GIRL": red sheet, DESI over GIRL behind her, she walks in / looks back / laughs
const VH1 = [[24.0, "her_walk", 0, 0, 1310, 1765], [24.44, "her_lookback", 0, 0, 1310, 1765], [24.78, "her_laugh", 0, 0, 1380, 2130]];
function vh1(c, s) {
  const cam = VC(s, .02), fl = Math.floor(s * 8), jx = (hash(fl * 3) - .5) * 5, jy = (hash(fl * 5) - .5) * 5;
  const a = eOut(P(s, WT(6, 0), WT(6, 0) + .13)), b = eOut(P(s, WT(6, 1), WT(6, 1) + .13));
  withLook(c, cam, .2, () => paperBG(c, BG_MAROON));
  withLook(c, cam, .6, () => {
    if (a > 0 && b < 1) gothic(c, "DESI", 140 + jx - (1 - a) * 1150 - b * 1150, 960 + jy, 800, { col: GOLD });      // one word at a time, in the same place: DESI leaves as GIRL lands
    if (b > 0) gothic(c, "GIRL", 140 - jx + (1 - b) * 1150, 960 - jy, 800, { col: GOLD });
  });
  petalBurst(c, s, 24.04, 540, 900, { n: 26, kinds: ["sarson", "sarson", "rose", "jas"], v: 900, size: 15, life: 1.4 });      // behind her
  withLook(c, cam, 1, () => dancer(c, s, VH1, 540, 1765, 1310));
}

// ------------------------------------------------------------ H2  25.5  "Pehne jab Saree": the saree painting comes out, grows into the backdrop on "jab", then switches
function vh2(c, s) {
  const cam = VC(s), p = eOut(P(s, 25.51, 25.72)), g = eIO(P(s, 25.88, 26.09));
  let k = 0; SWH2.forEach((x, i) => { if (s >= x) k = i + 1; });
  withLook(c, cam, .3, () => {
    if (g >= 1) { sarBG(c, k); return; }
    bgPlate(c, "jharokha");
    if (p > 0) { const w = lerp(lerp(300, 620, p), 3620, g); photoPrint(c, lerp(lerp(150, 540, p), 540, g), lerp(lerp(900, 760, p), 960, g), w, w * 9 / 16, lerp(lerp(-.5, -.08, p), 0, g), (q, x, y, ww, hh) => drawCover(q, I("sar1"), x, y, ww, hh, .5, .34, 1), { rim: w * .028, seed: 4 }); }
  });
  if (has("p_sarees")) fallSpr(c, "p_sarees", s, 25.55, 120, -160, 150, 2100, 1.45, 220, { ph: 2, spin: 1.6, sway: 24 });
  withLook(c, cam, 1.22, () => { put(c, "boyA_back", 130, 2050, 640, { blur: 44, sx: 14 }); put(c, "boyB_back", 950, 2050, 640, { blur: 44, sx: -14 }); });
  SWH2.forEach((x, i) => glitchBars(c, s, x, .07, { seed: 40 + i, span: 180 }));
}

// ------------------------------------------------------------ H3  27.0  "Lagti Gajab": seated, then her profile on "Gajab" with the word behind her; jhumkas swing in
function vh3(c, s) {
  const cam = VC(s, .018), g = WT(8, 1), a = eOut(P(s, g, g + .13));
  withLook(c, cam, .2, () => paperBG(c, BG_SLATE));
  withLook(c, cam, .6, () => { if (a > 0) gothic(c, "GAJAB", 45 + (1 - a) * 1200, 860, 990, { col: GOLD }); });
  withLook(c, cam, .8, () => {
    [[165, -1], [915, 1]].forEach(([x, sd], i) => { const d = eOut(P(s, 27.02 + i * .1, 27.2 + i * .1)); if (d <= 0) return;
      c.save(); c.translate(x, -40 + (1 - d) * -460); c.rotate(Math.sin((s - 27) * 5 + i) * .12 * Math.exp(-(s - 27.1) * .9));
      spr(c, I(i ? "p_jhumka2" : "p_jhumka"), 0, 0, 360, { ax: .5, ay: 0, blur: 20 }); c.restore(); });
  });
  withLook(c, cam, .9, () => hookSnaps(c, s, [[g + .19, "cu4", 540, 1100, 205, 1160, 290, -.1], [g + .38, "cu5", 540, 1100, 880, 1215, 290, .12]]));
  withLook(c, cam, 1, () => dancer(c, s, [[27.0, "her_sit", 0, 0, 1400, 1770], [g, "her_profile", 0, 0, 1540, 2010]], 540, 1770, 1400));
  negFlash(c, s, g, .07); negFlash(c, s, g + .07, .05, { band: .5, seed: 9 });
}

// ------------------------------------------------------------ H4  28.5  "Na Na Na Na": the spin, a new sheet and a new NA on every Na (two by two behind her)
function vh4(c, s) {
  const BGS = [BG_GOLD, BG_MAROON, BG_SLATE, BG_UMBER], cam = VC(s);
  let k = 0; NA1.forEach((x, i) => { if (s >= x) k = i; });
  withLook(c, cam, .2, () => paperBG(c, BGS[k]));
  withLook(c, cam, .6, () => { for (let i = 0; i <= k; i++) if (s >= NA1[i]) gothic(c, "NA", [70, 620, 70, 620][i], [720, 840, 1250, 1340][i], 390, { hollow: i !== k, col: k >= 2 ? CREAM : "#FFF7E4", lw: 6, shc: "rgba(40,20,8,.3)" }); });
  withLook(c, cam, 1, () => footSpr(c, CL.spin, s, 540 + [-80, 80, -60, 70][k], 1730, 1180, { still: "dance_b", blur: 44, filter: TONE[k], sc: 1 + .07 * Math.exp(-Math.max(0, s - NA1[k]) / .07) }));
  NA1.forEach(x => whiteFlash(c, s, x, .07, .45));
}

// ------------------------------------------------------------ H5  30.0  "Zulfein hain Kaali": the hair clip fills the tall frame (it was shot upright), then into the black of her hair
function vh5(c, s) {
  const q = eSine(P(s, 30.0, 31.12)), d = eIn(P(s, 31.15, 31.48));
  if (has("haveli")) softPlate(c, "haveli", .4, .5, 1.05, 10, "hv5v"); else paperBG(c, BG_DUSK);
  bloom(c, 200, 520, 800, .18);
  const sc = lerp(1.07, 1.2, q) * (1 + d * 6), rx = lerp(lerp(512, 565, q), 370, d), ry = lerp(lerp(625, 560, q), 600, d);      // (512, 625) = the middle of the clip frame; 1.055 = the clip exactly covering the frame
  atClip(c, RV.hair, s, "her_hair", rx, ry, 540, 960, sc, { blur: 50 });
  petals(c, s, { n: 9, seed: 9, kinds: ["jas"], size: 10, speed: .7, wind: .12 });
  if (d > 0) { c.fillStyle = `rgba(8,6,10,${eIn(P(s, 31.24, 31.47)).toFixed(3)})`; c.fillRect(0, 0, W, H); }
}

// ------------------------------------------------------------ H6  31.5  "Aankhein Sharaabi": she lines her eyes; on "Sharaabi" bands of eyes in a dozen art styles stack out from her own eyes
function vh6(c, s) {
  const t = 31.5, cam = VC(s, .014), B = WT(11, 1), dt = S16 / 2, hb = 322, cy = 947, on = s >= B;      // band edges at cy + 161 + 322 k: one of them (1430) is where the lyric line sits
  withLook(c, cam, .35, () => paperBG(c, BG_AMBER));
  if (!on) withLook(c, cam, 1, () => put(c, "her_kajal", 520, 2010, 1640, { blur: 46, sc: kick(s, [WT(11, 0)], .04) }));
  else { const i = Math.floor((s - B) / dt);
    for (let r = 1; r <= 4; r++) { const t0 = B + (r - 1) * .16; if (s < t0) break;
      for (const sg of [-1, 1]) { const nm = ((i + r + (sg > 0 ? 1 : 0)) % 2 ? "eyb" : "eya") + (((i >> 1) + r * 2 + (sg > 0 ? 3 : 0)) % 6 + 1), y0 = cy + r * sg * hb - hb / 2, p = eOut(P(s, t0, t0 + .1));
        c.save(); c.beginPath(); c.rect(0, y0, W, hb); c.clip(); c.imageSmoothingQuality = "high"; drawCover(c, I(nm), -30 + (1 - p) * sg * 500, y0, W + 60, hb, .5, .5, 1); c.restore();
        c.save(); c.globalAlpha = .55; c.fillStyle = "#1a0d05"; c.fillRect(0, y0 - 3, W, 6); c.fillRect(0, y0 + hb - 3, W, 6); c.restore(); } }
    eyeWin(c, s, RV.eyes6, 540, cy, 1090, { tone: "nat", rim: false, sh: false, sc: 1 + .05 * Math.exp(-(s - B) / .09) });
    { const q = eOut(P(s, B, B + .1)); c.fillStyle = "rgba(18,9,4,.9)"; c.fillRect(0, 1430 - 58 * q, W, 116 * q); }      // the divider the lyric line sits on (cheek of one band, brow of the next)
    glitchBars(c, s, B + i * dt, .05, { seed: 60 + i, span: 170 }); }
  if (has("p_kajal")) fallSpr(c, "p_kajal", s, 31.7, 930, -180, 880, 2120, 1.45, 330, { ph: 1, spin: 1.4, sway: 30 });
  const f = 1 - P(s, t, t + .1); if (f > 0) { c.fillStyle = `rgba(8,6,10,${f.toFixed(3)})`; c.fillRect(0, 0, W, H); }
}

// ------------------------------------------------------------ H7  33.0  "Sabse Alag": four girls in western clothes on old film, two by two; on "Alag" she alone is in colour
const VG4 = [["p_gw3", 350, 1665, 1040], ["p_gw2", 160, 1705, 1130], ["p_gw1", 735, 1665, 1040], ["p_gw4", 935, 1705, 1130]];      // inner ones a little further back; the left pair comes first
function vh7(c, s) {
  const g = WT(12, 1), al = s >= g, ins = [33.05, 33.05, 33.22, 33.22];
  paperBG(c, al ? BG_UMBER : BG_SEPIA);
  c.save(); c.filter = "sepia(1) saturate(.5) brightness(.72) contrast(.92)"; if (al) c.globalAlpha = .62;
  VG4.forEach(([gw, x, base, h], i) => { const p = eOut(P(s, ins[i], ins[i] + .16)); if (p > 0) put(c, gw, x + (1 - p) * (i > 1 ? 760 : -760), base + (al ? 14 : 0), h, { blur: 26 }); });
  if (!al) { const p = eOut(P(s, 33.40, 33.56)); if (p > 0) put(c, "her_pose", 540, 1745 + (1 - p) * 1700, 1430, { blur: 30 }); }
  c.restore();
  if (!al) filmGate(c, s, { al: .9 });
  else { petalBurst(c, s, g, 540, 900, { n: 22, kinds: ["sarson", "rose", "jas"], v: 820, size: 14 });      // behind her
    put(c, "her_pose", 540, 1752, 1470, { sc: 1 + .12 * Math.exp(-(s - g) / .08), blur: 46 }); whiteFlash(c, s, g, .16, .85); }
}

// ------------------------------------------------------------ H8  34.5  "Na Na Na Na": she spins between the two singers' heads, paper clouds above and below
function vh8(c, s) {
  const cam = look(s, [[34.5, 1.0, 540, 960], [36.0, 1.06, 540, 940]]), u = s - 30;
  withLook(c, cam, .3, () => skyV(c));
  withLook(c, cam, .55, () => { cloud(c, 2, 210 - u * 9, 360, 520); cloud(c, 3, 900 + u * 8, 250, 380, { rot: .04 }); cloud(c, 1, 800 + u * 5, 1530, 640, { flip: 1 }); cloud(c, 4, 170 - u * 5, 1400, 330, { rot: -.05 }); cloud(c, 2, 560 + u * 4, 1900, 1500); });
  motes(c, s, { n: 22, seed: 5, al: .45 });
  withLook(c, cam, 1, () => footSpr(c, CL.spin2, s, 540, 1490, 1080, { still: "dance_b", blur: 40 }));
  withLook(c, cam, 1.15, () => { const q = eOut(P(s, 34.5, 34.8)); put(c, "boyA_back", 105, 2010 + (1 - q) * 300, 700, { blur: 44, sx: 14 }); put(c, "boyB_back", 975, 2010 + (1 - q) * 300, 700, { blur: 44, sx: -14 }); });
  const b = P(s, NA2[1], NA2[1] + .25); nameTag(c, "DARSH", 160, 1272, 26, b); nameTag(c, "SHOONYA", 868, 1272, 26, b);
  NA2.slice(0, 3).forEach(x => whiteFlash(c, s, x, .07, .35));
}

// ------------------------------------------------------------ A1  36.0  "Desi Girl": the tunnel of type, her eyes in the window at the end of it
function va1(c, s) {
  const w0 = LW("H2", 0), q = P(s, 36.0, 37.5), w = lerp(660, 900, eOut(q)) * kick(s, w0, .06), ih = w * 258 / 840, cx = 540, cy = 860;
  tunnel(c, s, "DESI GIRL", cx - w / 2, cy - ih / 2, w, ih, { flow: .55, bg: "#7A131E" });
  eyeWin(c, s, U2.eyeA1, cx, cy, w, { tone: "nat", rim: 6 });
  if (has("p_tikka")) popSpr(c, I("p_tikka"), cx, cy - ih / 2 - 6, 170, s, w0[1], { ax: .5, ay: .9, d: .16 });
  whiteFlash(c, s, 36.0, .14, .8); whiteFlash(c, s, w0[1], .08, .35);
}

// ------------------------------------------------------------ A2  37.5  "Pehne jab Saree": three bands of Banarasi border wave across; SAREE rides the middle one
const RIBV = [{ y: 330, amp: 40, wl: 800, th: 230, slope: -.08, sp: 1.6, ph: 0, scroll: 140 }, { y: 830, amp: 52, wl: 1000, th: 430, slope: .07, sp: 1.3, ph: 2, scroll: -110, v0: .08, v1: .55 }, { y: 1270, amp: 38, wl: 760, th: 210, slope: -.05, sp: 1.9, ph: 4, scroll: 180 }];
function va2(c, s) {
  const ts = LW("H2", 1), tex = ribTex(), cam = VC(s, .014), tr = [ts[0], ts[0] + .1, ts[2]];
  withLook(c, cam, .3, () => paperBG(c, BG_UMBER));
  if (s < ts[2] + .1) withLook(c, cam, .7, () => { const out = 1 - P(s, ts[2] - .02, ts[2] + .08);
    [["PEHNE", 90, 900, 640, false], ["JAB", 745, 1085, 280, true]].forEach(([str, x, base, w, hollow], i) => { if (s < ts[i]) return; const q = eBack(P(s, ts[i], ts[i] + .14), 1.5); gothic(c, str, x, base + (1 - q) * 60, w, { al: clamp(q) * out, hollow, col: hollow ? CREAM : GOLD, lw: 6 }); }); });
  withLook(c, cam, 1, () => { [0, 2, 1].forEach((k, i) => { const p = eOut(P(s, tr[i], tr[i] + .16)); if (p <= 0) return; c.save(); c.translate((1 - p) * (k % 2 ? 1500 : -1500), 0); ribbon(c, s, tex, RIBV[k]); c.restore(); });
    if (s >= ts[2]) ribbonWord(c, s, "SAREE", RIBV[1], 540, 440, ts[2], CREAM); });
  whiteFlash(c, s, ts[2], .1, .4);
}

// ------------------------------------------------------------ A3  39.0  "Lagti Gajab": her portrait under the two words, the striped sheet travelling behind
function va3(c, s) {
  const w = LW("H2", 2), cam = { z: 1.02 + punch(s, .014) + P(s, 39, 40.5) * .03, x: 540, y: 960 };
  withLook(c, cam, .25, () => { paperBG(c, BG_GOLD); wavesBG(c, s, "rgba(88,18,27,.92)"); });
  const gj = s >= w[1];
  withLook(c, cam, .8, () => { if (gj) block(c, s, [["GAJAB", w[1], 760, "#FFF3D6"]], 160, 215, { from: 160 }); else block(c, s, [["LAGTI", w[0], 600, CREAM]], 240, 235, { from: -160 }); });      // one word at a time, above her head
  withLook(c, cam, 1, () => put(c, HAS2("her_chin", "her_classy"), 540, 2110 + (gj ? 20 : 0), 1400, { blur: 46, sc: kick(s, w, .03) }));
}

// ------------------------------------------------------------ A4  40.5  "Na Na Na Na": she wags a finger; the wall behind is all NA
function naWallV(c, s, ts) {
  const k = Math.max(0, lastHit(s, ts)), PAL = [["#6E121C", CREAM], [GOLD, "#58121B"], ["#132620", CREAM], ["#58121B", GOLD]], [bg, col] = PAL[k % PAL.length];
  for (let r = 0; r < 11; r++) marquee(c, s * (r % 2 ? -1 : 1) + r * .37, "NA  NA  NA  NA  ", r * 180, 181, { font: '"Gothic"', bg, col, sp: 230, k: .98, base: .9 });
  return k;
}
function va4(c, s) {
  const ts = LW("H2", 3), cam = VC(s);
  withLook(c, cam, .3, () => naWallV(c, s, ts));
  withLook(c, cam, 1, () => put(c, "her_wag", 610, 2010, 1560, { blur: 46, sc: kick(s, ts, .05) }));      // the picture is cut at her elbow on its right edge: that edge sits outside the frame
  ts.forEach(x => whiteFlash(c, s, x, .07, .4));
}

// ------------------------------------------------------------ A5  42.0  "Zulfein hain Kaali": a wave of black hair rolls across and brings her hair in the wind
function va5(c, s) {
  const w = LW("H2", 4), q = P(s, 42.0, 43.5);
  if (s < 42.4) va4(c, 41.985); else paperBG(c, BG_MAROON);
  hairWipe(c, s, P(s, 41.97, 42.33), () => { foot(c, RV.hairw, s, -30, -20, W + 60, H + 40, lerp(1.0, 1.05, eSine(q)), { fx: lerp(.16, .64, eIO(P(s, 42.2, 43.2))), fy: .5 }); wash(c, "rgba(255,170,90,.10)", "soft-light"); });
  petals(c, s, { n: 8, seed: 16, kinds: ["jas"], size: 10, speed: .8, wind: .2 });
  const d = eIn(P(s, w[2] + .12, 43.5)); if (d > 0) { c.fillStyle = `rgba(8,5,4,${(d * .9).toFixed(3)})`; c.fillRect(0, 0, W, H); }
}

// ------------------------------------------------------------ A6  43.5  "Aankhein Sharaabi": her eye is a planet, bindis in orbit; on "Sharaabi" the world sways and doubles
function va6(c, s) {
  const w = LW("H2", 5), g = w[1], dr = s >= g ? 1 : 0, sway = dr * Math.sin((s - g) * 7) * .05, cx = 540 + dr * Math.sin((s - g) * 5) * 22, cy = 830, R = 345 * kick(s, w, .05);
  paperBG(c, NIGHT); nightStars(c, s, 70, [540, 830, 500, 430]);
  const eye = (cc, x, y, ww, hh) => { if (has("eye_macro")) drawCover(cc, I("eye_macro"), x, y, ww, hh, .5, .5, 1.02); else drawCover(cc, I("eya1"), x, y, ww, hh, .3, .5, 1.6); };
  { const q0 = eBack(P(s, w[0], w[0] + .14), 1.5); if (q0 > 0) gothic(c, "AANKHEIN", 110, 575 + (1 - q0) * 50, 860, { al: clamp(q0), hollow: true, col: CREAM, lw: 5 }); }      // behind the planet
  c.save(); c.translate(540, 830); c.rotate(sway); c.translate(-540, -830);
  orbit(c, s, cx, cy, 500, 160, -.3, -1, { sp: 2.4, ph: 0 }); orbit(c, s, cx, cy, 450, 115, .42, -1, { sp: -1.9, ph: 2, col: "#E9B45A", r: 26 });
  if (dr) { c.save(); c.globalAlpha = .4; sphere(c, cx + 60, cy - 10, R, eye, { rim: false }); c.restore(); }
  sphere(c, cx, cy, R, eye);
  orbit(c, s, cx, cy, 500, 160, -.3, 1, { sp: 2.4, ph: 0 }); orbit(c, s, cx, cy, 450, 115, .42, 1, { sp: -1.9, ph: 2, col: "#E9B45A", r: 26 });
  c.restore();
  { const q1 = eBack(P(s, g, g + .14), 1.5); if (q1 > 0) gothic(c, "SHARAABI", 150 + Math.sin((s - g) * 7) * 14, 1345 + (1 - q1) * 50, 780, { al: clamp(q1), col: GOLD }); }
  if (dr) wash(c, "rgba(150,20,50,.22)", "soft-light");
  whiteFlash(c, s, 43.5, .1, .5); whiteFlash(c, s, g, .08, .3);
}

// ------------------------------------------------------------ A7  45.0  "Sabse Alag": two girls in old-photo brown either side of her; on "Alag" she alone is in colour
function va7(c, s) {
  const w = LW("H2", 6), g = w[1], al = s >= g, cam = VC(s, .014);
  withLook(c, cam, .3, () => paperBG(c, al ? BG_UMBER : BG_SEPIA));
  withLook(c, cam, .8, () => { [[200, "p_gw5"], [885, "p_gw6"]].forEach(([x, gw], i) => { const p = eOut(P(s, w[0] + i * .12, w[0] + i * .12 + .16));
      if (p > 0) put(c, gw, x + (1 - p) * (i ? 800 : -800), 1610, 1190, { filter: SEP, blur: 26, al: al ? .6 : 1 }); }); });
  if (al) petalBurst(c, s, g, 540, 900, { n: 20, kinds: ["sarson", "rose", "jas"], v: 820, size: 14 });      // behind her
  withLook(c, cam, 1, () => { const p = eOut(P(s, w[0] + .24, w[0] + .4)); if (p > 0) put(c, HAS2("her_stand", "her_jhumka"), 540, 1755 + (1 - p) * 1700, 1490, { filter: al ? undefined : SEP, blur: 44, sc: al ? 1 + .12 * Math.exp(-(s - g) / .08) : 1 }); });
  if (al) whiteFlash(c, s, g, .16, .85);
}

// ------------------------------------------------------------ A8  46.5  "Na Na Na Na": the gold sun behind her spin
function va8(c, s) {
  const ts = LW("H2", 7), cam = VC(s);
  withLook(c, cam, .3, () => { paperBG(c, NIGHT); nightStars(c, s, 50, [540, 860, 520, 600]); });
  withLook(c, cam, .6, () => disc(c, 540, 850, 470 * kick(s, ts, .04), SUN));
  withLook(c, cam, 1, () => footSpr(c, U2.spinA8, s, 540, 1650, 1160, { still: "dance_b", blur: 44, sc: kick(s, ts, .05) }));
  withLook(c, cam, 1.1, () => spr(c, I("lotus"), 540, 1990, 640, { ax: .5, ay: .5, rot: s * .3, blur: 30 }));
  ts.forEach(x => whiteFlash(c, s, x, .07, .32));
}

// ------------------------------------------------------------ END  48.0 - 50.0: the film's end card for the tall frame; it keeps moving until the fade
function vEnd(c, s) {
  const p = eBack(P(s, 48.0, 48.35), 1.4), cam = { z: 1 + P(s, 48, 50.5) * .06, x: 540, y: 960 };
  withLook(c, cam, .3, () => { paperBG(c, NIGHT); nightStars(c, s, 60, [540, 840, 520, 430]); });
  withLook(c, cam, 1, () => { if (p > 0) { c.save(); c.translate(540, 840); c.scale(p, p); c.translate(-540, -840); burst(c, 540, 840, 372, 13, 5, { rot: (s - 48) * .1 }); lockup(c, 540, 822, 72, {}); c.restore(); } });
  const b = P(s, 48.16, 48.42); nameTag(c, "DARSH", 290, 1440, 40, b, "center"); nameTag(c, "x", 540, 1440, 34, b, "center"); nameTag(c, "SHOONYA", 810, 1440, 40, b, "center");
  petals(c, s, { n: 14, seed: 57, kinds: ["sarson", "rose", "jas"], size: 12, speed: .8 });
  const f = 1 - eOut(P(s, 48.0, 48.3)); if (f > 0) flash(c, f * .9);
}

// ------------------------------------------------------------ the reel's shot list (song time)
{ const WHv = (dir, ax = "x") => ({ kind: "whip", axis: ax, dir, d: .16, pre: .08 }), STv = seed => ({ kind: "strips", d: .2, pre: .1, seed }), FLv = { kind: "flash", d: .12, pre: .04 };
  [["H1 DESI GIRL", 24.0, vh1], ["H2 Pehne jab Saree", 25.5, vh2, WHv(-1)], ["H3 Lagti Gajab", 27.0, vh3], ["H4 Na Na Na Na", 28.5, vh4], ["H5 Zulfein", 30.0, vh5, WHv(1)], ["H6 Aankhein Sharaabi", 31.5, vh6],
   ["H7 Sabse Alag", 33.0, vh7, STv(9)], ["H8 Na Na Na Na", 34.5, vh8, FLv], ["A1 Desi Girl (tunnel)", 36.0, va1, FLv], ["A2 Pehne jab Saree (ribbons)", 37.5, va2, WHv(1)], ["A3 Lagti Gajab", 39.0, va3], ["A4 Na Na Na Na", 40.5, va4],
   ["A5 Zulfein", 42.0, va5], ["A6 Aankhein Sharaabi", 43.5, va6], ["A7 Sabse Alag", 45.0, va7, STv(21)], ["A8 Na Na Na Na", 46.5, va8, FLv], ["END card", 48.0, vEnd],
  ].forEach((r, i, A) => scene(r[0], r[1], i + 1 < A.length ? A[i + 1][1] : 999, r[2], r[3])); }
