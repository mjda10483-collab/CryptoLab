/**
 * CryptoLab — Codebreaker Interactive Challenge Game
 * --------------------------------------------------
 * Dynamically generates fresh cryptographic puzzles across 3 difficulty levels
 * (Beginner, Intermediate, Pro) using the live CryptoLab.Ciphers engine.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});

  const WORDS_SHORT = ['HELLO', 'WORLD', 'CRYPTO', 'CIPHER', 'SECRET', 'KEY', 'LOCK', 'CODE', 'SAFE', 'DATA', 'HASH', 'NODE', 'LAB'];
  const WORDS_MED = ['SECURITY', 'NETWORK', 'ATTACK', 'DEFENSE', 'MESSAGE', 'PYTHON', 'MATRIX', 'BINARY', 'PRIVATE', 'PUBLIC'];
  const VIG_KEYS = ['KEY', 'SUN', 'CAT', 'RED', 'ACE', 'BOX'];
  const PF_WORDS = ['HELP', 'CODE', 'SAFE', 'GOLD', 'LOCK', 'TIME'];
  const PF_KEYS = ['MONARCHY', 'CRYPTO', 'SECURITY'];

  const LEVEL_META = {
    beginner: {
      id: 'beginner',
      label: 'مبتدئ',
      points: 100,
      badge: 'success',
      desc: 'كسر شفرة قيصر بدون مفتاح، السياج المتعرج، والتعرّف على أنواع التشفير.',
    },
    intermediate: {
      id: 'intermediate',
      label: 'متوسط',
      points: 200,
      badge: 'warning',
      desc: 'فك شفرات فيجنير وبلايفير و OTP، واستنتاج المفاتيح ونقاط الضعف.',
    },
    pro: {
      id: 'pro',
      label: 'محترف',
      points: 350,
      badge: 'danger',
      desc: 'تحديات RSA و S-DES ومصفوفات هيل ومعيار AES-128 وتأثير الانهيار.',
    },
  };

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = copy[i];
      copy[i] = copy[j];
      copy[j] = t;
    }
    return copy;
  }

  function normalizeAns(s) {
    return String(s || '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, ' ');
  }

  /* =========================================================================
   * Procedural Challenge Generators
   * ========================================================================= */

  function makeBeginnerPool() {
    const C = CryptoLab.Ciphers;
    const w1 = pick(WORDS_SHORT.filter((w) => w.length >= 4));
    const k1 = randInt(2, 7);
    const c1 = C.get('caesar').encrypt(w1, String(k1)).output;

    const w2 = pick(WORDS_SHORT.filter((w) => w.length >= 4 && w !== w1));
    const k2 = randInt(1, 5);
    const c2 = C.get('caesar').encrypt(w2, String(k2)).output;

    const w3 = pick(['CRYPTO', 'CIPHER', 'SECRET', 'BINARY', 'SECURE']);
    const c3 = C.get('railfence').encrypt(w3, '2').output;

    return [
      {
        type: 'text',
        tag: 'كسر قيصر بدون مفتاح',
        prompt: 'اعترضنا رسالة مشفرة بشفرة قيصر (Caesar Cipher) دون معرفة مقدار الإزاحة. اكسر الشيفرة واكتب الكلمة الأصلية بالإنجليزية:',
        artifact: c1,
        answer: w1,
        placeholder: 'اكتب الكلمة الأصلية بالإنجليزية...',
        hint: `مقدار الإزاحة المستخدم هو K = ${k1} (اطرح ${k1} من كل حرف).`,
        explanation: `بإزاحة كل حرف للخلف بمقدار K = ${k1} تتحول ${c1} إلى الكلمة الأصلية ${w1}.`,
      },
      {
        type: 'text',
        tag: 'فك شفرة قيصر',
        prompt: `فك تشفير النص التالي المشفّر بشفرة قيصر مع العلم أن مقدار الإزاحة K = ${k2}:`,
        artifact: c2,
        answer: w2,
        placeholder: 'النص الأصلي...',
        hint: `الحرف الأول ${c2[0]} بعد طرح ${k2} يصبح ${w2[0]}.`,
        explanation: `بتطبيق المعادلة P = (C - ${k2}) mod 26 نحصل على ${w2}.`,
      },
      {
        type: 'text',
        tag: 'شفرة السياج المتعرج',
        prompt: 'فك تشفير الكلمة التالية المشفّرة بـ Rail Fence باستخدام صفّين فقط (Rails = 2):',
        artifact: c3,
        answer: w3,
        placeholder: 'الكلمة الأصلية...',
        hint: `اقسم النص إلى نصفين (الصف 1: ${c3.slice(0, Math.ceil(c3.length / 2))}، الصف 2: ${c3.slice(Math.ceil(c3.length / 2))}) ثم اقرأ حرفاً من الأول وحرفاً من الثاني بالتناوب.`,
        explanation: `بقراءة الحروف بالتناوب بين الصف الأول والصف الثاني نستعيد ${w3}.`,
      },
      {
        type: 'choice',
        tag: 'اكتشف نوع التشفير',
        prompt: 'ظهر أمامك هذا الناتج المكوّن من 64 خانة ست عشرية (Hex) ولا يمكن فك تشفيره لاستعادة النص الأصلي. ما الخوارزمية المستخدمة؟',
        artifact: '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
        choices: ['SHA-256 (دالة تجزئة)', 'Caesar Cipher', 'Rail Fence', 'Playfair Cipher'],
        answer: 'SHA-256 (دالة تجزئة)',
        hint: 'تنتج بصمة ثابتة بطول 256 بت (64 خانة Hex) وهي عملية أحادية الاتجاه.',
        explanation: 'SHA-256 تنتج دائماً بصمة بطول 256 بت (64 خانة ست عشرية) ولا يمكن عكسها.',
      },
      {
        type: 'choice',
        tag: 'أمن المعلومات الأساسي',
        prompt: 'لماذا تُعد شفرة قيصر (Caesar Cipher) ضعيفة جداً وسهلة الكسر خلال ثوانٍ؟',
        artifact: 'KeySpace = 25',
        choices: [
          'لأن عدد المفاتيح الممكنة 25 فقط (سهلة لـ Brute Force)',
          'لأنها تستخدم مصفوفة 4×4',
          'لأنها تعتمد على الأعداد الأولية الكبيرة',
          'لأنها تغيّر طول الرسالة عشوائياً',
        ],
        answer: 'لأن عدد المفاتيح الممكنة 25 فقط (سهلة لـ Brute Force)',
        hint: 'تذكّر عدد أحرف الأبجدية الإنجليزية عند تجربة كل الإزاحات الممكنة.',
        explanation: 'يوجد 25 إزاحة فعالة فقط، ما يجعل هجوم القوة الغاشمة (Brute Force) فورياً.',
      },
    ];
  }

  function makeIntermediatePool() {
    const C = CryptoLab.Ciphers;

    // 1. Vigenere decrypt
    const vw = pick(['CODE', 'DATA', 'SAFE', 'LOCK', 'MATH']);
    const vk = pick(VIG_KEYS);
    const vc = C.get('vigenere').encrypt(vw, vk).output;

    // 2. Find Caesar Shift Key
    const cw = pick(WORDS_MED);
    const ck = randInt(3, 19);
    const cc = C.get('caesar').encrypt(cw, String(ck)).output;

    // 3. Playfair encrypt/decrypt
    const pw = pick(PF_WORDS);
    const pk = pick(PF_KEYS);
    const pc = C.get('playfair').encrypt(pw, pk).output;

    // 4. OTP decrypt
    const ow = pick(['ACE', 'KEY', 'NET', 'LAB', 'BIT']);
    const ok = pick(['XMC', 'QRT', 'PLM', 'ZAK']);
    const oc = C.get('otp').encrypt(ow, ok).output;

    return [
      {
        type: 'text',
        tag: 'فك شفرة فيجنير',
        prompt: `فك تشفير النص التالي المشفّر بشفرة فيجنير (Vigenère) باستخدام الكلمة المفتاحية "${vk}":`,
        artifact: `${vc}   (Key: ${vk})`,
        answer: vw,
        placeholder: 'الكلمة الأصلية...',
        hint: `اطرح قيمة كل حرف من المفتاح المتكرر ${vk} من الحرف المقابل في ${vc} بتطبيق mod 26. الحرف الأول هو ${vw[0]}.`,
        explanation: `بتطبيق Pi = (Ci - Ki + 26) mod 26 مع المفتاح ${vk} نحصل على ${vw}.`,
      },
      {
        type: 'text',
        tag: 'استنتاج مفتاح قيصر',
        prompt: `تشفّرت الكلمة ${cw} لتصبح ${cc} باستخدام شفرة قيصر. ما قيمة مفتاح الإزاحة K (رقم بين 1 و 25)؟`,
        artifact: `${cw}  →  ${cc}`,
        answer: String(ck),
        placeholder: 'أدخل الرقم K فقط...',
        hint: `احسب الفرق بين الحرف الأول ${cc[0]} و ${cw[0]} بتطبيق mod 26.`,
        explanation: `الفرق بين ${cc[0]} و ${cw[0]} في الأبجدية يساوي ${ck}، إذن K = ${ck}.`,
      },
      {
        type: 'text',
        tag: 'تحدي بلايفير (Playfair)',
        prompt: `شفّر الكلمة "${pw}" باستخدام شفرة بلايفير (Playfair) والمفتاح "${pk}" (يمكنك بناء مصفوفة 5×5 أو الاستعانة بفهم القواعد):`,
        artifact: `Plain: ${pw}  |  Key: ${pk}`,
        answer: pc,
        placeholder: 'الناتج المشفر (4 حروف)...',
        hint: `الزوج الأول ${pw.slice(0, 2)} يُشفر إلى ${pc.slice(0, 2)}.`,
        explanation: `باستخدام مصفوفة 5×5 للمفتاح ${pk} وتطبيق قواعد الصف والعمود والمستطيل يصبح الناتج ${pc}.`,
      },
      {
        type: 'text',
        tag: 'لوحة المرة الواحدة (OTP)',
        prompt: `فك تشفير النص التالي المشفّر بـ One-Time Pad مع المفتاح "${ok}":`,
        artifact: `Cipher: ${oc}  |  Pad: ${ok}`,
        answer: ow,
        placeholder: 'النص الأصلي (3 حروف)...',
        hint: `طبّق (Ci - Ki + 26) mod 26 لكل حرف. الحرف الأول هو ${ow[0]}.`,
        explanation: `بطرح المفتاح ${ok} من ${oc} في mod 26 نستعيد النص الأصلي ${ow}.`,
      },
      {
        type: 'choice',
        tag: 'تحليل نقاط الضعف',
        prompt: 'أي من الهجمات التالية يُعد نقطة الضعف الرئيسية لشفرة هيل (Hill Cipher)؟',
        artifact: 'C = K · P (mod 26)',
        choices: [
          'هجوم النص الأصلي المعروف (Known-plaintext Attack)',
          'هجوم القوة الغاشمة على 25 مفتاحاً فقط',
          'هجوم جداول قوس قزح (Rainbow Tables)',
          'تحليل تكرار الحرف الواحد فقط',
        ],
        answer: 'هجوم النص الأصلي المعروف (Known-plaintext Attack)',
        hint: 'تذكّر أن Hill خطية ويمكن حل معادلاتها الخطية إذا عُرف زوجان من النص الأصلي والمشفر.',
        explanation: 'شفرة هيل قوية ضد هجوم النص المشفر فقط لكنها ضعيفة جداً ضد Known-plaintext لأنها نظام معادلات خطية.',
      },
    ];
  }

  function makeProPool() {
    const C = CryptoLab.Ciphers;

    // 1. Small RSA Encryption Challenge
    const rsaCases = [
      { p: 5, q: 11, e: 3, m: 4 },
      { p: 5, q: 7, e: 5, m: 3 },
      { p: 3, q: 11, e: 3, m: 5 },
      { p: 7, q: 11, e: 7, m: 2 },
    ];
    const rc = pick(rsaCases);
    const rsaRes = C.get('rsa').encrypt(String(rc.m), `${rc.p},${rc.q},${rc.e}`);
    const rsaKey = rsaRes.steps.keyInfo;

    // 2. S-DES Key K1 or Ciphertext Challenge
    const sdesCases = [
      { p: '10100110', k: '1100101001' },
      { p: '10111101', k: '1010000010' },
      { p: '01110010', k: '1010000010' },
    ];
    const sc = pick(sdesCases);
    const sdesRes = C.get('sdes').encrypt(sc.p, sc.k);

    // 3. Hill 2x2 Invertibility Challenge
    const validMat = pick(['[3, 3 ; 2, 5]', '[5, 8 ; 17, 3]', '[7, 8 ; 11, 11]']);
    const invalidMats = shuffle(['[2, 4 ; 1, 2]', '[4, 2 ; 6, 8]', '[13, 0 ; 0, 1]', '[6, 2 ; 4, 2]']).slice(0, 3);
    const hillChoices = shuffle([validMat, ...invalidMats]);

    return [
      {
        type: 'text',
        tag: 'حساب RSA الدقيق',
        prompt: `في خوارزمية RSA، إذا كان p = ${rc.p} و q = ${rc.q} والأس العام e = ${rc.e}، فما ناتج تشفير الرقم M = ${rc.m} عبر C = M^e mod n؟`,
        artifact: `p=${rc.p}, q=${rc.q} ⇒ n=${rsaKey.n}, e=${rc.e}, M=${rc.m}`,
        answer: rsaRes.output,
        placeholder: 'أدخل القيمة العددية لـ C...',
        hint: `احسب ${rc.m}^${rc.e} = ${Math.pow(rc.m, rc.e)} ثم خذ باقي القسمة على n = ${rsaKey.n}.`,
        explanation: `لأن n = ${rc.p} × ${rc.q} = ${rsaKey.n} فإن C = ${rc.m}^${rc.e} mod ${rsaKey.n} = ${rsaRes.output}.`,
      },
      {
        type: 'text',
        tag: 'تحدي S-DES (8-bit)',
        prompt: `باستخدام معيار S-DES القياسي، ما ناتج التشفير الثنائي (8 بت) للكتلة ${sc.p} بالمفتاح ${sc.k}؟ (تلميح: يمكنك التحقق عبر المختبر التعليمي!)`,
        artifact: `P = ${sc.p}  |  Key = ${sc.k}`,
        answer: sdesRes.output,
        placeholder: 'أدخل 8 بت ثنائية مثل 00011001...',
        hint: `المفتاح الفرعي الأول K1 = ${sdesRes.steps.keySchedule.k1} والمفتاح الثاني K2 = ${sdesRes.steps.keySchedule.k2}، ويبدأ الناتج بـ ${sdesRes.output.slice(0, 4)}....`,
        explanation: `بعد تطبيق IP و fK(K1) و SW و fK(K2) و IP⁻¹ نحصل على الناتج الثنائي ${sdesRes.output}.`,
      },
      {
        type: 'choice',
        tag: 'جبر مصفوفات هيل (Hill 2×2)',
        prompt: 'أي مصفوفة 2×2 من الآتي قابلة للعكس في mod 26 وتصلح كمفتاح لشفرة هيل؟',
        artifact: 'شرط القابلية للعكس: gcd(det(K), 26) = 1',
        choices: hillChoices,
        answer: validMat,
        hint: 'احسب المحدد ad - bc؛ يجب ألا يكون زوجياً وألا يقبل القسمة على 13 وألا يساوي صفراً.',
        explanation: `المصفوفة ${validMat} هي الوحيدة التي يكون محددها أولياً نسبياً مع 26 (gcd(det, 26) = 1).`,
      },
      {
        type: 'choice',
        tag: 'معمارية AES-128',
        prompt: 'في معيار AES-128 (المكوّن من 10 جولات)، أي عملية تُستثنى في الجولة العاشرة الأخيرة؟',
        artifact: 'AES-128 • Round 10 (Final Round)',
        choices: ['MixColumns', 'SubBytes', 'ShiftRows', 'AddRoundKey'],
        answer: 'MixColumns',
        hint: 'تُطبق في الجولات 1 إلى 9 فقط، وتُحذف في الجولة الأخيرة للحفاظ على تماثل التشفير وفك التشفير.',
        explanation: 'في الجولة العاشرة من AES-128 تُنفذ SubBytes ثم ShiftRows ثم AddRoundKey فقط بدون MixColumns.',
      },
      {
        type: 'choice',
        tag: 'تأثير الانهيار (SHA-256)',
        prompt: 'عند تغيير حرف واحد فقط في رسالة مدخلة إلى دالة SHA-256 (مثل Hello إلى hello)، كم تبلغ نسبة البتات المتغيرة تقريباً في البصمة الناتجة؟',
        artifact: 'Avalanche Effect • 256 bits',
        choices: ['قرابة 50% من البتات', 'أقل من 5% من البتات', 'بت واحد فقط', '100% من البتات دائماً'],
        answer: 'قرابة 50% من البتات',
        hint: 'تذكّر خاصية تأثير الانهيار (Avalanche Effect) المثالية في دوال التجزئة التشفيرية.',
        explanation: 'تغيّر البصمة نحو 50% من البتات عشوائياً بحيث لا يمكن استنتاج أي علاقة بين المدخل والمخرج.',
      },
    ];
  }

  /* =========================================================================
   * Game Controller & UI Renderer
   * ========================================================================= */

  const gameState = {
    level: 'beginner',
    questions: [],
    currentIndex: 0,
    score: 0,
    streak: 0,
    correctCount: 0,
    hintUsed: false,
    answered: false,
    bestScore: 0,
    containerEl: null,
  };

  try {
    const savedBest = parseInt(localStorage.getItem('cryptolab-best-score') || '0', 10);
    if (!Number.isNaN(savedBest)) gameState.bestScore = savedBest;
  } catch (_) {}

  function saveBestScore() {
    if (gameState.score > gameState.bestScore) {
      gameState.bestScore = gameState.score;
      try {
        localStorage.setItem('cryptolab-best-score', String(gameState.bestScore));
      } catch (_) {}
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function playFx(name) {
    if (CryptoLab.Sound && typeof CryptoLab.Sound[name] === 'function') {
      CryptoLab.Sound[name]();
    }
  }

  function buildRoundQuestions(level) {
    if (level === 'intermediate') return shuffle(makeIntermediatePool());
    if (level === 'pro') return shuffle(makeProPool());
    return shuffle(makeBeginnerPool());
  }

  function spawnConfetti(hostEl) {
    if (!hostEl) return;
    const burst = document.createElement('div');
    burst.className = 'confetti-burst';
    const colors = ['#6366f1', '#22d3ee', '#34d399', '#fbbf24', '#f472b6', '#a78bfa'];
    for (let i = 0; i < 28; i++) {
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--tx', `${Math.round((Math.random() - 0.5) * 320)}px`);
      p.style.setProperty('--ty', `${Math.round(-80 - Math.random() * 180)}px`);
      p.style.setProperty('--rot', `${Math.round(Math.random() * 540)}deg`);
      burst.appendChild(p);
    }
    hostEl.appendChild(burst);
    setTimeout(() => burst.remove(), 1100);
  }

  function tr(key, params, fallback) {
    if (CryptoLab.I18n && typeof CryptoLab.I18n.t === 'function') {
      const val = CryptoLab.I18n.t(key, params);
      if (val && val !== key) return val;
    }
    return fallback || key;
  }

  function getLevelLabel(id) {
    if (id === 'intermediate') return tr('gameLevelIntermediate', null, LEVEL_META.intermediate.label);
    if (id === 'pro') return tr('gameLevelPro', null, LEVEL_META.pro.label);
    return tr('gameLevelBeginner', null, LEVEL_META.beginner.label);
  }

  function renderGameUI() {
    const root = gameState.containerEl;
    if (!root) return;

    const meta = LEVEL_META[gameState.level];
    const total = gameState.questions.length;
    const isFinished = gameState.currentIndex >= total;

    const levelTabsHtml = Object.values(LEVEL_META)
      .map(
        (lv) => `
        <button
          type="button"
          class="game-level-btn ${lv.id === gameState.level ? 'active' : ''}"
          data-game-level="${lv.id}"
        >
          <span>${escapeHtml(getLevelLabel(lv.id))}</span>
          <small dir="ltr">+${lv.points}</small>
        </button>
      `
      )
      .join('');

    let bodyHtml = '';

    if (isFinished) {
      const accuracy = total ? Math.round((gameState.correctCount / total) * 100) : 0;
      const rank =
        accuracy >= 80
          ? tr('rankExpert', null, 'خبير أمن سيبراني 🏆')
          : accuracy >= 60
          ? tr('rankAnalyst', null, 'محلل شيفرات بارع 🛡️')
          : tr('rankExplorer', null, 'مغامر تشفير واعد 🔐');

      bodyHtml = `
        <div class="game-progress-wrap">
          <div id="gameProgressTrack" class="duo-progress-track" dir="ltr" aria-hidden="true"></div>
        </div>
        <div class="game-summary-card">
          <div class="game-trophy" aria-hidden="true">🏆</div>
          <h2>${escapeHtml(tr('gameRoundEnded', { r: rank }, `انتهت الجولة — ${rank}`))}</h2>
          <p>${escapeHtml(tr('gameRoundSummaryDesc', { l: getLevelLabel(meta.id) }, `أكملت جميع تحديات مستوى ${meta.label} بنجاح!`))}</p>
          <div class="avalanche-metrics">
            <div class="metric-box">
              <div class="metric-value" dir="ltr">${gameState.score}</div>
              <div class="metric-label">${escapeHtml(tr('gameRoundScore', null, 'نقاط الجولة'))}</div>
            </div>
            <div class="metric-box">
              <div class="metric-value" dir="ltr">${gameState.correctCount} / ${total}</div>
              <div class="metric-label">${escapeHtml(tr('gameCorrectAnswers', { p: accuracy }, `الإجابات الصحيحة (${accuracy}%)`))}</div>
            </div>
            <div class="metric-box">
              <div class="metric-value" dir="ltr">${gameState.bestScore}</div>
              <div class="metric-label">${escapeHtml(tr('gameBestScoreLabel', null, 'أعلى رصيد مسجل'))}</div>
            </div>
          </div>
          <div class="game-summary-actions">
            <button type="button" id="gameReplayBtn" class="btn btn-accent btn-lg">
              <span>${escapeHtml(tr('gameReplayBtn', null, 'جولة جديدة بتحديات متجددة ↻'))}</span>
            </button>
          </div>
        </div>
      `;
    } else {
      const q = gameState.questions[gameState.currentIndex];
      const progressPct = Math.round(((gameState.currentIndex + (gameState.answered ? 1 : 0)) / total) * 100);

      const answerInputHtml =
        q.type === 'choice'
          ? `<div class="game-choices-grid">
               ${q.choices
                 .map(
                   (ch) => `
                   <button type="button" class="game-choice-btn" data-choice="${escapeHtml(ch)}" ${gameState.answered ? 'disabled' : ''}>
                     ${escapeHtml(ch)}
                   </button>
                 `
                 )
                 .join('')}
             </div>`
          : `<div class="game-text-answer-row">
               <input
                 type="text"
                 id="gameAnswerInput"
                 class="input-control mono-input"
                 dir="ltr"
                 autocomplete="off"
                 spellcheck="false"
                 placeholder="${escapeHtml(q.placeholder || '...')}"
                 ${gameState.answered ? 'disabled' : ''}
               />
               <button type="button" id="gameSubmitBtn" class="btn btn-primary" ${gameState.answered ? 'disabled' : ''}>
                 ${escapeHtml(tr('gameCheckAnswer', null, 'تحقق من الإجابة ✓'))}
               </button>
             </div>`;

      bodyHtml = `
        <div class="game-progress-wrap">
          <div class="game-progress-head">
            <span class="badge badge-${meta.badge}">${escapeHtml(q.tag)}</span>
            <span class="field-hint">${escapeHtml(tr('gameChallengeOf', { i: gameState.currentIndex + 1, t: total }, `التحدي ${gameState.currentIndex + 1} من ${total}`))}</span>
          </div>
          <div id="gameProgressTrack" class="duo-progress-track" dir="ltr" aria-hidden="true"></div>
        </div>

        <div class="game-question-card" id="gameQuestionCard">
          <p class="game-prompt">${escapeHtml(q.prompt)}</p>
          <div class="game-artifact" dir="ltr">${escapeHtml(q.artifact)}</div>

          ${answerInputHtml}

          <div class="game-toolbar">
            <button type="button" id="gameHintBtn" class="btn btn-ghost btn-sm" ${gameState.hintUsed || gameState.answered ? 'disabled' : ''}>
              ${escapeHtml(tr('gameHintBtn', null, '💡 تلميح (-25 نقطة)'))}
            </button>
            <button type="button" id="gameSkipBtn" class="btn btn-ghost btn-sm" ${gameState.answered ? 'disabled' : ''}>
              ${escapeHtml(tr('gameSkipBtn', null, 'إظهار الحل وتخطي'))}
            </button>
          </div>

          <div id="gameHintBox" class="game-hint-box ${gameState.hintUsed ? '' : 'hidden'}">
            <strong>${escapeHtml(tr('gameHintPrefix', null, '💡 تلميح:'))}</strong> ${escapeHtml(q.hint)}
          </div>

          <div id="gameFeedbackBox" class="game-feedback hidden"></div>
        </div>
      `;
    }

    root.innerHTML = `
      <div class="game-top-bar">
        <div class="game-levels">${levelTabsHtml}</div>
        <div class="game-stats">
          <div class="game-stat-pill"><span>${escapeHtml(tr('gameScore', null, 'النقاط:'))}</span> <strong dir="ltr">${gameState.score}</strong></div>
          <div class="game-stat-pill"><span>${escapeHtml(tr('gameStreak', null, 'السلسلة 🔥:'))}</span> <strong dir="ltr">${gameState.streak}</strong></div>
          <div class="game-stat-pill"><span>${escapeHtml(tr('gameBest', null, 'الأعلى 🏆:'))}</span> <strong dir="ltr">${gameState.bestScore}</strong></div>
        </div>
      </div>
      <div class="game-level-desc">${escapeHtml(meta.desc)}</div>
      ${bodyHtml}
    `;

    // Update Duolingo-style calm progress stickman on Codebreaker track
    const gTrack = root.querySelector('#gameProgressTrack');
    if (gTrack && CryptoLab.Companion && typeof CryptoLab.Companion.updateProgressWalker === 'function') {
      const doneSteps = isFinished ? total : gameState.currentIndex + (gameState.answered ? 1 : 0);
      CryptoLab.Companion.updateProgressWalker(gTrack, doneSteps, total + 1, { celebrate: isFinished });
    }

    // Bind events inside rendered game
    root.querySelectorAll('[data-game-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lv = btn.getAttribute('data-game-level');
        startLevel(lv);
      });
    });

    if (isFinished) {
      const replayBtn = root.querySelector('#gameReplayBtn');
      if (replayBtn) {
        replayBtn.addEventListener('click', () => startLevel(gameState.level));
      }
      return;
    }

    const q = gameState.questions[gameState.currentIndex];
    const hintBtn = root.querySelector('#gameHintBtn');
    const skipBtn = root.querySelector('#gameSkipBtn');

    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        gameState.hintUsed = true;
        playFx('tick');
        const box = root.querySelector('#gameHintBox');
        if (box) box.classList.remove('hidden');
        hintBtn.disabled = true;
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        handleAnswer(null, true);
      });
    }

    if (q.type === 'choice') {
      root.querySelectorAll('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          handleAnswer(btn.getAttribute('data-choice'), false);
        });
      });
    } else {
      const input = root.querySelector('#gameAnswerInput');
      const submit = root.querySelector('#gameSubmitBtn');
      if (submit && input) {
        submit.addEventListener('click', () => handleAnswer(input.value, false));
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleAnswer(input.value, false);
          }
        });
      }
    }
  }

  function handleAnswer(userValue, skipped) {
    if (gameState.answered) return;
    const root = gameState.containerEl;
    const q = gameState.questions[gameState.currentIndex];
    const meta = LEVEL_META[gameState.level];

    if (!skipped && (!userValue || !userValue.trim())) {
      playFx('error');
      return;
    }

    gameState.answered = true;
    const isCorrect = !skipped && normalizeAns(userValue) === normalizeAns(q.answer);

    let earned = 0;
    if (isCorrect) {
      earned = Math.max(25, meta.points - (gameState.hintUsed ? 25 : 0) + gameState.streak * 20);
      gameState.score += earned;
      gameState.streak += 1;
      gameState.correctCount += 1;
      saveBestScore();
      if (CryptoLab.Profile && typeof CryptoLab.Profile.recordChallengeSolved === 'function') {
        CryptoLab.Profile.recordChallengeSolved();
      }
      playFx('celebrate');
      spawnConfetti(root.querySelector('#gameQuestionCard'));
    } else {
      gameState.streak = 0;
      playFx('error');
    }

    // Disable inputs & show feedback with Next button
    root.querySelectorAll('button[data-choice], #gameAnswerInput, #gameSubmitBtn, #gameHintBtn, #gameSkipBtn').forEach((el) => {
      el.disabled = true;
    });

    if (q.type === 'choice') {
      root.querySelectorAll('button[data-choice]').forEach((btn) => {
        const val = btn.getAttribute('data-choice');
        if (normalizeAns(val) === normalizeAns(q.answer)) {
          btn.classList.add('is-correct');
        } else if (!skipped && normalizeAns(val) === normalizeAns(userValue)) {
          btn.classList.add('is-wrong');
        }
      });
    }

    // Refresh score pills & advance Duolingo progress stickman by one smooth step
    const statsPills = root.querySelectorAll('.game-stat-pill strong');
    if (statsPills[0]) statsPills[0].textContent = String(gameState.score);
    if (statsPills[1]) statsPills[1].textContent = String(gameState.streak);
    if (statsPills[2]) statsPills[2].textContent = String(gameState.bestScore);

    const gTrack = root.querySelector('#gameProgressTrack');
    if (gTrack && CryptoLab.Companion && typeof CryptoLab.Companion.updateProgressWalker === 'function') {
      const total = gameState.questions.length;
      const doneSteps = gameState.currentIndex + 1;
      CryptoLab.Companion.updateProgressWalker(gTrack, doneSteps, total + 1, { celebrate: isCorrect && doneSteps >= total });
    }

    const fb = root.querySelector('#gameFeedbackBox');
    if (fb) {
      const isLast = gameState.currentIndex + 1 >= gameState.questions.length;
      fb.className = `game-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`;
      fb.innerHTML = `
        <div class="game-feedback-body">
          <strong>${
            isCorrect
              ? escapeHtml(tr('gameCorrectMsg', { p: earned }, `إجابة صحيحة! +${earned} نقطة 🎉`))
              : skipped
              ? escapeHtml(tr('gameSkippedMsg', { a: q.answer }, `تم إظهار الحل: ${q.answer}`))
              : escapeHtml(tr('gameWrongMsg', { a: q.answer }, `إجابة غير صحيحة — الحل الصحيح هو: ${q.answer}`))
          }</strong>
          <p>${escapeHtml(q.explanation)}</p>
        </div>
        <button type="button" id="gameNextBtn" class="btn btn-primary btn-sm">
          ${escapeHtml(isLast ? tr('gameFinishBtn', null, 'عرض النتيجة النهائية 🏆') : tr('gameNextBtn', null, 'التحدي التالي ←'))}
        </button>
      `;

      const nextBtn = fb.querySelector('#gameNextBtn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          gameState.currentIndex += 1;
          gameState.hintUsed = false;
          gameState.answered = false;
          playFx('tick');
          renderGameUI();
        });
      }
    }
  }

  function startLevel(level) {
    gameState.level = LEVEL_META[level] ? level : 'beginner';
    gameState.questions = buildRoundQuestions(gameState.level);
    gameState.currentIndex = 0;
    gameState.score = 0;
    gameState.streak = 0;
    gameState.correctCount = 0;
    gameState.hintUsed = false;
    gameState.answered = false;
    playFx('tick');
    renderGameUI();
  }

  const Game = {
    mount(containerEl) {
      gameState.containerEl = containerEl;
      startLevel('beginner');
    },
    startLevel,
    refreshLanguage() {
      if (gameState.containerEl && gameState.questions.length > 0) {
        renderGameUI();
      }
    },
    getLevels() {
      return LEVEL_META;
    },
    // Exposed for automated verification
    _generateSamplePools() {
      return {
        beginner: makeBeginnerPool(),
        intermediate: makeIntermediatePool(),
        pro: makeProPool(),
      };
    },
  };

  CryptoLab.Game = Game;
})(typeof window !== 'undefined' ? window : globalThis);
