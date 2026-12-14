/*
 * Short guided intro for a simulation: dims the screen, lights up one part of
 * the interface at a time and says what the learner does there.
 *
 * Include after the app script:
 *   <script>window.CASE_INTRO = [
 *     { title: "...", text: "..." },                      // no target: centred card
 *     { target: ".list", title: "...", text: "..." },     // lights up the element
 *     { target: ".wrap", parent: true, title: "...", text: "..." } // its parent
 *   ];</script>
 *   <script src="../_shared/coach-intro.js" defer></script>
 *
 * It stays out of the way in windows where desktop-only.js covers the page
 * (below its data-fit-min when the page sets one, otherwise below 900 px),
 * and it does not come back in the same tab once closed.
 */
(function () {
  var steps = window.CASE_INTRO;
  if (!steps || !steps.length) return;
  var gate = document.querySelector('script[src*="desktop-only.js"]');
  var minWidth = (gate && parseInt(gate.dataset.fitMin, 10)) || 900;
  if (window.innerWidth < minWidth) return;
  var KEY = "coach-intro:" + location.pathname;
  try { if (sessionStorage.getItem(KEY) === "1") return; } catch (e) {}

  var i = 0, root, spot, card, lastFocus, retry;
  var PAD = 8;

  function el(step) {
    if (!step.target) return null;
    var n = document.querySelector(step.target);
    return n && step.parent ? n.parentElement : n;
  }

  function css() {
    var s = document.createElement("style");
    s.textContent =
      "#coach-intro{position:fixed;inset:0;z-index:2147482000;font:16px/1.5 Manrope,system-ui,-apple-system,'Segoe UI',sans-serif;color:#0d150d}" +
      "#coach-intro .ci-spot{position:fixed;border-radius:8px;box-shadow:0 0 0 3px #ffd84d,0 0 0 9999px rgba(8,16,10,.72);transition:top .28s cubic-bezier(.16,1,.3,1),left .28s cubic-bezier(.16,1,.3,1),width .28s cubic-bezier(.16,1,.3,1),height .28s cubic-bezier(.16,1,.3,1);pointer-events:none}" +
      "#coach-intro .ci-card{position:fixed;width:min(380px,calc(100vw - 32px));background:#fbfcf7;border:3px solid #0d150d;border-radius:8px;padding:20px 22px;box-shadow:0 18px 40px -18px rgba(0,0,0,.6);transition:top .28s cubic-bezier(.16,1,.3,1),left .28s cubic-bezier(.16,1,.3,1)}" +
      "#coach-intro h2{font-size:20px;line-height:1.2;font-weight:800;letter-spacing:-.01em;margin:0 0 8px}" +
      "#coach-intro p{margin:0 0 16px}" +
      "#coach-intro .ci-row{display:flex;gap:16px;align-items:center}" +
      "#coach-intro button{font:inherit;cursor:pointer}" +
      "#coach-intro .ci-next{background:#0d150d;color:#ffd84d;border:0;border-radius:999px;padding:11px 20px;font-weight:800;font-size:15px}" +
      "#coach-intro .ci-skip{background:none;border:0;padding:0;font-weight:700;font-size:15px;text-decoration:underline;text-underline-offset:3px;color:#485444}" +
      "#coach-intro :focus-visible{outline:3px solid #12798f;outline-offset:3px}" +
      "@media (prefers-reduced-motion:reduce){#coach-intro .ci-spot,#coach-intro .ci-card{transition:none}}";
    document.head.appendChild(s);
  }

  function place() {
    clearTimeout(retry);
    var step = steps[i], t = el(step);
    // A target that the app has not drawn yet: keep the card in the middle and look again shortly.
    if (step.target && !t) retry = setTimeout(place, 150);
    var vw = window.innerWidth, vh = window.innerHeight;
    var cw = card.offsetWidth, ch = card.offsetHeight, x, y;
    if (t) {
      var r = t.getBoundingClientRect();
      var top = Math.max(r.top - PAD, 4), left = Math.max(r.left - PAD, 4);
      var w = Math.min(r.width + PAD * 2, vw - left - 4), h = Math.min(r.height + PAD * 2, vh - top - 4);
      spot.style.cssText = "top:" + top + "px;left:" + left + "px;width:" + w + "px;height:" + h + "px";
      // Put the card on the side with the most room.
      var room = { right: vw - (left + w), left: left, below: vh - (top + h), above: top };
      if (room.right >= cw + 24) { x = left + w + 16; y = top; }
      else if (room.left >= cw + 24) { x = left - cw - 16; y = top; }
      else if (room.below >= ch + 24) { x = left; y = top + h + 16; }
      else if (room.above >= ch + 24) { x = left; y = top - ch - 16; }
      // No side has room: keep to the emptier side, so that the card covers as little of the target as it can.
      else { x = room.right >= room.left ? vw - cw - 16 : 16; y = top + (h - ch) / 2; }
    } else {
      spot.style.cssText = "top:" + vh / 2 + "px;left:" + vw / 2 + "px;width:0;height:0;box-shadow:0 0 0 9999px rgba(8,16,10,.72)";
      x = (vw - cw) / 2; y = (vh - ch) / 2;
    }
    card.style.left = Math.min(Math.max(x, 16), vw - cw - 16) + "px";
    card.style.top = Math.min(Math.max(y, 16), vh - ch - 16) + "px";
  }

  function show() {
    var step = steps[i], last = i === steps.length - 1;
    card.querySelector("h2").textContent = step.title;
    card.querySelector("p").textContent = step.text;
    card.querySelector(".ci-next").textContent = last ? "Start" : "Next";
    card.querySelector(".ci-skip").hidden = last;
    place();
    card.querySelector(".ci-next").focus();
  }

  function close() {
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    clearTimeout(retry);
    window.removeEventListener("resize", place);
    document.removeEventListener("keydown", key, true);
    root.remove();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function next() { if (i < steps.length - 1) { i++; show(); } else close(); }

  function key(e) {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    else if (e.key === "Tab") {
      // Keep the focus inside the card.
      var f = [].filter.call(card.querySelectorAll("button"), function (b) { return !b.hidden; });
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  }

  function build() {
    lastFocus = document.activeElement;
    css();
    root = document.createElement("div");
    root.id = "coach-intro";
    root.innerHTML =
      '<div class="ci-spot"></div>' +
      '<div class="ci-card" role="dialog" aria-modal="true" aria-labelledby="ci-h">' +
        '<h2 id="ci-h"></h2><p></p>' +
        '<div class="ci-row"><button type="button" class="ci-next"></button>' +
        '<button type="button" class="ci-skip">Skip the intro</button></div>' +
      "</div>";
    document.body.appendChild(root);
    spot = root.querySelector(".ci-spot");
    card = root.querySelector(".ci-card");
    card.querySelector(".ci-next").addEventListener("click", next);
    card.querySelector(".ci-skip").addEventListener("click", close);
    window.addEventListener("resize", place);
    document.addEventListener("keydown", key, true);
    show();
  }

  // The app renders with React after load, so wait until the first target is there.
  // Later targets may appear while the learner reads, and place() waits for them.
  function ready() {
    var first = steps.filter(function (s) { return s.target; })[0];
    return !first || !!el(first);
  }
  var tries = 0;
  (function wait() {
    if (ready() || tries++ > 40) build();
    else setTimeout(wait, 100);
  })();
})();
