/* LD-unit: actual loading. TL-unit: independent introductory overlay. */
(function (global) {
  "use strict";
  function titleParts(config) {
    const number = config.bookId === "categories" || !config.unitNumber
      ? "" : "Unit " + config.unitNumber;
    const phrase = String(config.unitTitle || "").trim() || (number ? "" : "ALT-e");
    return { number, phrase };
  }

  function formatTitle(config) {
    const { number, phrase } = titleParts(config);
    return [number, phrase].filter(Boolean).join(" ");
  }

  function renderTitle(document, element, config) {
    if (!element) return;
    const { number, phrase } = titleParts(config);
    element.replaceChildren();
    if (number) {
      const prefix = document.createElement("span");
      prefix.className = "unit-intro-number";
      prefix.textContent = number;
      element.append(prefix);
      if (phrase) element.append(" ");
    }
    if (phrase) {
      const text = document.createElement("span");
      text.className = "unit-intro-phrase";
      text.textContent = phrase;
      element.append(text);
    }
  }

  function create({ document, setTimer, clearTimer }) {
    const screen = document.getElementById("loadingScreen");
    const title = document.getElementById("loadingTitle");
    const overlay = document.getElementById("titleOverlay");
    const introTitle = document.getElementById("introTitle");
    const label = document.getElementById("loadingLabel");
    let started = false, loaded = false, failed = false;
    let holdTimer = null, fadeTimer = null;

    function showTitle(config) {
      if (started || failed) return;
      started = true;
      renderTitle(document, title, config);
      renderTitle(document, introTitle, config);
      if (!overlay) return;
      overlay.hidden = false;
      holdTimer = setTimer(() => {
        holdTimer = null;
        overlay.classList.add("title-fading");
        fadeTimer = setTimer(() => {
          fadeTimer = null;
          overlay.remove();
        }, 500);
      }, 1500);
    }

    function ready() {
      if (failed || loaded) return;
      loaded = true;
      // Never delay the actual classroom for the title animation.
      if (screen) screen.remove();
    }

    function error() {
      if (loaded || failed) return;
      failed = true;
      if (holdTimer !== null) clearTimer(holdTimer);
      if (fadeTimer !== null) clearTimer(fadeTimer);
      if (overlay) overlay.remove();
      if (label) label.textContent = "Could not load";
      if (screen) screen.classList.add("loading-error");
    }
    return Object.freeze({ showTitle, ready, error });
  }
  global.ALTE_LOADING_INTRO = Object.freeze({ create, formatTitle });
})(window);
