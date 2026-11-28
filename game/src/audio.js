// Lullock — sound. Everything is synthesised live with WebAudio: an original
// music-box lullaby over a low warm pad, a soft chime when the moon settles,
// and a breath tone that rises and falls with the closing breathing cue.
// No audio files, no network. Audio starts only on the player's first
// gesture (the Begin button), as browsers require.

(function () {
  var Lullock = window.Lullock || (window.Lullock = {});
  var CONFIG = Lullock.CONFIG;

  Lullock.Lullaby = class Lullaby {
    constructor() {
      this.context = null; // created on first user gesture
      this.master = null; // master gain — this is what quiets as night deepens
      this.padGain = null;
      this.melodyTimer = null;
      this.melodyStep = 0;
      this.started = false;
      this.muted = false;
      this.savedGain = CONFIG.gainFrom;
      this.breathOsc = null;
      this.breathGain = null;
    }

    // Call from a click / key gesture. Safe to call twice.
    start() {
      if (this.started) return;
      try {
        var AudioContext = window.AudioContext || window.webkitAudioContext;
        this.context = new AudioContext();
      } catch (err) {
        this.context = null; // no audio on this machine: the session still plays
        return;
      }
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : CONFIG.gainFrom;
      this.master.connect(this.context.destination);
      this.startPad();
      this.startMelody();
      this.started = true;
    }

    // The pad: two low sines, detuned a hair, breathing almost inaudibly.
    startPad() {
      this.padGain = this.context.createGain();
      this.padGain.gain.value = CONFIG.padGain;
      this.padGain.connect(this.master);
      for (var i = 0; i < CONFIG.padHz.length; i += 1) {
        var osc = this.context.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = CONFIG.padHz[i];
        osc.connect(this.padGain);
        osc.start();
      }
    }

    // The melody: one note at a time, each a sine with a soft harmonic,
    // fading slowly so the notes melt into each other.
    startMelody() {
      var self = this;
      var playNote = function () {
        if (!self.context) return;
        var hz = CONFIG.melodyHz[self.melodyStep % CONFIG.melodyHz.length];
        self.melodyStep += 1;
        var now = self.context.currentTime;
        var gain = self.context.createGain();
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.5, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + CONFIG.noteDecaySeconds);
        gain.connect(self.master);
        var voice = self.context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = hz;
        voice.connect(gain);
        voice.start(now);
        voice.stop(now + CONFIG.noteDecaySeconds + 0.1);
        var shimmer = self.context.createOscillator();
        shimmer.type = 'sine';
        shimmer.frequency.value = hz * 2;
        var shimmerGain = self.context.createGain();
        shimmerGain.gain.value = 0.12;
        shimmer.connect(shimmerGain);
        shimmerGain.connect(gain);
        shimmer.start(now);
        shimmer.stop(now + CONFIG.noteDecaySeconds + 0.1);
      };
      playNote();
      this.melodyTimer = window.setInterval(playNote, CONFIG.noteEveryMs);
    }

    // Quieting: the master gain follows the session's progress, eased so the
    // volume never jumps. Called every frame with progress 0..1.
    setProgress(progress) {
      if (!this.context || !this.master) return;
      var target = CONFIG.gainFrom + (CONFIG.gainTo - CONFIG.gainFrom) * progress;
      this.savedGain = target;
      if (this.muted) return;
      this.master.gain.setTargetAtTime(target, this.context.currentTime, 0.6);
    }

    // Two soft bell notes when the moon finds its socket.
    chime() {
      if (!this.context || !this.master) return;
      var now = this.context.currentTime;
      var self = this;
      [880.0, 1318.51].forEach(function (hz, i) {
        var at = now + i * 0.35;
        var gain = self.context.createGain();
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(0.22, at + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 2.2);
        gain.connect(self.master);
        var bell = self.context.createOscillator();
        bell.type = 'sine';
        bell.frequency.value = hz;
        bell.connect(gain);
        bell.start(at);
        bell.stop(at + 2.3);
      });
    }

    // The breath tone: one long sine that glides up while you breathe in and
    // down while you breathe out. `phase` is 0..1 through inhale, or 1..0
    // through exhale; `on` starts and stops the tone.
    breathTone(on, phase) {
      if (!this.context || !this.master) return;
      if (on && !this.breathOsc) {
        this.breathOsc = this.context.createOscillator();
        this.breathOsc.type = 'sine';
        this.breathGain = this.context.createGain();
        this.breathGain.gain.value = 0;
        this.breathGain.gain.setTargetAtTime(
          CONFIG.breathToneGain,
          this.context.currentTime,
          0.8,
        );
        this.breathOsc.connect(this.breathGain);
        this.breathGain.connect(this.master);
        this.breathOsc.start();
      }
      if (!on && this.breathOsc) {
        var osc = this.breathOsc;
        var gain = this.breathGain;
        gain.gain.setTargetAtTime(0, this.context.currentTime, 0.5);
        window.setTimeout(function () {
          try {
            osc.stop();
          } catch (err) {
            // already stopped
          }
        }, 1200);
        this.breathOsc = null;
        this.breathGain = null;
        return;
      }
      if (this.breathOsc) {
        var hz =
          CONFIG.breathToneFromHz +
          (CONFIG.breathToneToHz - CONFIG.breathToneFromHz) * phase;
        this.breathOsc.frequency.setTargetAtTime(hz, this.context.currentTime, 0.4);
      }
    }

    // When the breathing cue ends, the lullaby rests too.
    stopMelody() {
      if (this.melodyTimer !== null) {
        window.clearInterval(this.melodyTimer);
        this.melodyTimer = null;
      }
      if (this.master && this.context) {
        this.master.gain.setTargetAtTime(0.0001, this.context.currentTime, 1.5);
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.master && this.context) {
        this.master.gain.setTargetAtTime(
          this.muted ? 0 : this.savedGain,
          this.context.currentTime,
          0.2,
        );
      }
      return this.muted;
    }
  };
})();
