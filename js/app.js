// Desi Girl reel template: the page. Photos -> cut-outs (on the device) -> the reel engine with the fan in it -> MP4 to share.
import { loadModels, cutPhoto, onLoadStep } from "./cutout.js";
import { renderMP4 } from "./render.js";

const $ = id => document.getElementById(id);
const MAX = 8;
const items = window._items = [];            // { file, el, state: "busy" | "ok" | "bad", res }
let models = null, queue = Promise.resolve(), cancelled = false, outUrl = null;

// ------------------------------------------------------------ the original reel: tap for sound
const orig = $("orig");
$("origSound").onclick = () => { orig.muted = false; orig.currentTime = 0; orig.play(); $("origSound").classList.add("off"); };
orig.onclick = () => { orig.muted = !orig.muted; if (!orig.muted) $("origSound").classList.add("off"); };

// ------------------------------------------------------------ photos
const status = t => { $("status").textContent = t || ""; };
$("file").addEventListener("change", e => {
  const files = [...e.target.files].filter(f => f.type.startsWith("image/") || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name));
  e.target.value = "";
  const room = MAX - items.length;
  if (files.length > room) status(`Up to ${MAX} photos — using the first ${Math.max(0, room)}.`);
  files.slice(0, Math.max(0, room)).forEach(addPhoto);
});

function addPhoto(file) {
  const el = document.createElement("div"); el.className = "tile";
  el.innerHTML = `<div class="busy">cutting you out…</div><button class="x" type="button" aria-label="Remove photo">×</button>`;
  $("grid").appendChild(el);
  const it = { file, el, state: "busy", res: null }; items.push(it);
  el.querySelector(".x").onclick = () => removePhoto(it);
  refresh();
  queue = queue.then(async () => {
    if (!items.includes(it)) return;
    try {
      if (!models) models = loadModels();
      onLoadStep(t => status(t)); await models; onLoadStep(null); status("");
      it.res = await cutPhoto(file);
      if (!items.includes(it)) return;
      it.state = "ok";
      const img = document.createElement("img"); img.alt = "You, cut out"; img.src = it.res.cut.src;
      el.querySelector(".busy").remove(); el.prepend(img);
    } catch (err) {
      console.warn(err); it.state = "bad"; el.classList.add("bad");
      el.querySelector(".busy").textContent = /No person/.test(err.message) ? "No person found. Try another photo." : "Could not read this photo.";
    }
    refresh();
  });
}
function removePhoto(it) { const i = items.indexOf(it); if (i >= 0) items.splice(i, 1); it.el.remove(); refresh(); }

const eyeSize = r => (r.srcFace && r.srcFace.eyes ? Math.hypot(r.srcFace.eyes[1][0] - r.srcFace.eyes[0][0], r.srcFace.eyes[1][1] - r.srcFace.eyes[0][1]) : 0);
function refresh() {
  const ok = items.filter(i => i.state === "ok"), busy = items.some(i => i.state === "busy");
  items.forEach(i => { const b = i.el.querySelector(".badge"); if (b) b.remove(); });
  if (ok.length) { const best = ok.slice().sort((a, b) => eyeSize(b.res) - eyeSize(a.res))[0];
    const b = document.createElement("span"); b.className = "badge"; b.textContent = eyeSize(best.res) ? "EYE SHOTS" : "NO FACE FOUND"; best.el.appendChild(b); }
  $("make").disabled = !ok.length || busy;
  $("makeNote").textContent = busy ? "Cutting out your photos…" : !ok.length ? "Add at least one photo first."
    : ok.length < 3 ? `${ok.length} photo${ok.length > 1 ? "s" : ""} ready. 3 or more look best, but you can go ahead.` : `${ok.length} photos ready.`;
}

// ------------------------------------------------------------ make the reel
const peek = $("peek").getContext("2d"), CVS = $("c");
// phones draw the reel at 720 x 1280 (about half the work of 1080 x 1920); ?hd=1 forces full size, ?scale=x any size
const Q = new URLSearchParams(location.search), PHONE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.userAgentData && navigator.userAgentData.mobile);
const SCALE = Q.get("scale") ? +Q.get("scale") : Q.get("hd") ? 1 : PHONE ? 2 / 3 : 1;
// start fetching the cut-out tool (about 55 MB on phones with WebGPU, 20 MB without) soon after the page opens, so it is ready when the photos come
setTimeout(() => { if (!models) models = loadModels(); }, 1200);
$("make").onclick = make;
$("cancel").onclick = () => { cancelled = true; };
$("again").onclick = () => { $("done").classList.add("hidden"); $("step1").classList.remove("hidden"); $("step2").classList.remove("hidden"); $("step1").scrollIntoView({ behavior: "smooth" }); };

async function make() {
  const ok = items.filter(i => i.state === "ok").map(i => i.res); if (!ok.length) return;
  cancelled = false; orig.pause();
  ["step1", "step2", "done"].forEach(id => $(id).classList.add("hidden")); $("working").classList.remove("hidden");
  $("workTitle").textContent = "MAKING YOUR REEL…"; $("workNote").textContent = "Keep this page open. About a minute on most phones."; $("barFill").style.width = "0%";
  $("working").scrollIntoView({ behavior: "smooth", block: "start" });
  try {
    await window.TPL.ready; await window.TPL.setPhotos(ok);
    window.TPL.setScale(SCALE);
    const t0 = performance.now();
    const out = await renderMP4({ canvas: CVS, t0: window.TPL.T0, t1: window.TPL.T1, fps: window.TPL.FPS, aacUrl: "reel/audio/reel.aac",
      renderAt: s => window.render(s), prepareAt: s => window.prepare(s), isCancelled: () => cancelled,
      onProgress: (f) => { $("barFill").style.width = (f * 100).toFixed(1) + "%"; peek.drawImage(CVS, 0, 0, 270, 480);
        const el = (performance.now() - t0) / 1000; if (f > .06) $("workNote").textContent = `${Math.round(f * 100)}% · about ${Math.max(1, Math.round(el / f - el))} s left. Keep this page open.`; } });
    console.log("render", out.how, ((performance.now() - t0) / 1000).toFixed(1) + " s", (out.blob.size / 1e6).toFixed(1) + " MB");
    showResult(out);
  } catch (err) {
    console.error(err);
    if (err.message === "cancelled") { $("working").classList.add("hidden"); $("step1").classList.remove("hidden"); $("step2").classList.remove("hidden"); return; }
    $("workTitle").textContent = "SOMETHING WENT WRONG"; $("workNote").textContent = err.message + " — try again, or open this page in Chrome.";
  }
}

function showResult(out) {
  if (outUrl) URL.revokeObjectURL(outUrl);
  outUrl = URL.createObjectURL(out.blob);
  const name = "DesiGirl_MyReel." + out.ext, file = new File([out.blob], name, { type: out.blob.type });
  $("out").src = outUrl; $("download").href = outUrl; $("download").download = name;
  const canShare = navigator.canShare && navigator.canShare({ files: [file] });
  $("share").classList.toggle("hidden", !canShare);
  $("share").onclick = async () => { try { await navigator.share({ files: [file], title: "Desi Girl — my reel", text: "Desi Girl · Darsh x Shoonya" }); } catch (e) { /* closed */ } };
  $("working").classList.add("hidden"); $("done").classList.remove("hidden");
  $("done").scrollIntoView({ behavior: "smooth", block: "start" });
}
refresh();
