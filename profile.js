/**
 * CryptoLab v2.0 — Local Profile, 2.5D Interactive Robot Visor & Physics Pull-Cord Lamp
 * -------------------------------------------------------------------------------------
 * 100% client-side (localStorage only). Manages user nickname, 6 tech avatar icons,
 * automatic progress tracking (13 algorithms, challenges solved, vault ops, rank, badges),
 * 2.5D mouse-tracking robot tilt + holographic visor scanline reveal, and a spring-physics
 * pendant lamp pull-cord that casts a volumetric cone of light and toggles Dark/Light mode.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});
  const STORAGE_KEY = 'cryptolab-profile-v2';

  const TECH_AVATARS = [
    {
      id: 'shield',
      label: { ar: 'درع', en: 'Shield', fr: 'Bouclier' },
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
    },
    {
      id: 'terminal',
      label: { ar: 'طرفية', en: 'Terminal', fr: 'Terminal' },
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><polyline points="7 9 10 12 7 15"/><line x1="12.5" y1="15" x2="17" y2="15"/></svg>',
    },
    {
      id: 'key',
      label: { ar: 'مفتاح', en: 'Cipher Key', fr: 'Clé' },
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="12" r="4"/><path d="M12 12h9"/><path d="M18 12v3"/><path d="M21 12v2"/></svg>',
    },
    {
      id: 'orbit',
      label: { ar: 'مدار', en: 'Quantum', fr: 'Quantique' },
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.2" fill="currentColor"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-30 12 12)"/></svg>',
    },
    {
      id: 'lockcore',
      label: { ar: 'نواة', en: 'Vault Core', fr: 'Cœur' },
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 20 6.5 20 17.5 12 22 4 17.5 4 6.5 12 2"/><rect x="9" y="11" width="6" height="5" rx="1.2"/><path d="M10 11V9.2a2 2 0 1 1 4 0V11"/></svg>',
    },
    {
      id: 'circuit',
      label: { ar: 'معالج', en: 'Chip', fr: 'Puce' },
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>',
    },
  ];

  const BADGES = [
    {
      id: 'first_cipher',
      icon: '⚡',
      check: (p) => p.algosTried.length >= 1,
      title: { ar: 'أول شيفرة', en: 'First Cipher', fr: 'Premier Code' },
      desc: { ar: 'جرّبت أول خوارزمية في المختبر', en: 'Tried your first lab algorithm', fr: 'Premier algorithme testé' },
    },
    {
      id: 'lab_scholar',
      icon: '📚',
      check: (p) => p.algosTried.length >= 5,
      title: { ar: 'باحث المختبر', en: 'Lab Scholar', fr: 'Érudit du Labo' },
      desc: { ar: 'جرّبت 5 خوارزميات أو أكثر', en: 'Explored 5+ lab algorithms', fr: '5 algorithmes explorés' },
    },
    {
      id: 'all_thirteen',
      icon: '👑',
      check: (p) => p.algosTried.length >= 13,
      title: { ar: 'إتقان الـ 13', en: '13/13 Master', fr: 'Maître 13/13' },
      desc: { ar: 'أتممت جميع خوارزميات المختبر', en: 'Completed all 13 algorithms', fr: 'Les 13 algorithmes complétés' },
    },
    {
      id: 'codebreaker',
      icon: '🔍',
      check: (p) => p.challengesSolved >= 3,
      title: { ar: 'كاسر الشيفرات', en: 'Codebreaker', fr: 'Décrypteur' },
      desc: { ar: 'حللت 3 تحديات فك شيفرة', en: 'Solved 3+ Codebreaker puzzles', fr: '3 défis résolus' },
    },
    {
      id: 'vault_keeper',
      icon: '🛡️',
      check: (p) => p.vaultOps >= 2,
      title: { ar: 'حارس الخزنة', en: 'Vault Keeper', fr: 'Gardien' },
      desc: { ar: 'نفّذت عمليتين في خزنة الخصوصية', en: 'Completed 2+ Privacy Vault ops', fr: '2 opérations dans le Coffre' },
    },
  ];

  const RANKS = [
    { min: 0, title: { ar: 'مستكشف التشفير', en: 'Cipher Explorer', fr: 'Explorateur Crypto' } },
    { min: 30, title: { ar: 'متدرّب الشيفرات', en: 'Cipher Apprentice', fr: 'Apprenti Chiffreur' } },
    { min: 80, title: { ar: 'محلل شيفرات', en: 'Cryptanalyst', fr: 'Cryptanalyste' } },
    { min: 150, title: { ar: 'مهندس الخزنة', en: 'Vault Architect', fr: 'Architecte du Coffre' } },
    { min: 220, title: { ar: 'سيّد Data Tide', en: 'Data Tide Master', fr: 'Maître Data Tide' } },
  ];

  function getDefaultData() {
    return {
      name: '',
      avatarId: 'shield',
      algosTried: [],
      challengesSolved: 0,
      vaultOps: 0,
    };
  }

  let data = getDefaultData();
  let visorStreamTimer = null;
  let visorGrantTimer = null;
  let isOpen = false;
  let initialized = false;

  function lang() {
    return CryptoLab.I18n && typeof CryptoLab.I18n.getLang === 'function'
      ? CryptoLab.I18n.getLang()
      : 'ar';
  }

  function tr(key, fallback) {
    if (CryptoLab.I18n && typeof CryptoLab.I18n.t === 'function') {
      const val = CryptoLab.I18n.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        data = {
          name: typeof parsed.name === 'string' ? parsed.name.slice(0, 28) : '',
          avatarId: TECH_AVATARS.some((a) => a.id === parsed.avatarId) ? parsed.avatarId : 'shield',
          algosTried: Array.isArray(parsed.algosTried)
            ? Array.from(new Set(parsed.algosTried.filter((x) => typeof x === 'string')))
            : [],
          challengesSolved: Math.max(0, parseInt(parsed.challengesSolved, 10) || 0),
          vaultOps: Math.max(0, parseInt(parsed.vaultOps, 10) || 0),
        };
      }
    } catch (_) {
      data = getDefaultData();
    }
  }

  function saveStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function getScore() {
    return data.algosTried.length * 10 + data.challengesSolved * 12 + data.vaultOps * 8;
  }

  function getRankInfo() {
    const score = getScore();
    let current = RANKS[0];
    let next = RANKS[1] || null;
    for (let i = 0; i < RANKS.length; i++) {
      if (score >= RANKS[i].min) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    const pct = next
      ? Math.min(100, Math.round(((score - current.min) / Math.max(1, next.min - current.min)) * 100))
      : 100;
    return { current, next, score, pct };
  }

  function getAvatarObj(id) {
    return TECH_AVATARS.find((a) => a.id === id) || TECH_AVATARS[0];
  }

  /* =========================================================================
   * UI Rendering: Header Trigger, Welcome Greeting, Stats & Badges
   * ========================================================================= */

  function syncHeaderAvatar() {
    const iconSlot = document.getElementById('profileTriggerIcon');
    if (iconSlot) {
      iconSlot.innerHTML = getAvatarObj(data.avatarId).svg;
    }
    const btn = document.getElementById('profileTriggerBtn');
    if (btn) {
      const l = lang();
      const base = tr('profileBtnTitle', l === 'en' ? 'Local Profile' : l === 'fr' ? 'Profil local' : 'الملف الشخصي');
      btn.title = data.name ? `${base} — ${data.name}` : base;
    }
  }

  function syncWelcomeGreeting() {
    const el = document.getElementById('welcomeUserGreeting');
    if (!el) return;
    const trimmed = (data.name || '').trim();
    if (!trimmed) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    const l = lang();
    const prefix =
      l === 'en' ? 'Welcome back,' : l === 'fr' ? 'Bon retour,' : 'أهلاً بعودتك،';
    el.innerHTML = `<span class="greeting-dot" aria-hidden="true"></span><span>${prefix} <strong>${escapeHtml(trimmed)}</strong></span>`;
    el.classList.remove('hidden');
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderAvatarPicker() {
    const grid = document.getElementById('profileAvatarGrid');
    if (!grid) return;
    const l = lang();
    grid.innerHTML = TECH_AVATARS.map((av) => {
      const active = av.id === data.avatarId ? 'is-selected' : '';
      return `
        <button
          type="button"
          class="profile-avatar-opt ${active}"
          data-avatar-id="${av.id}"
          aria-pressed="${av.id === data.avatarId}"
          title="${escapeHtml(av.label[l] || av.label.en)}"
        >
          <span class="profile-avatar-svg">${av.svg}</span>
          <span class="profile-avatar-lbl">${escapeHtml(av.label[l] || av.label.en)}</span>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.profile-avatar-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-avatar-id');
        if (!chosen) return;
        data.avatarId = chosen;
        saveStorage();
        renderAvatarPicker();
        syncHeaderAvatar();
        activateVisorReveal(false);
        if (CryptoLab.Sound) CryptoLab.Sound.tick();
      });
    });
  }

  function renderStatsAndBadges() {
    const l = lang();
    const algosEl = document.getElementById('profStatAlgos');
    const chalEl = document.getElementById('profStatChallenges');
    const vaultEl = document.getElementById('profStatVault');
    const rankTitleEl = document.getElementById('profRankTitle');
    const rankPctEl = document.getElementById('profRankPct');
    const rankBarEl = document.getElementById('profRankBarFill');
    const badgesEl = document.getElementById('profileBadgesGrid');

    if (algosEl) algosEl.textContent = `${data.algosTried.length} / 13`;
    if (chalEl) chalEl.textContent = String(data.challengesSolved);
    if (vaultEl) vaultEl.textContent = String(data.vaultOps);

    const rank = getRankInfo();
    if (rankTitleEl) rankTitleEl.textContent = rank.current.title[l] || rank.current.title.en;
    if (rankPctEl) rankPctEl.textContent = `${rank.score} XP`;
    if (rankBarEl) rankBarEl.style.width = `${rank.pct}%`;

    if (badgesEl) {
      badgesEl.innerHTML = BADGES.map((b) => {
        const unlocked = b.check(data);
        const title = b.title[l] || b.title.en;
        const desc = b.desc[l] || b.desc.en;
        return `
          <div class="profile-badge-chip ${unlocked ? 'is-unlocked' : 'is-locked'}" title="${escapeHtml(desc)}">
            <span class="pb-icon" aria-hidden="true">${b.icon}</span>
            <span class="pb-name">${escapeHtml(title)}</span>
          </div>
        `;
      }).join('');
    }
  }

  function syncRobotThemeAsset() {
    const img = document.getElementById('profileRobotImg');
    if (!img) return;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const targetSrc = isLight
      ? './assets/robot-datatide.png?v=2.4.0'
      : './assets/robot-crimson.webp?v=2.4.0';

    img.classList.toggle('is-robot-left-facing', !isLight);
    img.classList.toggle('is-robot-right-facing', isLight);
    img.onerror = () => {
      // Clean fallback to natural robot-datatide.png (ZERO color-distorting CSS filter!)
      if (!isLight && !img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = '1';
        img.src = './assets/robot-datatide.png?v=2.4.0';
        img.classList.remove('is-robot-left-facing');
        img.classList.add('is-robot-right-facing');
      }
    };
    img.dataset.fallbackApplied = '';
    if (img.getAttribute('src') !== targetSrc) {
      img.setAttribute('src', targetSrc);
    }
  }

  function syncLampVisualState() {
    const modal = document.getElementById('profileModal');
    const card = document.getElementById('profileIdentityPanel');
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (modal) {
      modal.classList.toggle('lamp-is-on', isLight);
    }
    if (card) {
      card.classList.toggle('lamp-is-on', isLight);
    }
    syncRobotThemeAsset();
    const hint = document.getElementById('lampStatusText');
    if (hint) {
      const l = lang();
      hint.textContent = isLight
        ? l === 'en'
          ? 'Data Tide Light — Pull for Crimson Dark'
          : l === 'fr'
          ? 'Clair Data Tide — Tirez pour Sombre'
          : 'نهاري فيروزي — اسحب للوضع الليلي'
        : l === 'en'
        ? 'Crimson Dark — Pull for Light'
        : l === 'fr'
        ? 'Sombre Carmin — Tirez pour Clair'
        : 'ليلي قرمزي — اسحب للنهاري';
    }
  }

  function renderAll() {
    const input = document.getElementById('profileNameInput');
    if (input && document.activeElement !== input) {
      input.value = data.name;
    }
    renderAvatarPicker();
    renderStatsAndBadges();
    syncHeaderAvatar();
    syncWelcomeGreeting();
    syncVisorIdentity(data.name);
    syncLampVisualState();
  }

  /* =========================================================================
   * Dual-Theme Interactive Robot: 3D Mouse Tilt + Optical Eye Tracking + Visor HUD
   * ========================================================================= */

  function syncVisorIdentity(nameStr) {
    const idEl = document.getElementById('robotVisorId');
    if (!idEl) return;
    const clean = (nameStr || '').trim().toUpperCase();
    idEl.textContent = clean ? `ID: ${clean}` : 'ID: ANONYMOUS';
  }

  function randomCipherStream() {
    const chars = '01A7F9C3E5⊕#X';
    let s = '';
    for (let i = 0; i < 14; i++) {
      s += chars[Math.floor(Math.random() * chars.length)];
    }
    return s;
  }

  function activateVisorReveal(isGranted) {
    const visor = document.getElementById('robotVisorOverlay');
    const streamEl = document.getElementById('robotVisorStream');
    const grantEl = document.getElementById('robotVisorGranted');
    if (!visor) return;

    visor.classList.add('is-revealed');
    visor.classList.remove('is-scanning');
    void visor.offsetWidth;
    visor.classList.add('is-scanning');

    const nameInput = document.getElementById('profileNameInput');
    syncVisorIdentity(nameInput ? nameInput.value : data.name);

    clearInterval(visorStreamTimer);
    if (streamEl) {
      streamEl.textContent = randomCipherStream();
      visorStreamTimer = setInterval(() => {
        if (!isOpen) {
          clearInterval(visorStreamTimer);
          return;
        }
        streamEl.textContent = randomCipherStream();
      }, 150);
    }

    if (isGranted && grantEl) {
      visor.classList.add('is-granted');
      clearTimeout(visorGrantTimer);
      visorGrantTimer = setTimeout(() => {
        visor.classList.remove('is-granted');
      }, 1900);
    }
  }

  function deactivateVisorReveal() {
    const visor = document.getElementById('robotVisorOverlay');
    if (!visor) return;
    if (visor.classList.contains('is-granted')) return;
    clearInterval(visorStreamTimer);
    visor.classList.remove('is-revealed', 'is-scanning');
  }

  /* =========================================================================
   * 3D Hologram Point Cloud Canvas + 2.5D Mouse Tilt + Dynamic Radial Glow
   * ========================================================================= */

  const holoCloud = {
    canvas: null,
    ctx: null,
    points: [],
    rafId: null,
    active: false,
    rotY: 0,
    rotX: 0.22,
    mx: 0,
    my: 0,
    tx: 0,
    ty: 0,
  };

  function buildHoloPoints(count) {
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / Math.max(1, count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const shell = i % 4 === 0 ? 1.18 : 0.92 + (i % 3) * 0.1;
      pts.push({
        x: Math.cos(theta) * r * shell,
        y: y * shell,
        z: Math.sin(theta) * r * shell,
        tone: i % 3 === 0 ? 'accent' : i % 2 === 0 ? 'cyan' : 'ice',
        size: 1.2 + (i % 4) * 0.65,
      });
    }
    return pts;
  }

  function tickHoloCloud() {
    if (!holoCloud.active || !holoCloud.ctx || !holoCloud.canvas) return;
    const ctx = holoCloud.ctx;
    const size = 520;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 195;
    const fov = 460;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    holoCloud.mx += (holoCloud.tx - holoCloud.mx) * 0.08;
    holoCloud.my += (holoCloud.ty - holoCloud.my) * 0.08;
    holoCloud.rotY += 0.0085;
    const ry = holoCloud.rotY + holoCloud.mx * 0.45;
    const rx = holoCloud.rotX + holoCloud.my * 0.35;

    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);

    ctx.clearRect(0, 0, size, size);

    const projected = [];
    for (let i = 0; i < holoCloud.points.length; i++) {
      const p = holoCloud.points[i];
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      const scale = fov / (fov + z2 * radius + 140);
      projected.push({
        sx: cx + x1 * radius * scale + holoCloud.mx * z2 * 26,
        sy: cy + y2 * radius * scale + holoCloud.my * z2 * 20,
        z: z2,
        scale,
        tone: p.tone,
        size: p.size,
      });
    }

    projected.sort((a, b) => a.z - b.z);

    // Subtle constellation links between nearest front hologram points
    ctx.lineWidth = 0.85;
    for (let i = 0; i < projected.length; i++) {
      const a = projected[i];
      if (a.z < -0.1) continue;
      for (let j = i + 1; j < projected.length; j++) {
        const b = projected[j];
        if (b.z < -0.1) continue;
        const d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
        if (d < 78) {
          const la = (1 - d / 78) * (isLight ? 0.22 : 0.26);
          ctx.strokeStyle = isLight
            ? `rgba(58, 163, 174, ${la.toFixed(3)})`
            : a.tone === 'accent'
            ? `rgba(225, 29, 72, ${la.toFixed(3)})`
            : `rgba(148, 214, 218, ${la.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
    }

    for (let i = 0; i < projected.length; i++) {
      const pt = projected[i];
      const depth = Math.max(0, Math.min(1, (pt.z + 1.2) / 2.4));
      const alpha = (isLight ? 0.26 : 0.34) + depth * 0.62;
      const r = pt.size * (0.75 + depth * 0.9);
      let rgb = '148, 214, 218';
      if (isLight) {
        rgb = pt.tone === 'accent' ? '27, 107, 120' : pt.tone === 'cyan' ? '58, 163, 174' : '148, 214, 218';
      } else {
        rgb = pt.tone === 'accent' ? '225, 29, 72' : pt.tone === 'cyan' ? '148, 214, 218' : '237, 248, 248';
      }
      ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    holoCloud.rafId = requestAnimationFrame(tickHoloCloud);
  }

  function startHoloCloud() {
    const reduced =
      CryptoLab.HomeFX &&
      typeof CryptoLab.HomeFX.prefersReducedMotion === 'function' &&
      CryptoLab.HomeFX.prefersReducedMotion();
    if (reduced) return;

    if (!holoCloud.canvas) {
      holoCloud.canvas = document.getElementById('profileHoloCanvas');
      if (holoCloud.canvas && holoCloud.canvas.getContext) {
        const dpr = Math.min(global.devicePixelRatio || 1, 2);
        holoCloud.canvas.width = 520 * dpr;
        holoCloud.canvas.height = 520 * dpr;
        holoCloud.ctx = holoCloud.canvas.getContext('2d');
        holoCloud.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const isMob = (global.innerWidth && global.innerWidth <= 768) || (global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
        holoCloud.points = buildHoloPoints(isMob ? 22 : 74);
      }
    }
    if (!holoCloud.ctx || holoCloud.active) return;
    holoCloud.active = true;
    holoCloud.rafId = requestAnimationFrame(tickHoloCloud);
  }

  function stopHoloCloud() {
    holoCloud.active = false;
    if (holoCloud.rafId) {
      cancelAnimationFrame(holoCloud.rafId);
      holoCloud.rafId = null;
    }
  }

  function initRobot25DTilt() {
    const rig = document.getElementById('profileRobotRig');
    const eyes = document.getElementById('visorEyeTrack');
    const dynGlow = document.getElementById('robotDynamicGlow');
    if (!rig) return;

    const reduced =
      CryptoLab.HomeFX &&
      typeof CryptoLab.HomeFX.prefersReducedMotion === 'function' &&
      CryptoLab.HomeFX.prefersReducedMotion();
    if (reduced) return;

    // Global mouse tracking while profile is open: smooth 2.5D tilt + parallax cloud + moving dynamic radial glow!
    global.addEventListener(
      'pointermove',
      (e) => {
        if (!isOpen || e.pointerType === 'touch') return;
        const rect = rig.getBoundingClientRect();
        if (!rect.width) return;
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.45;
        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(260, global.innerWidth * 0.45)));
        const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(220, global.innerHeight * 0.45)));

        holoCloud.tx = nx;
        holoCloud.ty = ny;

        const rotY = nx * 16;
        const rotX = -ny * 12;
        rig.style.transform = `perspective(960px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(${(nx * 7).toFixed(1)}px, ${(ny * 5).toFixed(1)}px, 16px)`;
        if (eyes) {
          eyes.style.transform = `translate3d(${(nx * 7).toFixed(1)}px, ${(ny * 5).toFixed(1)}px, 0)`;
        }
        if (dynGlow) {
          dynGlow.style.transform = `translate3d(${(nx * 56).toFixed(1)}px, ${(ny * 42).toFixed(1)}px, 0)`;
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      holoCloud.tx = 0;
      holoCloud.ty = 0;
      rig.style.transform = '';
      if (eyes) eyes.style.transform = '';
      if (dynGlow) dynGlow.style.transform = '';
    });
  }

  /* =========================================================================
   * Interactive Pendant Lamp with Spring-Physics Pull-Cord SVG
   * ========================================================================= */

  function initPendantLampCord() {
    const lampZone = document.getElementById('profileLampBar');
    const cordSvg = document.getElementById('lampCordSvg');
    const cordPath = document.getElementById('lampCordPath');
    const cordKnob = document.getElementById('lampCordKnob');
    const hitBtn = document.getElementById('lampPullTrigger');
    if (!cordSvg || !cordPath || !cordKnob || !hitBtn) return;

    const REST_Y = 44;
    const MAX_PULL = 38;
    const TRIGGER_PULL = 16;

    let dragging = false;
    let startY = 0;
    let currentDy = 0;
    let velocity = 0;
    let springRaf = null;
    let lastToggleAt = 0;

    function drawCord(dy, swayX) {
      const endY = REST_Y + dy;
      const ctrlX = 24 + (swayX || 0);
      const ctrlY = endY * 0.52;
      cordPath.setAttribute('d', `M24 0 Q${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} 24 ${endY.toFixed(1)}`);
      cordKnob.setAttribute('cy', endY.toFixed(1));
      hitBtn.style.transform = `translate(-50%, ${dy.toFixed(1)}px)`;
    }

    function runSpringBack() {
      cancelAnimationFrame(springRaf);
      const stiffness = 0.24;
      const damping = 0.72;

      function tick() {
        const force = -currentDy * stiffness;
        velocity = (velocity + force) * damping;
        currentDy += velocity;
        drawCord(currentDy, velocity * 0.45);

        if (Math.abs(currentDy) < 0.25 && Math.abs(velocity) < 0.25) {
          currentDy = 0;
          velocity = 0;
          drawCord(0, 0);
          return;
        }
        springRaf = requestAnimationFrame(tick);
      }
      springRaf = requestAnimationFrame(tick);
    }

    function toggleThemeFromLamp() {
      const now = Date.now();
      if (now - lastToggleAt < 180) return;
      lastToggleAt = now;

      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = cur === 'dark' ? 'light' : 'dark';
      const themeBtn = document.getElementById('themeToggleBtn');
      if (themeBtn) {
        themeBtn.click();
      } else {
        document.documentElement.setAttribute('data-theme', next);
        try {
          localStorage.setItem('cryptolab-theme', next);
        } catch (_) {}
      }
      syncLampVisualState();
      if (CryptoLab.Sound) CryptoLab.Sound.tick();
    }

    function beginDrag(e) {
      e.preventDefault();
      e.stopPropagation();
      cancelAnimationFrame(springRaf);
      dragging = true;
      startY = e.clientY;
      currentDy = 0;
      if (e.currentTarget && e.currentTarget.setPointerCapture) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    }

    function moveDrag(e) {
      if (!dragging) return;
      const rawDy = Math.max(0, e.clientY - startY);
      currentDy = Math.min(MAX_PULL, rawDy * 0.82);
      drawCord(currentDy, 0);
    }

    function finishPull(e) {
      if (!dragging) return;
      dragging = false;
      const pulledEnough = currentDy >= TRIGGER_PULL;
      const wasClick = currentDy < 8;
      if (pulledEnough || wasClick) {
        if (wasClick) {
          currentDy = 24;
          drawCord(currentDy, 0);
        }
        toggleThemeFromLamp();
      }
      runSpringBack();
      if (e && e.currentTarget && e.currentTarget.releasePointerCapture) {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
    }

    // Bind drag & tap on BOTH the cord knob button AND the entire lamp zone so pulling/tapping ALWAYS works!
    const dragTarget = lampZone || hitBtn;
    dragTarget.addEventListener('pointerdown', beginDrag);
    dragTarget.addEventListener('pointermove', moveDrag);
    dragTarget.addEventListener('pointerup', finishPull);
    dragTarget.addEventListener('pointercancel', finishPull);

    hitBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        currentDy = 24;
        drawCord(currentDy, 0);
        toggleThemeFromLamp();
        runSpringBack();
      }
    });

    drawCord(0, 0);
  }

  /* =========================================================================
   * Modal Open / Close & Event Wiring
   * ========================================================================= */

  function setOpen(flag) {
    const modal = document.getElementById('profileModal');
    if (!modal) return;
    isOpen = Boolean(flag);
    modal.classList.toggle('hidden', !isOpen);
    modal.style.display = isOpen ? 'block' : 'none';
    if (isOpen) {
      modal.scrollTop = 0;
      renderAll();
      activateVisorReveal(false);
      startHoloCloud();
    } else {
      clearInterval(visorStreamTimer);
      deactivateVisorReveal();
      stopHoloCloud();
    }
  }

  function bindEvents() {
    const trigger = document.getElementById('profileTriggerBtn');
    const closeBtn = document.getElementById('profileCloseBtn');
    const backdrop = document.getElementById('profileBackdrop');
    const nameInput = document.getElementById('profileNameInput');
    const saveBtn = document.getElementById('profileSaveBtn');
    const resetBtn = document.getElementById('profileResetBtn');

    if (trigger) {
      trigger.addEventListener('click', () => {
        setOpen(true);
        if (CryptoLab.Sound) CryptoLab.Sound.tick();
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    if (backdrop) backdrop.addEventListener('click', () => setOpen(false));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) setOpen(false);
    });

    if (nameInput) {
      nameInput.addEventListener('focus', () => activateVisorReveal(false));
      nameInput.addEventListener('input', () => {
        syncVisorIdentity(nameInput.value);
        activateVisorReveal(false);
      });
      nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && saveBtn) {
          e.preventDefault();
          saveBtn.click();
        }
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        data.name = nameInput ? nameInput.value.trim().slice(0, 28) : data.name;
        saveStorage();
        syncHeaderAvatar();
        syncWelcomeGreeting();
        syncVisorIdentity(data.name);
        activateVisorReveal(true);
        if (CryptoLab.Sound) CryptoLab.Sound.celebrate();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        const l = lang();
        const msg =
          l === 'en'
            ? 'Reset all local profile data, stats, and badges?'
            : l === 'fr'
            ? 'Réinitialiser toutes les statistiques et badges locaux ?'
            : 'هل تريد إعادة ضبط جميع الإحصائيات والأوسمة المحلية؟';
        if (typeof global.confirm === 'function' && !global.confirm(msg)) return;
        data = getDefaultData();
        saveStorage();
        renderAll();
        if (CryptoLab.Sound) CryptoLab.Sound.tick();
      });
    }

    initRobot25DTilt();
    initPendantLampCord();
  }

  /* =========================================================================
   * Public API (with Automatic Progress Tracking Hooks)
   * ========================================================================= */

  const Profile = {
    init() {
      if (initialized) return;
      initialized = true;
      load();
      bindEvents();
      renderAll();
    },

    open() {
      setOpen(true);
    },

    close() {
      setOpen(false);
    },

    getData() {
      return {
        ...data,
        algosTried: data.algosTried.slice(),
      };
    },

    recordAlgoTried(algoId) {
      if (!algoId || typeof algoId !== 'string') return;
      if (!data.algosTried.includes(algoId)) {
        data.algosTried.push(algoId);
        saveStorage();
        if (isOpen) renderStatsAndBadges();
      }
    },

    recordChallengeSolved() {
      data.challengesSolved += 1;
      saveStorage();
      if (isOpen) renderStatsAndBadges();
    },

    recordVaultOp() {
      data.vaultOps += 1;
      saveStorage();
      if (isOpen) renderStatsAndBadges();
    },

    syncTheme() {
      syncLampVisualState();
    },

    refreshLanguage() {
      renderAll();
    },
  };

  CryptoLab.Profile = Profile;
})(typeof window !== 'undefined' ? window : globalThis);
