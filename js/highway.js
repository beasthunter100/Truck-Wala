/* ──────────────────────────────────────────────────────────────
   Highway — simulated "X on the highway" counter
   Purely decorative. No real backend behind this.
   ────────────────────────────────────────────────────────────── */

const countEl = document.getElementById("highwayCount");

const BAND_MIN = 400;
const BAND_MAX = 520;
const DRIFT_MIN = -8;
const DRIFT_MAX = 12;
const INTERVAL_MIN = 15000; // 15s
const INTERVAL_MAX = 30000; // 30s

let currentCount = 0;

function randomInRange(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(val, lo, hi) {
  return Math.max(lo, Math.min(hi, val));
}

function nudge() {
  const drift = randomInRange(DRIFT_MIN, DRIFT_MAX);
  currentCount = clamp(currentCount + drift, BAND_MIN, BAND_MAX);
  countEl.textContent = String(currentCount);

  // Schedule the next nudge at a random interval
  const delay = randomInRange(INTERVAL_MIN, INTERVAL_MAX);
  setTimeout(nudge, delay);
}

export function initHighway() {
  currentCount = randomInRange(BAND_MIN, BAND_MAX);
  countEl.textContent = String(currentCount);

  // First nudge after a random delay
  const firstDelay = randomInRange(INTERVAL_MIN, INTERVAL_MAX);
  setTimeout(nudge, firstDelay);
}
