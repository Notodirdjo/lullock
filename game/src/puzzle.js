// Lullock — the puzzle piece. One crescent moon, drawn as inline SVG, that
// the player turns by dragging it (or with the arrow keys) until it fits the
// crescent socket drawn in the sky. The piece is heavy and slow on purpose:
// the drag asks, the moon answers at its own gentle pace, and it settles
// itself home when it is close enough.

(function () {
  var Lullock = window.Lullock || (window.Lullock = {});
  var CONFIG = Lullock.CONFIG;

  Lullock.MoonPuzzle = class MoonPuzzle {
    constructor(pieceEl, socketEl) {
      this.pieceEl = pieceEl; // the draggable moon
      this.socketEl = socketEl; // the hollow crescent it fits
      this.angle = CONFIG.startAngleDeg; // current rotation, degrees
      this.target = CONFIG.startAngleDeg; // where the drag is asking it to go
      this.dragging = false;
      this.lastPointerX = 0;
      this.settled = false;
      this.onSettle = null; // called once, when the moon finds its socket
      this.apply();
    }

    // How far from home, 0..1. 0 = at the start, 1 = home.
    progress() {
      var span = Math.abs(CONFIG.startAngleDeg);
      return Math.min(1, Math.max(0, 1 - Math.abs(this.angle) / span));
    }

    apply() {
      this.pieceEl.style.transform = 'rotate(' + this.angle.toFixed(2) + 'deg)';
      // The glow softens as the night deepens; the settle animation (CSS)
      // gives the moon its warm flare when it finds its socket.
      var glow = 1 - 0.35 * this.progress();
      this.pieceEl.style.setProperty('--moon-glow', glow.toFixed(2));
    }

    // One animation frame: ease toward the target, never faster than the cap.
    tick(dtSeconds) {
      if (this.settled) return;
      var maxStep = CONFIG.maxTurnDegPerSecond * dtSeconds;
      var diff = this.target - this.angle;
      // Take the short way around the circle.
      diff = ((diff + 180) % 360 + 360) % 360 - 180;
      var ease = 1 - Math.exp(-CONFIG.turnEasePerSecond * dtSeconds);
      var step = diff * ease;
      if (step > maxStep) step = maxStep;
      if (step < -maxStep) step = -maxStep;
      this.angle += step;
      // Keep the angle on one turn, so the moon can never stall a full turn
      // from home while looking settled: -360 is 0 to the eye, not to the math.
      this.angle = ((this.angle + 180) % 360 + 360) % 360 - 180;
      // Close enough: let go, and ease the moon the last few degrees home.
      if (Math.abs(this.angle) <= CONFIG.settleWithinDeg && !this.dragging) {
        this.settle();
        return;
      }
      this.apply();
    }

    settle() {
      this.settled = true;
      this.angle = 0;
      this.target = 0;
      this.apply();
      this.pieceEl.classList.add('is-settled');
      this.socketEl.classList.add('is-filled');
      if (typeof this.onSettle === 'function') this.onSettle();
    }

    // For screenshots and tests: put the moon at a chosen progress instantly.
    jumpToProgress(progress) {
      var angle = CONFIG.startAngleDeg * (1 - progress);
      this.angle = angle;
      this.target = angle;
      this.apply();
    }

    // Drag: horizontal movement turns the moon. Vertical drag does nothing —
    // the moon only ever turns, it never jumps.
    pointerDown(event) {
      if (this.settled) return;
      this.dragging = true;
      this.lastPointerX = event.clientX;
      this.pieceEl.setPointerCapture(event.pointerId);
      this.pieceEl.classList.add('is-held');
    }

    pointerMove(event) {
      if (!this.dragging || this.settled) return;
      var dx = event.clientX - this.lastPointerX;
      this.lastPointerX = event.clientX;
      this.target += dx * CONFIG.dragDegPerPixel;
      this.target = ((this.target + 180) % 360 + 360) % 360 - 180;
    }

    pointerUp() {
      this.dragging = false;
      this.pieceEl.classList.remove('is-held');
    }

    // Arrow keys nudge the moon a few degrees at a time.
    nudge(direction) {
      if (this.settled) return;
      this.target += direction * CONFIG.keyNudgeDeg;
      this.target = ((this.target + 180) % 360 + 360) % 360 - 180;
    }

    reset() {
      this.settled = false;
      this.angle = CONFIG.startAngleDeg;
      this.target = CONFIG.startAngleDeg;
      this.pieceEl.classList.remove('is-settled');
      this.socketEl.classList.remove('is-filled');
      this.apply();
    }
  };
})();
