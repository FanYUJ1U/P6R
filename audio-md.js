/**
 * Hybrid Web Audio + Local/Hosted MP3 Player for Play MD Cassette.
 * Mode 1: Real audio playback via <audio> + Web Audio AnalyserNode (if audioSrc or local MP3 loaded).
 * Mode 2: Gentle Felt-Piano & Warm Vocal-Pad Nocturne Synth inspired by "Color Your Night" (~82 BPM).
 */
window.createMDPlayer = function createMDPlayer(options = {}) {
  const defaultDuration = options.durationSeconds || 225;
  let durationSeconds = defaultDuration;
  let remaining = durationSeconds;
  let playing = false;
  let audioCtx = null;
  let masterGain = null;
  let audioGainNode = null;
  let delayNode = null;
  let analyser = null;
  let freqData = null;
  let volume = 0.75;
  let muted = false;

  let customAudio = null;
  let mediaSourceNode = null;
  let hasExternalAudio = false;
  let customTrackTitle = '';
  let objectUrl = null;

  let stepIndex = 0;
  let timerId = null;
  let musicLoopId = null;
  let synthEnergy = 0;
  const listeners = new Set();

  // Warm jazz-ballad progression in D Major (~82 BPM feel: 730ms per beat / 365ms eighth-note):
  // Dmaj9 -> C#m7 -> Bm9 -> Gmaj7 -> Em9 -> A13sus4
  const measures = [
    {
      pad: [146.83, 220.0, 277.18, 329.63],
      arp: [146.83, 220.0, 277.18, 329.63, 440.0, 329.63, 554.37, 440.0],
      melody: [659.25, null, 739.99, null, 554.37, null, 440.0, null]
    },
    {
      pad: [138.59, 207.65, 246.94, 329.63],
      arp: [138.59, 207.65, 246.94, 329.63, 415.3, 329.63, 493.88, 329.63],
      melody: [659.25, null, 554.37, 493.88, null, null, 440.0, null]
    },
    {
      pad: [123.47, 185.0, 220.0, 277.18],
      arp: [123.47, 185.0, 220.0, 277.18, 369.99, 277.18, 440.0, 369.99],
      melody: [587.33, null, 659.25, null, 554.37, null, 493.88, null]
    },
    {
      pad: [98.0, 146.83, 185.0, 246.94],
      arp: [98.0, 146.83, 185.0, 246.94, 369.99, 293.66, 493.88, 369.99],
      melody: [587.33, null, 493.88, null, 440.0, null, 369.99, null]
    },
    {
      pad: [164.81, 196.0, 246.94, 293.66],
      arp: [164.81, 196.0, 246.94, 369.99, 493.88, 369.99, 587.33, 493.88],
      melody: [659.25, null, 587.33, null, 493.88, null, null, null]
    },
    {
      pad: [110.0, 164.81, 196.0, 246.94],
      arp: [110.0, 164.81, 196.0, 246.94, 329.63, 293.66, 440.0, 329.63],
      melody: [554.37, null, 493.88, null, 440.0, 369.99, 329.63, null]
    }
  ];

  const pentatonicChimes = [587.33, 659.25, 739.99, 880.0, 1108.73]; // D5 E5 F#5 A5 C#6
  const hoverNotes = [659.25, 783.99, 987.77, 1174.66]; // E5 G5 B5 D6

  function notify() {
    const state = getState();
    listeners.forEach((fn) => fn(state));
  }

  function applyGain() {
    const eff = muted ? 0 : volume;
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(0.18 * eff, audioCtx.currentTime, 0.03);
    }
    if (audioGainNode && audioCtx) {
      audioGainNode.gain.setTargetAtTime(0.95 * eff, audioCtx.currentTime, 0.03);
    } else if (customAudio) {
      customAudio.volume = eff;
    }
  }

  function ensureAudio() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    if (!audioCtx) {
      audioCtx = new AudioCtor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.18 * (muted ? 0 : volume);

      const warmFilter = audioCtx.createBiquadFilter();
      warmFilter.type = 'lowpass';
      warmFilter.frequency.value = 1480;

      // Subtle atmospheric delay for spacious felt-piano tail
      delayNode = audioCtx.createDelay(1.0);
      delayNode.delayTime.value = 0.34;
      const delayFeedback = audioCtx.createGain();
      delayFeedback.gain.value = 0.24;
      const delayMix = audioCtx.createGain();
      delayMix.gain.value = 0.28;

      masterGain.connect(warmFilter);
      warmFilter.connect(audioCtx.destination);
      warmFilter.connect(delayNode);
      delayNode.connect(delayFeedback);
      delayFeedback.connect(delayNode);
      delayNode.connect(delayMix);
      delayMix.connect(audioCtx.destination);

      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      freqData = new Uint8Array(analyser.frequencyBinCount);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return true;
  }

  function bindAudioElement(url, trackLabel) {
    if (!customAudio) {
      customAudio = new Audio();
      customAudio.loop = true;
      customAudio.crossOrigin = 'anonymous';
      customAudio.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(customAudio.duration) && customAudio.duration > 1) {
          durationSeconds = Math.round(customAudio.duration);
          remaining = durationSeconds;
          notify();
        }
      });
    }
    customAudio.src = url;
    hasExternalAudio = true;
    if (trackLabel) customTrackTitle = trackLabel;

    if (ensureAudio() && !mediaSourceNode) {
      try {
        mediaSourceNode = audioCtx.createMediaElementSource(customAudio);
        audioGainNode = audioCtx.createGain();
        audioGainNode.gain.value = 0.95 * (muted ? 0 : volume);
        mediaSourceNode.connect(analyser);
        analyser.connect(audioGainNode);
        audioGainNode.connect(audioCtx.destination);
      } catch (_) {
        customAudio.volume = muted ? 0 : volume;
      }
    }
  }

  // Only probe options.audioSrc when explicitly configured (prevents 404 console errors)
  if (options.audioSrc) {
    fetch(options.audioSrc, { method: 'HEAD' })
      .then((res) => {
        if (res.ok) bindAudioElement(options.audioSrc, '');
      })
      .catch(() => {});
  }

  function strikePianoNote(freq, gainLevel, duration, isMelody) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;

    // Warm felt hammer fundamental + soft bell harmonic
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const voiceGain = audioCtx.createGain();

    osc1.type = isMelody ? 'sine' : 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = audioCtx.createGain();
    overtoneGain.gain.value = isMelody ? 0.16 : 0.09;

    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(gainLevel, now + 0.018);
    voiceGain.gain.exponentialRampToValueAtTime(gainLevel * 0.24, now + duration * 0.35);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(voiceGain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(voiceGain);
    voiceGain.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.08);
    osc2.stop(now + duration + 0.08);

    synthEnergy = Math.min(1, synthEnergy + (isMelody ? 0.34 : 0.16));
  }

  function swellVocalPad(freqs) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    const formant = audioCtx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(680, now);
    formant.Q.value = 1.1;

    const padBus = audioCtx.createGain();
    padBus.gain.setValueAtTime(0.0001, now);
    padBus.gain.linearRampToValueAtTime(0.11, now + 0.75);
    padBus.gain.exponentialRampToValueAtTime(0.0001, now + 2.85);

    formant.connect(padBus);
    padBus.connect(masterGain);

    freqs.forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f * 2, now);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -5 : 5, now);
      osc.connect(formant);
      osc.start(now);
      osc.stop(now + 2.95);
    });
    synthEnergy = Math.min(1, synthEnergy + 0.25);
  }

  function tickMusicStep() {
    if (!playing || hasExternalAudio) return;
    const mIdx = Math.floor(stepIndex / 8) % measures.length;
    const sub = stepIndex % 8;
    const m = measures[mIdx];

    if (sub === 0) {
      swellVocalPad(m.pad);
    }
    strikePianoNote(m.arp[sub], sub === 0 ? 0.18 : 0.12, 1.55, false);

    const melNote = m.melody[sub];
    if (melNote) {
      strikePianoNote(melNote, 0.15, 2.0, true);
    }
    stepIndex++;
  }

  function startPlayback() {
    ensureAudio();
    if (hasExternalAudio && customAudio) {
      customAudio.play().catch(() => {});
    } else if (!musicLoopId) {
      tickMusicStep();
      musicLoopId = setInterval(tickMusicStep, 365);
    }
    if (!timerId) {
      timerId = setInterval(() => {
        if (!playing) return;
        if (hasExternalAudio && customAudio && Number.isFinite(customAudio.duration) && customAudio.duration > 1) {
          durationSeconds = Math.round(customAudio.duration);
          remaining = Math.max(0, Math.round(customAudio.duration - customAudio.currentTime));
        } else {
          remaining = remaining > 0 ? remaining - 1 : durationSeconds;
        }
        notify();
      }, 500);
    }
  }

  function stopPlayback() {
    clearInterval(timerId);
    clearInterval(musicLoopId);
    timerId = null;
    musicLoopId = null;
    if (customAudio && !customAudio.paused) {
      customAudio.pause();
    }
  }

  function formatTime(sec) {
    const mins = String(Math.floor(sec / 60)).padStart(2, '0');
    const secs = String(sec % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function getState() {
    const elapsed = Math.max(0, durationSeconds - remaining);
    const progress = Math.max(6, Math.min(100, (elapsed / Math.max(1, durationSeconds)) * 100));
    return {
      playing,
      remaining,
      formatted: `REC ${formatTime(remaining)}`,
      progress,
      customTrackTitle,
      volume,
      muted
    };
  }

  function setVolume(v) {
    const num = Number(v);
    if (!Number.isFinite(num)) return;
    volume = Math.max(0, Math.min(1, num));
    if (volume > 0) muted = false;
    applyGain();
    notify();
  }

  function toggleMute() {
    muted = !muted;
    applyGain();
    notify();
    return muted;
  }

  function getEnergy() {
    if (!playing) {
      synthEnergy *= 0.9;
      return synthEnergy;
    }
    if (hasExternalAudio && analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      let sum = 0;
      const bins = Math.min(24, freqData.length);
      for (let i = 0; i < bins; i++) sum += freqData[i];
      return Math.min(1, sum / (bins * 165));
    }
    synthEnergy *= 0.945;
    return Math.max(0.08, synthEnergy);
  }

  function playWaterChime(phaseIdx = 0) {
    if (!audioCtx && !playing) return;
    if (!ensureAudio()) return;
    const baseNote = pentatonicChimes[phaseIdx % pentatonicChimes.length];
    strikePianoNote(baseNote, 0.085, 1.35, true);
    setTimeout(() => {
      if (audioCtx) strikePianoNote(baseNote * 1.5, 0.05, 1.1, true);
    }, 95);
  }

  function playHoverNote(idx = 0) {
    if (!playing || !audioCtx) return;
    const f = hoverNotes[idx % hoverNotes.length];
    strikePianoNote(f, 0.045, 0.8, true);
  }

  function loadLocalFile(file) {
    if (!file) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    stopPlayback();
    bindAudioElement(objectUrl, cleanName);
    playing = true;
    startPlayback();
    notify();
  }

  function toggle() {
    playing = !playing;
    if (playing) {
      startPlayback();
    } else {
      stopPlayback();
    }
    notify();
    return playing;
  }

  function subscribe(fn) {
    listeners.add(fn);
    fn(getState());
    return () => listeners.delete(fn);
  }

  return {
    toggle,
    isPlaying: () => playing,
    getState,
    subscribe,
    getEnergy,
    loadLocalFile,
    playWaterChime,
    playHoverNote,
    setVolume,
    toggleMute
  };
};
