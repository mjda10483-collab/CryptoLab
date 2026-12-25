/**
 * CryptoLab — Interactive Visual Stage, Historical Stories & Animations Engine
 * ----------------------------------------------------------------------------
 * Provides custom artistic SVG story cards, 60fps step-by-step visual animations
 * for all 10 algorithms, playback controls, and Message Vault scramble FX.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function playSound(fnName, arg) {
    if (CryptoLab.Sound && typeof CryptoLab.Sound[fnName] === 'function') {
      CryptoLab.Sound[fnName](arg);
    }
  }

  /* =========================================================================
   * 1. Historical Story Banners (Custom Artistic SVGs + 2-line Stories)
   * ========================================================================= */

  const HISTORICAL_STORIES = {
    caesar: {
      era: 'روما القديمة • 58 ق.م',
      story:
        'استخدم الإمبراطور يوليوس قيصر هذه الشفرة لتأمين أوامره العسكرية السرية لقادة جيشه بإزاحة كل حرف ثلاث خطوات. ورغم بساطتها اليوم، فإنها كانت الشرارة الأولى لعلم التشفير العسكري المنظّم.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="44" cy="44" r="36" stroke="currentColor" stroke-opacity="0.25" stroke-width="2" stroke-dasharray="4 4"/>
          <circle cx="44" cy="44" r="24" stroke="var(--accent-primary)" stroke-width="2.2"/>
          <path d="M22 60C16 50 17 34 25 24M66 60C72 50 71 34 63 24" stroke="var(--accent-amber)" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M20 45L26 42M22 34L28 33M68 45L62 42M66 34L60 33" stroke="var(--accent-amber)" stroke-width="2" stroke-linecap="round"/>
          <text x="44" y="49" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="14" font-weight="800">+3</text>
          <circle cx="44" cy="14" r="3.5" fill="var(--accent-secondary)"/>
          <circle cx="67" cy="26" r="3" fill="var(--accent-primary)"/>
        </svg>`,
    },
    monoalphabetic: {
      era: 'العصر الذهبي والنهضة • القرن 9–15',
      story:
        'بعد أن بدت إزاحة قيصر سهلة الكسر، لجأ المشفّرون لخرائط استبدال عشوائية تضم 26! احتمالاً، حتى جاء العالِم العربي «الكندي» في القرن التاسع وابتكر علم تحليل التكرار لكسرها لأول مرة في التاريخ.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="14" y="16" width="60" height="56" rx="10" stroke="currentColor" stroke-opacity="0.28" stroke-width="2"/>
          <rect x="22" y="25" width="16" height="14" rx="4" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" stroke-width="1.8"/>
          <rect x="50" y="25" width="16" height="14" rx="4" fill="var(--accent-secondary-soft)" stroke="var(--accent-secondary)" stroke-width="1.8"/>
          <rect x="22" y="49" width="16" height="14" rx="4" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" stroke-width="1.8"/>
          <rect x="50" y="49" width="16" height="14" rx="4" fill="var(--accent-purple-soft)" stroke="var(--accent-purple)" stroke-width="1.8"/>
          <path d="M38 32L50 56M38 56L50 32" stroke="var(--accent-secondary)" stroke-width="2" stroke-linecap="round"/>
          <text x="30" y="35" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="10" font-weight="800">A</text>
          <text x="58" y="35" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="10" font-weight="800">Q</text>
          <text x="30" y="59" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="10" font-weight="800">B</text>
          <text x="58" y="59" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="10" font-weight="800">W</text>
        </svg>`,
    },
    playfair: {
      era: 'الحروب البريطانية والعالمية • 1854',
      story:
        'ابتكرها تشارلز ويتستون وروّج لها اللورد بلايفير لتشفير رسائل التلغراف الميدانية بسرعة دون آلات، واعتمدها الجيش البريطاني في حرب البوير والحرب العالمية الأولى لتشفير أزواج الحروف.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="16" y="16" width="56" height="56" rx="8" stroke="currentColor" stroke-opacity="0.3" stroke-width="2"/>
          <path d="M34 16V72M52 16V72M16 34H72M16 52H72" stroke="currentColor" stroke-opacity="0.2" stroke-width="1.5"/>
          <rect x="20" y="20" width="10" height="10" rx="2.5" fill="var(--accent-primary)"/>
          <rect x="56" y="56" width="10" height="10" rx="2.5" fill="var(--accent-primary)"/>
          <rect x="56" y="20" width="10" height="10" rx="2.5" fill="var(--accent-secondary)"/>
          <rect x="20" y="56" width="10" height="10" rx="2.5" fill="var(--accent-secondary)"/>
          <rect x="25" y="25" width="36" height="36" rx="3" stroke="var(--accent-amber)" stroke-width="2" stroke-dasharray="4 3"/>
        </svg>`,
    },
    vigenere: {
      era: 'عصر النهضة الأوروبية • 1553',
      story:
        'لُقّبت لثلاثة قرون بـ «الشفرة التي لا تُقهر» لأنها كانت أول تطبيق عملي واسع لتعدد الأبجديات عبر جدول 26×26 وكلمة سر متكررة، إلى أن نشر كاسيسكي عام 1863 طريقة رياضية لاكتشاف طول مفتاحها.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="44" cy="44" r="34" stroke="var(--accent-primary)" stroke-width="2" stroke-opacity="0.45"/>
          <circle cx="44" cy="44" r="24" stroke="var(--accent-secondary)" stroke-width="2.2"/>
          <circle cx="44" cy="44" r="13" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" stroke-width="2"/>
          <path d="M44 10V20M44 68V78M10 44H20M68 44H78" stroke="var(--accent-primary)" stroke-width="2" stroke-linecap="round"/>
          <text x="44" y="48" text-anchor="middle" fill="var(--accent-amber)" font-family="monospace" font-size="11" font-weight="800">KEY</text>
        </svg>`,
    },
    autokey: {
      era: 'تطوير بليز دي فيجنير • 1586',
      story:
        'ابتكر بليز دي فيجنير نظام المفتاح الذاتي (Autokey) للقضاء على نقطة ضعف تكرار الكلمة المفتاحية، وذلك بإلصاق النص الأصلي نفسه بعد المفتاح الابتدائي ليُشكّل مفتاحاً جارياً لا يتكرر أبداً.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="12" y="24" width="26" height="18" rx="5" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" stroke-width="2"/>
          <rect x="44" y="24" width="32" height="18" rx="5" fill="var(--accent-purple-soft)" stroke="var(--accent-purple)" stroke-width="2"/>
          <path d="M38 33H44" stroke="var(--accent-secondary)" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M25 56H63" stroke="var(--accent-primary)" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M58 50L65 56L58 62" stroke="var(--accent-primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="25" y="36" text-anchor="middle" fill="var(--accent-amber)" font-family="monospace" font-size="9" font-weight="800">KEY</text>
          <text x="60" y="36" text-anchor="middle" fill="var(--accent-purple)" font-family="monospace" font-size="9" font-weight="800">TEXT</text>
        </svg>`,
    },
    hill: {
      era: 'ثورة الجبر الخطي • 1929',
      story:
        'ابتكر عالم الرياضيات ليستر هيل هذه الخوارزمية لإدخال الجبر الخطي والمصفوفات إلى علم التشفير لأول مرة، ما سمح بمزج عدة حروف معاً في معادلة واحدة وإخفاء تكرار الحروف الفردية بالكامل.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M24 20H17V68H24M64 20H71V68H64" stroke="var(--accent-primary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="27" y="25" width="14" height="14" rx="4" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" stroke-width="1.6"/>
          <rect x="47" y="25" width="14" height="14" rx="4" fill="var(--accent-secondary-soft)" stroke="var(--accent-secondary)" stroke-width="1.6"/>
          <rect x="27" y="49" width="14" height="14" rx="4" fill="var(--accent-secondary-soft)" stroke="var(--accent-secondary)" stroke-width="1.6"/>
          <rect x="47" y="49" width="14" height="14" rx="4" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" stroke-width="1.6"/>
          <text x="34" y="35" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="10" font-weight="800">3</text>
          <text x="54" y="35" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="10" font-weight="800">3</text>
          <text x="34" y="59" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="10" font-weight="800">2</text>
          <text x="54" y="59" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="10" font-weight="800">5</text>
        </svg>`,
    },
    otp: {
      era: 'الحرب الباردة والخط الساخن • 1917–1963',
      story:
        'استُخدمت في أخطر قنوات التجسس والخط الساخن بين واشنطن وموسكو، وهي النظام الوحيد الذي أثبت كلود شانون عام 1949 أنه مستحيل الكسر رياضياً ما دام المفتاح عشوائياً ولا يُعاد استخدامه أبداً.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="18" y="16" width="52" height="56" rx="8" fill="var(--success-soft)" stroke="var(--success)" stroke-width="2"/>
          <path d="M26 28H62M26 39H62M26 50H48" stroke="var(--success)" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="58" cy="56" r="11" fill="var(--bg-surface)" stroke="var(--accent-amber)" stroke-width="2"/>
          <path d="M54 56L57 59L63 53" stroke="var(--accent-amber)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
    },
    railfence: {
      era: 'الرسائل الميدانية والتلغراف • القرن 19',
      story:
        'من أقدم شفرات تبديل المواقع (Transposition) حيث كانت تُكتب الرسالة بشكل متعرّج على قضبان سياج خشبي متخيل؛ استخدمها الجنود والمراسلون لسرعتها الفائقة في الميدان دون الحاجة لأي جداول.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M14 26H74M14 44H74M14 62H74" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.8" stroke-dasharray="3 3"/>
          <path d="M16 26L30 62L44 26L58 62L72 26" stroke="var(--accent-secondary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="16" cy="26" r="4.5" fill="var(--accent-primary)"/>
          <circle cx="30" cy="62" r="4.5" fill="var(--accent-amber)"/>
          <circle cx="44" cy="26" r="4.5" fill="var(--accent-primary)"/>
          <circle cx="58" cy="62" r="4.5" fill="var(--accent-amber)"/>
          <circle cx="72" cy="26" r="4.5" fill="var(--accent-primary)"/>
        </svg>`,
    },
    rowtransposition: {
      era: 'الاتصالات العسكرية المصفوفية • القرن 19–20',
      story:
        'طوّرت جيوش القرن العشرين شفرات تبديل الصفوف والأعمدة لبعثرة بنية الرسالة عبر جدول رقمي مرتّب بمفتاح سري، وأصبحت عند تطبيقها المتعدد أحد أعمدة التشفير الميداني قبل عصر الحواسيب.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="14" y="18" width="60" height="52" rx="8" stroke="currentColor" stroke-opacity="0.28" stroke-width="2"/>
          <rect x="34" y="22" width="20" height="44" rx="4" fill="var(--accent-secondary-soft)" stroke="var(--accent-secondary)" stroke-width="1.8"/>
          <path d="M34 18V70M54 18V70M14 34H74M14 52H74" stroke="currentColor" stroke-opacity="0.2" stroke-width="1.5"/>
          <text x="24" y="30" text-anchor="middle" fill="var(--accent-amber)" font-family="monospace" font-size="10" font-weight="800">3</text>
          <text x="44" y="30" text-anchor="middle" fill="var(--accent-secondary)" font-family="monospace" font-size="10" font-weight="800">1</text>
          <text x="64" y="30" text-anchor="middle" fill="var(--accent-amber)" font-family="monospace" font-size="10" font-weight="800">2</text>
          <path d="M44 38V60M40 56L44 61L48 56" stroke="var(--accent-secondary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
    },
    sdes: {
      era: 'عصر حواسيب السبعينات • 1977 (DES)',
      story:
        'نموذج أكاديمي يحاكي معيار DES التاريخي الذي صممته IBM ببنية فايستل (Feistel Network) وصناديق S-Boxes في سبعينات القرن العشرين لتأمين الشبكات المصرفية وأجهزة الصراف الآلي حول العالم.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="20" y="20" width="48" height="48" rx="9" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" stroke-width="2.2"/>
          <path d="M32 10V20M44 10V20M56 10V20M32 68V78M44 68V78M56 68V78M10 32H20M10 44H20M10 56H20M68 32H78M68 44H78M68 56H78" stroke="var(--accent-secondary)" stroke-width="2" stroke-linecap="round"/>
          <path d="M32 35H56M32 53H56M36 35L52 53M52 35L36 53" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <circle cx="44" cy="44" r="5" fill="var(--accent-amber)"/>
        </svg>`,
    },
    aes_edu: {
      era: 'المعيار العالمي الحديث • 2001 (NIST / Rijndael)',
      story:
        'فازت خوارزمية Rijndael للباحثَين البلجيكيين دامن ورايمن بمسابقة معهد NIST عام 2001 لتصبح معيار AES العالمي الذي يحمي اليوم الإنترنت والبنوك والاتصالات اللاسلكية عبر 10 جولات على مصفوفة 4×4.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="14" y="14" width="60" height="60" rx="12" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" stroke-width="2"/>
          <rect x="22" y="22" width="10" height="10" rx="2.5" fill="var(--accent-primary)"/>
          <rect x="35" y="22" width="10" height="10" rx="2.5" fill="var(--accent-secondary)"/>
          <rect x="48" y="22" width="10" height="10" rx="2.5" fill="var(--accent-primary)"/>
          <rect x="22" y="35" width="10" height="10" rx="2.5" fill="var(--accent-amber)"/>
          <rect x="35" y="35" width="10" height="10" rx="2.5" fill="var(--accent-primary)"/>
          <rect x="48" y="35" width="10" height="10" rx="2.5" fill="var(--accent-secondary)"/>
          <rect x="22" y="48" width="10" height="10" rx="2.5" fill="var(--accent-secondary)"/>
          <rect x="35" y="48" width="10" height="10" rx="2.5" fill="var(--accent-amber)"/>
          <rect x="48" y="48" width="10" height="10" rx="2.5" fill="var(--success)"/>
          <path d="M62 24V64M24 62H64" stroke="var(--accent-secondary)" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/>
        </svg>`,
    },
    rsa: {
      era: 'ثورة الإنترنت والمفتاح العام • 1977 (MIT)',
      story:
        'ابتكرها العلماء ريفست وشامير وأدلمان في معهد MIT لحل معضلة تبادل المفاتيح عبر الإنترنت، فجعلوا قفل التشفير عاماً للجميع ومفتاح الفتح سرياً بفضل صعوبة تحليل الأعداد الأولية الضخمة.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="14" y="40" width="26" height="24" rx="6" fill="var(--accent-secondary-soft)" stroke="var(--accent-secondary)" stroke-width="2.2"/>
          <path d="M20 40V33a7 7 0 0 1 14 0v7" stroke="var(--accent-secondary)" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="58" cy="36" r="10" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" stroke-width="2.2"/>
          <path d="M64 44L74 54M69 49L73 45M72 52L76 48" stroke="var(--accent-amber)" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M41 52H54" stroke="var(--accent-primary)" stroke-width="2" stroke-dasharray="3 3"/>
        </svg>`,
    },
    sha256: {
      era: 'عصر البلوك تشين والتوقيع الرقمي • 2001',
      story:
        'صُمّمت ضمن عائلة SHA-2 لتكون البصمة الرقمية الموثوقة للعالم الحديث؛ فهي تحمي كلمات المرور وشهادات HTTPS وسلاسل الكتل (Blockchain) عبر دالة أحادية الاتجاه عالية الحساسية لأي تغيير.',
      svg: `
        <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <polygon points="44,12 72,28 72,60 44,76 16,60 16,28" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" stroke-width="2.2"/>
          <polygon points="44,24 60,34 60,54 44,64 28,54 28,34" stroke="var(--accent-secondary)" stroke-width="2" stroke-dasharray="4 3"/>
          <text x="44" y="48" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="11" font-weight="800">#256</text>
        </svg>`,
    },
  };

  /* =========================================================================
   * 2. Playback Controller State
   * ========================================================================= */

  const stageState = {
    algoId: 'caesar',
    result: null,
    stepIndex: -1, // -1 means overview/initial before stepping
    totalSteps: 0,
    playing: false,
    speed: 1, // 0.5, 1, 1.5, 2
    timerId: null,
    containerEl: null,
    controlsCallback: null,
    caesarPreviewShift: 3,
  };

  function stopTimer() {
    if (stageState.timerId) {
      clearTimeout(stageState.timerId);
      stageState.timerId = null;
    }
    stageState.playing = false;
  }

  function notifyControls() {
    if (typeof stageState.controlsCallback === 'function') {
      stageState.controlsCallback({
        playing: stageState.playing,
        stepIndex: stageState.stepIndex,
        totalSteps: stageState.totalSteps,
        speed: stageState.speed,
        hasResult: Boolean(stageState.result),
        isOneWay: stageState.algoId === 'sha256',
      });
    }
  }

  function getStepCount(result) {
    if (!result || !result.steps) return 0;
    const s = result.steps;
    switch (s.type) {
      case 'caesar':
      case 'vigenere':
      case 'autokey':
      case 'monoalphabetic':
      case 'otp':
        return s.rows.length;
      case 'playfair':
        return s.rows.length;
      case 'hill':
        return s.blocks.length;
      case 'railfence':
        return s.input.length + s.rails;
      case 'rowtransposition':
        return s.columnSlices.length;
      case 'sdes':
        return 11; // Key, P10, LS1, K1, LS2, K2, IP, R1, SW, R2, IP^-1
      case 'aes_edu':
        return s.timeline.length;
      case 'rsa':
        return 5 + s.blocks.length; // p&q, n, phi, e&d, keys, + each block
      case 'sha256':
        return 2; // Digest/Salt + Avalanche
      default:
        return 0;
    }
  }

  function renderCurrentFrame() {
    if (!stageState.containerEl) return;
    if (!stageState.result) {
      renderIdleStage(stageState.algoId, stageState.containerEl);
      notifyControls();
      return;
    }

    const renderer = STAGE_RENDERERS[stageState.result.steps.type];
    if (renderer) {
      renderer(stageState.result, stageState.stepIndex, stageState.containerEl);
    }
    notifyControls();
  }

  function scheduleNextTick() {
    if (!stageState.playing) return;
    const baseMs = stageState.algoId === 'sdes' || stageState.algoId === 'rsa' ? 1150 : 820;
    const delay = Math.max(220, Math.round(baseMs / stageState.speed));
    stageState.timerId = setTimeout(() => {
      if (!stageState.playing) return;
      if (stageState.stepIndex + 1 < stageState.totalSteps) {
        stageState.stepIndex++;
        playSound('step', stageState.stepIndex);
        renderCurrentFrame();
        scheduleNextTick();
      } else {
        stopTimer();
        playSound('success');
        notifyControls();
      }
    }, delay);
  }

  /* =========================================================================
   * 3. Idle Preview Stages (Alive Even Before Clicking Encrypt!)
   * ========================================================================= */

  function buildCaesarWheelSvg(shift, activeInIdx, activeOutIdx, mode) {
    const cx = 175;
    const cy = 175;
    const outerR = 148;
    const midR = 112;
    const innerR = 78;
    const stepDeg = 360 / 26;
    const isEncrypt = mode !== 'decrypt';
    // Rotate inner ring so cipher letter lines up under plain letter
    const rotationDeg = -(shift * stepDeg);

    let outerItems = '';
    let innerItems = '';
    let beamSvg = '';

    for (let i = 0; i < 26; i++) {
      const angleDeg = i * stepDeg - 90;
      const rad = (angleDeg * Math.PI) / 180;
      const ox = cx + outerR * Math.cos(rad);
      const oy = cy + outerR * Math.sin(rad);
      const isActiveOuter = activeInIdx === i;

      outerItems += `
        <g class="wheel-letter ${isActiveOuter ? 'is-active-outer' : ''}">
          ${isActiveOuter ? `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="13" class="wheel-glow-outer"/>` : ''}
          <text x="${ox.toFixed(1)}" y="${(oy + 4).toFixed(1)}" text-anchor="middle">${ALPHABET[i]}</text>
        </g>
      `;

      // Inner ring placed at canonical index i; parent <g> rotates it smoothly
      const ix = cx + midR * Math.cos(rad);
      const iy = cy + midR * Math.sin(rad);
      const isActiveInner = activeOutIdx === i;
      innerItems += `
        <g class="wheel-letter-inner ${isActiveInner ? 'is-active-inner' : ''}">
          ${isActiveInner ? `<circle cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="12" class="wheel-glow-inner"/>` : ''}
          <text x="${ix.toFixed(1)}" y="${(iy + 4).toFixed(1)}" text-anchor="middle" transform="rotate(${(-rotationDeg).toFixed(2)} ${ix.toFixed(1)} ${iy.toFixed(1)})">${ALPHABET[i]}</text>
        </g>
      `;
    }

    if (activeInIdx !== null && activeInIdx >= 0) {
      // Visual laser beam at the active outer position straight to the aligned inner letter
      const beamIdx = isEncrypt ? activeInIdx : activeOutIdx;
      const bRad = ((beamIdx * stepDeg - 90) * Math.PI) / 180;
      const x1 = cx + (outerR - 14) * Math.cos(bRad);
      const y1 = cy + (outerR - 14) * Math.sin(bRad);
      const x2 = cx + (midR + 13) * Math.cos(bRad);
      const y2 = cy + (midR + 13) * Math.sin(bRad);
      beamSvg = `
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="wheel-laser-beam"/>
        <circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="4" fill="var(--accent-primary)"/>
        <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4" fill="var(--accent-secondary)"/>
      `;
    }

    return `
      <svg class="caesar-wheel-svg" viewBox="0 0 350 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="عجلة تشفير قيصر التفاعلية">
        <defs>
          <radialGradient id="wheelHubGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="var(--accent-primary)" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="var(--accent-primary)" stop-opacity="0.03"/>
          </radialGradient>
        </defs>
        <!-- Outer stationary track -->
        <circle cx="${cx}" cy="${cy}" r="166" class="wheel-ring-outer"/>
        <circle cx="${cx}" cy="${cy}" r="131" class="wheel-ring-divider"/>
        <!-- Inner rotating dial -->
        <circle cx="${cx}" cy="${cy}" r="94" class="wheel-ring-inner"/>
        <circle cx="${cx}" cy="${cy}" r="${innerR}" fill="url(#wheelHubGrad)" stroke="var(--border-strong)" stroke-width="1.2"/>

        <!-- Outer Letters (Fixed Plaintext Ring) -->
        <g class="wheel-outer-group">${outerItems}</g>

        <!-- Inner Letters (Smoothly Rotating Cipher Ring) -->
        <g class="wheel-inner-group" style="transform: rotate(${rotationDeg.toFixed(2)}deg); transform-origin: ${cx}px ${cy}px;">
          ${innerItems}
        </g>

        <!-- Glowing Connection Laser -->
        ${beamSvg}

        <!-- Center Hub Info -->
        <text x="${cx}" y="${cy - 12}" text-anchor="middle" class="wheel-hub-label">مقدار الإزاحة</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="wheel-hub-val" dir="ltr">K = ${shift}</text>
        <text x="${cx}" y="${cy + 36}" text-anchor="middle" class="wheel-hub-sub" dir="ltr">A → ${ALPHABET[shift % 26]}</text>
      </svg>
    `;
  }

  function tr(key, fallback) {
    if (CryptoLab.I18n && typeof CryptoLab.I18n.t === 'function') {
      const val = CryptoLab.I18n.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function renderIdleStage(algoId, container) {
    if (algoId === 'caesar') {
      const shift = stageState.caesarPreviewShift || 0;
      container.innerHTML = `
        <div class="stage-caesar-wrap">
          <div class="stage-wheel-box">
            ${buildCaesarWheelSvg(shift, 0, shift % 26, 'encrypt')}
          </div>
          <div class="stage-side-caption">
            <div class="stage-pill-info">
              <span class="badge badge-info">${escapeHtml(tr('stageCaesarPreviewBadge', 'معاينة حية للعجلة'))}</span>
              <p>${escapeHtml(tr('stageCaesarPreviewDesc', 'حرّك شريط الإزاحة أو اكتب نصاً واضغط تشفير لمشاهدة الشعاع الضوئي يربط كل حرف بنظيره المشفر.'))}</p>
            </div>
            <div class="stage-mini-equation" dir="ltr">A (0) + ${shift} mod 26 = ${ALPHABET[shift % 26]} (${shift % 26})</div>
          </div>
        </div>
      `;
      return;
    }

    if (algoId === 'sha256') {
      container.innerHTML = `
        <div class="stage-idle-card">
          <div class="stage-idle-icon">#256</div>
          <h3>${escapeHtml(tr('stageShaIdleTitle', 'بصمة SHA-256 ومقياس تأثير الانهيار الحي'))}</h3>
          <p>${escapeHtml(tr('stageShaIdleDesc', 'ابدأ بكتابة أي نص في خانة الإدخال، أو اضغط «جرّب مثالاً جاهزاً» لمشاهدة شبكة البتات الـ 256.'))}</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="stage-idle-card">
        <div class="stage-idle-icon">▶</div>
        <h3>${escapeHtml(tr('stageIdleTitle', 'المسرح البصري التفاعلي جاهز'))}</h3>
        <p>${escapeHtml(tr('stageIdleDesc', 'أدخل القيم واضغط تشفير أو فك التشفير، أو اضغط «جرّب مثالاً جاهزاً» لتشغيل الحركة التفاعلية خطوة بخطوة.'))}</p>
      </div>
    `;
  }

  /* =========================================================================
   * 4. Animated Stage Renderers for All 10 Algorithms
   * ========================================================================= */

  function renderCaesarStage(result, stepIdx, container) {
    const { steps, output } = result;
    const isEncrypt = steps.mode === 'encrypt';
    const activeIdx = stepIdx >= 0 ? Math.min(stepIdx, steps.rows.length - 1) : -1;
    const activeRow = activeIdx >= 0 ? steps.rows[activeIdx] : null;

    let outerHighlight = null;
    let innerHighlight = null;
    if (activeRow && !activeRow.isSpace) {
      if (isEncrypt) {
        outerHighlight = activeRow.inputVal;
        innerHighlight = activeRow.resultVal;
      } else {
        outerHighlight = activeRow.resultVal;
        innerHighlight = activeRow.inputVal;
      }
    }

    const ribbonHtml = steps.rows
      .map((r, i) => {
        const cls =
          i === activeIdx
            ? 'ribbon-chip is-current'
            : activeIdx === -1 || i < activeIdx
            ? 'ribbon-chip is-done'
            : 'ribbon-chip is-pending';
        const showOut = activeIdx === -1 || i <= activeIdx;
        return `
          <div class="${cls}">
            <span class="rc-in">${r.isSpace ? '␣' : escapeHtml(r.inputChar)}</span>
            <span class="rc-arrow">↓</span>
            <span class="rc-out">${showOut ? (r.isSpace ? '␣' : escapeHtml(r.outputChar)) : '·'}</span>
          </div>
        `;
      })
      .join('');

    const activeBanner =
      activeRow && !activeRow.isSpace
        ? `<div class="stage-active-callout">
             <span class="badge badge-info">الخطوة ${activeIdx + 1} / ${steps.rows.length}</span>
             <span class="callout-eq" dir="ltr">${escapeHtml(activeRow.inputChar)} → ${escapeHtml(activeRow.outputChar)} &nbsp;|&nbsp; ${escapeHtml(activeRow.formula)}</span>
           </div>`
        : `<div class="stage-active-callout">
             <span class="badge badge-success">${isEncrypt ? 'التشفير مكتمل' : 'فك التشفير مكتمل'}</span>
             <span class="callout-eq" dir="ltr">الناتج: ${escapeHtml(output)}</span>
           </div>`;

    container.innerHTML = `
      <div class="stage-caesar-wrap">
        <div class="stage-wheel-box">
          ${buildCaesarWheelSvg(steps.shift, outerHighlight, innerHighlight, steps.mode)}
        </div>
        <div class="stage-side-caption">
          ${activeBanner}
          <div class="stage-ribbon-title">شريط تحويل الحروف المباشر:</div>
          <div class="stage-ribbon" dir="ltr">${ribbonHtml}</div>
        </div>
      </div>
    `;
  }

  function renderPlayfairStage(result, stepIdx, container) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';
    const activeIdx = stepIdx >= 0 ? Math.min(stepIdx, steps.rows.length - 1) : 0;
    const r = steps.rows[activeIdx];

    // Cell size for exact SVG overlay alignment: 56px cell + 6px gap = 62px pitch
    const cellSize = 54;
    const gap = 6;
    const pitch = cellSize + gap;
    const boardDim = 5 * cellSize + 4 * gap;

    const cx = (col) => col * pitch + cellSize / 2;
    const cy = (row) => row * pitch + cellSize / 2;

    let overlaySvg = '';
    if (r) {
      if (r.ruleType === 'rect') {
        const minC = Math.min(r.posA.col, r.posB.col);
        const maxC = Math.max(r.posA.col, r.posB.col);
        const minR = Math.min(r.posA.row, r.posB.row);
        const maxR = Math.max(r.posA.row, r.posB.row);
        const rx = minC * pitch + 4;
        const ry = minR * pitch + 4;
        const rw = (maxC - minC) * pitch + cellSize - 8;
        const rh = (maxR - minR) * pitch + cellSize - 8;
        overlaySvg = `
          <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="10" class="pf-anim-rect"/>
          <line x1="${cx(r.posA.col)}" y1="${cy(r.posA.row)}" x2="${cx(r.outPosA.col)}" y2="${cy(r.outPosA.row)}" class="pf-anim-arrow"/>
          <line x1="${cx(r.posB.col)}" y1="${cy(r.posB.row)}" x2="${cx(r.outPosB.col)}" y2="${cy(r.outPosB.row)}" class="pf-anim-arrow"/>
        `;
      } else if (r.ruleType === 'row') {
        const y = r.posA.row * pitch + 3;
        overlaySvg = `
          <rect x="2" y="${y}" width="${boardDim - 4}" height="${cellSize - 6}" rx="10" class="pf-anim-row"/>
        `;
      } else {
        const x = r.posA.col * pitch + 3;
        overlaySvg = `
          <rect x="${x}" y="2" width="${cellSize - 6}" height="${boardDim - 4}" rx="10" class="pf-anim-col"/>
        `;
      }
    }

    const cellsHtml = steps.matrix
      .map((row, rIdx) =>
        row
          .map((cell, cIdx) => {
            const isIn = r && ((r.posA.row === rIdx && r.posA.col === cIdx) || (r.posB.row === rIdx && r.posB.col === cIdx));
            const isOut = r && ((r.outPosA.row === rIdx && r.outPosA.col === cIdx) || (r.outPosB.row === rIdx && r.outPosB.col === cIdx));
            let cls = 'pf-stage-cell';
            if (cell.fromKey) cls += ' is-key';
            if (isIn && isOut) cls += ' is-both';
            else if (isIn) cls += ' is-in';
            else if (isOut) cls += ' is-out';
            return `<div class="${cls}">${cell.char === 'I' ? 'I/J' : cell.char}</div>`;
          })
          .join('')
      )
      .join('');

    const pairsRibbon = steps.rows
      .map((row, idx) => {
        const cls =
          idx === activeIdx
            ? 'ribbon-chip is-current'
            : idx < activeIdx || stepIdx === -1
            ? 'ribbon-chip is-done'
            : 'ribbon-chip is-pending';
        return `
          <div class="${cls}">
            <span class="rc-in">${escapeHtml(row.inPair)}</span>
            <span class="rc-arrow">→</span>
            <span class="rc-out">${idx <= activeIdx || stepIdx === -1 ? escapeHtml(row.outPair) : '··'}</span>
          </div>
        `;
      })
      .join('');

    const ruleCls = r.ruleType === 'row' ? 'rule-row' : r.ruleType === 'col' ? 'rule-col' : 'rule-rect';

    container.innerHTML = `
      <div class="stage-playfair-wrap">
        <div class="pf-board-stage" style="width:${boardDim}px; height:${boardDim}px;">
          <div class="pf-board-grid">${cellsHtml}</div>
          <svg class="pf-overlay-svg" viewBox="0 0 ${boardDim} ${boardDim}">${overlaySvg}</svg>
        </div>

        <div class="stage-side-caption">
          <div class="stage-active-callout">
            <span class="rule-badge ${ruleCls}">${escapeHtml(r.ruleLabel)}</span>
            <span class="callout-eq" dir="ltr">${escapeHtml(r.inPair)} → ${escapeHtml(r.outPair)}</span>
          </div>
          <p class="stage-explain-text">${escapeHtml(r.detail)} (${isEncrypt ? 'تشفير' : 'فك تشفير'} الزوج #${activeIdx + 1} من ${steps.rows.length}).</p>
          <div class="pf-legend">
            <span><span class="pf-legend-dot key"></span>الزوج المدخل</span>
            <span><span class="pf-legend-dot out"></span>الزوج الناتج</span>
          </div>
          <div class="stage-ribbon-title">تقدّم الأزواج الحرفية:</div>
          <div class="stage-ribbon" dir="ltr">${pairsRibbon}</div>
        </div>
      </div>
    `;
  }

  function renderRailFenceStage(result, stepIdx, container) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';
    const len = steps.input.length;
    const rails = steps.rails;
    const effectiveStep = stepIdx === -1 ? len + rails - 1 : stepIdx;

    const colW = Math.max(30, Math.min(44, Math.floor(620 / Math.max(len, 1))));
    const rowH = 54;
    const padX = 28;
    const padY = 26;
    const svgW = Math.max(320, padX * 2 + (len - 1) * colW);
    const svgH = padY * 2 + (rails - 1) * rowH;

    const ptX = (c) => padX + c * colW;
    const ptY = (r) => padY + r * rowH;

    // Guide horizontal rail lines
    let railLines = '';
    for (let r = 0; r < rails; r++) {
      railLines += `<line x1="12" y1="${ptY(r)}" x2="${svgW - 12}" y2="${ptY(r)}" class="rf-guide-line"/>`;
    }

    // Zig-zag polyline
    const fullPoints = steps.pattern.map((r, c) => `${ptX(c)},${ptY(r)}`).join(' ');
    const placingCount = isEncrypt ? Math.min(len, effectiveStep + 1) : len;
    const activePoints = steps.pattern
      .slice(0, Math.max(1, placingCount))
      .map((r, c) => `${ptX(c)},${ptY(r)}`)
      .join(' ');

    // Collecting rail phase (when effectiveStep >= len on encrypt)
    const activeRailSweep = effectiveStep >= len ? effectiveStep - len : -1;

    let nodesSvg = '';
    for (let c = 0; c < len; c++) {
      const r = steps.pattern[c];
      const ch = steps.grid[r][c];
      const shown = isEncrypt ? c <= effectiveStep : true;
      const isCurrent = isEncrypt
        ? c === effectiveStep || (activeRailSweep >= 0 && r === activeRailSweep)
        : effectiveStep < rails
        ? r === effectiveStep
        : c === effectiveStep - rails;

      if (!shown) {
        nodesSvg += `<circle cx="${ptX(c)}" cy="${ptY(r)}" r="4" class="rf-dot-pending"/>`;
      } else {
        const display = ch === ' ' ? '␣' : escapeHtml(ch);
        nodesSvg += `
          <g class="rf-node rail-svg-c${r % 6} ${isCurrent ? 'is-pulse' : ''}">
            <circle cx="${ptX(c)}" cy="${ptY(r)}" r="13"/>
            <text x="${ptX(c)}" y="${ptY(r) + 4.5}" text-anchor="middle">${display}</text>
          </g>
        `;
      }
    }

    // Build progressive output string
    let partialOut = '';
    if (isEncrypt) {
      if (activeRailSweep >= 0) {
        partialOut = steps.railSlices
          .slice(0, activeRailSweep + 1)
          .map((s) => s.text)
          .join('');
      }
    } else if (effectiveStep >= rails) {
      partialOut = result.output.slice(0, effectiveStep - rails + 1);
    }

    const phaseLabel = isEncrypt
      ? effectiveStep < len
        ? `المرحلة 1: إسقاط الحرف #${effectiveStep + 1} على المسار المتعرج (الصف ${steps.pattern[effectiveStep] + 1})`
        : `المرحلة 2: جمع حروف الصف ${activeRailSweep + 1} أفقياً لإنتاج النص المشفر`
      : effectiveStep < rails
      ? `المرحلة 1: توزيع مقطع الصف ${effectiveStep + 1} على مواضع المسار المتعرج`
      : `المرحلة 2: تتبّع المسار المتعرج لقراءة الحرف #${effectiveStep - rails + 1}`;

    container.innerHTML = `
      <div class="stage-vertical-wrap">
        <div class="stage-active-callout">
          <span class="badge badge-info">${escapeHtml(phaseLabel)}</span>
          ${partialOut ? `<span class="callout-eq" dir="ltr">المُجمّع: ${escapeHtml(partialOut)}</span>` : ''}
        </div>
        <div class="rf-svg-scroll">
          <svg class="rf-stage-svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">
            ${railLines}
            <polyline points="${fullPoints}" class="rf-path-bg"/>
            <polyline points="${activePoints}" class="rf-path-active"/>
            ${nodesSvg}
          </svg>
        </div>
      </div>
    `;
  }

  function renderSDESStage(result, stepIdx, container) {
    const { steps } = result;
    const { keySchedule: ks, ip, round1, sw, round2, ipInv } = steps;
    const active = stepIdx === -1 ? 10 : Math.min(stepIdx, 10);

    const nodes = [
      { id: 0, label: 'Key (10b)', bits: ks.key10, desc: 'إدخال المفتاح الأولي المكوّن من 10 بت' },
      { id: 1, label: 'P10', bits: ks.p10, desc: 'تبديل المواقع P10 وتقسيم المفتاح إلى نصفين (5 + 5 بت)' },
      { id: 2, label: 'LS-1', bits: `${ks.ls1Left} ${ks.ls1Right}`, desc: 'إزاحة دائرية لليسار بمقدار بت واحد لكل نصف' },
      { id: 3, label: 'P8 → K1', bits: ks.k1, desc: 'استخراج المفتاح الفرعي الأول K1 (8 بت) عبر P8' },
      { id: 4, label: 'LS-2', bits: `${ks.ls2Left} ${ks.ls2Right}`, desc: 'إزاحة دائرية لليسار بمقدار بتّين لكل نصف' },
      { id: 5, label: 'P8 → K2', bits: ks.k2, desc: 'استخراج المفتاح الفرعي الثاني K2 (8 بت) عبر P8' },
      { id: 6, label: 'IP', bits: `${ip.left} | ${ip.right}`, desc: `التبديل الأولي IP للكتلة ${ip.input} → L0=${ip.left}, R0=${ip.right}` },
      { id: 7, label: `fK (${round1.keyLabel})`, bits: `${round1.newLeft} | ${round1.unchangedRight}`, desc: `الجولة الأولى: E/P=${round1.ep} → S0(${round1.s0.outBits}), S1(${round1.s1.outBits}) → P4=${round1.p4} → L0⊕P4=${round1.newLeft}` },
      { id: 8, label: 'SW (Swap)', bits: `${sw.left} | ${sw.right}`, desc: `تبديل النصفين: L1=${sw.left}, R1=${sw.right}` },
      { id: 9, label: `fK (${round2.keyLabel})`, bits: `${round2.newLeft} | ${round2.unchangedRight}`, desc: `الجولة الثانية: E/P=${round2.ep} → S0(${round2.s0.outBits}), S1(${round2.s1.outBits}) → P4=${round2.p4} → L1⊕P4=${round2.newLeft}` },
      { id: 10, label: 'IP⁻¹ (Output)', bits: ipInv.output, desc: `التبديل العكسي النهائي IP⁻¹ → الناتج النهائي ${ipInv.output}` },
    ];

    const clsFor = (idx) =>
      idx === active ? 'flow-node is-active' : idx < active ? 'flow-node is-done' : 'flow-node';
    const wireCls = (idx) => (idx <= active ? 'flow-wire is-lit' : 'flow-wire');

    const activeInfo = nodes[active];

    container.innerHTML = `
      <div class="stage-vertical-wrap">
        <div class="stage-active-callout">
          <span class="badge badge-info">${escapeHtml(activeInfo.label)}</span>
          <span class="callout-eq" dir="ltr">${escapeHtml(activeInfo.bits)}</span>
        </div>
        <p class="stage-explain-text">${escapeHtml(activeInfo.desc)}</p>

        <div class="sdes-flow-svg-wrap">
          <svg class="sdes-flow-svg" viewBox="0 0 680 310" xmlns="http://www.w3.org/2000/svg">
            <!-- Section Labels -->
            <text x="16" y="22" class="flow-section-title">مسار توليد المفاتيح (Key Schedule)</text>
            <text x="16" y="168" class="flow-section-title">مسار تشفير الكتلة (Feistel Data Flow)</text>

            <!-- Top Row Wires (Key Schedule) -->
            <line x1="106" y1="64" x2="128" y2="64" class="${wireCls(1)}"/>
            <line x1="210" y1="64" x2="232" y2="64" class="${wireCls(2)}"/>
            <line x1="314" y1="64" x2="336" y2="64" class="${wireCls(3)}"/>
            <line x1="426" y1="64" x2="448" y2="64" class="${wireCls(4)}"/>
            <line x1="530" y1="64" x2="552" y2="64" class="${wireCls(5)}"/>

            <!-- Key Injection Wires into fK1 and fK2 -->
            <path d="M381 94 V134 H240 V190" class="${wireCls(7)} flow-key-wire"/>
            <path d="M604 94 V142 H472 V190" class="${wireCls(9)} flow-key-wire"/>

            <!-- Bottom Row Wires (Data Flow) -->
            <line x1="142" y1="226" x2="180" y2="226" class="${wireCls(7)}"/>
            <line x1="298" y1="226" x2="328" y2="226" class="${wireCls(8)}"/>
            <line x1="402" y1="226" x2="424" y2="226" class="${wireCls(9)}"/>
            <line x1="542" y1="226" x2="568" y2="226" class="${wireCls(10)}"/>

            <!-- Top Row Nodes -->
            <g class="${clsFor(0)}"><rect x="16" y="38" width="90" height="52" rx="10"/><text x="61" y="59" text-anchor="middle" class="fn-title">Key 10b</text><text x="61" y="77" text-anchor="middle" class="fn-bits">${escapeHtml(ks.key10)}</text></g>
            <g class="${clsFor(1)}"><rect x="128" y="38" width="82" height="52" rx="10"/><text x="169" y="59" text-anchor="middle" class="fn-title">P10</text><text x="169" y="77" text-anchor="middle" class="fn-bits">${escapeHtml(ks.p10)}</text></g>
            <g class="${clsFor(2)}"><rect x="232" y="38" width="82" height="52" rx="10"/><text x="273" y="59" text-anchor="middle" class="fn-title">LS-1</text><text x="273" y="77" text-anchor="middle" class="fn-bits">${escapeHtml(ks.ls1Combined)}</text></g>
            <g class="${clsFor(3)} flow-node-key"><rect x="336" y="38" width="90" height="52" rx="10"/><text x="381" y="59" text-anchor="middle" class="fn-title">P8 → K1</text><text x="381" y="77" text-anchor="middle" class="fn-bits">${escapeHtml(ks.k1)}</text></g>
            <g class="${clsFor(4)}"><rect x="448" y="38" width="82" height="52" rx="10"/><text x="489" y="59" text-anchor="middle" class="fn-title">LS-2</text><text x="489" y="77" text-anchor="middle" class="fn-bits">${escapeHtml(ks.ls2Combined)}</text></g>
            <g class="${clsFor(5)} flow-node-key"><rect x="552" y="38" width="104" height="52" rx="10"/><text x="604" y="59" text-anchor="middle" class="fn-title">P8 → K2</text><text x="604" y="77" text-anchor="middle" class="fn-bits">${escapeHtml(ks.k2)}</text></g>

            <!-- Bottom Row Nodes -->
            <g class="${clsFor(6)}"><rect x="26" y="194" width="116" height="64" rx="12"/><text x="84" y="217" text-anchor="middle" class="fn-title">IP (${escapeHtml(ip.input)})</text><text x="84" y="239" text-anchor="middle" class="fn-bits">${escapeHtml(ip.left)} | ${escapeHtml(ip.right)}</text></g>
            <g class="${clsFor(7)}"><rect x="180" y="194" width="118" height="64" rx="12"/><text x="239" y="217" text-anchor="middle" class="fn-title">fK (${escapeHtml(round1.keyLabel)})</text><text x="239" y="239" text-anchor="middle" class="fn-bits">${escapeHtml(round1.newLeft)} | ${escapeHtml(round1.unchangedRight)}</text></g>
            <g class="${clsFor(8)}"><rect x="328" y="194" width="74" height="64" rx="12"/><text x="365" y="217" text-anchor="middle" class="fn-title">SW</text><text x="365" y="239" text-anchor="middle" class="fn-bits">${escapeHtml(sw.left)}|${escapeHtml(sw.right)}</text></g>
            <g class="${clsFor(9)}"><rect x="424" y="194" width="118" height="64" rx="12"/><text x="483" y="217" text-anchor="middle" class="fn-title">fK (${escapeHtml(round2.keyLabel)})</text><text x="483" y="239" text-anchor="middle" class="fn-bits">${escapeHtml(round2.newLeft)} | ${escapeHtml(round2.unchangedRight)}</text></g>
            <g class="${clsFor(10)} flow-node-final"><rect x="568" y="194" width="96" height="64" rx="12"/><text x="616" y="217" text-anchor="middle" class="fn-title">IP⁻¹</text><text x="616" y="239" text-anchor="middle" class="fn-bits">${escapeHtml(ipInv.output)}</text></g>
          </svg>
        </div>
      </div>
    `;
  }

  function renderRSAStage(result, stepIdx, container) {
    const { steps } = result;
    const { keyInfo: k, blocks, mode } = steps;
    const isEncrypt = mode === 'encrypt';
    const total = 5 + blocks.length;
    const active = stepIdx === -1 ? total - 1 : Math.min(stepIdx, total - 1);

    const activeBlockIdx = active >= 5 ? active - 5 : 0;
    const b = blocks[Math.min(activeBlockIdx, blocks.length - 1)];

    const phaseDescs = [
      `اختيار العددين الأوليين: p = ${k.p} و q = ${k.q}`,
      `حساب المعامل المشترك: n = ${k.p} × ${k.q} = ${k.n}`,
      `حساب دالة أويلر: φ(n) = (${k.p} - 1)(${k.q} - 1) = ${k.phi}`,
      `اشتقاق المفتاحين: العام e = ${k.e} والخاص d = ${k.d} بحيث (e×d) mod φ(n) = 1`,
      `المفاتيح جاهزة: العام (${k.e}, ${k.n}) للتشفير • الخاص (${k.d}, ${k.n}) لفك التشفير`,
    ];
    const caption =
      active < 5
        ? phaseDescs[active]
        : `${isEncrypt ? 'تشفير' : 'فك تشفير'} الكتلة #${activeBlockIdx + 1}: ${b.equation}`;

    const lockActive = active >= 4;
    const packetActive = active >= 5;

    container.innerHTML = `
      <div class="stage-vertical-wrap">
        <div class="stage-active-callout">
          <span class="badge ${isEncrypt ? 'badge-info' : 'badge-warning'}">${active < 5 ? 'توليد المفاتيح' : isEncrypt ? 'القفل العام (e, n)' : 'المفتاح الخاص (d, n)'}</span>
          <span class="callout-eq" dir="ltr">${escapeHtml(caption)}</span>
        </div>

        <div class="rsa-stage-svg-wrap">
          <svg class="rsa-stage-svg" viewBox="0 0 660 220" xmlns="http://www.w3.org/2000/svg">
            <!-- Flow wires -->
            <line x1="168" y1="108" x2="256" y2="108" class="${packetActive ? 'flow-wire is-lit' : 'flow-wire'}"/>
            <line x1="404" y1="108" x2="492" y2="108" class="${packetActive ? 'flow-wire is-lit' : 'flow-wire'}"/>

            <!-- Input Node -->
            <g class="flow-node ${active >= 5 ? 'is-active' : 'is-done'}">
              <rect x="20" y="64" width="148" height="88" rx="14"/>
              <text x="94" y="92" text-anchor="middle" class="fn-title">${isEncrypt ? 'الرسالة (M)' : 'المشفر (C)'}</text>
              <text x="94" y="122" text-anchor="middle" class="fn-big">${escapeHtml(b.inputNum)}</text>
            </g>

            <!-- Center Engine: Public Padlock or Private Key -->
            <g class="flow-node ${lockActive ? 'is-active' : ''} ${isEncrypt ? '' : 'flow-node-key'}">
              <rect x="256" y="34" width="148" height="148" rx="16"/>
              <text x="330" y="64" text-anchor="middle" class="fn-title">${isEncrypt ? '🔒 المفتاح العام' : '🔑 المفتاح الخاص'}</text>
              <text x="330" y="92" text-anchor="middle" class="fn-bits">${isEncrypt ? `(e=${k.e}, n=${k.n})` : `(d=${k.d}, n=${k.n})`}</text>
              <rect x="272" y="108" width="116" height="36" rx="8" fill="var(--bg-code)" stroke="var(--border-subtle)"/>
              <text x="330" y="131" text-anchor="middle" class="fn-eq">${isEncrypt ? `M^${k.e} mod ${k.n}` : `C^${k.d} mod ${k.n}`}</text>
              <text x="330" y="166" text-anchor="middle" class="fn-sub">p=${k.p}, q=${k.q}, φ=${k.phi}</text>
            </g>

            <!-- Output Node -->
            <g class="flow-node ${packetActive ? 'is-active flow-node-final' : ''}">
              <rect x="492" y="64" width="148" height="88" rx="14"/>
              <text x="566" y="92" text-anchor="middle" class="fn-title">${isEncrypt ? 'المشفر (C)' : 'الأصلي (M)'}</text>
              <text x="566" y="122" text-anchor="middle" class="fn-big">${packetActive ? escapeHtml(b.outputNum) : '···'}</text>
            </g>
          </svg>
        </div>
      </div>
    `;
  }

  function buildBitMatrixHtml(hexPrimary, hexOther) {
    const sha = CryptoLab.Ciphers.get('sha256');
    const toBits = (hex) => {
      let out = '';
      for (let i = 0; i < hex.length; i++) {
        out += parseInt(hex[i], 16).toString(2).padStart(4, '0');
      }
      return out;
    };
    const bitsA = toBits(hexPrimary);
    const bitsB = hexOther ? toBits(hexOther) : bitsA;
    let html = '';
    for (let i = 0; i < 256; i++) {
      const changed = bitsA[i] !== bitsB[i];
      html += `<span class="bit-dot ${bitsA[i] === '1' ? 'is-one' : 'is-zero'} ${changed ? 'is-flipped' : ''}" title="Bit ${i + 1}: ${bitsA[i]}">${bitsA[i]}</span>`;
    }
    return html;
  }

  function renderSHA256Stage(result, _stepIdx, container) {
    const { steps } = result;
    const av = steps.avalanche;

    container.innerHTML = `
      <div class="stage-vertical-wrap">
        <div class="stage-active-callout">
          <span class="badge badge-success">خريطة الـ 256 بت الحية لتأثير الانهيار (Live Avalanche Heatmap)</span>
          <span id="stageAvBadge" class="callout-eq" dir="ltr">${av.diff.diffBits} / 256 بت متغيّر (${av.diff.percent}%)</span>
        </div>

        <div class="stage-av-inputs">
          <div class="field-group">
            <label for="stageAvA">النص الأول (A)</label>
            <input type="text" id="stageAvA" class="input-control mono-input" dir="auto" value="${escapeHtml(av.textA)}"/>
          </div>
          <div class="field-group">
            <label for="stageAvB">النص الثاني (B)</label>
            <input type="text" id="stageAvB" class="input-control mono-input" dir="auto" value="${escapeHtml(av.textB)}"/>
          </div>
        </div>

        <div class="stage-av-presets">
          <button type="button" class="btn btn-ghost btn-sm stage-av-preset" data-a="Hello" data-b="hello">Hello ↔ hello</button>
          <button type="button" class="btn btn-ghost btn-sm stage-av-preset" data-a="CryptoLab" data-b="CryptoLab!">CryptoLab ↔ CryptoLab!</button>
          <button type="button" class="btn btn-ghost btn-sm stage-av-preset" data-a="مرحبا" data-b="مرحباً">مرحبا ↔ مرحباً</button>
        </div>

        <div class="bit-heatmaps-grid">
          <div class="bit-heatmap-card">
            <div class="bit-heatmap-head">
              <strong>بصمة A (256 بت)</strong>
              <span class="field-hint">البتات المتوهجة اختلفت عن B</span>
            </div>
            <div id="stageBitGridA" class="bit-grid-256" dir="ltr">${buildBitMatrixHtml(av.hashA, av.hashB)}</div>
          </div>
          <div class="bit-heatmap-card">
            <div class="bit-heatmap-head">
              <strong>بصمة B (256 بت)</strong>
              <span id="stageAvHexDiff" class="badge badge-info" dir="ltr">${av.diff.diffHexChars} / 64 hex</span>
            </div>
            <div id="stageBitGridB" class="bit-grid-256" dir="ltr">${buildBitMatrixHtml(av.hashB, av.hashA)}</div>
          </div>
        </div>

        <div class="avalanche-bar-wrap">
          <div class="avalanche-bar">
            <div id="stageAvBar" class="avalanche-bar-fill" style="width:${av.diff.percent}%"></div>
          </div>
        </div>
      </div>
    `;

    // Bind live interactive inputs directly inside stage
    const inA = container.querySelector('#stageAvA');
    const inB = container.querySelector('#stageAvB');
    const sha = CryptoLab.Ciphers.get('sha256');
    let seq = 0;

    async function updateHeatmap() {
      const cur = ++seq;
      try {
        const [rA, rB] = await Promise.all([sha.computeHash(inA.value), sha.computeHash(inB.value)]);
        if (cur !== seq) return;
        const diff = sha.compareHashes(rA.hex, rB.hex);
        const gridA = container.querySelector('#stageBitGridA');
        const gridB = container.querySelector('#stageBitGridB');
        if (gridA) gridA.innerHTML = buildBitMatrixHtml(rA.hex, rB.hex);
        if (gridB) gridB.innerHTML = buildBitMatrixHtml(rB.hex, rA.hex);
        const badge = container.querySelector('#stageAvBadge');
        const hexDiff = container.querySelector('#stageAvHexDiff');
        const bar = container.querySelector('#stageAvBar');
        if (badge) badge.textContent = `${diff.diffBits} / 256 بت متغيّر (${diff.percent}%)`;
        if (hexDiff) hexDiff.textContent = `${diff.diffHexChars} / 64 hex`;
        if (bar) bar.style.width = `${diff.percent}%`;
        playSound('tick');
      } catch (_) {}
    }

    if (inA && inB) {
      inA.addEventListener('input', updateHeatmap);
      inB.addEventListener('input', updateHeatmap);
      container.querySelectorAll('.stage-av-preset').forEach((btn) => {
        btn.addEventListener('click', () => {
          inA.value = btn.getAttribute('data-a') || '';
          inB.value = btn.getAttribute('data-b') || '';
          updateHeatmap();
        });
      });
    }
  }

  function buildVigenereTableauHtml(activeKeyIdx, activePlainIdx, mode) {
    const isDecrypt = mode === 'decrypt';
    const hasHit =
      typeof activeKeyIdx === 'number' &&
      activeKeyIdx >= 0 &&
      activeKeyIdx < 26 &&
      typeof activePlainIdx === 'number' &&
      activePlainIdx >= 0 &&
      activePlainIdx < 26;

    let headCols = `<th class="vt-corner" title="Key Row \\ Plaintext Col">K\\P</th>`;
    for (let c = 0; c < 26; c++) {
      const colHit = hasHit && c === activePlainIdx;
      headCols += `<th class="${colHit ? 'vt-axis-hit vt-axis-col' : ''}">${ALPHABET[c]}</th>`;
    }

    let bodyRows = '';
    for (let r = 0; r < 26; r++) {
      const rowHit = hasHit && r === activeKeyIdx;
      let tds = `<th class="${rowHit ? 'vt-axis-hit vt-axis-row' : ''}">${ALPHABET[r]}</th>`;
      for (let c = 0; c < 26; c++) {
        const ch = ALPHABET[(r + c) % 26];
        const colHit = hasHit && c === activePlainIdx;
        const isIntersection = rowHit && colHit;
        let cls = '';
        if (isIntersection) {
          cls = isDecrypt ? 'vt-cell-hit is-decrypt-hit' : 'vt-cell-hit';
        } else if (rowHit) {
          cls = 'vt-row-hit';
        } else if (colHit) {
          cls = 'vt-col-hit';
        }
        tds += `<td class="${cls}">${ch}</td>`;
      }
      bodyRows += `<tr>${tds}</tr>`;
    }

    return `
      <div class="vig-tableau-wrap" dir="ltr">
        <table class="vig-tableau" aria-label="26x26 Vigenere Tableau">
          <thead><tr>${headCols}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    `;
  }

  function renderVigenereStage(result, stepIdx, container) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';
    const activeIdx = stepIdx >= 0 ? Math.min(stepIdx, steps.rows.length - 1) : 0;
    const activeRow = steps.rows[activeIdx];

    let keyIdx = -1;
    let plainIdx = -1;
    if (activeRow && !activeRow.isSpace) {
      keyIdx = activeRow.keyVal;
      plainIdx = isEncrypt ? activeRow.inputVal : activeRow.resultVal;
    }

    const trackHtml = steps.rows
      .map((r, i) => {
        const isCurrent = i === activeIdx;
        const isDone = i < activeIdx || stepIdx === -1;
        const cls = isCurrent
          ? 'stream-col is-current is-clickable'
          : isDone
          ? 'stream-col is-done is-clickable'
          : 'stream-col is-pending is-clickable';
        return `
          <button type="button" class="${cls}" data-stage-seek="${i}" title="الخطوة ${i + 1}">
            <span class="sc-p">${r.isSpace ? '␣' : escapeHtml(r.inputChar)}</span>
            <span class="sc-k">${r.isSpace ? '·' : escapeHtml(r.keyChar)}</span>
            <span class="sc-c">${i <= activeIdx || stepIdx === -1 ? (r.isSpace ? '␣' : escapeHtml(r.outputChar)) : '·'}</span>
          </button>
        `;
      })
      .join('');

    const calloutText = activeRow.isSpace
      ? 'مسافة محفوظة'
      : isEncrypt
      ? `الصف K=${activeRow.keyChar}(${activeRow.keyVal}) ∩ العمود P=${activeRow.inputChar}(${activeRow.inputVal}) → ${activeRow.outputChar}(${activeRow.resultVal})`
      : `الصف K=${activeRow.keyChar}(${activeRow.keyVal}) → ابحث عن C=${activeRow.inputChar} → العمود P=${activeRow.outputChar}(${activeRow.resultVal})`;

    container.innerHTML = `
      <div class="stage-vertical-wrap">
        <div class="stage-active-callout">
          <span class="badge badge-info">جدول فيجنير التفاعلي 26×26 • الخطوة ${activeIdx + 1}/${steps.rows.length}</span>
          <span class="callout-eq" dir="ltr">${escapeHtml(calloutText)}</span>
        </div>

        <div class="stage-stream-wrap" dir="ltr">${trackHtml}</div>

        ${buildVigenereTableauHtml(keyIdx, plainIdx, steps.mode)}

        <div class="pf-legend">
          <span><span class="vt-legend-dot row"></span>صف المفتاح (Key Row)</span>
          <span><span class="vt-legend-dot col"></span>عمود النص الأصلي (Plain Col)</span>
          <span><span class="vt-legend-dot hit"></span>نقطة التقاطع (Ciphertext)</span>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-stage-seek]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-stage-seek'), 10);
        if (!Number.isNaN(idx)) Stage.seekTo(idx);
      });
    });
  }

  function renderAutokeyStage(result, stepIdx, container) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';
    const activeIdx = stepIdx >= 0 ? Math.min(stepIdx, steps.rows.length - 1) : steps.rows.length - 1;
    const activeRow = steps.rows[activeIdx];

    const trackHtml = steps.rows
      .map((r, i) => {
        const isCurrent = i === activeIdx;
        const isDone = i < activeIdx || stepIdx === -1;
        const cls = isCurrent
          ? 'stream-col is-current is-clickable'
          : isDone
          ? 'stream-col is-done is-clickable'
          : 'stream-col is-pending is-clickable';
        return `
          <button type="button" class="${cls}" data-stage-seek="${i}" title="الخطوة ${i + 1}">
            <span class="sc-p">${r.isSpace ? '␣' : escapeHtml(r.inputChar)}</span>
            <span class="sc-k ${r.isAuto ? 'is-auto-key' : ''}">${r.isSpace ? '·' : escapeHtml(r.keyChar)}</span>
            <span class="sc-c">${i <= activeIdx || stepIdx === -1 ? (r.isSpace ? '␣' : escapeHtml(r.outputChar)) : '·'}</span>
          </button>
        `;
      })
      .join('');

    const sourceTag = activeRow.isSpace
      ? 'مسافة محفوظة'
      : activeRow.isAuto
      ? 'مفتاح ذاتي (من النص الأصلي)'
      : 'مفتاح ابتدائي (Seed)';

    container.innerHTML = `
      <div class="stage-vertical-wrap">
        <div class="stage-active-callout">
          <span class="badge ${activeRow.isAuto ? 'badge-warning' : 'badge-info'}">${escapeHtml(sourceTag)}</span>
          <span class="callout-eq" dir="ltr">${
            activeRow.isSpace
              ? 'مسافة محفوظة'
              : `${activeRow.inputChar}(${activeRow.inputVal}) ${isEncrypt ? '+' : '-'} ${activeRow.keyChar}(${activeRow.keyVal}) mod 26 = ${activeRow.outputChar}(${activeRow.resultVal})`
          }</span>
        </div>

        <div class="stage-stream-wrap" dir="ltr">${trackHtml}</div>

        <div class="pf-legend">
          <span>الصف العلوي: النص (${isEncrypt ? 'P' : 'C'})</span>
          <span><span class="vt-legend-dot seed"></span>المفتاح الابتدائي (${escapeHtml(steps.seedKey)})</span>
          <span><span class="vt-legend-dot auto"></span>المفتاح الذاتي الملحق من النص الأصلي</span>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-stage-seek]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-stage-seek'), 10);
        if (!Number.isNaN(idx)) Stage.seekTo(idx);
      });
    });
  }

  function renderRowTranspositionStage(result, stepIdx, container) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';
    const activeIdx = stepIdx >= 0 ? Math.min(stepIdx, steps.columnSlices.length - 1) : steps.columnSlices.length - 1;
    const activeSlice = steps.columnSlices[activeIdx];

    // Columns already processed (keyNum 1 .. activeIdx+1)
    const doneColIndices = new Set(
      steps.columnSlices.slice(0, activeIdx).map((s) => s.colIdx)
    );

    const headCells = steps.keyDigits
      .map((kNum, cIdx) => {
        const isActiveCol = activeSlice && activeSlice.colIdx === cIdx;
        const isDoneCol = doneColIndices.has(cIdx);
        return `<th class="rt-key-head ${isActiveCol ? 'rt-col-active' : isDoneCol ? 'rt-col-done' : ''}">${kNum}</th>`;
      })
      .join('');

    const bodyRows = steps.grid
      .map((row, rIdx) => {
        const cells = row
          .map((ch, cIdx) => {
            const isActiveCol = activeSlice && activeSlice.colIdx === cIdx;
            const isDoneCol = doneColIndices.has(cIdx);
            const showChar = isEncrypt || isActiveCol || isDoneCol || stepIdx === -1;
            return `<td class="rt-cell ${isActiveCol ? 'rt-col-active' : isDoneCol ? 'rt-col-done' : ''}">${showChar ? escapeHtml(ch || '·') : '·'}</td>`;
          })
          .join('');
        return `<tr><td class="rt-row-label">R${rIdx + 1}</td>${cells}</tr>`;
      })
      .join('');

    const slicesRibbon = steps.columnSlices
      .map((sl, i) => {
        const cls =
          i === activeIdx
            ? 'ribbon-chip is-current is-clickable'
            : i < activeIdx || stepIdx === -1
            ? 'ribbon-chip is-done is-clickable'
            : 'ribbon-chip is-pending is-clickable';
        return `
          <button type="button" class="${cls}" data-stage-seek="${i}" title="العمود #${sl.keyNum}">
            <span class="rc-in">Col ${sl.keyNum}</span>
            <span class="rc-arrow">↓</span>
            <span class="rc-out">${i <= activeIdx || stepIdx === -1 ? escapeHtml(sl.text) : '···'}</span>
          </button>
        `;
      })
      .join('');

    const partialOut = isEncrypt
      ? steps.columnSlices
          .slice(0, activeIdx + 1)
          .map((s) => s.text)
          .join('')
      : result.output;

    container.innerHTML = `
      <div class="stage-vertical-wrap">
        <div class="stage-active-callout">
          <span class="badge badge-info">${isEncrypt ? `قراءة العمود رقم ${activeSlice.keyNum}` : `تعبئة العمود رقم ${activeSlice.keyNum}`} (${activeIdx + 1}/${steps.cols})</span>
          <span class="callout-eq" dir="ltr">${isEncrypt ? `Col ${activeSlice.keyNum}: ${escapeHtml(activeSlice.text)} → ${escapeHtml(partialOut)}` : `Col ${activeSlice.keyNum} ← ${escapeHtml(activeSlice.text)}`}</span>
        </div>

        <div class="rt-stage-wrap" dir="ltr">
          <table class="rt-table" aria-label="Row Transposition Matrix">
            <thead>
              <tr>
                <th class="rt-corner">Key</th>
                ${headCells}
              </tr>
            </thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>

        <div class="stage-ribbon-title">${isEncrypt ? 'ترتيب استخراج الأعمدة (من 1 إلى ' + steps.cols + '):' : 'توزيع مقاطع النص المشفر على الأعمدة:'}</div>
        <div class="stage-ribbon" dir="ltr">${slicesRibbon}</div>
      </div>
    `;

    container.querySelectorAll('[data-stage-seek]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-stage-seek'), 10);
        if (!Number.isNaN(idx)) Stage.seekTo(idx);
      });
    });
  }

  function renderKeyedLetterStage(result, stepIdx, container, isOTP) {
    const { steps } = result;
    const activeIdx = stepIdx >= 0 ? Math.min(stepIdx, steps.rows.length - 1) : steps.rows.length - 1;
    const activeRow = steps.rows[activeIdx];

    const trackHtml = steps.rows
      .map((r, i) => {
        const isCurrent = i === activeIdx;
        const isDone = i < activeIdx || stepIdx === -1;
        const cls = isCurrent
          ? 'stream-col is-current'
          : isDone
          ? 'stream-col is-done'
          : 'stream-col is-pending';
        return `
          <div class="${cls}">
            <span class="sc-p">${r.isSpace ? '␣' : escapeHtml(r.inputChar)}</span>
            <span class="sc-k ${isOTP && isDone && !r.isSpace ? 'is-burned' : ''}">${r.isSpace ? '·' : escapeHtml(r.keyChar)}</span>
            <span class="sc-c">${i <= activeIdx || stepIdx === -1 ? (r.isSpace ? '␣' : escapeHtml(r.outputChar)) : '·'}</span>
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="stage-vertical-wrap">
        <div class="stage-active-callout">
          <span class="badge badge-info">${isOTP ? 'شريط المفتاح لمرة واحدة' : 'ربط النص بالمفتاح المتكرر'}</span>
          <span class="callout-eq" dir="ltr">${
            activeRow.isSpace
              ? 'مسافة محفوظة'
              : `${activeRow.inputChar}(${activeRow.inputVal}) ${steps.mode === 'encrypt' ? '+' : '-'} ${activeRow.keyChar}(${activeRow.keyVal}) mod 26 = ${activeRow.outputChar}(${activeRow.resultVal})`
          }</span>
        </div>

        <div class="stage-stream-wrap" dir="ltr">${trackHtml}</div>

        <div class="pf-legend">
          <span>الصف العلوي: النص</span>
          <span>الصف الأوسط: ${isOTP ? 'المفتاح العشوائي (يُستهلك مرة واحدة)' : 'المفتاح المتكرر'}</span>
          <span>الصف السفلي: الناتج</span>
        </div>
      </div>
    `;
  }

  function renderMonoStage(result, stepIdx, container) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';
    const activeIdx = stepIdx >= 0 ? Math.min(stepIdx, steps.rows.length - 1) : steps.rows.length - 1;
    const activeRow = steps.rows[activeIdx];

    const activePlain = activeRow && !activeRow.isSpace ? (isEncrypt ? activeRow.inputChar : activeRow.outputChar) : null;

    const mapHtml = steps.mapping
      .map((m) => {
        const hit = m.plain === activePlain;
        return `
          <div class="mono-col ${hit ? 'is-hit' : ''}">
            <span class="mc-top">${m.plain}</span>
            <span class="mc-beam">${isEncrypt ? '↓' : '↑'}</span>
            <span class="mc-bot">${m.cipher}</span>
          </div>
        `;
      })
      .join('');

    const ribbonHtml = steps.rows
      .map((r, i) => {
        const cls =
          i === activeIdx
            ? 'ribbon-chip is-current'
            : i < activeIdx || stepIdx === -1
            ? 'ribbon-chip is-done'
            : 'ribbon-chip is-pending';
        return `
          <div class="${cls}">
            <span class="rc-in">${r.isSpace ? '␣' : escapeHtml(r.inputChar)}</span>
            <span class="rc-arrow">↓</span>
            <span class="rc-out">${i <= activeIdx || stepIdx === -1 ? (r.isSpace ? '␣' : escapeHtml(r.outputChar)) : '·'}</span>
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="stage-vertical-wrap">
        <div class="stage-active-callout">
          <span class="badge badge-info">خريطة الاستبدال الحية</span>
          <span class="callout-eq" dir="ltr">${activeRow.isSpace ? 'مسافة' : `${activeRow.inputChar} → ${activeRow.outputChar}`}</span>
        </div>
        <div class="mono-stage-strip" dir="ltr">${mapHtml}</div>
        <div class="stage-ribbon" dir="ltr">${ribbonHtml}</div>
      </div>
    `;
  }

  function renderHillStage(result, stepIdx, container) {
    const { steps } = result;
    const isEncrypt = steps.mode === 'encrypt';
    const activeIdx = stepIdx >= 0 ? Math.min(stepIdx, steps.blocks.length - 1) : 0;
    const b = steps.blocks[activeIdx];
    const m = steps.activeMatrix;

    const blocksRibbon = steps.blocks
      .map((blk, i) => {
        const cls =
          i === activeIdx
            ? 'ribbon-chip is-current'
            : i < activeIdx || stepIdx === -1
            ? 'ribbon-chip is-done'
            : 'ribbon-chip is-pending';
        return `
          <div class="${cls}">
            <span class="rc-in">${escapeHtml(blk.inChars.join(''))}</span>
            <span class="rc-arrow">→</span>
            <span class="rc-out">${i <= activeIdx || stepIdx === -1 ? escapeHtml(blk.outChars.join('')) : '··'}</span>
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="stage-vertical-wrap">
        <div class="stage-active-callout">
          <span class="badge badge-info">الكتلة #${b.index} من ${steps.blocks.length}</span>
          <span class="callout-eq" dir="ltr">${isEncrypt ? 'C = K · P mod 26' : 'P = K⁻¹ · C mod 26'}</span>
        </div>

        <div class="hill-stage-eq" dir="ltr">
          <div class="hill-stage-mat is-active-mat">
            <span class="hm-row1">${m[0][0]}</span><span class="hm-row1">${m[0][1]}</span>
            <span class="hm-row2">${m[1][0]}</span><span class="hm-row2">${m[1][1]}</span>
          </div>
          <span class="hill-op">×</span>
          <div class="hill-stage-vec">
            <span>${b.inVals[0]} <small>(${b.inChars[0]})</small></span>
            <span>${b.inVals[1]} <small>(${b.inChars[1]})</small></span>
          </div>
          <span class="hill-op">≡</span>
          <div class="hill-stage-vec is-out-vec">
            <span>${b.outVals[0]} <small>(${b.outChars[0]})</small></span>
            <span>${b.outVals[1]} <small>(${b.outChars[1]})</small></span>
          </div>
          <span class="hill-op">(mod 26)</span>
        </div>

        <div class="hill-eq-list">
          <div>Row 1: ${escapeHtml(b.eq1)} → <strong>${escapeHtml(b.outChars[0])}</strong></div>
          <div>Row 2: ${escapeHtml(b.eq2)} → <strong>${escapeHtml(b.outChars[1])}</strong></div>
        </div>

        <div class="stage-ribbon" dir="ltr">${blocksRibbon}</div>
      </div>
    `;
  }

  function buildAesMatrixHtml(grid, modeClass, extraInfo) {
    const isShift = modeClass === 'op-shiftrows';
    const isMix = modeClass === 'op-mixcolumns';
    const isSub = modeClass === 'op-subbytes';
    const beforeGrid = extraInfo && extraInfo.beforeGrid;
    const isDecrypt = extraInfo && extraInfo.isDecrypt;

    const rowsHtml = grid
      .map((row, rIdx) => {
        const shiftTag = isShift
          ? `<span class="aes-row-shift-tag" dir="ltr">${rIdx === 0 ? '0' : (isDecrypt ? '→ ' : '← ') + rIdx}</span>`
          : '';
        const cells = row
          .map((hex, cIdx) => {
            const colCls = isMix ? `aes-col-${cIdx}` : '';
            const shiftCls = isShift && rIdx > 0 ? `aes-shift-row-${rIdx}` : '';
            const subPair =
              isSub && beforeGrid
                ? `<small class="aes-sub-old">${escapeHtml(beforeGrid[rIdx][cIdx])}</small>`
                : '';
            return `<div class="aes-cell ${modeClass} ${colCls} ${shiftCls}">${subPair}<span>${escapeHtml(hex)}</span></div>`;
          })
          .join('');
        return `<div class="aes-matrix-row">${shiftTag}${cells}</div>`;
      })
      .join('');

    return `<div class="aes-matrix-4x4 ${modeClass}" dir="ltr">${rowsHtml}</div>`;
  }

  function renderAESStage(result, stepIdx, container) {
    const { steps } = result;
    const timeline = steps.timeline;
    const isDecrypt = steps.mode === 'decrypt';
    const activeIdx = stepIdx === -1 ? timeline.length - 1 : Math.min(stepIdx, timeline.length - 1);
    const cur = timeline[activeIdx];

    const ops = [
      { id: 'subbytes', label: isDecrypt ? 'InvSubBytes' : 'SubBytes' },
      { id: 'shiftrows', label: isDecrypt ? 'InvShiftRows' : 'ShiftRows' },
      { id: 'mixcolumns', label: isDecrypt ? 'InvMixColumns' : 'MixColumns' },
      { id: 'addroundkey', label: 'AddRoundKey' },
    ];

    const opPillsHtml = ops
      .map(
        (o) =>
          `<span class="aes-op-pill ${cur.op === o.id ? 'is-active' : ''} op-pill-${o.id}" dir="ltr">${o.label}</span>`
      )
      .join('<span class="bit-op">→</span>');

    // Quick jump buttons for Rounds 0..10
    const roundFirstIdx = {};
    timeline.forEach((item, idx) => {
      if (roundFirstIdx[item.round] === undefined) roundFirstIdx[item.round] = idx;
    });
    const roundList = isDecrypt
      ? [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
      : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const roundButtonsHtml = roundList
      .filter((r) => roundFirstIdx[r] !== undefined)
      .map(
        (r) =>
          `<button type="button" class="aes-round-btn ${cur.round === r ? 'is-active' : ''}" data-aes-jump="${roundFirstIdx[r]}" dir="ltr">R${r}</button>`
      )
      .join('');

    let visualBody = '';
    if (cur.op === 'addroundkey' && cur.roundKey) {
      visualBody = `
        <div class="aes-ark-layout" dir="ltr">
          <div class="aes-mat-block">
            <div class="aes-mat-label">State (قبل)</div>
            ${buildAesMatrixHtml(cur.beforeState, 'op-neutral')}
          </div>
          <div class="aes-big-op">⊕</div>
          <div class="aes-mat-block">
            <div class="aes-mat-label">Round Key K${cur.round}</div>
            ${buildAesMatrixHtml(cur.roundKey, 'op-roundkey')}
          </div>
          <div class="aes-big-op">=</div>
          <div class="aes-mat-block">
            <div class="aes-mat-label">State (بعد XOR)</div>
            ${buildAesMatrixHtml(cur.afterState, 'op-addroundkey')}
          </div>
        </div>
      `;
    } else {
      const opClass =
        cur.op === 'subbytes'
          ? 'op-subbytes'
          : cur.op === 'shiftrows'
          ? 'op-shiftrows'
          : cur.op === 'mixcolumns'
          ? 'op-mixcolumns'
          : 'op-neutral';

      visualBody = `
        <div class="aes-single-layout" dir="ltr">
          ${
            cur.op !== 'initial'
              ? `<div class="aes-mat-block">
                   <div class="aes-mat-label">مصفوفة الحالة (قبل)</div>
                   ${buildAesMatrixHtml(cur.beforeState, 'op-neutral')}
                 </div>
                 <div class="aes-big-op">→</div>`
              : ''
          }
          <div class="aes-mat-block">
            <div class="aes-mat-label">${escapeHtml(cur.opLabel)}</div>
            ${buildAesMatrixHtml(cur.afterState, opClass, { beforeGrid: cur.beforeState, isDecrypt })}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="stage-vertical-wrap">
        <div class="stage-active-callout">
          <span class="badge badge-info">${escapeHtml(cur.opLabel)}</span>
          <div class="aes-ops-strip">${opPillsHtml}</div>
        </div>
        <p class="stage-explain-text">${escapeHtml(cur.desc)}</p>

        <div class="aes-stage-board">
          ${visualBody}
        </div>

        <div class="aes-rounds-nav">
          <span class="field-hint">القفز السريع للجولة:</span>
          <div class="aes-rounds-pills" dir="ltr">${roundButtonsHtml}</div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-aes-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-aes-jump'), 10);
        if (!Number.isNaN(idx)) {
          Stage.seekTo(idx);
        }
      });
    });
  }

  const STAGE_RENDERERS = {
    caesar: renderCaesarStage,
    playfair: renderPlayfairStage,
    railfence: renderRailFenceStage,
    rowtransposition: renderRowTranspositionStage,
    sdes: renderSDESStage,
    aes_edu: renderAESStage,
    rsa: renderRSAStage,
    sha256: renderSHA256Stage,
    vigenere: renderVigenereStage,
    autokey: renderAutokeyStage,
    otp: (res, idx, el) => renderKeyedLetterStage(res, idx, el, true),
    monoalphabetic: renderMonoStage,
    hill: renderHillStage,
  };

  /* =========================================================================
   * 5. Message Vault: 60fps Text Scramble & Animated Lock Effect
   * ========================================================================= */

  let scrambleRafId = null;

  function animateVaultScramble(outputEl, finalText, isDecrypt) {
    if (!outputEl) return;
    if (scrambleRafId) {
      cancelAnimationFrame(scrambleRafId);
      scrambleRafId = null;
    }

    const reduced =
      CryptoLab.HomeFX &&
      typeof CryptoLab.HomeFX.prefersReducedMotion === 'function' &&
      CryptoLab.HomeFX.prefersReducedMotion();

    playSound('lock', isDecrypt);

    if (reduced || !finalText) {
      outputEl.textContent = finalText;
      return;
    }

    const glyphs = isDecrypt
      ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%&*!?ابتثجحخدذرزسشصضطظعغفقكلمنهوي'
      : 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    const chars = Array.from(finalText);
    const totalLen = chars.length;
    const duration = Math.min(310, Math.max(240, totalLen * 6));
    const start = performance.now();

    function frame(now) {
      const progress = Math.min(1, (now - start) / duration);
      const revealed = Math.floor(progress * totalLen);
      let display = '';

      for (let i = 0; i < totalLen; i++) {
        if (i < revealed || chars[i] === '\n' || chars[i] === ' ') {
          display += chars[i];
        } else {
          display += glyphs[(Math.floor(now / 35) + i * 7) % glyphs.length];
        }
      }

      outputEl.textContent = display;

      if (progress < 1) {
        scrambleRafId = requestAnimationFrame(frame);
      } else {
        outputEl.textContent = finalText;
        scrambleRafId = null;
      }
    }

    scrambleRafId = requestAnimationFrame(frame);
  }

  /* =========================================================================
   * 6. Public Stage Controller API
   * ========================================================================= */

  const Stage = {
    getStory(algoId) {
      return HISTORICAL_STORIES[algoId] || null;
    },

    mount(containerEl, onControlsChange) {
      stageState.containerEl = containerEl;
      stageState.controlsCallback = onControlsChange;
    },

    setAlgorithm(algoId) {
      stopTimer();
      stageState.algoId = algoId;
      stageState.result = null;
      stageState.stepIndex = -1;
      stageState.totalSteps = 0;
      renderCurrentFrame();
    },

    updateCaesarPreview(shift) {
      const clamped = Math.max(0, Math.min(25, parseInt(shift, 10) || 0));
      stageState.caesarPreviewShift = clamped;
      if (stageState.algoId === 'caesar' && !stageState.result) {
        renderCurrentFrame();
      }
    },

    loadResult(result, autoPlay) {
      stopTimer();
      stageState.algoId = result.algorithmId;
      stageState.result = result;
      stageState.totalSteps = getStepCount(result);

      if (autoPlay && stageState.totalSteps > 1 && result.algorithmId !== 'sha256') {
        stageState.stepIndex = 0;
        stageState.playing = true;
        playSound('step', 0);
        renderCurrentFrame();
        scheduleNextTick();
      } else {
        stageState.stepIndex = stageState.totalSteps > 0 ? stageState.totalSteps - 1 : -1;
        renderCurrentFrame();
      }
    },

    play() {
      if (!stageState.result || stageState.totalSteps <= 1) return;
      if (stageState.playing) return;
      if (stageState.stepIndex >= stageState.totalSteps - 1 || stageState.stepIndex < 0) {
        stageState.stepIndex = 0;
      }
      stageState.playing = true;
      playSound('step', stageState.stepIndex);
      renderCurrentFrame();
      scheduleNextTick();
    },

    pause() {
      stopTimer();
      notifyControls();
    },

    togglePlay() {
      if (stageState.playing) {
        this.pause();
      } else {
        this.play();
      }
    },

    nextStep() {
      if (!stageState.result || stageState.totalSteps === 0) return;
      stopTimer();
      if (stageState.stepIndex < stageState.totalSteps - 1) {
        stageState.stepIndex++;
      } else {
        stageState.stepIndex = 0;
      }
      playSound('step', stageState.stepIndex);
      renderCurrentFrame();
    },

    prevStep() {
      if (!stageState.result || stageState.totalSteps === 0) return;
      stopTimer();
      if (stageState.stepIndex > 0) {
        stageState.stepIndex--;
      } else {
        stageState.stepIndex = stageState.totalSteps - 1;
      }
      playSound('step', stageState.stepIndex);
      renderCurrentFrame();
    },

    reset() {
      if (!stageState.result) return;
      stopTimer();
      stageState.stepIndex = 0;
      playSound('tick');
      renderCurrentFrame();
    },

    seekTo(idx) {
      if (!stageState.result || stageState.totalSteps === 0) return;
      stopTimer();
      stageState.stepIndex = Math.max(0, Math.min(idx, stageState.totalSteps - 1));
      playSound('step', stageState.stepIndex);
      renderCurrentFrame();
    },

    setSpeed(mult) {
      stageState.speed = Number(mult) || 1;
      notifyControls();
    },

    refresh() {
      renderCurrentFrame();
    },

    buildVigenereTableauHtml,
    animateVaultScramble,
  };

  CryptoLab.Stage = Stage;
})(typeof window !== 'undefined' ? window : globalThis);
