/* ──────────────────────────────────────────────────────────────
   Quotes — rotating truck-art sayings with a refresh button
   ────────────────────────────────────────────────────────────── */

import { quotes } from "./data.js";

const textEl = document.getElementById("bumperText");
const refreshBtn = document.getElementById("bumperRefresh");

let lastIndex = -1;
let autoTimer = null;

const AUTO_INTERVAL = 12000; // 12 seconds

/** Fisher–Yates shuffle of indices */
function shuffledIndices(len) {
  const arr = Array.from({ length: len }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let order = [];
let pos = 0;

function rebuildOrder() {
  order = shuffledIndices(quotes.length);
  // Avoid repeating the last-shown quote at the seam
  if (order.length > 1 && order[0] === lastIndex) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  pos = 0;
}

function showNext() {
  if (pos >= order.length) rebuildOrder();

  const idx = order[pos];
  pos++;
  lastIndex = idx;

  // Fade out, swap, fade back in
  textEl.classList.add("is-fading");
  setTimeout(() => {
    textEl.textContent = quotes[idx];
    textEl.classList.remove("is-fading");
  }, 250);

  // Reset auto-rotation timer
  clearInterval(autoTimer);
  autoTimer = setInterval(showNext, AUTO_INTERVAL);
}

export function initQuotes() {
  rebuildOrder();
  // Show the first quote immediately (no fade)
  const firstIdx = order[pos];
  pos++;
  lastIndex = firstIdx;
  textEl.textContent = quotes[firstIdx];

  // Start auto-rotation
  autoTimer = setInterval(showNext, AUTO_INTERVAL);

  // Manual refresh
  refreshBtn.addEventListener("click", showNext);
}
