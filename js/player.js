/* ──────────────────────────────────────────────────────────────
   Player — YouTube IFrame API wrapper + custom UI
   Loads a hidden YT.Player and drives the visible player bar.
   ────────────────────────────────────────────────────────────── */

import { playlist } from "./data.js";

/* ── DOM refs ────────────────────────────────────────────────── */
const playerBar  = document.getElementById("playerBar");
const coverArt   = document.getElementById("coverArt");
const titleEl    = document.getElementById("trackTitle");
const artistEl   = document.getElementById("trackArtist");
const seekbar    = document.getElementById("seekbar");
const seekFill   = document.getElementById("seekFill");
const seekThumb  = document.getElementById("seekThumb");
const timeCur    = document.getElementById("timeCurrent");
const timeDur    = document.getElementById("timeDuration");
const btnPlay    = document.getElementById("btnPlay");
const btnPrev    = document.getElementById("btnPrev");
const btnNext    = document.getElementById("btnNext");
const btnShuffle = document.getElementById("btnShuffle");
const headline   = document.getElementById("headline");
const bgLayers   = [...document.querySelectorAll(".scene-bg__layer")];

/* ── State ───────────────────────────────────────────────────── */
const state = {
  order: [],        // indices into playlist, in current play order
  pos: 0,           // position within order
  shuffled: true,
  ytReady: false,
  isPlaying: false,
  hasStarted: false, // user has hit play at least once
  isScrubbing: false,
};

let yt = null;     // YT.Player instance
let bgIndex = 0;   // which background layer is active

/* ── Helpers ─────────────────────────────────────────────────── */
function fmt(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const m = Math.floor(seconds / 60);
  const s = String(Math.floor(seconds % 60)).padStart(2, "0");
  return `${m}:${s}`;
}

/** Fisher–Yates in-place shuffle */
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildOrder() {
  const seq = Array.from({ length: playlist.length }, (_, i) => i);
  return state.shuffled ? shuffleArray(seq) : seq;
}

function currentTrack() {
  return playlist[state.order[state.pos]];
}

/* ── Background rotation ─────────────────────────────────────── */
function rotateBackground() {
  if (bgLayers.length < 2) return;
  bgIndex = (bgIndex + 1) % bgLayers.length;
  bgLayers.forEach((layer, i) =>
    layer.classList.toggle("is-visible", i === bgIndex)
  );
}

/* ── Render ───────────────────────────────────────────────────── */
let switchTimer = null;

function renderTrack() {
  const t = currentTrack();
  if (!t) return;

  // Crossfade title/artist (skip on first render to avoid flicker)
  if (titleEl.dataset.rendered) {
    playerBar.classList.add("is-switching");
    clearTimeout(switchTimer);
    switchTimer = setTimeout(
      () => playerBar.classList.remove("is-switching"),
      40
    );
  }
  titleEl.dataset.rendered = "1";

  titleEl.textContent = t.title;
  artistEl.textContent = t.artist || "";

  // YouTube thumbnail as cover art fallback
  const thumb = `https://i.ytimg.com/vi/${t.id}/hqdefault.jpg`;
  coverArt.src = thumb;
  coverArt.alt = `${t.title} artwork`;
  coverArt.classList.add("is-yt-thumb");

  // Update tab title only after user has started playback
  if (state.hasStarted) {
    document.title = `${t.title} — Truck Wala`;
  }

  // Notify queue module to highlight current track
  document.dispatchEvent(
    new CustomEvent("trackchange", { detail: { pos: state.pos } })
  );
}

function renderPlayState(playing) {
  state.isPlaying = playing;
  playerBar.classList.toggle("is-playing", playing);
  btnPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
}

/* ── Playback ────────────────────────────────────────────────── */
function goToTrack(newPos) {
  const n = state.order.length;
  state.pos = ((newPos % n) + n) % n;
  renderTrack();
  rotateBackground();
  if (!yt) return;
  state.hasStarted = true;
  yt.loadVideoById(currentTrack().id);
}

function togglePlay() {
  if (!yt || !state.ytReady) return;
  if (state.isPlaying) {
    yt.pauseVideo();
  } else {
    state.hasStarted = true;
    yt.playVideo();
  }
}

/* ── Progress loop ───────────────────────────────────────────
   YouTube only reports currentTime a few times per second.
   We poll slowly, then extrapolate from the wall clock every
   animation frame so the bar moves continuously.             */

const poll = { at: 0, time: 0, duration: 0 };
let lastSec = -1;
let lastDur = -1;

function sampleYT() {
  if (!yt || typeof yt.getCurrentTime !== "function") return;
  poll.time = yt.getCurrentTime() || 0;
  poll.duration = yt.getDuration() || 0;
  poll.at = performance.now();
}

function paintFrame() {
  requestAnimationFrame(paintFrame);
  if (!yt || state.isScrubbing || !poll.duration) return;

  const drift = state.isPlaying
    ? (performance.now() - poll.at) / 1000
    : 0;
  const cur = Math.min(poll.duration, poll.time + drift);
  const frac = Math.min(1, Math.max(0, cur / poll.duration));

  seekFill.style.transform = `scaleX(${frac})`;
  seekThumb.style.transform = `translate(-50%, -50%) translateX(${
    frac * seekbar.clientWidth
  }px)`;

  const sec = Math.floor(cur);
  if (sec !== lastSec) {
    lastSec = sec;
    timeCur.textContent = fmt(cur);
    seekbar.setAttribute("aria-valuenow", String(Math.round(frac * 100)));
  }
  if (poll.duration !== lastDur) {
    lastDur = poll.duration;
    timeDur.textContent = fmt(poll.duration);
  }
}

/* ── Seeking ─────────────────────────────────────────────────── */
function fractionFromEvent(e) {
  const r = seekbar.getBoundingClientRect();
  return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
}

function previewSeek(frac) {
  seekFill.style.transform = `scaleX(${frac})`;
  seekThumb.style.transform = `translate(-50%, -50%) translateX(${
    frac * seekbar.clientWidth
  }px)`;
  if (yt && typeof yt.getDuration === "function") {
    timeCur.textContent = fmt((yt.getDuration() || 0) * frac);
  }
}

seekbar.addEventListener("pointerdown", (e) => {
  if (!yt) return;
  state.isScrubbing = true;
  seekbar.setPointerCapture(e.pointerId);
  previewSeek(fractionFromEvent(e));
});

seekbar.addEventListener("pointermove", (e) => {
  if (state.isScrubbing) previewSeek(fractionFromEvent(e));
});

seekbar.addEventListener("pointerup", (e) => {
  if (!state.isScrubbing) return;
  state.isScrubbing = false;
  seekbar.releasePointerCapture(e.pointerId);
  const dur = yt?.getDuration?.() || 0;
  if (dur) yt.seekTo(dur * fractionFromEvent(e), true);
  sampleYT();
});

seekbar.addEventListener("keydown", (e) => {
  const step = e.key === "ArrowRight" ? 5 : e.key === "ArrowLeft" ? -5 : 0;
  if (!step || !yt) return;
  e.preventDefault();
  yt.seekTo(Math.max(0, (yt.getCurrentTime() || 0) + step), true);
});

/* ── Control buttons ─────────────────────────────────────────── */
btnPlay.addEventListener("click", togglePlay);

btnPrev.addEventListener("click", () => {
  // Standard behaviour: restart track if >3s in, else previous
  if (yt && (yt.getCurrentTime() || 0) > 3) {
    yt.seekTo(0, true);
  } else {
    goToTrack(state.pos - 1);
  }
});

btnNext.addEventListener("click", () => goToTrack(state.pos + 1));

btnShuffle.addEventListener("click", () => {
  const keepTrack = currentTrack();
  state.shuffled = !state.shuffled;
  btnShuffle.classList.toggle("is-active", state.shuffled);
  btnShuffle.setAttribute("aria-pressed", String(state.shuffled));

  state.order = buildOrder();
  // Re-find the current track in the new order
  state.pos = Math.max(
    0,
    state.order.indexOf(playlist.indexOf(keepTrack))
  );

  // Notify queue to rebuild its list
  document.dispatchEvent(
    new CustomEvent("orderchange", {
      detail: { order: state.order, pos: state.pos },
    })
  );
  renderTrack();
});

/* ── Keyboard shortcuts ──────────────────────────────────────── */
document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea, [contenteditable]")) return;
  switch (e.key) {
    case " ":
    case "k":
      e.preventDefault();
      togglePlay();
      break;
    case "n":
    case "ArrowRight":
      if (e.target !== seekbar) goToTrack(state.pos + 1);
      break;
    case "p":
    case "ArrowLeft":
      if (e.target !== seekbar) goToTrack(state.pos - 1);
      break;
    case "h":
      document.dispatchEvent(new Event("horn-shortcut"));
      break;
  }
});

/* ── YouTube IFrame API boot ─────────────────────────────────── */
function preferTinyQuality() {
  try { yt?.setPlaybackQuality?.("tiny"); } catch { /* ignored */ }
}

function onYTReady() {
  state.ytReady = true;
  btnPlay.disabled = false;
  preferTinyQuality();
}

function onYTStateChange(e) {
  const S = YT.PlayerState;
  if (e.data === S.PLAYING) {
    renderPlayState(true);
    preferTinyQuality();
  } else if (e.data === S.PAUSED || e.data === S.BUFFERING) {
    renderPlayState(e.data === S.BUFFERING && state.isPlaying);
  } else if (e.data === S.ENDED) {
    goToTrack(state.pos + 1);
  }
}

function onYTError() {
  // Region-blocked or pulled — skip to next
  if (state.hasStarted) goToTrack(state.pos + 1);
}

/* ── Public init ─────────────────────────────────────────────── */
export function initPlayer() {
  if (!playlist.length) {
    titleEl.textContent = "No tracks loaded";
    artistEl.textContent = "Check data.js";
    return;
  }

  // Build initial play order
  state.order = buildOrder();
  renderTrack();

  // Show first background
  if (bgLayers.length) bgLayers[0].classList.add("is-visible");

  // Expose goToTrack for the queue module
  window.__truckWala = { goToTrack, getState: () => state, getOrder: () => state.order };

  // Load YouTube IFrame API
  window.onYouTubeIframeAPIReady = () => {
    yt = new YT.Player("yt-player", {
      height: "1",
      width: "1",
      videoId: currentTrack().id,
      playerVars: {
        playsinline: 1,
        controls: 0,
        disablekb: 1,
        modestbranding: 1,
        rel: 0,
      },
      events: {
        onReady: onYTReady,
        onStateChange: onYTStateChange,
        onError: onYTError,
      },
    });

    setInterval(sampleYT, 250);
    requestAnimationFrame(paintFrame);
  };

  const script = document.createElement("script");
  script.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(script);
}
