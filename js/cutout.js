// Cut a person out of a photo, in the browser: ORMBG on the GPU where the phone has WebGPU, fused with MediaPipe selfie multiclass
// (keeps people only, adds back what it is sure of); MediaPipe + an edge-aware guided filter alone elsewhere. Finds the face and eyes.
// Nothing leaves the device. Returns { cut, cutBottom, face, src } - see cutPhoto().
import { FilesetResolver, ImageSegmenter, FaceDetector } from "../vendor/mediapipe/vision_bundle.mjs";

let SEG = null, FD = null, MAT = null, LITE = false;
const BASE = new URL("..", import.meta.url).href;      // the site root
const Q = new URLSearchParams(location.search);
export const info = { matte: "none", size: 0, loadMs: 0 };
let stepFn = () => {};
export function onLoadStep(fn) { stepFn = fn || (() => {}); }       // who to tell how loading is going (the page's status line)

// ---- the strong cut-out: ORMBG (Apache-2.0, ISNet trained on people) on the phone's GPU (WebGPU, fp16) ----
// weights ship as int8 per channel (44 MB) and are rebuilt here into the fp16 buffer the graph expects.
const HB = new Uint16Array(512), HS = new Uint8Array(512);
for (let i = 0; i < 256; i++) { const e = i - 127;
  if (e < -24) { HB[i] = 0; HB[i | 256] = 0x8000; HS[i] = HS[i | 256] = 24; }
  else if (e < -14) { HB[i] = 0x0400 >> (-e - 14); HB[i | 256] = (0x0400 >> (-e - 14)) | 0x8000; HS[i] = HS[i | 256] = -e - 1; }
  else if (e <= 15) { HB[i] = (e + 15) << 10; HB[i | 256] = ((e + 15) << 10) | 0x8000; HS[i] = HS[i | 256] = 13; }
  else { HB[i] = 0x7C00; HB[i | 256] = 0xFC00; HS[i] = HS[i | 256] = 24; } }
function unpackHalf(meta, buf) {
  const q8 = new Int8Array(buf, 0, meta.q8), sc = new Float32Array(buf, meta.q8, meta.sc / 4), f16 = new Uint16Array(buf, meta.q8 + meta.sc, meta.f16 / 2);
  const out = new Uint16Array(meta.ext / 2), F = new Float32Array(1), U = new Uint32Array(F.buffer);
  for (const t of meta.t) { const o = t.ext / 2;
    if (t.kind === "f16") { out.set(f16.subarray(t.f, t.f + t.n), o); continue; }
    for (let c = 0; c < t.oc; c++) { const s = sc[t.s + c], q0 = t.q + c * t.per, o0 = o + c * t.per;
      for (let j = 0; j < t.per; j++) { F[0] = q8[q0 + j] * s; const u = U[0], e = u >>> 23; out[o0 + j] = HB[e] + ((u & 0x7fffff) >>> HS[e]); } } }
  return new Uint8Array(out.buffer);
}
let canM = null;
function canMatte() { return canM || (canM = (async () => { if (Q.get("matte") === "0" || !navigator.gpu) return false;
  try { const ad = await navigator.gpu.requestAdapter(); return !!ad && ad.features.has("shader-f16"); } catch (e) { return false; } })()); }
async function loadMatte(S, mark = () => {}) {
  if (!(await canMatte())) return null;
  const ort = await import(BASE + "vendor/ort/ort.all.min.mjs");
  ort.env.wasm.wasmPaths = BASE + "vendor/ort/"; ort.env.wasm.numThreads = 1; ort.env.logLevel = "error";
  const get = async (f, kind) => { const r = await fetch(BASE + "models/ormbg/" + f); if (!r.ok) throw new Error(f + " " + r.status); return r[kind](); };
  const getBin = async (f, total) => {          // the 44 MB weights, with progress (counted after any gzip, so against the real size)
    const r = await fetch(BASE + "models/ormbg/" + f); if (!r.ok) throw new Error(f + " " + r.status);
    if (!r.body) return r.arrayBuffer();
    const rd = r.body.getReader(), parts = []; let got = 0, last = -1;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length;
      const pc = Math.min(99, Math.floor(got / total * 100)); if (pc !== last) { last = pc; stepFn(`Getting the cut-out tool ready… ${pc}%`); } }
    const out = new Uint8Array(got); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out.buffer; };
  const meta = await get("ormbg_w.json", "json");
  const [packed, graph] = await Promise.all([getBin("ormbg_w.bin", meta.q8 + meta.sc + meta.f16), get(`ormbg_${S}.onnx`, "arrayBuffer")]);
  stepFn("Getting the cut-out tool ready… almost there");
  mark("matteFetched"); const ext = unpackHalf(meta, packed); mark("matteUnpacked");
  const sess = await ort.InferenceSession.create(new Uint8Array(graph), { executionProviders: ["webgpu"], graphOptimizationLevel: "all",
    externalData: [{ path: "w.bin", data: ext }] }); mark("matteSession");
  const M = { ort, sess, S, inp: sess.inputNames[0], out: sess.outputNames[0] };
  await sess.run({ [M.inp]: new ort.Tensor("float32", new Float32Array(3 * S * S), [1, 3, S, S]) });   // first run builds the GPU programs
  mark("matteWarm"); return M;
}
// person alpha from ORMBG at the working size ww x wh (photo stretched to S x S, like the model was trained)
async function matte(src, ww, wh) {
  const { ort, sess, S, inp, out } = MAT, c = canvas(S, S), g = c.getContext("2d", { willReadFrequently: true });
  g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, S, S);
  const d = g.getImageData(0, 0, S, S).data, n = S * S, x = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) { x[i] = d[i * 4] / 255; x[n + i] = d[i * 4 + 1] / 255; x[2 * n + i] = d[i * 4 + 2] / 255; }
  const r = await sess.run({ [inp]: new ort.Tensor("float32", x, [1, 3, S, S]) }), y = r[out].data;
  let mn = Infinity, mx = -Infinity; for (let i = 0; i < n; i++) { if (y[i] < mn) mn = y[i]; if (y[i] > mx) mx = y[i]; }
  const k = 255 / Math.max(1e-6, mx - mn), od = g.createImageData(S, S);
  for (let i = 0; i < n; i++) { const v = (y[i] - mn) * k; od.data[i * 4] = v; od.data[i * 4 + 3] = 255; }
  g.putImageData(od, 0, 0); Object.values(r).forEach(t => t.dispose && t.dispose());
  const up = canvas(ww, wh), ug = up.getContext("2d", { willReadFrequently: true }); ug.imageSmoothingQuality = "high"; ug.drawImage(c, 0, 0, ww, wh);
  const ud = ug.getImageData(0, 0, ww, wh).data, o = new Float32Array(ww * wh); for (let i = 0; i < o.length; i++) o[i] = ud[i * 4] / 255;
  return o;
}
// ORMBG alpha o, kept to parts that are people (they overlap MediaPipe's person p); with the full MediaPipe model, plus what it is sure of (q = its edge-snapped mask)
function fuse(o, p, q, w, h, addBack) {
  const n = w * h, a = new Float32Array(n), ss = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  for (let i = 0; i < n; i++) a[i] = ss((o[i] - .2) / .6);
  const lab = new Int32Array(n).fill(-1), size = [], over = [], st = [];
  for (let i = 0; i < n; i++) { if (a[i] < .5 || lab[i] >= 0) continue; const id = size.length; let c = 0, ov = 0; st.push(i); lab[i] = id;
    while (st.length) { const j = st.pop(); c++; if (p[j] >= .3) ov++; const x = j % w;
      if (x > 0 && lab[j - 1] < 0 && a[j - 1] >= .5) { lab[j - 1] = id; st.push(j - 1); }
      if (x < w - 1 && lab[j + 1] < 0 && a[j + 1] >= .5) { lab[j + 1] = id; st.push(j + 1); }
      if (j >= w && lab[j - w] < 0 && a[j - w] >= .5) { lab[j - w] = id; st.push(j - w); }
      if (j < n - w && lab[j + w] < 0 && a[j + w] >= .5) { lab[j + w] = id; st.push(j + w); } }
    size.push(c); over.push(ov); }
  const K = new Float32Array(n); for (let i = 0; i < n; i++) if (lab[i] >= 0 && over[lab[i]] >= size[lab[i]] * .15) K[i] = 1;
  const G = boxMean(K, w, h, Math.max(3, Math.round(Math.max(w, h) / 60)));
  for (let i = 0; i < n; i++) { if (G[i] < 1e-4) a[i] = 0; if (addBack) { const m = ss((q[i] - .6) / .3); if (m > a[i]) a[i] = m; } }
  return a;
}

export async function loadModels(onStep) {
  if (SEG && FD) return;
  if (onStep) stepFn = onStep;
  stepFn("Getting the cut-out tool ready…");
  const t0 = performance.now(), S = +(Q.get("ms") || 768);
  const T = info.t = {}, mark = k => T[k] = Math.round(performance.now() - t0);
  const mat = loadMatte(S, mark).catch(e => { console.warn("matte unavailable, using the light cut-out", e); return null; });
  const files = await FilesetResolver.forVisionTasks(BASE + "vendor/mediapipe");
  const mkSeg = (model, delegate) => ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: BASE + "models/" + model, delegate },
    runningMode: "IMAGE", outputConfidenceMasks: true, outputCategoryMask: false });
  const mkFD = delegate => FaceDetector.createFromOptions(files, { baseOptions: { modelAssetPath: BASE + "models/face_detector.tflite", delegate },
    runningMode: "IMAGE", minDetectionConfidence: 0.45 });
  const gpuOrCpu = async f => { try { return await f("GPU"); } catch (e) { console.warn("GPU delegate failed, using CPU", e); return f("CPU"); } };
  const full = () => gpuOrCpu(d => mkSeg("selfie_multiclass.tflite", d));
  // with the strong cut-out, MediaPipe only has to say where the people are: tiny model + face finder on the CPU, warmed up now (fast).
  // without it (no WebGPU), the multiclass model on the GPU delegate does the cut, as before.
  const lite = await canMatte(); mark("mpFiles");
  if (lite) {
    [SEG, FD] = await Promise.all([mkSeg("selfie_segmenter.tflite", "CPU"), mkFD("CPU")]); mark("mpModels");
    try { const wc = canvas(256, 256); wc.getContext("2d").fillRect(64, 64, 96, 128); const r = SEG.segment(wc);
      (r.confidenceMasks || []).forEach(m => m.close()); r.close && r.close(); FD.detect(wc); } catch (e) { console.warn("warm-up", e); }
    mark("mpWarm");
  } else { SEG = await full(); FD = await gpuOrCpu(mkFD); mark("mpModels"); }
  MAT = await mat;
  LITE = lite && !!MAT;
  if (lite && !MAT) { try { SEG.close(); } catch (e) {} SEG = await full(); }    // the strong cut-out failed to load: back to the full MediaPipe cut
  info.matte = MAT ? "ormbg-webgpu" : "mediapipe"; info.size = MAT ? MAT.S : 0; info.loadMs = Math.round(performance.now() - t0);
}

const idle = () => new Promise(r => setTimeout(r, 0));   // let the page breathe between heavy steps
function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

// box filter (mean over a (2r+1)^2 window) on a Float32Array w x h, via an integral image
function boxMean(src, w, h, r) {
  const I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += src[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - r), y1 = Math.min(h - 1, y + r);
    for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - r), x1 = Math.min(w - 1, x + r);
      const s = I[(y1 + 1) * (w + 1) + x1 + 1] - I[y0 * (w + 1) + x1 + 1] - I[(y1 + 1) * (w + 1) + x0] + I[y0 * (w + 1) + x0];
      out[y * w + x] = s / ((x1 - x0 + 1) * (y1 - y0 + 1)); } }
  return out;
}
// He et al. guided filter, grey guide: the soft mask p snaps to the edges of the photo I
function guided(I, p, w, h, r, eps) {
  const n = w * h, Ip = new Float32Array(n), II = new Float32Array(n);
  for (let i = 0; i < n; i++) { Ip[i] = I[i] * p[i]; II[i] = I[i] * I[i]; }
  const mI = boxMean(I, w, h, r), mp = boxMean(p, w, h, r), mIp = boxMean(Ip, w, h, r), mII = boxMean(II, w, h, r);
  const a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const cov = mIp[i] - mI[i] * mp[i], v = mII[i] - mI[i] * mI[i]; a[i] = cov / (v + eps); b[i] = mp[i] - a[i] * mI[i]; }
  const ma = boxMean(a, w, h, r), mb = boxMean(b, w, h, r), q = new Float32Array(n);
  for (let i = 0; i < n; i++) q[i] = ma[i] * I[i] + mb[i];
  return q;
}
// keep the main figure(s): connected parts at least `keep` x the largest; fill small holes inside
function cleanMask(m, w, h, keep = 0.12) {
  const lab = new Int32Array(w * h).fill(-1), sizes = [], st = [];
  for (let i = 0; i < w * h; i++) { if (m[i] < .5 || lab[i] >= 0) continue; const id = sizes.length; let n = 0; st.push(i); lab[i] = id;
    while (st.length) { const j = st.pop(); n++; const x = j % w, y = (j / w) | 0;
      if (x > 0 && lab[j - 1] < 0 && m[j - 1] >= .5) { lab[j - 1] = id; st.push(j - 1); }
      if (x < w - 1 && lab[j + 1] < 0 && m[j + 1] >= .5) { lab[j + 1] = id; st.push(j + 1); }
      if (y > 0 && lab[j - w] < 0 && m[j - w] >= .5) { lab[j - w] = id; st.push(j - w); }
      if (y < h - 1 && lab[j + w] < 0 && m[j + w] >= .5) { lab[j + w] = id; st.push(j + w); } }
    sizes.push(n); }
  if (!sizes.length) return false;
  const big = Math.max(...sizes);
  // pixels of dropped parts -> 0 (with their soft rim: anything under .5 next to a dropped part stays as the filter left it, then fades below)
  for (let i = 0; i < w * h; i++) if (lab[i] >= 0 && sizes[lab[i]] < big * keep) m[i] = 0;
  // faint specks away from the kept figure(s) -> 0
  { const K = new Float32Array(w * h); for (let i = 0; i < w * h; i++) if (lab[i] >= 0 && sizes[lab[i]] >= big * keep) K[i] = 1;
    const G = boxMean(K, w, h, Math.max(2, Math.round(Math.max(w, h) / 150))); for (let i = 0; i < w * h; i++) if (G[i] < 1e-4) m[i] = 0; }
  // holes: background regions not touching the border and smaller than 1.5 % of the figure
  const bl = new Int32Array(w * h).fill(-1), bs = [], touch = [];
  for (let i = 0; i < w * h; i++) { if (m[i] >= .5 || bl[i] >= 0) continue; const id = bs.length; let n = 0, t = false; st.push(i); bl[i] = id;
    while (st.length) { const j = st.pop(); n++; const x = j % w, y = (j / w) | 0; if (x === 0 || y === 0 || x === w - 1 || y === h - 1) t = true;
      for (const k of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, y > 0 ? j - w : -1, y < h - 1 ? j + w : -1]) if (k >= 0 && bl[k] < 0 && m[k] < .5) { bl[k] = id; st.push(k); } }
    bs.push(n); touch.push(t); }
  for (let i = 0; i < w * h; i++) if (bl[i] >= 0 && !touch[bl[i]] && bs[bl[i]] < big * .015) m[i] = 1;
  return true;
}

// file/blob -> { cut: HTMLImageElement (tight crop, transparent), cutBottom, face: {box, eyeL, eyeR} in cut px or null, src: canvas of the photo, srcFace: same in photo px, w, h }
export async function cutPhoto(file, opts = {}) {
  const maxSide = opts.maxSide || 1600, work = opts.work || 900, T0 = performance.now(), tt = {}, tm = k => tt[k] = Math.round(performance.now() - T0);
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  tm("decode");
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height)), PW = Math.round(bmp.width * k), PH = Math.round(bmp.height * k);
  const src = canvas(PW, PH); src.getContext("2d").drawImage(bmp, 0, 0, PW, PH); bmp.close && bmp.close();

  // 1) person probability (1 - background) at the model's size
  tm("draw");
  const ks = Math.min(1, 384 / Math.max(PW, PH)), small = canvas(Math.round(PW * ks), Math.round(PH * ks));   // the model looks at 256 px: a small copy is enough
  { const sg = small.getContext("2d"); sg.imageSmoothingQuality = "high"; sg.drawImage(src, 0, 0, small.width, small.height); }
  tm("small");
  const res = SEG.segment(small), masks = res.confidenceMasks, bg = masks[0], mw = bg.width, mh = bg.height, bgA = bg.getAsFloat32Array();
  const one = masks.length === 1;   // selfie_segmenter: one mask = person; multiclass: masks[0] = background
  const prob = new Float32Array(mw * mh); for (let i = 0; i < prob.length; i++) prob[i] = one ? bgA[i] : 1 - bgA[i];
  masks.forEach(m => m.close()); res.close && res.close(); tm("seg"); await idle();

  // 2) up to the working size, edge-snapped with the guided filter on the photo's luminance
  const kw = Math.min(1, work / Math.max(PW, PH)), ww = Math.round(PW * kw), wh = Math.round(PH * kw);
  const pc = canvas(mw, mh), pg = pc.getContext("2d"), pd = pg.createImageData(mw, mh);
  for (let i = 0; i < prob.length; i++) { const v = Math.round(prob[i] * 255); pd.data[i * 4] = pd.data[i * 4 + 1] = pd.data[i * 4 + 2] = v; pd.data[i * 4 + 3] = 255; }
  pg.putImageData(pd, 0, 0);
  const up = canvas(ww, wh), ug = up.getContext("2d", { willReadFrequently: true }); ug.imageSmoothingQuality = "high"; ug.drawImage(pc, 0, 0, ww, wh);
  const upd = ug.getImageData(0, 0, ww, wh).data, p = new Float32Array(ww * wh); for (let i = 0; i < p.length; i++) p[i] = upd[i * 4] / 255;
  ug.drawImage(src, 0, 0, ww, wh); const im = ug.getImageData(0, 0, ww, wh).data, L = new Float32Array(ww * wh);
  for (let i = 0; i < L.length; i++) L[i] = (im[i * 4] * .299 + im[i * 4 + 1] * .587 + im[i * 4 + 2] * .114) / 255;
  const r = Math.max(4, Math.round(Math.max(ww, wh) / 110));
  tm("prep"); let q = guided(L, p, ww, wh, r, 2e-3); tm("guided"); await idle();
  let a = new Float32Array(ww * wh);
  if (MAT && !opts.light) { try { const o = await matte(src, ww, wh); tm("matte"); a = fuse(o, p, q, ww, wh, !LITE); tm("fuse"); } catch (e) { console.warn("matte failed on this photo", e); MAT = null; } }
  if (!MAT || opts.light) for (let i = 0; i < a.length; i++) { const t = Math.min(1, Math.max(0, (q[i] - .32) / .36)); a[i] = t * t * (3 - 2 * t); }
  await idle(); if (!cleanMask(a, ww, wh)) throw new Error("No person found in this photo"); tm("clean");
  await idle();

  // 3) alpha at the photo's size, tight box
  const ac = canvas(ww, wh), ag = ac.getContext("2d"), ad = ag.createImageData(ww, wh);
  let x0 = ww, y0 = wh, x1 = -1, y1 = -1;
  for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) { const i = y * ww + x, v = a[i]; ad.data[i * 4 + 3] = Math.round(v * 255);
    if (v > .04) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  ag.putImageData(ad, 0, 0);
  const cutBottom = y1 >= wh - 3, sx = PW / ww;
  const bx = Math.max(0, Math.floor(x0 * sx) - 2), by = Math.max(0, Math.floor(y0 * sx) - 2), bw = Math.min(PW, Math.ceil((x1 + 1) * sx) + 2) - bx, bh = Math.min(PH, Math.ceil((y1 + 1) * sx) + 2) - by;
  const full = canvas(PW, PH), fg = full.getContext("2d");
  fg.drawImage(src, 0, 0); fg.globalCompositeOperation = "destination-in"; fg.imageSmoothingQuality = "high"; fg.drawImage(ac, 0, 0, PW, PH);
  const cutC = canvas(bw, bh); cutC.getContext("2d").drawImage(full, bx, by, bw, bh, 0, 0, bw, bh);

  tm("alpha");
  // 4) face + eyes (photo px)
  // the face detector is made for faces near the camera: in a full-length photo, look again in an enlarged crop of the top of the figure
  const findFace = (img, ox, oy, k) => { const det = FD.detect(img).detections || [];
    det.sort((A, B) => B.boundingBox.width * B.boundingBox.height - A.boundingBox.width * A.boundingBox.height);
    const d = det[0]; if (!d) return null; const kp = d.keypoints || [], bb = d.boundingBox, iw = img.width, ih = img.height;
    const E = kp.length >= 2 ? [[ox + kp[0].x * iw / k, oy + kp[0].y * ih / k], [ox + kp[1].x * iw / k, oy + kp[1].y * ih / k]] : null;
    return { box: [ox + bb.originX / k, oy + bb.originY / k, bb.width / k, bb.height / k], eyes: E, score: d.categories && d.categories[0] ? d.categories[0].score : 0 }; };
  let srcFace = null;
  try { srcFace = findFace(src, 0, 0, 1);
    if (!srcFace) { const side = Math.min(bw, bh) * .9, cx0 = Math.max(0, bx + bw / 2 - side / 2), cy0 = Math.max(0, by - side * .05), kk = 640 / side;
      const crop = canvas(640, 640); crop.getContext("2d").drawImage(src, cx0, cy0, side, side, 0, 0, 640, 640); srcFace = findFace(crop, cx0, cy0, kk); } } catch (e) { console.warn("face", e); }
  const face = srcFace && { box: [srcFace.box[0] - bx, srcFace.box[1] - by, srcFace.box[2], srcFace.box[3]], eyes: srcFace.eyes && srcFace.eyes.map(([x, y]) => [x - bx, y - by]) };

  tm("face"); const blob = await new Promise(res => cutC.toBlob(res, "image/png"));
  const cut = new Image(); cut.src = URL.createObjectURL(blob); await cut.decode();
  tm("png");
  return { t: tt, cut, cutCanvas: cutC, cutBottom, face, src, srcFace, box: [bx, by, bw, bh], w: PW, h: PH };
}
