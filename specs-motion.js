(() => {
  "use strict";

  const hasGsap = typeof window.gsap !== "undefined";
  let pluginsRegistered = false;
  let mm = null;
  let splitInstance = null;
  let initToken = 0;
  let magneticCleanups = [];

  function ensurePlugins() {
    if (!hasGsap || pluginsRegistered) return;
    const plugins = [];
    if (window.ScrollTrigger) plugins.push(window.ScrollTrigger);
    if (window.SplitText) plugins.push(window.SplitText);
    if (window.DrawSVGPlugin) plugins.push(window.DrawSVGPlugin);
    if (plugins.length) {
      window.gsap.registerPlugin(...plugins);
    }
    pluginsRegistered = true;
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function clearSplit() {
    if (splitInstance && typeof splitInstance.revert === "function") {
      try {
        splitInstance.revert();
      } catch (_) {}
    }
    splitInstance = null;
  }

  function clearMagnetics() {
    for (const fn of magneticCleanups) {
      try {
        fn();
      } catch (_) {}
    }
    magneticCleanups = [];
  }

  function killSpecsScrollTriggers(container) {
    if (!window.ScrollTrigger || !container) return;
    window.ScrollTrigger.getAll().forEach((st) => {
      const trg = st.vars && st.vars.trigger;
      if (!trg || (trg instanceof Element && (container.contains(trg) || trg === container))) {
        st.kill();
      }
    });
  }

  function setupMagnetics(container) {
    if (!hasGsap || !container) return;
    const targets = container.querySelectorAll(
      "#specs-back-btn, #download-btn, #open-compare-btn, .mode-box .segmented-btn"
    );
    targets.forEach((el) => {
      const xTo = window.gsap.quickTo(el, "x", { duration: 0.25, ease: "power2.out" });
      const yTo = window.gsap.quickTo(el, "y", { duration: 0.25, ease: "power2.out" });

      const onMove = (e) => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        xTo(Math.max(-4, Math.min(4, rx * 4)));
        yTo(Math.max(-4, Math.min(4, ry * 4)));
      };

      const onLeave = () => {
        xTo(0);
        yTo(0);
      };

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      magneticCleanups.push(() => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        window.gsap.set(el, { clearProps: "x,y" });
      });
    });
  }

  function animateNumericValue(el) {
    if (!el || !hasGsap) return null;
    const raw = el.textContent.trim();
    const match = raw.match(/^([\d,.]+)(.*)$/);
    if (!match) return null;
    const cleanNum = Number(match[1].replace(/,/g, ""));
    if (!Number.isFinite(cleanNum) || cleanNum <= 0) return null;

    const decimals = (match[1].split(".")[1] || "").length;
    const suffix = match[2] || "";
    const obj = { val: 0 };

    return window.gsap.to(obj, {
      val: cleanNum,
      duration: 0.85,
      ease: "power3.out",
      onUpdate: () => {
        const formatted = decimals
          ? obj.val.toFixed(decimals)
          : Math.round(obj.val).toLocaleString("en-US");
        el.textContent = `${formatted}${suffix}`;
      },
      onComplete: () => {
        el.textContent = raw;
      }
    });
  }

  function runHeroSplitReveal(token) {
    if (!hasGsap || !window.SplitText) return;
    const titleEl = document.getElementById("specs-hero-title");
    if (!titleEl) return;

    const readyPromise = document.fonts && document.fonts.ready
      ? document.fonts.ready
      : Promise.resolve();

    readyPromise.then(() => {
      if (token !== initToken) return;
      const el = document.getElementById("specs-hero-title");
      if (!el || el.closest("[hidden]")) return;
      clearSplit();
      splitInstance = window.SplitText.create(el, {
        type: "words,chars",
        mask: "chars",
        aria: "auto"
      });
      if (splitInstance && splitInstance.chars && splitInstance.chars.length) {
        window.gsap.from(splitInstance.chars, {
          yPercent: 110,
          duration: 0.65,
          stagger: 0.025,
          ease: "expo.out",
          clearProps: "transform"
        });
      }
    });
  }

  function init(container, bike) {
    if (!hasGsap || !container) return;
    ensurePlugins();
    destroy(container);

    const token = ++initToken;
    mm = window.gsap.matchMedia();

    mm.add(
      {
        reduceMotion: "(prefers-reduced-motion: reduce)",
        finePointer: "(pointer: fine) and (hover: hover)"
      },
      (context) => {
        const { reduceMotion, finePointer } = context.conditions;

        if (reduceMotion) {
          window.gsap.set(
            "#specs-bike-canvas, .summary-dock .summary-item, #dyno-svg .dyno-area, #aids-chips .aid-chip, .spec-group-rule",
            { clearProps: "all" }
          );
          return;
        }

        // Chapter 01 — Kinetic Opening Hero
        runHeroSplitReveal(token);

        window.gsap.from("#specs-bike-canvas", {
          x: 28,
          autoAlpha: 0,
          duration: 0.72,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility"
        });

        window.gsap.from(".summary-dock .summary-item", {
          y: 14,
          opacity: 0,
          duration: 0.48,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "transform,opacity"
        });

        if (window.ScrollTrigger) {
          const watermark = document.getElementById("specs-watermark");
          const heroSec = document.getElementById("studio-hero");
          if (watermark && heroSec) {
            window.gsap.to(watermark, {
              yPercent: -8,
              ease: "none",
              scrollTrigger: {
                trigger: heroSec,
                start: "top top",
                end: "bottom top",
                scrub: true
              }
            });
          }

          // Chapter 02 — Full-Bleed Performance & Live Dyno Band
          const telSection = container.querySelector('section[aria-labelledby="telemetry-heading"]');
          if (telSection) {
            const perfTl = window.gsap.timeline({
              scrollTrigger: {
                trigger: telSection,
                start: "top 78%",
                once: true
              }
            });

            if (window.DrawSVGPlugin) {
              const curves = telSection.querySelectorAll(".dyno-curve-tq, .dyno-curve-hp");
              if (curves.length) {
                perfTl.fromTo(
                  curves,
                  { drawSVG: "0% 0%" },
                  { drawSVG: "0% 100%", duration: 1.1, stagger: 0.14, ease: "power3.out" },
                  0
                );
              }
              const gaugeArc = telSection.querySelector("#gauge-arc");
              if (gaugeArc) {
                perfTl.fromTo(
                  gaugeArc,
                  { drawSVG: "0% 0%" },
                  { drawSVG: "0% 100%", duration: 0.9, ease: "power3.out" },
                  0.12
                );
              }
            }

            const dynoArea = telSection.querySelector(".dyno-area");
            if (dynoArea) {
              perfTl.fromTo(
                dynoArea,
                { opacity: 0 },
                { opacity: 1, duration: 0.65, ease: "power2.out" },
                0.35
              );
            }

            const weightVal = document.getElementById("card-weight-val");
            const ratioVal = document.getElementById("card-ratio-val");
            const wTween = animateNumericValue(weightVal);
            const rTween = animateNumericValue(ratioVal);
            if (wTween) perfTl.add(wTween, 0.08);
            if (rTween) perfTl.add(rTween, 0.16);

            const chips = telSection.querySelectorAll("#aids-chips .aid-chip");
            if (chips.length) {
              perfTl.from(
                chips,
                {
                  y: 12,
                  opacity: 0,
                  duration: 0.42,
                  stagger: 0.035,
                  ease: "power2.out",
                  clearProps: "transform,opacity"
                },
                0.22
              );
            }
          }

          // Chapter 03 — Open Architectural Specification Ledger
          container.querySelectorAll(".spec-group-rule").forEach((rule) => {
            window.gsap.fromTo(
              rule,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: 0.6,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: rule,
                  start: "top 88%",
                  once: true
                }
              }
            );
          });
        }

        // Chapter 04 — Restrained Tactile Magnetic Micro-Interactions
        if (finePointer) {
          setupMagnetics(container);
        }

        return () => {
          clearMagnetics();
        };
      },
      container
    );

    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  }

  function refresh(container, bike) {
    if (!hasGsap) return;
    if (!mm) {
      init(container, bike);
      return;
    }
    const token = ++initToken;
    if (!prefersReducedMotion()) {
      runHeroSplitReveal(token);
      window.gsap.from("#specs-bike-canvas", {
        x: 20,
        autoAlpha: 0,
        duration: 0.5,
        ease: "power3.out",
        clearProps: "transform,opacity,visibility"
      });
    }
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  }

  function pulseUnits(container) {
    if (!hasGsap || !container || prefersReducedMotion()) return;
    const vals = container.querySelectorAll(
      "#specs-table-groups .spec-val, #card-weight-val, #card-ratio-val, #summary-dock dd"
    );
    if (!vals.length) return;
    window.gsap.fromTo(
      vals,
      { opacity: 0.48, y: 4 },
      { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", clearProps: "transform,opacity" }
    );
  }

  function animateLeader(lineEl) {
    if (!hasGsap || !window.DrawSVGPlugin || !lineEl || prefersReducedMotion()) {
      return false;
    }
    lineEl.style.strokeDasharray = "";
    lineEl.style.strokeDashoffset = "";
    window.gsap.fromTo(
      lineEl,
      { drawSVG: "0% 0%" },
      { drawSVG: "0% 100%", duration: 0.35, ease: "power2.out" }
    );
    return true;
  }

  function destroy(container) {
    initToken++;
    clearSplit();
    clearMagnetics();
    if (mm) {
      try {
        mm.revert();
      } catch (_) {}
      mm = null;
    }
    const root = container || document.getElementById("specs-view");
    killSpecsScrollTriggers(root);
  }

  window.SpecsMotion = {
    init,
    refresh,
    pulseUnits,
    animateLeader,
    destroy
  };
})();
