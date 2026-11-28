// Lullock — the night sky. A canvas of slowly twinkling stars over a
// gradient dusk. The stars are shy at first and come out as the scene dims:
// the darker the room grows, the more of the sky you can see.
// Seeded, so every session opens on the same quiet sky.

(function () {
  var Lullock = window.Lullock || (window.Lullock = {});
  var CONFIG = Lullock.CONFIG;

  // Tiny deterministic random source, so the sky is the same every load.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  Lullock.Sky = class Sky {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.stars = [];
      this.dim = 0; // 0 = evening, 1 = deep night
      this.dpr = 1;
      this.resize();
      this.buildStars();
    }

    resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.canvas.clientWidth * dpr);
      this.canvas.height = Math.floor(this.canvas.clientHeight * dpr);
      this.dpr = dpr;
    }

    buildStars() {
      var rand = mulberry32(20261129);
      this.stars = [];
      var count = 130;
      for (var i = 0; i < count; i += 1) {
        this.stars.push({
          x: rand(),
          y: rand() * 0.72, // stars live in the upper sky, above the rooftops
          r: 0.5 + rand() * 1.5,
          // Each star twinkles on its own slow clock: 6–14 s a cycle.
          period: 6 + rand() * 8,
          offset: rand() * Math.PI * 2,
          // Bright stars are few; faint ones are many.
          bright: rand() < 0.14,
        });
      }
    }

    // progress 0..1: how deep the night has grown.
    setDim(progress) {
      this.dim = progress;
    }

    draw(nowMs) {
      var ctx = this.ctx;
      var canvas = this.canvas;
      var w = canvas.width;
      var h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      var now = nowMs / 1000;
      for (var i = 0; i < this.stars.length; i += 1) {
        var star = this.stars[i];
        // Twinkle: a slow sine, never blinking, never flashing.
        var twinkle = 0.55 + 0.45 * Math.sin((now / star.period) * Math.PI * 2 + star.offset);
        // Stars fade in as the night deepens; the brightest are visible early.
        var emerge = star.bright ? 0.35 + 0.65 * this.dim : this.dim;
        var alpha = Math.max(0, twinkle * emerge);
        if (alpha <= 0.01) continue;
        ctx.beginPath();
        ctx.arc(star.x * w, star.y * h, star.r * this.dpr, 0, Math.PI * 2);
        ctx.fillStyle = star.bright
          ? 'rgba(255, 244, 214, ' + alpha + ')'
          : 'rgba(214, 224, 255, ' + alpha * 0.85 + ')';
        ctx.fill();
      }
    }
  };

  // The dusk veil: a single overlay whose darkness follows the session.
  // Kept apart from the sky so the dimming is one smooth number.
  Lullock.dimOpacity = function dimOpacity(progress) {
    return CONFIG.dimFrom + (CONFIG.dimTo - CONFIG.dimFrom) * progress;
  };

  // Which caption line the night has reached.
  Lullock.captionFor = function captionFor(progress) {
    if (progress < 0.34) return CONFIG.captions[0];
    if (progress < 0.72) return CONFIG.captions[1];
    return CONFIG.captions[2];
  };
})();
