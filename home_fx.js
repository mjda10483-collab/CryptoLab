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
          primary: '99, 102, 241',
          secondary: '34, 211, 238',
          amber: '251, 191, 36',
          textAlpha: 0.42,
          lineAlpha: 0.22,
        }
      : {
          primary: '55, 48, 163',
          secondary: '14, 116, 144',
          amber: '180, 83, 9',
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

  function resizeCanvas() {
    if (!canvasState.canvas) return;
    const rect = canvasState.canvas.parentElement.getBoundingClientRect();
    canvasState.dpr = Math.min(global.devicePixelRatio || 1, 2);
    canvasState.width = Math.max(320, rect.width);
    canvasState.height = Math.max(320, rect.height);
    canvasState.canvas.width = Math.round(canvasState.width * canvasState.dpr);
    canvasState.canvas.height = Math.round(canvasState.height * canvasState.dpr);
    canvasState.ctx.setTransform(canvasState.dpr, 0, 0, canvasState.dpr, 0, 0);

    const targetCount = Math.min(76, Math.max(36, Math.floor((canvasState.width * canvasState.height) / 18000)));
    if (Math.abs(canvasState.particles.length - targetCount) > 10 || canvasState.particles.length === 0) {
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
   * 4. Cinematic Portal Shockwave + Digital Scatter Transition
   * ========================================================================= */

  let portalBusy = false;

  function triggerPortalTransition(event, cardEl, onSwitch) {
    if (portalBusy) return;
    portalBusy = true;

    const layer = document.getElementById('portalTransitionLayer');
    const rect = cardEl ? cardEl.getBoundingClientRect() : { left: global.innerWidth / 2, top: global.innerHeight / 2, width: 0, height: 0 };
    const originX = event && event.clientX ? event.clientX : rect.left + rect.width / 2;
    const originY = event && event.clientY ? event.clientY : rect.top + rect.height / 2;

    const accent =
      (cardEl && cardEl.getAttribute('data-portal-accent')) || 'var(--accent-primary)';

    if (CryptoLab.Sound && typeof CryptoLab.Sound.portal === 'function') {
      CryptoLab.Sound.portal();
    }

    if (cardEl) {
      cardEl.classList.add('is-launching');
    }

    if (!layer) {
      if (typeof onSwitch === 'function') onSwitch();
      portalBusy = false;
      return;
    }

    layer.innerHTML = '';
    layer.style.setProperty('--ox', `${originX}px`);
    layer.style.setProperty('--oy', `${originY}px`);
    layer.style.setProperty('--portal-accent', accent);
    layer.classList.remove('hidden', 'is-fading');
    layer.classList.add('is-active');

    // Expanding shockwave ring + radial energy veil
    const ring1 = document.createElement('div');
    ring1.className = 'portal-shockwave-ring';
    const ring2 = document.createElement('div');
    ring2.className = 'portal-shockwave-ring ring-secondary';
    const flash = document.createElement('div');
    flash.className = 'portal-radial-veil';
    layer.appendChild(flash);
    layer.appendChild(ring1);
    layer.appendChild(ring2);

    // Digital scatter burst (0, 1, hex glyphs flying outward)
    const glyphs = ['0', '1', '01', '⊕', 'A', 'F', '◈', '10'];
    for (let i = 0; i < 24; i++) {
      const sp = document.createElement('span');
      sp.className = 'portal-scatter-bit';
      sp.textContent = glyphs[i % glyphs.length];
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const dist = 120 + Math.random() * 260;
      sp.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
      sp.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist)}px`);
      layer.appendChild(sp);
    }

    // Switch view cleanly at peak glow
    setTimeout(() => {
      if (typeof onSwitch === 'function') onSwitch();
      layer.classList.add('is-fading');
      if (cardEl) cardEl.classList.remove('is-launching');
    }, 280);

    // Clean up overlay after fade-out
    setTimeout(() => {
      layer.classList.remove('is-active', 'is-fading');
      layer.classList.add('hidden');
      layer.innerHTML = '';
      portalBusy = false;
    }, 620);
  }

  /* =========================================================================
   * 5. Crypto Micro-Interactions:
   *    - Cipher-Scramble Hover on Logo & Portal Card Titles
   *    - Live Entropy / Hash Ticker in Footer
   *    - Interactive Lock/Unlock Flash + Result Box Glow Pulse
   * ========================================================================= */

  function runScrambleEffect(el) {
    if (!el) return;
    if (el._scrambleTimer) {
      cancelAnimationFrame(el._scrambleTimer);
      el._scrambleTimer = null;
      if (el._scrambleOrig !== undefined) el.textContent = el._scrambleOrig;
    }

    const original = el.textContent;
    if (!original || !original.trim()) return;
    el._scrambleOrig = original;

    const chars = Array.from(original);
    const pool = '01#X@⊕%A9F$';
    const start = performance.now();
    const duration = 300;

    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const locked = Math.floor(p * chars.length);
      let out = '';
      for (let i = 0; i < chars.length; i++) {
        if (i < locked || chars[i] === ' ') {
          out += chars[i];
        } else {
          out += pool[(Math.floor(now / 32) + i * 5) % pool.length];
        }
      }
      el.textContent = out;
      if (p < 1) {
        el._scrambleTimer = requestAnimationFrame(step);
      } else {
        el.textContent = el._scrambleOrig;
        el._scrambleTimer = null;
      }
    }

    el._scrambleTimer = requestAnimationFrame(step);
  }

  function initScrambleHover() {
    const canHover = global.matchMedia && global.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    document.querySelectorAll('[data-scramble-hover]').forEach((el) => {
      const triggerEl = el.closest('.portal-card-min, #brandHomeBtn') || el;
      triggerEl.addEventListener('mouseenter', () => {
        // Always capture the freshest translated text before scrambling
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
      if (now - lastUpdate < 90) return; // Ultra-lightweight throttle
      lastUpdate = now;

      let h = stateHash ^ ((x & 0xffff) << 16) ^ (y & 0xffff) ^ (salt || 0);
      h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
      h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
      stateHash = (h ^ (h >>> 16)) >>> 0;

      const hex = stateHash.toString(16).toUpperCase().padStart(8, '0');
      hashEl.textContent = `0x${hex.slice(0, 4)}·${hex.slice(4, 8)}`;
      if (wrapEl) {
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
    const flash = document.getElementById('cryptoLockFlash');
    if (flash) {
      flash.classList.remove('hidden', 'is-locking', 'is-unlocking');
      // Force reflow so rapid clicks restart animation cleanly
      void flash.offsetWidth;
      flash.classList.add(isUnlock ? 'is-unlocking' : 'is-locking');
      clearTimeout(lockFlashTimer);
      lockFlashTimer = setTimeout(() => {
        flash.classList.add('hidden');
        flash.classList.remove('is-locking', 'is-unlocking');
      }, 620);
    }

    if (resultBoxEl) {
      resultBoxEl.classList.remove('result-glow-pulse');
      void resultBoxEl.offsetWidth;
      resultBoxEl.classList.add('result-glow-pulse');
      setTimeout(() => resultBoxEl.classList.remove('result-glow-pulse'), 650);
    }
  }

  /* =========================================================================
   * Public API
   * ========================================================================= */

  CryptoLab.HomeFX = {
    init() {
      initCanvas();
      initCustomCursor();
      initPortalCardTilt();
      initScrambleHover();
      initEntropyTicker();
    },
    setCanvasActive,
    triggerPortalTransition,
    triggerLockPulse,
  };
})(typeof window !== 'undefined' ? window : globalThis);
