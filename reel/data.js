"use strict";
// ============================================================ Desi Girl (Darsh x Shoonya) - FULL song 0 .. 184.5 s (the sample was 0 .. 36.0 s; its data is kept in data_sample.js)
// (instrumental intro -> vocal tag -> pre-hook -> drop -> first pass of the hook).
// Tempo 160 BPM counted fast = 80 BPM half-time. One bar = 3.000 s, bars start at 0.000. The song sits on a 1.5 s phrase grid:
// every sung phrase starts on a multiple of 1.5 s (12.0 Desi Girl, 13.5 Zulfein..., 24.0 the drop).
const BPM = 80, BEAT = 0.75, BAR = 3.0, B0 = 0.0, E8 = 0.375, S16 = 0.1875;
const T0 = 0, T1 = window.DEMO_END || 184.5, SONG_END = 180.0;      // the music stops at 180.0; the file runs to 184.5 (end card)
const bar = n => B0 + (n - 1) * BAR;                         // bar(1) = 0, bar(9) = 24.0 (the drop)
const bt = (n, b) => B0 + (n - 1) * BAR + (b - 1) * BEAT;
const DROP = 24.0;
// camera punches: soft in the intro / pre-hook (light drums), full from the drop
const BEATS = [], BARS = [];
for (let i = 0; i < 240; i++) { const t = i * BEAT; if (i % 4 === 0) BARS.push(t); else BEATS.push(t); }
const SNAPS = [];
const melAt = () => 0;

// Lyric lines exactly as on the client's sheet (Roman script). w = [word, word, onset]. Onsets are read from the isolated voice:
// stop / sibilant / nasal anchors (work/onsets.py, strip2.py), the 0.375 s grid and the repeat 12 s later (pre-hook vs hook agree to 0.02 s).
// Not on the sheet, so no text: the chopped voice tag at 7.875 and the hummed riff at 10.5 / 16.5 / 22.5.
const L = (t1, ...w) => ({ t1, w: w.map(x => [x[0], x[0], x[1]]) });
const LYR = [
  L(13.05, ["Desi", 12.02], ["Girl", 12.75]),
  L(15.00, ["Zulfein", 13.53], ["hain", 14.27], ["Kaali", 14.64]),
  L(16.30, ["Sabse", 15.04], ["Alag", 15.72]),
  L(19.25, ["Desi", 18.02], ["Girl", 18.75]),
  L(20.95, ["Pehne", 19.50], ["jab", 20.08], ["Saree", 20.31]),
  L(22.25, ["Lagti", 21.02], ["Gajab", 21.36]),
  L(25.30, ["Desi", 24.04], ["Girl", 24.78]),
  L(26.95, ["Pehne", 25.51], ["jab", 26.09], ["Saree", 26.29]),
  L(28.30, ["Lagti", 27.02], ["Gajab", 27.38]),
  L(29.85, ["Na", 28.54], ["Na", 28.92], ["Na", 29.09], ["Na", 29.30]),
  L(31.45, ["Zulfein", 30.06], ["hain", 30.79], ["Kaali", 31.15]),
  L(32.95, ["Aankhein", 31.52], ["Sharaabi", 32.12]),
  L(34.35, ["Sabse", 33.05], ["Alag", 33.76]),
  L(35.85, ["Na", 34.54], ["Na", 34.92], ["Na", 35.11], ["Na", 35.29]),
  // >>> full song (work/make_data_full.py)
  // ---- H2: lines 14 ..
  L(37.44, ["Desi", 36.04], ["Girl", 36.78]),
  L(38.95, ["Pehne", 37.51], ["jab", 38.09], ["Saree", 38.29]),
  L(40.47, ["Lagti", 39.02], ["Gajab", 39.38]),
  L(41.99, ["Na", 40.54], ["Na", 40.92], ["Na", 41.09], ["Na", 41.30]),
  L(43.45, ["Zulfein", 42.06], ["hain", 42.79], ["Kaali", 43.15]),
  L(44.98, ["Aankhein", 43.52], ["Sharaabi", 44.12]),
  L(46.47, ["Sabse", 45.05], ["Alag", 45.76]),
  L(48.19, ["Na", 46.54], ["Na", 46.92], ["Na", 47.11], ["Na", 47.29]),
  // ---- V1: lines 22 ..
  L(51.18, ["द-द-Desi,", 48.26], ["द-द-Desi,", 49.12], ["द-द-Desi", 49.89], ["Girl,", 50.64]),
  L(54.30, ["She", 51.25], ["is", 51.46], ["slaying", 51.58], ["everytime,", 51.98], ["call", 52.90], ["her", 53.08], ["Maharani,", 53.20]),
  L(57.24, ["Uske", 54.37], ["Jhumke", 54.72], ["aur", 55.13], ["Bindi", 55.44], ["kare", 55.90], ["Qatal,", 56.34]),
  L(60.19, ["Sach", 57.31], ["bolun", 57.59], ["uska", 58.16], ["Swag", 58.38], ["hai", 58.76], ["Nawabi,", 58.89]),
  L(63.25, ["Jab", 60.26], ["wo", 60.56], ["hasti", 60.76], ["to", 61.13], ["ruk", 61.31], ["jata", 61.70], ["hai", 62.07], ["ye", 62.26], ["Pal,", 62.64]),
  L(66.20, ["Aashiqon", 63.32], ["ke", 63.92], ["dil", 64.11], ["karte", 64.30], ["Gulami,", 64.85]),
  L(69.34, ["Thodi", 66.38], ["Classy", 66.71], ["Thodi", 67.12], ["Crazy", 67.48], ["aur", 67.88], ["Nakhre", 68.16], ["Hazaar,", 68.82]),
  L(71.83, ["Desi", 69.41], ["vibe", 69.60], ["wali", 69.89], ["Chhori,", 70.48]),
  // ---- V2: lines 30 ..
  L(86.63, ["Kajra", 84.04], ["tera", 84.57], ["kaale", 85.12], ["badal", 85.49], ["jaisa,", 86.02]),
  L(89.57, ["Khushbu", 86.70], ["se", 87.41], ["mehke", 87.59], ["saari", 88.13], ["fiza,", 88.98]),
  L(92.66, ["Teri", 89.64], ["adaaon", 90.50], ["se", 91.23], ["faile", 91.33], ["nasha,", 91.86]),
  L(95.41, ["Mujhe", 92.73], ["ghayal", 92.99], ["karti", 93.48], ["teri", 94.28], ["ada,", 94.86]),
  L(98.61, ["Teri", 95.48], ["ada,", 96.34], ["kare", 96.92], ["dil", 97.50], ["ko", 97.72], ["deewana,", 97.87]),
  L(101.57, ["Mujhe", 98.68], ["Teri", 99.00], ["ada,", 99.34], ["lage", 100.07], ["hatke", 100.46], ["zamane", 100.89], ["se,", 101.55]),
  L(105.09, ["Teri", 101.64], ["raza,", 102.30], ["to", 103.13], ["baahon", 103.51], ["me", 104.00], ["aana", 104.20], ["zara,", 104.60]),
  L(107.97, ["Mujhe", 105.16], ["pata,", 105.36], ["tu", 106.13], ["na", 106.24], ["darti", 106.50], ["zamane", 106.88], ["se,", 107.54]),
  // ---- H3: lines 38 ..
  L(109.44, ["Desi", 108.04], ["Girl", 108.78]),
  L(110.95, ["Pehne", 109.51], ["jab", 110.09], ["Saree", 110.29]),
  L(112.47, ["Lagti", 111.02], ["Gajab", 111.38]),
  L(113.99, ["Na", 112.54], ["Na", 112.92], ["Na", 113.09], ["Na", 113.30]),
  L(115.45, ["Zulfein", 114.06], ["hain", 114.79], ["Kaali", 115.15]),
  L(116.98, ["Aankhein", 115.52], ["Sharaabi", 116.12]),
  L(118.47, ["Sabse", 117.05], ["Alag", 117.76]),
  L(119.97, ["Na", 118.54], ["Na", 118.92], ["Na", 119.11], ["Na", 119.29]),
  // ---- H4: lines 46 ..
  L(121.44, ["Desi", 120.04], ["Girl", 120.78]),
  L(122.95, ["Pehne", 121.51], ["jab", 122.09], ["Saree", 122.29]),
  L(124.47, ["Lagti", 123.02], ["Gajab", 123.38]),
  L(125.99, ["Na", 124.54], ["Na", 124.92], ["Na", 125.09], ["Na", 125.30]),
  L(127.45, ["Zulfein", 126.06], ["hain", 126.79], ["Kaali", 127.15]),
  L(128.98, ["Aankhein", 127.52], ["Sharaabi", 128.12]),
  L(130.47, ["Sabse", 129.05], ["Alag", 129.76]),
  L(131.94, ["Na", 130.54], ["Na", 130.92], ["Na", 131.11], ["Na", 131.29]),
  // ---- V3: lines 54 ..
  L(134.54, ["Saree", 132.01], ["banarasi", 132.28], ["hai", 133.16], ["kamaal", 133.62]),
  L(137.79, ["aur", 134.61], ["Kamarbandh", 134.82], ["bhi", 136.17], ["lajawaab,", 136.44]),
  L(140.72, ["Suni", 137.92], ["thi", 138.37], ["kalai", 138.56], ["maine", 139.08], ["kangan", 139.48], ["diladi,", 140.08]),
  L(143.53, ["Mujhe", 140.79], ["achhi", 140.94], ["lagi", 141.40], ["to", 141.94], ["fir", 142.03], ["choodi", 142.45], ["jama", 143.03], ["di,", 143.30]),
  L(146.92, ["Mehendi", 143.60], ["hathon", 144.44], ["mein,", 145.14], ["Pairon", 145.50], ["mein", 145.98], ["payal,", 146.10]),
  L(149.96, ["Husn", 146.99], ["dekh", 147.40], ["main", 148.12], ["ban", 148.53], ["gaya", 148.70], ["shayar,", 149.06]),
  L(152.92, ["Aankhon", 150.03], ["me", 150.52], ["jaadu,", 150.76], ["Baatein", 151.43], ["bekabu,", 151.86]),
  L(155.97, ["Kehde", 152.99], ["jo", 153.37], ["pyar", 153.57], ["se", 154.20], ["Kaise", 154.34], ["na", 154.88], ["maanu!", 155.18]),
  // ---- H5: lines 62 ..
  L(157.44, ["Desi", 156.04], ["Girl", 156.78]),
  L(158.95, ["Pehne", 157.51], ["jab", 158.09], ["Saree", 158.29]),
  L(160.47, ["Lagti", 159.02], ["Gajab", 159.38]),
  L(161.99, ["Na", 160.54], ["Na", 160.92], ["Na", 161.09], ["Na", 161.30]),
  L(163.45, ["Zulfein", 162.06], ["hain", 162.79], ["Kaali", 163.15]),
  L(164.98, ["Aankhein", 163.52], ["Sharaabi", 164.12]),
  L(166.47, ["Sabse", 165.05], ["Alag", 165.76]),
  L(167.97, ["Na", 166.54], ["Na", 166.92], ["Na", 167.11], ["Na", 167.29]),
  // ---- OUT: lines 70 ..
  L(169.08, ["Desi", 168.04], ["Girl", 168.78]),
  L(170.97, ["द-द-Desi,", 169.15], ["द-द-Desi", 169.87]),
  L(172.47, ["Desi", 171.04], ["Girl", 171.78]),
  L(173.97, ["Na", 172.54], ["Na", 172.92], ["Na", 173.09], ["Na", 173.30]),
  L(175.07, ["Desi", 174.04], ["Girl", 174.78]),
  L(176.97, ["द-द-Desi,", 175.14], ["द-द-Desi", 175.86]),
  L(178.47, ["Desi", 177.04], ["Girl", 177.78]),
  L(180.65, ["Na", 178.54], ["Na", 178.92], ["Na", 179.09], ["Na", 179.30]),
  // <<< full song
];
const LINE0 = {H2: 14, V1: 22, V2: 30, H3: 38, H4: 46, V3: 54, H5: 62, OUT: 70};
for (const l of LYR) l.t0 = l.w[0][2];
// 2 Dec, client: "1:41 - add 'se' after zamane". The word was there, but it is sung 0.09 s before the next line starts, so its line was already fading
// when it came. Such a line now stays (hold = when it is gone) and the next line's first word waits for it (show0: shown late, never before it is sung).
// Same at 2:23 ("... choodi jama di," -> "Mehendi").
LYR[LINE0.V2 + 5].hold = 102.20; LYR[LINE0.V2 + 6].show0 = 102.17;
LYR[LINE0.V3 + 3].hold = 143.94; LYR[LINE0.V3 + 4].show0 = 143.91;
const WT = (li, wi) => LYR[li].w[wi][2];        // onset of word wi in line li (0-based)
const ROMAN = () => true;
const tx = (deva, roman) => roman;
