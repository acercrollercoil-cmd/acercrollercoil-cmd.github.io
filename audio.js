/**
 * Gentle pure Web Audio music-box synthesizer & subtle SFX.
 * Zero external audio files required; unlocked only after a user gesture.
 */
(function () {
  const cfg = window.GREETING_CONFIG?.audio || {};
  const BASE_VOLUME = typeof cfg.volume === "number" ? cfg.volume : 0.28;

  // Tender music-box arpeggio loop (MIDI notes)
  // Fmaj7 -> Dm7 -> Bbmaj7 -> C6 (calm winter lullaby feel)
  const CHORD_LOOP = [
    [53, 60, 64, 69, 72, 69, 64, 60], // Fmaj7
    [50, 57, 60, 65, 69, 65, 60, 57], // Dm7
    [46, 53, 57, 62, 65, 62, 57, 53], // Bbmaj7
    [48, 55, 60, 64, 67, 69, 67, 64], // C6
  ];

  // Brighter upper melody notes introduced lightly in Scene 3/4
  const MELODY_HIGH = [
    77, null, 76, null, 72, null, null, null,
    74, null, 72, null, 69, null, null, null,
    74, null, 77, null, 79, null, 77, null,
    76, null, 72, null, 74, null, null, null,
  ];

  function midiToFreq(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  class MusicBox {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.muted = cfg.enabledByDefault === false;
      this.started = false;
      this.step = 0;
      this.timer = null;
      this.scene = 0;

      // Pause/resume cleanly when switching apps or locking a smartphone
      document.addEventListener("visibilitychange", () => {
        if (!this.started) return;
        if (document.hidden) {
          this.stopTimer();
        } else {
          this.startTimer();
          if (!this.muted && this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {});
          }
        }
      });
    }

    ensureContext() {
      if (this.ctx) return this.ctx;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      try {
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : BASE_VOLUME;

        // Soft warmth filter so sine/triangle never sounds harsh on phone speakers
        this.filter = this.ctx.createBiquadFilter();
        this.filter.type = "lowpass";
        this.filter.frequency.value = 2600;
        this.filter.Q.value = 0.6;

        this.master.connect(this.filter);
        this.filter.connect(this.ctx.destination);
      } catch (_err) {
        this.ctx = null;
        return null;
      }
      return this.ctx;
    }

    startTimer() {
      if (this.timer || document.hidden) return;
      const stepMs = 560;
      this.timer = window.setInterval(() => this.playStep(), stepMs);
    }

    stopTimer() {
      if (!this.timer) return;
      window.clearInterval(this.timer);
      this.timer = null;
    }

    start() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      if (this.started) {
        this.startTimer();
        return;
      }
      this.started = true;
      this.playStep();
      this.startTimer();
    }

    setScene(sceneIndex) {
      this.scene = sceneIndex;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (!this.muted && !this.started) {
        this.start();
      }
      if (this.ctx && this.master) {
        if (!this.muted && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(
          this.muted ? 0 : BASE_VOLUME,
          now,
          0.08
        );
      }
      return this.muted;
    }

    playBell(midiNote, gainAmt = 0.24, duration = 2.4) {
      if (!this.ctx || !this.master || this.muted) return;
      const now = this.ctx.currentTime;
      const freq = midiToFreq(midiNote);

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);

      // Gentle octave music-box overtone
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.value = 0.14;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainAmt, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      osc1.connect(env);
      osc2.connect(overtoneGain);
      overtoneGain.connect(env);
      env.connect(this.master);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    playStep() {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const totalSteps = CHORD_LOOP.length * 8;
      const s = this.step % totalSteps;
      const bar = Math.floor(s / 8);
      const beat = s % 8;

      const note = CHORD_LOOP[bar][beat];
      this.playBell(note, beat === 0 ? 0.22 : 0.13, beat === 0 ? 3.0 : 2.1);

      // Add gentle shimmering high melody once we reach New Year / letter
      if (this.scene >= 3) {
        const hi = MELODY_HIGH[s];
        if (hi) {
          this.playBell(hi, 0.16, 2.8);
        }
      }
      this.step += 1;
    }

    playChime() {
      if (!this.ctx || this.muted) return;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      // Warm ascending major-9th twinkle
      this.playBell(72, 0.16, 1.8);
      window.setTimeout(() => this.playBell(76, 0.15, 2.0), 110);
      window.setTimeout(() => this.playBell(79, 0.16, 2.4), 220);
      window.setTimeout(() => this.playBell(84, 0.12, 2.8), 340);
    }

    playSparkle() {
      if (!this.ctx || this.muted || this.ctx.state !== "running") return;
      const notes = [77, 79, 81, 84, 86];
      const pick = notes[Math.floor(Math.random() * notes.length)];
      this.playBell(pick, 0.08, 1.1);
    }

    playFireworkPop() {
      if (!this.ctx || this.muted || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      // Very soft warm muffled pop (never startling)
      osc.type = "sine";
      osc.frequency.setValueAtTime(160 + Math.random() * 60, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.09, now + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0005, now + 0.24);

      osc.connect(env);
      env.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.26);
    }
  }

  window.MUSIC_BOX = new MusicBox();
})();
