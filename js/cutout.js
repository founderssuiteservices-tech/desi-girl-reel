// Cut a person out of a photo, in the browser (MediaPipe selfie multiclass + an edge-aware guided filter), and find the face and eyes.
// Nothing leaves the device. Returns { cut, cutBottom, face, src } - see cutPhoto().
import { FilesetResolver, ImageSegmenter, FaceDetector } from "../vendor/mediapipe/vision_bundle.mjs";

let SEG = null, FD = null;
const BASE = new URL("..", import.meta.url).href;      // the site root

export async function loadModels(onStep = () => {}) {
  if (SEG && FD) return;
  onStep("Loading the cut-out tool…");
  const files = await FilesetResolver.forVisionTasks(BASE + "vendor/mediapipe");
  const mk = async (delegate) => {
    const seg = await ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: BASE + "models/selfie_multiclass.tflite", delegate },
      runningMode: "IMAGE", outputConfidenceMasks: true, outputCategoryMask: false });
    const fd = await FaceDetector.createFromOptions(files, { baseOptions: { modelAssetPath: BASE + "models/face_detector.tflite", delegate },
      runningMode: "IMAGE", minDetectionConfidence: 0.45 });
    return [seg, fd];
  };
  try { [SEG, FD] = await mk("GPU"); } catch (e) { console.warn("GPU delegate failed, using CPU", e); [SEG, FD] = await mk("CPU"); }
}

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
  const maxSide = opts.maxSide || 1600, work = opts.work || 900;
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height)), PW = Math.round(bmp.width * k), PH = Math.round(bmp.height * k);
  const src = canvas(PW, PH); src.getContext("2d").drawImage(bmp, 0, 0, PW, PH); bmp.close && bmp.close();

  // 1) person probability (1 - background) at the model's size
  const res = SEG.segment(src), masks = res.confidenceMasks, bg = masks[0], mw = bg.width, mh = bg.height, bgA = bg.getAsFloat32Array();
  const prob = new Float32Array(mw * mh); for (let i = 0; i < prob.length; i++) prob[i] = 1 - bgA[i];
  masks.forEach(m => m.close()); res.close && res.close();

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
  let q = guided(L, p, ww, wh, r, 2e-3);
  const a = new Float32Array(ww * wh);
  for (let i = 0; i < a.length; i++) { const t = Math.min(1, Math.max(0, (q[i] - .32) / .36)); a[i] = t * t * (3 - 2 * t); }
  if (!cleanMask(a, ww, wh)) throw new Error("No person found in this photo");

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

  const blob = await new Promise(res => cutC.toBlob(res, "image/png"));
  const cut = new Image(); cut.src = URL.createObjectURL(blob); await cut.decode();
  return { cut, cutCanvas: cutC, cutBottom, face, src, srcFace, box: [bx, by, bw, bh], w: PW, h: PH };
}
