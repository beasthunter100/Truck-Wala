/* ──────────────────────────────────────────────────────────────
   Horn — plays a horn honk sound effect on click
   Uses Web Audio API for instant retrigger and volume ducking.
   ────────────────────────────────────────────────────────────── */

const hornBtn  = document.getElementById("hornBtn");
const headline = document.getElementById("headline");

const HORN_PATH = "/assets/audio/horn.wav";

let audioCtx    = null;
let hornBytes   = null;   // raw ArrayBuffer
let hornBuffer  = null;   // decoded AudioBuffer, ready to play
let hornSource  = null;   // currently-sounding source node

/* ── Audio context management ────────────────────────────────── */

function getContext() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

// iOS coexistence — let both horn and YouTube play simultaneously
try {
  if (navigator.audioSession) navigator.audioSession.type = "playback";
} catch { /* unsupported */ }

// Re-activate context when returning from background on iOS
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && audioCtx?.state === "suspended") audioCtx.resume();
});

/* ── Pre-fetch the horn file ─────────────────────────────────── */
fetch(HORN_PATH)
  .then((r) => (r.ok ? r.arrayBuffer() : null))
  .then((b) => { hornBytes = b; })
  .catch(() => {});

async function ensureHornDecoded(ctx) {
  if (hornBuffer) return hornBuffer;
  if (!hornBytes) {
    try {
      hornBytes = await (await fetch(HORN_PATH)).arrayBuffer();
    } catch {
      return null;
    }
  }
  try {
    // decodeAudioData detaches the buffer, so hand it a copy
    hornBuffer = await ctx.decodeAudioData(hornBytes.slice(0));
  } catch {
    return null;
  }
  return hornBuffer;
}

/* ── Prime audio on first user interaction ────────────────────── */
function primeOnce() {
  const ctx = getContext();
  if (ctx) ensureHornDecoded(ctx);
}

["pointerdown", "keydown"].forEach((evt) =>
  document.addEventListener(evt, primeOnce, { once: true, capture: true })
);

/* ── Honk! ───────────────────────────────────────────────────── */
async function honk() {
  const ctx = getContext();
  if (!ctx) return;

  const buffer = await ensureHornDecoded(ctx);
  if (!buffer) return;

  // Retrigger — stop any in-progress horn so mashing feels like pumping
  try { hornSource?.stop(); } catch { /* already finished */ }

  const source = ctx.createBufferSource();
  const gain   = ctx.createGain();
  source.buffer = buffer;
  gain.gain.value = 0.85;
  source.connect(gain).connect(ctx.destination);
  source.onended = () => { if (hornSource === source) hornSource = null; };
  source.start();
  hornSource = source;

  // Visual feedback — button flash + headline shake
  [
    [hornBtn,  "is-honking", 450],
    [headline, "is-shaking", 720],
  ].forEach(([el, cls, ms]) => {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth; // force reflow to restart CSS animation
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  });
}

/* ── Init ────────────────────────────────────────────────────── */
export function initHorn() {
  hornBtn.addEventListener("click", honk);

  // Keyboard shortcut 'h' dispatched from player.js
  document.addEventListener("horn-shortcut", honk);
}
