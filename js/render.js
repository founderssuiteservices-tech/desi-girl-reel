// Render the reel frame by frame from the engine's canvas and write an MP4 on the device (WebCodecs H.264 + the song's AAC, muxed with mp4-muxer).
// Fallback where WebCodecs is missing: record the canvas in real time with MediaRecorder.
import { Muxer, ArrayBufferTarget } from "../vendor/mp4-muxer.mjs";

const RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
// ADTS AAC -> raw frames + the AudioSpecificConfig the MP4 needs
function parseADTS(buf) {
  const u = new Uint8Array(buf), frames = []; let i = 0, profile = 1, sfi = 3, chan = 2;
  while (i + 7 <= u.length) {
    if (u[i] !== 0xFF || (u[i + 1] & 0xF6) !== 0xF0) { i++; continue; }
    const prot = u[i + 1] & 1; profile = (u[i + 2] >> 6) & 3; sfi = (u[i + 2] >> 2) & 15; chan = ((u[i + 2] & 1) << 2) | ((u[i + 3] >> 6) & 3);
    const len = ((u[i + 3] & 3) << 11) | (u[i + 4] << 3) | (u[i + 5] >> 5), hl = prot ? 7 : 9;
    if (len < hl || i + len > u.length) break;
    frames.push(u.slice(i + hl, i + len)); i += len;
  }
  const asc = new Uint8Array([((profile + 1) << 3) | (sfi >> 1), ((sfi & 1) << 7) | (chan << 3)]);
  return { frames, sampleRate: RATES[sfi], channels: chan, asc };
}

async function pickCodec(w, h, fps) {
  if (typeof VideoEncoder === "undefined") return null;
  for (const codec of w * h > 921600 ? ["avc1.640028", "avc1.4d0028", "avc1.42e028", "avc1.640032"] : ["avc1.64001f", "avc1.4d001f", "avc1.42e01f", "avc1.640028"]) for (const hw of ["prefer-hardware", "no-preference"]) {
    const cfg = { codec, width: w, height: h, bitrate: w * h >= 1920 * 1000 ? 9_000_000 : 6_000_000, framerate: fps, avc: { format: "avc" }, hardwareAcceleration: hw };
    try { const r = await VideoEncoder.isConfigSupported(cfg); if (r.supported) return r.config || cfg; } catch (e) {}
  }
  return null;
}

export async function canEncode(w = 1080, h = 1920) { return !!(await pickCodec(w, h, 30)); }

// opts: { canvas, renderAt(s), prepareAt(s), t0, t1, fps, aacUrl, onProgress(frac, i, n), isCancelled() }
export async function renderMP4(opts) {
  const { canvas, renderAt, prepareAt, t0, t1, fps = 30, aacUrl, onProgress = () => {}, isCancelled = () => false } = opts;
  const W = canvas.width, H = canvas.height, N = Math.round((t1 - t0) * fps);
  const cfg = await pickCodec(W, H, fps);
  if (!cfg) return renderRealtime(opts);
  const aac = parseADTS(await (await fetch(aacUrl)).arrayBuffer());
  const target = new ArrayBufferTarget();
  const muxer = new Muxer({ target, fastStart: "in-memory", firstTimestampBehavior: "offset",
    video: { codec: "avc", width: W, height: H, frameRate: fps }, audio: { codec: "aac", numberOfChannels: aac.channels, sampleRate: aac.sampleRate } });
  let err = null;
  const enc = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: e => { err = e; } });
  enc.configure(cfg);
  for (let i = 0; i < N; i++) {
    if (err) throw err; if (isCancelled()) { enc.close(); throw new Error("cancelled"); }
    const s = t0 + i / fps;
    if (prepareAt) await prepareAt(s);
    renderAt(s);
    const vf = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
    enc.encode(vf, { keyFrame: i % (fps * 2) === 0 }); vf.close();
    while (enc.encodeQueueSize > 3) await new Promise(r => setTimeout(r, 1));
    if (i % 3 === 0) { onProgress(i / N, i, N); await new Promise(r => setTimeout(r, 0)); }
  }
  await enc.flush(); enc.close(); if (err) throw err;
  // the song: whole AAC frames up to the end of the video
  const dur = 1024 / aac.sampleRate, nA = Math.min(aac.frames.length, Math.ceil(N / fps / dur));
  for (let i = 0; i < nA; i++) muxer.addAudioChunkRaw(aac.frames[i], "key", Math.round(i * dur * 1e6), Math.round(dur * 1e6),
    i === 0 ? { decoderConfig: { codec: "mp4a.40.2", sampleRate: aac.sampleRate, numberOfChannels: aac.channels, description: aac.asc } } : undefined);
  muxer.finalize(); onProgress(1, N, N);
  return { blob: new Blob([target.buffer], { type: "video/mp4" }), ext: "mp4", how: "webcodecs " + cfg.codec };
}

// real-time fallback: draw at 30 fps while the song plays into a MediaRecorder (MP4 where the browser can, else WebM)
async function renderRealtime({ canvas, renderAt, prepareAt, t0, t1, fps = 30, aacUrl, onProgress = () => {}, isCancelled = () => false }) {
  if (typeof MediaRecorder === "undefined" || !canvas.captureStream) throw new Error("This browser cannot make videos. Please open the page in Chrome or Safari.");
  const ac = new (window.AudioContext || window.webkitAudioContext)(), buf = await ac.decodeAudioData(await (await fetch(aacUrl)).arrayBuffer());
  const dest = ac.createMediaStreamDestination(), src = ac.createBufferSource(); src.buffer = buf; src.connect(dest);
  const stream = new MediaStream([...canvas.captureStream(fps).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const types = ["video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"], type = types.find(t => MediaRecorder.isTypeSupported(t)) || "";
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8_000_000 }), parts = [];
  rec.ondataavailable = e => e.data.size && parts.push(e.data);
  const done = new Promise(r => rec.onstop = r);
  renderAt(t0); rec.start(250); const start = ac.currentTime + .05; src.start(start);
  await new Promise(resolve => { const tick = async () => {
    const s = t0 + Math.max(0, ac.currentTime - start);
    if (s >= t1 || isCancelled()) { resolve(); return; }
    if (prepareAt) await prepareAt(s); renderAt(s); onProgress((s - t0) / (t1 - t0)); requestAnimationFrame(tick); }; tick(); });
  rec.stop(); src.stop(); await done; ac.close();
  if (isCancelled()) throw new Error("cancelled");
  const mp4 = type.startsWith("video/mp4");
  return { blob: new Blob(parts, { type: mp4 ? "video/mp4" : "video/webm" }), ext: mp4 ? "mp4" : "webm", how: "realtime " + type };
}
