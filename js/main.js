/* ──────────────────────────────────────────────────────────────
   Main — boots every module on DOMContentLoaded
   ────────────────────────────────────────────────────────────── */

import { initClock }   from "./clock.js";
import { initHighway } from "./highway.js";
import { initQuotes }  from "./quotes.js";
import { initPlayer }  from "./player.js";
import { initQueue }   from "./queue.js";
import { initHorn }    from "./horn.js";

document.addEventListener("DOMContentLoaded", () => {
  initClock();
  initHighway();
  initQuotes();
  initPlayer();
  // Queue reads from player's state, so init after player
  // (player sets up window.__truckWala synchronously before returning)
  initQueue();
  initHorn();
});
