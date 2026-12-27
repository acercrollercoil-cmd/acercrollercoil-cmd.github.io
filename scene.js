/**
 * Crisp low-resolution pixel renderer, Bayer-dithered sky,
 * two cottages across a winter valley, drifting lantern, aurora, and fireworks.
 */
(function () {
  const BAYER_4X4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  const SKY_BANDS = ["#0c1226", "#111a36", "#172447", "#203159"];
  const FIREWORK_PALETTES = [
    ["#fff7e8", "#ffe6a8", "#f2b866"], // champagne gold
    ["#fff4f6", "#f2a3b3", "#c96c85"], // blush rose
    ["#f2f9ff", "#a6d8ff", "#6ba4d9"], // frost blue
    ["#fff7ee", "#f4b89d", "#d47d6a"], // warm coral
  ];

  const TREE_LIGHTS = [
    { dx: 5, dy: 2, color: "#ffdf8e" },
    { dx: 4, dy: 5, color: "#c94c5b" },
    { dx: 6, dy: 6, color: "#fff6de" },
    { dx: 3, dy: 8, color: "#ffdf8e" },
    { dx: 5, dy: 8, color: "#5ca87f" },
    { dx: 7, dy: 9, color: "#c94c5b" },
    { dx: 2, dy: 11, color: "#fff6de" },
    { dx: 5, dy: 11, color: "#ffdf8e" },
    { dx: 8, dy: 11, color: "#a6d8ff" },
  ];

  function hexToRgb(hex) {
    const v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  function clamp01(t) {
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }

  class WinterScene {
    constructor(canvas, reducedMotion) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.ctx.imageSmoothingEnabled = false;
      this.reducedMotion = reducedMotion;

      this.w = 320;
      this.h = 180;
      this.pxScale = 4;

      this.time = 0;
      this.scene = 0;
      this.sceneTime = 0;

      // Persistent visual state across transitions
      this.treeLitProgress = 0;
      this.treeChimeFired = false;
      this.lightTint = { r: 255, g: 223, b: 142, a: 0 };

      // Dynamic layers & sprite caches (pre-rendered glows keep mobile GPUs cool)
      this.skyCache = null;
      this.glowCache = new Map();
      this.stars = [];
      this.snow = [];
      this.smoke = [];
      this.embers = [];
      this.sparkles = [];
      this.rockets = [];
      this.sparks = [];
      this.burstFlashes = [];
      this.pondReflections = [];
      this.nextFireworkIn = 0.6;

      this.layout = {};
      this.resize(true);
    }

    resize(force = false) {
      const vp = window.visualViewport;
      const vw = Math.round(vp ? vp.width : window.innerWidth);
      const vh = Math.round(vp ? vp.height : window.innerHeight);
      const isPortrait = vh > vw;

      // Exact integer scaling so pixels stay razor-sharp with zero edge clipping
      const targetRef = isPortrait ? 182 : 184;
      const scale = Math.max(
        2,
        Math.min(7, Math.floor(Math.min(vw / targetRef, vh / targetRef)))
      );

      const nextW = Math.ceil(vw / scale);
      const nextH = Math.ceil(vh / scale);

      // Avoid resetting stars/snow when mobile URL bar shifts by a few pixels
      const unchanged =
        !force && scale === this.pxScale && nextW === this.w && nextH === this.h;
      if (unchanged) return;

      const sizeChanged =
        force || Math.abs(nextW - this.w) > 8 || Math.abs(nextH - this.h) > 36;

      this.pxScale = scale;
      this.w = nextW;
      this.h = nextH;

      this.canvas.width = this.w;
      this.canvas.height = this.h;
      this.canvas.style.width = `${this.w * scale}px`;
      this.canvas.style.height = `${this.h * scale}px`;
      this.ctx.imageSmoothingEnabled = false;

      this.computeLayout();
      this.buildSkyCache();
      if (sizeChanged || !this.stars.length) {
        this.seedStars();
        this.seedSnow();
      }
    }

    computeLayout() {
      const { w, h } = this;
      const isPortrait = h > w;

      const baseY = Math.round(h * (isPortrait ? 0.79 : 0.76));
      const cottageW = 24;
      const cottageH = 20;

      const leftX = Math.max(
        4,
        Math.round(w * (isPortrait ? 0.05 : 0.13))
      );
      const rightX = Math.min(
        w - cottageW - 4,
        Math.round(w * (isPortrait ? 0.95 : 0.87)) - cottageW
      );

      const leftGroundY = this.getHillY(leftX + cottageW * 0.5, baseY);
      const rightGroundY = this.getHillY(rightX + cottageW * 0.5, baseY);

      const leftCottage = {
        x: leftX,
        y: leftGroundY - cottageH + 3,
        chimneyX: leftX + 4,
        chimneyY: leftGroundY - cottageH + 3,
        winX: leftX + 14,
        winY: leftGroundY - 6,
      };

      const rightCottage = {
        x: rightX,
        y: rightGroundY - cottageH + 3,
        chimneyX: rightX + cottageW - 5,
        chimneyY: rightGroundY - cottageH + 3,
        winX: rightX + 9,
        winY: rightGroundY - 6,
      };

      const treeX = rightX - 12;
      const treeGroundY = this.getHillY(treeX + 5, baseY);
      const xmasTree = {
        x: treeX,
        y: treeGroundY - 14,
      };

      // Moon tucked cleanly in open sky away from mute button & centered titles
      const moon = {
        x: Math.round(w * (isPortrait ? 0.2 : 0.83)) - 7,
        y: Math.round(h * (isPortrait ? 0.075 : 0.22)) - 7,
      };

      const pondY = baseY + 5;
      const pondHalfW = Math.round(w * (isPortrait ? 0.26 : 0.22));

      // Background pine trees framing both outer slopes
      const pines = [];
      const addPine = (x, kind) => {
        const sprite =
          kind === "large"
            ? window.SPRITES.pineLarge
            : window.SPRITES.pineSmall;
        const gy = this.getHillY(x + sprite.width * 0.5, baseY);
        pines.push({ x: Math.round(x), y: Math.round(gy - sprite.height + 2), kind });
      };

      if (leftX > 12) addPine(leftX - 11, "large");
      addPine(leftX + cottageW + 2, "small");
      if (rightX + cottageW + 4 < w - 8) addPine(rightX + cottageW + 1, "large");
      if (!isPortrait) {
        addPine(Math.round(w * 0.04), "small");
        addPine(Math.round(w * 0.94), "small");
        addPine(Math.round(w * 0.31), "small");
      }

      // Placed in the peaceful open sky below headlines & above the valley ridge
      const shortPortrait = isPortrait && window.innerHeight <= 680;
      const northStar = {
        x: Math.round(w * 0.5),
        y: Math.round(
          h * (isPortrait ? (shortPortrait ? 0.58 : 0.52) : 0.56)
        ),
      };

      this.layout = {
        baseY,
        leftCottage,
        rightCottage,
        xmasTree,
        moon,
        pondY,
        pondHalfW,
        pines,
        northStar,
      };
    }

    // Gentle valley curve: slightly elevated at left & right edges, dipping in the center
    getHillY(x, baseY) {
      const b = baseY !== undefined ? baseY : this.layout.baseY;
      const nx = x / this.w; // 0..1
      const dist = (nx - 0.5) * 2; // -1..1
      const valley = -(dist * dist) * 10;
      const softWave = Math.sin(nx * Math.PI * 3.1) * 1.4;
      return Math.round(b + valley + softWave + 5);
    }

    buildSkyCache() {
      const off = document.createElement("canvas");
      off.width = this.w;
      off.height = this.h;
      const octx = off.getContext("2d");

      const horizonEnd = Math.max(40, this.layout.baseY + 4);
      const bandCount = SKY_BANDS.length - 1;

      for (let y = 0; y < this.h; y++) {
        const t = clamp01(y / horizonEnd);
        const scaled = t * bandCount;
        const idx = Math.min(bandCount - 1, Math.floor(scaled));
        const frac = scaled - idx;

        const cA = SKY_BANDS[idx];
        const cB = SKY_BANDS[idx + 1];

        for (let x = 0; x < this.w; x++) {
          const threshold = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
          octx.fillStyle = frac > threshold ? cB : cA;
          octx.fillRect(x, y, 1, 1);
        }
      }
      this.skyCache = off;
    }

    seedStars() {
      const count = Math.round((this.w * this.h) / 520);
      this.stars = [];
      for (let i = 0; i < count; i++) {
        const y = Math.floor(Math.random() * (this.layout.baseY - 12));
        this.stars.push({
          x: Math.floor(Math.random() * this.w),
          y,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 1.8,
          bright: Math.random() < 0.24,
          cross: Math.random() < 0.08,
        });
      }
    }

    seedSnow() {
      const count = this.reducedMotion
        ? Math.round(this.w / 10)
        : Math.round((this.w * this.h) / 680);
      this.snow = [];
      for (let i = 0; i < count; i++) {
        const depth = Math.random();
        this.snow.push({
          x: Math.random() * this.w,
          y: Math.random() * this.h,
          speedY: 4 + depth * 11,
          speedX: -2 + Math.random() * 4,
          sway: Math.random() * Math.PI * 2,
          depth,
        });
      }
    }

    setScene(index) {
      this.scene = index;
      this.sceneTime = 0;

      if (index === 0 || index === 1) {
        this.treeLitProgress = 0;
        this.treeChimeFired = false;
        this.rockets = [];
        this.sparks = [];
        this.burstFlashes = [];
        this.pondReflections = [];
        this.embers = [];
      } else if (index >= 2) {
        this.treeLitProgress = 1;
      }

      if (index === 3) {
        // Welcome New Year with an immediate gentle pair framing both sides of the headline
        this.nextFireworkIn = 0.55;
        if (!this.reducedMotion) {
          const isPortrait = this.h > this.w;
          this.spawnFireworkAt(
            this.w * (isPortrait ? 0.26 : 0.22),
            this.h * (isPortrait ? 0.45 : 0.36)
          );
          this.spawnFireworkAt(
            this.w * (isPortrait ? 0.74 : 0.78),
            this.h * (isPortrait ? 0.41 : 0.32)
          );
        }
      }
    }

    handleTap(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * this.w;
      const y = ((clientY - rect.top) / rect.height) * this.h;

      // Always drop gentle golden sparkles where tapped
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
        const speed = 10 + Math.random() * 18;
        this.sparkles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4,
          life: 0.7 + Math.random() * 0.5,
          maxLife: 1.2,
          color: i % 2 === 0 ? "#fff6de" : "#ffdf8e",
        });
      }

      if (this.scene >= 3 && y < this.layout.baseY - 12 && !this.reducedMotion) {
        this.spawnFireworkAt(x, y);
        window.MUSIC_BOX?.playFireworkPop();
      } else {
        window.MUSIC_BOX?.playSparkle();
      }
    }

    spawnFireworkAt(targetX, targetY) {
      const palette =
        FIREWORK_PALETTES[
          Math.floor(Math.random() * FIREWORK_PALETTES.length)
        ];
      this.rockets.push({
        x: targetX + (Math.random() - 0.5) * 14,
        y: this.layout.baseY + 2,
        targetX,
        targetY,
        vx: 0,
        vy: -58 - Math.random() * 16,
        palette,
        trail: [],
      });
    }

    explodeFirework(x, y, palette) {
      const count = 34 + Math.floor(Math.random() * 14);
      const speedScale = 0.95 + Math.random() * 0.35;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const ring = i % 3 === 0 ? 0.58 : i % 5 === 0 ? 0.8 : 1.05;
        const spd = (24 + Math.random() * 26) * speedScale * ring;
        const color =
          i % 4 === 0 ? palette[0] : i % 2 === 0 ? palette[1] : palette[2];
        const life = 1.45 + Math.random() * 0.95;
        this.sparks.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          life,
          maxLife: life,
          color,
          big: i % 6 === 0,
        });
      }

      this.burstFlashes.push({
        x,
        y,
        color: palette[0],
        glow: palette[1],
        life: 0.34,
        maxLife: 0.34,
      });

      this.pondReflections.push({
        x,
        color: palette[1],
        life: 1.8,
        maxLife: 1.8,
      });

      // Soft warm reflection tint across both roofs & pond
      const [r, g, b] = hexToRgb(palette[1]);
      this.lightTint = { r, g, b, a: 0.28 };
      window.MUSIC_BOX?.playFireworkPop();
    }

    getLanternPosition() {
      const { leftCottage, rightCottage, xmasTree, northStar } = this.layout;
      const startX = leftCottage.winX + 2;
      const startY = leftCottage.winY - 4;
      const endX = xmasTree.x + 5;
      const endY = rightCottage.y - 6;

      if (this.scene === 1) {
        // Gentle pause before release so both cottages "wake" first
        const delay = 1.8;
        const travel = 8.4;
        if (this.sceneTime < delay) return null;

        const u = clamp01((this.sceneTime - delay) / travel);
        const eased = easeInOutSine(u);
        const x = startX + (endX - startX) * eased;
        const arcHeight = Math.min(48, this.h * 0.24);
        const y =
          startY +
          (endY - startY) * eased -
          Math.sin(Math.PI * eased) * arcHeight +
          Math.sin(this.time * 2.4) * 1.4;
        return { x, y, u, arrived: u >= 1 };
      }

      if (this.scene === 2) {
        // Rise gracefully from her cottage to the center North Star
        const u = clamp01(this.sceneTime / 5.5);
        const eased = easeInOutSine(u);
        const x = endX + (northStar.x - endX) * eased;
        const y = endY + (northStar.y - endY) * eased;
        return { x, y, u, starMorph: clamp01((u - 0.65) / 0.35) };
      }

      return null;
    }

    update(dt) {
      this.time += dt;
      this.sceneTime += dt;

      // Decay roof/pond firework reflection tint
      if (this.lightTint.a > 0) {
        this.lightTint.a = Math.max(0, this.lightTint.a - dt * 0.26);
      }

      // Snowfall (calmer in Scene 2 & reduced motion)
      const snowFactor = this.reducedMotion ? 0 : this.scene === 2 ? 0.55 : 1;
      for (const flake of this.snow) {
        flake.y += flake.speedY * snowFactor * dt;
        flake.x +=
          (flake.speedX + Math.sin(this.time * 0.9 + flake.sway) * 2.8) *
          snowFactor *
          dt;
        if (flake.y > this.h + 2) {
          flake.y = -2;
          flake.x = Math.random() * this.w;
        }
        if (flake.x < -2) flake.x = this.w + 2;
        if (flake.x > this.w + 2) flake.x = -2;
      }

      // Chimney smoke puffs once cottages are lit
      if (this.scene >= 1 && !this.reducedMotion && Math.random() < dt * 2.4) {
        const pick = Math.random() < 0.5 ? this.layout.leftCottage : this.layout.rightCottage;
        this.smoke.push({
          x: pick.chimneyX + (Math.random() - 0.5),
          y: pick.chimneyY - 1,
          vx: 1.5 + Math.random() * 2.2,
          vy: -5 - Math.random() * 3,
          life: 0,
          maxLife: 3.4 + Math.random() * 1.4,
        });
      }
      for (let i = this.smoke.length - 1; i >= 0; i--) {
        const s = this.smoke[i];
        s.life += dt;
        s.x += (s.vx + Math.sin(this.time + i) * 1.1) * dt;
        s.y += s.vy * dt;
        if (s.life >= s.maxLife) this.smoke.splice(i, 1);
      }

      // Lantern arrival lights her Christmas tree
      const lantern = this.getLanternPosition();
      if (this.scene === 1 && lantern) {
        if (lantern.arrived) {
          if (!this.treeChimeFired) {
            this.treeChimeFired = true;
            window.MUSIC_BOX?.playChime();
            // Gentle arrival halo of golden sparkles
            for (let i = 0; i < 16; i++) {
              const a = (Math.PI * 2 * i) / 16;
              this.sparkles.push({
                x: lantern.x,
                y: lantern.y + 4,
                vx: Math.cos(a) * (10 + Math.random() * 12),
                vy: Math.sin(a) * (8 + Math.random() * 10),
                life: 1.1 + Math.random() * 0.4,
                maxLife: 1.5,
                color: i % 2 === 0 ? "#ffdf8e" : "#fff6de",
              });
            }
          }
          this.treeLitProgress = Math.min(1, this.treeLitProgress + dt * 0.9);
        } else if (!this.reducedMotion && Math.random() < dt * 11) {
          this.embers.push({
            x: lantern.x + (Math.random() - 0.5) * 2,
            y: lantern.y + 3,
            vx: (Math.random() - 0.5) * 3,
            vy: 3 + Math.random() * 4,
            life: 0.7 + Math.random() * 0.7,
            maxLife: 1.4,
            color: Math.random() < 0.5 ? "#ffdf8e" : "#f29f4b",
          });
        }
      }

      for (let i = this.embers.length - 1; i >= 0; i--) {
        const e = this.embers[i];
        e.life -= dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.life <= 0) this.embers.splice(i, 1);
      }

      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const p = this.sparkles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 18 * dt;
        p.vx *= 0.96;
        if (p.life <= 0) this.sparkles.splice(i, 1);
      }

      // Romantic paced fireworks in Scene 3 (and calmer background in Scene 4)
      if (this.scene >= 3 && !this.reducedMotion) {
        this.nextFireworkIn -= dt;
        if (this.nextFireworkIn <= 0) {
          const isPortrait = this.h > this.w;
          const tx = this.w * (0.18 + Math.random() * 0.64);
          const ty =
            this.h *
            (isPortrait
              ? 0.38 + Math.random() * 0.24
              : 0.26 + Math.random() * 0.28);
          this.spawnFireworkAt(tx, ty);
          this.nextFireworkIn =
            this.scene === 3
              ? 0.95 + Math.random() * 0.85
              : 1.9 + Math.random() * 1.4;
        }
      }

      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        const dx = r.targetX - r.x;
        const dy = r.targetY - r.y;
        r.x += dx * Math.min(1, dt * 3.5);
        r.y += r.vy * dt;

        if (r.y <= r.targetY || Math.abs(dy) < 3) {
          this.explodeFirework(r.x, r.y, r.palette);
          this.rockets.splice(i, 1);
        }
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life -= dt;
        sp.prevX = sp.x;
        sp.prevY = sp.y;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.962;
        sp.vy = sp.vy * 0.962 + 12 * dt;
        if (sp.life <= 0) this.sparks.splice(i, 1);
      }

      for (let i = this.burstFlashes.length - 1; i >= 0; i--) {
        this.burstFlashes[i].life -= dt;
        if (this.burstFlashes[i].life <= 0) this.burstFlashes.splice(i, 1);
      }

      for (let i = this.pondReflections.length - 1; i >= 0; i--) {
        this.pondReflections[i].life -= dt;
        if (this.pondReflections[i].life <= 0) this.pondReflections.splice(i, 1);
      }
    }

    draw() {
      const ctx = this.ctx;
      const { w, h } = this;

      // 1. Pre-rendered Bayer-dithered sky
      if (this.skyCache) {
        ctx.drawImage(this.skyCache, 0, 0);
      }

      // 2. Gentle pixel aurora ribbon in Scene 2 → softly fading in Scene 3+
      if (this.scene >= 2) {
        const alphaBase =
          this.scene === 2
            ? clamp01(this.sceneTime / 2.2) * 0.36
            : 0.14;
        this.drawAurora(ctx, alphaBase);
      }

      // 3. Twinkling stars
      for (const st of this.stars) {
        const twinkle =
          Math.sin(this.time * st.speed + st.phase) * 0.5 + 0.5;
        if (twinkle < 0.22 && !st.bright) continue;
        ctx.fillStyle = st.bright ? "#fff6de" : "#9db3de";
        ctx.globalAlpha = st.bright ? 0.55 + twinkle * 0.45 : 0.3 + twinkle * 0.55;
        ctx.fillRect(st.x, st.y, 1, 1);
        if (st.cross && twinkle > 0.72) {
          ctx.globalAlpha = (twinkle - 0.7) * 1.4;
          ctx.fillRect(st.x - 1, st.y, 1, 1);
          ctx.fillRect(st.x + 1, st.y, 1, 1);
          ctx.fillRect(st.x, st.y - 1, 1, 1);
          ctx.fillRect(st.x, st.y + 1, 1, 1);
        }
      }
      ctx.globalAlpha = 1;

      // 4. Crescent moon & soft dither halo
      this.drawMoon(ctx);

      // 5. Constellation bridge & North Star (Scene 2+)
      if (this.scene >= 2) {
        const strength =
          this.scene === 2
            ? clamp01((this.sceneTime - 2.6) / 2.8)
            : 0.85;
        this.drawNorthStarBridge(ctx, strength);
      }

      // 6. Fireworks behind far hills / sky
      this.drawFireworks(ctx);

      // 7. Far mountains, mid hills, foreground valley & curved frozen pond
      this.drawLandscape(ctx);

      // 8. Soft firework color reflection ripples across the pond
      this.drawPondReflections(ctx);

      // 9. Pines & both cottages
      this.drawPinesAndCottages(ctx);

      // 10. Chimney smoke puffs
      for (const s of this.smoke) {
        const p = s.life / s.maxLife;
        ctx.fillStyle = "#b7c6e0";
        ctx.globalAlpha = (1 - p) * 0.34;
        const size = p > 0.45 ? 2 : 1;
        ctx.fillRect(Math.floor(s.x), Math.floor(s.y), size, size);
      }
      ctx.globalAlpha = 1;

      // 11. Drifting lantern & reflection on snow/pond
      const lantern = this.getLanternPosition();
      if (lantern) {
        this.drawLantern(ctx, lantern);
      }

      // 12. Embers & tap sparkles
      for (const e of this.embers) {
        ctx.fillStyle = e.color;
        ctx.globalAlpha = clamp01(e.life / e.maxLife);
        ctx.fillRect(Math.floor(e.x), Math.floor(e.y), 1, 1);
      }
      for (const sp of this.sparkles) {
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = clamp01(sp.life / sp.maxLife);
        ctx.fillRect(Math.floor(sp.x), Math.floor(sp.y), 1, 1);
      }
      ctx.globalAlpha = 1;

      // 13. Parallax snowfall in foreground
      for (const flake of this.snow) {
        ctx.fillStyle = flake.depth > 0.68 ? "#e8f0fc" : "#9db3d6";
        ctx.globalAlpha = flake.depth > 0.68 ? 0.88 : 0.5;
        ctx.fillRect(Math.floor(flake.x), Math.floor(flake.y), 1, 1);
      }
      ctx.globalAlpha = 1;
    }

    drawAurora(ctx, maxAlpha) {
      const { w } = this;
      const baseLine = Math.round(this.layout.baseY * 0.42);
      const colors = ["#4d9fa8", "#6ec2bf", "#8f8bc9"];

      for (let x = 0; x < w; x += 2) {
        const nx = x / w;
        const edgeFade = Math.sin(nx * Math.PI);
        const wave =
          Math.sin(nx * 5.2 + this.time * 0.35) * 8 +
          Math.cos(nx * 3.1 - this.time * 0.22) * 5;
        const colH = 8 + Math.round(edgeFade * 14);
        const topY = Math.round(baseLine + wave);

        for (let dy = 0; dy < colH; dy += 2) {
          const vFade = 1 - dy / colH;
          ctx.fillStyle = colors[(dy >> 2) % colors.length];
          ctx.globalAlpha = maxAlpha * edgeFade * vFade * 0.72;
          ctx.fillRect(x, topY + dy, 2, 2);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Cached circular pixel halo stamp (1 drawImage call instead of hundreds of fillRects)
    getGlowSprite(radius, color) {
      const rInt = Math.max(2, Math.round(radius));
      const key = `${rInt}:${color}`;
      const cached = this.glowCache.get(key);
      if (cached) return cached;

      const size = rInt * 2 + 1;
      const off = document.createElement("canvas");
      off.width = size;
      off.height = size;
      const octx = off.getContext("2d");
      const rSq = rInt * rInt;

      octx.fillStyle = color;
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          const dSq = dx * dx + dy * dy;
          if (dSq > rSq) continue;
          const falloff = 1 - Math.sqrt(dSq) / rInt;
          const a = falloff * falloff;
          if (a < 0.04) continue;
          octx.globalAlpha = a;
          octx.fillRect(rInt + dx, rInt + dy, 1, 1);
        }
      }
      this.glowCache.set(key, off);
      return off;
    }

    drawPixelGlow(ctx, cx, cy, radius, color, peakAlpha) {
      if (peakAlpha <= 0.01) return;
      const sprite = this.getGlowSprite(radius, color);
      const rInt = (sprite.width - 1) >> 1;
      ctx.globalAlpha = Math.min(1, peakAlpha);
      ctx.drawImage(sprite, Math.round(cx) - rInt, Math.round(cy) - rInt);
      ctx.globalAlpha = 1;
    }

    getPondBounds(y) {
      const { pondY, pondHalfW } = this.layout;
      const t = clamp01((y - pondY) / Math.max(1, this.h - pondY));
      // Organic curved bay: narrow cove at far shore, widening gracefully toward viewer
      const curve = 0.55 + 0.55 * Math.sin(t * Math.PI * 0.72) + Math.sin(y * 0.19) * 0.05;
      const half = Math.round(pondHalfW * curve);
      const cx = Math.round(this.w * 0.5);
      return { left: cx - half, right: cx + half };
    }

    drawMoon(ctx) {
      const { x, y } = this.layout.moon;
      const cx = x + 7;
      const cy = y + 7;

      // Crisp stepped pixel glow without harsh edges
      this.drawPixelGlow(ctx, cx, cy, 20, "#a8bce6", 0.12);
      this.drawPixelGlow(ctx, cx, cy, 12, "#fff6de", 0.14);

      ctx.drawImage(window.SPRITES.moon, x, y);
    }

    drawNorthStarBridge(ctx, strength) {
      const { northStar, leftCottage, rightCottage } = this.layout;
      if (strength <= 0.02) return;

      const pulse = Math.sin(this.time * 2.1) * 0.18 + 0.82;
      const sx = northStar.x;
      const sy = northStar.y;

      // Subtle glowing star-dots arcing between both cottages and the North Star
      const steps = 6;
      ctx.fillStyle = "#ffe6a8";
      for (let i = 1; i < steps; i++) {
        const u = i / steps;
        const lx = Math.round(
          leftCottage.winX + (sx - leftCottage.winX) * u
        );
        const ly = Math.round(
          leftCottage.y - 8 + (sy - (leftCottage.y - 8)) * u - Math.sin(u * Math.PI) * 10
        );
        const rx = Math.round(
          rightCottage.winX + (sx - rightCottage.winX) * u
        );
        const ry = Math.round(
          rightCottage.y - 8 + (sy - (rightCottage.y - 8)) * u - Math.sin(u * Math.PI) * 10
        );
        const tw = (Math.sin(this.time * 2.6 + i * 1.3) * 0.5 + 0.5) * 0.45;
        ctx.globalAlpha = strength * (0.14 + tw);
        ctx.fillRect(lx, ly, 1, 1);
        ctx.fillRect(rx, ry, 1, 1);
      }

      // Soft circular pixel glow (zero square box)
      this.drawPixelGlow(ctx, sx, sy, 8, "#ffdf8e", strength * pulse * 0.28);

      ctx.globalAlpha = strength * pulse;
      ctx.fillStyle = "#fff6de";
      ctx.fillRect(sx, sy - 4, 1, 9);
      ctx.fillRect(sx - 4, sy, 9, 1);
      ctx.fillStyle = "#ffdf8e";
      ctx.fillRect(sx - 1, sy - 1, 3, 3);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(sx, sy, 1, 1);
      ctx.globalAlpha = 1;
    }

    drawLandscape(ctx) {
      const { w, h } = this;
      const { baseY, pondY, moon } = this.layout;

      // Far mountain ridge
      ctx.fillStyle = "#141f3a";
      for (let x = 0; x < w; x++) {
        const nx = x / w;
        const ridgeY = Math.round(
          baseY -
            14 -
            Math.abs(Math.sin(nx * Math.PI * 2.4 + 0.4)) * 12 -
            Math.sin(nx * Math.PI * 6.0) * 3
        );
        ctx.fillRect(x, ridgeY, 1, h - ridgeY);
      }

      // Mid snowy hills with gentle thin highlight lip
      for (let x = 0; x < w; x++) {
        const nx = x / w;
        const midY = Math.round(
          baseY - 4 - Math.sin(nx * Math.PI * 2.1 + 1.1) * 5 - Math.cos(nx * Math.PI * 4.2) * 2
        );
        ctx.fillStyle = "#1f304f";
        ctx.fillRect(x, midY, 1, h - midY);
        ctx.fillStyle = "#485e87";
        ctx.fillRect(x, midY, 1, 1);
      }

      // Foreground snowy valley where cottages sit
      for (let x = 0; x < w; x++) {
        const gy = this.getHillY(x, baseY);
        ctx.fillStyle = "#2b3d61";
        ctx.fillRect(x, gy, 1, h - gy);
        ctx.fillStyle = "#9fb3d6";
        ctx.fillRect(x, gy, 1, 2);
        ctx.fillStyle = "#dce6f5";
        ctx.fillRect(x, gy, 1, 1);
      }

      // Organic curved frozen moonlit pond in the valley center
      for (let y = pondY; y < h; y++) {
        const { left, right } = this.getPondBounds(y);
        const span = Math.max(0, right - left);
        if (span <= 0) continue;

        ctx.fillStyle = y === pondY ? "#314873" : "#182847";
        ctx.fillRect(left, y, span, 1);

        // Crisp snowy shoreline lip softening the edge into the banks
        ctx.fillStyle = "#7c94bd";
        ctx.fillRect(left - 1, y, 2, 1);
        ctx.fillRect(right - 1, y, 2, 1);
        if (y % 2 === 0) {
          ctx.fillStyle = "#b8cbe8";
          ctx.fillRect(left - 2, y, 1, 1);
          ctx.fillRect(right + 1, y, 1, 1);
        }
      }

      // Subtle moonlight shimmer lines on water
      for (let ry = pondY + 2; ry < h - 3; ry += 3) {
        const { left, right } = this.getPondBounds(ry);
        const moonRefX = Math.max(left + 4, Math.min(right - 6, moon.x + 7));
        const drift = Math.round(Math.sin(this.time * 1.4 + ry * 0.5) * 2);
        const rw = Math.max(2, 7 - Math.floor((ry - pondY) / 5));
        ctx.fillStyle = "#b8cbe8";
        ctx.globalAlpha = 0.28;
        ctx.fillRect(moonRefX + drift - Math.floor(rw / 2), ry, rw, 1);
      }
      ctx.globalAlpha = 1;
    }

    drawPondReflections(ctx) {
      const { pondY } = this.layout;

      for (const ref of this.pondReflections) {
        const ratio = clamp01(ref.life / ref.maxLife);
        ctx.fillStyle = ref.color;
        for (let ry = pondY + 2; ry < this.h - 2; ry += 2) {
          const { left, right } = this.getPondBounds(ry);
          const rx = Math.round(ref.x);
          if (rx < left + 2 || rx > right - 2) continue;
          const vFade = 1 - (ry - pondY) / Math.max(1, this.h - pondY);
          const drift = Math.round(Math.sin(this.time * 3.5 + ry * 0.7) * 2);
          const rw = Math.max(2, Math.round((3 + vFade * 6) * ratio));
          ctx.globalAlpha = ratio * vFade * 0.42;
          ctx.fillRect(
            Math.max(left + 1, rx + drift - Math.floor(rw / 2)),
            ry,
            Math.min(rw, right - left - 2),
            1
          );
        }
      }
      ctx.globalAlpha = 1;
    }

    drawPinesAndCottages(ctx) {
      const { pines, leftCottage, rightCottage, xmasTree } = this.layout;
      const lit = this.scene >= 1;

      const flicker = 0.9 + Math.sin(this.time * 5.2) * 0.05 + Math.sin(this.time * 11.7) * 0.03;

      for (const pine of pines) {
        const sp =
          pine.kind === "large"
            ? window.SPRITES.pineLarge
            : window.SPRITES.pineSmall;
        ctx.drawImage(sp, pine.x, pine.y);
      }

      // Draw cottages (dim pilot glow on opening screen, warm awake glow after Open)
      ctx.drawImage(
        lit ? window.SPRITES.cottageLeft : window.SPRITES.cottageLeftDim,
        leftCottage.x,
        leftCottage.y
      );
      ctx.drawImage(
        lit ? window.SPRITES.cottageRight : window.SPRITES.cottageRightDim,
        rightCottage.x,
        rightCottage.y
      );

      // Soft circular warm window glow spilling naturally across the snow
      const glowPower = lit ? flicker : 0.35;
      this.drawPixelGlow(ctx, leftCottage.winX + 1, leftCottage.winY + 1, 9, "#f29f4b", 0.24 * glowPower);
      this.drawPixelGlow(ctx, rightCottage.winX + 1, rightCottage.winY + 1, 9, "#f29f4b", 0.24 * glowPower);

      // Subtle firework roof rim-light across BOTH cottages simultaneously
      if (this.lightTint.a > 0.02) {
        const { r, g, b, a } = this.lightTint;
        ctx.fillStyle = `rgba(${r},${g},${b},${(a * 0.85).toFixed(3)})`;
        ctx.fillRect(leftCottage.x + 2, leftCottage.y + 6, 18, 1);
        ctx.fillRect(rightCottage.x + 4, rightCottage.y + 6, 18, 1);
      }

      // Her special Christmas tree beside the right cottage
      ctx.drawImage(window.SPRITES.xmasTree, xmasTree.x, xmasTree.y);

      if (this.treeLitProgress > 0.02) {
        // Tree star topper with clean circular pixel halo (no square box)
        const starAlpha = this.treeLitProgress * (0.8 + Math.sin(this.time * 3.1) * 0.2);
        this.drawPixelGlow(ctx, xmasTree.x + 5, xmasTree.y, 4, "#ffdf8e", starAlpha * 0.42);
        ctx.globalAlpha = starAlpha;
        ctx.fillStyle = "#fff6de";
        ctx.fillRect(xmasTree.x + 5, xmasTree.y - 1, 1, 3);
        ctx.fillRect(xmasTree.x + 4, xmasTree.y, 3, 1);

        // Warm twinkling ornaments
        for (let i = 0; i < TREE_LIGHTS.length; i++) {
          const l = TREE_LIGHTS[i];
          const tw = Math.sin(this.time * 2.8 + i * 1.4) * 0.35 + 0.65;
          ctx.fillStyle = l.color;
          ctx.globalAlpha = this.treeLitProgress * tw;
          ctx.fillRect(xmasTree.x + l.dx, xmasTree.y + l.dy, 1, 1);
        }
        ctx.globalAlpha = 1;
      }
    }

    drawLantern(ctx, lantern) {
      const lx = Math.round(lantern.x);
      const ly = Math.round(lantern.y);
      const fade = lantern.starMorph ? 1 - lantern.starMorph : 1;

      if (fade > 0.02) {
        // Smooth circular pixel glow around the drifting lantern
        this.drawPixelGlow(ctx, lx, ly, 9, "#f29f4b", fade * 0.26);
        this.drawPixelGlow(ctx, lx, ly, 5, "#ffdf8e", fade * 0.34);

        ctx.globalAlpha = fade;
        ctx.drawImage(window.SPRITES.lantern, lx - 2, ly - 3);
      }

      // Faint warm reflection sliding across the valley snow/pond directly below
      const refY = Math.max(this.layout.pondY + 2, this.getHillY(lx) + 3);
      ctx.fillStyle = "#ffdf8e";
      ctx.globalAlpha = fade * 0.32;
      const rw = 3 + Math.round(Math.sin(this.time * 3) * 1);
      ctx.fillRect(lx - Math.floor(rw / 2), refY, rw, 1);
      ctx.globalAlpha = 1;
    }

    drawFireworks(ctx) {
      for (const f of this.burstFlashes) {
        const r = f.life / f.maxLife;
        this.drawPixelGlow(ctx, Math.round(f.x), Math.round(f.y), 11 * r + 3, f.glow, 0.38 * r);
        ctx.fillStyle = f.color;
        ctx.globalAlpha = r;
        ctx.fillRect(Math.round(f.x) - 1, Math.round(f.y) - 1, 3, 3);
      }
      ctx.globalAlpha = 1;

      for (const r of this.rockets) {
        for (let i = 0; i < r.trail.length; i++) {
          const pt = r.trail[i];
          ctx.fillStyle = "#ffe6a8";
          ctx.globalAlpha = ((i + 1) / (r.trail.length + 2)) * 0.78;
          ctx.fillRect(Math.floor(pt.x), Math.floor(pt.y), 1, 1);
        }
        ctx.fillStyle = "#fff7e8";
        ctx.globalAlpha = 1;
        ctx.fillRect(Math.floor(r.x), Math.floor(r.y), 1, 1);
      }

      for (const sp of this.sparks) {
        const ratio = clamp01(sp.life / sp.maxLife);
        // Subtle ember tail behind each star spark
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = ratio * 0.36;
        ctx.fillRect(Math.floor(sp.prevX), Math.floor(sp.prevY), 1, 1);

        ctx.globalAlpha = ratio * (0.78 + Math.sin(this.time * 24 + sp.x) * 0.22);
        const size = sp.big && ratio > 0.45 ? 2 : 1;
        ctx.fillRect(Math.floor(sp.x), Math.floor(sp.y), size, size);
      }
      ctx.globalAlpha = 1;
    }
  }

  window.WinterScene = WinterScene;
})();
