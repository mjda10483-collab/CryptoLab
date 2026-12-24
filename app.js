/**
 * CryptoLab — Main UI Controller & Step-by-Step Visualizer
 * --------------------------------------------------------
 * Connects the extensible cipher registry (ciphers.js) and AES-256-GCM vault (vault.js)
 * to the RTL interface. Works directly via file:// without external dependencies.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});
  const { I18n, Ciphers, Vault, Stage, Sound, Game, HomeFX } = CryptoLab;

  function tr(key, params, fallback) {
    if (I18n && typeof I18n.t === 'function') {
      const val = I18n.t(key, params);
      if (val && val !== key) return val;
    }
    return fallback || key;
  }

  /* =========================================================================
   * State
   * ========================================================================= */

  const state = {
    mode: 'home', // 'home' | 'academic' | 'vault' | 'game'
    activeAlgoId: 'caesar',
    lastOutput: '',
    lastVaultCipher: '',
    vaultTab: 'encrypt', // 'encrypt' | 'decrypt'
    stageTab: 'visual', // 'visual' | 'steps'
    presenterMode: false,
    gameMounted: false,
    touched: { text: false, key: false },
    opSeq: 0,
    toastTimer: null,
  };

  /* =========================================================================
   * Utilities
   * ========================================================================= */

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    const toast = $('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 2600);
  }

  async function copyText(text, buttonEl) {
    if (!text) return;
    let copied = false;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (_) {
        copied = false;
      }
    }

    if (!copied) {
      try {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        copied = document.execCommand('copy');
        document.body.removeChild(helper);
      } catch (_) {
        copied = false;
      }
    }

    if (copied) {
      showToast(tr('toastCopied', null, 'تم النسخ إلى الحافظة بنجاح ✓'));
      if (buttonEl) {
        const labelSpan = buttonEl.querySelector('span');
        const originalText = labelSpan ? labelSpan.textContent : '';
        buttonEl.classList.add('copied');
        if (labelSpan) labelSpan.textContent = tr('btnCopied', null, 'تم النسخ ✓');
        setTimeout(() => {
          buttonEl.classList.remove('copied');
          if (labelSpan) labelSpan.textContent = originalText;
        }, 1600);
      }
    } else {
      showToast(tr('toastCopyFail', null, 'تعذر النسخ التلقائي — يمكنك تحديد النص ونسخه يدوياً.'));
    }
  }

  function formatTableInline(arr) {
    return `[${arr.join(', ')}]`;
  }

  /* =========================================================================
   * Theme Management (Dark / Light)
   * ========================================================================= */

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const label = $('themeLabel');
    if (label) {
      label.textContent =
        theme === 'dark' ? tr('themeLight', null, 'نهاري') : tr('themeDark', null, 'ليلي');
    }
    try {
      localStorage.setItem('cryptolab-theme', theme);
    } catch (_) {
      // Ignore storage restrictions on file:// if any
    }
  }

  function syncSoundUI() {
    const isOn = Sound ? Sound.isEnabled() : false;
    const btn = $('soundToggleBtn');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(isOn));
    btn.classList.toggle('is-active', isOn);
    const iconOn = btn.querySelector('.sound-icon-on');
    const iconOff = btn.querySelector('.sound-icon-off');
    if (iconOn) iconOn.classList.toggle('hidden', !isOn);
    if (iconOff) iconOff.classList.toggle('hidden', isOn);
    const label = $('soundLabel');
    if (label) label.textContent = isOn ? tr('soundOn', null, 'الصوت') : tr('soundOff', null, 'صامت');
  }

  function setPresenterMode(enabled) {
    state.presenterMode = Boolean(enabled);
    $('appShell').classList.toggle('presenter-mode', state.presenterMode);
    const btn = $('presenterToggleBtn');
    if (btn) {
      btn.classList.toggle('is-active', state.presenterMode);
      btn.setAttribute('aria-pressed', String(state.presenterMode));
    }
    const label = $('presenterLabel');
    if (label) {
      label.textContent = state.presenterMode
        ? tr('presenterOn', null, 'إنهاء العرض')
        : tr('presenterOff', null, 'وضع المحاضرة');
    }
    if (state.presenterMode) {
      setSidebarOpen(false);
    }
  }

  function switchStageTab(tab) {
    state.stageTab = tab;
    const isVisual = tab === 'visual';
    $('stageVisualPanel').classList.toggle('hidden', !isVisual);
    $('stageStepsPanel').classList.toggle('hidden', isVisual);
    $('stageTabVisual').classList.toggle('active', isVisual);
    $('stageTabVisual').setAttribute('aria-selected', String(isVisual));
    $('stageTabSteps').classList.toggle('active', !isVisual);
    $('stageTabSteps').setAttribute('aria-selected', String(!isVisual));
    $('stagePlaybackBar').classList.toggle(
      'hidden',
      !isVisual || state.activeAlgoId === 'sha256'
    );
  }

  function updatePlaybackControlsUI(info) {
    const playBtn = $('stagePlayPauseBtn');
    const prevBtn = $('stagePrevBtn');
    const nextBtn = $('stageNextBtn');
    const resetBtn = $('stageResetBtn');
    const counter = $('stageStepCounter');
    const playIcon = $('stagePlayIcon');
    const playLabel = $('stagePlayLabel');

    const canStep = info.hasResult && info.totalSteps > 1 && !info.isOneWay;
    playBtn.disabled = !canStep;
    prevBtn.disabled = !canStep;
    nextBtn.disabled = !canStep;
    resetBtn.disabled = !canStep;

    playIcon.textContent = info.playing ? '⏸' : '▶';
    playLabel.textContent = info.playing ? tr('btnPause', null, 'إيقاف') : tr('btnPlay', null, 'تشغيل');

    if (!info.hasResult) {
      counter.textContent = tr('stageReady', null, 'جاهز');
    } else if (info.isOneWay) {
      counter.textContent = tr('stageLive256', null, 'مباشر 256-bit');
    } else {
      const current = Math.max(1, info.stepIndex + 1);
      counter.textContent = `${current} / ${info.totalSteps}`;
    }

    $('stagePlaybackBar').classList.toggle(
      'hidden',
      state.stageTab !== 'visual' || info.isOneWay
    );
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem('cryptolab-theme');
    } catch (_) {
      saved = null;
    }

    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
    } else {
      const prefersDark =
        global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'light');
    }

    $('themeToggleBtn').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* =========================================================================
   * Top-Level Mode Switching & Mobile Sidebar
   * ========================================================================= */

  function setSidebarOpen(isOpen) {
    $('labSidebar').classList.toggle('open', isOpen);
    $('sidebarBackdrop').classList.toggle('open', isOpen);
    if (isOpen) setMobileMenuOpen(false);
  }

  function setMobileMenuOpen(isOpen) {
    const dropdown = $('mobileNavDropdown');
    const backdrop = $('mobileNavBackdrop');
    const btn = $('mobileMenuBtn');
    if (!dropdown || !backdrop || !btn) return;

    dropdown.classList.toggle('hidden', !isOpen);
    backdrop.classList.toggle('hidden', !isOpen);
    btn.classList.toggle('is-open', isOpen);
    btn.setAttribute('aria-expanded', String(isOpen));

    const openIcon = btn.querySelector('.mob-icon-open');
    const closeIcon = btn.querySelector('.mob-icon-close');
    if (openIcon) openIcon.classList.toggle('hidden', isOpen);
    if (closeIcon) closeIcon.classList.toggle('hidden', !isOpen);

    if (isOpen) {
      $('labSidebar').classList.remove('open');
      $('sidebarBackdrop').classList.remove('open');
    }
  }

  function switchMode(mode) {
    state.mode = mode;
    const isHome = mode === 'home';
    const isAcademic = mode === 'academic';
    const isVault = mode === 'vault';
    const isGame = mode === 'game';

    $('homeView').classList.toggle('hidden', !isHome);
    $('academicView').classList.toggle('hidden', !isAcademic);
    $('vaultView').classList.toggle('hidden', !isVault);
    $('gameView').classList.toggle('hidden', !isGame);

    $('tabAcademic').classList.toggle('active', isAcademic);
    $('tabAcademic').setAttribute('aria-selected', String(isAcademic));

    $('tabVault').classList.toggle('active', isVault);
    $('tabVault').setAttribute('aria-selected', String(isVault));

    $('tabGame').classList.toggle('active', isGame);
    $('tabGame').setAttribute('aria-selected', String(isGame));

    // Sync mobile dropdown active state & close menu
    const mobAc = $('mobTabAcademic');
    const mobVa = $('mobTabVault');
    const mobGa = $('mobTabGame');
    if (mobAc) mobAc.classList.toggle('active', isAcademic);
    if (mobVa) mobVa.classList.toggle('active', isVault);
    if (mobGa) mobGa.classList.toggle('active', isGame);
    setMobileMenuOpen(false);

    // Only show mobile sidebar hamburger & Presenter Mode button in Academic Lab
    $('sidebarToggleBtn').style.visibility = isAcademic ? 'visible' : 'hidden';
    $('presenterToggleBtn').classList.toggle('hidden', !isAcademic);
    if (!isAcademic) {
      setSidebarOpen(false);
      if (state.presenterMode) setPresenterMode(false);
    }

    if (isGame && !state.gameMounted && Game) {
      state.gameMounted = true;
      Game.mount($('gameRoot'));
    }

    if (HomeFX && typeof HomeFX.setCanvasActive === 'function') {
      HomeFX.setCanvasActive(isHome);
    }
  }

  /* =========================================================================
   * Academic Lab: Sidebar & Algorithm Selection
   * ========================================================================= */

  function renderSidebar() {
    const container = $('sidebarCategories');
    let activeCount = 0;

    const html = Ciphers.categories
      .map((cat) => {
        const catTitle = I18n ? I18n.getCategoryTitle(cat.id, cat.title) : cat.title;
        const itemsHtml = cat.items
          .map((algoId) => {
            const algo = Ciphers.get(algoId);
            if (!algo) return '';
            if (algo.available) activeCount++;
            const loc = I18n ? I18n.getAlgoLocalized(algo) : algo;
            const isActive = algo.id === state.activeAlgoId;
            const disabledAttr = algo.available ? '' : 'disabled';
            const badgeHtml = algo.available
              ? '<span class="pill-active-dot" aria-hidden="true"></span>'
              : '<span class="pill-soon">قريباً</span>';

            return `
              <li>
                <button
                  type="button"
                  class="algo-nav-btn ${isActive ? 'active' : ''}"
                  data-algo-id="${escapeHtml(algo.id)}"
                  ${disabledAttr}
                  title="${escapeHtml(loc.meta.summary)}"
                >
                  <div class="algo-nav-info">
                    <span class="algo-nav-name">${escapeHtml(loc.name)}</span>
                    <span class="algo-nav-en" dir="ltr">${escapeHtml(algo.englishName)}</span>
                  </div>
                  ${badgeHtml}
                </button>
              </li>
            `;
          })
          .join('');

        return `
          <div class="sidebar-category">
            <div class="sidebar-category-header">
              <span class="sidebar-category-title">${escapeHtml(catTitle)}</span>
              <span class="sidebar-category-sub" dir="ltr">${escapeHtml(cat.subtitle)}</span>
            </div>
            <ul class="sidebar-list">${itemsHtml}</ul>
          </div>
        `;
      })
      .join('');

    container.innerHTML = html;

    const countBadge = $('sidebarActiveCount');
    if (countBadge) {
      countBadge.textContent = tr('activeCount', { n: activeCount }, `${activeCount} نشطة`);
    }

    container.querySelectorAll('.algo-nav-btn:not(:disabled)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const algoId = btn.getAttribute('data-algo-id');
        selectAlgorithm(algoId);
        setSidebarOpen(false);
      });
    });
  }

  function getHillMatrixCells() {
    return [$('hillK00'), $('hillK01'), $('hillK10'), $('hillK11')];
  }

  function getRsaKeyCells() {
    return [$('rsaP'), $('rsaQ'), $('rsaE')];
  }

  function isMatrixKeyMode(algo) {
    return algo && algo.fields && algo.fields.keyType === 'matrix2x2';
  }

  function isRsaKeyMode(algo) {
    return algo && algo.fields && algo.fields.keyType === 'rsa';
  }

  function getActiveKeyValue() {
    const algo = Ciphers.get(state.activeAlgoId);
    if (isMatrixKeyMode(algo)) {
      return getHillMatrixCells()
        .map((cell) => cell.value.trim())
        .join(',');
    }
    if (isRsaKeyMode(algo)) {
      return getRsaKeyCells()
        .map((cell) => cell.value.trim())
        .join(',');
    }
    return $('labKeyInput').value;
  }

  function setActiveKeyValue(val) {
    const algo = Ciphers.get(state.activeAlgoId);
    if (isMatrixKeyMode(algo)) {
      const parts = String(val || '').split(',');
      getHillMatrixCells().forEach((cell, i) => {
        cell.value = parts[i] !== undefined ? parts[i].trim() : '';
      });
    } else if (isRsaKeyMode(algo)) {
      const parts = String(val || '').split(',');
      getRsaKeyCells().forEach((cell, i) => {
        cell.value = parts[i] !== undefined ? parts[i].trim() : '';
      });
    } else {
      $('labKeyInput').value = val || '';
    }
  }

  function applyAlgoLocalizedTexts(algo) {
    const loc = I18n ? I18n.getAlgoLocalized(algo) : algo;
    const cat = Ciphers.categories.find((c) => c.id === algo.category);

    $('algoCategoryLabel').textContent = cat
      ? I18n
        ? I18n.getCategoryTitle(cat.id, cat.title)
        : cat.title
      : '';
    $('algoEnglishName').textContent = algo.englishName;
    $('algoTitle').textContent = loc.name;

    // Info Card
    $('algoSummary').textContent = loc.meta.summary;
    $('algoInputReq').textContent = loc.meta.inputRequirements;
    $('algoVulnerability').textContent = loc.meta.vulnerability;

    const secBadge = $('algoSecurityBadge');
    secBadge.textContent = loc.meta.securityLevel;
    secBadge.className = `badge badge-${algo.meta.securityBadge || 'danger'}`;

    // Historical Story Banner
    const rawStory = Stage ? Stage.getStory(algo.id) : null;
    const story = I18n ? I18n.getStoryLocalized(algo.id, rawStory) : rawStory;
    if (story) {
      $('storyArt').innerHTML = story.svg;
      $('storyEra').textContent = story.era;
      $('storyText').textContent = story.story;
    }

    // Labels & Generator Button
    $('labTextLabel').textContent = loc.fields.textLabel;
    $('labKeyLabel').textContent = loc.fields.keyLabel;
    if (loc.fields.keyGenerator) {
      $('labKeyGenLabel').textContent = loc.fields.keyGenerator.label;
    }
    const isOneWay = Boolean(algo.isOneWay);
    $('labEncryptBtnLabel').textContent = isOneWay
      ? tr('btnHash', null, algo.fields.primaryActionLabel || 'حساب بصمة SHA-256')
      : tr('btnEncrypt', null, 'تشفير (Encrypt)');

    const detailsOpen = !$('infoCardCollapsible').classList.contains('hidden');
    $('toggleDetailsLabel').textContent = detailsOpen
      ? tr('hideDetails', null, 'إخفاء التفاصيل الأكاديمية')
      : tr('showDetails', null, 'التفاصيل الأكاديمية والأمان');
  }

  function selectAlgorithm(algoId) {
    const algo = Ciphers.get(algoId);
    if (!algo || !algo.available) return;

    state.activeAlgoId = algoId;
    state.lastOutput = '';
    state.touched = { text: false, key: false };
    state.opSeq = (state.opSeq || 0) + 1;

    // Highlight active sidebar button
    document.querySelectorAll('.algo-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-algo-id') === algoId);
    });

    $('infoCardCollapsible').classList.add('hidden');
    $('toggleDetailsBtn').setAttribute('aria-expanded', 'false');

    // Populate localized algorithm metadata, story, and labels
    applyAlgoLocalizedTexts(algo);

    // Input fields
    const textInput = $('labTextInput');
    const keyInput = $('labKeyInput');
    const matrixWrap = $('labMatrixKeyWrap');
    const rsaWrap = $('labRsaKeyWrap');
    const caesarSliderWrap = $('caesarSliderWrap');
    const keyGenBtn = $('labKeyGenBtn');

    $('labTextHint').textContent = algo.fields.textHint;
    textInput.placeholder = algo.fields.textPlaceholder;
    textInput.dir = algo.fields.textDir || 'ltr';
    textInput.value = '';

    $('labKeyHint').textContent = algo.fields.keyHint;
    keyInput.placeholder = algo.fields.keyPlaceholder;
    keyInput.dir = algo.fields.keyDir || 'ltr';
    keyInput.value = '';

    // Caesar Interactive Shift Slider
    const isCaesar = algoId === 'caesar';
    caesarSliderWrap.classList.toggle('hidden', !isCaesar);
    if (isCaesar) {
      $('caesarShiftSlider').value = '3';
      $('caesarSliderValue').textContent = 'K = 3';
      keyInput.value = '3';
      if (Stage) Stage.updateCaesarPreview(3);
    }

    // Toggle standard key input vs 2x2 matrix vs RSA primes panel
    const useMatrix = isMatrixKeyMode(algo);
    const useRsa = isRsaKeyMode(algo);
    keyInput.classList.toggle('hidden', useMatrix || useRsa);
    matrixWrap.classList.toggle('hidden', !useMatrix);
    rsaWrap.classList.toggle('hidden', !useRsa);

    getHillMatrixCells().forEach((cell) => {
      cell.value = '';
      cell.classList.remove('is-invalid', 'is-valid');
    });
    $('hillMatrixStatus').classList.add('hidden');
    $('hillMatrixStatus').textContent = '';

    getRsaKeyCells().forEach((cell) => {
      cell.value = '';
      cell.classList.remove('is-invalid', 'is-valid');
    });
    $('rsaKeyStatus').classList.add('hidden');
    $('rsaKeyStatus').textContent = '';

    // Toggle optional key generator button (Monoalphabetic, OTP, RSA, SHA-256 Salt, AES)
    keyGenBtn.classList.toggle('hidden', !algo.fields.keyGenerator);

    // Adapt action buttons for one-way hashing vs reversible encryption
    const isOneWay = Boolean(algo.isOneWay);
    $('labDecryptBtn').classList.toggle('hidden', isOneWay);
    $('labUseOutputBtn').classList.toggle('hidden', isOneWay);

    // Reset feedback, result, live stage, and visualizer
    $('exampleNotePill').classList.add('hidden');
    clearResultAndVisualizer();
    if (Stage) Stage.setAlgorithm(algoId);
    switchStageTab('visual');
    updateFieldCounters();
    clearValidationUI();
  }

  function clearResultAndVisualizer() {
    state.lastOutput = '';
    $('labResultBox').classList.add('hidden');
    $('labResultOutput').textContent = '';
    $('labUseOutputBtn').disabled = true;

    $('visualizerContent').innerHTML = '';
    $('visualizerContent').classList.add('hidden');
    $('visualizerEmpty').classList.remove('hidden');
    $('visualizerModePill').classList.add('hidden');
  }

  /* =========================================================================
   * Academic Lab: Live Counters & Validation
   * ========================================================================= */

  function updateFieldCounters() {
    const algo = Ciphers.get(state.activeAlgoId);
    const rawText = $('labTextInput').value;
    const textVal = rawText.trim();
    const keyVal = getActiveKeyValue().trim();
    const textCounter = $('labTextCounter');
    const keyCounter = $('labKeyCounter');

    if (algo.fields.textExactLength) {
      const req = algo.fields.textExactLength;
      const unit = algo.fields.textUnit || 'بت';
      const cleanT = unit === 'Hex' ? textVal.replace(/\s+/g, '').toUpperCase() : textVal;
      const isOk =
        unit === 'Hex'
          ? cleanT.length === req && /^[0-9A-F]+$/.test(cleanT)
          : cleanT.length === req && /^[01]+$/.test(cleanT);
      textCounter.textContent = `${cleanT.length} / ${req} ${unit}`;
      textCounter.className = 'field-counter' + (cleanT.length === 0 ? '' : isOk ? ' valid' : ' invalid');
    } else if (algo.fields.keyMatchTextLetters) {
      const letterCount = rawText.replace(/[^A-Za-z]/g, '').length;
      textCounter.textContent = `${letterCount} حرف`;
      textCounter.className = 'field-counter';
    } else {
      textCounter.textContent = `${textVal.length} حرف`;
      textCounter.className = 'field-counter';
    }

    if (isMatrixKeyMode(algo)) {
      keyCounter.textContent = '2×2 mod 26';
      keyCounter.className = 'field-counter';
    } else if (isRsaKeyMode(algo)) {
      keyCounter.textContent = 'BigInt RSA';
      keyCounter.className = 'field-counter';
    } else if (algo.isOneWay) {
      keyCounter.textContent = keyVal ? `Salt (${keyVal.length})` : 'اختياري';
      keyCounter.className = 'field-counter' + (keyVal ? ' valid' : '');
    } else if (algo.fields.keyMatchTextLetters) {
      const letterCount = rawText.replace(/[^A-Za-z]/g, '').length;
      keyCounter.textContent = `${keyVal.length} / ${letterCount} حرف`;
      keyCounter.className =
        'field-counter' +
        (keyVal.length === 0
          ? ''
          : letterCount > 0 && keyVal.length === letterCount && /^[A-Za-z]+$/.test(keyVal)
          ? ' valid'
          : ' invalid');
    } else if (algo.fields.keyExactLength) {
      const req = algo.fields.keyExactLength;
      const unit = algo.fields.keyUnit || 'بت';
      const cleanK = unit === 'Hex' ? keyVal.replace(/\s+/g, '').toUpperCase() : keyVal;
      keyCounter.textContent = `${cleanK.length} / ${req} ${unit}`;
      let isExactValid = false;
      if (unit === 'بت') {
        isExactValid = cleanK.length === req && /^[01]+$/.test(cleanK);
      } else if (unit === 'Hex') {
        isExactValid = cleanK.length === req && /^[0-9A-F]+$/.test(cleanK);
      } else {
        const upper = cleanK.toUpperCase();
        isExactValid = upper.length === req && /^[A-Z]+$/.test(upper) && new Set(upper).size === req;
      }
      keyCounter.className =
        'field-counter' + (cleanK.length === 0 ? '' : isExactValid ? ' valid' : ' invalid');
    } else {
      keyCounter.textContent = keyVal ? `${keyVal.length} خانة` : 'المفتاح';
      keyCounter.className = 'field-counter';
    }
  }

  function clearValidationUI() {
    [$('labTextInput'), $('labKeyInput'), ...getHillMatrixCells(), ...getRsaKeyCells()].forEach(
      (el) => {
        el.classList.remove('is-invalid', 'is-valid');
      }
    );
    [$('labTextError'), $('labKeyError')].forEach((el) => {
      el.textContent = '';
      el.classList.add('hidden');
    });
    $('hillMatrixStatus').classList.add('hidden');
    $('rsaKeyStatus').classList.add('hidden');
  }

  function runValidation(forceShowAll, mode) {
    const algo = Ciphers.get(state.activeAlgoId);
    const textVal = $('labTextInput').value;
    const keyVal = getActiveKeyValue();
    const result = algo.validate(textVal, keyVal, mode);

    updateFieldCounters();

    const showText = forceShowAll || state.touched.text;
    const showKey = forceShowAll || state.touched.key;

    applyFieldValidation($('labTextInput'), $('labTextError'), result.errors.text, showText, textVal);

    if (isMatrixKeyMode(algo)) {
      applyMatrixValidation(result.errors.key, result.matrixCheck, showKey);
    } else if (isRsaKeyMode(algo)) {
      applyRsaValidation(result.errors.key, result.rsaCheck, showKey);
    } else {
      applyFieldValidation($('labKeyInput'), $('labKeyError'), result.errors.key, showKey, keyVal);
    }

    return result;
  }

  function applyRsaValidation(errorMsg, rsaCheck, shouldShow) {
    const cells = getRsaKeyCells();
    const errorEl = $('labKeyError');
    const statusEl = $('rsaKeyStatus');
    const anyFilled = cells.some((c) => c.value.trim() !== '');

    if (!shouldShow && !anyFilled) {
      cells.forEach((c) => c.classList.remove('is-invalid', 'is-valid'));
      errorEl.classList.add('hidden');
      statusEl.classList.add('hidden');
      return;
    }

    if (rsaCheck && rsaCheck.valid) {
      cells.forEach((c) => {
        c.classList.remove('is-invalid');
        if (c.value.trim() !== '') c.classList.add('is-valid');
      });
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
      statusEl.className = 'matrix-status is-valid';
      statusEl.innerHTML =
        `المفاتيح جاهزة ✓ &nbsp;—&nbsp; <span dir="ltr">n = ${rsaCheck.n} &nbsp;|&nbsp; φ(n) = ${rsaCheck.phi}</span><br>` +
        `<span dir="ltr">Public (e, n) = (${rsaCheck.e}, ${rsaCheck.n}) &nbsp;|&nbsp; Private (d, n) = (${rsaCheck.d}, ${rsaCheck.n})</span>`;
    } else {
      cells.slice(0, 2).forEach((c) => {
        c.classList.add('is-invalid');
        c.classList.remove('is-valid');
      });
      if (shouldShow && errorMsg) {
        errorEl.textContent = `⚠ ${errorMsg}`;
        errorEl.classList.remove('hidden');
      } else {
        errorEl.classList.add('hidden');
      }
      statusEl.className = 'matrix-status is-invalid';
      statusEl.textContent = 'تأكد أن p و q عددان أوليان مختلفان.';
    }
  }

  function applyMatrixValidation(errorMsg, matrixCheck, shouldShow) {
    const cells = getHillMatrixCells();
    const errorEl = $('labKeyError');
    const statusEl = $('hillMatrixStatus');
    const anyFilled = cells.some((c) => c.value.trim() !== '');

    if (!shouldShow && !anyFilled) {
      cells.forEach((c) => c.classList.remove('is-invalid', 'is-valid'));
      errorEl.classList.add('hidden');
      statusEl.classList.add('hidden');
      return;
    }

    if (matrixCheck && matrixCheck.valid) {
      cells.forEach((c) => {
        c.classList.remove('is-invalid');
        c.classList.add('is-valid');
      });
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
      statusEl.className = 'matrix-status is-valid';
      statusEl.innerHTML = `قابلة للعكس ✓<br><span dir="ltr">det mod 26 = ${matrixCheck.detMod} &nbsp;|&nbsp; det⁻¹ = ${matrixCheck.detInv}</span>`;
    } else {
      cells.forEach((c) => {
        c.classList.add('is-invalid');
        c.classList.remove('is-valid');
      });
      if (shouldShow && errorMsg) {
        errorEl.textContent = `⚠ ${errorMsg}`;
        errorEl.classList.remove('hidden');
      } else {
        errorEl.classList.add('hidden');
      }
      if (matrixCheck && matrixCheck.detMod !== undefined) {
        statusEl.className = 'matrix-status is-invalid';
        statusEl.innerHTML = `غير قابلة للعكس ✕<br><span dir="ltr">det mod 26 = ${matrixCheck.detMod} &nbsp;|&nbsp; gcd(${matrixCheck.detMod}, 26) = ${matrixCheck.gcdVal}</span>`;
      } else {
        statusEl.className = 'matrix-status is-invalid';
        statusEl.textContent = 'أكمل إدخال الأعداد الصحيحة الأربعة للمصفوفة.';
      }
    }
  }

  function applyFieldValidation(inputEl, errorEl, errorMsg, shouldShow, rawVal) {
    if (!shouldShow) {
      inputEl.classList.remove('is-invalid', 'is-valid');
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
      return;
    }

    if (errorMsg) {
      inputEl.classList.add('is-invalid');
      inputEl.classList.remove('is-valid');
      errorEl.textContent = `⚠ ${errorMsg}`;
      errorEl.classList.remove('hidden');
    } else if (rawVal.trim().length > 0) {
      inputEl.classList.remove('is-invalid');
      inputEl.classList.add('is-valid');
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    } else {
      inputEl.classList.remove('is-invalid', 'is-valid');
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
  }

  /* =========================================================================
   * Academic Lab: Execution & Ready Example
   * ========================================================================= */

  async function executeLabOperation(mode, options) {
    const silent = options && options.silent;
    const algo = Ciphers.get(state.activeAlgoId);
    if (!algo) return;

    if (!silent) {
      state.touched.text = true;
      state.touched.key = true;
    }
    const validation = runValidation(!silent, mode);

    if (!validation.valid) {
      if (!silent) {
        if (validation.errors.text) {
          $('labTextInput').focus();
        } else if (validation.errors.key) {
          if (isMatrixKeyMode(algo)) {
            $('hillK00').focus();
          } else if (isRsaKeyMode(algo)) {
            $('rsaP').focus();
          } else {
            $('labKeyInput').focus();
          }
        }
        if (Sound) Sound.error();
        showToast('يرجى تصحيح الأخطاء في الحقول قبل المتابعة.');
      }
      return;
    }

    const seq = ++state.opSeq;
    const textVal = $('labTextInput').value;
    const keyVal = getActiveKeyValue();

    try {
      const rawRes =
        mode === 'encrypt' ? algo.encrypt(textVal, keyVal) : algo.decrypt(textVal, keyVal);
      const res = algo.isAsync ? await rawRes : rawRes;

      // Drop stale async results if user switched algorithms or typed newer input
      if (seq !== state.opSeq) return;

      state.lastOutput = res.output;

      // Result Box
      const resultBadge = $('labResultBadge');
      if (res.mode === 'hash') {
        resultBadge.textContent = keyVal.trim()
          ? 'بصمة SHA-256 (مع Salt)'
          : 'بصمة SHA-256 (256-bit Hex)';
        resultBadge.className = 'badge badge-success';
      } else {
        resultBadge.textContent =
          mode === 'encrypt' ? 'نتيجة التشفير (Ciphertext)' : 'نتيجة فك التشفير (Plaintext)';
        resultBadge.className = mode === 'encrypt' ? 'badge badge-success' : 'badge badge-info';
      }

      const outputEl = $('labResultOutput');
      outputEl.textContent = res.output;
      outputEl.classList.toggle('break-all', res.mode === 'hash');
      $('labResultBox').classList.remove('hidden');
      $('labUseOutputBtn').disabled = Boolean(algo.isOneWay);

      // Update Live Visual Stage + Detailed Steps Visualizer
      renderVisualizer(res);
      if (Stage) {
        const shouldAutoPlay = !silent;
        Stage.loadResult(res, shouldAutoPlay);
      }
    } catch (err) {
      if (!silent) {
        if (Sound) Sound.error();
        showToast(err.message || 'حدث خطأ أثناء تنفيذ العملية.');
      }
    }
  }

  async function loadReadyExample() {
    const algo = Ciphers.get(state.activeAlgoId);
    if (!algo || !algo.example) return;

    $('labTextInput').value = algo.example.text;
    setActiveKeyValue(algo.example.key);
    if (algo.id === 'caesar') {
      $('caesarShiftSlider').value = algo.example.key;
      $('caesarSliderValue').textContent = `K = ${algo.example.key}`;
      if (Stage) Stage.updateCaesarPreview(algo.example.key);
    }
    state.touched = { text: true, key: true };

    const notePill = $('exampleNotePill');
    notePill.textContent = algo.example.description;
    notePill.classList.remove('hidden');

    await executeLabOperation('encrypt');
    showToast(
      algo.isOneWay
        ? 'تم تحميل المثال وحساب بصمة SHA-256 وتأثير الانهيار ✓'
        : 'تم تحميل المثال الموثق وتشغيل المسرح البصري ✓'
    );
  }

  /* =========================================================================
   * Step-by-Step Visualizer Renderers
   * ========================================================================= */

  function renderVisualizer(result) {
    const container = $('visualizerContent');
    const emptyEl = $('visualizerEmpty');
    const modePill = $('visualizerModePill');

    if (result.mode === 'hash') {
      modePill.textContent = 'تجزئة أحادية الاتجاه';
      modePill.className = 'badge badge-success';
    } else {
      modePill.textContent = result.mode === 'encrypt' ? 'وضع التشفير' : 'وضع فك التشفير';
      modePill.className = result.mode === 'encrypt' ? 'badge badge-success' : 'badge badge-info';
    }

    const renderer = VISUALIZERS[result.steps.type];
    if (!renderer) {
      container.innerHTML = '<p>لا يوجد عارض خطوات مسجل لهذه الخوارزمية بعد.</p>';
    } else {
      container.innerHTML = renderer(result);
    }

    emptyEl.classList.add('hidden');
    container.classList.remove('hidden');

    if (result.steps.type === 'sha256') {
      bindAvalancheListeners();
    }
  }

  function renderCaesarSteps(result) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';

    const alphaCols = steps.alphabetMapping
      .map(
        (m) => `
        <div class="alpha-col">
          <span class="alpha-idx">${m.fromIdx}</span>
          <span class="alpha-from">${m.from}</span>
          <span class="alpha-arrow">↓</span>
          <span class="alpha-to">${m.to}</span>
        </div>
      `
      )
      .join('');

    const rowsHtml = steps.rows
      .map((r) => {
        if (r.isSpace) {
          return `
            <tr class="row-space">
              <td>${r.index}</td>
              <td>مسافة</td>
              <td>—</td>
              <td>${escapeHtml(r.formula)}</td>
              <td>—</td>
              <td>مسافة</td>
            </tr>
          `;
        }
        return `
          <tr>
            <td>${r.index}</td>
            <td><span class="cell-char">${escapeHtml(r.inputChar)}</span></td>
            <td dir="ltr"><code>${r.inputVal}</code></td>
            <td class="cell-formula" dir="ltr">${escapeHtml(r.formula)}</td>
            <td dir="ltr"><code>${r.resultVal}</code></td>
            <td><span class="cell-char char-out">${escapeHtml(r.outputChar)}</span></td>
          </tr>
        `;
      })
      .join('');

    return `
      <div class="formula-banner">
        <p>${escapeHtml(steps.formulaDesc)}</p>
        <div class="formula-pill" dir="ltr">${escapeHtml(steps.formulaLatex)} &nbsp;|&nbsp; K = ${steps.shift}</div>
      </div>

      <div class="strip-box">
        <div class="strip-title">خريطة الإزاحة الأبجدية (مقدار الإزاحة K = ${steps.shift} — ${isEncrypt ? 'تشفير للأمام' : 'فك تشفير للخلف'}):</div>
        <div class="alpha-strip">${alphaCols}</div>
      </div>

      <div class="table-wrap">
        <table class="step-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${isEncrypt ? 'الحرف الأصلي (P)' : 'الحرف المشفر (C)'}</th>
              <th>القيمة (0–25)</th>
              <th>المعادلة الحسابية (mod 26)</th>
              <th>الناتج الرقمي</th>
              <th>${isEncrypt ? 'الحرف المشفر (C)' : 'الحرف الأصلي (P)'}</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderVigenereSteps(result) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';

    const alignCols = steps.alignment
      .map(
        (col) => `
        <div class="vig-col ${col.isSpace ? 'is-space' : ''}">
          <span class="vig-p" title="النص">${escapeHtml(col.textChar)}</span>
          <span class="vig-k" title="المفتاح">${escapeHtml(col.keyChar)}</span>
          <span class="vig-c" title="الناتج">${escapeHtml(col.outChar)}</span>
        </div>
      `
      )
      .join('');

    const rowsHtml = steps.rows
      .map((r) => {
        if (r.isSpace) {
          return `
            <tr class="row-space">
              <td>${r.index}</td>
              <td>مسافة</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>${escapeHtml(r.formula)}</td>
              <td>—</td>
              <td>مسافة</td>
            </tr>
          `;
        }
        return `
          <tr>
            <td>${r.index}</td>
            <td><span class="cell-char">${escapeHtml(r.inputChar)}</span></td>
            <td dir="ltr"><code>${r.inputVal}</code></td>
            <td><span class="cell-char char-key">${escapeHtml(r.keyChar)}</span></td>
            <td dir="ltr"><code>${r.keyVal}</code></td>
            <td class="cell-formula" dir="ltr">${escapeHtml(r.formula)}</td>
            <td dir="ltr"><code>${r.resultVal}</code></td>
            <td><span class="cell-char char-out">${escapeHtml(r.outputChar)}</span></td>
          </tr>
        `;
      })
      .join('');

    return `
      <div class="formula-banner">
        <p>${escapeHtml(steps.formulaDesc)}</p>
        <div class="formula-pill" dir="ltr">${escapeHtml(steps.formulaLatex)} &nbsp;|&nbsp; Key = ${escapeHtml(steps.keyword)}</div>
      </div>

      <div class="strip-box">
        <div class="strip-title">محاذاة النص مع تكرار الكلمة المفتاحية (الأعلى: الإدخال • الوسط: المفتاح • الأسفل: الناتج):</div>
        <div class="vig-strip">${alignCols}</div>
      </div>

      <div class="table-wrap">
        <table class="step-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${isEncrypt ? 'حرف النص (Pi)' : 'المشفر (Ci)'}</th>
              <th>القيمة</th>
              <th>حرف المفتاح (Ki)</th>
              <th>قيمة Ki</th>
              <th>المعادلة الحسابية (mod 26)</th>
              <th>الناتج الرقمي</th>
              <th>${isEncrypt ? 'المشفر (Ci)' : 'الأصلي (Pi)'}</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderSBoxMatrix(title, matrix, lookup) {
    const headerCols = ['00', '01', '10', '11']
      .map(
        (colBin, cIdx) =>
          `<th class="${cIdx === lookup.col ? 'sbox-axis-hit' : ''}">${colBin}</th>`
      )
      .join('');

    const bodyRows = matrix
      .map((rowArr, rIdx) => {
        const rowBin = rIdx.toString(2).padStart(2, '0');
        const cells = rowArr
          .map((val, cIdx) => {
            const isExact = rIdx === lookup.row && cIdx === lookup.col;
            const isCross = rIdx === lookup.row || cIdx === lookup.col;
            const cls = isExact ? 'sbox-cell-hit' : isCross ? 'sbox-row-col-hit' : '';
            const binVal = val.toString(2).padStart(2, '0');
            return `<td class="${cls}" title="Decimal ${val} = ${binVal}">${val} <small>(${binVal})</small></td>`;
          })
          .join('');
        return `
          <tr>
            <th class="${rIdx === lookup.row ? 'sbox-axis-hit' : ''}">${rowBin}</th>
            ${cells}
          </tr>
        `;
      })
      .join('');

    return `
      <div class="sbox-card">
        <div class="sbox-card-head">
          <strong>صندوق التعويض ${escapeHtml(title)}</strong>
          <div class="bits-group">
            <span class="bit-pill">${escapeHtml(lookup.inputBits)}</span>
            <span class="bit-op">→</span>
            <span class="bit-pill final-pill">${escapeHtml(lookup.outBits)}</span>
          </div>
        </div>
        <div class="sbox-coords">
          الصف (البت 1 و 4): <code dir="ltr">${lookup.rowBits}</code> (= ${lookup.row}) &nbsp;|&nbsp;
          العمود (البت 2 و 3): <code dir="ltr">${lookup.colBits}</code> (= ${lookup.col}) &nbsp;←&nbsp;
          القيمة: <strong>${lookup.value}</strong> (<code dir="ltr">${lookup.outBits}</code>)
        </div>
        <table class="sbox-matrix">
          <thead>
            <tr>
              <th>R \\ C</th>
              ${headerCols}
            </tr>
          </thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    `;
  }

  function renderSDESRoundStage(stageNum, stageTitle, roundData, tables, leftName, rightName) {
    return `
      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">${stageNum}</span>
            <h3>${escapeHtml(stageTitle)} — استخدام المفتاح <span dir="ltr">${escapeHtml(roundData.keyLabel)}</span></h3>
          </div>
          <span class="badge badge-warning" dir="ltr">${escapeHtml(roundData.keyLabel)} = ${escapeHtml(roundData.subkey)}</span>
        </div>

        <div class="sdes-steps-list">
          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>المدخلات إلى دالة فايستل <span dir="ltr">fK</span></strong>
              <small dir="ltr">${leftName} (4-bit) | ${rightName} (4-bit)</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill left-half">${escapeHtml(roundData.inputLeft)}</span>
              <span class="bit-pill right-half">${escapeHtml(roundData.inputRight)}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>التوسيع والتبديل <span dir="ltr">E/P(${rightName})</span></strong>
              <small dir="ltr">E/P = ${formatTableInline(tables.EP)}</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill right-half">${escapeHtml(roundData.inputRight)}</span>
              <span class="bit-op">→</span>
              <span class="bit-pill">${escapeHtml(roundData.ep)}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>عملية <span dir="ltr">XOR</span> مع المفتاح الفرعي <span dir="ltr">${escapeHtml(roundData.keyLabel)}</span></strong>
              <small dir="ltr">E/P(${rightName}) ⊕ ${escapeHtml(roundData.keyLabel)} → [S0 input | S1 input]</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill">${escapeHtml(roundData.ep)}</span>
              <span class="bit-op">⊕</span>
              <span class="bit-pill subkey-pill">${escapeHtml(roundData.subkey)}</span>
              <span class="bit-op">=</span>
              <span class="bit-pill left-half">${escapeHtml(roundData.leftForS0)}</span>
              <span class="bit-pill right-half">${escapeHtml(roundData.rightForS1)}</span>
            </div>
          </div>

          <div class="sbox-grid">
            ${renderSBoxMatrix('S0', tables.S0, roundData.s0)}
            ${renderSBoxMatrix('S1', tables.S1, roundData.s1)}
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>دمج مخرجات <span dir="ltr">S0, S1</span> وتطبيق التبديل <span dir="ltr">P4</span></strong>
              <small dir="ltr">P4 = ${formatTableInline(tables.P4)}</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill">${escapeHtml(roundData.sCombined)}</span>
              <span class="bit-op">→ P4 →</span>
              <span class="bit-pill">${escapeHtml(roundData.p4)}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>دمج الناتج مع النصف الأيسر عبر <span dir="ltr">XOR</span> (<span dir="ltr">${leftName} ⊕ P4</span>)</strong>
              <small dir="ltr">النصف الأيمن ${rightName} يبقى كما هو</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill left-half">${escapeHtml(roundData.inputLeft)}</span>
              <span class="bit-op">⊕</span>
              <span class="bit-pill">${escapeHtml(roundData.p4)}</span>
              <span class="bit-op">=</span>
              <span class="bit-pill left-half">${escapeHtml(roundData.newLeft)}</span>
              <span class="bit-op">|</span>
              <span class="bit-pill right-half">${escapeHtml(roundData.unchangedRight)}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderSDESSteps(result) {
    const { steps } = result;
    const { keySchedule: ks, tables, ip, round1, sw, round2, ipInv } = steps;
    const isEncrypt = steps.mode === 'encrypt';

    return `
      <div class="formula-banner">
        <p>
          ${
            isEncrypt
              ? 'في التشفير بـ S-DES نُطبّق التبديل الأولي IP، ثم الجولة الأولى باستخدام K1، ثم تبديل النصفين SW، ثم الجولة الثانية باستخدام K2، وأخيراً التبديل العكسي IP⁻¹.'
              : 'في فك التشفير بـ S-DES نستخدم نفس الخوارزمية بالضبط ولكن بعكس ترتيب المفاتيح الفرعية: نستخدم K2 في الجولة الأولى و K1 في الجولة الثانية!'
          }
        </p>
        <div class="formula-pill" dir="ltr">
          ${isEncrypt ? 'IP → fK(K1) → SW → fK(K2) → IP⁻¹' : 'IP → fK(K2) → SW → fK(K1) → IP⁻¹'}
        </div>
      </div>

      <!-- Stage 1: Key Schedule -->
      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">1</span>
            <h3>توليد المفاتيح الفرعية (<span dir="ltr">Key Generation: K1, K2</span>)</h3>
          </div>
          <span class="badge badge-info" dir="ltr">10-bit Key → K1 &amp; K2 (8-bit)</span>
        </div>

        <div class="sdes-steps-list">
          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>المفتاح الأصلي المدخل (10 بت)</strong>
              <small dir="ltr">Key = [1..10]</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill">${escapeHtml(ks.key10)}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>تطبيق التبديل <span dir="ltr">P10</span> والتقسيم إلى نصفين (5 بت + 5 بت)</strong>
              <small dir="ltr">P10 = ${formatTableInline(tables.P10)}</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill left-half">${escapeHtml(ks.p10Left)}</span>
              <span class="bit-pill right-half">${escapeHtml(ks.p10Right)}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>الإزاحة الدائرية لليسار بمقدار 1 (<span dir="ltr">LS-1</span>) على كل نصف</strong>
              <small dir="ltr">Left Shift 1 bit</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill left-half">${escapeHtml(ks.ls1Left)}</span>
              <span class="bit-pill right-half">${escapeHtml(ks.ls1Right)}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>استخراج المفتاح الفرعي الأول <span dir="ltr">K1</span> عبر <span dir="ltr">P8</span></strong>
              <small dir="ltr">P8 = ${formatTableInline(tables.P8)}</small>
            </div>
            <div class="bits-group">
              <span class="bit-op">K1 =</span>
              <span class="bit-pill subkey-pill">${escapeHtml(ks.k1)}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>الإزاحة الدائرية لليسار بمقدار 2 (<span dir="ltr">LS-2</span>) من ناتج <span dir="ltr">LS-1</span></strong>
              <small dir="ltr">Left Shift 2 bits</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill left-half">${escapeHtml(ks.ls2Left)}</span>
              <span class="bit-pill right-half">${escapeHtml(ks.ls2Right)}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>استخراج المفتاح الفرعي الثاني <span dir="ltr">K2</span> عبر <span dir="ltr">P8</span></strong>
              <small dir="ltr">P8 = ${formatTableInline(tables.P8)}</small>
            </div>
            <div class="bits-group">
              <span class="bit-op">K2 =</span>
              <span class="bit-pill subkey-pill">${escapeHtml(ks.k2)}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Stage 2: Initial Permutation -->
      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">2</span>
            <h3>التبديل الأولي (<span dir="ltr">Initial Permutation — IP</span>)</h3>
          </div>
          <span class="badge badge-neutral" dir="ltr">IP = ${formatTableInline(tables.IP)}</span>
        </div>

        <div class="sdes-steps-list">
          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>تطبيق <span dir="ltr">IP</span> على الكتلة المدخلة وتقسيمها إلى <span dir="ltr">L0</span> و <span dir="ltr">R0</span></strong>
              <small dir="ltr">Input (8-bit) → L0 (4-bit) | R0 (4-bit)</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill">${escapeHtml(ip.input)}</span>
              <span class="bit-op">→ IP →</span>
              <span class="bit-pill left-half">${escapeHtml(ip.left)}</span>
              <span class="bit-pill right-half">${escapeHtml(ip.right)}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Stage 3: Round 1 -->
      ${renderSDESRoundStage(3, 'الجولة الأولى (Round 1)', round1, tables, 'L0', 'R0')}

      <!-- Stage 4: Switch (SW) -->
      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">4</span>
            <h3>تبديل النصفين (<span dir="ltr">Switch Function — SW</span>)</h3>
          </div>
          <span class="badge badge-neutral" dir="ltr">Swap Left ↔ Right</span>
        </div>

        <div class="sdes-steps-list">
          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>تبديل الـ 4 بت اليسرى مع الـ 4 بت اليمنى لإنتاج <span dir="ltr">L1</span> و <span dir="ltr">R1</span></strong>
              <small dir="ltr">L1 = R0 , R1 = L0 ⊕ F(R0, ${round1.keyLabel})</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill left-half">${escapeHtml(round1.newLeft)}</span>
              <span class="bit-pill right-half">${escapeHtml(round1.unchangedRight)}</span>
              <span class="bit-op">→ SW →</span>
              <span class="bit-pill left-half">${escapeHtml(sw.left)}</span>
              <span class="bit-pill right-half">${escapeHtml(sw.right)}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Stage 5: Round 2 -->
      ${renderSDESRoundStage(5, 'الجولة الثانية (Round 2)', round2, tables, 'L1', 'R1')}

      <!-- Stage 6: Inverse Initial Permutation -->
      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">6</span>
            <h3>التبديل العكسي النهائي (<span dir="ltr">Inverse Initial Permutation — IP⁻¹</span>)</h3>
          </div>
          <span class="badge badge-success" dir="ltr">IP⁻¹ = ${formatTableInline(tables.IP_INV)}</span>
        </div>

        <div class="sdes-steps-list">
          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>تطبيق <span dir="ltr">IP⁻¹</span> لإنتاج ${isEncrypt ? 'النص المشفر النهائي (Ciphertext)' : 'النص الأصلي النهائي (Plaintext)'}</strong>
              <small dir="ltr">Pre-output (8-bit) → Final Output (8-bit)</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill">${escapeHtml(ipInv.input)}</span>
              <span class="bit-op">→ IP⁻¹ →</span>
              <span class="bit-pill final-pill">${escapeHtml(ipInv.output)}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
   * Phase 2 Classical Visualizers (Monoalphabetic, Playfair, Hill, OTP, Rail)
   * ========================================================================= */

  function renderMonoalphabeticSteps(result) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';

    const mapCols = steps.mapping
      .map(
        (m) => `
        <div class="alpha-col">
          <span class="alpha-from">${m.plain}</span>
          <span class="alpha-arrow">${isEncrypt ? '↓' : '↑'}</span>
          <span class="alpha-to">${m.cipher}</span>
        </div>
      `
      )
      .join('');

    const rowsHtml = steps.rows
      .map((r) => {
        if (r.isSpace) {
          return `
            <tr class="row-space">
              <td>${r.index}</td>
              <td>مسافة</td>
              <td>${escapeHtml(r.rule)}</td>
              <td>مسافة</td>
            </tr>
          `;
        }
        return `
          <tr>
            <td>${r.index}</td>
            <td><span class="cell-char">${escapeHtml(r.inputChar)}</span></td>
            <td>${escapeHtml(r.rule)}</td>
            <td><span class="cell-char char-out">${escapeHtml(r.outputChar)}</span></td>
          </tr>
        `;
      })
      .join('');

    return `
      <div class="formula-banner">
        <p>
          ${
            isEncrypt
              ? 'يتم استبدال كل حرف من الأبجدية الأصلية (الصف العلوي) بالحرف المقابل له في مفتاح التبديل (الصف السفلي).'
              : 'لفك التشفير، نبحث عن كل حرف مشفر في مفتاح التبديل (الصف السفلي) ثم نعيده إلى حرفه الأصلي (الصف العلوي).'
          }
        </p>
        <div class="formula-pill" dir="ltr">KeySpace = 26!</div>
      </div>

      <div class="strip-box">
        <div class="strip-title">جدول التبديل الكامل بين الأبجدية الأصلية (A–Z) وأبجدية المفتاح المشفرة:</div>
        <div class="alpha-strip">${mapCols}</div>
      </div>

      <div class="table-wrap">
        <table class="step-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${isEncrypt ? 'الحرف الأصلي' : 'الحرف المشفر'}</th>
              <th>خطوة التبديل من الجدول</th>
              <th>${isEncrypt ? 'الحرف المشفر' : 'الحرف الأصلي'}</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderPlayfairSteps(result) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';

    const matrixRowsHtml = steps.matrix
      .map((row, rIdx) => {
        const tds = row
          .map((cell) => {
            const label = cell.char === 'I' ? 'I/J' : cell.char;
            return `<td class="${cell.fromKey ? 'pf-key-cell' : ''}">${label}</td>`;
          })
          .join('');
        return `<tr><th>${rIdx + 1}</th>${tds}</tr>`;
      })
      .join('');

    const digraphPills = steps.prep.digraphs
      .map((d) => {
        const isModified = d.insertedFiller || d.paddedEnd;
        const tip = d.insertedFiller
          ? 'تم إدراج حرف فاصل لمنع تكرار نفس الحرف داخل الزوج'
          : d.paddedEnd
          ? 'تم إكمال الزوج الأخير بحرف حشو لأن طول النص فردي'
          : 'زوج عادي';
        return `<span class="digraph-pill ${isModified ? 'has-filler' : ''}" title="${tip}">${escapeHtml(d.a + d.b)}</span>`;
      })
      .join('');

    const rowsHtml = steps.rows
      .map((r) => {
        const ruleClass =
          r.ruleType === 'row' ? 'rule-row' : r.ruleType === 'col' ? 'rule-col' : 'rule-rect';
        return `
          <tr>
            <td>${r.index}</td>
            <td><span class="cell-char">${escapeHtml(r.inPair)}</span></td>
            <td dir="ltr"><code>(${r.posA.row + 1},${r.posA.col + 1}) &amp; (${r.posB.row + 1},${r.posB.col + 1})</code></td>
            <td><span class="rule-badge ${ruleClass}">${escapeHtml(r.ruleLabel)}</span></td>
            <td>${escapeHtml(r.detail)}</td>
            <td><span class="cell-char char-out">${escapeHtml(r.outPair)}</span></td>
          </tr>
        `;
      })
      .join('');

    return `
      <div class="formula-banner">
        <p>
          ${
            isEncrypt
              ? 'قواعد Playfair عند التشفير: نفس الصف ← إزاحة لليمين • نفس العمود ← إزاحة للأسفل • المستطيل ← تبديل الأعمدة.'
              : 'قواعد Playfair عند فك التشفير: نفس الصف ← إزاحة لليسار • نفس العمود ← إزاحة للأعلى • المستطيل ← تبديل الأعمدة.'
          }
        </p>
        <div class="formula-pill" dir="ltr">5×5 Matrix (I/J) • Key = ${escapeHtml(steps.keyword)}</div>
      </div>

      <div class="playfair-top-grid">
        <div class="pf-matrix-card">
          <div class="pf-matrix-title">
            <span>مصفوفة Playfair (5×5)</span>
            <span class="badge badge-info" dir="ltr">I = J</span>
          </div>
          <table class="pf-table">
            <thead>
              <tr>
                <th></th>
                <th>1</th><th>2</th><th>3</th><th>4</th><th>5</th>
              </tr>
            </thead>
            <tbody>${matrixRowsHtml}</tbody>
          </table>
          <div class="pf-legend">
            <span><span class="pf-legend-dot key"></span>أحرف المفتاح</span>
            <span><span class="pf-legend-dot rest"></span>باقي الأبجدية</span>
          </div>
        </div>

        <div class="pf-matrix-card">
          <div class="pf-matrix-title">
            <span>تجهيز النص وتقسيمه إلى أزواج (Digraphs)</span>
            <span class="badge badge-neutral">${steps.prep.digraphs.length} أزواج</span>
          </div>
          <div class="hill-det-steps">
            <div>النص بعد إزالة المسافات: <code dir="ltr">${escapeHtml(steps.prep.rawLetters)}</code></div>
            ${
              steps.prep.hadJ
                ? `<div>تم تحويل الحرف <code dir="ltr">J → I</code>: <code dir="ltr">${escapeHtml(steps.prep.normalized)}</code></div>`
                : ''
            }
            <div>الأزواج الناتجة (الأزواج المميزة باللون الكهرماني تحتوي على حرف الحشو <code dir="ltr">X</code>):</div>
          </div>
          <div class="digraph-pills">${digraphPills}</div>
        </div>
      </div>

      <div class="table-wrap">
        <table class="step-table">
          <thead>
            <tr>
              <th>#</th>
              <th>الزوج المدخل</th>
              <th>الإحداثيات (صف، عمود)</th>
              <th>القاعدة المطبقة</th>
              <th>شرح التحويل</th>
              <th>الزوج الناتج</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderMathMatrix2x2(m, extraClass) {
    return `
      <div class="math-matrix ${extraClass || ''}">
        <span>${m[0][0]}</span><span>${m[0][1]}</span>
        <span>${m[1][0]}</span><span>${m[1][1]}</span>
      </div>
    `;
  }

  function renderHillSteps(result) {
    const { steps } = result;
    const { matrixInfo: mi, activeMatrix, blocks, padded } = steps;
    const isEncrypt = steps.mode === 'encrypt';

    const blocksHtml = blocks
      .map((b) => {
        const inLabel = isEncrypt ? 'P' : 'C';
        const outLabel = isEncrypt ? 'C' : 'P';
        return `
          <div class="hill-block-card">
            <div class="hill-block-head">
              <strong>الكتلة #${b.index}</strong>
              <div class="bits-group">
                <span class="bit-pill">${escapeHtml(b.inChars.join(''))} [${b.inVals.join(', ')}]</span>
                <span class="bit-op">→</span>
                <span class="bit-pill final-pill">${escapeHtml(b.outChars.join(''))} [${b.outVals.join(', ')}]</span>
              </div>
            </div>
            <div class="hill-eq-list">
              <div>${outLabel}₁ = ${escapeHtml(b.eq1)} → <strong>${escapeHtml(b.outChars[0])}</strong></div>
              <div>${outLabel}₂ = ${escapeHtml(b.eq2)} → <strong>${escapeHtml(b.outChars[1])}</strong></div>
            </div>
            <div class="field-hint">
              ${inLabel} = (${b.inChars[0]}=${b.inVals[0]}, ${b.inChars[1]}=${b.inVals[1]}) &nbsp;←&nbsp;
              ${outLabel} = (${b.outChars[0]}=${b.outVals[0]}, ${b.outChars[1]}=${b.outVals[1]})
            </div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="formula-banner">
        <p>
          ${
            isEncrypt
              ? 'نضرب مصفوفة المفتاح K (بعد اختزالها mod 26) في كل متجه ثنائي P ثم نأخذ باقي القسمة على 26.'
              : 'لفك التشفير، نجد أولاً المصفوفة العكسية K⁻¹ في mod 26 عبر المعكوس الضربي للمحدد det⁻¹ ثم نضرب K⁻¹ في كل متجه مشفر C.'
          }
          ${padded ? ' (تمت إضافة الحرف X في النهاية لإكمال الزوج الأخير).' : ''}
        </p>
        <div class="formula-pill" dir="ltr">${isEncrypt ? 'C = (K · P) mod 26' : 'P = (K⁻¹ · C) mod 26'}</div>
      </div>

      <div class="hill-math-grid">
        <div class="hill-matrix-card">
          <h4>1. مصفوفة المفتاح <span dir="ltr">K (mod 26)</span></h4>
          ${renderMathMatrix2x2(mi.matrixMod)}
          <div class="hill-det-steps">
            <div>المحدد: <code dir="ltr">det(K) = (${mi.matrix[0][0]}×${mi.matrix[1][1]}) - (${mi.matrix[0][1]}×${mi.matrix[1][0]}) = ${mi.rawDet}</code></div>
            <div>في <code dir="ltr">mod 26</code>: <code dir="ltr">det ≡ ${mi.detMod} (mod 26)</code></div>
            <div>التحقق: <code dir="ltr">gcd(${mi.detMod}, 26) = 1 ✓</code></div>
          </div>
        </div>

        <div class="hill-matrix-card">
          <h4>2. إيجاد <span dir="ltr">det⁻¹</span> والمصفوفة المرافقة <span dir="ltr">adj(K)</span></h4>
          ${renderMathMatrix2x2(mi.adjMod)}
          <div class="hill-det-steps">
            <div>المعكوس الضربي للمحدد: <code dir="ltr">${mi.detMod} × ${mi.detInv} ≡ 1 (mod 26) ⇒ det⁻¹ = ${mi.detInv}</code></div>
            <div><code dir="ltr">adj(K) = [${mi.adjRaw[0][0]}, ${mi.adjRaw[0][1]}; ${mi.adjRaw[1][0]}, ${mi.adjRaw[1][1]}] ≡ [${mi.adjMod[0][0]}, ${mi.adjMod[0][1]}; ${mi.adjMod[1][0]}, ${mi.adjMod[1][1]}] (mod 26)</code></div>
          </div>
        </div>

        <div class="hill-matrix-card">
          <h4>3. المصفوفة العكسية <span dir="ltr">K⁻¹ = det⁻¹ · adj(K) mod 26</span></h4>
          ${renderMathMatrix2x2(mi.invMatrix, 'inv-matrix')}
          <div class="hill-det-steps">
            <div>تُستخدم <code dir="ltr">${isEncrypt ? 'K' : 'K⁻¹'}</code> حالياً في حساب المتجهات أدناه.</div>
            <div><code dir="ltr">K · K⁻¹ ≡ I₂ (mod 26)</code></div>
          </div>
        </div>
      </div>

      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">×</span>
            <h3>خطوات ضرب المصفوفة <span dir="ltr">${isEncrypt ? 'K' : 'K⁻¹'} = [${activeMatrix[0][0]}, ${activeMatrix[0][1]}; ${activeMatrix[1][0]}, ${activeMatrix[1][1]}]</span> في متجهات النص</h3>
          </div>
          <span class="badge badge-info">${blocks.length} كتل ثنائية</span>
        </div>
        <div class="hill-blocks-grid">${blocksHtml}</div>
      </div>
    `;
  }

  function renderOTPSteps(result) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';

    const alignCols = steps.alignment
      .map(
        (col) => `
        <div class="vig-col ${col.isSpace ? 'is-space' : ''}">
          <span class="vig-p">${escapeHtml(col.textChar)}</span>
          <span class="vig-k">${escapeHtml(col.keyChar)}</span>
          <span class="vig-c">${escapeHtml(col.outChar)}</span>
        </div>
      `
      )
      .join('');

    const rowsHtml = steps.rows
      .map((r) => {
        if (r.isSpace) {
          return `
            <tr class="row-space">
              <td>${r.index}</td>
              <td>مسافة</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>${escapeHtml(r.formula)}</td>
              <td>—</td>
              <td>مسافة</td>
            </tr>
          `;
        }
        return `
          <tr>
            <td>${r.index}</td>
            <td><span class="cell-char">${escapeHtml(r.inputChar)}</span></td>
            <td dir="ltr"><code>${r.inputVal}</code></td>
            <td><span class="cell-char char-key">${escapeHtml(r.keyChar)}</span></td>
            <td dir="ltr"><code>${r.keyVal}</code></td>
            <td class="cell-formula" dir="ltr">${escapeHtml(r.formula)}</td>
            <td dir="ltr"><code>${r.resultVal}</code></td>
            <td><span class="cell-char char-out">${escapeHtml(r.outputChar)}</span></td>
          </tr>
        `;
      })
      .join('');

    return `
      <div class="formula-banner">
        <p>${escapeHtml(steps.formulaDesc)}</p>
        <div class="formula-pill" dir="ltr">${escapeHtml(steps.formulaLatex)} &nbsp;|&nbsp; |Key| = ${steps.key.length}</div>
      </div>

      <div class="strip-box">
        <div class="strip-title">المطابقة الحرفية (الأعلى: الإدخال • الوسط: المفتاح العشوائي لمرة واحدة • الأسفل: الناتج):</div>
        <div class="vig-strip">${alignCols}</div>
      </div>

      <div class="table-wrap">
        <table class="step-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${isEncrypt ? 'حرف النص (Pi)' : 'المشفر (Ci)'}</th>
              <th>القيمة</th>
              <th>حرف المفتاح (Ki)</th>
              <th>قيمة Ki</th>
              <th>المعادلة الحسابية (mod 26)</th>
              <th>الناتج الرقمي</th>
              <th>${isEncrypt ? 'المشفر (Ci)' : 'الأصلي (Pi)'}</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderRailFenceSteps(result) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';
    const len = steps.input.length;

    const colHeaders = Array.from({ length: len }, (_, i) => `<th>${i + 1}</th>`).join('');

    const gridRowsHtml = steps.grid
      .map((rowArr, rIdx) => {
        const colorClass = `rail-c${rIdx % 6}`;
        const cells = rowArr
          .map((ch) => {
            if (ch === null) {
              return '<td class="rail-cell is-empty">·</td>';
            }
            const display = ch === ' ' ? '␣' : escapeHtml(ch);
            return `<td class="rail-cell is-filled ${colorClass}">${display}</td>`;
          })
          .join('');
        return `
          <tr>
            <th class="rail-row-label">الصف ${rIdx + 1}</th>
            ${cells}
          </tr>
        `;
      })
      .join('');

    const slicesHtml = steps.railSlices
      .map((s, idx) => {
        const colorClass = `rail-c${idx % 6}`;
        const displayText = s.text.replace(/ /g, '␣');
        return `
          <div class="rail-slice-item">
            <div class="sdes-row-label">
              <strong>الصف ${s.rail} (${s.count} ${s.count === 1 ? 'حرف' : 'حروف'})</strong>
              <small>${isEncrypt ? 'يُقرأ أفقياً من اليسار لليمين' : 'تم توزيع هذا الجزء على خانات المسار المتعرج في الصف'}</small>
            </div>
            <span class="bit-pill ${colorClass}" dir="ltr">${escapeHtml(displayText)}</span>
          </div>
        `;
      })
      .join('');

    return `
      <div class="formula-banner">
        <p>
          ${
            isEncrypt
              ? `تُكتب حروف النص قطرياً على شكل مسار متعرج (Zig-Zag) عبر ${steps.rails} صفوف، ثم نجمع الحروف أفقياً من الصف 1 حتى الصف ${steps.rails}.`
              : `نحسب عدد الخانات في كل صف وفق المسار المتعرج، ثم نوزع النص المشفر أفقياً على الصفوف، وأخيراً نقرأ الحروف قطرياً على طول المسار المتعرج لاستعادة النص الأصلي.`
          }
        </p>
        <div class="formula-pill" dir="ltr">Rails = ${steps.rails} &nbsp;|&nbsp; Length = ${len}</div>
      </div>

      <div class="rail-grid-wrap">
        <div class="strip-title">الشكل البصري للمسار المتعرج (Zig-Zag Grid):</div>
        <table class="rail-table">
          <thead>
            <tr>
              <th></th>
              ${colHeaders}
            </tr>
          </thead>
          <tbody>${gridRowsHtml}</tbody>
        </table>
      </div>

      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">≡</span>
            <h3>${isEncrypt ? 'قراءة الصفوف أفقياً وتجميع النص المشفر' : 'توزيع مقاطع النص المشفر على الصفوف قبل القراءة المتعرجة'}</h3>
          </div>
          <span class="badge badge-info">${steps.rails} صفوف</span>
        </div>
        <div class="rail-slices-list">${slicesHtml}</div>
      </div>
    `;
  }

  /* =========================================================================
   * Phase 3 Visualizers: RSA (BigInt) & SHA-256 (Salting + Avalanche Effect)
   * ========================================================================= */

  function renderRSASteps(result) {
    const { steps } = result;
    const { keyInfo: k, blocks, mode, decodedTextPreview } = steps;
    const isEncrypt = mode === 'encrypt';

    const rowsHtml = blocks
      .map(
        (b) => `
        <tr>
          <td>${b.index}</td>
          <td dir="ltr"><code>${escapeHtml(b.label)}</code></td>
          <td class="cell-formula" dir="ltr">${escapeHtml(b.equation)}</td>
          <td><span class="cell-char char-out">${escapeHtml(b.outputNum)}</span></td>
          <td dir="ltr">${b.charPreview ? `<code>'${escapeHtml(b.charPreview)}'</code>` : '—'}</td>
        </tr>
      `
      )
      .join('');

    return `
      <div class="formula-banner">
        <p>
          ${
            isEncrypt
              ? 'في التشفير غير المتماثل RSA نستخدم المفتاح العام (e, n) لحساب C = Mᵉ mod n بدقة BigInt.'
              : 'لفك التشفير في RSA نستخدم المفتاح الخاص السري (d, n) لحساب M = Cᵈ mod n لاسترجاع الرسالة الأصلية.'
          }
        </p>
        <div class="formula-pill" dir="ltr">${isEncrypt ? 'C = Mᵉ mod n' : 'M = Cᵈ mod n'}</div>
      </div>

      <!-- Stage 1: RSA Key Generation -->
      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">1</span>
            <h3>توليد المفاتيح (<span dir="ltr">RSA Key Generation</span>)</h3>
          </div>
          <span class="badge badge-info" dir="ltr">BigInt Exact Math</span>
        </div>

        <div class="sdes-steps-list">
          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>العددان الأوليان المختاران (<span dir="ltr">p, q</span>)</strong>
              <small dir="ltr">Prime Numbers: p ≠ q</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill left-half">p = ${k.p}</span>
              <span class="bit-pill right-half">q = ${k.q}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>حساب المعامل العام <span dir="ltr">n = p × q</span></strong>
              <small dir="ltr">n = ${k.p} × ${k.q}</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill">n = ${k.n}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>حساب دالة أويلر <span dir="ltr">φ(n) = (p - 1)(q - 1)</span></strong>
              <small dir="ltr">φ(n) = (${k.p} - 1) × (${k.q} - 1) = ${k.p - 1n} × ${k.q - 1n}</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill">φ(n) = ${k.phi}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>اختيار المفتاح العام <span dir="ltr">e</span> بحيث <span dir="ltr">gcd(e, φ(n)) = 1</span></strong>
              <small dir="ltr">1 &lt; ${k.e} &lt; ${k.phi} &amp; gcd(${k.e}, ${k.phi}) = 1 ✓</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill right-half">e = ${k.e}</span>
            </div>
          </div>

          <div class="sdes-row">
            <div class="sdes-row-label">
              <strong>حساب المفتاح الخاص <span dir="ltr">d = e⁻¹ mod φ(n)</span></strong>
              <small dir="ltr">التحقق: (${k.e} × ${k.d}) mod ${k.phi} = ${(k.e * k.d) % k.phi} ✓</small>
            </div>
            <div class="bits-group">
              <span class="bit-pill subkey-pill">d = ${k.d}</span>
            </div>
          </div>

          <div class="rsa-keys-banner">
            <div class="rsa-key-box public-key">
              <div class="rsa-key-box-title">
                <span>المفتاح العام (Public Key — للتشفير)</span>
                <span class="badge badge-info" dir="ltr">(e, n)</span>
              </div>
              <div class="rsa-key-pair">(${k.e}, ${k.n})</div>
            </div>
            <div class="rsa-key-box private-key">
              <div class="rsa-key-box-title">
                <span>المفتاح الخاص (Private Key — لفك التشفير)</span>
                <span class="badge badge-warning" dir="ltr">(d, n)</span>
              </div>
              <div class="rsa-key-pair">(${k.d}, ${k.n})</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Stage 2: Encryption / Decryption Steps -->
      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">2</span>
            <h3>${isEncrypt ? 'خطوات التشفير (C = Mᵉ mod n)' : 'خطوات فك التشفير (M = Cᵈ mod n)'}</h3>
          </div>
          <span class="badge badge-success">${blocks.length} ${blocks.length === 1 ? 'كتلة' : 'كتل'}</span>
        </div>

        <div class="table-wrap">
          <table class="step-table">
            <thead>
              <tr>
                <th>#</th>
                <th>${isEncrypt ? 'المدخل (M)' : 'المشفر (C)'}</th>
                <th>المعادلة الحسابية (BigInt)</th>
                <th>${isEncrypt ? 'الناتج المشفر (C)' : 'الناتج الرقمي (M)'}</th>
                <th>الحرف المقابل (ASCII)</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>

        ${
          !isEncrypt && decodedTextPreview
            ? `<div class="field-hint" style="margin-top: 10px;">القيمة النصية المقابلة للأرقام المفكوكة: <code dir="ltr">${escapeHtml(decodedTextPreview)}</code></div>`
            : ''
        }
      </div>
    `;
  }

  function highlightHexDiff(hexPrimary, hexOther) {
    let html = '';
    for (let i = 0; i < hexPrimary.length; i++) {
      const ch = escapeHtml(hexPrimary[i]);
      if (hexOther && hexPrimary[i] !== hexOther[i]) {
        html += `<span class="hex-diff">${ch}</span>`;
      } else {
        html += `<span class="hex-same">${ch}</span>`;
      }
    }
    return html;
  }

  function renderSHA256Steps(result) {
    const { steps } = result;
    const { plainHash, salt, saltedHash, saltedInput, saltDiff, avalanche } = steps;

    return `
      <div class="formula-banner">
        <p>
          التجزئة عبر <strong>SHA-256</strong> تنتج دائماً بصمة ثابتة بطول <strong>256 بت (64 خانة ست عشرية)</strong> وهي <strong>عملية أحادية الاتجاه (One-Way)</strong> لا يمكن عكسها لاسترجاع النص الأصلي.
        </p>
        <div class="formula-pill" dir="ltr">SHA-256 → 256 bits (64 hex)</div>
      </div>

      <!-- Stage 1: Digest & Salting Comparison -->
      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">1</span>
            <h3>تحليل البصمة الرقمية وميزة إضافة الملح (<span dir="ltr">Salted Hash</span>)</h3>
          </div>
          <span class="badge ${saltedHash ? 'badge-success' : 'badge-neutral'}">
            ${saltedHash ? 'مفعّل مع Salt ✓' : 'بدون Salt حالياً'}
          </span>
        </div>

        <div class="hash-compare-grid">
          <div class="hash-card">
            <div class="hash-card-head">
              <strong>البصمة الأساسية (بدون Salt)</strong>
              <span class="badge badge-neutral" dir="ltr">${plainHash.inputBytes} bytes UTF-8</span>
            </div>
            <div class="field-hint">المدخل: <code dir="auto">${escapeHtml(steps.text)}</code></div>
            <div class="hash-hex-box">${
              saltedHash ? highlightHexDiff(plainHash.hex, saltedHash.hex) : escapeHtml(plainHash.hex)
            }</div>
          </div>

          <div class="hash-card ${saltedHash ? 'salted-card' : ''}">
            <div class="hash-card-head">
              <strong>البصمة المحمية بالملح (Salted SHA-256)</strong>
              ${
                saltDiff
                  ? `<span class="badge badge-success">تغيّر ${saltDiff.percent}% من البتات</span>`
                  : '<span class="badge badge-neutral">اختياري</span>'
              }
            </div>
            ${
              saltedHash
                ? `
                  <div class="field-hint">المدخل المملّح (<code dir="ltr">Salt:Text</code>): <code dir="auto">${escapeHtml(saltedInput)}</code></div>
                  <div class="hash-hex-box">${highlightHexDiff(saltedHash.hex, plainHash.hex)}</div>
                  <div class="field-hint">
                    تغيّر <strong>${saltDiff.diffBits} من أصل 256 بت</strong> (${saltDiff.diffHexChars}/64 خانة) بمجرد إضافة Salt <code dir="ltr">${escapeHtml(salt)}</code>، مما يُبطل هجمات <strong>Rainbow Tables</strong> تماماً!
                  </div>
                `
                : `
                  <div class="field-hint" style="margin-top: 8px; line-height: 1.8;">
                    أضف أي نص عشوائي في خانة <strong>Salt</strong> بالأعلى أو اضغط زر <strong>«توليد Salt عشوائي»</strong> لتشاهد فوراً كيف تتغير البصمة بالكامل لمنع هجمات جداول قوس قزح (Rainbow Tables) على كلمات المرور المتشابهة.
                  </div>
                `
            }
          </div>
        </div>
      </div>

      <!-- Stage 2: Interactive Avalanche Effect Demo -->
      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">2</span>
            <h3>تجربة تأثير الانهيار (<span dir="ltr">Avalanche Effect Demo</span>)</h3>
          </div>
          <span class="badge badge-info">تغيير حرف واحد ≈ تغيير 50% من البتات</span>
        </div>

        <div class="avalanche-presets">
          <span class="field-hint">أمثلة سريعة للمقارنة:</span>
          <button type="button" class="btn btn-ghost btn-sm avalanche-preset-btn" data-av-a="Hello" data-av-b="hello">Hello ↔ hello</button>
          <button type="button" class="btn btn-ghost btn-sm avalanche-preset-btn" data-av-a="CryptoLab" data-av-b="CryptoLab!">CryptoLab ↔ CryptoLab!</button>
          <button type="button" class="btn btn-ghost btn-sm avalanche-preset-btn" data-av-a="مرحبا" data-av-b="مرحباً">مرحبا ↔ مرحباً</button>
        </div>

        <div class="avalanche-controls">
          <div class="field-group">
            <label for="avalancheInputA">النص الأول (A)</label>
            <input type="text" id="avalancheInputA" class="input-control mono-input" dir="auto" value="${escapeHtml(avalanche.textA)}" />
          </div>
          <div class="field-group">
            <label for="avalancheInputB">النص الثاني (B — اختلاف بسيط)</label>
            <input type="text" id="avalancheInputB" class="input-control mono-input" dir="auto" value="${escapeHtml(avalanche.textB)}" />
          </div>
        </div>

        <div class="hash-compare-grid">
          <div class="hash-card">
            <div class="hash-card-head"><strong>SHA-256 (A)</strong></div>
            <div id="avalancheHashA" class="hash-hex-box">${highlightHexDiff(avalanche.hashA, avalanche.hashB)}</div>
          </div>
          <div class="hash-card">
            <div class="hash-card-head"><strong>SHA-256 (B)</strong></div>
            <div id="avalancheHashB" class="hash-hex-box">${highlightHexDiff(avalanche.hashB, avalanche.hashA)}</div>
          </div>
        </div>

        <div class="avalanche-metrics">
          <div class="metric-box">
            <div id="avalancheDiffBits" class="metric-value" dir="ltr">${avalanche.diff.diffBits} / 256</div>
            <div class="metric-label">البتات المختلفة</div>
          </div>
          <div class="metric-box">
            <div id="avalanchePercent" class="metric-value" dir="ltr">${avalanche.diff.percent}%</div>
            <div class="metric-label">نسبة التغيير (Avalanche)</div>
          </div>
          <div class="metric-box">
            <div id="avalancheDiffHex" class="metric-value" dir="ltr">${avalanche.diff.diffHexChars} / 64</div>
            <div class="metric-label">الخانات الست عشرية المختلفة</div>
          </div>
        </div>

        <div class="avalanche-bar-wrap">
          <div class="avalanche-bar">
            <div id="avalancheBarFill" class="avalanche-bar-fill" style="width: ${avalanche.diff.percent}%"></div>
          </div>
          <span class="field-hint">في دوال التجزئة الآمنة مثل SHA-256، أي تعديل بسيط ولو لبت واحد يؤدي إلى تغيير قرابة 50% من بتات البصمة بشكل عشوائي غير متوقع.</span>
        </div>
      </div>
    `;
  }

  function bindAvalancheListeners() {
    const inputA = $('avalancheInputA');
    const inputB = $('avalancheInputB');
    if (!inputA || !inputB) return;

    const shaAlgo = Ciphers.get('sha256');
    let avSeq = 0;

    async function refreshAvalanche() {
      const seq = ++avSeq;
      try {
        const [resA, resB] = await Promise.all([
          shaAlgo.computeHash(inputA.value),
          shaAlgo.computeHash(inputB.value),
        ]);
        if (seq !== avSeq) return;
        const diff = shaAlgo.compareHashes(resA.hex, resB.hex);
        $('avalancheHashA').innerHTML = highlightHexDiff(resA.hex, resB.hex);
        $('avalancheHashB').innerHTML = highlightHexDiff(resB.hex, resA.hex);
        $('avalancheDiffBits').textContent = `${diff.diffBits} / 256`;
        $('avalanchePercent').textContent = `${diff.percent}%`;
        $('avalancheDiffHex').textContent = `${diff.diffHexChars} / 64`;
        $('avalancheBarFill').style.width = `${diff.percent}%`;
      } catch (_) {
        // Ignore if context unavailable
      }
    }

    inputA.addEventListener('input', refreshAvalanche);
    inputB.addEventListener('input', refreshAvalanche);

    document.querySelectorAll('.avalanche-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        inputA.value = btn.getAttribute('data-av-a') || '';
        inputB.value = btn.getAttribute('data-av-b') || '';
        refreshAvalanche();
      });
    });
  }

  function renderAESSteps(result) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';

    const rkRows = steps.roundKeysHex
      .map(
        (rk) => `
        <tr>
          <td dir="ltr"><code>K${rk.round}</code></td>
          <td class="cell-formula" dir="ltr">${escapeHtml(rk.hex)}</td>
        </tr>
      `
      )
      .join('');

    const timelineRows = steps.timeline
      .map((item, idx) => {
        const flatHex = [0, 1, 2, 3]
          .map((c) => [0, 1, 2, 3].map((r) => item.afterState[r][c]).join(''))
          .join('');
        return `
          <tr>
            <td>${idx + 1}</td>
            <td dir="ltr"><code>R${item.round}</code></td>
            <td><strong>${escapeHtml(item.opLabel)}</strong></td>
            <td class="cell-formula" dir="ltr">${escapeHtml(flatHex)}</td>
          </tr>
        `;
      })
      .join('');

    return `
      <div class="formula-banner">
        <p>
          ${
            isEncrypt
              ? 'AES-128 ينفذ AddRoundKey الابتدائية (R0)، ثم 9 جولات كاملة (SubBytes → ShiftRows → MixColumns → AddRoundKey)، ثم الجولة العاشرة الأخيرة بدون MixColumns.'
              : 'فك تشفير AES-128 يعكس جميع الجولات باستخدام مفاتيح الجولات بالترتيب العكسي (K10 → K0) و InvShiftRows و InvSubBytes و InvMixColumns.'
          }
        </p>
        <div class="formula-pill" dir="ltr">AES-128 • 10 Rounds • 4×4 State</div>
      </div>

      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">1</span>
            <h3>جدول توسيع المفاتيح (<span dir="ltr">Key Expansion: K0 .. K10</span>)</h3>
          </div>
          <span class="badge badge-info">11 مفتاح جولة</span>
        </div>
        <div class="table-wrap">
          <table class="step-table">
            <thead>
              <tr>
                <th>المفتاح</th>
                <th>القيمة الست عشرية (128-bit Hex)</th>
              </tr>
            </thead>
            <tbody>${rkRows}</tbody>
          </table>
        </div>
      </div>

      <div class="sdes-stage">
        <div class="sdes-stage-header">
          <div class="sdes-stage-title">
            <span class="stage-num">2</span>
            <h3>تتبّع جميع عمليات الجولات الـ 10 (<span dir="ltr">State Matrix Trace</span>)</h3>
          </div>
          <span class="badge badge-success">${steps.timeline.length} خطوة</span>
        </div>
        <div class="table-wrap">
          <table class="step-table">
            <thead>
              <tr>
                <th>#</th>
                <th>الجولة</th>
                <th>العملية</th>
                <th>مصفوفة الحالة الناتجة (Hex)</th>
              </tr>
            </thead>
            <tbody>${timelineRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  const VISUALIZERS = {
    caesar: renderCaesarSteps,
    monoalphabetic: renderMonoalphabeticSteps,
    playfair: renderPlayfairSteps,
    vigenere: renderVigenereSteps,
    hill: renderHillSteps,
    otp: renderOTPSteps,
    railfence: renderRailFenceSteps,
    sdes: renderSDESSteps,
    aes_edu: renderAESSteps,
    rsa: renderRSASteps,
    sha256: renderSHA256Steps,
  };

  /* =========================================================================
   * Mode 2: Message Vault (AES-256-GCM)
   * ========================================================================= */

  function switchVaultTab(tab) {
    state.vaultTab = tab;
    const isEnc = tab === 'encrypt';

    $('vaultEncryptPanel').classList.toggle('hidden', !isEnc);
    $('vaultDecryptPanel').classList.toggle('hidden', isEnc);

    $('vaultTabEncrypt').classList.toggle('active', isEnc);
    $('vaultTabEncrypt').setAttribute('aria-selected', String(isEnc));

    $('vaultTabDecrypt').classList.toggle('active', !isEnc);
    $('vaultTabDecrypt').setAttribute('aria-selected', String(!isEnc));
  }

  function updatePlainStats() {
    const val = $('vaultPlainInput').value;
    const chars = Array.from(val).length; // counts emoji as 1 codepoint
    const bytes = new TextEncoder().encode(val).length;
    $('vaultPlainStats').textContent = tr(
      'vaultStatsUnit',
      { c: chars, b: bytes },
      `${chars} حرف • ${bytes} بايت`
    );
  }

  function updatePasswordStrength() {
    const pass = $('vaultEncPassInput').value;
    const wrap = $('vaultStrengthWrap');
    const fill = $('vaultStrengthFill');
    const label = $('vaultStrengthLabel');

    if (!pass) {
      wrap.classList.add('hidden');
      return;
    }

    const res = Vault.evaluatePasswordStrength(pass);
    wrap.classList.remove('hidden');
    fill.className = `strength-fill ${res.level}`;
    label.textContent = `قوة كلمة السر: ${res.label}`;
  }

  async function handleVaultEncrypt() {
    const plain = $('vaultPlainInput').value;
    const pass = $('vaultEncPassInput').value;
    const errEl = $('vaultEncError');
    const resBox = $('vaultEncResultBox');
    const btn = $('vaultEncryptBtn');
    const btnSpan = btn.querySelector('span');

    errEl.classList.add('hidden');
    errEl.textContent = '';

    btn.disabled = true;
    const origText = btnSpan.textContent;
    btnSpan.textContent = 'جارٍ التشفير...';

    try {
      const { base64, metadata } = await Vault.encryptMessage(plain, pass);
      state.lastVaultCipher = base64;
      $('vaultEncMeta').textContent = `${metadata.algorithm} • ${metadata.totalBytes} bytes (Base64)`;
      resBox.classList.remove('hidden');

      const lockEl = $('vaultAnimLock');
      if (lockEl) {
        lockEl.classList.remove('is-unlocked');
        lockEl.classList.add('is-locked');
        setTimeout(() => lockEl.classList.remove('is-locked'), 900);
      }

      if (Stage && Stage.animateVaultScramble) {
        Stage.animateVaultScramble($('vaultEncOutput'), base64, false);
      } else {
        $('vaultEncOutput').textContent = base64;
      }
      showToast('تم تشفير الرسالة بنجاح عبر AES-256-GCM ✓');
    } catch (err) {
      resBox.classList.add('hidden');
      errEl.textContent = `⚠ ${err.message || 'حدث خطأ أثناء التشفير.'}`;
      errEl.classList.remove('hidden');
      if (Sound) Sound.error();
    } finally {
      btn.disabled = false;
      btnSpan.textContent = origText;
    }
  }

  async function handleVaultDecrypt() {
    const cipher = $('vaultCipherInput').value;
    const pass = $('vaultDecPassInput').value;
    const errEl = $('vaultDecError');
    const resBox = $('vaultDecResultBox');
    const btn = $('vaultDecryptBtn');
    const btnSpan = btn.querySelector('span');

    errEl.classList.add('hidden');
    errEl.textContent = '';

    btn.disabled = true;
    const origText = btnSpan.textContent;
    btnSpan.textContent = 'جارٍ التحقق وفك التشفير...';

    try {
      const { plaintext } = await Vault.decryptMessage(cipher, pass);
      resBox.classList.remove('hidden');

      const lockEl = $('vaultAnimLock');
      if (lockEl) {
        lockEl.classList.remove('is-locked');
        lockEl.classList.add('is-unlocked');
      }

      if (Stage && Stage.animateVaultScramble) {
        Stage.animateVaultScramble($('vaultDecOutput'), plaintext, true);
      } else {
        $('vaultDecOutput').textContent = plaintext;
      }
      showToast('تم فك التشفير والتحقق من سلامة الرسالة ✓');
    } catch (err) {
      resBox.classList.add('hidden');
      errEl.textContent = `⚠ ${err.message || 'فشل فك التشفير. تأكد من كلمة السر والنص المشفر.'}`;
      errEl.classList.remove('hidden');
      if (Sound) Sound.error();
    } finally {
      btn.disabled = false;
      btnSpan.textContent = origText;
    }
  }

  /* =========================================================================
   * Event Binding & Initialization
   * ========================================================================= */

  function bindEvents() {
    // Brand Logo -> Home Landing Page
    $('brandHomeBtn').addEventListener('click', () => {
      switchMode('home');
      if (Sound) Sound.tick();
    });

    // Landing Page Minimalist Portal Cards (Cinematic Shockwave Transition)
    document.querySelectorAll('[data-go-mode]').forEach((card) => {
      card.addEventListener('click', (e) => {
        const target = card.getAttribute('data-go-mode');
        if (!target) return;
        if (HomeFX && typeof HomeFX.triggerPortalTransition === 'function') {
          HomeFX.triggerPortalTransition(e, card, () => switchMode(target));
        } else {
          switchMode(target);
          if (Sound) Sound.tick();
        }
      });
    });

    // Topbar Mode Tabs
    $('tabAcademic').addEventListener('click', () => {
      switchMode('academic');
      if (Sound) Sound.tick();
    });
    $('tabVault').addEventListener('click', () => {
      switchMode('vault');
      if (Sound) Sound.tick();
    });
    $('tabGame').addEventListener('click', () => {
      switchMode('game');
      if (Sound) Sound.tick();
    });

    // Mobile Hamburger Dropdown Menu (< 768px)
    $('mobileMenuBtn').addEventListener('click', () => {
      const willOpen = $('mobileNavDropdown').classList.contains('hidden');
      setMobileMenuOpen(willOpen);
      if (Sound) Sound.tick();
    });
    $('mobileNavBackdrop').addEventListener('click', () => setMobileMenuOpen(false));
    document.querySelectorAll('[data-mobile-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-mobile-mode');
        if (target) {
          switchMode(target);
          if (Sound) Sound.tick();
        }
      });
    });

    // Mobile Academic Lab Algorithm Picker Button
    const mobAlgoBtn = $('mobileAlgoPickerBtn');
    if (mobAlgoBtn) {
      mobAlgoBtn.addEventListener('click', () => {
        setSidebarOpen(true);
        if (Sound) Sound.tick();
      });
    }

    // Close mobile dropdown cleanly if viewport expands to desktop
    global.addEventListener(
      'resize',
      () => {
        if (global.innerWidth >= 768) setMobileMenuOpen(false);
      },
      { passive: true }
    );

    // Presenter Mode Toggle (+ Escape key to exit Presenter or Mobile Menu)
    $('presenterToggleBtn').addEventListener('click', () => {
      setPresenterMode(!state.presenterMode);
      if (Sound) Sound.tick();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (state.presenterMode) setPresenterMode(false);
        setMobileMenuOpen(false);
      }
    });

    // Sound FX Toggle
    $('soundToggleBtn').addEventListener('click', () => {
      if (Sound) {
        Sound.toggle();
        syncSoundUI();
      }
    });

    // Academic Details Expand / Collapse Toggle
    $('toggleDetailsBtn').addEventListener('click', () => {
      const card = $('infoCardCollapsible');
      const willShow = card.classList.contains('hidden');
      card.classList.toggle('hidden', !willShow);
      $('toggleDetailsBtn').setAttribute('aria-expanded', String(willShow));
      $('toggleDetailsLabel').textContent = willShow
        ? tr('hideDetails', null, 'إخفاء التفاصيل الأكاديمية')
        : tr('showDetails', null, 'التفاصيل الأكاديمية والأمان');
      if (Sound) Sound.tick();
    });

    // Language Switcher (Desktop Select & Mobile Pills)
    const langSelect = $('langSelect');
    if (langSelect && I18n) {
      langSelect.addEventListener('change', (e) => {
        I18n.setLang(e.target.value);
        if (Sound) Sound.tick();
      });
    }
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang-btn');
        if (lang && I18n) {
          I18n.setLang(lang);
          setMobileMenuOpen(false);
          if (Sound) Sound.tick();
        }
      });
    });

    if (I18n) {
      I18n.onChange(() => {
        applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');
        syncSoundUI();
        setPresenterMode(state.presenterMode);
        renderSidebar();
        const curAlgo = Ciphers.get(state.activeAlgoId);
        if (curAlgo) applyAlgoLocalizedTexts(curAlgo);
        if (Stage && typeof Stage.refresh === 'function') Stage.refresh();
        if (Game && typeof Game.refreshLanguage === 'function') Game.refreshLanguage();
        updatePlainStats();
      });
    }

    // Live Stage View Switcher (Visual Stage vs Detailed Steps)
    $('stageTabVisual').addEventListener('click', () => switchStageTab('visual'));
    $('stageTabSteps').addEventListener('click', () => switchStageTab('steps'));

    // Stage Playback Controls
    $('stagePlayPauseBtn').addEventListener('click', () => Stage && Stage.togglePlay());
    $('stagePrevBtn').addEventListener('click', () => Stage && Stage.prevStep());
    $('stageNextBtn').addEventListener('click', () => Stage && Stage.nextStep());
    $('stageResetBtn').addEventListener('click', () => Stage && Stage.reset());
    $('stageSpeedSelect').addEventListener('change', (e) => {
      if (Stage) Stage.setSpeed(e.target.value);
    });

    // Caesar Interactive Shift Slider
    $('caesarShiftSlider').addEventListener('input', (e) => {
      const shift = e.target.value;
      $('labKeyInput').value = shift;
      $('caesarSliderValue').textContent = `K = ${shift}`;
      state.touched.key = true;
      $('exampleNotePill').classList.add('hidden');
      if (Sound) Sound.tick();
      if (Stage) Stage.updateCaesarPreview(shift);
      const v = runValidation(false);
      if (v.valid) {
        executeLabOperation('encrypt', { silent: true });
      }
    });

    // Mobile Sidebar Drawer
    $('sidebarToggleBtn').addEventListener('click', () => {
      const open = !$('labSidebar').classList.contains('open');
      setSidebarOpen(open);
    });
    $('sidebarCloseBtn').addEventListener('click', () => setSidebarOpen(false));
    $('sidebarBackdrop').addEventListener('click', () => setSidebarOpen(false));

    // Academic Lab Inputs — Instant Validation (+ Live Visual Stage Preview)
    function triggerLiveUpdateIfNeeded() {
      const algo = Ciphers.get(state.activeAlgoId);
      if (!algo) return;
      if (algo.liveUpdate) {
        if ($('labTextInput').value.length > 0) {
          executeLabOperation('encrypt', { silent: true });
        } else {
          clearResultAndVisualizer();
          if (Stage) Stage.setAlgorithm(algo.id);
        }
        return;
      }
      // For Caesar, sync slider & update wheel live as user types
      if (algo.id === 'caesar') {
        const keyStr = $('labKeyInput').value.trim();
        if (/^\d+$/.test(keyStr)) {
          const n = parseInt(keyStr, 10);
          if (n >= 0 && n <= 25) {
            $('caesarShiftSlider').value = String(n);
            $('caesarSliderValue').textContent = `K = ${n}`;
            if (Stage) Stage.updateCaesarPreview(n);
          }
        }
      }
      // Live update stage silently when inputs are completely valid
      const check = algo.validate($('labTextInput').value, getActiveKeyValue());
      if (check.valid && $('labTextInput').value.trim().length > 0) {
        executeLabOperation('encrypt', { silent: true });
      }
    }

    $('labTextInput').addEventListener('input', () => {
      state.touched.text = true;
      $('exampleNotePill').classList.add('hidden');
      runValidation(false);
      triggerLiveUpdateIfNeeded();
    });

    $('labKeyInput').addEventListener('input', () => {
      state.touched.key = true;
      $('exampleNotePill').classList.add('hidden');
      runValidation(false);
      triggerLiveUpdateIfNeeded();
    });

    // Hill 2x2 Matrix Key Cells — Instant Invertibility Validation
    getHillMatrixCells().forEach((cell) => {
      cell.addEventListener('input', () => {
        state.touched.key = true;
        $('exampleNotePill').classList.add('hidden');
        runValidation(false);
        triggerLiveUpdateIfNeeded();
      });
      cell.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          executeLabOperation('encrypt');
        }
      });
    });

    // RSA Prime Key Cells (p, q, optional e) — Instant Primality Validation
    getRsaKeyCells().forEach((cell) => {
      cell.addEventListener('input', () => {
        state.touched.key = true;
        $('exampleNotePill').classList.add('hidden');
        runValidation(false);
        triggerLiveUpdateIfNeeded();
      });
      cell.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          executeLabOperation('encrypt');
        }
      });
    });

    // Random Key / Prime / Salt Generator Button
    $('labKeyGenBtn').addEventListener('click', () => {
      const algo = Ciphers.get(state.activeAlgoId);
      if (!algo || !algo.fields || !algo.fields.keyGenerator) return;

      const textVal = $('labTextInput').value;
      const generated = algo.fields.keyGenerator.generate(textVal);
      if (generated.error) {
        showToast(generated.error);
        $('labTextInput').focus();
        return;
      }

      setActiveKeyValue(generated.key);
      state.touched.key = true;
      $('exampleNotePill').classList.add('hidden');
      runValidation(false);
      triggerLiveUpdateIfNeeded();
      showToast('تم التوليد العشوائي بنجاح ✓');
    });

    // Submit on Enter key in Academic Lab
    [$('labTextInput'), $('labKeyInput')].forEach((input) => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          executeLabOperation('encrypt');
        }
      });
    });

    // Academic Lab Buttons
    $('loadExampleBtn').addEventListener('click', loadReadyExample);
    $('labEncryptBtn').addEventListener('click', () => executeLabOperation('encrypt'));
    $('labDecryptBtn').addEventListener('click', () => executeLabOperation('decrypt'));
    $('labCopyBtn').addEventListener('click', () => copyText(state.lastOutput, $('labCopyBtn')));

    $('labUseOutputBtn').addEventListener('click', () => {
      if (!state.lastOutput) return;
      $('labTextInput').value = state.lastOutput;
      state.touched.text = true;
      $('exampleNotePill').classList.add('hidden');
      runValidation(false);
      $('labTextInput').focus();
      showToast('تم نقل النتيجة إلى خانة النص — اضغط فك التشفير للتحقق!');
    });

    $('labClearBtn').addEventListener('click', () => {
      $('labTextInput').value = '';
      setActiveKeyValue('');
      state.touched = { text: false, key: false };
      $('exampleNotePill').classList.add('hidden');
      clearValidationUI();
      updateFieldCounters();
      clearResultAndVisualizer();
      if (Stage) Stage.setAlgorithm(state.activeAlgoId);
    });

    // Vault Tabs
    $('vaultTabEncrypt').addEventListener('click', () => switchVaultTab('encrypt'));
    $('vaultTabDecrypt').addEventListener('click', () => switchVaultTab('decrypt'));

    // Vault Password Show/Hide Toggles
    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-toggle-password');
        const input = $(targetId);
        if (!input) return;
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        btn.textContent = isPassword ? tr('vaultHide', null, 'إخفاء') : tr('vaultShow', null, 'إظهار');
      });
    });

    // Vault Live Stats & Strength
    $('vaultPlainInput').addEventListener('input', updatePlainStats);
    $('vaultEncPassInput').addEventListener('input', updatePasswordStrength);

    // Vault Encrypt / Decrypt Actions
    $('vaultEncryptBtn').addEventListener('click', handleVaultEncrypt);
    $('vaultDecryptBtn').addEventListener('click', handleVaultDecrypt);

    $('vaultEncClearBtn').addEventListener('click', () => {
      state.lastVaultCipher = '';
      $('vaultPlainInput').value = '';
      $('vaultEncPassInput').value = '';
      $('vaultEncError').classList.add('hidden');
      $('vaultEncResultBox').classList.add('hidden');
      $('vaultEncOutput').textContent = '';
      updatePlainStats();
      updatePasswordStrength();
    });

    $('vaultDecClearBtn').addEventListener('click', () => {
      $('vaultCipherInput').value = '';
      $('vaultDecPassInput').value = '';
      $('vaultDecError').classList.add('hidden');
      $('vaultDecResultBox').classList.add('hidden');
      $('vaultDecOutput').textContent = '';
    });

    $('vaultCopyCipherBtn').addEventListener('click', () => {
      copyText(state.lastVaultCipher || $('vaultEncOutput').textContent, $('vaultCopyCipherBtn'));
    });

    $('vaultCopyLinkBtn').addEventListener('click', () => {
      const cipher = state.lastVaultCipher || $('vaultEncOutput').textContent;
      if (!cipher) return;
      const baseUrl = global.location.href.split('#')[0];
      const secretUrl = `${baseUrl}#vault=${encodeURIComponent(cipher)}`;
      copyText(secretUrl, $('vaultCopyLinkBtn'));
      showToast('تم نسخ الرابط السري 🔗 — أرسله للمستلم وأخبره بكلمة السر بشكل منفصل!');
    });

    $('vaultCopyPlainBtn').addEventListener('click', () => {
      copyText($('vaultDecOutput').textContent, $('vaultCopyPlainBtn'));
    });

    $('vaultSendToDecryptBtn').addEventListener('click', () => {
      const cipher = state.lastVaultCipher || $('vaultEncOutput').textContent;
      if (!cipher) return;
      $('vaultCipherInput').value = cipher;
      $('vaultDecPassInput').value = '';
      $('vaultDecError').classList.add('hidden');
      $('vaultDecResultBox').classList.add('hidden');
      switchVaultTab('decrypt');
      $('vaultDecPassInput').focus();
      showToast('تم نقل النص المشفر — أدخل كلمة السر لتجربة فك التشفير.');
    });

    // Print / Save as PDF for Academic Lab Steps
    $('printStepsBtn').addEventListener('click', () => {
      const hasSteps = !$('visualizerContent').classList.contains('hidden');
      if (!hasSteps) {
        if (Sound) Sound.error();
        showToast('نفّذ عملية التشفير أو اضغط «جرّب مثالاً جاهزاً» أولاً لطباعة خطوات الحل.');
        return;
      }
      if (Sound) Sound.tick();
      global.print();
    });

    // About Developer Glassmorphism Modal
    function setAboutModalOpen(isOpen) {
      $('aboutDevModal').classList.toggle('hidden', !isOpen);
    }

    $('aboutDevBtn').addEventListener('click', () => {
      setAboutModalOpen(true);
      if (Sound) Sound.tick();
    });
    $('aboutDevCloseBtn').addEventListener('click', () => setAboutModalOpen(false));
    $('aboutDevBackdrop').addEventListener('click', () => setAboutModalOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setAboutModalOpen(false);
    });

    // Listen for live #vault= secret links
    global.addEventListener('hashchange', handleVaultHashLink);
  }

  function handleVaultHashLink() {
    const hash = global.location.hash || '';
    if (!hash.startsWith('#vault=')) return false;

    const rawPayload = hash.slice(7).trim();
    if (!rawPayload) return false;

    let decoded = '';
    try {
      decoded = decodeURIComponent(rawPayload).trim();
    } catch (_) {
      decoded = rawPayload;
    }

    if (!decoded) return false;

    switchMode('vault');
    switchVaultTab('decrypt');
    $('vaultCipherInput').value = decoded;
    $('vaultDecPassInput').value = '';
    $('vaultDecError').classList.add('hidden');
    $('vaultDecResultBox').classList.add('hidden');
    $('vaultDecPassInput').focus();
    showToast('تم فتح رسالة مشفرة من الرابط السري — أدخل كلمة السر لفك التشفير 🔐');
    return true;
  }

  /* =========================================================================
   * PWA Service Worker Registration & Smart Install Prompt
   * ========================================================================= */

  let deferredInstallPrompt = null;

  function setInstallButtonsVisible(visible) {
    const deskBtn = $('installAppBtn');
    const mobBtn = $('mobileInstallBtn');
    if (deskBtn) deskBtn.classList.toggle('hidden', !visible);
    if (mobBtn) mobBtn.classList.toggle('hidden', !visible);
  }

  async function triggerPwaInstall() {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      const choice = await deferredInstallPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        setInstallButtonsVisible(false);
        if (Sound) Sound.celebrate();
        showToast(tr('toastInstalled', null, 'تم تثبيت تطبيق CryptoLab بنجاح 🎉'));
      }
    } catch (_) {}
    deferredInstallPrompt = null;
  }

  function initPWA() {
    // Register Service Worker only on secure origins (HTTPS or localhost; skips cleanly on file://)
    const isSecureOrigin =
      global.location &&
      (global.location.protocol === 'https:' ||
        global.location.hostname === 'localhost' ||
        global.location.hostname === '127.0.0.1');

    if (isSecureOrigin && 'serviceWorker' in navigator) {
      global.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {
          // Non-fatal if browser restricts SW
        });
      });
    }

    global.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      setInstallButtonsVisible(true);
    });

    global.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      setInstallButtonsVisible(false);
    });

    const deskBtn = $('installAppBtn');
    const mobBtn = $('mobileInstallBtn');
    if (deskBtn) deskBtn.addEventListener('click', triggerPwaInstall);
    if (mobBtn) {
      mobBtn.addEventListener('click', () => {
        setMobileMenuOpen(false);
        triggerPwaInstall();
      });
    }
  }

  function init() {
    if (I18n) {
      I18n.applyDomTranslations();
    }
    initTheme();
    syncSoundUI();
    initPWA();
    if (Stage) {
      Stage.mount($('liveStageCanvas'), updatePlaybackControlsUI);
    }
    if (HomeFX) {
      HomeFX.init();
    }
    renderSidebar();
    selectAlgorithm('caesar');
    updatePlainStats();
    bindEvents();

    // If opened via a #vault=... secret link, jump directly to Message Vault Decrypt!
    if (!handleVaultHashLink()) {
      switchMode('home');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  CryptoLab.App = {
    selectAlgorithm,
    switchMode,
    registerVisualizer(type, renderFn) {
      VISUALIZERS[type] = renderFn;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
