/**
 * CryptoLab — Cryptanalysis Hub Engine
 * ----------------------------------------------------------------------------
 * Powers Tabs 1 & 2 of the Cryptanalysis Hub:
 *  1. Automatic Caesar Brute Force + Interactive Professor Guided Walkthrough
 *     (Official lecture example: GCUA VQ DTGCM -> EASY TO BREAK, K = 2)
 *  2. Interactive Frequency Analysis + Live Comparison Bar Chart (Cipher vs EN)
 *     + Professor Guided Walkthrough + Live Manual Substitution Workbench
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  // Standard English letter frequencies (%)
  const EN_FREQ = {
    E: 12.7, T: 9.1, A: 8.2, O: 7.5, I: 7.0, N: 6.7, S: 6.3, H: 6.1, R: 6.0,
    D: 4.3, L: 4.0, C: 2.8, U: 2.8, M: 2.4, W: 2.4, F: 2.2, G: 2.0, Y: 2.0,
    P: 1.9, B: 1.5, V: 1.0, K: 0.8, J: 0.15, X: 0.15, Q: 0.1, Z: 0.07,
  };

  const EN_ORDER = Object.keys(EN_FREQ).sort((a, b) => EN_FREQ[b] - EN_FREQ[a]);

  // High-signal English words for automatic Caesar plaintext detection
  const COMMON_WORDS = new Set([
    'THE', 'BE', 'TO', 'OF', 'AND', 'A', 'IN', 'THAT', 'HAVE', 'IT', 'FOR', 'NOT', 'ON',
    'WITH', 'HE', 'AS', 'YOU', 'DO', 'AT', 'THIS', 'BUT', 'HIS', 'BY', 'FROM', 'THEY',
    'WE', 'SAY', 'HER', 'SHE', 'OR', 'AN', 'WILL', 'MY', 'ONE', 'ALL', 'WOULD', 'THERE',
    'THEIR', 'WHAT', 'SO', 'UP', 'OUT', 'IF', 'ABOUT', 'WHO', 'GET', 'WHICH', 'GO', 'ME',
    'EASY', 'BREAK', 'MEET', 'AFTER', 'TOGA', 'PARTY', 'SECRET', 'ATTACK', 'DAWN',
    'HELLO', 'WORLD', 'CIPHER', 'CODE', 'KEY', 'MESSAGE', 'CRYPTO', 'SECURITY', 'DATA',
    'NETWORK', 'SAFE', 'LOCK', 'OPEN', 'GOOD', 'TIME', 'VERY', 'MAKE', 'JUST', 'KNOW',
    'TAKE', 'INTO', 'YEAR', 'YOUR', 'SOME', 'COULD', 'THEM', 'SEE', 'OTHER', 'THAN',
    'THEN', 'NOW', 'LOOK', 'ONLY', 'COME', 'ITS', 'OVER', 'THINK', 'ALSO', 'BACK', 'USE',
    'TWO', 'HOW', 'OUR', 'WORK', 'FIRST', 'WELL', 'WAY', 'EVEN', 'NEW', 'WANT', 'BECAUSE',
    'ANY', 'THESE', 'GIVE', 'DAY', 'MOST', 'US', 'IS', 'ARE', 'WAS', 'WERE', 'HAS', 'HAD',
  ]);

  const LECTURE_CAESAR_CIPHER = 'GCUA VQ DTGCM';
  // Monoalphabetic sample encrypting a clear English paragraph so frequency analysis shines
  const SAMPLE_FREQ_CIPHER =
    'WKH VHFUHW PHVVDJH LV KLGGHQ LQ SODLQ VLJKW. ' +
    'WKH PRVW FRPPRQ OHWWHU LQ WKH HQJOLVK ODQJXDJH LV WKH OHWWHU H, ' +
    'DQG WKH PRVW FRPPRQ WKUHH OHWWHU ZRUG LV WKH. ' +
    'EHFDXVH PRQRDOSKDEHWLF FLSKHUV NHHS WKH VDPH OHWWHU IUHTXHQFLHV, ' +
    'DQ DQDOBVW FDQ EUHDN WKH FRGH HDVLOB ZLWK IUHTXHQFB DQDOBVLV.';

  // Rich monoalphabetic permutation example (long natural English text for accurate Bar Chart & letter decoding)
  const SAMPLE_MONO_KEY = 'QWERTYUIOPASDFGHJKLZXCVBNM';
  const SAMPLE_MONO_PLAIN =
    'THE SECRET OF FREQUENCY ANALYSIS IS SIMPLE AND POWERFUL. ' +
    'IN THE ENGLISH LANGUAGE THE LETTER E APPEARS MORE THAN ANY OTHER LETTER, ' +
    'AND THE SHORT WORD THE APPEARS AGAIN AND AGAIN IN ALMOST EVERY SENTENCE. ' +
    'WHEN A MONOALPHABETIC CIPHER REPLACES EACH LETTER WITH ONE FIXED SUBSTITUTE, ' +
    'THE STATISTICAL FINGERPRINT OF THE LANGUAGE REMAINS COMPLETELY INTACT. ' +
    'BY COUNTING EACH LETTER IN THE CIPHERTEXT AND COMPARING IT WITH THE STANDARD CHART, ' +
    'A CRYPTANALYST CAN BREAK THE CODE STEP BY STEP.';

  function encryptSampleMono(plain, key) {
    return plain
      .toUpperCase()
      .split('')
      .map((ch) => {
        const idx = ch.charCodeAt(0) - 65;
        return idx >= 0 && idx < 26 ? key[idx] : ch;
      })
      .join('');
  }

  const FREQ_LECTURE_SAMPLE = encryptSampleMono(SAMPLE_MONO_PLAIN, SAMPLE_MONO_KEY);

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function lang() {
    return CryptoLab.I18n && typeof CryptoLab.I18n.getLang === 'function'
      ? CryptoLab.I18n.getLang()
      : 'ar';
  }

  function playFx(name, arg) {
    if (CryptoLab.Sound && typeof CryptoLab.Sound[name] === 'function') {
      CryptoLab.Sound[name](arg);
    }
  }

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  /* =========================================================================
   * 1. Pure Cryptanalysis Math Helpers (Exported for Unit Testing)
   * ========================================================================= */

  function shiftText(text, shift) {
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (code >= 65 && code <= 90) {
        out += ALPHABET[mod(code - 65 - shift, 26)];
      } else if (code >= 97 && code <= 122) {
        out += ALPHABET[mod(code - 97 - shift, 26)];
      } else {
        out += text[i];
      }
    }
    return out;
  }

  function scoreEnglishPlaintext(candidate) {
    const upper = candidate.toUpperCase();
    const letters = upper.replace(/[^A-Z]/g, '');
    if (!letters.length) return -9999;

    // 1. Chi-squared closeness to standard English frequency
    const counts = {};
    for (const ch of letters) counts[ch] = (counts[ch] || 0) + 1;
    let chiSq = 0;
    for (let i = 0; i < 26; i++) {
      const ch = ALPHABET[i];
      const expected = (EN_FREQ[ch] / 100) * letters.length;
      const observed = counts[ch] || 0;
      chiSq += ((observed - expected) * (observed - expected)) / (expected + 0.01);
    }

    // 2. Common English word matches (strongest signal for short phrases like EASY TO BREAK)
    const words = upper.split(/[^A-Z]+/).filter(Boolean);
    let wordHits = 0;
    let wordChars = 0;
    for (const w of words) {
      if (COMMON_WORDS.has(w)) {
        wordHits++;
        wordChars += w.length;
      }
    }
    const wordRatio = words.length ? wordHits / words.length : 0;

    // 3. Common English bigrams bonus
    const bigrams = ['TH', 'HE', 'IN', 'ER', 'AN', 'RE', 'ON', 'AT', 'EN', 'ND', 'TO', 'EA', 'BR', 'AK', 'SY'];
    let bigramScore = 0;
    for (const bg of bigrams) {
      if (upper.includes(bg)) bigramScore += 2.5;
    }

    return wordRatio * 120 + wordChars * 6 + bigramScore - chiSq * 0.45;
  }

  function bruteForceCaesar(ciphertext) {
    const clean = (ciphertext || '').trim();
    if (!clean) return { candidates: [], best: null };

    const candidates = [];
    for (let k = 1; k <= 25; k++) {
      const plaintext = shiftText(clean, k);
      const score = scoreEnglishPlaintext(plaintext);
      const matchedWords = plaintext
        .split(/[^A-Z]+/)
        .filter((w) => w.length > 0 && COMMON_WORDS.has(w));
      candidates.push({ shift: k, plaintext, score, matchedWords });
    }

    let best = candidates[0];
    for (const c of candidates) {
      if (c.score > best.score) best = c;
    }

    return { candidates, best };
  }

  function analyzeFrequencies(ciphertext) {
    const upper = (ciphertext || '').toUpperCase();
    const counts = {};
    for (const ch of ALPHABET) counts[ch] = 0;

    let totalLetters = 0;
    for (const ch of upper) {
      if (ch >= 'A' && ch <= 'Z') {
        counts[ch]++;
        totalLetters++;
      }
    }

    const letters = ALPHABET.split('').map((ch) => {
      const count = counts[ch];
      const pct = totalLetters > 0 ? (count / totalLetters) * 100 : 0;
      return {
        char: ch,
        count,
        pct: Number(pct.toFixed(1)),
        enPct: EN_FREQ[ch],
      };
    });

    const sortedByFreq = letters.slice().sort((a, b) => b.count - a.count || a.char.localeCompare(b.char));

    // Find top 3-letter words (trigrams) to spot "THE" / "AND"
    const words = upper.split(/[^A-Z]+/).filter(Boolean);
    const triCounts = {};
    for (const w of words) {
      if (w.length === 3) triCounts[w] = (triCounts[w] || 0) + 1;
    }
    const topTrigrams = Object.entries(triCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([word, count]) => ({ word, count }));

    // Find single-letter words (often A or I)
    const singleSet = new Set(words.filter((w) => w.length === 1));

    return {
      totalLetters,
      letters,
      sortedByFreq,
      topTrigrams,
      singleLetters: Array.from(singleSet),
    };
  }

  /* =========================================================================
   * 2. UI State & Localized Copy for Guided Professor Walkthroughs
   * ========================================================================= */

  const uiState = {
    caesarText: LECTURE_CAESAR_CIPHER,
    caesarGuideStep: 0,
    caesarResult: null,

    freqText: FREQ_LECTURE_SAMPLE,
    freqGuideStep: 0,
    freqMap: {}, // cipherChar -> plainChar
    freqChartSort: 'freq', // 'freq' | 'alpha'
  };

  function getCaesarGuideSteps(res) {
    const l = lang();
    const best = res && res.best;
    const bestShift = best ? best.shift : '?';
    const bestPlain = best ? best.plaintext : '—';
    const hits = best && best.matchedWords.length ? best.matchedWords.join(', ') : '—';

    if (l === 'en') {
      return [
        {
          title: 'Step 1: Tiny Keyspace (Only 25 Possible Keys)',
          body: 'In Caesar Cipher, every letter is shifted by a single key K between 1 and 25. Because the keyspace is tiny, we do not need the secret key — we simply test all 25 shifts exhaustively (Brute Force Attack).',
          badge: 'Keyspace = 25',
        },
        {
          title: 'Step 2: Scan for Recognizable English Words',
          body: 'As we generate all 25 candidate plaintexts, a human analyst (or automated scorer) looks for meaningful English words and natural letter distributions (like E, T, A, O).',
          badge: 'Pattern Recognition',
        },
        {
          title: `Step 3: Winning Shift Identified (K = ${bestShift})`,
          body: `Shift K = ${bestShift} yields "${bestPlain}" with high English confidence (recognized words: ${hits}). This proves why Caesar Cipher offers zero real-world confidentiality.`,
          badge: `Cracked: K = ${bestShift}`,
        },
      ];
    }
    if (l === 'fr') {
      return [
        {
          title: 'Étape 1 : Espace de clés minuscule (25 clés seulement)',
          body: 'Le chiffre de César n’a que 25 décalages possibles (K = 1..25). Il suffit donc d’essayer toutes les clés une par une (attaque par force brute).',
          badge: 'Clés = 25',
        },
        {
          title: 'Étape 2 : Repérer les mots anglais cohérents',
          body: 'Parmi les 25 candidats générés, l’analyste recherche immédiatement des mots reconnaissables et une distribution naturelle des voyelles.',
          badge: 'Analyse sémantique',
        },
        {
          title: `Étape 3 : Clé trouvée automatiquement (K = ${bestShift})`,
          body: `Le décalage K = ${bestShift} révèle « ${bestPlain} » (mots détectés : ${hits}), illustrant la vulnérabilité totale de César.`,
          badge: `Cassé : K = ${bestShift}`,
        },
      ];
    }
    return [
      {
        title: 'الخطوة 1: قيصر يملك 25 مفتاحاً فقط (مساحة مفاتيح ضئيلة)',
        body: 'في شفرة قيصر توجد 25 إزاحة محتملة فقط (من K=1 إلى K=25)، لذلك لا نحتاج لمعرفة المفتاح السري — بل نجرب جميع الاحتمالات الـ 25 في أجزاء من الثانية عبر هجوم القوة الغاشمة (Brute Force).',
        badge: '25 احتمالاً فقط',
      },
      {
        title: 'الخطوة 2: البحث عن الكلمات الإنجليزية ذات المعنى',
        body: 'بعد توليد الاحتمالات الـ 25، نفحص النتائج بحثاً عن كلمات إنجليزية مفهومة وتكرار طبيعي للحروف الشائعة (مثل E, T, A, O) لاستبعاد النصوص العشوائية فوراً.',
        badge: 'تحليل المعنى واللغة',
      },
      {
        title: `الخطوة 3: اكتشاف المفتاح الصحيح تلقائياً (K = ${bestShift})`,
        body: `عند الإزاحة K = ${bestShift} يظهر النص المفهوم «${bestPlain}» (الكلمات المطابقة: ${hits})، وهذا يثبت عملياً سبب عدم أمان شفرة قيصر في الواقع.`,
        badge: `تم الكسر: K = ${bestShift}`,
      },
    ];
  }

  function getFreqGuideSteps(stats) {
    const l = lang();
    const top1 = stats.sortedByFreq[0] || { char: '?', pct: 0 };
    const top2 = stats.sortedByFreq[1] || { char: '?', pct: 0 };
    const top3 = stats.sortedByFreq[2] || { char: '?', pct: 0 };
    const topTri = stats.topTrigrams[0] ? stats.topTrigrams[0].word : '—';
    const singleStr = stats.singleLetters.length ? stats.singleLetters.join(', ') : '—';

    if (l === 'en') {
      return [
        {
          title: `Step 1: Spot the Most Frequent Letter ("${top1.char}" = ${top1.pct}%)`,
          body: `In English, "E" is the #1 most common letter (~12.7%). In your ciphertext, "${top1.char}" appears most often (${top1.pct}%), followed by "${top2.char}" (${top2.pct}%) and "${top3.char}" (${top3.pct}%). Try mapping "${top1.char}" → E first!`,
          badge: `Top: ${top1.char} → E?`,
        },
        {
          title: `Step 2: Hunt for Common 3-Letter Words ("THE" / "AND")`,
          body: `Look at your most repeated 3-letter group: "${topTri}". In English prose, the #1 trigram is almost always "THE" (ending in your guessed E!). Also check 1-letter words (${singleStr}), which must be "A" or "I".`,
          badge: `Trigram: ${topTri}`,
        },
        {
          title: 'Step 3: Deduce Remaining Letters by Context',
          body: 'Once E, T, H, A are locked in below, half-revealed words pop out visually (e.g. "TH_T" → THAT, "S_CR_T" → SECRET). Click "Smart Auto-Suggest" or map letters manually until the entire message unlocks!',
          badge: 'Interactive Decode',
        },
      ];
    }
    if (l === 'fr') {
      return [
        {
          title: `Étape 1 : Repérer la lettre la plus fréquente (« ${top1.char} » = ${top1.pct}%)`,
          body: `En anglais, « E » domine (~12,7%). Dans votre texte chiffré, « ${top1.char} » arrive en tête (${top1.pct}%), suivi de « ${top2.char} » (${top2.pct}%). Essayez de remplacer « ${top1.char} » par E !`,
          badge: `Top : ${top1.char} → E ?`,
        },
        {
          title: `Étape 2 : Chercher les mots de 3 lettres (« THE » / « AND »)`,
          body: `Le trigramme le plus fréquent ici est « ${topTri} ». En anglais, il correspond presque toujours à « THE » (se terminant par E). Les mots d’une lettre (${singleStr}) sont « A » ou « I ».`,
          badge: `Trigramme : ${topTri}`,
        },
        {
          title: 'Étape 3 : Déduire le reste par contexte',
          body: 'Avec E, T, H et A posés, les mots partiellement dévoilés sautent aux yeux. Remplacez manuellement chaque lettre ci-dessous ou cliquez sur « Suggestion intelligente ».',
          badge: 'Décodage en direct',
        },
      ];
    }
    return [
      {
        title: `الخطوة 1: الحرف الأكثر تكراراً في نصك هو «${top1.char}» (${top1.pct}%)`,
        body: `في اللغة الإنجليزية يتصدر حرف E القائمة بنسبة ~12.7% يليه T (9.1%) ثم A (8.2%). نلاحظ أن الحرف الأكثر تكراراً في نصك هو «${top1.char}» (${top1.pct}%) يليه «${top2.char}» (${top2.pct}%) ثم «${top3.char}» (${top3.pct}%). جرّب افتراض أن ${top1.char} ← E!`,
        badge: `الأعلى: ${top1.char} → E؟`,
      },
      {
        title: `الخطوة 2: ابحث عن الكلمات الثلاثية الشائعة مثل THE`,
        body: `أكثر كلمة ثلاثية تكررت في نصك المشفر هي «${topTri}»؛ وفي النصوص الإنجليزية غالباً ما تمثل كلمة «THE» (لاحظ أنها تنتهي بحرف E!). كما أن الكلمات من حرف واحد (${singleStr}) تكون غالباً A أو I.`,
        badge: `كلمة ثلاثية: ${topTri}`,
      },
      {
        title: 'الخطوة 3: استنتاج باقي الحروف من السياق المباشر',
        body: 'بمجرد تعيين E و T و H و A في لوحة التبديل بالأسفل، ستبدأ الكلمات بالانكشاف أمامك فوراً! يمكنك التعديل يدوياً حرفاً بحرف أو الضغط على «تخمين ذكي تلقائي» لمشاهدة كيف يقارن المحلل الترتيب الإحصائي.',
        badge: 'كشف النص الحي',
      },
    ];
  }

  /* =========================================================================
   * 3. Tab 1 Renderer: Caesar Brute Force + Professor Walkthrough
   * ========================================================================= */

  function renderCaesarTab(container) {
    if (!container) return;
    const l = lang();
    const res = bruteForceCaesar(uiState.caesarText);
    uiState.caesarResult = res;

    const guideSteps = getCaesarGuideSteps(res);
    const activeGuide = Math.max(0, Math.min(uiState.caesarGuideStep, guideSteps.length - 1));
    const g = guideSteps[activeGuide];

    const labels = {
      ar: {
        title: 'كسر شفرة قيصر تلقائياً (Brute Force)',
        sub: 'اختبر جميع الإزاحات الـ 25 دفعة واحدة مع الكشف التلقائي عن النص الأصلي ومرشد الدكتور التفاعلي.',
        step1: 'الإدخال',
        step2: 'التحليل والمرشد التفاعلي',
        step3: 'النتيجة وجميع الاحتمالات (25 مفتاحاً)',
        inputLabel: 'النص المشفر (Ciphertext)',
        lectureBtn: 'مثال المحاضرة (GCUA VQ DTGCM)',
        crackBtn: 'كسر الشيفرة الآن',
        profTitle: 'مرشد الدكتور التفاعلي',
        prev: 'السابق',
        next: 'التالي',
        winnerBadge: 'النتيجة الصحيحة الأرجح ✓',
        keyLabel: 'المفتاح (Shift)',
        copy: 'نسخ',
        colKey: 'المفتاح K',
        colPlain: 'النص الناتج المحتمل',
        colStatus: 'التحليل',
        likely: 'مرشّح صحيح ✓',
        noise: 'نص غير مفهوم',
      },
      en: {
        title: 'Automatic Caesar Brute Force Cracker',
        sub: 'Exhaustively test all 25 shifts with automatic English plaintext detection and a Professor Guided Walkthrough.',
        step1: 'Input Ciphertext',
        step2: 'Analysis & Interactive Guide',
        step3: 'Result & All 25 Shifts',
        inputLabel: 'Ciphertext to Crack',
        lectureBtn: 'Lecture Example (GCUA VQ DTGCM)',
        crackBtn: 'Crack Cipher Now',
        profTitle: 'Professor Guided Walkthrough',
        prev: 'Previous',
        next: 'Next',
        winnerBadge: 'Most Likely Plaintext ✓',
        keyLabel: 'Detected Shift',
        copy: 'Copy',
        colKey: 'Shift K',
        colPlain: 'Candidate Plaintext',
        colStatus: 'Analysis',
        likely: 'Best Match ✓',
        noise: 'Unlikely',
      },
      fr: {
        title: 'Cassage Automatique de César (Force Brute)',
        sub: 'Testez les 25 décalages en un clic avec détection automatique du texte clair et guide du professeur.',
        step1: 'Entrée du texte chiffré',
        step2: 'Analyse & Guide Interactif',
        step3: 'Résultat & 25 décalages',
        inputLabel: 'Texte chiffré à casser',
        lectureBtn: 'Exemple du cours (GCUA VQ DTGCM)',
        crackBtn: 'Casser maintenant',
        profTitle: 'Guide Interactif du Professeur',
        prev: 'Précédent',
        next: 'Suivant',
        winnerBadge: 'Texte clair le plus probable ✓',
        keyLabel: 'Clé trouvée',
        copy: 'Copier',
        colKey: 'Clé K',
        colPlain: 'Texte candidat',
        colStatus: 'Analyse',
        likely: 'Meilleur choix ✓',
        noise: 'Peu probable',
      },
    }[l];

    const best = res.best;
    const rowsHtml = res.candidates
      .map((c) => {
        const isWin = best && c.shift === best.shift;
        return `
          <tr class="${isWin ? 'ca-winner-row' : ''}">
            <td dir="ltr"><code>K = ${c.shift}</code></td>
            <td class="ca-cand-text" dir="ltr">${escapeHtml(c.plaintext)}</td>
            <td>
              ${
                isWin
                  ? `<span class="badge badge-success">${escapeHtml(labels.likely)}</span>`
                  : `<span class="field-hint">${escapeHtml(labels.noise)}</span>`
              }
            </td>
          </tr>
        `;
      })
      .join('');

    const stepDots = guideSteps
      .map(
        (_, i) =>
          `<button type="button" class="guide-dot ${i === activeGuide ? 'is-active' : ''}" data-cg-step="${i}" aria-label="Step ${i + 1}">${i + 1}</button>`
      )
      .join('');

    container.innerHTML = `
      <div class="lab-flow-stack">
        <!-- Unified Tab Header -->
        <article class="card hub-tool-header">
          <div class="ca-card-head">
            <div>
              <h2>🔓 ${escapeHtml(labels.title)}</h2>
              <p class="field-hint">${escapeHtml(labels.sub)}</p>
            </div>
            <button type="button" id="caCaesarLectureBtn" class="btn btn-accent btn-sm">
              ⚡ ${escapeHtml(labels.lectureBtn)}
            </button>
          </div>
        </article>

        <!-- (1) Input -->
        <article class="card lab-step-card">
          <div class="card-header compact-header">
            <div class="lab-section-title">
              <span class="lab-seq-badge">1</span>
              <h3>${escapeHtml(labels.step1)}</h3>
            </div>
          </div>
          <div class="field-group" style="margin-bottom:0;">
            <label for="caCaesarInput">${escapeHtml(labels.inputLabel)}</label>
            <div class="ca-inline-input">
              <input
                type="text"
                id="caCaesarInput"
                class="input-control mono-input"
                dir="ltr"
                value="${escapeHtml(uiState.caesarText)}"
                placeholder="GCUA VQ DTGCM"
              />
              <button type="button" id="caCaesarCrackBtn" class="btn btn-primary">
                ${escapeHtml(labels.crackBtn)}
              </button>
            </div>
          </div>
        </article>

        <!-- (2) Analysis & Compact Professor Walkthrough -->
        <article class="card lab-step-card">
          <div class="card-header compact-header">
            <div class="lab-section-title">
              <span class="lab-seq-badge">2</span>
              <h3>${escapeHtml(labels.step2)}</h3>
            </div>
            <span class="badge badge-info">${escapeHtml(g.badge)}</span>
          </div>
          <div class="professor-guide-box is-compact-guide">
            <div class="professor-guide-head">
              <div class="professor-avatar" aria-hidden="true">🎓</div>
              <div class="professor-meta">
                <strong>${escapeHtml(labels.profTitle)}</strong>
              </div>
              <div class="guide-dots">${stepDots}</div>
            </div>
            <div class="professor-guide-body">
              <h4>${escapeHtml(g.title)}</h4>
              <p>${escapeHtml(g.body)}</p>
            </div>
            <div class="professor-guide-nav">
              <button type="button" id="caGuidePrev" class="btn btn-ghost btn-sm" ${activeGuide === 0 ? 'disabled' : ''}>${escapeHtml(labels.prev)}</button>
              <button type="button" id="caGuideNext" class="btn btn-secondary btn-sm" ${activeGuide === guideSteps.length - 1 ? 'disabled' : ''}>${escapeHtml(labels.next)}</button>
            </div>
          </div>
        </article>

        <!-- (3) Result & All 25 Shifts -->
        <article class="card lab-step-card">
          <div class="card-header compact-header">
            <div class="lab-section-title">
              <span class="lab-seq-badge">3</span>
              <h3>${escapeHtml(labels.step3)}</h3>
            </div>
            ${best ? `<span class="badge badge-success" dir="ltr">K = ${best.shift}</span>` : ''}
          </div>

          ${
            best
              ? `
                <div class="ca-winner-spotlight" style="margin-top:0;margin-bottom:14px;">
                  <div class="ca-winner-head">
                    <span class="badge badge-success">${escapeHtml(labels.winnerBadge)}</span>
                    <span class="badge badge-warning" dir="ltr">${escapeHtml(labels.keyLabel)}: K = ${best.shift}</span>
                  </div>
                  <div class="ca-winner-value" dir="ltr">${escapeHtml(best.plaintext)}</div>
                  <div class="ca-winner-actions">
                    <button type="button" id="caCopyWinnerBtn" class="btn btn-ghost btn-sm">${escapeHtml(labels.copy)}</button>
                  </div>
                </div>
              `
              : ''
          }

          <div class="table-wrap ca-25-scroll">
            <table class="step-table ca-brute-table">
              <thead>
                <tr>
                  <th dir="ltr">${escapeHtml(labels.colKey)}</th>
                  <th>${escapeHtml(labels.colPlain)}</th>
                  <th>${escapeHtml(labels.colStatus)}</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </article>
      </div>
    `;

    // Bind events
    const inp = container.querySelector('#caCaesarInput');
    const crackBtn = container.querySelector('#caCaesarCrackBtn');
    const lecBtn = container.querySelector('#caCaesarLectureBtn');
    const prevBtn = container.querySelector('#caGuidePrev');
    const nextBtn = container.querySelector('#caGuideNext');
    const copyBtn = container.querySelector('#caCopyWinnerBtn');

    const runCrack = () => {
      uiState.caesarText = inp ? inp.value : uiState.caesarText;
      uiState.caesarGuideStep = 2; // Jump to winning explanation
      playFx('success');
      renderCaesarTab(container);
      if (CryptoLab.Companion && typeof CryptoLab.Companion.react === 'function') {
        CryptoLab.Companion.react('magnify', container.querySelector('.ca-winner-spotlight') || container);
      }
    };

    if (crackBtn) crackBtn.addEventListener('click', runCrack);
    if (inp) {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          runCrack();
        }
      });
    }
    if (lecBtn) {
      lecBtn.addEventListener('click', () => {
        uiState.caesarText = LECTURE_CAESAR_CIPHER;
        uiState.caesarGuideStep = 0;
        playFx('tick');
        renderCaesarTab(container);
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        uiState.caesarGuideStep = Math.max(0, uiState.caesarGuideStep - 1);
        playFx('tick');
        renderCaesarTab(container);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        uiState.caesarGuideStep = Math.min(guideSteps.length - 1, uiState.caesarGuideStep + 1);
        playFx('tick');
        renderCaesarTab(container);
      });
    }
    container.querySelectorAll('[data-cg-step]').forEach((dot) => {
      dot.addEventListener('click', () => {
        uiState.caesarGuideStep = parseInt(dot.getAttribute('data-cg-step'), 10) || 0;
        playFx('tick');
        renderCaesarTab(container);
      });
    });
    if (copyBtn && best) {
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(best.plaintext).catch(() => {});
        playFx('tick');
        copyBtn.textContent = l === 'ar' ? 'تم النسخ ✓' : l === 'fr' ? 'Copié ✓' : 'Copied ✓';
      });
    }
  }

  /* =========================================================================
   * 4. Tab 2 Renderer: Interactive Frequency Analysis + Bar Chart + Workbench
   * ========================================================================= */

  function renderDecodedPreviewHtml(ciphertext, map) {
    let html = '';
    for (let i = 0; i < ciphertext.length; i++) {
      const ch = ciphertext[i];
      const upper = ch.toUpperCase();
      if (upper >= 'A' && upper <= 'Z') {
        const mapped = map[upper];
        if (mapped) {
          html += `<span class="fa-char is-solved" title="${upper} → ${mapped}">${escapeHtml(mapped)}</span>`;
        } else {
          html += `<span class="fa-char is-locked" title="${upper}">${escapeHtml(upper)}</span>`;
        }
      } else {
        html += escapeHtml(ch);
      }
    }
    return html;
  }

  function renderFrequencyTab(container) {
    if (!container) return;
    const l = lang();
    const stats = analyzeFrequencies(uiState.freqText);
    const guideSteps = getFreqGuideSteps(stats);
    const activeGuide = Math.max(0, Math.min(uiState.freqGuideStep, guideSteps.length - 1));
    const g = guideSteps[activeGuide];

    const labels = {
      ar: {
        title: 'تحليل التكرار التفاعلي (Frequency Analysis)',
        sub: 'قارن نسب حروف النص المشفر بنسب اللغة الإنجليزية القياسية واكشف النص عبر التبديل اليدوي المباشر.',
        step1: 'الإدخال',
        step2: 'التحليل والمرشد التفاعلي (الرسم البياني)',
        step3: 'النتيجة (التبديل اليدوي وكشف النص)',
        inputLabel: 'النص المشفر للتحليل',
        sampleBtn: 'مثال جاهز للتحليل',
        autoSuggestBtn: 'تخمين ذكي (أعلى 6 حروف)',
        clearMapBtn: 'مسح التبديلات',
        profTitle: 'مرشد الدكتور التفاعلي',
        legendCipher: 'تكرار النص المشفر (%)',
        legendEn: 'الإنجليزية القياسية (E:12.7%, T:9.1%, A:8.2%...)',
        sortFreq: 'ترتيب بالتكرار',
        sortAlpha: 'ترتيب أبجدي A–Z',
        subTitle: 'لوحة التبديل اليدوي (اضبط الحرف الأصلي لكل حرف مشفر)',
        liveTitle: 'المعاينة الحية للنص المكشوف (الأخضر: مفكوك • الرمادي: مشفّر)',
        prev: 'السابق',
        next: 'التالي',
        applyTop1: `جرّب ${stats.sortedByFreq[0] ? stats.sortedByFreq[0].char : 'X'} → E الآن`,
      },
      en: {
        title: 'Interactive Frequency Analysis',
        sub: 'Compare ciphertext frequencies against standard English distribution and manually substitute letters live.',
        step1: 'Input Ciphertext',
        step2: 'Analysis & Interactive Guide (Bar Chart)',
        step3: 'Result (Manual Substitution & Live Decode)',
        inputLabel: 'Ciphertext to Analyze',
        sampleBtn: 'Ready Analysis Example',
        autoSuggestBtn: 'Smart Suggest (Top 6)',
        clearMapBtn: 'Reset Substitutions',
        profTitle: 'Professor Guided Walkthrough',
        legendCipher: 'Ciphertext Frequency (%)',
        legendEn: 'Standard English (E:12.7%, T:9.1%, A:8.2%...)',
        sortFreq: 'Sort by Frequency',
        sortAlpha: 'Sort A–Z',
        subTitle: 'Manual Substitution Workbench (Map Cipher → Plain)',
        liveTitle: 'Live Decoded Preview (Green: Substituted • Muted: Still Encrypted)',
        prev: 'Previous',
        next: 'Next',
        applyTop1: `Try ${stats.sortedByFreq[0] ? stats.sortedByFreq[0].char : 'X'} → E Now`,
      },
      fr: {
        title: 'Analyse Fréquentielle Interactive',
        sub: 'Comparez la fréquence des lettres avec l’anglais standard et décodez le texte en direct par substitution manuelle.',
        step1: 'Entrée du texte chiffré',
        step2: 'Analyse & Guide Interactif (Graphique)',
        step3: 'Résultat (Substitution & Décodage Live)',
        inputLabel: 'Texte chiffré à analyser',
        sampleBtn: 'Exemple prêt à analyser',
        autoSuggestBtn: 'Suggestion intelligente (Top 6)',
        clearMapBtn: 'Réinitialiser',
        profTitle: 'Guide Interactif du Professeur',
        legendCipher: 'Fréquence du chiffré (%)',
        legendEn: 'Anglais standard (E:12.7%, T:9.1%, A:8.2%...)',
        sortFreq: 'Trier par fréquence',
        sortAlpha: 'Trier A–Z',
        subTitle: 'Atelier de substitution manuelle (Chiffré → Clair)',
        liveTitle: 'Aperçu décodé en direct (Vert : remplacé • Gris : chiffré)',
        prev: 'Précédent',
        next: 'Suivant',
        applyTop1: `Essayer ${stats.sortedByFreq[0] ? stats.sortedByFreq[0].char : 'X'} → E`,
      },
    }[l];

    // Prepare bar chart data (paired: Ciphertext sorted vs English Standard sorted, or aligned A-Z)
    const maxPct = Math.max(15, ...stats.letters.map((x) => x.pct));
    const chartBarsHtml =
      uiState.freqChartSort === 'freq'
        ? stats.sortedByFreq
            .slice(0, 18)
            .map((item, idx) => {
              const enChar = EN_ORDER[idx];
              const enPct = EN_FREQ[enChar];
              const hCipher = Math.round((item.pct / maxPct) * 100);
              const hEn = Math.round((enPct / maxPct) * 100);
              const mapped = uiState.freqMap[item.char];
              return `
                <div class="fa-bar-col" title="${item.char}: ${item.pct}% (${item.count}) | EN ${enChar}: ${enPct}%">
                  <div class="fa-bar-pair">
                    <div class="fa-bar fa-bar-cipher" style="height:${Math.max(2, hCipher)}%">
                      <span>${item.pct > 0 ? item.pct : ''}</span>
                    </div>
                    <div class="fa-bar fa-bar-en" style="height:${Math.max(2, hEn)}%"></div>
                  </div>
                  <div class="fa-bar-lbl-cipher ${mapped ? 'has-map' : ''}">${item.char}${mapped ? '→' + mapped : ''}</div>
                  <div class="fa-bar-lbl-en">${enChar}</div>
                </div>
              `;
            })
            .join('')
        : stats.letters
            .map((item) => {
              const hCipher = Math.round((item.pct / maxPct) * 100);
              const hEn = Math.round((item.enPct / maxPct) * 100);
              return `
                <div class="fa-bar-col is-compact" title="${item.char}: Cipher ${item.pct}% vs EN ${item.enPct}%">
                  <div class="fa-bar-pair">
                    <div class="fa-bar fa-bar-cipher" style="height:${Math.max(2, hCipher)}%"></div>
                    <div class="fa-bar fa-bar-en" style="height:${Math.max(2, hEn)}%"></div>
                  </div>
                  <div class="fa-bar-lbl-cipher">${item.char}</div>
                </div>
              `;
            })
            .join('');

    // Only show active cipher letters present in ciphertext (sorted by highest frequency first!)
    const presentLetters = stats.sortedByFreq.filter((x) => x.count > 0);
    const subInputsHtml = presentLetters
      .map((item) => {
        const val = uiState.freqMap[item.char] || '';
        return `
          <label class="fa-sub-cell ${val ? 'is-filled' : ''}">
            <span class="fa-sub-cipher">${item.char} <small>${item.pct}%</small></span>
            <input
              type="text"
              maxlength="1"
              class="fa-sub-input"
              data-cipher-char="${item.char}"
              value="${escapeHtml(val)}"
              placeholder="?"
              dir="ltr"
              aria-label="Replace ${item.char}"
            />
          </label>
        `;
      })
      .join('');

    const stepDots = guideSteps
      .map(
        (_, i) =>
          `<button type="button" class="guide-dot ${i === activeGuide ? 'is-active' : ''}" data-fg-step="${i}">${i + 1}</button>`
      )
      .join('');

    container.innerHTML = `
      <div class="lab-flow-stack">
        <!-- Unified Tab Header -->
        <article class="card hub-tool-header">
          <div class="ca-card-head">
            <div>
              <h2>📊 ${escapeHtml(labels.title)}</h2>
              <p class="field-hint">${escapeHtml(labels.sub)}</p>
            </div>
            <button type="button" id="faLoadSampleBtn" class="btn btn-accent btn-sm">
              ⚡ ${escapeHtml(labels.sampleBtn)}
            </button>
          </div>
        </article>

        <!-- (1) Input -->
        <article class="card lab-step-card">
          <div class="card-header compact-header">
            <div class="lab-section-title">
              <span class="lab-seq-badge">1</span>
              <h3>${escapeHtml(labels.step1)}</h3>
            </div>
            <span class="badge badge-neutral" dir="ltr">${stats.totalLetters} A–Z</span>
          </div>
          <div class="field-group" style="margin-bottom:0;">
            <label for="faCipherInput">${escapeHtml(labels.inputLabel)}</label>
            <textarea
              id="faCipherInput"
              class="input-control mono-input"
              rows="3"
              dir="ltr"
            >${escapeHtml(uiState.freqText)}</textarea>
          </div>
        </article>

        <!-- (2) Analysis & Compact Professor Walkthrough + Bar Chart -->
        <article class="card lab-step-card">
          <div class="card-header compact-header">
            <div class="lab-section-title">
              <span class="lab-seq-badge">2</span>
              <h3>${escapeHtml(labels.step2)}</h3>
            </div>
            <div class="fa-sort-pills">
              <button type="button" class="btn btn-sm ${uiState.freqChartSort === 'freq' ? 'btn-primary' : 'btn-ghost'}" data-fa-sort="freq">${escapeHtml(labels.sortFreq)}</button>
              <button type="button" class="btn btn-sm ${uiState.freqChartSort === 'alpha' ? 'btn-primary' : 'btn-ghost'}" data-fa-sort="alpha">${escapeHtml(labels.sortAlpha)}</button>
            </div>
          </div>

          <div class="professor-guide-box is-compact-guide" style="margin-top:0;margin-bottom:14px;">
            <div class="professor-guide-head">
              <div class="professor-avatar" aria-hidden="true">🎓</div>
              <div class="professor-meta">
                <strong>${escapeHtml(labels.profTitle)}</strong>
                <span class="badge badge-info">${escapeHtml(g.badge)}</span>
              </div>
              <div class="guide-dots">${stepDots}</div>
            </div>
            <div class="professor-guide-body">
              <h4>${escapeHtml(g.title)}</h4>
              <p>${escapeHtml(g.body)}</p>
            </div>
            <div class="professor-guide-nav">
              <button type="button" id="faApplyTop1Btn" class="btn btn-primary btn-sm">✨ ${escapeHtml(labels.applyTop1)}</button>
              <div style="display:flex;gap:8px;">
                <button type="button" id="faGuidePrev" class="btn btn-ghost btn-sm" ${activeGuide === 0 ? 'disabled' : ''}>${escapeHtml(labels.prev)}</button>
                <button type="button" id="faGuideNext" class="btn btn-secondary btn-sm" ${activeGuide === guideSteps.length - 1 ? 'disabled' : ''}>${escapeHtml(labels.next)}</button>
              </div>
            </div>
          </div>

          <div class="fa-chart-legend">
            <span><span class="fa-dot cipher"></span>${escapeHtml(labels.legendCipher)}</span>
            <span><span class="fa-dot en"></span>${escapeHtml(labels.legendEn)}</span>
          </div>
          <div class="fa-chart-scroll" dir="ltr">
            <div class="fa-chart-bars">${chartBarsHtml}</div>
          </div>
        </article>

        <!-- (3) Result: Live Manual Substitution Workbench + Live Decoded Output -->
        <article class="card lab-step-card">
          <div class="card-header compact-header">
            <div class="lab-section-title">
              <span class="lab-seq-badge">3</span>
              <h3>${escapeHtml(labels.step3)}</h3>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" id="faAutoSuggestBtn" class="btn btn-secondary btn-sm">🧠 ${escapeHtml(labels.autoSuggestBtn)}</button>
              <button type="button" id="faClearMapBtn" class="btn btn-ghost btn-sm">${escapeHtml(labels.clearMapBtn)}</button>
            </div>
          </div>

          <div class="strip-title">${escapeHtml(labels.subTitle)}</div>
          <div class="fa-sub-grid" dir="ltr">${subInputsHtml}</div>

          <div class="fa-preview-box">
            <div class="strip-title">${escapeHtml(labels.liveTitle)}</div>
            <div id="faLivePreview" class="fa-live-preview" dir="ltr">${renderDecodedPreviewHtml(uiState.freqText, uiState.freqMap)}</div>
          </div>
        </article>
      </div>
    `;

    // Bind interactive listeners
    const ta = container.querySelector('#faCipherInput');
    if (ta) {
      ta.addEventListener('input', () => {
        uiState.freqText = ta.value;
        // Re-render smoothly while preserving focus on textarea
        const pos = ta.selectionStart;
        renderFrequencyTab(container);
        const nextTa = container.querySelector('#faCipherInput');
        if (nextTa) {
          nextTa.focus();
          try { nextTa.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    }

    const sampleBtn = container.querySelector('#faLoadSampleBtn');
    if (sampleBtn) {
      sampleBtn.addEventListener('click', () => {
        uiState.freqText = FREQ_LECTURE_SAMPLE;
        uiState.freqMap = {};
        uiState.freqGuideStep = 0;
        playFx('tick');
        renderFrequencyTab(container);
      });
    }

    const applyTop1Btn = container.querySelector('#faApplyTop1Btn');
    if (applyTop1Btn && stats.sortedByFreq[0]) {
      applyTop1Btn.addEventListener('click', () => {
        uiState.freqMap[stats.sortedByFreq[0].char] = 'E';
        if (stats.topTrigrams[0] && stats.topTrigrams[0].word.endsWith(stats.sortedByFreq[0].char)) {
          uiState.freqMap[stats.topTrigrams[0].word[0]] = 'T';
          uiState.freqMap[stats.topTrigrams[0].word[1]] = 'H';
        }
        uiState.freqGuideStep = Math.min(2, uiState.freqGuideStep + 1);
        playFx('success');
        renderFrequencyTab(container);
      });
    }

    const autoSuggestBtn = container.querySelector('#faAutoSuggestBtn');
    if (autoSuggestBtn) {
      autoSuggestBtn.addEventListener('click', () => {
        for (let i = 0; i < Math.min(6, stats.sortedByFreq.length); i++) {
          if (stats.sortedByFreq[i].count > 0) {
            uiState.freqMap[stats.sortedByFreq[i].char] = EN_ORDER[i];
          }
        }
        playFx('success');
        renderFrequencyTab(container);
      });
    }

    const clearBtn = container.querySelector('#faClearMapBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        uiState.freqMap = {};
        playFx('tick');
        renderFrequencyTab(container);
      });
    }

    container.querySelectorAll('[data-fa-sort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.freqChartSort = btn.getAttribute('data-fa-sort');
        playFx('tick');
        renderFrequencyTab(container);
      });
    });

    const prevBtn = container.querySelector('#faGuidePrev');
    const nextBtn = container.querySelector('#faGuideNext');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        uiState.freqGuideStep = Math.max(0, uiState.freqGuideStep - 1);
        playFx('tick');
        renderFrequencyTab(container);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        uiState.freqGuideStep = Math.min(guideSteps.length - 1, uiState.freqGuideStep + 1);
        playFx('tick');
        renderFrequencyTab(container);
      });
    }
    container.querySelectorAll('[data-fg-step]').forEach((dot) => {
      dot.addEventListener('click', () => {
        uiState.freqGuideStep = parseInt(dot.getAttribute('data-fg-step'), 10) || 0;
        playFx('tick');
        renderFrequencyTab(container);
      });
    });

    // Live manual letter substitution without losing focus!
    const previewEl = container.querySelector('#faLivePreview');
    container.querySelectorAll('.fa-sub-input').forEach((inp) => {
      inp.addEventListener('input', () => {
        const cChar = inp.getAttribute('data-cipher-char');
        const cleaned = inp.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1);
        inp.value = cleaned;
        if (cleaned) {
          uiState.freqMap[cChar] = cleaned;
          inp.closest('.fa-sub-cell').classList.add('is-filled');
        } else {
          delete uiState.freqMap[cChar];
          inp.closest('.fa-sub-cell').classList.remove('is-filled');
        }
        if (previewEl) {
          previewEl.innerHTML = renderDecodedPreviewHtml(uiState.freqText, uiState.freqMap);
        }
        playFx('tick');
      });
    });
  }

  /* =========================================================================
   * 5. Public Cryptanalysis Hub API
   * ========================================================================= */

  let mountedCaesarEl = null;
  let mountedFreqEl = null;

  CryptoLab.Cryptanalysis = {
    LECTURE_CAESAR_CIPHER,
    FREQ_LECTURE_SAMPLE,
    EN_FREQ,
    bruteForceCaesar,
    analyzeFrequencies,
    mount(caesarContainer, freqContainer) {
      mountedCaesarEl = caesarContainer;
      mountedFreqEl = freqContainer;
      renderCaesarTab(mountedCaesarEl);
      renderFrequencyTab(mountedFreqEl);
    },
    refreshLanguage() {
      if (mountedCaesarEl) renderCaesarTab(mountedCaesarEl);
      if (mountedFreqEl) renderFrequencyTab(mountedFreqEl);
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
