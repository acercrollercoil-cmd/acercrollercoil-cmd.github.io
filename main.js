/**
 * Entry point: binds GREETING_CONFIG, scene state machine, controls, and animation loop.
 */
(function () {
  const cfg = window.GREETING_CONFIG;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const canvas = document.getElementById("sky-canvas");
  const openingOverlay = document.getElementById("opening-overlay");
  const letterOverlay = document.getElementById("letter-overlay");
  const captionText = document.getElementById("caption-text");
  const newYearBanner = document.getElementById("newyear-banner");
  const sceneNav = document.getElementById("scene-nav");
  const nextBtn = document.getElementById("next-btn");
  const dots = Array.from(document.querySelectorAll(".dot"));

  const openBtn = document.getElementById("open-btn");
  const muteBtn = document.getElementById("mute-btn");
  const envelopeBtn = document.getElementById("envelope-btn");
  const closeLetterBtn = document.getElementById("close-letter-btn");
  const watchSkyBtn = document.getElementById("watch-sky-btn");
  const replayBtn = document.getElementById("replay-btn");

  // Hydrate all editable text from config.js
  function populateContent() {
    document.title = cfg.opening.subtitle || "Merry Christmas & Happy New Year";
    document.getElementById("opening-eyebrow").textContent =
      cfg.opening.eyebrow;
    document.getElementById("opening-title").textContent = cfg.opening.title;
    document.getElementById("opening-subtitle").textContent =
      cfg.opening.subtitle;
    openBtn.textContent = cfg.opening.buttonLabel;

    document.getElementById("ny-title").textContent = cfg.newYear.title;
    document.getElementById("ny-subtitle").textContent = cfg.newYear.subtitle;
    document.getElementById("envelope-label").textContent =
      cfg.newYear.envelopeLabel;

    document.getElementById("letter-year").textContent = cfg.yearLabel;
    document.getElementById("letter-greeting").textContent =
      cfg.letter.greeting;
    const bodyEl = document.getElementById("letter-body");
    bodyEl.innerHTML = "";
    cfg.letter.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      bodyEl.appendChild(p);
    });
    document.getElementById("letter-closing").textContent = cfg.letter.closing;
    document.getElementById("letter-signature").textContent =
      cfg.letter.signature;
    document.getElementById("letter-date").textContent = cfg.letter.date;

    muteBtn.setAttribute(
      "aria-pressed",
      cfg.audio.enabledByDefault === false ? "true" : "false"
    );
  }

  populateContent();

  const scene = new window.WinterScene(canvas, reducedMotion);
  let currentScene = 0;
  let sceneElapsedMs = 0;
  let activeCaption = "";

  function setCaption(text) {
    if (text === activeCaption) return;
    activeCaption = text;
    if (!text) {
      captionText.classList.remove("visible");
      return;
    }
    captionText.classList.remove("visible");
    window.setTimeout(() => {
      if (activeCaption === text) {
        captionText.textContent = text;
        captionText.classList.add("visible");
      }
    }, 180);
  }

  function updateDots() {
    dots.forEach((dot) => {
      const idx = Number(dot.dataset.scene);
      dot.classList.toggle("active", idx === currentScene);
    });
    nextBtn.classList.toggle("hidden", currentScene >= 3);
  }

  function goToScene(index) {
    currentScene = Math.max(0, Math.min(4, index));
    sceneElapsedMs = 0;
    scene.setScene(currentScene);
    window.MUSIC_BOX?.setScene(currentScene);

    openingOverlay.classList.toggle("visible", currentScene === 0);
    letterOverlay.classList.toggle("visible", currentScene === 4);
    letterOverlay.setAttribute(
      "aria-hidden",
      currentScene === 4 ? "false" : "true"
    );
    sceneNav.classList.toggle("visible", currentScene >= 1 && currentScene <= 3);
    newYearBanner.classList.toggle("visible", currentScene === 3);

    if (currentScene === 0 || currentScene === 3 || currentScene === 4) {
      setCaption("");
    } else if (currentScene === 1) {
      setCaption(cfg.christmasLines[0] || "");
    } else if (currentScene === 2) {
      setCaption(cfg.transitionLine);
    }

    updateDots();
  }

  function handleChristmasCaptions(elapsed) {
    const lines = cfg.christmasLines;
    if (!lines || !lines.length) return;
    const total = cfg.timing.christmasDurationMs;
    const slot = total / lines.length;
    const idx = Math.min(lines.length - 1, Math.floor(elapsed / slot));
    setCaption(lines[idx]);
  }

  // Event wiring
  openBtn.addEventListener("click", () => {
    window.MUSIC_BOX?.start();
    window.MUSIC_BOX?.playChime();
    goToScene(1);
  });

  muteBtn.addEventListener("click", () => {
    const muted = window.MUSIC_BOX?.toggleMute();
    muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
  });

  envelopeBtn.addEventListener("click", () => {
    window.MUSIC_BOX?.playChime();
    goToScene(4);
  });

  closeLetterBtn.addEventListener("click", () => goToScene(3));
  watchSkyBtn.addEventListener("click", () => goToScene(3));
  replayBtn.addEventListener("click", () => {
    window.MUSIC_BOX?.playChime();
    goToScene(1);
  });

  nextBtn.addEventListener("click", () => {
    if (currentScene < 4) goToScene(currentScene + 1);
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      goToScene(Number(dot.dataset.scene));
    });
  });

  // Tap anywhere in the sky for gentle sparkles / extra fireworks
  canvas.addEventListener("pointerdown", (e) => {
    if (e.target !== canvas) return;
    if (currentScene >= 1 && currentScene <= 3) {
      scene.handleTap(e.clientX, e.clientY);
    }
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.key === "m" || e.key === "M") {
      const muted = window.MUSIC_BOX?.toggleMute();
      muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
      return;
    }
    if (e.key === "Escape" && currentScene === 4) {
      goToScene(3);
      return;
    }
    if (e.key === "ArrowRight" && currentScene >= 1 && currentScene < 4) {
      goToScene(currentScene + 1);
    } else if (e.key === "ArrowLeft" && currentScene > 1) {
      goToScene(currentScene - 1);
    }
  });

  // Handle mobile URL bar collapse, rotation, and resize smoothly
  let resizeTimer = null;
  function scheduleResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => scene.resize(), 80);
  }
  window.addEventListener("resize", scheduleResize);
  window.addEventListener("orientationchange", () => {
    window.setTimeout(() => scene.resize(true), 160);
  });
  window.visualViewport?.addEventListener("resize", scheduleResize);

  // Main fixed-clamped animation loop (pauses cleanly when phone tab is hidden)
  let lastTs = performance.now();
  let rafId = null;
  function frame(ts) {
    rafId = null;
    if (document.hidden) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    scene.update(dt);
    scene.draw();

    if (currentScene === 1) {
      sceneElapsedMs += dt * 1000;
      handleChristmasCaptions(sceneElapsedMs);
      if (!reducedMotion && sceneElapsedMs >= cfg.timing.christmasDurationMs) {
        goToScene(2);
      }
    } else if (currentScene === 2) {
      sceneElapsedMs += dt * 1000;
      if (!reducedMotion && sceneElapsedMs >= cfg.timing.transitionDurationMs) {
        goToScene(3);
      }
    }

    rafId = window.requestAnimationFrame(frame);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (rafId === null) {
      lastTs = performance.now();
      rafId = window.requestAnimationFrame(frame);
    }
  });

  // Initial state
  if (reducedMotion) {
    scene.setScene(0);
    scene.draw();
  }
  rafId = window.requestAnimationFrame(frame);
})();
