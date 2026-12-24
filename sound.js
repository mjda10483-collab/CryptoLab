/**
 * CryptoLab — Subtle Web Audio API Sound FX Engine
 * ------------------------------------------------
 * Generates ultra-light, zero-dependency procedural UI & animation sounds.
 * Respects mute state persisted in localStorage and initializes lazily on user gesture.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});

  let audioCtx = null;
  let enabled = true;

  try {
    const saved = localStorage.getItem('cryptolab-sound');
    if (saved === 'off') enabled = false;
  } catch (_) {
    // Ignore storage errors on file://
  }

  function ensureContext() {
    if (!enabled) return null;
    if (typeof global.AudioContext === 'undefined' && typeof global.webkitAudioContext === 'undefined') {
      return null;
    }
    if (!audioCtx) {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      try {
        audioCtx = new Ctx();
      } catch (_) {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(opts) {
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = opts.duration || 0.06;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freq || 520, now);
    if (opts.freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(opts.freqEnd, now + duration);
    }

    const peak = opts.gain || 0.04;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  const Sound = {
    isEnabled() {
      return enabled;
    },
    setEnabled(val) {
      enabled = Boolean(val);
      try {
        localStorage.setItem('cryptolab-sound', enabled ? 'on' : 'off');
      } catch (_) {}
      if (enabled) {
        this.tick();
      }
    },
    toggle() {
      this.setEnabled(!enabled);
      return enabled;
    },
    /** Soft mechanical tick for cipher wheel rotation or slider movement */
    tick() {
      playTone({ type: 'triangle', freq: 680, freqEnd: 460, duration: 0.032, gain: 0.028 });
    },
    /** Clean crystalline step chime for animation steps */
    step(stepIndex) {
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0];
      const base = pentatonic[(stepIndex || 0) % pentatonic.length];
      playTone({ type: 'sine', freq: base, freqEnd: base * 1.04, duration: 0.075, gain: 0.035 });
    },
    /** Subtle metallic lock click for Vault encrypt/decrypt */
    lock(isUnlock) {
      playTone({
        type: 'triangle',
        freq: isUnlock ? 440 : 620,
        freqEnd: isUnlock ? 740 : 380,
        duration: 0.11,
        gain: 0.045,
      });
    },
    /** Soft 2-note completion chord */
    success() {
      playTone({ type: 'sine', freq: 523.25, duration: 0.09, gain: 0.035 });
      setTimeout(() => {
        playTone({ type: 'sine', freq: 783.99, duration: 0.13, gain: 0.038 });
      }, 65);
    },
    /** Joyful ascending fanfare for Codebreaker correct answer */
    celebrate() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          playTone({ type: 'triangle', freq, duration: 0.14, gain: 0.042 });
        }, idx * 70);
      });
    },
    /** Futuristic harmonic whoosh for Home Portal transition */
    portal() {
      playTone({ type: 'sine', freq: 280, freqEnd: 880, duration: 0.24, gain: 0.045 });
      setTimeout(() => {
        playTone({ type: 'triangle', freq: 660, freqEnd: 1120, duration: 0.18, gain: 0.032 });
      }, 65);
    },
    /** Gentle low pulse for validation warning */
    error() {
      playTone({ type: 'sawtooth', freq: 210, freqEnd: 155, duration: 0.11, gain: 0.022 });
    },
  };

  CryptoLab.Sound = Sound;
})(typeof window !== 'undefined' ? window : globalThis);
