/**
 * CryptoLab — Calm Contextual Stickman Companion (Pure SVG + CSS Transitions)
 * ----------------------------------------------------------------------------
 * Zero random roaming or background animation loops. Three purpose-driven,
 * minimalist faceless line-art micro-interactions aligned with Dark & Light themes:
 *  1. Privacy Vault (TunnelBear style): Peeks calmly above password fields,
 *     gently covers eyes while typing, and peeks curiously when password is shown.
 *  2. Academic Lab & Codebreaker (Duolingo style): Miniature stickman resting
 *     above the progress bar; walks one smooth step ONLY on step/level progress,
 *     with a quiet celebration at completion.
 *  3. Copy Reaction (Discord/GitHub style): Head & hand peek gently from behind
 *     the top edge of any result box to give a Thumbs-Up for ~2 seconds on copy.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});
  const STORAGE_KEY = 'cryptolab-companion';

  const state = {
    enabled: true,
    presenterHidden: false,
    initialized: false,
  };

  function isVisible() {
    return state.enabled && !state.presenterHidden;
  }

  function syncGlobalVisibilityClass() {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('companions-hidden', !isVisible());
  }

  /* =========================================================================
   * 1. TunnelBear-Style Password Peeker (Message Vault & Steganography)
   * ========================================================================= */

  function buildPasswordPeekerSvg() {
    return `
      <svg class="tb-svg" width="68" height="40" viewBox="0 0 68 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Soft solid shoulders resting flush on the top edge of the input -->
        <path class="tb-body-fill" d="M18 39 C19 30, 49 30, 50 39 Z"/>
        <!-- Opaque rounded head + minimalist dot eyes (blocks input border behind it) -->
        <g class="tb-head-group">
          <circle cx="34" cy="19" r="11.5" class="tb-head-fill"/>
          <circle cx="29.5" cy="18.5" r="1.65" class="tb-eye tb-eye-left"/>
          <circle cx="38.5" cy="18.5" r="1.65" class="tb-eye tb-eye-right"/>
        </g>
        <!-- Left rounded paw resting on top edge; lifts smoothly to cover left eye -->
        <g class="tb-paw tb-paw-left">
          <ellipse cx="20.5" cy="36.8" rx="5.3" ry="3.8" class="tb-paw-fill"/>
        </g>
        <!-- Right rounded paw resting on top edge; covers eye on typing, lowers slightly on Show -->
        <g class="tb-paw tb-paw-right">
          <ellipse cx="47.5" cy="36.8" rx="5.3" ry="3.8" class="tb-paw-fill"/>
        </g>
      </svg>
    `;
  }

  /**
   * Attaches a calm TunnelBear-style companion peeking cleanly above
   * a password input wrapper (`.password-wrap`).
   */
  function attachPasswordPeeker(inputEl, toggleBtnEl) {
    if (!inputEl) return null;
    const wrap = inputEl.closest('.password-wrap') || inputEl.parentElement;
    if (!wrap) return null;

    // Avoid duplicate attachment
    let peeker = wrap.querySelector('.tb-peeker');
    if (!peeker) {
      wrap.classList.add('has-tb-peeker');
      peeker = document.createElement('div');
      peeker.className = 'tb-peeker state-idle';
      peeker.setAttribute('aria-hidden', 'true');
      peeker.innerHTML = buildPasswordPeekerSvg();
      wrap.insertBefore(peeker, wrap.firstChild);
    }

    function updatePose() {
      const isFocused = document.activeElement === inputEl;
      const isRevealed = inputEl.type === 'text';

      peeker.classList.remove('state-idle', 'state-cover', 'state-peek');
      if (isRevealed) {
        peeker.classList.add('state-peek');
      } else if (isFocused) {
        peeker.classList.add('state-cover');
      } else {
        peeker.classList.add('state-idle');
      }
    }

    if (!inputEl._tbBound) {
      inputEl._tbBound = true;
      inputEl.addEventListener('focus', updatePose);
      inputEl.addEventListener('input', updatePose);
      inputEl.addEventListener('blur', () => {
        // Brief delay so clicking the Show/Hide toggle button transitions smoothly to peek
        setTimeout(updatePose, 60);
      });
    }

    if (toggleBtnEl && !toggleBtnEl._tbBound) {
      toggleBtnEl._tbBound = true;
      toggleBtnEl.addEventListener('click', () => {
        setTimeout(updatePose, 0);
      });
    }

    updatePose();
    return { updatePose };
  }

  /* =========================================================================
   * 2. Duolingo-Style Calm Progress Walker (Academic Lab & Codebreaker)
   * ========================================================================= */

  function buildMiniWalkerSvg() {
    return `
      <svg class="duo-svg" width="28" height="32" viewBox="0 0 28 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="duo-sparkles">
          <text x="2" y="8" class="sm-star">✦</text>
          <text x="21" y="7" class="sm-star">✦</text>
        </g>
        <circle cx="14" cy="7.5" r="3.6" class="sm-stroke sm-head"/>
        <line x1="14" y1="11.2" x2="14" y2="21" class="sm-stroke"/>
        <path class="sm-stroke duo-arm-l" d="M14 13.5 L9.5 18"/>
        <path class="sm-stroke duo-arm-r" d="M14 13.5 L18.5 18"/>
        <path class="sm-stroke duo-leg-l" d="M14 21 L10.5 29.5"/>
        <path class="sm-stroke duo-leg-r" d="M14 21 L17.5 29.5"/>
      </svg>
    `;
  }

  /**
   * Renders or updates a calm Duolingo-style progress track with the mini stickman
   * positioned strictly at `progress` (0..1). Moves smoothly ONLY when progress changes.
   */
  function updateProgressWalker(trackEl, currentStep, totalSteps, options) {
    if (!trackEl) return;
    const celebrate = Boolean(options && options.celebrate);

    let fillEl = trackEl.querySelector('.duo-fill');
    let walkerEl = trackEl.querySelector('.duo-walker');
    if (!fillEl || !walkerEl) {
      trackEl.classList.add('duo-progress-track');
      trackEl.innerHTML = `
        <div class="duo-rail">
          <div class="duo-fill"></div>
          <div class="duo-walker" aria-hidden="true">${buildMiniWalkerSvg()}</div>
        </div>
      `;
      fillEl = trackEl.querySelector('.duo-fill');
      walkerEl = trackEl.querySelector('.duo-walker');
    }

    let pct = 0;
    if (totalSteps > 1 && currentStep >= 0) {
      pct = Math.max(0, Math.min(100, (currentStep / (totalSteps - 1)) * 100));
    } else if (totalSteps === 1 && currentStep >= 0) {
      pct = 100;
    }

    const prevPct = parseFloat(trackEl.dataset.prevPct || '-1');
    const didAdvance = prevPct >= 0 && Math.abs(pct - prevPct) > 0.1;
    trackEl.dataset.prevPct = String(pct);

    fillEl.style.width = `${pct.toFixed(1)}%`;
    walkerEl.style.left = `${pct.toFixed(1)}%`;

    if (didAdvance) {
      walkerEl.classList.remove('is-stepping');
      void walkerEl.offsetWidth;
      walkerEl.classList.add('is-stepping');
      clearTimeout(walkerEl._stepT);
      walkerEl._stepT = setTimeout(() => walkerEl.classList.remove('is-stepping'), 420);
    }

    const isDone = celebrate || (totalSteps > 1 && currentStep >= totalSteps - 1);
    walkerEl.classList.toggle('is-celebrating', isDone);
  }

  /* =========================================================================
   * 3. Discord/GitHub-Style Copy Thumbs-Up Peek
   * ========================================================================= */

  function buildThumbsUpSvg() {
    return `
      <svg class="thumbs-svg" width="52" height="34" viewBox="0 0 52 34" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Peeking minimalist head -->
        <circle cx="21" cy="18" r="8.2" class="sm-stroke sm-head"/>
        <path class="sm-stroke" d="M11 33 C13 26, 29 26, 31 33"/>
        <!-- Raised Thumbs-Up hand -->
        <g class="thumbs-hand">
          <path class="sm-stroke sm-prop-success" d="M35 28 V17 C35 15.5, 36.8 15, 37.5 16.2 L38.2 12 C38.5 10.2, 41 10.2, 41.2 12.2 L41 17 H44 C45.4 17, 46.2 18.2, 45.8 19.6 L44.6 25.2 C44.2 26.8, 43 28, 41.4 28 Z"/>
        </g>
      </svg>
    `;
  }

  /**
   * Peeks the minimalist head + Thumbs-Up hand smoothly from behind the top edge
   * of the result container for 2 seconds, then retreats gently.
   */
  function showCopyThumbsUp(anchorEl) {
    if (!isVisible() || !anchorEl || typeof document === 'undefined') return;
    const host =
      anchorEl.closest('.result-box, .ca-winner-spotlight, .stego-result-card, .card') ||
      anchorEl.parentElement;
    if (!host) return;

    host.classList.add('has-thumbs-anchor');
    let widget = host.querySelector(':scope > .copy-thumbs-peek');
    if (!widget) {
      widget = document.createElement('div');
      widget.className = 'copy-thumbs-peek';
      widget.setAttribute('aria-hidden', 'true');
      widget.innerHTML = buildThumbsUpSvg();
      host.appendChild(widget);
    }

    clearTimeout(widget._hideT);
    widget.classList.remove('is-peeking');
    void widget.offsetWidth;
    widget.classList.add('is-peeking');

    widget._hideT = setTimeout(() => {
      widget.classList.remove('is-peeking');
    }, 2000);
  }

  /* =========================================================================
   * 4. Lifecycle, Persistence & Presenter Auto-Hide
   * ========================================================================= */

  function setEnabled(flag) {
    state.enabled = Boolean(flag);
    try {
      localStorage.setItem(STORAGE_KEY, state.enabled ? 'on' : 'off');
    } catch (_) {}
    syncGlobalVisibilityClass();
  }

  function setPresenterHidden(hidden) {
    state.presenterHidden = Boolean(hidden);
    syncGlobalVisibilityClass();
  }

  function init() {
    if (state.initialized) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'off') state.enabled = false;
    } catch (_) {}
    state.initialized = true;
    syncGlobalVisibilityClass();
  }

  CryptoLab.Companion = {
    init,
    setEnabled,
    setPresenterHidden,
    isEnabled() {
      return state.enabled;
    },
    toggle() {
      setEnabled(!state.enabled);
      return state.enabled;
    },
    attachPasswordPeeker,
    updateProgressWalker,
    showCopyThumbsUp,
    buildMiniWalkerSvg,
  };
})(typeof window !== 'undefined' ? window : globalThis);
