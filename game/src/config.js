// Lullock — tuning constants. One place for every number the session runs on,
// so the feel (slow, dimming, quieting) can be tuned without touching logic.
// Plain classic script (no modules): the page must open by double-clicking
// index.html, and browsers block ES modules from file:// pages.

(function () {
  window.Lullock = window.Lullock || {};
  window.Lullock.CONFIG = {
    // The puzzle: the moon starts this far (degrees) from its socket and the
    // player turns it home. A wide start makes a long, unhurried session.
    startAngleDeg: -137,

    // How fast the piece is ever allowed to turn (degrees per second). The drag
    // asks for more; the piece answers slowly. This cap is the calm.
    maxTurnDegPerSecond: 26,

    // How quickly the piece catches up to where the drag points (per second).
    // Low = heavy, sleepy, moon-like.
    turnEasePerSecond: 2.2,

    // Drag sensitivity: degrees of turn per pixel of horizontal drag.
    dragDegPerPixel: 0.32,

    // Keyboard nudge per press, degrees.
    keyNudgeDeg: 2.5,

    // Within this many degrees of home the moon settles on its own.
    settleWithinDeg: 6,

    // Seconds the settling glow takes to ease the moon into its socket.
    settleSeconds: 1.4,

    // Dimming: the dusk veil's opacity at progress 0 and at progress 1.
    // The scene never goes black — it deepens, and the stars come out.
    dimFrom: 0.0,
    dimTo: 0.52,

    // Quieting: the lullaby's master gain at progress 0 and at progress 1.
    // It never goes silent — it thins to a whisper under the breathing.
    gainFrom: 0.5,
    gainTo: 0.06,

    // The three caption lines, shown as the night deepens.
    captions: [
      'Turn the moon home…',
      'The evening settles…',
      'Almost asleep…',
    ],

    // The lullaby: an original eight-note phrase, C major, music-box slow.
    // Frequencies in Hz; each note rings for about a second and a half.
    melodyHz: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0],
    noteEveryMs: 950,
    noteDecaySeconds: 2.4,

    // The low pad under the melody: two warm sines, barely there.
    padHz: [130.81, 196.0],
    padGain: 0.05,

    // The closing breath: inhale, hold, exhale — three slow cycles.
    breathInSeconds: 4,
    breathHoldSeconds: 2,
    breathOutSeconds: 6,
    breathCycles: 3,

    // Breath tone: a soft sine that rises as you breathe in, falls as you
    // breathe out. Kept very quiet; it is a guide, not a sound.
    breathToneFromHz: 196.0,
    breathToneToHz: 293.66,
    breathToneGain: 0.05,
  };
})();
