/**
 * CryptoLab — Home Interactive Canvas, Magnetic Custom Cursor, 3D Tilt & Portal FX
 * --------------------------------------------------------------------------------
 * 60fps pure HTML5 Canvas + CSS transforms. Zero external libraries.
 * Automatically pauses Canvas loop when Home View is hidden to save CPU/battery.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});

  /* =========================================================================
   * 1. Interactive HTML5 Canvas Constellation (0, 1, mini locks, mini keys, links)
   * ========================================================================= */

  const canvasState = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    particles: [],
    ripples: [],
    rafId: null,
    active: false,
    mouse: { x: -9999, y: -9999, inside: false },
  };

  const GLYPH_KINDS = ['0', '1', 'A', 'F', 'lock', 'key', '⊕', '0', '1', 'dot', 'dot'];

  function readThemePalette() {
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    return isDark
      ? {
          primary: '225, 29, 72',     // #E11D48 Crimson Obsidian Accent
          secondary: '148, 214, 218', // #94D6DA Shared Digital Cyan Link
          amber: '185, 28, 28',       // #B91C1C Deep Crimson Glow
          textAlpha: 0.42,
          lineAlpha: 0.2,
        }
      : {
          primary: '27, 107, 120',    // #1B6B78 Data Tide Deep Teal
          secondary: '58, 163, 174',  // #3AA3AE Data Tide Accent
          amber: '15, 59, 68',        // #0F3B44 Abyss Contrast
          textAlpha: 0.34,
          lineAlpha: 0.16,
        };
  }

  function createParticles(count, w, h) {
    const list = [];
    for (let i = 0; i < count; i++) {
      const kind = GLYPH_KINDS[i % GLYPH_KINDS.length];
      list.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        kind,
        size: kind === 'dot' ? 2 + Math.random() * 1.8 : 11 + Math.random() * 3.5,
        tone: i % 3 === 0 ? 'secondary' : i % 5 === 0 ? 'amber' : 'primary',
        phase: Math.random() * Math.PI * 2,
      });
    }
    return list;
  }

  function drawMiniLock(ctx, x, y, s, color) {
    const w = s * 0.72;
    const h = s * 0.58;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x, y - h * 0.42, w * 0.3, Math.PI, 0);
    ctx.stroke();
    ctx.strokeRect(x - w / 2, y - h * 0.42, w, h);
  }

  function drawMiniKey(ctx, x, y, s, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x - s * 0.22, y, s * 0.24, 0, Math.PI * 2);
    ctx.moveTo(x + s * 0.02, y);
    ctx.lineTo(x + s * 0.52, y);
    ctx.moveTo(x + s * 0.32, y);
    ctx.lineTo(x + s * 0.32, y + s * 0.22);
    ctx.moveTo(x + s * 0.48, y);
    ctx.lineTo(x + s * 0.48, y + s * 0.18);
    ctx.stroke();
  }

  function isMobileViewport() {
    return Boolean(
      (global.innerWidth && global.innerWidth <= 768) ||
        (global.matchMedia && global.matchMedia('(pointer: coarse)').matches)
    );
  }

  function resizeCanvas() {
    if (!canvasState.canvas) return;
    const rect = canvasState.canvas.parentElement.getBoundingClientRect();
    canvasState.dpr = Math.min(global.devicePixelRatio || 1, isMobileViewport() ? 1.25 : 2);
    canvasState.width = Math.max(320, rect.width);
    canvasState.height = Math.max(320, rect.height);
    canvasState.canvas.width = Math.round(canvasState.width * canvasState.dpr);
    canvasState.canvas.height = Math.round(canvasState.height * canvasState.dpr);
    canvasState.ctx.setTransform(canvasState.dpr, 0, 0, canvasState.dpr, 0, 0);

    // Reduce particles by ~70% on mobile viewports for smooth 60fps Safari performance
    const mobile = isMobileViewport();
    const targetCount = mobile
      ? Math.min(18, Math.max(10, Math.floor((canvasState.width * canvasState.height) / 48000)))
      : Math.min(76, Math.max(36, Math.floor((canvasState.width * canvasState.height) / 18000)));
    if (Math.abs(canvasState.particles.length - targetCount) > 6 || canvasState.particles.length === 0) {
      canvasState.particles = createParticles(targetCount, canvasState.width, canvasState.height);
    }
  }

  function tickCanvas(now) {
    if (!canvasState.active) return;

    const { ctx, width: w, height: h, particles, mouse } = canvasState;
    const palette = readThemePalette();
    ctx.clearRect(0, 0, w, h);

    const linkDist = 135;
    const mouseDist = 185;

    // Update positions + smooth mouse attraction
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += 0.015;

      if (mouse.inside) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dSq = dx * dx + dy * dy;
        if (dSq > 16 && dSq < mouseDist * mouseDist) {
          const d = Math.sqrt(dSq);
          const pull = (1 - d / mouseDist) * 0.022;
          p.vx += (dx / d) * pull;
          p.vy += (dy / d) * pull;
        }
      }

      // Gentle speed damping so motion stays serene
      p.vx *= 0.992;
      p.vy *= 0.992;
      const speed = Math.hypot(p.vx, p.vy);
      if (speed < 0.16) {
        p.vx += Math.cos(p.phase) * 0.008;
        p.vy += Math.sin(p.phase) * 0.008;
      } else if (speed > 1.35) {
        p.vx = (p.vx / speed) * 1.35;
        p.vy = (p.vy / speed) * 1.35;
      }

      p.x += p.vx;
      p.y += p.vy;

      // Wrap smoothly around screen edges
      if (p.x < -20) p.x = w + 20;
      else if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20;
      else if (p.y > h + 20) p.y = -20;
    }

    // Draw constellation links between nearby particles
    ctx.lineWidth = 1;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < linkDist) {
          const alpha = (1 - dist / linkDist) * palette.lineAlpha;
          ctx.strokeStyle = `rgba(${palette.primary}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Draw subtle links from mouse cursor to nearest particles
      if (mouse.inside) {
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < mouseDist) {
          const mAlpha = (1 - md / mouseDist) * (palette.lineAlpha * 1.45);
          ctx.strokeStyle = `rgba(${palette.secondary}, ${mAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    // Draw particles & crypto glyphs
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const rgb = palette[p.tone];
      const twinkle = 0.72 + 0.28 * Math.sin(p.phase + now * 0.0005);
      const color = `rgba(${rgb}, ${(palette.textAlpha * twinkle).toFixed(3)})`;

      if (p.kind === 'dot') {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'lock') {
        drawMiniLock(ctx, p.x, p.y, p.size, color);
      } else if (p.kind === 'key') {
        drawMiniKey(ctx, p.x, p.y, p.size, color);
      } else {
        ctx.fillStyle = color;
        ctx.font = `700 ${Math.round(p.size)}px monospace`;
        ctx.fillText(p.kind, p.x, p.y);
      }
    }

    // Draw soft expanding click ripples on canvas
    for (let i = canvasState.ripples.length - 1; i >= 0; i--) {
      const rp = canvasState.ripples[i];
      rp.r += 3.2;
      rp.alpha *= 0.94;
      if (rp.alpha < 0.015 || rp.r > rp.maxR) {
        canvasState.ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(${palette.secondary}, ${rp.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    canvasState.rafId = requestAnimationFrame(tickCanvas);
  }

  function setCanvasActive(shouldRun) {
    if (!canvasState.canvas) return;
    if (shouldRun && !canvasState.active) {
      canvasState.active = true;
      resizeCanvas();
      canvasState.rafId = requestAnimationFrame(tickCanvas);
    } else if (!shouldRun && canvasState.active) {
      canvasState.active = false;
      if (canvasState.rafId) {
        cancelAnimationFrame(canvasState.rafId);
        canvasState.rafId = null;
      }
    }
  }

  function initCanvas() {
    const canvas = document.getElementById('homeCanvas');
    if (!canvas || !canvas.getContext) return;

    canvasState.canvas = canvas;
    canvasState.ctx = canvas.getContext('2d');
    resizeCanvas();

    global.addEventListener('resize', () => {
      if (canvasState.active) resizeCanvas();
    });

    const homeView = document.getElementById('homeView');
    if (homeView) {
      homeView.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        canvasState.mouse.x = e.clientX - rect.left;
        canvasState.mouse.y = e.clientY - rect.top;
        canvasState.mouse.inside = true;
      });
      homeView.addEventListener('mouseleave', () => {
        canvasState.mouse.inside = false;
      });
      homeView.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('button, a')) return;
        const rect = canvas.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        canvasState.ripples.push({ x: cx, y: cy, r: 8, maxR: 170, alpha: 0.55 });
        // Push nearby particles gently outward like a soft shockwave
        for (let i = 0; i < canvasState.particles.length; i++) {
          const p = canvasState.particles[i];
          const dx = p.x - cx;
          const dy = p.y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > 4 && dist < 190) {
            const force = (1 - dist / 190) * 1.45;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }
      });
    }
  }

  /* =========================================================================
   * 2. Custom Interactive Magnetic Cursor + Click Ripple
   * ========================================================================= */

  const INTERACTIVE_SELECTOR =
    'button, a, .portal-card, .mode-tab, .algo-nav-btn, .stage-view-tab, .vault-tab, .game-level-btn, .game-choice-btn, .aes-round-btn, select, input[type="range"]';
  const TEXT_INPUT_SELECTOR = 'input[type="text"], input[type="password"], input[type="search"], textarea, [contenteditable="true"]';

  function initCustomCursor() {
    const isFinePointer =
      global.matchMedia && global.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const isCoarseOnly =
      global.matchMedia && global.matchMedia('(pointer: coarse)').matches && !isFinePointer;
    if (!isFinePointer || isCoarseOnly) return;

    const dot = document.getElementById('customCursorDot');
    const ring = document.getElementById('customCursorRing');
    if (!dot || !ring) return;

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let visible = false;
    let magneticTarget = null;
    let overText = false;
    let touchDetected = false;
    let cursorEnabled = false;
    let rafId = null;

    function syncCursorAvailability() {
      const shouldEnable = !touchDetected && global.innerWidth >= 768;
      if (shouldEnable === cursorEnabled) return;
      cursorEnabled = shouldEnable;

      if (cursorEnabled) {
        document.body.classList.add('has-custom-cursor');
        if (!rafId) rafId = requestAnimationFrame(animateCursor);
      } else {
        document.body.classList.remove('has-custom-cursor');
        visible = false;
        magneticTarget = null;
        dot.classList.add('is-hidden');
        ring.classList.add('is-hidden');
        ring.classList.remove('is-magnetic', 'is-pressed');
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    }

    function disableOnTouch() {
      if (touchDetected) return;
      touchDetected = true;
      syncCursorAvailability();
    }

    // Immediately disable custom cursor on any touch interaction
    document.addEventListener('touchstart', disableOnTouch, { passive: true });
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType === 'touch') disableOnTouch();
      },
      { passive: true }
    );
    global.addEventListener('resize', syncCursorAvailability, { passive: true });

    syncCursorAvailability();

    function spawnRipple(x, y) {
      if (!cursorEnabled) return;
      const ripple = document.createElement('span');
      ripple.className = 'cx-click-ripple';
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 520);
    }

    document.addEventListener(
      'mousemove',
      (e) => {
        if (!cursorEnabled) return;
        mx = e.clientX;
        my = e.clientY;
        if (!visible) {
          rx = mx;
          ry = my;
          visible = true;
        }

        const target = e.target;
        overText = Boolean(target && target.closest && target.closest(TEXT_INPUT_SELECTOR));
        dot.classList.toggle('is-hidden', overText);
        ring.classList.toggle('is-hidden', overText);

        if (overText) {
          magneticTarget = null;
          ring.classList.remove('is-magnetic');
          return;
        }

        const interactive = target && target.closest ? target.closest(INTERACTIVE_SELECTOR) : null;
        if (interactive && !interactive.disabled) {
          magneticTarget = interactive;
          ring.classList.add('is-magnetic');
        } else {
          magneticTarget = null;
          ring.classList.remove('is-magnetic');
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      visible = false;
      dot.classList.add('is-hidden');
      ring.classList.add('is-hidden');
    });

    document.addEventListener('mousedown', (e) => {
      if (!cursorEnabled || overText) return;
      ring.classList.add('is-pressed');
      spawnRipple(e.clientX, e.clientY);
    });

    document.addEventListener('mouseup', () => {
      ring.classList.remove('is-pressed');
    });

    function animateCursor() {
      if (!cursorEnabled) {
        rafId = null;
        return;
      }
      if (visible && !overText) {
        let targetX = mx;
        let targetY = my;

        // Subtle magnetic pull toward center of hovered interactive control
        if (magneticTarget && document.body.contains(magneticTarget)) {
          const rect = magneticTarget.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          targetX = mx + (cx - mx) * 0.24;
          targetY = my + (cy - my) * 0.24;
        }

        rx += (targetX - rx) * 0.18;
        ry += (targetY - ry) * 0.18;

        dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
        ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
      }
      rafId = requestAnimationFrame(animateCursor);
    }
  }

  /* =========================================================================
   * 3. 3D Tilt & Edge Glow for Minimalist Glassmorphism Portal Cards
   * ========================================================================= */

  function initPortalCardTilt() {
    const canHover = global.matchMedia && global.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    document.querySelectorAll('.portal-card-min').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        if (global.innerWidth < 768) return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;

        const rotateY = (px - 0.5) * 16; // -8deg .. +8deg
        const rotateX = (0.5 - py) * 16;

        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px) scale(1.02)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* =========================================================================
   * 4. Calm Linear/Apple Fade-Slide Portal Transition
   * ========================================================================= */

  function prefersReducedMotion() {
    return Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  let portalBusy = false;

  function triggerPortalTransition(_event, cardEl, onSwitch) {
    if (portalBusy) return;

    if (CryptoLab.Sound && typeof CryptoLab.Sound.tick === 'function') {
      CryptoLab.Sound.tick();
    }

    if (prefersReducedMotion()) {
      if (typeof onSwitch === 'function') onSwitch();
      return;
    }

    portalBusy = true;
    const homeView = document.getElementById('homeView');
    if (cardEl) cardEl.classList.add('is-selecting');
    if (homeView) homeView.classList.add('is-exiting');

    setTimeout(() => {
      if (typeof onSwitch === 'function') onSwitch();
      if (cardEl) cardEl.classList.remove('is-selecting');
      if (homeView) homeView.classList.remove('is-exiting');
      portalBusy = false;
    }, 170);
  }

  /* =========================================================================
   * 5. Crypto Micro-Interactions (60fps + prefers-reduced-motion aware):
   *    - Text Scramble Effect (Arabic & English safe, 260-300ms)
   *    - Welcome Portal Decryption Title Scramble
   *    - Live Entropy / Hash Ticker in Footer
   *    - Soft Output Glow Pulse
   * ========================================================================= */

  function scrambleElementText(el, finalText, durationMs) {
    if (!el) return;
    const target = String(finalText == null ? '' : finalText);

    if (el._scrambleTimer) {
      cancelAnimationFrame(el._scrambleTimer);
      el._scrambleTimer = null;
    }

    if (prefersReducedMotion() || !target.trim()) {
      el.textContent = target;
      return;
    }

    const chars = Array.from(target);
    const len = chars.length;
    const hasArabic = /[\u0600-\u06FF]/.test(target);
    const pool = hasArabic
      ? '01#@⊕ابتثجحخدذرزسشصضطظعغفقكلمنهوي'
      : '01#X@⊕%A9F$K7Q3Z';
    const start = performance.now();
    const duration = typeof durationMs === 'number' ? durationMs : 280;

    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const locked = Math.floor(p * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = chars[i];
        if (i < locked || ch === ' ' || ch === '\n' || ch === '\t') {
          out += ch;
        } else {
          out += pool[(Math.floor(now / 30) + i * 7) % pool.length];
        }
      }
      el.textContent = out;
      if (p < 1) {
        el._scrambleTimer = requestAnimationFrame(step);
      } else {
        el.textContent = target;
        el._scrambleTimer = null;
      }
    }

    el._scrambleTimer = requestAnimationFrame(step);
  }

  function animateWelcomeTitle() {
    const titleEl = document.getElementById('welcomeLogoTitle');
    if (!titleEl) return;
    const target = titleEl.getAttribute('data-text') || 'CryptoLab';
    scrambleElementText(titleEl, target, 420);
  }

  function runScrambleEffect(el) {
    if (!el) return;
    const original = el.getAttribute('data-text') || el._scrambleOrig || el.textContent;
    if (!original || !original.trim()) return;
    el._scrambleOrig = original;
    scrambleElementText(el, original, 280);
  }

  function initScrambleHover() {
    if (prefersReducedMotion()) return;
    const canHover = global.matchMedia && global.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    document.querySelectorAll('[data-scramble-hover]').forEach((el) => {
      const triggerEl = el.closest('.portal-card-min, #brandHomeBtn') || el;
      triggerEl.addEventListener('mouseenter', () => {
        if (!el._scrambleTimer) {
          runScrambleEffect(el);
        }
      });
    });
  }

  function initEntropyTicker() {
    const hashEl = document.getElementById('liveEntropyHash');
    const wrapEl = document.getElementById('liveEntropyTicker');
    if (!hashEl) return;

    let stateHash = (Date.now() ^ 0x9e3779b9) >>> 0;
    let lastUpdate = 0;

    function mixAndRender(x, y, salt) {
      const now = performance.now();
      if (now - lastUpdate < 90) return;
      lastUpdate = now;

      let h = stateHash ^ ((x & 0xffff) << 16) ^ (y & 0xffff) ^ (salt || 0);
      h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
      h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
      stateHash = (h ^ (h >>> 16)) >>> 0;

      const hex = stateHash.toString(16).toUpperCase().padStart(8, '0');
      hashEl.textContent = `0x${hex.slice(0, 4)}·${hex.slice(4, 8)}`;
      if (wrapEl && !prefersReducedMotion()) {
        wrapEl.classList.add('is-pulsing');
        clearTimeout(wrapEl._pulseT);
        wrapEl._pulseT = setTimeout(() => wrapEl.classList.remove('is-pulsing'), 180);
      }
    }

    document.addEventListener(
      'pointermove',
      (e) => mixAndRender(e.clientX | 0, e.clientY | 0, 0x31),
      { passive: true }
    );
    document.addEventListener(
      'keydown',
      (e) => mixAndRender(e.keyCode || 17, Date.now() & 0xfff, 0x7a),
      { passive: true }
    );
    document.addEventListener(
      'click',
      (e) => mixAndRender(e.clientX | 0, e.clientY | 0, 0xf5),
      { passive: true }
    );
  }

  let lockFlashTimer = null;

  function triggerLockPulse(isUnlock, resultBoxEl) {
    if (prefersReducedMotion()) return;

    const flash = document.getElementById('cryptoLockFlash');
    if (flash) {
      flash.classList.remove('hidden', 'is-locking', 'is-unlocking');
      void flash.offsetWidth;
      flash.classList.add(isUnlock ? 'is-unlocking' : 'is-locking');
      clearTimeout(lockFlashTimer);
      lockFlashTimer = setTimeout(() => {
        flash.classList.add('hidden');
        flash.classList.remove('is-locking', 'is-unlocking');
      }, 540);
    }

    if (resultBoxEl) {
      resultBoxEl.classList.remove('result-glow-pulse');
      void resultBoxEl.offsetWidth;
      resultBoxEl.classList.add('result-glow-pulse');
      setTimeout(() => resultBoxEl.classList.remove('result-glow-pulse'), 620);
    }
  }

  /* =========================================================================
   * 6. Quiet Waves of Data (Ambient Data Tide Dot-Wave Canvas Behind Glass)
   * ========================================================================= */

  const wavesState = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    rafId: null,
    phase: 0,
  };

  function resizeWavesCanvas() {
    if (!wavesState.canvas) return;
    wavesState.dpr = Math.min(global.devicePixelRatio || 1, 2);
    wavesState.width = Math.max(320, global.innerWidth || 1280);
    wavesState.height = Math.max(320, global.innerHeight || 720);
    wavesState.canvas.width = Math.round(wavesState.width * wavesState.dpr);
    wavesState.canvas.height = Math.round(wavesState.height * wavesState.dpr);
    wavesState.ctx.setTransform(wavesState.dpr, 0, 0, wavesState.dpr, 0, 0);
  }

  function tickQuietWaves() {
    if (!wavesState.canvas || !wavesState.ctx) return;
    const { ctx, width: w, height: h } = wavesState;
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';

    wavesState.phase += 0.0085;
    ctx.clearRect(0, 0, w, h);

    // Reduce waves density by ~70% on mobile for buttery 60fps Safari rendering
    const mobile = isMobileViewport();
    const rows = mobile ? 2 : 4;
    const stepX = mobile ? 56 : 24;
    for (let r = 0; r < rows; r++) {
      const baseY = h * (0.26 + r * 0.18);
      const amp = 22 + r * 8;
      const freq = 0.0042 + r * 0.0011;
      const speed = wavesState.phase * (1 + r * 0.22);
      const colorRgb =
        r % 2 === 0
          ? isDark
            ? '225, 29, 72'
            : '27, 107, 120'
          : isDark
          ? '148, 214, 218'
          : '58, 163, 174';

      // Subtle connecting wave strand
      ctx.beginPath();
      for (let x = 0; x <= w; x += stepX) {
        const y =
          baseY +
          Math.sin(x * freq + speed) * amp +
          Math.cos(x * freq * 0.55 - speed * 0.7) * (amp * 0.35);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${colorRgb}, ${isDark ? 0.12 : 0.09})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Luminous wave dots
      for (let x = 0; x <= w; x += stepX) {
        const y =
          baseY +
          Math.sin(x * freq + speed) * amp +
          Math.cos(x * freq * 0.55 - speed * 0.7) * (amp * 0.35);
        const pulse = 0.55 + 0.45 * Math.sin(x * 0.015 + speed * 1.6 + r);
        const radius = 1.2 + pulse * 1.4;
        const alpha = (isDark ? 0.38 : 0.24) * pulse;
        ctx.fillStyle = `rgba(${colorRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    wavesState.rafId = requestAnimationFrame(tickQuietWaves);
  }

  function initQuietWaves() {
    if (prefersReducedMotion()) return;
    const canvas = document.getElementById('dataWavesCanvas');
    if (!canvas || !canvas.getContext) return;
    wavesState.canvas = canvas;
    wavesState.ctx = canvas.getContext('2d');
    resizeWavesCanvas();
    global.addEventListener('resize', resizeWavesCanvas, { passive: true });
    wavesState.rafId = requestAnimationFrame(tickQuietWaves);
  }

  /* =========================================================================
   * 7. 3D Particle Point Cloud Loader (Rotating 3D Sphere in #3AA3AE / #94D6DA)
   * ========================================================================= */

  const pcState = {
    overlay: null,
    canvas: null,
    ctx: null,
    labelEl: null,
    points: [],
    rafId: null,
    hideTimer: null,
    rotY: 0,
    rotX: 0.28,
    active: false,
  };

  function buildSpherePoints(count) {
    // Fibonacci golden-angle distribution on a unit 3D sphere
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / Math.max(1, count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      pts.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        glow: i % 3 === 0,
      });
    }
    return pts;
  }

  function tickPointCloud() {
    if (!pcState.active || !pcState.ctx || !pcState.canvas) return;
    const ctx = pcState.ctx;
    const size = 220;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 72;
    const fov = 260;

    pcState.rotY += 0.032;
    pcState.rotX += 0.011;

    ctx.clearRect(0, 0, size, size);

    const cosY = Math.cos(pcState.rotY);
    const sinY = Math.sin(pcState.rotY);
    const cosX = Math.cos(pcState.rotX);
    const sinX = Math.sin(pcState.rotX);

    const projected = [];
    for (let i = 0; i < pcState.points.length; i++) {
      const p = pcState.points[i];
      // Rotate around Y then X
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      const scale = fov / (fov + z2 * radius + 120);
      projected.push({
        sx: cx + x1 * radius * scale,
        sy: cy + y2 * radius * scale,
        z: z2,
        scale,
        glow: p.glow,
      });
    }

    // Painter's depth sort (back to front)
    projected.sort((a, b) => a.z - b.z);

    for (let i = 0; i < projected.length; i++) {
      const pt = projected[i];
      const depth = (pt.z + 1) / 2; // 0 (back) -> 1 (front)
      const alpha = 0.2 + depth * 0.8;
      const r = 1.1 + depth * 2.1;
      ctx.fillStyle = pt.glow
        ? `rgba(148, 214, 218, ${alpha.toFixed(3)})`
        : `rgba(58, 163, 174, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    pcState.rafId = requestAnimationFrame(tickPointCloud);
  }

  function showPointCloudLoader(labelText, durationMs) {
    if (prefersReducedMotion()) {
      hidePointCloudLoader(true);
      return;
    }
    try {
      if (!pcState.overlay) {
        pcState.overlay = document.getElementById('pointCloudLoader');
        pcState.canvas = document.getElementById('pointCloudCanvas');
        pcState.labelEl = document.getElementById('pointCloudLabel');
        if (pcState.canvas && pcState.canvas.getContext) {
          const dpr = Math.min(global.devicePixelRatio || 1, 2);
          pcState.canvas.width = 220 * dpr;
          pcState.canvas.height = 220 * dpr;
          pcState.ctx = pcState.canvas.getContext('2d');
          pcState.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          pcState.points = buildSpherePoints(isMobileViewport() ? 40 : 130);
        }
      }
      if (!pcState.overlay || !pcState.ctx) {
        hidePointCloudLoader(true);
        return;
      }

      if (pcState.labelEl && labelText) {
        pcState.labelEl.textContent = labelText;
      }

      clearTimeout(pcState.hideTimer);
      clearTimeout(pcState.fadeTimer);
      pcState.overlay.style.display = 'grid';
      pcState.overlay.classList.remove('hidden', 'is-fading');
      if (!pcState.active) {
        pcState.active = true;
        pcState.rafId = requestAnimationFrame(tickPointCloud);
      }

      const ms = Math.min(1200, Math.max(220, typeof durationMs === 'number' ? durationMs : 520));
      pcState.hideTimer = setTimeout(() => {
        hidePointCloudLoader(false);
      }, ms);
    } catch (_) {
      hidePointCloudLoader(true);
    }
  }

  function hidePointCloudLoader(immediate) {
    const overlay = pcState.overlay || document.getElementById('pointCloudLoader');
    clearTimeout(pcState.hideTimer);
    clearTimeout(pcState.fadeTimer);

    const finalizeHide = () => {
      pcState.active = false;
      if (pcState.rafId) {
        cancelAnimationFrame(pcState.rafId);
        pcState.rafId = null;
      }
      if (overlay) {
        overlay.classList.add('hidden');
        overlay.classList.remove('is-fading');
        overlay.style.display = 'none';
      }
    };

    if (!overlay || immediate) {
      finalizeHide();
      return;
    }

    overlay.classList.add('is-fading');
    pcState.fadeTimer = setTimeout(finalizeHide, 240);
  }

  /* =========================================================================
   * 8. Subtle Winter Snow Engine (60fps Falling Flakes + Snow Caps Toggle)
   * ========================================================================= */

  const WINTER_KEY = 'cryptolab-winter';
  const snowState = {
    enabled: true,
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    flakes: [],
    rafId: null,
    active: false,
  };

  function createFlakes(count, w, h) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.0 + Math.random() * 2.1,
        vy: 0.28 + Math.random() * 0.55,
        vx: (Math.random() - 0.5) * 0.22,
        phase: Math.random() * Math.PI * 2,
        sway: 0.25 + Math.random() * 0.45,
        alpha: 0.28 + Math.random() * 0.52,
      });
    }
    return arr;
  }

  function resizeSnowCanvas() {
    if (!snowState.canvas) return;
    const mobile = isMobileViewport();
    snowState.dpr = Math.min(global.devicePixelRatio || 1, mobile ? 1.25 : 2);
    snowState.width = Math.max(320, global.innerWidth || 1280);
    snowState.height = Math.max(320, global.innerHeight || 720);
    snowState.canvas.width = Math.round(snowState.width * snowState.dpr);
    snowState.canvas.height = Math.round(snowState.height * snowState.dpr);
    snowState.ctx.setTransform(snowState.dpr, 0, 0, snowState.dpr, 0, 0);

    // 70% fewer snowflakes on mobile (17 vs 58) for silky 60fps scrolling
    const target = mobile ? 17 : 58;
    if (snowState.flakes.length !== target) {
      snowState.flakes = createFlakes(target, snowState.width, snowState.height);
    }
  }

  function tickWinterSnow() {
    if (!snowState.active || !snowState.ctx) return;
    const { ctx, width: w, height: h, flakes } = snowState;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.phase += 0.012;
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.phase) * f.sway;

      if (f.y > h + 6) {
        f.y = -6;
        f.x = Math.random() * w;
      }
      if (f.x < -8) f.x = w + 8;
      else if (f.x > w + 8) f.x = -8;

      const a = isLight ? f.alpha * 0.85 : f.alpha * 0.72;
      ctx.fillStyle = isLight
        ? `rgba(255, 255, 255, ${a.toFixed(3)})`
        : `rgba(237, 248, 248, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    snowState.rafId = requestAnimationFrame(tickWinterSnow);
  }

  function setWinterEnabled(flag) {
    snowState.enabled = Boolean(flag);
    try {
      localStorage.setItem(WINTER_KEY, snowState.enabled ? 'on' : 'off');
    } catch (_) {}

    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('winter-active', snowState.enabled);
    }

    if (snowState.canvas) {
      snowState.canvas.style.display = snowState.enabled ? 'block' : 'none';
    }

    if (snowState.enabled && !prefersReducedMotion() && snowState.canvas && snowState.ctx) {
      if (!snowState.active) {
        snowState.active = true;
        resizeSnowCanvas();
        snowState.rafId = requestAnimationFrame(tickWinterSnow);
      }
    } else {
      snowState.active = false;
      if (snowState.rafId) {
        cancelAnimationFrame(snowState.rafId);
        snowState.rafId = null;
      }
      if (snowState.ctx) {
        snowState.ctx.clearRect(0, 0, snowState.width, snowState.height);
      }
    }
  }

  function initWinterSnow() {
    let saved = null;
    try {
      saved = localStorage.getItem(WINTER_KEY);
    } catch (_) {}
    snowState.enabled = saved === 'off' ? false : true;

    const canvas = document.getElementById('winterSnowCanvas');
    if (canvas && canvas.getContext) {
      snowState.canvas = canvas;
      snowState.ctx = canvas.getContext('2d');
      global.addEventListener('resize', () => {
        if (snowState.active) resizeSnowCanvas();
      }, { passive: true });
    }
    setWinterEnabled(snowState.enabled);
  }

  /* =========================================================================
   * Public API
   * ========================================================================= */

  CryptoLab.HomeFX = {
    init() {
      initQuietWaves();
      initWinterSnow();
      initCanvas();
      if (!isMobileViewport()) {
        initCustomCursor();
        initPortalCardTilt();
        initScrambleHover();
        initEntropyTicker();
      }
    },
    setCanvasActive,
    triggerPortalTransition,
    triggerLockPulse,
    scrambleElementText,
    animateWelcomeTitle,
    prefersReducedMotion,
    showPointCloudLoader,
    hidePointCloudLoader,
    isWinterEnabled() {
      return snowState.enabled;
    },
    setWinterEnabled,
    toggleWinter() {
      setWinterEnabled(!snowState.enabled);
      return snowState.enabled;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
