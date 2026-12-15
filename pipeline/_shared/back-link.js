/*
 * A visitor who opens a demo from the learning and development page gets a
 * link back to that page in place of the link to the portfolio.
 *
 * Mark each link to the portfolio with data-back-label="← Back": the value is
 * the label the link takes for such a visitor. Include with:
 *   <script src="../_shared/back-link.js"></script>
 * A page that adds such links later calls window.applyBackLinks(element),
 * and desktop-only.js does this for the link in its notice.
 *
 * The page the visitor came from is kept for the tab, so the link stays when
 * the visitor moves between pages of the demo, and it is dropped when the
 * visitor arrives from the portfolio itself.
 */
(function () {
  var FROM = "/learning-and-development/";
  var KEY = "back-to";
  var target = null;
  var direct = false;
  try {
    var ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.origin === location.origin) {
      if (ref.pathname.indexOf(FROM) === 0) {
        sessionStorage.setItem(KEY, ref.pathname);
        direct = true;
      } else if (ref.pathname.indexOf("/pipeline/") !== 0) {
        sessionStorage.removeItem(KEY);
      }
    }
    target = sessionStorage.getItem(KEY);
  } catch (e) {}
  var startLength = history.length;

  // In the same tab, with no navigation inside the demo, the browser's own
  // Back returns the visitor to the place on the page where they left it.
  function onClick(e) {
    if (!direct || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (history.length > 1 && history.length === startLength) {
      e.preventDefault();
      history.back();
    }
  }

  window.applyBackLinks = function (root) {
    if (!target) return;
    var links = (root || document).querySelectorAll("a[data-back-label]");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.dataset.backDone) continue;
      a.dataset.backDone = "1";
      a.href = target;
      a.textContent = a.dataset.backLabel;
      a.addEventListener("click", onClick);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { window.applyBackLinks(); });
  } else {
    window.applyBackLinks();
  }
})();
