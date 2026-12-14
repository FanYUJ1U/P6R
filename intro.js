/**
 * Deep Opening Animation Sequence Module.
 * Orchestrates a 3-act Persona 3 Reload x Arknights kinetic portal opening (~2.0s),
 * supporting instant skip and clean replay.
 */
window.createIntroSequence = function createIntroSequence({ overlayEl, homeEl, stageFX }) {
  const phaseTextEl = overlayEl.querySelector('#intro-phase-code');
  const moonDots = overlayEl.querySelectorAll('.intro-moon-dot');
  const timers = [];
  let running = false;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clearTimers() {
    while (timers.length) {
      clearTimeout(timers.pop());
    }
  }

  function schedule(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function setMoonStep(step) {
    const labels = ['01 // NEW', '02 // CRESCENT', '03 // HALF', '04 // GIBBOUS', '05 // FULL MOON'];
    if (phaseTextEl) phaseTextEl.textContent = labels[step] || labels[4];
    moonDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx <= step);
      dot.classList.toggle('full-hit', step === 4 && idx === 4);
    });
  }

  function finishCleanly() {
    clearTimers();
    running = false;
    document.body.classList.remove('intro-active');
    overlayEl.classList.remove('active', 'phase-1', 'phase-2', 'phase-split');
    overlayEl.classList.add('is-hidden');
    homeEl.classList.remove('is-entering');
    homeEl.classList.add('is-ready');
  }

  function skip() {
    if (!running && overlayEl.classList.contains('is-hidden')) return;
    finishCleanly();
    if (stageFX) {
      stageFX.spawnRipple(window.innerWidth * 0.38, window.innerHeight * 0.5, true);
    }
  }

  function play() {
    clearTimers();
    if (reduceMotion) {
      finishCleanly();
      return;
    }

    running = true;
    document.body.classList.add('intro-active');

    // Reset Home stage & Intro overlay cleanly
    homeEl.classList.remove('is-ready');
    homeEl.classList.add('is-entering');

    overlayEl.classList.remove('is-hidden', 'phase-1', 'phase-2', 'phase-split');
    void overlayEl.offsetWidth; // Force reflow for clean replay

    // Act I (0ms - 550ms): Lunar Phase Dial & Cyan Horizon Strike
    overlayEl.classList.add('active', 'phase-1');
    setMoonStep(0);
    schedule(() => setMoonStep(1), 100);
    schedule(() => setMoonStep(2), 200);
    schedule(() => setMoonStep(3), 300);
    schedule(() => setMoonStep(4), 410);

    // Act II (550ms - 1150ms): Diagonal Graphic Slashes & Oversized Kinetic Title
    schedule(() => {
      overlayEl.classList.add('phase-2');
    }, 550);

    // Act III (1150ms - 1950ms): Diagonal Portal Split + Home Assembly + Water Burst
    schedule(() => {
      overlayEl.classList.add('phase-split');
      homeEl.classList.remove('is-entering');
      homeEl.classList.add('is-ready');
      if (stageFX) {
        const cx = window.innerWidth <= 900 ? window.innerWidth * 0.5 : window.innerWidth * 0.38;
        const cy = window.innerWidth <= 900 ? window.innerHeight * 0.34 : window.innerHeight * 0.5;
        stageFX.spawnRipple(cx, cy, true);
      }
    }, 1150);

    // Cleanup (2050ms)
    schedule(() => {
      finishCleanly();
    }, 2050);
  }

  overlayEl.addEventListener('click', skip);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && running) {
      skip();
    }
  });

  return { play, skip };
};
