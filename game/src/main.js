// Lullock — the session. Wires the sky, the moon, the dimming, the lullaby
// and the closing breath together into one slow wind-down:
//   welcome → playing → (moon settles) → breathing → goodnight.
// There is no score, no timer and no fail state anywhere in this file.
//
// For screenshots, ?shot=start|mid|breath jumps the session to that moment
// (audio stays off: headless runs have no gesture to start it with).

(function () {
  var Lullock = window.Lullock || (window.Lullock = {});
  var CONFIG = Lullock.CONFIG;

  function $(id) {
    return document.getElementById(id);
  }

  var sky = new Lullock.Sky($('stars'));
  var lullaby = new Lullock.Lullaby();
  var puzzle = new Lullock.MoonPuzzle($('moon-piece'), $('moon-socket'));
  var breath = new Lullock.BreathingCue($('breath-circle'), $('breath-label'), $('breath-count'));
  breath.onTone = function (on, phase) {
    lullaby.breathTone(on, phase);
  };

  var state = {
    phase: 'welcome', // welcome | playing | breathing | goodnight
    progress: 0, // 0..1, how far the moon has turned home
    lastFrameMs: 0,
  };

  // ---- the dimming and the quieting, both driven by one number --------
  // progress 0..1 comes from the moon; the veil darkens and the lullaby
  // thins in the same breath, so light and sound fall together.
  function applyProgress(progress) {
    state.progress = progress;
    $('dusk-veil').style.opacity = Lullock.dimOpacity(progress).toFixed(3);
    $('caption').textContent = Lullock.captionFor(progress);
    // --night lets the CSS dim the last lit window as the town falls asleep.
    document.body.style.setProperty('--night', progress.toFixed(3));
    sky.setDim(progress);
    lullaby.setProgress(progress);
  }

  // ---- the moon settles: chime, a held beat, then the breathing cue --
  puzzle.onSettle = function () {
    lullaby.chime();
    window.setTimeout(function () {
      if (state.phase !== 'playing') return;
      state.phase = 'breathing';
      document.body.classList.add('is-breathing');
      $('caption').textContent = 'Now, breathe with the moon…';
      breath.start();
    }, CONFIG.settleSeconds * 1000);
  };

  breath.onDone = function () {
    lullaby.stopMelody();
    state.phase = 'goodnight';
    document.body.classList.remove('is-breathing');
    document.body.classList.add('is-goodnight');
  };

  // ---- one frame -------------------------------------------------------
  function frame(nowMs) {
    var dt = Math.min(0.1, (nowMs - state.lastFrameMs) / 1000 || 0);
    state.lastFrameMs = nowMs;
    if (state.phase === 'playing') {
      puzzle.tick(dt);
      applyProgress(puzzle.progress());
    }
    if (state.phase === 'breathing') {
      breath.tick(dt);
    }
    sky.draw(nowMs);
    window.requestAnimationFrame(frame);
  }

  // ---- input: drag the moon, or nudge it with the arrow keys ----------
  var piece = $('moon-piece');
  piece.addEventListener('pointerdown', function (e) {
    if (state.phase !== 'playing') return;
    piece.focus();
    puzzle.pointerDown(e);
  });
  piece.addEventListener('pointermove', function (e) {
    puzzle.pointerMove(e);
  });
  piece.addEventListener('pointerup', function () {
    puzzle.pointerUp();
  });
  piece.addEventListener('pointercancel', function () {
    puzzle.pointerUp();
  });
  piece.addEventListener('keydown', function (e) {
    if (state.phase !== 'playing') return;
    if (e.key === 'ArrowLeft') {
      puzzle.nudge(-1);
      e.preventDefault();
    }
    if (e.key === 'ArrowRight') {
      puzzle.nudge(1);
      e.preventDefault();
    }
  });

  // ---- chrome: begin, mute, wind down again ----------------------------
  $('begin-button').addEventListener('click', function () {
    lullaby.start();
    state.phase = 'playing';
    document.body.classList.add('is-playing');
    $('begin-button').blur();
  });

  $('mute-button').addEventListener('click', function () {
    var muted = lullaby.toggleMute();
    $('mute-button').textContent = muted ? 'Sound off' : 'Sound on';
    $('mute-button').setAttribute('aria-pressed', String(muted));
  });

  $('again-button').addEventListener('click', function () {
    puzzle.reset();
    document.body.classList.remove('is-goodnight');
    applyProgress(0);
    state.phase = 'playing';
    lullaby.start();
  });

  // ---- resize ----------------------------------------------------------
  window.addEventListener('resize', function () {
    sky.resize();
    sky.buildStars();
  });

  // ---- screenshot staging: ?shot=start|mid|breath ----------------------
  function stageFromQuery() {
    var shot = new URLSearchParams(window.location.search).get('shot');
    if (!shot) return false;
    document.body.classList.add('is-playing');
    if (shot === 'start') {
      state.phase = 'playing';
      applyProgress(0);
      return true;
    }
    if (shot === 'mid') {
      state.phase = 'playing';
      puzzle.jumpToProgress(0.62);
      applyProgress(0.62);
      return true;
    }
    if (shot === 'breath') {
      state.phase = 'breathing';
      puzzle.jumpToProgress(1);
      puzzle.settled = true;
      $('moon-piece').classList.add('is-settled');
      $('moon-socket').classList.add('is-filled');
      document.body.classList.add('is-breathing');
      applyProgress(1);
      $('caption').textContent = 'Now, breathe with the moon…';
      breath.start();
      // Park the breath mid-inhale so the shot reads at a glance, and show
      // the cue at full strength (no fade-in mid-flight in the screenshot).
      breath.phaseElapsed = CONFIG.breathInSeconds * 0.45;
      breath.render(0.45);
      breath.running = false;
      $('breath').style.transition = 'none';
      $('breath').style.opacity = '1';
      // The session's words step aside for the cue, at once, not on a fade.
      $('caption').style.transition = 'none';
      $('caption').style.opacity = '0';
      $('hint').style.transition = 'none';
      $('hint').style.opacity = '0';
      return true;
    }
    return false;
  }

  // ---- go --------------------------------------------------------------
  sky.resize();
  applyProgress(0);
  stageFromQuery();
  window.requestAnimationFrame(function (now) {
    state.lastFrameMs = now;
    window.requestAnimationFrame(frame);
  });

  // A tiny handle for the self-test (?selftest=1): the state a test reads.
  window.__lullock = {
    state: state,
    puzzle: puzzle,
    breath: breath,
    lullaby: lullaby,
    applyProgress: applyProgress,
    version: '1.0.0',
  };
})();
