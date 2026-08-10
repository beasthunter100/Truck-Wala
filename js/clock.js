/* ──────────────────────────────────────────────────────────────
   Clock — live time display, top-left corner
   ────────────────────────────────────────────────────────────── */

const clockEl = document.getElementById("clock");

function tick() {
  clockEl.textContent = new Date()
    .toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .toLowerCase();
}

export function initClock() {
  tick();
  setInterval(tick, 1000);
}
