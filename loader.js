(() => {
  "use strict";

  const loader = document.getElementById("app-loader");
  if (!loader) return;

  const pctEl = document.getElementById("loader-pct");
  const fillEl = document.getElementById("loader-fill");
  const statusEl = document.getElementById("loader-status");
  const startTime = performance.now();

  const MIN_SHOW_MS = 450;
  const FAILSAFE_MS = 4500;

  let progress = 0;
  let target = 18;
  let appReady = false;
  let finishing = false;
  let done = false;
  let heroObserver = null;
  let rafId = 0;

  function render() {
    const clamped = Math.max(0, Math.min(100, progress));
    if (pctEl) pctEl.textContent = String(Math.round(clamped)).padStart(2, "0");
    if (fillEl) fillEl.style.transform = `scaleX(${(clamped / 100).toFixed(4)})`;
  }

  function exitLoader() {
    if (done) return;
    done = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (heroObserver) {
      heroObserver.disconnect();
      heroObserver = null;
    }

    loader.classList.add("is-exiting");
    const cleanup = () => {
      if (loader.parentNode) loader.remove();
    };
    loader.addEventListener("transitionend", cleanup, { once: true });
    setTimeout(cleanup, 750);
  }

  function checkAppReady() {
    if (appReady) return true;
    const hero = document.getElementById("hero-view");
    const specs = document.getElementById("specs-view");
    if (hero && !hero.classList.contains("pending")) {
      appReady = true;
      return true;
    }
    if (specs && !specs.hidden) {
      appReady = true;
      return true;
    }
    return false;
  }

  function bindObservers() {
    const hero = document.getElementById("hero-view");
    if (hero) {
      if (checkAppReady()) return;
      heroObserver = new MutationObserver(() => {
        checkAppReady();
      });
      heroObserver.observe(hero, { attributes: true, attributeFilter: ["class", "hidden"] });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      target = Math.max(target, 42);
      bindObservers();
    }, { once: true });
  } else {
    target = Math.max(target, 42);
    bindObservers();
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      target = Math.max(target, 68);
    }).catch(() => {});
  }

  function tick(now) {
    if (done) return;
    const elapsed = now - startTime;

    checkAppReady();
    if (elapsed >= FAILSAFE_MS) appReady = true;

    if (appReady && elapsed >= MIN_SHOW_MS) {
      target = 100;
    } else {
      const timeCeiling = Math.min(86, 22 + (elapsed / 1800) * 64);
      target = Math.max(target, timeCeiling);
    }

    const rate = appReady ? 0.24 : 0.08;
    progress += (target - progress) * rate;

    if (target === 100 && progress >= 99.3) {
      progress = 100;
      render();
      if (!finishing) {
        finishing = true;
        if (statusEl) statusEl.textContent = "Ready";
        setTimeout(exitLoader, 120);
      }
      return;
    }

    render();
    rafId = requestAnimationFrame(tick);
  }

  render();
  rafId = requestAnimationFrame(tick);
})();
