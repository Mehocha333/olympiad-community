/* 3D mouse-tilt effect for the site's card tiles.
   Targets .portal-card, .lesson-card and .network-card wherever they appear
   (index.html, lessons.html, etc.) — no extra markup needed, just include
   this script on any page that uses those classes. */
(function () {
  "use strict";

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var SELECTOR = ".portal-card, .lesson-card, .network-card";
  var MAX_TILT = 8;   // degrees — keep subtle to match the site's sharp, technical feel
  var LIFT = 3;        // px — matches the existing :hover translateY(-3px) lift

  function initCard(card) {
    if (card.dataset.tiltReady) return;
    card.dataset.tiltReady = "1";

    // Ensure a perspective exists on the card's row so the tilt reads as 3D.
    var parent = card.parentElement;
    if (parent && !parent.style.perspective) {
      parent.style.perspective = "1000px";
    }
    card.style.willChange = "transform";

    var glare = document.createElement("div");
    glare.className = "tilt-glare";
    card.appendChild(glare);

    card.addEventListener("mouseenter", function () {
      glare.style.opacity = "1";
    });

    card.addEventListener("mousemove", function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      var rx = (0.5 - py) * 2 * MAX_TILT;
      var ry = (px - 0.5) * 2 * MAX_TILT;

      card.style.transform =
        "translateY(-" + LIFT + "px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      glare.style.setProperty("--tx", (px * 100) + "%");
      glare.style.setProperty("--ty", (py * 100) + "%");
    });

    card.addEventListener("mouseleave", function () {
      card.style.transform = "";
      glare.style.opacity = "0";
    });
  }

  document.querySelectorAll(SELECTOR).forEach(initCard);
})();
