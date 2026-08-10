/* ──────────────────────────────────────────────────────────────
   Queue — playlist overlay panel
   ────────────────────────────────────────────────────────────── */

import { playlist } from "./data.js";

const queuePanel = document.getElementById("queuePanel");
const queueList  = document.getElementById("queueList");
const btnQueue   = document.getElementById("btnQueue");

let currentPos = 0;

/** Build the visible track list from the current play order */
function renderQueue(order) {
  queueList.innerHTML = "";
  order.forEach((trackIdx, i) => {
    const t = playlist[trackIdx];
    const li = document.createElement("li");
    if (i === currentPos) li.classList.add("is-current");

    const btn = document.createElement("button");
    btn.type = "button";

    const titleSpan = document.createElement("span");
    titleSpan.className = "q-title";
    titleSpan.textContent = t.title;

    const artistSpan = document.createElement("span");
    artistSpan.className = "q-artist";
    artistSpan.textContent = t.artist || "";

    btn.append(titleSpan, artistSpan);
    btn.addEventListener("click", () => {
      window.__truckWala?.goToTrack(i);
    });

    li.append(btn);
    queueList.append(li);
  });
}

/** Highlight the currently-playing row */
function highlightTrack(pos) {
  currentPos = pos;
  [...queueList.children].forEach((li, i) =>
    li.classList.toggle("is-current", i === pos)
  );
  // Scroll active row into view if queue is open
  if (queuePanel.classList.contains("is-open")) {
    queueList.children[pos]?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }
}

/** Toggle the queue panel open/closed */
function toggleQueue() {
  const opening = !queuePanel.classList.contains("is-open");
  queuePanel.classList.toggle("is-open", opening);
  btnQueue.classList.toggle("is-active", opening);
  btnQueue.setAttribute("aria-expanded", String(opening));

  if (opening) {
    queueList.children[currentPos]?.scrollIntoView({
      block: "center",
      behavior: "smooth",
    });
  }
}

export function initQueue() {
  // Build initial list from the player's order
  const order = window.__truckWala?.getOrder() || 
    Array.from({ length: playlist.length }, (_, i) => i);
  renderQueue(order);

  // Toggle button
  btnQueue.addEventListener("click", toggleQueue);

  // Listen for track changes from the player
  document.addEventListener("trackchange", (e) => {
    highlightTrack(e.detail.pos);
  });

  // Listen for order changes (shuffle toggle)
  document.addEventListener("orderchange", (e) => {
    currentPos = e.detail.pos;
    renderQueue(e.detail.order);
  });

  // Close queue when clicking outside
  document.addEventListener("click", (e) => {
    if (
      queuePanel.classList.contains("is-open") &&
      !queuePanel.contains(e.target) &&
      !btnQueue.contains(e.target)
    ) {
      toggleQueue();
    }
  });
}
