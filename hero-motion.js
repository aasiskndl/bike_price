(() => {
  "use strict";

  const hasGsap = typeof window.gsap !== "undefined";
  let mm = null;
  let initializedHero = null;
  let cleanups = [];

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function clearHandlers() {
    for (const fn of cleanups) {
      try {
        fn();
      } catch (_) {}
    }
    cleanups = [];
  }

  function bindMagnetic(el, maxShift = 3.5) {
    if (!el || !hasGsap) return;
    const xTo = window.gsap.quickTo(el, "x", { duration: 0.25, ease: "power2.out" });
    const yTo = window.gsap.quickTo(el, "y", { duration: 0.25, ease: "power2.out" });

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      xTo(Math.max(-maxShift, Math.min(maxShift, rx * maxShift)));
      yTo(Math.max(-maxShift, Math.min(maxShift, ry * maxShift)));
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      window.gsap.set(el, { clearProps: "x,y" });
    });
  }

  function bindArrowNudge(btn, dir) {
    if (!btn || !hasGsap) return;
    const svg = btn.querySelector("svg");
    if (!svg) return;

    const onEnter = () => {
      window.gsap.to(svg, {
        x: dir * 2.5,
        duration: 0.22,
        ease: "power2.out",
        overwrite: "auto"
      });
    };

    const onLeave = () => {
      window.gsap.to(svg, {
        x: 0,
        scale: 1,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto"
      });
    };

    const onClick = () => {
      window.gsap.fromTo(
        svg,
        { scale: 0.88 },
        { scale: 1, duration: 0.25, ease: "power2.out", overwrite: "auto" }
      );
    };

    btn.addEventListener("pointerenter", onEnter);
    btn.addEventListener("pointerleave", onLeave);
    btn.addEventListener("click", onClick);
    cleanups.push(() => {
      btn.removeEventListener("pointerenter", onEnter);
      btn.removeEventListener("pointerleave", onLeave);
      btn.removeEventListener("click", onClick);
      window.gsap.set(svg, { clearProps: "x,scale" });
    });
  }

  function init(heroEl) {
    if (!hasGsap || !heroEl) return;
    if (initializedHero === heroEl && mm) return;

    destroy();
    initializedHero = heroEl;
    mm = window.gsap.matchMedia();

    mm.add(
      {
        reduceMotion: "(prefers-reduced-motion: reduce)",
        finePointer: "(pointer: fine) and (hover: hover)"
      },
      (context) => {
        const { reduceMotion, finePointer } = context.conditions;
        if (reduceMotion || !finePointer) return;

        bindMagnetic(heroEl.querySelector("#menu-open-btn"), 3.5);
        bindMagnetic(heroEl.querySelector("#hero-contact-btn"), 3.5);
        bindMagnetic(heroEl.querySelector("#view-full-specs-btn"), 3.5);
        bindArrowNudge(heroEl.querySelector(".arrow-prev"), -1);
        bindArrowNudge(heroEl.querySelector(".arrow-next"), 1);

        return () => {
          clearHandlers();
        };
      },
      heroEl
    );
  }

  function onReveal(heroEl) {
    if (!hasGsap || !heroEl || prefersReducedMotion()) return;
    const items = heroEl.querySelectorAll("#hero-specs-panel .spec-item");
    if (!items.length) return;

    window.gsap.from(items, {
      y: 10,
      opacity: 0,
      duration: 0.5,
      delay: 0.22,
      stagger: 0.04,
      ease: "power3.out",
      overwrite: "auto",
      clearProps: "transform,opacity"
    });
  }

  function onPanelSwap(panelEl) {
    if (!hasGsap || !panelEl || prefersReducedMotion()) return;
    const targets = panelEl.querySelectorAll(
      "#specs-title, #hero-year-badge, #hero-price-badge, .spec-copy dd"
    );
    if (!targets.length) return;

    window.gsap.fromTo(
      targets,
      { y: 5, opacity: 0.45 },
      {
        y: 0,
        opacity: 1,
        duration: 0.28,
        stagger: 0.02,
        ease: "power2.out",
        overwrite: "auto",
        clearProps: "transform,opacity"
      }
    );
  }

  function onReturn(heroEl) {
    if (!hasGsap || !heroEl || prefersReducedMotion()) return;
    const items = heroEl.querySelectorAll("#hero-specs-panel .spec-item");
    if (!items.length) return;

    window.gsap.fromTo(
      items,
      { y: 8, opacity: 0.6 },
      {
        y: 0,
        opacity: 1,
        duration: 0.34,
        stagger: 0.028,
        ease: "power2.out",
        overwrite: "auto",
        clearProps: "transform,opacity"
      }
    );
  }

  function destroy() {
    clearHandlers();
    if (mm) {
      try {
        mm.revert();
      } catch (_) {}
      mm = null;
    }
    initializedHero = null;
  }

  window.HeroMotion = {
    init,
    onReveal,
    onPanelSwap,
    onReturn,
    destroy
  };
})();
