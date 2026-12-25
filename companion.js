/**
 * CryptoLab — Edge-Walking Stickman Companion (Pure SVG + 60fps Vanilla JS)
 * ----------------------------------------------------------------------------
 * Minimalist faceless line-art companion that freely walks along the bottom
 * edge, climbs side walls, hops onto active card borders and dangles its legs,
 * sips steaming coffee / contemplates 0 & 1 / waves when idle, and reacts to
 * encryption, steganography, cryptanalysis, and password strength events.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});
  const STORAGE_KEY = 'cryptolab-companion';

  const ACTOR_W = 48;
  const ACTOR_H = 54;

  const state = {
    enabled: true,
    presenterHidden: false,
    mounted: false,
    rafId: null,
    lastTs: 0,

    // Position (x = horizontal center, y = bottom feet contact point)
    x: 110,
    y: 500,
    facing: 1, // 1 = right, -1 = left
    rotation: 0, // deg (0 upright, -90/90 climbing walls)

    // State machine: 'walk-floor' | 'idle-floor' | 'climb-wall' | 'jump' | 'sit-card' | 'react'
    mode: 'walk-floor',
    timer: 0,
    duration: 3.5,
    phase: 0,

    // Wall climbing
    wallSide: 'left', // 'left' | 'right'
    wallDir: -1, // -1 up, 1 down
    wallTargetY: 220,

    // Parabolic jump
    jumpStartX: 0,
    jumpStartY: 0,
    jumpEndX: 0,
    jumpEndY: 0,
    jumpArc: 65,
    jumpAfterMode: 'idle-floor',
    jumpAfterProp: 'none',

    // Seated card anchor
    hostEl: null,
    hostOffsetX: 60,

    // Active prop / idle / reaction animation
    // 'none' | 'coffee' | 'binary' | 'wave' | 'classic' | 'lock' | 'unlock' | 'stego' | 'magnify' | 'pw-weak' | 'pw-strong'
    prop: 'none',

    // DOM refs
    layerEl: null,
    actorEl: null,
    svgParts: null,
    lastRenderedProp: null,
  };

  function isVisibleNow() {
    return state.enabled && !state.presenterHidden && !document.hidden;
  }

  function getFloorY() {
    const footer = document.getElementById('appFooter');
    const fh = footer ? footer.getBoundingClientRect().height : 44;
    return Math.max(140, global.innerHeight - fh - 1);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function findVisibleCards() {
    const candidates = document.querySelectorAll(
      'main:not(.hidden) .card, main:not(.hidden) .story-banner, main:not(.hidden) .portal-card-min, main:not(.hidden) .result-box:not(.hidden)'
    );
    const valid = [];
    const vh = global.innerHeight;
    const vw = global.innerWidth;
    candidates.forEach((el) => {
      if (!el.offsetParent) return;
      const r = el.getBoundingClientRect();
      // Top edge must be comfortably visible below topbar (76px) and above bottom floor
      if (r.width >= 140 && r.height >= 48 && r.top >= 96 && r.top <= vh - 110 && r.left >= 0 && r.right <= vw + 8) {
        valid.push({ el, rect: r });
      }
    });
    return valid;
  }

  /* =========================================================================
   * 1. SVG Stickman Builder & Dynamic Prop Layer
   * ========================================================================= */

  function buildActorSvg() {
    return `
      <svg class="sm-svg" width="${ACTOR_W}" height="${ACTOR_H}" viewBox="0 0 48 54" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="sm-body-group">
          <circle id="smHead" cx="24" cy="12" r="5.6" class="sm-stroke sm-head"/>
          <line id="smTorso" x1="24" y1="18" x2="24" y2="34" class="sm-stroke"/>
          <polyline id="smArmL" points="24,21 17,27 14,32" class="sm-stroke"/>
          <polyline id="smArmR" points="24,21 31,27 34,32" class="sm-stroke"/>
          <polyline id="smLegL" points="24,34 19,43 18,52" class="sm-stroke"/>
          <polyline id="smLegR" points="24,34 29,43 30,52" class="sm-stroke"/>
          <g id="smPropLayer"></g>
        </g>
      </svg>
    `;
  }

  function renderPropSvg(prop) {
    if (!state.svgParts || state.lastRenderedProp === prop) return;
    state.lastRenderedProp = prop;
    const g = state.svgParts.propLayer;
    if (!g) return;

    switch (prop) {
      case 'coffee':
        g.innerHTML = `
          <rect x="31" y="24" width="7.5" height="7" rx="1.5" class="sm-prop-accent"/>
          <path d="M38.5 25.5 C41 25.5, 41 29.5, 38.5 29.5" class="sm-prop-accent"/>
          <path class="sm-steam-1" d="M33.2 22 C32.2 20, 34.4 18.5, 33.4 16.5" class="sm-prop-soft"/>
          <path class="sm-steam-2" d="M36.3 22 C35.3 20, 37.5 18.5, 36.5 16.5" class="sm-prop-soft"/>
        `;
        break;
      case 'binary':
        g.innerHTML = `
          <text x="11" y="7" class="sm-bin-bit sm-b1">0</text>
          <text x="24" y="4.5" class="sm-bin-bit sm-b2">1</text>
          <text x="36" y="7.5" class="sm-bin-bit sm-b3">0</text>
        `;
        break;
      case 'classic':
        g.innerHTML = `
          <text x="35" y="19" class="sm-bin-bit sm-b1">A→D</text>
        `;
        break;
      case 'lock':
        g.innerHTML = `
          <rect x="31" y="23" width="9" height="7.5" rx="1.8" class="sm-prop-accent"/>
          <path d="M33 23 V20.5 a2.5 2.5 0 0 1 5 0 V23" class="sm-prop-accent"/>
        `;
        break;
      case 'unlock':
        g.innerHTML = `
          <rect x="31" y="23" width="9" height="7.5" rx="1.8" class="sm-prop-success"/>
          <path d="M33 23 V20 a2.5 2.5 0 0 1 4.9 -0.6" class="sm-prop-success"/>
        `;
        break;
      case 'stego':
        g.innerHTML = `
          <rect x="30" y="19" width="11" height="9" rx="1.6" class="sm-prop-accent"/>
          <path d="M32 26 L34.8 23 L37 25 L39 22.5" class="sm-prop-soft"/>
          <rect x="33" y="16" width="5.5" height="4" rx="0.8" class="sm-prop-success"/>
        `;
        break;
      case 'magnify':
        g.innerHTML = `
          <circle cx="36" cy="19" r="4.2" class="sm-prop-accent"/>
          <line x1="33" y1="22" x2="29.5" y2="26" class="sm-prop-accent"/>
        `;
        break;
      case 'pw-weak':
        g.innerHTML = `
          <polygon points="24,1.5 28.5,8.5 19.5,8.5" class="sm-prop-warn"/>
          <line x1="24" y1="4" x2="24" y2="6.3" class="sm-prop-warn"/>
        `;
        break;
      case 'pw-strong':
        g.innerHTML = `
          <text x="9" y="9" class="sm-star sm-b1">✦</text>
          <text x="36" y="8" class="sm-star sm-b2">✦</text>
          <text x="23" y="4" class="sm-star sm-b3">★</text>
        `;
        break;
      default:
        g.innerHTML = '';
        break;
    }
  }

  /* =========================================================================
   * 2. Articulated 60fps Limb Kinematics
   * ========================================================================= */

  function updateLimbs(t) {
    const p = state.svgParts;
    if (!p) return;

    let headY = 12;
    let torsoBottom = 34;
    let armL = '24,21 17,27 14,32';
    let armR = '24,21 31,27 34,32';
    let legL = '24,34 19,43 18,52';
    let legR = '24,34 29,43 30,52';

    if (state.mode === 'walk-floor') {
      const s = Math.sin(t * 7.5);
      const c = Math.cos(t * 7.5);
      const bob = Math.abs(c) * 1.4;
      headY = 12 - bob;
      torsoBottom = 34 - bob;

      const lx = 24 + s * 8;
      const rx = 24 - s * 8;
      const ly = 52 - Math.max(0, c) * 3.5;
      const ry = 52 - Math.max(0, -c) * 3.5;
      legL = `24,${torsoBottom.toFixed(1)} ${(24 + s * 4.5).toFixed(1)},43 ${lx.toFixed(1)},${ly.toFixed(1)}`;
      legR = `24,${torsoBottom.toFixed(1)} ${(24 - s * 4.5).toFixed(1)},43 ${rx.toFixed(1)},${ry.toFixed(1)}`;

      armL = `24,${(21 - bob).toFixed(1)} ${(24 - s * 5).toFixed(1)},27 ${(24 - s * 8).toFixed(1)},32`;
      armR = `24,${(21 - bob).toFixed(1)} ${(24 + s * 5).toFixed(1)},27 ${(24 + s * 8).toFixed(1)},32`;
    } else if (state.mode === 'climb-wall') {
      const s = Math.sin(t * 6.5);
      armL = `24,21 18,${(22 + s * 5).toFixed(1)} 16,${(15 + s * 6).toFixed(1)}`;
      armR = `24,21 30,${(22 - s * 5).toFixed(1)} 32,${(15 - s * 6).toFixed(1)}`;
      legL = `24,34 18,${(41 - s * 4).toFixed(1)} 17,${(49 - s * 5).toFixed(1)}`;
      legR = `24,34 30,${(41 + s * 4).toFixed(1)} 31,${(49 + s * 5).toFixed(1)}`;
    } else if (state.mode === 'jump') {
      headY = 11;
      torsoBottom = 32;
      armL = '24,20 16,16 12,11';
      armR = '24,20 32,16 36,11';
      legL = '24,32 18,39 20,46';
      legR = '24,32 30,39 28,46';
    } else if (state.mode === 'sit-card' || (state.mode === 'react' && state.hostEl)) {
      // Sitting on card top edge with legs dangling down over the edge!
      const swing = Math.sin(t * 2.6) * 3.8;
      const breath = Math.sin(t * 2.0) * 0.6;
      headY = 16 + breath;
      torsoBottom = 38 + breath;
      // Legs bent forward and dangling below the card border (y up to 53)
      legL = `24,${torsoBottom.toFixed(1)} 28,43 ${(26 + swing).toFixed(1)},52`;
      legR = `24,${torsoBottom.toFixed(1)} 30,43 ${(32 - swing).toFixed(1)},52`;
      armL = `24,${(25 + breath).toFixed(1)} 19,32 18,38`;
      armR = `24,${(25 + breath).toFixed(1)} 29,32 31,37`;

      // Apply pose-specific arm gestures while seated
      if (state.prop === 'coffee') {
        const sip = Math.sin(t * 1.9) > 0.4 ? -3.5 : 0;
        armR = `24,${(25 + breath).toFixed(1)} 30,${(31 + sip).toFixed(1)} 33,${(28 + sip).toFixed(1)}`;
      } else if (state.prop === 'wave') {
        const wv = Math.sin(t * 10) * 4.5;
        armR = `24,${(25 + breath).toFixed(1)} 32,21 ${(35 + wv).toFixed(1)},13`;
      } else if (state.prop === 'magnify' || state.prop === 'lock' || state.prop === 'unlock' || state.prop === 'stego') {
        const pulse = Math.sin(t * 5) * 1.6;
        armR = `24,${(25 + breath).toFixed(1)} 30,27 ${(33 + pulse).toFixed(1)},25`;
      } else if (state.prop === 'classic') {
        const push = Math.sin(t * 7) * 3.5;
        armL = `24,25 ${(29 + push).toFixed(1)},25 ${(34 + push).toFixed(1)},24`;
        armR = `24,25 ${(30 + push).toFixed(1)},28 ${(35 + push).toFixed(1)},27`;
      } else if (state.prop === 'pw-weak') {
        const sh = Math.sin(t * 14) * 2.5;
        armL = `24,25 16,20 ${(14 + sh).toFixed(1)},13`;
        armR = `24,25 32,20 ${(34 - sh).toFixed(1)},13`;
      } else if (state.prop === 'pw-strong') {
        const cheer = Math.sin(t * 9) * 3.2;
        armL = `24,24 16,17 ${(13 - cheer).toFixed(1)},10`;
        armR = `24,24 32,17 ${(35 + cheer).toFixed(1)},10`;
      }
    } else {
      // Standing idle or standing reaction on floor
      const breath = Math.sin(t * 2.2) * 0.6;
      headY = 12 + breath;
      torsoBottom = 34 + breath;
      legL = `24,${torsoBottom.toFixed(1)} 20,43 19,52`;
      legR = `24,${torsoBottom.toFixed(1)} 28,43 29,52`;
      armL = `24,${(21 + breath).toFixed(1)} 18,28 16,34`;
      armR = `24,${(21 + breath).toFixed(1)} 30,28 32,34`;

      if (state.prop === 'coffee') {
        const sip = Math.sin(t * 1.9) > 0.45 ? -4 : 0;
        armR = `24,${(21 + breath).toFixed(1)} 30,${(27 + sip).toFixed(1)} 33,${(25 + sip).toFixed(1)}`;
      } else if (state.prop === 'wave') {
        const wv = Math.sin(t * 10) * 4.5;
        armR = `24,${(21 + breath).toFixed(1)} 32,18 ${(35 + wv).toFixed(1)},10`;
      } else if (state.prop === 'magnify' || state.prop === 'lock' || state.prop === 'unlock' || state.prop === 'stego') {
        const pulse = Math.sin(t * 5) * 1.6;
        armR = `24,${(21 + breath).toFixed(1)} 30,24 ${(33 + pulse).toFixed(1)},22`;
      } else if (state.prop === 'classic') {
        const push = Math.sin(t * 7) * 3.5;
        armL = `24,21 ${(29 + push).toFixed(1)},22 ${(34 + push).toFixed(1)},21`;
        armR = `24,21 ${(30 + push).toFixed(1)},25 ${(35 + push).toFixed(1)},24`;
      } else if (state.prop === 'pw-weak') {
        const sh = Math.sin(t * 14) * 2.5;
        armL = `24,21 16,17 ${(14 + sh).toFixed(1)},10`;
        armR = `24,21 32,17 ${(34 - sh).toFixed(1)},10`;
      } else if (state.prop === 'pw-strong') {
        const hop = Math.abs(Math.sin(t * 8)) * 5;
        headY -= hop;
        torsoBottom -= hop;
        armL = `24,${(21 - hop).toFixed(1)} 16,${(15 - hop).toFixed(1)} 12,${(8 - hop).toFixed(1)}`;
        armR = `24,${(21 - hop).toFixed(1)} 32,${(15 - hop).toFixed(1)} 36,${(8 - hop).toFixed(1)}`;
        legL = `24,${torsoBottom.toFixed(1)} 19,${(43 - hop).toFixed(1)} 18,${(52 - hop).toFixed(1)}`;
        legR = `24,${torsoBottom.toFixed(1)} 29,${(43 - hop).toFixed(1)} 30,${(52 - hop).toFixed(1)}`;
      }
    }

    p.head.setAttribute('cy', headY.toFixed(1));
    p.torso.setAttribute('y1', (headY + 6).toFixed(1));
    p.torso.setAttribute('y2', torsoBottom.toFixed(1));
    p.armL.setAttribute('points', armL);
    p.armR.setAttribute('points', armR);
    p.legL.setAttribute('points', legL);
    p.legR.setAttribute('points', legR);

    renderPropSvg(state.prop);
  }

  /* =========================================================================
   * 3. Behavior State Machine (Walk / Climb / Hop to Cards / Idle / React)
   * ========================================================================= */

  function startJumpTo(targetX, targetY, afterMode, afterProp, hostEl, hostOffsetX) {
    state.mode = 'jump';
    state.timer = 0;
    state.duration = 0.62;
    state.jumpStartX = state.x;
    state.jumpStartY = state.y;
    state.jumpEndX = clamp(targetX, 28, global.innerWidth - 28);
    state.jumpEndY = targetY;
    state.jumpArc = Math.min(115, Math.max(48, Math.abs(targetX - state.x) * 0.25 + 42));
    state.facing = targetX >= state.x ? 1 : -1;
    state.rotation = 0;
    state.hostEl = hostEl || null;
    state.hostOffsetX = hostOffsetX || 50;
    state.jumpAfterMode = afterMode;
    state.jumpAfterProp = afterProp || 'none';
    state.prop = 'none';
  }

  function chooseNextRoamingBehavior() {
    const vw = global.innerWidth;
    const floorY = getFloorY();
    const cards = findVisibleCards();

    // If currently seated on a card, hop down or hop to another card
    if (state.mode === 'sit-card') {
      if (cards.length > 1 && Math.random() < 0.45) {
        const pick = pickRandom(cards);
        const offX = clamp(32 + Math.random() * Math.max(20, pick.rect.width - 72), 28, pick.rect.width - 28);
        const idleProp = pickRandom(['coffee', 'binary', 'wave', 'none']);
        startJumpTo(pick.rect.left + offX, pick.rect.top + 14, 'sit-card', idleProp, pick.el, offX);
        return;
      }
      const landX = clamp(state.x + (Math.random() - 0.5) * 160, 48, vw - 48);
      startJumpTo(landX, floorY, 'walk-floor', 'none', null, 0);
      return;
    }

    const roll = Math.random();
    if (cards.length > 0 && roll < 0.46) {
      // Hop onto a visible active card border and sit with dangling legs!
      const pick = pickRandom(cards);
      const offX = clamp(36 + Math.random() * Math.max(20, pick.rect.width - 76), 28, pick.rect.width - 28);
      const idleProp = pickRandom(['coffee', 'binary', 'wave', 'coffee']);
      startJumpTo(pick.rect.left + offX, pick.rect.top + 14, 'sit-card', idleProp, pick.el, offX);
    } else if (vw >= 640 && roll < 0.64 && state.mode === 'walk-floor') {
      // Climb left or right screen edge!
      const nearLeft = state.x < vw * 0.5;
      state.mode = 'climb-wall';
      state.wallSide = nearLeft ? 'left' : 'right';
      state.x = nearLeft ? 18 : vw - 18;
      state.rotation = nearLeft ? 90 : -90;
      state.wallDir = -1;
      state.wallTargetY = clamp(150 + Math.random() * (floorY - 260), 140, floorY - 90);
      state.prop = 'none';
      state.hostEl = null;
      state.timer = 0;
      state.duration = 4.5;
    } else if (roll < 0.85) {
      // Pause on floor for a cute idle animation (coffee / binary / wave)
      state.mode = 'idle-floor';
      state.y = floorY;
      state.rotation = 0;
      state.hostEl = null;
      state.prop = pickRandom(['coffee', 'binary', 'wave']);
      state.timer = 0;
      state.duration = 3.2 + Math.random() * 2.5;
    } else {
      // Resume walking along bottom edge
      state.mode = 'walk-floor';
      state.y = floorY;
      state.rotation = 0;
      state.hostEl = null;
      state.prop = 'none';
      state.facing = Math.random() < 0.5 ? 1 : -1;
      state.timer = 0;
      state.duration = 3.5 + Math.random() * 3.0;
    }
  }

  function stepPhysics(dt) {
    const vw = global.innerWidth;
    const floorY = getFloorY();
    state.phase += dt;
    state.timer += dt;

    if (state.mode === 'walk-floor') {
      state.y = floorY;
      state.rotation = 0;
      state.x += state.facing * 52 * dt;
      if (state.x < 34) {
        state.x = 34;
        state.facing = 1;
      } else if (state.x > vw - 34) {
        state.x = vw - 34;
        state.facing = -1;
      }
      if (state.timer >= state.duration) {
        chooseNextRoamingBehavior();
      }
    } else if (state.mode === 'idle-floor') {
      state.y = floorY;
      state.rotation = 0;
      if (state.timer >= state.duration) {
        state.mode = 'walk-floor';
        state.prop = 'none';
        state.timer = 0;
        state.duration = 3.0 + Math.random() * 2.5;
      }
    } else if (state.mode === 'climb-wall') {
      state.x = state.wallSide === 'left' ? 18 : vw - 18;
      state.y += state.wallDir * 58 * dt;
      if (state.wallDir < 0 && state.y <= state.wallTargetY) {
        // Reached wall peak: either hop onto a nearby card or climb back down
        const cards = findVisibleCards();
        if (cards.length > 0 && Math.random() < 0.65) {
          const pick = pickRandom(cards);
          const offX = clamp(40, 26, pick.rect.width - 26);
          startJumpTo(pick.rect.left + offX, pick.rect.top + 14, 'sit-card', pickRandom(['coffee', 'binary', 'wave']), pick.el, offX);
          return;
        }
        state.wallDir = 1;
      } else if (state.wallDir > 0 && state.y >= floorY) {
        state.y = floorY;
        state.rotation = 0;
        state.mode = 'walk-floor';
        state.facing = state.wallSide === 'left' ? 1 : -1;
        state.timer = 0;
        state.duration = 3.2;
      }
    } else if (state.mode === 'jump') {
      const u = clamp(state.timer / state.duration, 0, 1);
      // Keep jump destination pinned to moving card if hostEl exists
      if (state.hostEl && document.body.contains(state.hostEl)) {
        const r = state.hostEl.getBoundingClientRect();
        if (r.width > 40 && r.top >= 76 && r.top <= global.innerHeight - 60) {
          state.jumpEndX = clamp(r.left + state.hostOffsetX, 28, vw - 28);
          state.jumpEndY = r.top + 14;
        }
      }
      state.x = state.jumpStartX + (state.jumpEndX - state.jumpStartX) * u;
      const linY = state.jumpStartY + (state.jumpEndY - state.jumpStartY) * u;
      state.y = linY - Math.sin(u * Math.PI) * state.jumpArc;

      if (u >= 1) {
        state.x = state.jumpEndX;
        state.y = state.jumpEndY;
        state.mode = state.jumpAfterMode;
        state.prop = state.jumpAfterProp;
        state.timer = 0;
        state.duration = state.mode === 'react' ? 2.6 : 4.2 + Math.random() * 2.5;
      }
    } else if (state.mode === 'sit-card' || state.mode === 'react') {
      if (state.hostEl && document.body.contains(state.hostEl)) {
        const r = state.hostEl.getBoundingClientRect();
        if (r.width < 40 || r.height < 20 || r.top < 74 || r.top > global.innerHeight - 54) {
          // Host scrolled out of view -> hop cleanly back to floor
          state.hostEl = null;
          startJumpTo(clamp(state.x, 42, vw - 42), floorY, 'walk-floor', 'none', null, 0);
          return;
        }
        state.x = clamp(r.left + state.hostOffsetX, 28, vw - 28);
        state.y = r.top + 14;
      } else if (state.mode === 'react') {
        state.y = floorY;
      }

      if (state.timer >= state.duration) {
        if (state.mode === 'react') {
          state.prop = 'none';
          state.mode = state.hostEl ? 'sit-card' : 'walk-floor';
          state.timer = 0;
          state.duration = 2.8;
        } else {
          chooseNextRoamingBehavior();
        }
      }
    }
  }

  function applyActorTransform() {
    if (!state.actorEl) return;
    const tx = state.x - ACTOR_W / 2;
    const ty = state.y - ACTOR_H;
    const scaleX = state.mode === 'climb-wall' ? 1 : state.facing;
    state.actorEl.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${state.rotation}deg) scaleX(${scaleX})`;
  }

  function frame(ts) {
    if (!isVisibleNow()) {
      state.rafId = null;
      return;
    }
    if (!state.lastTs) state.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;

    stepPhysics(dt);
    updateLimbs(state.phase);
    applyActorTransform();

    state.rafId = requestAnimationFrame(frame);
  }

  function syncLoop() {
    if (!state.layerEl) return;
    const show = isVisibleNow();
    state.layerEl.classList.toggle('hidden', !show);

    if (show && !state.rafId) {
      state.lastTs = 0;
      state.rafId = requestAnimationFrame(frame);
    } else if (!show && state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  /* =========================================================================
   * 4. Public Reaction & Control API
   * ========================================================================= */

  function react(action, targetEl) {
    if (!state.mounted || !isVisibleNow()) return;
    const floorY = getFloorY();
    const vw = global.innerWidth;

    // Pick valid visible target card if provided
    let host = null;
    let destX = clamp(state.x, 48, vw - 48);
    let destY = floorY;
    let offX = 48;

    if (targetEl && document.body.contains(targetEl)) {
      const r = targetEl.getBoundingClientRect();
      if (r.width >= 80 && r.top >= 84 && r.top <= global.innerHeight - 60) {
        host = targetEl;
        offX = clamp(r.width * 0.22, 32, Math.max(32, r.width - 36));
        destX = r.left + offX;
        destY = r.top + 14;
      }
    }

    const propMap = {
      classic: 'classic',
      lock: 'lock',
      unlock: 'unlock',
      stego: 'stego',
      magnify: 'magnify',
      'pw-weak': 'pw-weak',
      'pw-strong': 'pw-strong',
      wave: 'wave',
    };
    const chosenProp = propMap[action] || 'wave';

    startJumpTo(destX, destY, 'react', chosenProp, host, offX);
  }

  function onSectionChange(mode) {
    if (!state.mounted || !isVisibleNow()) return;
    setTimeout(() => {
      if (!isVisibleNow()) return;
      const cards = findVisibleCards();
      if (mode === 'cryptanalysis' && cards.length > 0) {
        react('magnify', cards[0].el);
      } else if (cards.length > 0) {
        const pick = cards[0];
        const offX = clamp(44, 28, Math.max(28, pick.rect.width - 28));
        startJumpTo(pick.rect.left + offX, pick.rect.top + 14, 'sit-card', 'wave', pick.el, offX);
      } else {
        startJumpTo(clamp(state.x, 48, global.innerWidth - 48), getFloorY(), 'walk-floor', 'none', null, 0);
      }
    }, 180);
  }

  function setEnabled(flag) {
    state.enabled = Boolean(flag);
    try {
      localStorage.setItem(STORAGE_KEY, state.enabled ? 'on' : 'off');
    } catch (_) {}
    syncLoop();
  }

  function setPresenterHidden(hidden) {
    state.presenterHidden = Boolean(hidden);
    syncLoop();
  }

  function init() {
    if (state.mounted) return;
    const layer = document.getElementById('stickmanLayer');
    if (!layer) return;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'off') state.enabled = false;
    } catch (_) {}

    const actor = document.createElement('button');
    actor.type = 'button';
    actor.id = 'stickmanActor';
    actor.className = 'stickman-actor';
    actor.setAttribute('aria-label', 'CryptoLab Stickman Companion');
    actor.innerHTML = buildActorSvg();
    layer.innerHTML = '';
    layer.appendChild(actor);

    state.layerEl = layer;
    state.actorEl = actor;
    state.svgParts = {
      head: actor.querySelector('#smHead'),
      torso: actor.querySelector('#smTorso'),
      armL: actor.querySelector('#smArmL'),
      armR: actor.querySelector('#smArmR'),
      legL: actor.querySelector('#smLegL'),
      legR: actor.querySelector('#smLegR'),
      propLayer: actor.querySelector('#smPropLayer'),
    };

    state.x = Math.min(120, Math.max(40, global.innerWidth * 0.18));
    state.y = getFloorY();
    state.mounted = true;

    // Clicking the stickman makes it wave / do a friendly hop!
    actor.addEventListener('click', (e) => {
      e.stopPropagation();
      if (CryptoLab.Sound && typeof CryptoLab.Sound.tick === 'function') {
        CryptoLab.Sound.tick();
      }
      startJumpTo(state.x, state.y, 'react', 'wave', state.hostEl, state.hostOffsetX);
    });

    // Follow scrolling smoothly onto nearest visible card if host leaves view
    let scrollTimer = null;
    const onScrollAny = () => {
      if (!isVisibleNow()) return;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        if (state.hostEl) {
          const r = state.hostEl.getBoundingClientRect();
          if (r.top < 74 || r.top > global.innerHeight - 54) {
            const cards = findVisibleCards();
            if (cards.length > 0) {
              const pick = cards[0];
              const offX = clamp(44, 28, Math.max(28, pick.rect.width - 28));
              startJumpTo(pick.rect.left + offX, pick.rect.top + 14, 'sit-card', pickRandom(['coffee', 'binary', 'none']), pick.el, offX);
            } else {
              startJumpTo(clamp(state.x, 42, global.innerWidth - 42), getFloorY(), 'walk-floor', 'none', null, 0);
            }
          }
        }
      }, 220);
    };
    global.addEventListener('scroll', onScrollAny, { passive: true, capture: true });
    global.addEventListener(
      'resize',
      () => {
        state.x = clamp(state.x, 28, global.innerWidth - 28);
        if (!state.hostEl && state.mode !== 'climb-wall') state.y = getFloorY();
      },
      { passive: true }
    );
    document.addEventListener('visibilitychange', syncLoop);

    syncLoop();
  }

  CryptoLab.Companion = {
    init,
    react,
    onSectionChange,
    setEnabled,
    setPresenterHidden,
    isEnabled() {
      return state.enabled;
    },
    toggle() {
      setEnabled(!state.enabled);
      return state.enabled;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
