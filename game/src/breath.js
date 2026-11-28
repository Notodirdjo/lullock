// Lullock — the closing breathing cue. After the moon settles, the session
// ends the way a bedtime should: three slow breaths. A soft glowing circle
// grows as you breathe in, holds, and shrinks as you breathe out, with the
// words to match. No counting, no timer shown — just the circle and the
// breath. When the third breath ends, the night says goodnight.

(function () {
  var Lullock = window.Lullock || (window.Lullock = {});
  var CONFIG = Lullock.CONFIG;

  Lullock.BREATH_PHASES = [
    { key: 'in', label: 'Breathe in…', seconds: CONFIG.breathInSeconds },
    { key: 'hold', label: 'Hold…', seconds: CONFIG.breathHoldSeconds },
    { key: 'out', label: 'Breathe out…', seconds: CONFIG.breathOutSeconds },
  ];

  Lullock.BreathingCue = class BreathingCue {
    constructor(circleEl, labelEl, countEl) {
      this.circleEl = circleEl;
      this.labelEl = labelEl;
      this.countEl = countEl;
      this.running = false;
      this.cycle = 0; // 0-based breath number
      this.phaseIndex = 0;
      this.phaseElapsed = 0;
      this.onDone = null; // called once, after the last breath out
      this.onTone = null; // (on, phase) — drives the breath tone in audio.js
    }

    start() {
      this.running = true;
      this.cycle = 0;
      this.phaseIndex = 0;
      this.phaseElapsed = 0;
      this.render(0);
      if (typeof this.onTone === 'function') this.onTone(true, 0);
    }

    stop() {
      this.running = false;
      if (typeof this.onTone === 'function') this.onTone(false, 0);
    }

    // One animation frame. Returns the circle's current scale for tests.
    tick(dtSeconds) {
      if (!this.running) return 1;
      this.phaseElapsed += dtSeconds;
      var phase = Lullock.BREATH_PHASES[this.phaseIndex];
      if (this.phaseElapsed >= phase.seconds) {
        this.phaseElapsed = 0;
        this.phaseIndex += 1;
        if (this.phaseIndex >= Lullock.BREATH_PHASES.length) {
          this.phaseIndex = 0;
          this.cycle += 1;
          if (this.cycle >= CONFIG.breathCycles) {
            this.running = false;
            if (typeof this.onTone === 'function') this.onTone(false, 0);
            if (typeof this.onDone === 'function') this.onDone();
            return 1;
          }
        }
        this.render(0);
      }
      return this.render(this.phaseElapsed / phase.seconds);
    }

    // Draws one frame of the current phase. `t` is 0..1 through the phase.
    // The circle breathes: it grows on the inhale, rests on the hold, and
    // shrinks on the exhale. Returns its scale.
    render(t) {
      var phase = Lullock.BREATH_PHASES[this.phaseIndex];
      var scale;
      var tonePhase;
      if (phase.key === 'in') {
        // Ease out: a slow, full inhale.
        scale = 0.82 + 0.36 * (1 - (1 - t) * (1 - t));
        tonePhase = t;
      } else if (phase.key === 'hold') {
        scale = 1.18;
        tonePhase = 1;
      } else {
        // Ease in-out: a long, letting-go exhale.
        scale = 1.18 - 0.36 * (t * t * (3 - 2 * t));
        tonePhase = 1 - t;
      }
      this.circleEl.style.transform =
        'translate(-50%, -50%) scale(' + scale.toFixed(3) + ')';
      this.labelEl.textContent = phase.label;
      this.countEl.textContent = 'Breath ' + (this.cycle + 1) + ' of ' + CONFIG.breathCycles;
      if (typeof this.onTone === 'function' && this.running) {
        this.onTone(true, tonePhase);
      }
      return scale;
    }
  };
})();
