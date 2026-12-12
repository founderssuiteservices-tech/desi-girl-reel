"use strict";
// ============================================================ type: Bairan / Zamane-style lyric line (small cream serif, bottom-centre) + gold title words
const FONTW = { Vesper: 500, VesperH: 900, CormI: 600 };
function setFont(c, fam, size) { c.font = `${FONTW[fam] || 400} ${size}px "${fam}"`; }
function textW(c, s, fam, size) { c.save(); setFont(c, fam, size); const w = c.measureText(s).width; c.restore(); return w; }

// LY.y = baseline of the lyric line (bottom centre, as in the Bairan reference).
const LY = window.VERT ? { fam: "Vesper", size: 84, y: 1455, roman: !!window.LY_ROMAN, maxW: 900 } : { fam: "Vesper", size: 64, y: 1004, roman: !!window.LY_ROMAN, maxW: 1560 };
const softDark = mk(256, 96); (() => { const g = softDark.getContext("2d"), gr = g.createRadialGradient(128, 48, 4, 128, 48, 128); gr.addColorStop(0, "rgba(24,12,4,.55)"); gr.addColorStop(.6, "rgba(24,12,4,.26)"); gr.addColorStop(1, "rgba(24,12,4,0)"); g.save(); g.scale(1, 96 / 256); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.restore(); })();
function lyricWord(c, str, x, y, fam, size, a, rise) {
  if (a <= 0) return;
  c.save(); c.globalAlpha *= a; setFont(c, fam, size); c.textBaseline = "alphabetic"; c.textAlign = "left";
  c.shadowColor = "rgba(34,18,4,.9)"; c.shadowBlur = size * .16; c.shadowOffsetY = size * .045;
  c.lineJoin = "round"; c.strokeStyle = "rgba(46,26,8,.62)"; c.lineWidth = size * .07; c.strokeText(str, x, y + rise);
  c.shadowColor = "rgba(34,18,4,.55)"; c.shadowBlur = size * .08;
  c.fillStyle = C.cream; c.fillText(str, x, y + rise);
  c.restore();
}
function lyrics(c, s) {
  for (let li = 0; li < LYR.length; li++) {
    const L = LYR[li], next = LYR[li + 1];
    if (L.hero) continue;                                   // the hook line is drawn as the gold title inside its shots
    const end = L.hold ?? Math.min(L.t1 + .4, next && !next.hero ? next.t0 - .04 : 1e9, window.LYR_STOP ?? 1e9);      // LYR_STOP: no lyric line over the end card
    const wt = i => Math.max(L.w[i][2], L.show0 || 0);      // L.hold / L.show0: see data.js (a last word sung right before the next line)
    if (s < wt(0) || s > end) continue;
    const fam = LY.fam;
    let size = ROMAN() ? LY.size * .94 : LY.size;
    const words = L.w.map(w => ROMAN() ? w[1] : w[0]);
    let gap = size * .30, ws = words.map(w => textW(c, w, fam, size)), tot = ws.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
    if (tot > LY.maxW) { const k = LY.maxW / tot; size *= k; gap *= k; ws = ws.map(w => w * k); tot = LY.maxW; }
    const fade = 1 - P(s, end - .28, end), y = L.y ?? LY.y, cx = L.x ?? W / 2;
    const vis = P(s, L.t0, L.t0 + .14) * fade;
    { let xx = cx - tot / 2; words.forEach((w, i) => { const q = P(s, wt(i) + .01, wt(i) + .2); if (q > 0) { c.save(); c.globalAlpha = q * fade * (window.BAND ?? .34); c.drawImage(softDark, xx - 46, y - size * 1.1, ws[i] + 92, size * 1.66); c.restore(); } xx += ws[i] + gap; }); }
    let x = cx - tot / 2;
    c.save(); c.globalAlpha *= fade;
    words.forEach((w, i) => { const t = wt(i), a = P(s, t + .01, t + .14);      /* a word is never shown before it is sung */ lyricWord(c, w, x, y, fam, size, eOut(a), (1 - eOut(a)) * 10); x += ws[i] + gap; });
    c.restore();
  }
}

// gold title word (Bairan title look: warm gold gradient, dark-brown edge, soft drop)
function goldText(c, str, cx, y, size, o = {}) {
  const fam = o.fam || "VesperH";
  c.save(); if (o.al !== undefined) c.globalAlpha *= o.al;
  c.translate(cx, y); if (o.sc !== undefined) c.scale(o.sc, o.sc); if (o.rot) c.rotate(o.rot);
  setFont(c, fam, size); c.textAlign = o.align || "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
  c.save(); c.shadowColor = "rgba(30,14,2,.75)"; c.shadowBlur = size * .14; c.shadowOffsetX = -size * .02; c.shadowOffsetY = size * .06;
  c.strokeStyle = "#5A3408"; c.lineWidth = size * .075; c.strokeText(str, 0, 0); c.restore();
  const g = c.createLinearGradient(0, -size * .95, 0, size * .22); g.addColorStop(0, C.gold1); g.addColorStop(.45, "#F7D27A"); g.addColorStop(.72, C.gold2); g.addColorStop(1, C.gold3);
  c.fillStyle = g; c.fillText(str, 0, 0);
  c.save(); c.globalCompositeOperation = "source-atop"; c.globalAlpha *= .22; c.strokeStyle = "#FFF8DC"; c.lineWidth = size * .012; c.strokeText(str, 0, -size * .012); c.restore();
  c.restore();
}
// title lines whose words land on their sung onsets: lines = [[[str, t], ...], ...]
function goldTitle(c, s, lines, cx, y0, size, o = {}) {
  const lh = size * (o.lh || 1.22);
  lines.forEach((ln, li) => {
    const gap = size * .28, ws = ln.map(w => textW(c, w[0], o.fam || "VesperH", size)), tot = ws.reduce((a, b) => a + b, 0) + gap * (ln.length - 1);
    let x = cx - tot / 2;
    ln.forEach((w, i) => {
      const q = P(s, w[1] + .01, w[1] + .24);
      if (q > 0) goldText(c, w[0], x + ws[i] / 2, y0 + li * lh + (1 - eOut(q)) * 26, size, { al: eOut(q) * (o.al ?? 1), sc: .86 + .14 * eBack(q, 2.4), fam: o.fam });
      x += ws[i] + gap;
    });
  });
}
function caps(c, str, cx, y, size, a, o = {}) {       // small spaced Latin caps (credits)
  if (a <= 0) return;
  c.save(); c.globalAlpha *= a; c.font = `${o.w || 500} ${size}px "${o.fam || "Tenor"}"`; c.letterSpacing = (o.ls ?? size * .34) + "px"; c.textAlign = "center";
  c.shadowColor = "rgba(20,10,2,.8)"; c.shadowBlur = size * .3; c.shadowOffsetY = 2; c.fillStyle = o.fill || C.cream; c.fillText(str, cx, y); c.restore();
}
