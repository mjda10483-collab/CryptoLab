/**
 * CryptoLab — Modular Cipher Registry & Algorithm Implementations
 * ---------------------------------------------------------------
 * Designed for direct browser execution (file://) without build tools or modules.
 * To add a new algorithm (e.g., Playfair, Hill, RSA), register its definition in
 * `CryptoLab.Ciphers.algorithms` and reference its ID under a category in `categories`.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});

  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  /* =========================================================================
   * Shared Helpers
   * ========================================================================= */

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function permute(bits, table) {
    return table.map((pos) => bits[pos - 1]).join('');
  }

  function leftShift(bits, shift) {
    const n = bits.length;
    const s = shift % n;
    return bits.slice(s) + bits.slice(0, s);
  }

  function xorBits(a, b) {
    let out = '';
    for (let i = 0; i < a.length; i++) {
      out += a[i] === b[i] ? '0' : '1';
    }
    return out;
  }

  function intTo2Bits(val) {
    return val.toString(2).padStart(2, '0');
  }

  /* =========================================================================
   * 1. Caesar Cipher
   * ========================================================================= */

  function runCaesar(text, keyStr, mode) {
    const shift = parseInt(keyStr, 10);
    const normalizedText = text.toUpperCase();
    const isEncrypt = mode === 'encrypt';
    const rows = [];
    let output = '';
    let letterCounter = 0;

    for (let i = 0; i < normalizedText.length; i++) {
      const ch = normalizedText[i];
      if (ch === ' ') {
        output += ' ';
        rows.push({
          index: i + 1,
          isSpace: true,
          inputChar: 'مسافة',
          inputVal: '—',
          formula: 'تُحفظ المسافة كما هي',
          resultVal: '—',
          outputChar: 'مسافة',
        });
        continue;
      }

      letterCounter++;
      const pVal = ch.charCodeAt(0) - 65;
      const raw = isEncrypt ? pVal + shift : pVal - shift;
      const cVal = mod(raw, 26);
      const outChar = ALPHABET[cVal];
      output += outChar;

      const formula = isEncrypt
        ? `(${pVal} + ${shift}) mod 26 = ${raw} mod 26 = ${cVal}`
        : `(${pVal} - ${shift}) mod 26 = (${raw}) mod 26 = ${cVal}`;

      rows.push({
        index: i + 1,
        letterIndex: letterCounter,
        isSpace: false,
        inputChar: ch,
        inputVal: pVal,
        formula,
        resultVal: cVal,
        outputChar: outChar,
      });
    }

    const alphabetMapping = Array.from(ALPHABET).map((letter, idx) => {
      const mappedIdx = isEncrypt ? mod(idx + shift, 26) : mod(idx - shift, 26);
      return {
        from: letter,
        fromIdx: idx,
        to: ALPHABET[mappedIdx],
        toIdx: mappedIdx,
      };
    });

    return {
      output,
      mode,
      algorithmId: 'caesar',
      steps: {
        type: 'caesar',
        mode,
        shift,
        formulaLatex: isEncrypt ? 'C = (P + K) mod 26' : 'P = (C - K + 26) mod 26',
        formulaDesc: isEncrypt
          ? 'نحوّل كل حرف إلى رقمه (A=0 .. Z=25)، نضيف مقدار الإزاحة K، ثم نأخذ باقي القسمة على 26.'
          : 'نحوّل كل حرف مشفر إلى رقمه (A=0 .. Z=25)، نطرح مقدار الإزاحة K، ثم نأخذ باقي القسمة الموجب على 26.',
        alphabetMapping,
        rows,
      },
    };
  }

  const caesarCipher = {
    id: 'caesar',
    name: 'شفرة قيصر',
    englishName: 'Caesar Cipher',
    category: 'classical',
    available: true,
    meta: {
      summary:
        'تُعد من أقدم خوارزميات التشفير بالإزاحة (Substitution Cipher)، حيث يتم استبدال كل حرف إنجليزي بحرف آخر يبعد عنه بعدد ثابت من المواقع (مقدار الإزاحة K) ضمن الأبجدية الإنجليزية المكونة من 26 حرفاً.',
      inputRequirements:
        'النص: أحرف إنجليزية فقط (A–Z) مع إمكانية استخدام المسافات. المفتاح: عدد صحيح يمثل مقدار الإزاحة من 0 إلى 25.',
      securityLevel: 'ضعيف جداً (لأغراض تعليمية فقط)',
      securityBadge: 'danger',
      vulnerability:
        'فضاء المفاتيح صغير للغاية (25 مفتاحاً فعالاً فقط)، مما يجعلها عرضة فورية لهجوم القوة الغاشمة (Brute Force) خلال ثوانٍ، بالإضافة إلى سهولة كسرها عبر تحليل التكرار (Frequency Analysis) لأن كل حرف يُشفر دائماً إلى نفس الحرف.',
    },
    example: {
      text: 'meet me after the toga party',
      key: '3',
      description: 'مثال المحاضرة (Stallings): meet me after the toga party بإزاحة K=3 → PHHW PH DIWHU WKH WRJD SDUWB',
    },
    fields: {
      textLabel: 'النص (أحرف إنجليزية A–Z)',
      textPlaceholder: 'مثال: HELLO CRYPTO LAB',
      textHint: 'يُسمح بالأحرف الإنجليزية (A–Z) والمسافات فقط',
      textDir: 'ltr',
      keyLabel: 'مفتاح الإزاحة (Shift Key: 0 – 25)',
      keyPlaceholder: 'مثال: 3',
      keyHint: 'رقم صحيح بين 0 و 25',
      keyType: 'text',
      keyDir: 'ltr',
    },
    validate(text, key) {
      const errors = { text: '', key: '' };
      const trimmedText = (text || '').trim();
      const trimmedKey = (key || '').trim();

      if (!trimmedText) {
        errors.text = 'يرجى إدخال النص المراد تشفيره أو فك تشفيره.';
      } else if (!/^[A-Za-z ]+$/.test(text)) {
        errors.text = 'يُسمح فقط بالأحرف الإنجليزية (A–Z) والمسافات. لا تُقبل الأرقام أو الأحرف العربية أو الرموز.';
      } else if (!/[A-Za-z]/.test(text)) {
        errors.text = 'يجب أن يحتوي النص على حرف إنجليزي واحد على الأقل.';
      }

      if (!trimmedKey) {
        errors.key = 'يرجى إدخال مفتاح الإزاحة (رقم صحيح بين 0 و 25).';
      } else if (!/^\d+$/.test(trimmedKey)) {
        errors.key = 'المفتاح غير صالح: يجب إدخال عدد صحيح موجب فقط (مثل 3).';
      } else {
        const num = parseInt(trimmedKey, 10);
        if (num < 0 || num > 25) {
          errors.key = 'يجب أن تكون قيمة المفتاح ضمن النطاق من 0 إلى 25.';
        }
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
      };
    },
    encrypt(text, key) {
      return runCaesar(text, key, 'encrypt');
    },
    decrypt(text, key) {
      return runCaesar(text, key, 'decrypt');
    },
  };

  /* =========================================================================
   * 2. Vigenère Cipher
   * ========================================================================= */

  function runVigenere(text, key, mode) {
    const normalizedText = text.toUpperCase();
    const normalizedKey = key.toUpperCase();
    const isEncrypt = mode === 'encrypt';

    const rows = [];
    const alignment = [];
    let output = '';
    let keyPos = 0;

    for (let i = 0; i < normalizedText.length; i++) {
      const ch = normalizedText[i];
      if (ch === ' ') {
        output += ' ';
        alignment.push({ textChar: '␣', keyChar: '·', outChar: '␣', isSpace: true });
        rows.push({
          index: i + 1,
          isSpace: true,
          inputChar: 'مسافة',
          inputVal: '—',
          keyChar: '—',
          keyVal: '—',
          formula: 'تُحفظ المسافة دون استهلاك حرف من المفتاح',
          resultVal: '—',
          outputChar: 'مسافة',
        });
        continue;
      }

      const kChar = normalizedKey[keyPos % normalizedKey.length];
      const pVal = ch.charCodeAt(0) - 65;
      const kVal = kChar.charCodeAt(0) - 65;
      const raw = isEncrypt ? pVal + kVal : pVal - kVal;
      const cVal = mod(raw, 26);
      const outChar = ALPHABET[cVal];

      output += outChar;
      keyPos++;

      alignment.push({ textChar: ch, keyChar: kChar, outChar, isSpace: false });

      const formula = isEncrypt
        ? `(${pVal} + ${kVal}) mod 26 = ${raw} mod 26 = ${cVal}`
        : `(${pVal} - ${kVal}) mod 26 = (${raw}) mod 26 = ${cVal}`;

      rows.push({
        index: i + 1,
        isSpace: false,
        inputChar: ch,
        inputVal: pVal,
        keyChar: kChar,
        keyVal: kVal,
        formula,
        resultVal: cVal,
        outputChar: outChar,
      });
    }

    return {
      output,
      mode,
      algorithmId: 'vigenere',
      steps: {
        type: 'vigenere',
        mode,
        keyword: normalizedKey,
        formulaLatex: isEncrypt ? 'Ci = (Pi + Ki) mod 26' : 'Pi = (Ci - Ki + 26) mod 26',
        formulaDesc: isEncrypt
          ? 'يُكرَّر المفتاح لمحاذاة أحرف النص، ثم نجمع القيمة الرقمية لكل حرف مع الحرف المقابل له في المفتاح بتطبيق mod 26.'
          : 'يُكرَّر المفتاح لمحاذاة أحرف النص المشفر، ثم نطرح القيمة الرقمية لحرف المفتاح من حرف النص المشفر بتطبيق mod 26.',
        alignment,
        rows,
      },
    };
  }

  const vigenereCipher = {
    id: 'vigenere',
    name: 'شفرة فيجنير',
    englishName: 'Vigenère Cipher',
    category: 'classical',
    available: true,
    meta: {
      summary:
        'خوارزمية تشفير متعددة الأبجديات (Polyalphabetic Substitution)، تستخدم كلمة مفتاحية يتم تكرارها على طول النص لتطبيق إزاحات مختلفة على كل حرف، مما يُخفي التكرار المباشر للحروف مقارنةً بشفرة قيصر.',
      inputRequirements:
        'النص: أحرف إنجليزية (A–Z) مع إمكانية استخدام المسافات. المفتاح: كلمة إنجليزية (A–Z فقط دون مسافات أو أرقام).',
      securityLevel: 'ضعيف (قابل للكسر إحصائياً)',
      securityBadge: 'warning',
      vulnerability:
        'بسبب تكرار الكلمة المفتاحية بشكل دوري، يمكن تحديد طول المفتاح عبر اختبار كاسيسكي (Kasiski Examination) أو مؤشر التطابق (Index of Coincidence)، ثم تقسيم النص المشفر إلى عدة شفرات قيصر مستقلة وكسرها بتحليل التكرار.',
    },
    example: {
      text: 'wearediscoveredsaveyourself',
      key: 'deceptive',
      description: 'مثال المحاضرة (Stallings): wearediscoveredsaveyourself + deceptive → ZICVTWQNGRZGVTWAVZHCQYGLMGJ',
    },
    fields: {
      textLabel: 'النص (أحرف إنجليزية A–Z)',
      textPlaceholder: 'مثال: ATTACK AT DAWN',
      textHint: 'يُسمح بالأحرف الإنجليزية (A–Z) والمسافات فقط',
      textDir: 'ltr',
      keyLabel: 'الكلمة المفتاحية (Keyword)',
      keyPlaceholder: 'مثال: LEMON',
      keyHint: 'أحرف إنجليزية فقط (A–Z) دون مسافات',
      keyType: 'text',
      keyDir: 'ltr',
    },
    validate(text, key) {
      const errors = { text: '', key: '' };
      const trimmedText = (text || '').trim();
      const trimmedKey = (key || '').trim();

      if (!trimmedText) {
        errors.text = 'يرجى إدخال النص المراد معالجته.';
      } else if (!/^[A-Za-z ]+$/.test(text)) {
        errors.text = 'يُسمح فقط بالأحرف الإنجليزية (A–Z) والمسافات في النص.';
      } else if (!/[A-Za-z]/.test(text)) {
        errors.text = 'يجب أن يحتوي النص على حرف إنجليزي واحد على الأقل.';
      }

      if (!trimmedKey) {
        errors.key = 'يرجى إدخال الكلمة المفتاحية.';
      } else if (!/^[A-Za-z]+$/.test(trimmedKey)) {
        errors.key = 'يجب أن تتكون الكلمة المفتاحية من أحرف إنجليزية (A–Z) فقط دون مسافات أو أرقام.';
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
      };
    },
    encrypt(text, key) {
      return runVigenere(text, key.trim(), 'encrypt');
    },
    decrypt(text, key) {
      return runVigenere(text, key.trim(), 'decrypt');
    },
  };

  /* =========================================================================
   * 3. Simplified DES (S-DES) — Standard Stallings / Schaefer Specification
   * ========================================================================= */

  const SDES_TABLES = {
    P10: [3, 5, 2, 7, 4, 10, 1, 9, 8, 6],
    P8: [6, 3, 7, 4, 8, 5, 10, 9],
    IP: [2, 6, 3, 1, 4, 8, 5, 7],
    IP_INV: [4, 1, 3, 5, 7, 2, 8, 6],
    EP: [4, 1, 2, 3, 2, 3, 4, 1],
    P4: [2, 4, 3, 1],
    S0: [
      [1, 0, 3, 2],
      [3, 2, 1, 0],
      [0, 2, 1, 3],
      [3, 1, 3, 2],
    ],
    S1: [
      [0, 1, 2, 3],
      [2, 0, 1, 3],
      [3, 0, 1, 0],
      [2, 1, 0, 3],
    ],
  };

  function sdesKeySchedule(key10) {
    const p10 = permute(key10, SDES_TABLES.P10);
    const p10Left = p10.slice(0, 5);
    const p10Right = p10.slice(5);

    const ls1Left = leftShift(p10Left, 1);
    const ls1Right = leftShift(p10Right, 1);
    const ls1Combined = ls1Left + ls1Right;
    const k1 = permute(ls1Combined, SDES_TABLES.P8);

    const ls2Left = leftShift(ls1Left, 2);
    const ls2Right = leftShift(ls1Right, 2);
    const ls2Combined = ls2Left + ls2Right;
    const k2 = permute(ls2Combined, SDES_TABLES.P8);

    return {
      key10,
      p10,
      p10Left,
      p10Right,
      ls1Left,
      ls1Right,
      ls1Combined,
      k1,
      ls2Left,
      ls2Right,
      ls2Combined,
      k2,
    };
  }

  function sdesLookupSBox(bits4, matrix) {
    const rowBits = bits4[0] + bits4[3];
    const colBits = bits4[1] + bits4[2];
    const row = parseInt(rowBits, 2);
    const col = parseInt(colBits, 2);
    const value = matrix[row][col];
    const outBits = intTo2Bits(value);
    return {
      inputBits: bits4,
      rowBits,
      colBits,
      row,
      col,
      value,
      outBits,
    };
  }

  function sdesFk(left4, right4, subkey8, keyLabel) {
    const ep = permute(right4, SDES_TABLES.EP);
    const xorWithKey = xorBits(ep, subkey8);
    const leftForS0 = xorWithKey.slice(0, 4);
    const rightForS1 = xorWithKey.slice(4);

    const s0 = sdesLookupSBox(leftForS0, SDES_TABLES.S0);
    const s1 = sdesLookupSBox(rightForS1, SDES_TABLES.S1);
    const sCombined = s0.outBits + s1.outBits;
    const p4 = permute(sCombined, SDES_TABLES.P4);
    const newLeft = xorBits(left4, p4);

    return {
      keyLabel,
      subkey: subkey8,
      inputLeft: left4,
      inputRight: right4,
      ep,
      xorWithKey,
      leftForS0,
      rightForS1,
      s0,
      s1,
      sCombined,
      p4,
      newLeft,
      unchangedRight: right4,
      combined: newLeft + right4,
    };
  }

  function runSDES(bits8, key10, mode) {
    const isEncrypt = mode === 'encrypt';
    const keySchedule = sdesKeySchedule(key10);

    const ip = permute(bits8, SDES_TABLES.IP);
    const l0 = ip.slice(0, 4);
    const r0 = ip.slice(4);

    const round1Key = isEncrypt ? keySchedule.k1 : keySchedule.k2;
    const round1KeyLabel = isEncrypt ? 'K1' : 'K2';
    const round2Key = isEncrypt ? keySchedule.k2 : keySchedule.k1;
    const round2KeyLabel = isEncrypt ? 'K2' : 'K1';

    const round1 = sdesFk(l0, r0, round1Key, round1KeyLabel);

    // Switch (SW)
    const swLeft = round1.unchangedRight;
    const swRight = round1.newLeft;
    const swCombined = swLeft + swRight;

    const round2 = sdesFk(swLeft, swRight, round2Key, round2KeyLabel);

    const finalOutput = permute(round2.combined, SDES_TABLES.IP_INV);

    return {
      output: finalOutput,
      mode,
      algorithmId: 'sdes',
      steps: {
        type: 'sdes',
        mode,
        inputBits: bits8,
        tables: SDES_TABLES,
        keySchedule,
        ip: {
          input: bits8,
          output: ip,
          left: l0,
          right: r0,
        },
        round1,
        sw: {
          before: round1.combined,
          after: swCombined,
          left: swLeft,
          right: swRight,
        },
        round2,
        ipInv: {
          input: round2.combined,
          output: finalOutput,
        },
      },
    };
  }

  const sdesCipher = {
    id: 'sdes',
    name: 'خوارزمية S-DES',
    englishName: 'Simplified DES',
    category: 'modern',
    available: true,
    meta: {
      summary:
        'نسخة تعليمية مبسطة من معيار التشفير القياسي DES تعتمد على بنية شبكة فايستل (Feistel Network) بجولتين. تشفّر كتلة بيانات طولها 8 بت باستخدام مفتاح طوله 10 بت عبر عمليات التبديل (P10, P8, IP, E/P, P4) وصناديق التعويض غير الخطية (S-Boxes).',
      inputRequirements:
        'الكتلة النصية: 8 بت ثنائية بالضبط (0 أو 1 فقط). المفتاح: 10 بت ثنائية بالضبط (0 أو 1 فقط).',
      securityLevel: 'تعليمي فقط (غير آمن عملياً)',
      securityBadge: 'danger',
      vulnerability:
        'طول المفتاح 10 بت فقط، مما يعني وجود 2¹⁰ = 1024 مفتاحاً ممكناً فقط يمكن تجربتها جميعاً بهجوم القوة الغاشمة (Brute Force) في أجزاء من الملي ثانية، كما أن حجم الكتلة (8 بت) وعدد الجولات (جولتان) غير كافيين لمقاومة التحليل التفاضلي أو الخطي.',
    },
    example: {
      text: '10100110',
      key: '1100101001',
      description: 'مثال S-DES الموثق: النص 10100110 والمفتاح 1100101001 يعطي 00011001',
    },
    fields: {
      textLabel: 'كتلة البيانات الثنائية (8-bit Block)',
      textPlaceholder: 'مثال: 10100110',
      textHint: 'أدخل 8 أرقام ثنائية (0 أو 1) بالضبط',
      textDir: 'ltr',
      textExactLength: 8,
      keyLabel: 'المفتاح الثنائي (10-bit Key)',
      keyPlaceholder: 'مثال: 1100101001',
      keyHint: 'أدخل 10 أرقام ثنائية (0 أو 1) بالضبط',
      keyType: 'text',
      keyDir: 'ltr',
      keyExactLength: 10,
    },
    validate(text, key) {
      const errors = { text: '', key: '' };
      const cleanText = (text || '').trim();
      const cleanKey = (key || '').trim();

      if (!cleanText) {
        errors.text = 'يرجى إدخال كتلة البيانات المكونة من 8 بت.';
      } else if (!/^[01]+$/.test(cleanText)) {
        errors.text = 'قيمة غير صالحة: يُسمح فقط بالأرقام الثنائية (0 و 1) دون مسافات أو أحرف.';
      } else if (cleanText.length !== 8) {
        errors.text = `يجب أن يكون طول الكتلة 8 بت بالضبط (الحالي: ${cleanText.length} بت).`;
      }

      if (!cleanKey) {
        errors.key = 'يرجى إدخال المفتاح المكون من 10 بت.';
      } else if (!/^[01]+$/.test(cleanKey)) {
        errors.key = 'قيمة غير صالحة: يُسمح في المفتاح بالأرقام الثنائية (0 و 1) فقط.';
      } else if (cleanKey.length !== 10) {
        errors.key = `يجب أن يكون طول المفتاح 10 بت بالضبط (الحالي: ${cleanKey.length} بت).`;
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
      };
    },
    encrypt(text, key) {
      return runSDES(text.trim(), key.trim(), 'encrypt');
    },
    decrypt(text, key) {
      return runSDES(text.trim(), key.trim(), 'decrypt');
    },
  };

  /* =========================================================================
   * Shared Math & Randomness Helpers for Phase 2 Classical Ciphers
   * ========================================================================= */

  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x;
  }

  function modInverse(a, m) {
    const target = mod(a, m);
    for (let x = 1; x < m; x++) {
      if ((target * x) % m === 1) return x;
    }
    return null;
  }

  function secureRandomInt(maxExclusive) {
    if (typeof global.crypto !== 'undefined' && typeof global.crypto.getRandomValues === 'function') {
      const arr = new Uint32Array(1);
      const limit = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
      let val;
      do {
        global.crypto.getRandomValues(arr);
        val = arr[0];
      } while (val >= limit);
      return val % maxExclusive;
    }
    return Math.floor(Math.random() * maxExclusive);
  }

  /* =========================================================================
   * 4. Monoalphabetic Substitution Cipher
   * ========================================================================= */

  function generateRandomAlphabetKey() {
    const arr = Array.from(ALPHABET);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = secureRandomInt(i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr.join('');
  }

  function runMonoalphabetic(text, key, mode) {
    const normalizedText = text.toUpperCase();
    const normalizedKey = key.trim().toUpperCase();
    const isEncrypt = mode === 'encrypt';

    const encMap = {};
    const decMap = {};
    for (let i = 0; i < 26; i++) {
      encMap[ALPHABET[i]] = normalizedKey[i];
      decMap[normalizedKey[i]] = ALPHABET[i];
    }

    const mapping = Array.from(ALPHABET).map((plainChar, idx) => {
      const cipherChar = normalizedKey[idx];
      return {
        plain: plainChar,
        cipher: cipherChar,
        from: isEncrypt ? plainChar : cipherChar,
        to: isEncrypt ? cipherChar : plainChar,
        index: idx,
      };
    });

    const rows = [];
    let output = '';
    for (let i = 0; i < normalizedText.length; i++) {
      const ch = normalizedText[i];
      if (ch === ' ') {
        output += ' ';
        rows.push({
          index: i + 1,
          isSpace: true,
          inputChar: 'مسافة',
          rule: 'تُحفظ المسافة كما هي',
          outputChar: 'مسافة',
        });
        continue;
      }

      const outChar = isEncrypt ? encMap[ch] : decMap[ch];
      output += outChar;
      rows.push({
        index: i + 1,
        isSpace: false,
        inputChar: ch,
        rule: isEncrypt
          ? `استبدال ${ch} ← ${outChar} من جدول المفتاح`
          : `عكس الاستبدال ${ch} ← ${outChar} إلى الأبجدية الأصلية`,
        outputChar: outChar,
      });
    }

    return {
      output,
      mode,
      algorithmId: 'monoalphabetic',
      steps: {
        type: 'monoalphabetic',
        mode,
        keyAlphabet: normalizedKey,
        mapping,
        rows,
      },
    };
  }

  const monoalphabeticCipher = {
    id: 'monoalphabetic',
    name: 'التشفير أحادي الأبجدية',
    englishName: 'Monoalphabetic Cipher',
    category: 'classical',
    available: true,
    meta: {
      summary:
        'تُعمِّم هذه الخوارزمية شفرة قيصر عبر استبدال كل حرف من الحروف الـ 26 بحرف فريد عشوائي مقابل له وفق جدول تبديل ثابت (مفتاح من 26 حرفاً غير مكرر)، بحيث يبقى التطابق واحد-إلى-واحد طوال الرسالة.',
      inputRequirements:
        'النص: أحرف إنجليزية (A–Z) مع المسافات. المفتاح: 26 حرفاً إنجليزياً مختلفاً دون أي تكرار (أو اضغط «توليد مفتاح عشوائي»).',
      securityLevel: 'ضعيف (قابل للكسر بتحليل التكرار)',
      securityBadge: 'warning',
      vulnerability:
        'رغم أن فضاء المفاتيح هائل جداً (26! ≈ 4 × 10²⁶ مفتاح) مما يمنع هجوم القوة الغاشمة (Brute Force)، إلا أنها تحافظ تماماً على التوزيع الإحصائي لتكرار الحروف والأزواج الحرفية في اللغة، مما يسمح بكسرها بسهولة عبر تحليل التكرار (Frequency Analysis).',
    },
    example: {
      text: 'CRYPTO LAB',
      key: 'QWERTYUIOPASDFGHJKLZXCVBNM',
      description: 'مثال تبديل لوحة المفاتيح القياسية (CRYPTO LAB → EKNHZG SQW)',
    },
    fields: {
      textLabel: 'النص (أحرف إنجليزية A–Z)',
      textPlaceholder: 'مثال: CRYPTO LAB',
      textHint: 'يُسمح بالأحرف الإنجليزية (A–Z) والمسافات فقط',
      textDir: 'ltr',
      keyLabel: 'مفتاح التبديل (26 حرفاً غير مكرر)',
      keyPlaceholder: 'QWERTYUIOPASDFGHJKLZXCVBNM',
      keyHint: 'يجب أن يحتوي المفتاح على جميع الحروف من A إلى Z دون تكرار',
      keyType: 'text',
      keyDir: 'ltr',
      keyExactLength: 26,
      keyUnit: 'حرف',
      keyGenerator: {
        label: 'توليد مفتاح عشوائي',
        generate() {
          return { key: generateRandomAlphabetKey() };
        },
      },
    },
    validate(text, key) {
      const errors = { text: '', key: '' };
      const trimmedText = (text || '').trim();
      const cleanKey = (key || '').trim().toUpperCase();

      if (!trimmedText) {
        errors.text = 'يرجى إدخال النص المراد معالجته.';
      } else if (!/^[A-Za-z ]+$/.test(text)) {
        errors.text = 'يُسمح فقط بالأحرف الإنجليزية (A–Z) والمسافات.';
      } else if (!/[A-Za-z]/.test(text)) {
        errors.text = 'يجب أن يحتوي النص على حرف إنجليزي واحد على الأقل.';
      }

      if (!cleanKey) {
        errors.key = 'يرجى إدخال مفتاح من 26 حرفاً غير مكرر أو الضغط على «توليد مفتاح عشوائي».';
      } else if (!/^[A-Z]+$/.test(cleanKey)) {
        errors.key = 'يجب أن يتكون المفتاح من أحرف إنجليزية (A–Z) فقط دون مسافات أو أرقام.';
      } else {
        const seen = new Set();
        const duplicates = new Set();
        for (const ch of cleanKey) {
          if (seen.has(ch)) duplicates.add(ch);
          seen.add(ch);
        }
        if (duplicates.size > 0) {
          const dupList = Array.from(duplicates).slice(0, 5).join(', ');
          errors.key = `المفتاح يحتوي على أحرف مكررة (${dupList}). يجب عدم تكرار أي حرف.`;
        } else if (cleanKey.length !== 26) {
          errors.key = `يجب أن يكون طول المفتاح 26 حرفاً بالضبط (الحالي: ${cleanKey.length} حرف).`;
        }
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
      };
    },
    encrypt(text, key) {
      return runMonoalphabetic(text, key, 'encrypt');
    },
    decrypt(text, key) {
      return runMonoalphabetic(text, key, 'decrypt');
    },
  };

  /* =========================================================================
   * 5. Playfair Cipher (5×5 Digraph Matrix)
   * ========================================================================= */

  function buildPlayfairMatrix(keyword) {
    const cleaned = keyword.toUpperCase().replace(/[^A-Z]/g, '').replace(/J/g, 'I');
    const seen = new Set();
    const cells = [];

    for (const ch of cleaned) {
      if (!seen.has(ch)) {
        seen.add(ch);
        cells.push({ char: ch, fromKey: true });
      }
    }
    for (const ch of ALPHABET) {
      if (ch === 'J') continue;
      if (!seen.has(ch)) {
        seen.add(ch);
        cells.push({ char: ch, fromKey: false });
      }
    }

    const matrix = [];
    const positions = {};
    for (let r = 0; r < 5; r++) {
      const row = [];
      for (let c = 0; c < 5; c++) {
        const item = cells[r * 5 + c];
        row.push(item);
        positions[item.char] = { row: r, col: c };
      }
      matrix.push(row);
    }

    return { matrix, positions, cleanKeyword: cleaned };
  }

  function preparePlayfairDigraphs(text, mode) {
    const rawLetters = text.toUpperCase().replace(/[^A-Z]/g, '');
    const hadJ = rawLetters.includes('J');
    const normalized = rawLetters.replace(/J/g, 'I');
    const digraphs = [];

    if (mode === 'decrypt') {
      for (let i = 0; i < normalized.length; i += 2) {
        digraphs.push({
          a: normalized[i],
          b: normalized[i + 1],
          insertedFiller: false,
          paddedEnd: false,
        });
      }
      return { rawLetters, normalized, hadJ, digraphs };
    }

    let i = 0;
    while (i < normalized.length) {
      const first = normalized[i];
      if (i + 1 === normalized.length) {
        const filler = first === 'X' ? 'Z' : 'X';
        digraphs.push({
          a: first,
          b: filler,
          insertedFiller: false,
          paddedEnd: true,
        });
        i += 1;
      } else {
        const second = normalized[i + 1];
        if (first === second) {
          const filler = first === 'X' ? 'Q' : 'X';
          digraphs.push({
            a: first,
            b: filler,
            insertedFiller: true,
            paddedEnd: false,
          });
          i += 1;
        } else {
          digraphs.push({
            a: first,
            b: second,
            insertedFiller: false,
            paddedEnd: false,
          });
          i += 2;
        }
      }
    }

    return { rawLetters, normalized, hadJ, digraphs };
  }

  function runPlayfair(text, key, mode) {
    const isEncrypt = mode === 'encrypt';
    const { matrix, positions, cleanKeyword } = buildPlayfairMatrix(key);
    const prep = preparePlayfairDigraphs(text, mode);

    const stepRows = [];
    let output = '';

    prep.digraphs.forEach((pair, idx) => {
      const posA = positions[pair.a];
      const posB = positions[pair.b];
      let outA;
      let outB;
      let outPosA;
      let outPosB;
      let ruleType;
      let ruleLabel;
      let detail;

      if (posA.row === posB.row) {
        ruleType = 'row';
        ruleLabel = 'نفس الصف';
        const delta = isEncrypt ? 1 : 4;
        outPosA = { row: posA.row, col: (posA.col + delta) % 5 };
        outPosB = { row: posB.row, col: (posB.col + delta) % 5 };
        outA = matrix[outPosA.row][outPosA.col].char;
        outB = matrix[outPosB.row][outPosB.col].char;
        detail = isEncrypt
          ? `إزاحة لليمين داخل الصف ${posA.row + 1}`
          : `إزاحة لليسار داخل الصف ${posA.row + 1}`;
      } else if (posA.col === posB.col) {
        ruleType = 'col';
        ruleLabel = 'نفس العمود';
        const delta = isEncrypt ? 1 : 4;
        outPosA = { row: (posA.row + delta) % 5, col: posA.col };
        outPosB = { row: (posB.row + delta) % 5, col: posB.col };
        outA = matrix[outPosA.row][outPosA.col].char;
        outB = matrix[outPosB.row][outPosB.col].char;
        detail = isEncrypt
          ? `إزاحة للأسفل داخل العمود ${posA.col + 1}`
          : `إزاحة للأعلى داخل العمود ${posA.col + 1}`;
      } else {
        ruleType = 'rect';
        ruleLabel = 'المستطيل';
        outPosA = { row: posA.row, col: posB.col };
        outPosB = { row: posB.row, col: posA.col };
        outA = matrix[outPosA.row][outPosA.col].char;
        outB = matrix[outPosB.row][outPosB.col].char;
        detail = `تبديل الأعمدة بين (${posA.row + 1},${posA.col + 1}) و (${posB.row + 1},${posB.col + 1})`;
      }

      output += outA + outB;
      stepRows.push({
        index: idx + 1,
        inPair: pair.a + pair.b,
        outPair: outA + outB,
        posA,
        posB,
        outPosA,
        outPosB,
        ruleType,
        ruleLabel,
        detail,
        insertedFiller: pair.insertedFiller,
        paddedEnd: pair.paddedEnd,
      });
    });

    return {
      output,
      mode,
      algorithmId: 'playfair',
      steps: {
        type: 'playfair',
        mode,
        keyword: cleanKeyword,
        matrix,
        prep,
        rows: stepRows,
      },
    };
  }

  const playfairCipher = {
    id: 'playfair',
    name: 'شفرة بلايفير',
    englishName: 'Playfair Cipher',
    category: 'classical',
    available: true,
    meta: {
      summary:
        'أول خوارزمية تشفير عملية تعمل على أزواج الحروف (Digraphs) بدلاً من الحرف المنفرد، باستخدام مصفوفة 5×5 تُبنى من كلمة مفتاح مع دمج الحرفين I/J. يُقسّم النص إلى أزواج مع إدراج X بين الحرفين المتكررين ثم تطبيق قواعد: نفس الصف، نفس العمود، أو المستطيل.',
      inputRequirements:
        'النص: أحرف إنجليزية (A–Z) مع تجاهل المسافات ودمج J→I تلقائياً (وعند فك التشفير يجب أن يكون عدد الحروف زوجياً). المفتاح: كلمة إنجليزية (A–Z).',
      securityLevel: 'ضعيف (أقوى من أحادي الأبجدية)',
      securityBadge: 'warning',
      vulnerability:
        'تُصعّب تحليل تكرار الحروف المفردة عبر وجود 625 زوجاً محتملاً، لكنها تبقى عرضة لتحليل تكرار الأزواج الحرفية (Digraph Frequency Analysis) في النصوص الطويلة، كما تحتفظ بخاصية التماثل البنيوي (الزوج المعكوس يُشفر إلى المعكوس).',
    },
    example: {
      text: 'BALLOON',
      key: 'MONARCHY',
      description: 'المثال الشهير (BALLOON + MONARCHY → IBSUPMNA) ويشمل تكرار LL وجميع القواعد الثلاث!',
    },
    fields: {
      textLabel: 'النص (أحرف إنجليزية A–Z)',
      textPlaceholder: 'مثال: BALLOON',
      textHint: 'تُزال المسافات ويُدمج J مع I وتُضاف X تلقائياً عند تكرار الحروف في نفس الزوج',
      textDir: 'ltr',
      keyLabel: 'الكلمة المفتاحية (Keyword)',
      keyPlaceholder: 'مثال: MONARCHY',
      keyHint: 'أحرف إنجليزية (A–Z) لبناء مصفوفة 5×5',
      keyType: 'text',
      keyDir: 'ltr',
    },
    validate(text, key, mode) {
      const errors = { text: '', key: '' };
      const trimmedText = (text || '').trim();
      const trimmedKey = (key || '').trim();

      if (!trimmedText) {
        errors.text = 'يرجى إدخال النص المراد معالجته.';
      } else if (!/^[A-Za-z ]+$/.test(text)) {
        errors.text = 'يُسمح فقط بالأحرف الإنجليزية (A–Z) والمسافات.';
      } else {
        const lettersOnly = text.replace(/[^A-Za-z]/g, '');
        if (!lettersOnly.length) {
          errors.text = 'يجب أن يحتوي النص على حرف إنجليزي واحد على الأقل.';
        } else if (mode === 'decrypt' && lettersOnly.length % 2 !== 0) {
          errors.text = `لفك التشفير في Playfair يجب أن يكون عدد الحروف زوجياً (الحالي: ${lettersOnly.length} حرف).`;
        }
      }

      if (!trimmedKey) {
        errors.key = 'يرجى إدخال الكلمة المفتاحية لبناء مصفوفة 5×5.';
      } else if (!/^[A-Za-z ]+$/.test(trimmedKey) || !/[A-Za-z]/.test(trimmedKey)) {
        errors.key = 'يجب أن تتكون الكلمة المفتاحية من أحرف إنجليزية (A–Z) فقط.';
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
      };
    },
    encrypt(text, key) {
      return runPlayfair(text, key, 'encrypt');
    },
    decrypt(text, key) {
      return runPlayfair(text, key, 'decrypt');
    },
  };

  /* =========================================================================
   * 6. Hill Cipher (2×2 Matrix mod 26)
   * ========================================================================= */

  function inspectHillMatrix(keyStr) {
    const parts = (keyStr || '').split(',').map((s) => s.trim());
    if (parts.length !== 4 || parts.some((p) => p === '')) {
      return {
        valid: false,
        empty: parts.every((p) => p === ''),
        reason: 'يرجى تعبئة جميع خانات مصفوفة المفتاح (2×2) بأعداد صحيحة.',
      };
    }

    if (parts.some((p) => !/^-?\d+$/.test(p))) {
      return {
        valid: false,
        reason: 'يجب أن تحتوي جميع خانات المصفوفة على أعداد صحيحة فقط.',
      };
    }

    const nums = parts.map((p) => parseInt(p, 10));
    const [a, b, c, d] = nums;
    const rawDet = a * d - b * c;
    const detMod = mod(rawDet, 26);
    const gcdVal = gcd(detMod, 26);

    if (detMod === 0 || gcdVal !== 1) {
      const detailReason =
        detMod === 0
          ? `المحدد يساوي صفراً في mod 26 (det = ${rawDet} ≡ 0 mod 26).`
          : `المحدد det = ${rawDet} ≡ ${detMod} (mod 26) و gcd(${detMod}, 26) = ${gcdVal} ≠ 1 (يقبل القسمة على 2 أو 13).`;
      return {
        valid: false,
        matrix: [
          [a, b],
          [c, d],
        ],
        rawDet,
        detMod,
        gcdVal,
        reason: `المصفوفة غير قابلة للعكس في mod 26! ${detailReason} اختر قيماً تجعل gcd(det, 26) = 1 مثل [3, 3; 2, 5].`,
      };
    }

    const detInv = modInverse(detMod, 26);
    const adjRaw = [
      [d, -b],
      [-c, a],
    ];
    const adjMod = [
      [mod(d, 26), mod(-b, 26)],
      [mod(-c, 26), mod(a, 26)],
    ];
    const invMatrix = [
      [mod(detInv * adjMod[0][0], 26), mod(detInv * adjMod[0][1], 26)],
      [mod(detInv * adjMod[1][0], 26), mod(detInv * adjMod[1][1], 26)],
    ];

    return {
      valid: true,
      matrix: [
        [a, b],
        [c, d],
      ],
      matrixMod: [
        [mod(a, 26), mod(b, 26)],
        [mod(c, 26), mod(d, 26)],
      ],
      rawDet,
      detMod,
      gcdVal,
      detInv,
      adjRaw,
      adjMod,
      invMatrix,
    };
  }

  function runHill2x2(text, keyStr, mode) {
    const isEncrypt = mode === 'encrypt';
    const info = inspectHillMatrix(keyStr);
    const activeMatrix = isEncrypt ? info.matrixMod : info.invMatrix;

    const rawLetters = text.toUpperCase().replace(/[^A-Z]/g, '');
    let padded = false;
    let letters = rawLetters;
    if (isEncrypt && letters.length % 2 !== 0) {
      letters += 'X';
      padded = true;
    }

    const blocks = [];
    let output = '';

    const [[m00, m01], [m10, m11]] = activeMatrix;

    for (let i = 0; i < letters.length; i += 2) {
      const ch1 = letters[i];
      const ch2 = letters[i + 1];
      const v1 = ch1.charCodeAt(0) - 65;
      const v2 = ch2.charCodeAt(0) - 65;

      const raw1 = m00 * v1 + m01 * v2;
      const raw2 = m10 * v1 + m11 * v2;
      const r1 = mod(raw1, 26);
      const r2 = mod(raw2, 26);
      const o1 = ALPHABET[r1];
      const o2 = ALPHABET[r2];

      output += o1 + o2;
      blocks.push({
        index: i / 2 + 1,
        inChars: [ch1, ch2],
        inVals: [v1, v2],
        eq1: `(${m00}×${v1} + ${m01}×${v2}) mod 26 = ${raw1} mod 26 = ${r1}`,
        eq2: `(${m10}×${v1} + ${m11}×${v2}) mod 26 = ${raw2} mod 26 = ${r2}`,
        outVals: [r1, r2],
        outChars: [o1, o2],
      });
    }

    return {
      output,
      mode,
      algorithmId: 'hill',
      steps: {
        type: 'hill',
        mode,
        matrixInfo: info,
        activeMatrix,
        rawLetters,
        padded,
        letters,
        blocks,
      },
    };
  }

  const hillCipher = {
    id: 'hill',
    name: 'شفرة هيل (2×2)',
    englishName: 'Hill Cipher 2×2',
    category: 'classical',
    available: true,
    inspectMatrix: inspectHillMatrix,
    meta: {
      summary:
        'خوارزمية تشفير متعددة الحروف تعتمد على الجبر الخطي، حيث يُقسم النص إلى متجهات من حرفين (P₁, P₂) ويُضرب كل متجه في مصفوفة مفتاح K (2×2) مع تطبيق mod 26. ويشترط لفك التشفير وجود معكوس ضربي للمصفوفة K⁻¹ في mod 26 أي أن gcd(det(K), 26) = 1.',
      inputRequirements:
        'النص: أحرف إنجليزية (A–Z) وتُزال المسافات (تُضاف X تلقائياً عند التشفير إذا كان الطول فردياً). المفتاح: مصفوفة أعداد صحيحة 2×2 قابلة للعكس في mod 26.',
      securityLevel: 'متوسط كلاسيكياً (قوي ضد Ciphertext-only وضعيف ضد Known-plaintext)',
      securityBadge: 'warning',
      vulnerability:
        'قوية ضد هجوم النص المشفر فقط (Ciphertext-only Attack) لأنها تُخفي تماماً تكرار الحروف المفردة عبر المزج الخطي، لكنها ضعيفة جداً ضد هجوم النص الأصلي المعروف (Known-plaintext Attack)؛ إذ يكفي معرفة زوجين فقط من النص الأصلي والمشفر (4 حروف لمصفوفة 2×2) لحل معادلة خطية واستخراج مصفوفة المفتاح K بالكامل.',
    },
    example: {
      text: 'HELP',
      key: '3,3,2,5',
      description: 'مثال هيل الكلاسيكي: HELP مع المصفوفة [3,3 ; 2,5] ← HIAT (والمحدد det = 9، det⁻¹ = 3)',
    },
    fields: {
      textLabel: 'النص (أحرف إنجليزية A–Z)',
      textPlaceholder: 'مثال: HELP',
      textHint: 'تُزال المسافات وتُضاف X في النهاية عند التشفير إذا كان عدد الحروف فردياً',
      textDir: 'ltr',
      keyLabel: 'مصفوفة المفتاح K (2×2)',
      keyPlaceholder: '3,3,2,5',
      keyHint: 'شرط القابلية للعكس: gcd(det(K), 26) = 1 (المحدد لا يقبل القسمة على 2 أو 13)',
      keyType: 'matrix2x2',
      keyDir: 'ltr',
    },
    validate(text, key, mode) {
      const errors = { text: '', key: '' };
      const trimmedText = (text || '').trim();

      if (!trimmedText) {
        errors.text = 'يرجى إدخال النص المراد تشفيره أو فك تشفيره.';
      } else if (!/^[A-Za-z ]+$/.test(text)) {
        errors.text = 'يُسمح فقط بالأحرف الإنجليزية (A–Z) والمسافات.';
      } else {
        const lettersOnly = text.replace(/[^A-Za-z]/g, '');
        if (!lettersOnly.length) {
          errors.text = 'يجب أن يحتوي النص على حرف إنجليزي واحد على الأقل.';
        } else if (mode === 'decrypt' && lettersOnly.length % 2 !== 0) {
          errors.text = `لفك التشفير في Hill 2×2 يجب أن يكون عدد الحروف زوجياً (الحالي: ${lettersOnly.length} حرف).`;
        }
      }

      const matrixCheck = inspectHillMatrix(key);
      if (!matrixCheck.valid) {
        errors.key = matrixCheck.reason;
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
        matrixCheck,
      };
    },
    encrypt(text, key) {
      return runHill2x2(text, key, 'encrypt');
    },
    decrypt(text, key) {
      return runHill2x2(text, key, 'decrypt');
    },
  };

  /* =========================================================================
   * 7. One-Time Pad (OTP)
   * ========================================================================= */

  function generateRandomLetters(length) {
    let out = '';
    for (let i = 0; i < length; i++) {
      out += ALPHABET[secureRandomInt(26)];
    }
    return out;
  }

  function runOTP(text, key, mode) {
    const normalizedText = text.toUpperCase();
    const normalizedKey = key.trim().toUpperCase();
    const isEncrypt = mode === 'encrypt';

    const rows = [];
    const alignment = [];
    let output = '';
    let keyPos = 0;

    for (let i = 0; i < normalizedText.length; i++) {
      const ch = normalizedText[i];
      if (ch === ' ') {
        output += ' ';
        alignment.push({ textChar: '␣', keyChar: '·', outChar: '␣', isSpace: true });
        rows.push({
          index: i + 1,
          isSpace: true,
          inputChar: 'مسافة',
          inputVal: '—',
          keyChar: '—',
          keyVal: '—',
          formula: 'تُحفظ المسافة دون استهلاك حرف من المفتاح',
          resultVal: '—',
          outputChar: 'مسافة',
        });
        continue;
      }

      const kChar = normalizedKey[keyPos++];
      const pVal = ch.charCodeAt(0) - 65;
      const kVal = kChar.charCodeAt(0) - 65;
      const raw = isEncrypt ? pVal + kVal : pVal - kVal;
      const cVal = mod(raw, 26);
      const outChar = ALPHABET[cVal];

      output += outChar;
      alignment.push({ textChar: ch, keyChar: kChar, outChar, isSpace: false });

      const formula = isEncrypt
        ? `(${pVal} + ${kVal}) mod 26 = ${raw} mod 26 = ${cVal}`
        : `(${pVal} - ${kVal}) mod 26 = (${raw}) mod 26 = ${cVal}`;

      rows.push({
        index: i + 1,
        isSpace: false,
        inputChar: ch,
        inputVal: pVal,
        keyChar: kChar,
        keyVal: kVal,
        formula,
        resultVal: cVal,
        outputChar: outChar,
      });
    }

    return {
      output,
      mode,
      algorithmId: 'otp',
      steps: {
        type: 'otp',
        mode,
        key: normalizedKey,
        formulaLatex: isEncrypt ? 'Ci = (Pi + Ki) mod 26' : 'Pi = (Ci - Ki + 26) mod 26',
        formulaDesc: isEncrypt
          ? 'يُجمع كل حرف من النص مع الحرف العشوائي المقابل له في المفتاح (بنفس الطول ودون أي تكرار للمفتاح) بتطبيق mod 26.'
          : 'يُطرح كل حرف من المفتاح العشوائي من الحرف المشفر المقابل له بتطبيق mod 26 لاستعادة النص الأصلي.',
        alignment,
        rows,
      },
    };
  }

  const otpCipher = {
    id: 'otp',
    name: 'لوحة المرة الواحدة (OTP)',
    englishName: 'One-Time Pad',
    category: 'classical',
    available: true,
    meta: {
      summary:
        'النظام الوحيد المثبت رياضياً أنه يحقق «السرية المثالية» (Perfect Secrecy) وفق نظرية كلود شانون؛ حيث يُجمع كل حرف من النص مع مفتاح عشوائي حقيقي بنفس طول الرسالة تماماً ولا يُعاد استخدامه أبداً.',
      inputRequirements:
        'النص: أحرف إنجليزية (A–Z) مع إمكانية استخدام المسافات. المفتاح: أحرف إنجليزية (A–Z) فقط بطول يساوي عدد حروف النص بالضبط (يمكنك استخدام زر التوليد العشوائي).',
      securityLevel: 'أمان مثالي نظرياً (Perfect Secrecy)',
      securityBadge: 'success',
      vulnerability:
        'غير قابل للكسر رياضياً حتى بقوة حوسبة لا نهائية، بشرط الالتزام الصارم بـ 3 شروط: عشوائية حقيقية للمفتاح، طوله يساوي طول الرسالة، وعدم إعادة استخدامه مطلقاً. عملياً، إعادة استخدام المفتاح (Two-Time Pad) يكشف الفرق بين الرسالتين فوراً، وتوزيع المفاتيح الضخمة بأمان يمثل التحدي الأكبر.',
    },
    example: {
      text: 'SECRET CODE',
      key: 'XMCKLQRTUV',
      description: 'مثال OTP من 10 حروف (SECRET CODE + XMCKLQRTUV → PQEBPJ THXZ)',
    },
    fields: {
      textLabel: 'النص (أحرف إنجليزية A–Z)',
      textPlaceholder: 'مثال: SECRET CODE',
      textHint: 'المسافات تُحفظ كما هي، ويُقاس طول المفتاح بعدد الحروف فقط',
      textDir: 'ltr',
      keyLabel: 'المفتاح العشوائي (بنفس عدد حروف النص)',
      keyPlaceholder: 'مثال: XMCKLQRTUV',
      keyHint: 'أحرف إنجليزية (A–Z) فقط بنفس عدد حروف النص بالضبط',
      keyType: 'text',
      keyDir: 'ltr',
      keyMatchTextLetters: true,
      keyGenerator: {
        label: 'توليد مفتاح عشوائي بنفس الطول',
        generate(textVal) {
          const lettersCount = (textVal || '').replace(/[^A-Za-z]/g, '').length;
          if (lettersCount === 0) {
            return {
              error: 'أدخل نصاً إنجليزياً أولاً لنتمكن من توليد مفتاح عشوائي بنفس عدد حروفه.',
            };
          }
          return { key: generateRandomLetters(lettersCount) };
        },
      },
    },
    validate(text, key) {
      const errors = { text: '', key: '' };
      const trimmedText = (text || '').trim();
      const cleanKey = (key || '').trim();
      const letterCount = (text || '').replace(/[^A-Za-z]/g, '').length;

      if (!trimmedText) {
        errors.text = 'يرجى إدخال النص المراد معالجته.';
      } else if (!/^[A-Za-z ]+$/.test(text)) {
        errors.text = 'يُسمح فقط بالأحرف الإنجليزية (A–Z) والمسافات.';
      } else if (letterCount === 0) {
        errors.text = 'يجب أن يحتوي النص على حرف إنجليزي واحد على الأقل.';
      }

      if (!cleanKey) {
        errors.key = 'يرجى إدخال مفتاح بنفس عدد حروف النص أو استخدام زر التوليد العشوائي.';
      } else if (!/^[A-Za-z]+$/.test(cleanKey)) {
        errors.key = 'يجب أن يتكون المفتاح من أحرف إنجليزية (A–Z) فقط دون مسافات أو أرقام.';
      } else if (letterCount > 0 && cleanKey.length !== letterCount) {
        errors.key = `في One-Time Pad يجب أن يساوي طول المفتاح عدد حروف النص بالضبط (المطلوب: ${letterCount} حرف، الحالي: ${cleanKey.length} حرف).`;
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
      };
    },
    encrypt(text, key) {
      return runOTP(text, key, 'encrypt');
    },
    decrypt(text, key) {
      return runOTP(text, key, 'decrypt');
    },
  };

  /* =========================================================================
   * 8. Rail Fence Cipher (Transposition — Zig-Zag)
   * ========================================================================= */

  function computeRailPattern(length, rails) {
    const pattern = [];
    let rail = 0;
    let dir = 1;
    for (let i = 0; i < length; i++) {
      pattern.push(rail);
      if (rail === 0) dir = 1;
      else if (rail === rails - 1) dir = -1;
      rail += dir;
    }
    return pattern;
  }

  function runRailFence(text, keyStr, mode) {
    const rails = parseInt(keyStr.trim(), 10);
    // Strip spaces per William Stallings textbook convention
    const normalized = text.toUpperCase().replace(/[^A-Z]/g, '');
    const len = normalized.length;
    const isEncrypt = mode === 'encrypt';
    const pattern = computeRailPattern(len, rails);

    // Build 2D grid (rails x len)
    const grid = Array.from({ length: rails }, () => Array(len).fill(null));
    const railSlices = [];
    let output = '';

    if (isEncrypt) {
      for (let col = 0; col < len; col++) {
        grid[pattern[col]][col] = normalized[col];
      }
      for (let r = 0; r < rails; r++) {
        let rowStr = '';
        for (let col = 0; col < len; col++) {
          if (grid[r][col] !== null) rowStr += grid[r][col];
        }
        railSlices.push({ rail: r + 1, text: rowStr, count: rowStr.length });
        output += rowStr;
      }
    } else {
      // Count positions per rail
      const counts = Array(rails).fill(0);
      for (const r of pattern) counts[r]++;

      // Fill grid row by row from ciphertext
      let cursor = 0;
      for (let r = 0; r < rails; r++) {
        const slice = normalized.slice(cursor, cursor + counts[r]);
        cursor += counts[r];
        railSlices.push({ rail: r + 1, text: slice, count: slice.length });

        let idxInSlice = 0;
        for (let col = 0; col < len; col++) {
          if (pattern[col] === r) {
            grid[r][col] = slice[idxInSlice++];
          }
        }
      }

      // Read along zig-zag pattern
      for (let col = 0; col < len; col++) {
        output += grid[pattern[col]][col];
      }
    }

    const midpointSplit =
      !isEncrypt && rails === 2
        ? {
            mid: Math.ceil(len / 2),
            topHalf: normalized.slice(0, Math.ceil(len / 2)),
            bottomHalf: normalized.slice(Math.ceil(len / 2)),
          }
        : null;

    return {
      output,
      mode,
      algorithmId: 'railfence',
      steps: {
        type: 'railfence',
        mode,
        rails,
        input: normalized,
        pattern,
        grid,
        railSlices,
        midpointSplit,
      },
    };
  }

  const railFenceCipher = {
    id: 'railfence',
    name: 'شفرة السياج المتعرج',
    englishName: 'Rail Fence Cipher',
    category: 'classical',
    available: true,
    meta: {
      summary:
        'خوارزمية تبديل مواقع (Transposition Cipher) تكتب حروف النص قطرياً على شكل مسار متعرج (Zig-Zag) عبر عمق محدد (Depth / Rails)، ثم تُقرأ الصفوف أفقياً. وعند فك التشفير للعمق 2 تُستخدم طريقة الاختصار بقسمة النص من المنتصف إلى جزأين ووضعهما فوق بعضهما.',
      inputRequirements:
        'النص: أحرف إنجليزية (A–Z) بطول لا يقل عن حرفين (تُزال المسافات تلقائياً حسب منهج Stallings). المفتاح: العمق / عدد الصفوف (Depth: 2–10).',
      securityLevel: 'ضعيف جداً (تبديل مواقع فقط)',
      securityBadge: 'danger',
      vulnerability:
        'بما أنها لا تغير قيم الحروف بل مواقعها فقط، فإن تكرار الحروف يبقى مطابقاً للغة الأصلية 100%، كما أن عدد الصفوف الممكنة محدود جداً مما يسمح بكسرها فوراً بهجوم القوة الغاشمة (Brute Force) بتجربة قيم 2، 3، 4... خلال ثوانٍ.',
    },
    example: {
      text: 'meet me after the toga party',
      key: '2',
      description: 'مثال المحاضرة (Stallings): meet me after the toga party بعمق 2 → MEMATRHTGPRYETEFETEOAAT',
    },
    fields: {
      textLabel: 'النص (أحرف إنجليزية A–Z)',
      textPlaceholder: 'مثال: meet me after the toga party',
      textHint: 'أدخل حرفين إنجليزيين على الأقل (تُزال المسافات تلقائياً كما في المحاضرة)',
      textDir: 'ltr',
      keyLabel: 'العمق / عدد الصفوف (Depth / Rails)',
      keyPlaceholder: 'مثال: 2',
      keyHint: 'عدد صحيح بين 2 و 10 (وأصغر من عدد الحروف)',
      keyType: 'text',
      keyDir: 'ltr',
    },
    validate(text, key) {
      const errors = { text: '', key: '' };
      const trimmedText = (text || '').trim();
      const lettersOnly = trimmedText.replace(/[^A-Za-z]/g, '');
      const trimmedKey = (key || '').trim();

      if (!trimmedText) {
        errors.text = 'يرجى إدخال النص المراد معالجته.';
      } else if (!/^[A-Za-z ]+$/.test(trimmedText)) {
        errors.text = 'يُسمح فقط بالأحرف الإنجليزية (A–Z) والمسافات.';
      } else if (lettersOnly.length < 2) {
        errors.text = 'يجب أن يحتوي النص على حرفين إنجليزيين على الأقل.';
      }

      if (!trimmedKey) {
        errors.key = 'يرجى إدخال العمق / عدد الصفوف (مثل 2).';
      } else if (!/^\d+$/.test(trimmedKey)) {
        errors.key = 'يجب إدخال عدد صحيح موجب للعمق (Depth).';
      } else {
        const rails = parseInt(trimmedKey, 10);
        if (rails < 2 || rails > 10) {
          errors.key = 'يجب أن يكون العمق (Depth) بين 2 و 10.';
        } else if (lettersOnly.length >= 2 && rails >= lettersOnly.length) {
          errors.key = `يجب أن يكون العمق أصغر من عدد حروف النص (${lettersOnly.length}) لتشكيل مسار متعرج.`;
        }
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
      };
    },
    encrypt(text, key) {
      return runRailFence(text, key, 'encrypt');
    },
    decrypt(text, key) {
      return runRailFence(text, key, 'decrypt');
    },
  };

  /* =========================================================================
   * 8B. Autokey Cipher (Vigenère Running Key — Stallings Ch. 2)
   * ========================================================================= */

  function runAutokey(text, key, mode) {
    const normalizedText = text.toUpperCase();
    const seedKey = key.trim().toUpperCase();
    const isEncrypt = mode === 'encrypt';

    const rows = [];
    const alignment = [];
    const runningKeyChars = Array.from(seedKey);
    let output = '';
    let keyPos = 0;

    for (let i = 0; i < normalizedText.length; i++) {
      const ch = normalizedText[i];
      if (ch === ' ') {
        output += ' ';
        alignment.push({ textChar: '␣', keyChar: '·', outChar: '␣', isSpace: true, isAuto: false });
        rows.push({
          index: i + 1,
          isSpace: true,
          inputChar: 'مسافة',
          inputVal: '—',
          keyChar: '—',
          keyVal: '—',
          isAuto: false,
          formula: 'تُحفظ المسافة دون استهلاك حرف من المفتاح',
          resultVal: '—',
          outputChar: 'مسافة',
        });
        continue;
      }

      const isAuto = keyPos >= seedKey.length;
      const kChar = runningKeyChars[keyPos];
      const inVal = ch.charCodeAt(0) - 65;
      const kVal = kChar.charCodeAt(0) - 65;
      const raw = isEncrypt ? inVal + kVal : inVal - kVal;
      const outVal = mod(raw, 26);
      const outChar = ALPHABET[outVal];

      // Append plaintext char to extend the non-repeating running key
      const plainChar = isEncrypt ? ch : outChar;
      runningKeyChars.push(plainChar);

      output += outChar;
      keyPos++;

      alignment.push({ textChar: ch, keyChar: kChar, outChar, isSpace: false, isAuto });

      const formula = isEncrypt
        ? `(${inVal} + ${kVal}) mod 26 = ${raw} mod 26 = ${outVal}`
        : `(${inVal} - ${kVal}) mod 26 = (${raw}) mod 26 = ${outVal}`;

      rows.push({
        index: i + 1,
        isSpace: false,
        inputChar: ch,
        inputVal: inVal,
        keyChar: kChar,
        keyVal: kVal,
        isAuto,
        formula,
        resultVal: outVal,
        outputChar: outChar,
      });
    }

    const usedKeystream = runningKeyChars.slice(0, keyPos).join('');

    return {
      output,
      mode,
      algorithmId: 'autokey',
      steps: {
        type: 'autokey',
        mode,
        seedKey,
        keystream: usedKeystream,
        formulaLatex: isEncrypt ? 'Ci = (Pi + Ki) mod 26' : 'Pi = (Ci - Ki + 26) mod 26',
        formulaDesc: isEncrypt
          ? 'نبدأ بالمفتاح الابتدائي ثم نلصق به أحرف النص الأصلي نفسه لتكوين مفتاح ممتد غير متكرر (Running Key)، ثم نجمع mod 26.'
          : 'نفك تشفير أول أحرف باستخدام المفتاح الابتدائي، وكل حرف أصلي يُستخرج يُضاف فوراً لإكمال سلسلة المفتاح لفك بقية النص.',
        alignment,
        rows,
      },
    };
  }

  const autokeyCipher = {
    id: 'autokey',
    name: 'شفرة المفتاح الذاتي (Autokey)',
    englishName: 'Autokey Cipher',
    category: 'classical',
    available: true,
    meta: {
      summary:
        'تطوير لشفرة فيجنير (Vigenère Running Key) يقضي على التكرار الدوري للمفتاح عبر لصق النص الأصلي نفسه بعد الكلمة المفتاحية الابتدائية (Key = Keyword + Plaintext)، مما يجعل سلسلة المفتاح بنفس طول الرسالة ودون تكرار.',
      inputRequirements:
        'النص: أحرف إنجليزية (A–Z) مع إمكانية المسافات. المفتاح الابتدائي: كلمة إنجليزية (A–Z فقط دون مسافات).',
      securityLevel: 'أقوى من فيجنير لكنه غير آمن حديثاً',
      securityBadge: 'warning',
      vulnerability:
        'رغم أنها تُبطل اختبار كاسيسكي بسبب عدم تكرار المفتاح، إلا أن جزء المفتاح المشتق من النص الأصلي يحمل نفس الخصائص الإحصائية للغة الإنجليزية، مما يسمح بكسرها عبر تحليل التكرار المترابط وهجوم النص المعروف.',
    },
    example: {
      text: 'wearediscoveredsaveyourself',
      key: 'deceptive',
      description: 'مثال المحاضرة (Stallings): wearediscoveredsaveyourself + deceptive → ZICVTWQNGKZEIIGASXSTSLVVWLA',
    },
    fields: {
      textLabel: 'النص (أحرف إنجليزية A–Z)',
      textPlaceholder: 'مثال: wearediscoveredsaveyourself',
      textHint: 'يُسمح بالأحرف الإنجليزية (A–Z) والمسافات فقط',
      textDir: 'ltr',
      keyLabel: 'المفتاح الابتدائي (Seed Keyword)',
      keyPlaceholder: 'مثال: deceptive',
      keyHint: 'أحرف إنجليزية (A–Z) فقط — يُستكمل المفتاح تلقائياً بأحرف النص الأصلي',
      keyType: 'text',
      keyDir: 'ltr',
    },
    validate(text, key) {
      const errors = { text: '', key: '' };
      const trimmedText = (text || '').trim();
      const trimmedKey = (key || '').trim();

      if (!trimmedText) {
        errors.text = 'يرجى إدخال النص المراد معالجته.';
      } else if (!/^[A-Za-z ]+$/.test(text)) {
        errors.text = 'يُسمح فقط بالأحرف الإنجليزية (A–Z) والمسافات.';
      } else if (!/[A-Za-z]/.test(text)) {
        errors.text = 'يجب أن يحتوي النص على حرف إنجليزي واحد على الأقل.';
      }

      if (!trimmedKey) {
        errors.key = 'يرجى إدخال الكلمة المفتاحية الابتدائية.';
      } else if (!/^[A-Za-z]+$/.test(trimmedKey)) {
        errors.key = 'يجب أن يتكون المفتاح من أحرف إنجليزية (A–Z) فقط دون مسافات أو أرقام.';
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
      };
    },
    encrypt(text, key) {
      return runAutokey(text, key, 'encrypt');
    },
    decrypt(text, key) {
      return runAutokey(text, key, 'decrypt');
    },
  };

  /* =========================================================================
   * 8C. Row Transposition Cipher (Columnar Matrix — Stallings Ch. 2)
   * ========================================================================= */

  function parseRowTransKey(keyStr) {
    const clean = (keyStr || '').trim();
    if (!clean) return { valid: false, reason: 'يرجى إدخال المفتاح الرقمي (مثل 3421567).' };

    const tokens = /\s/.test(clean) ? clean.split(/\s+/).filter(Boolean) : Array.from(clean);
    if (tokens.some((t) => !/^\d+$/.test(t))) {
      return { valid: false, reason: 'يجب أن يتكون المفتاح من أرقام موجبة فقط (مثل 3421567 أو 3 4 2 1 5 6 7).' };
    }

    const nums = tokens.map((t) => parseInt(t, 10));
    const n = nums.length;
    if (n < 2 || n > 9) {
      return { valid: false, reason: 'يجب أن يكون عدد الأعمدة في المفتاح بين 2 و 9 (مثلاً 3421567).' };
    }

    const sorted = nums.slice().sort((a, b) => a - b);
    for (let i = 0; i < n; i++) {
      if (sorted[i] !== i + 1) {
        return {
          valid: false,
          reason: `المفتاح يجب أن يكون تبديلة كاملة للأرقام من 1 إلى ${n} دون تكرار أو نقص (مثل 3421567).`,
        };
      }
    }

    return { valid: true, keyDigits: nums };
  }

  function runRowTransposition(text, keyStr, mode) {
    const isEncrypt = mode === 'encrypt';
    const { keyDigits } = parseRowTransKey(keyStr);
    const cols = keyDigits.length;
    const rawLetters = text.toUpperCase().replace(/[^A-Z]/g, '');

    let paddedCount = 0;
    let letters = rawLetters;
    if (isEncrypt && letters.length % cols !== 0) {
      paddedCount = cols - (letters.length % cols);
      letters += 'X'.repeat(paddedCount);
    }

    const rows = Math.ceil(letters.length / cols);
    const grid = Array.from({ length: rows }, () => Array(cols).fill(''));
    const columnOrder = [];

    // Order of physical column indices sorted by key number (1..cols)
    for (let kNum = 1; kNum <= cols; kNum++) {
      const colIdx = keyDigits.indexOf(kNum);
      columnOrder.push({ keyNum: kNum, colIdx });
    }

    let output = '';
    const columnSlices = [];

    if (isEncrypt) {
      // Write row by row
      for (let i = 0; i < letters.length; i++) {
        grid[Math.floor(i / cols)][i % cols] = letters[i];
      }
      // Read column by column in key order (1..cols)
      for (const { keyNum, colIdx } of columnOrder) {
        let colStr = '';
        for (let r = 0; r < rows; r++) {
          colStr += grid[r][colIdx];
        }
        columnSlices.push({ keyNum, colIdx, text: colStr });
        output += colStr;
      }
    } else {
      // Determine height of each physical column (supports both full and ragged lengths)
      const fullColsCount = letters.length % cols === 0 ? cols : letters.length % cols;
      let cursor = 0;

      for (const { keyNum, colIdx } of columnOrder) {
        const colHeight = colIdx < fullColsCount ? rows : rows - 1;
        const slice = letters.slice(cursor, cursor + colHeight);
        cursor += colHeight;
        columnSlices.push({ keyNum, colIdx, text: slice });
        for (let r = 0; r < colHeight; r++) {
          grid[r][colIdx] = slice[r];
        }
      }

      // Read row by row
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c]) output += grid[r][c];
        }
      }
    }

    return {
      output,
      mode,
      algorithmId: 'rowtransposition',
      steps: {
        type: 'rowtransposition',
        mode,
        keyDigits,
        cols,
        rows,
        rawLetters,
        paddedCount,
        grid,
        columnSlices,
      },
    };
  }

  const rowTranspositionCipher = {
    id: 'rowtransposition',
    name: 'تبديل الصفوف والأعمدة',
    englishName: 'Row Transposition',
    category: 'classical',
    available: true,
    meta: {
      summary:
        'خوارزمية تبديل مواقع تعتمد على كتابة النص أفقياً صفاً تلو الآخر داخل مصفوفة، ثم قراءة الأعمدة عمودياً بترتيب مفتاح رقمي (مثل 3 4 2 1 5 6 7) بدءاً بالعمود رقم 1 حتى آخر رقم.',
      inputRequirements:
        'النص: أحرف إنجليزية (A–Z) وتُزال المسافات تلقائياً (وتُضاف X لإكمال الصف الأخير عند الحاجة). المفتاح: تبديلة أرقام من 1 إلى N (مثل 3421567).',
      securityLevel: 'ضعيف (تبديل مواقع — أقوى عند التكرار المتعدد)',
      securityBadge: 'warning',
      vulnerability:
        'تُحافظ على تكرار الحروف كما هو دون تغيير لأنها تبديل مواقع فقط، ويمكن كسرها عبر تحليل أنماط الأزواج الحرفية (Anagramming) وتخمين ترتيب الأعمدة، إلا أنها تصبح أقوى عند تطبيقها أكثر من مرة.',
    },
    example: {
      text: 'attackpostponeduntiltwoamxyz',
      key: '3421567',
      description: 'مثال المحاضرة (Stallings): attackpostponeduntiltwoamxyz + 3421567 → APTMTTNAAODWTSUOCOIXKNLYPETZ',
    },
    fields: {
      textLabel: 'النص (أحرف إنجليزية A–Z)',
      textPlaceholder: 'مثال: attackpostponeduntiltwoamxyz',
      textHint: 'أحرف إنجليزية (A–Z) — تُزال المسافات وتُرتب داخل صفوف الجدول',
      textDir: 'ltr',
      keyLabel: 'المفتاح الرقمي للأعمدة (Column Key)',
      keyPlaceholder: 'مثال: 3421567',
      keyHint: 'أرقام من 1 إلى N دون تكرار (مثل 3421567 أو 3 4 2 1 5 6 7)',
      keyType: 'text',
      keyDir: 'ltr',
    },
    validate(text, key) {
      const errors = { text: '', key: '' };
      const trimmedText = (text || '').trim();
      const lettersOnly = trimmedText.replace(/[^A-Za-z]/g, '');

      if (!trimmedText) {
        errors.text = 'يرجى إدخال النص المراد تشفيره أو فك تشفيره.';
      } else if (!/^[A-Za-z ]+$/.test(trimmedText)) {
        errors.text = 'يُسمح فقط بالأحرف الإنجليزية (A–Z) والمسافات.';
      } else if (lettersOnly.length < 2) {
        errors.text = 'يجب أن يحتوي النص على حرفين إنجليزيين على الأقل.';
      }

      const keyCheck = parseRowTransKey(key);
      if (!keyCheck.valid) {
        errors.key = keyCheck.reason;
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
      };
    },
    encrypt(text, key) {
      return runRowTransposition(text, key, 'encrypt');
    },
    decrypt(text, key) {
      return runRowTransposition(text, key, 'decrypt');
    },
  };

  /* =========================================================================
   * 9. RSA Asymmetric Cipher (Exact BigInt Arithmetic)
   * ========================================================================= */

  const RSA_PRIME_POOL = [
    17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97,
    101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173,
    179, 181, 191, 193, 197, 199,
  ];

  function isPrimeBigInt(n) {
    if (n < 2n) return { isPrime: false, divisor: null };
    if (n === 2n || n === 3n) return { isPrime: true };
    if (n % 2n === 0n) return { isPrime: false, divisor: 2n };
    if (n % 3n === 0n) return { isPrime: false, divisor: 3n };
    for (let i = 5n; i * i <= n; i += 6n) {
      if (n % i === 0n) return { isPrime: false, divisor: i };
      if (n % (i + 2n) === 0n) return { isPrime: false, divisor: i + 2n };
    }
    return { isPrime: true };
  }

  function gcdBigInt(a, b) {
    let x = a < 0n ? -a : a;
    let y = b < 0n ? -b : b;
    while (y !== 0n) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x;
  }

  function modInverseBigInt(e, phi) {
    let oldR = ((e % phi) + phi) % phi;
    let r = phi;
    let oldS = 1n;
    let s = 0n;

    while (r !== 0n) {
      const q = oldR / r;
      const tmpR = oldR - q * r;
      oldR = r;
      r = tmpR;

      const tmpS = oldS - q * s;
      oldS = s;
      s = tmpS;
    }

    if (oldR !== 1n) return null;
    return ((oldS % phi) + phi) % phi;
  }

  function modPowBigInt(base, exponent, modulus) {
    if (modulus === 1n) return 0n;
    let result = 1n;
    let b = ((base % modulus) + modulus) % modulus;
    let exp = exponent;
    while (exp > 0n) {
      if ((exp & 1n) === 1n) {
        result = (result * b) % modulus;
      }
      exp >>= 1n;
      b = (b * b) % modulus;
    }
    return result;
  }

  function chooseDefaultRsaE(phi) {
    const preferred = [17n, 65537n, 3n, 5n, 7n, 11n, 13n, 19n, 23n, 29n];
    for (const candidate of preferred) {
      if (candidate > 1n && candidate < phi && gcdBigInt(candidate, phi) === 1n) {
        return candidate;
      }
    }
    for (let e = 3n; e < phi; e += 2n) {
      if (gcdBigInt(e, phi) === 1n) return e;
    }
    return null;
  }

  function generateRandomRsaKey() {
    let p;
    let q;
    do {
      p = RSA_PRIME_POOL[secureRandomInt(RSA_PRIME_POOL.length)];
      q = RSA_PRIME_POOL[secureRandomInt(RSA_PRIME_POOL.length)];
    } while (p === q || p * q <= 256);

    const phi = BigInt(p - 1) * BigInt(q - 1);
    const e = chooseDefaultRsaE(phi);
    return `${p},${q},${e.toString()}`;
  }

  function inspectRsaKey(keyStr) {
    const parts = (keyStr || '').split(',').map((s) => s.trim());
    const pStr = parts[0] || '';
    const qStr = parts[1] || '';
    const eStr = parts[2] || '';

    if (!pStr || !qStr) {
      return {
        valid: false,
        empty: !pStr && !qStr,
        reason: 'يرجى إدخال العددين الأوليين p و q (أو الضغط على «توليد أرقام أولية عشوائية»).',
      };
    }

    if (!/^\d+$/.test(pStr) || !/^\d+$/.test(qStr)) {
      return {
        valid: false,
        reason: 'يجب أن يكون كل من p و q عدداً صحيحاً موجباً.',
      };
    }

    const p = BigInt(pStr);
    const q = BigInt(qStr);

    if (p > 1000000n || q > 1000000n) {
      return {
        valid: false,
        reason: 'لأغراض المختبر التعليمي، يرجى استخدام أعداد أولية أصغر من 1,000,000.',
      };
    }

    const pCheck = isPrimeBigInt(p);
    if (!pCheck.isPrime) {
      const divNote = pCheck.divisor ? ` (يقبل القسمة على ${pCheck.divisor})` : '';
      return {
        valid: false,
        p,
        q,
        reason: `العدد p = ${p} ليس عدداً أولياً${divNote}. يرجى إدخال عدد أولي مثل 61.`,
      };
    }

    const qCheck = isPrimeBigInt(q);
    if (!qCheck.isPrime) {
      const divNote = qCheck.divisor ? ` (يقبل القسمة على ${qCheck.divisor})` : '';
      return {
        valid: false,
        p,
        q,
        reason: `العدد q = ${q} ليس عدداً أولياً${divNote}. يرجى إدخال عدد أولي مثل 53.`,
      };
    }

    if (p === q) {
      return {
        valid: false,
        p,
        q,
        reason: 'يجب أن يكون العددان الأوليان p و q مختلفين (p ≠ q).',
      };
    }

    const n = p * q;
    const phi = (p - 1n) * (q - 1n);

    if (phi <= 2n) {
      return {
        valid: false,
        p,
        q,
        n,
        phi,
        reason: 'العددان الأوليان صغيران جداً (φ(n) ≤ 2). اختر أعداداً أولية أكبر قليلاً مثل 17 و 23.',
      };
    }

    let e;
    let autoE = false;

    if (!eStr) {
      e = chooseDefaultRsaE(phi);
      autoE = true;
    } else {
      if (!/^\d+$/.test(eStr)) {
        return {
          valid: false,
          p,
          q,
          n,
          phi,
          reason: 'الأس العام e يجب أن يكون عدداً صحيحاً موجباً (أو اتركه فارغاً للاختيار التلقائي).',
        };
      }
      e = BigInt(eStr);
      if (e <= 1n || e >= phi) {
        return {
          valid: false,
          p,
          q,
          n,
          phi,
          reason: `يجب أن يحقق الأس العام e الشرط: 1 < e < φ(n) أي بين 2 و ${phi - 1n}.`,
        };
      }
      const g = gcdBigInt(e, phi);
      if (g !== 1n) {
        return {
          valid: false,
          p,
          q,
          n,
          phi,
          reason: `الأس العام e = ${e} غير صالح لأن gcd(${e}, ${phi}) = ${g} ≠ 1. اختر عدداً أولياً نسبياً مع φ(n).`,
        };
      }
    }

    const d = modInverseBigInt(e, phi);
    if (d === null) {
      return {
        valid: false,
        p,
        q,
        n,
        phi,
        reason: 'تعذر إيجاد المعكوس الضربي d في mod φ(n).',
      };
    }

    return {
      valid: true,
      p,
      q,
      n,
      phi,
      e,
      d,
      autoE,
    };
  }

  function runRSA(text, keyStr, mode) {
    const isEncrypt = mode === 'encrypt';
    const keyInfo = inspectRsaKey(keyStr);
    const { n, e, d } = keyInfo;
    const trimmed = text.trim();
    const blocks = [];

    if (isEncrypt) {
      const isSingleNumber = /^\d+$/.test(trimmed);
      if (isSingleNumber) {
        const m = BigInt(trimmed);
        const c = modPowBigInt(m, e, n);
        const asciiChar = m >= 32n && m <= 126n ? String.fromCharCode(Number(m)) : null;
        blocks.push({
          index: 1,
          label: asciiChar ? `${m} ('${asciiChar}')` : m.toString(),
          inputNum: m.toString(),
          outputNum: c.toString(),
          equation: `${m}^${e} mod ${n} = ${c}`,
          charPreview: asciiChar,
        });

        return {
          output: c.toString(),
          mode,
          algorithmId: 'rsa',
          steps: {
            type: 'rsa',
            mode,
            inputKind: 'number',
            keyInfo,
            blocks,
          },
        };
      }

      // Short text mode (encrypt each character code)
      const cipherNumbers = [];
      for (let i = 0; i < trimmed.length; i++) {
        const ch = trimmed[i];
        const code = BigInt(ch.charCodeAt(0));
        const c = modPowBigInt(code, e, n);
        cipherNumbers.push(c.toString());
        blocks.push({
          index: i + 1,
          label: `'${ch}' (Code ${code})`,
          inputNum: code.toString(),
          outputNum: c.toString(),
          equation: `${code}^${e} mod ${n} = ${c}`,
          charPreview: ch,
        });
      }

      return {
        output: cipherNumbers.join(' '),
        mode,
        algorithmId: 'rsa',
        steps: {
          type: 'rsa',
          mode,
          inputKind: 'text',
          keyInfo,
          blocks,
        },
      };
    }

    // Decrypt mode: single number or space/comma-separated numbers
    const tokens = trimmed.split(/[\s,]+/).filter(Boolean);
    const isMulti = tokens.length > 1;
    const plainNumbers = [];
    let decodedChars = '';
    let allPrintable = true;

    tokens.forEach((tok, idx) => {
      const c = BigInt(tok);
      const m = modPowBigInt(c, d, n);
      plainNumbers.push(m.toString());
      const numVal = Number(m);
      const isPrintable = m >= 32n && m <= 65535n && (m <= 126n || m >= 160n);
      const ch = isPrintable ? String.fromCharCode(numVal) : null;
      if (ch) {
        decodedChars += ch;
      } else {
        allPrintable = false;
      }

      blocks.push({
        index: idx + 1,
        label: `C${idx + 1} = ${c}`,
        inputNum: c.toString(),
        outputNum: m.toString(),
        equation: `${c}^${d} mod ${n} = ${m}`,
        charPreview: ch,
      });
    });

    const output = isMulti && allPrintable ? decodedChars : plainNumbers.join(' ');

    return {
      output,
      mode,
      algorithmId: 'rsa',
      steps: {
        type: 'rsa',
        mode,
        inputKind: isMulti ? 'text' : 'number',
        decodedTextPreview: allPrintable && decodedChars ? decodedChars : null,
        numericResult: plainNumbers.join(' '),
        keyInfo,
        blocks,
      },
    };
  }

  const rsaCipher = {
    id: 'rsa',
    name: 'خوارزمية RSA',
    englishName: 'RSA Asymmetric',
    category: 'asymmetric',
    available: true,
    inspectKey: inspectRsaKey,
    meta: {
      summary:
        'أشهر خوارزمية تشفير غير متماثل (Public-Key Cryptography) تعتمد على مفتاحين مختلفين: مفتاح عام (e, n) للتشفير ومفتاح خاص (d, n) لفك التشفير، يُشتقّان من عددين أوليين p و q باستخدام دالة أويلر φ(n) والحساب المعياري الدقيق عبر BigInt.',
      inputRequirements:
        'المفاتيح: عددان أوليان مختلفان p و q (مثل 61 و 53، مع خيار تحديد e أو تركه تلقائياً). الإدخال: عدد صحيح أصغر من n (مثل 65) أو نص قصير (مثل HI) وعند فك التشفير أعداد مشفرة مفصولة بمسافات.',
      securityLevel: 'قوي جداً عملياً (بمفاتيح ≥ 2048 بت) — تعليمي بأعداد صغيرة',
      securityBadge: 'info',
      vulnerability:
        'يعتمد أمان RSA على صعوبة تحليل العدد الضخم n = p × q إلى عوامله الأولية (Integer Factorization). في هذا المختبر نستخدم أعداداً أولية صغيرة لتسهيل الشرح، ما يجعل تحليلها فورياً؛ أما في الواقع فيُشترط استخدام أعداد أولية بطول 2048–4096 بت مع حشو احتمالي (OAEP).',
    },
    example: {
      text: '65',
      key: '61,53,17',
      description: 'مثال RSA الشهير: p=61, q=53, e=17 (n=3233, d=2753) وتشفير M=65 → C=2790',
    },
    fields: {
      textLabel: 'الرسالة (رقم أصغر من n أو نص قصير)',
      textPlaceholder: 'مثال رقمي: 65 — أو نص قصير: HI',
      textHint: 'للتشفير: رقم (0 ≤ M < n) أو نص قصير (حتى 24 حرفاً). لفك التشفير: رقم أو أرقام مفصولة بمسافات.',
      textDir: 'ltr',
      keyLabel: 'توليد مفاتيح RSA (العددان الأوليان p و q)',
      keyPlaceholder: '61,53,17',
      keyHint: 'أدخل عددين أوليين مختلفين p و q، واترك e فارغاً لاختياره تلقائياً أو أدخله يدوياً',
      keyType: 'rsa',
      keyDir: 'ltr',
      keyGenerator: {
        label: 'توليد أرقام أولية عشوائية',
        generate() {
          return { key: generateRandomRsaKey() };
        },
      },
    },
    validate(text, key, mode) {
      const errors = { text: '', key: '' };
      const trimmedText = (text || '').trim();
      const rsaCheck = inspectRsaKey(key);

      if (!rsaCheck.valid) {
        errors.key = rsaCheck.reason;
      }

      if (!trimmedText) {
        errors.text = 'يرجى إدخال رقم (أصغر من n) أو نص قصير للتشفير أو أرقام مشفرة لفك التشفير.';
      } else if (mode === 'decrypt') {
        const tokens = trimmedText.split(/[\s,]+/).filter(Boolean);
        if (!tokens.length || tokens.some((t) => !/^\d+$/.test(t))) {
          errors.text = 'لفك التشفير في RSA يجب إدخال عدد صحيح مشفر (أو عدة أعداد مفصولة بمسافات).';
        } else if (rsaCheck.valid) {
          const tooBig = tokens.find((t) => BigInt(t) >= rsaCheck.n);
          if (tooBig) {
            errors.text = `القيمة المشفرة ${tooBig} يجب أن تكون أصغر من n = ${rsaCheck.n}.`;
          }
        }
      } else {
        if (/^\d+$/.test(trimmedText)) {
          if (rsaCheck.valid && BigInt(trimmedText) >= rsaCheck.n) {
            errors.text = `الرقم المدخل (${trimmedText}) يجب أن يكون أصغر من n = ${rsaCheck.n}.`;
          }
        } else if (trimmedText.length > 24) {
          errors.text = 'للتوضيح التعليمي، يرجى إدخال نص قصير لا يتجاوز 24 حرفاً.';
        } else if (rsaCheck.valid) {
          for (let i = 0; i < trimmedText.length; i++) {
            const code = BigInt(trimmedText.charCodeAt(i));
            if (code >= rsaCheck.n) {
              errors.text = `قيمة الحرف '${trimmedText[i]}' (${code}) أكبر من أو تساوي n = ${rsaCheck.n}. اختر أعداداً أولية أكبر بحيث n > ${code}.`;
              break;
            }
          }
        }
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
        rsaCheck,
      };
    },
    encrypt(text, key) {
      return runRSA(text, key, 'encrypt');
    },
    decrypt(text, key) {
      return runRSA(text, key, 'decrypt');
    },
  };

  /* =========================================================================
   * 10. SHA-256 Hashing, Salting & Avalanche Effect (Web Crypto API)
   * ========================================================================= */

  function hexToBinaryString(hex) {
    let bits = '';
    for (let i = 0; i < hex.length; i++) {
      bits += parseInt(hex[i], 16).toString(2).padStart(4, '0');
    }
    return bits;
  }

  function generateRandomSalt(byteLength) {
    const len = byteLength || 8;
    const bytes = new Uint8Array(len);
    if (typeof global.crypto !== 'undefined' && typeof global.crypto.getRandomValues === 'function') {
      global.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  async function computeSha256Hex(text) {
    if (
      typeof global.crypto === 'undefined' ||
      typeof global.crypto.subtle === 'undefined'
    ) {
      throw new Error(
        'واجهة Web Crypto API غير متاحة في هذا المتصفح لحساب SHA-256. يرجى استخدام متصفح حديث.'
      );
    }
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await global.crypto.subtle.digest('SHA-256', data);
    const hashBytes = new Uint8Array(hashBuffer);
    const hex = Array.from(hashBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return {
      hex,
      bits: hexToBinaryString(hex),
      inputBytes: data.length,
    };
  }

  function compareSha256Hashes(hexA, hexB) {
    const bitsA = hexToBinaryString(hexA);
    const bitsB = hexToBinaryString(hexB);
    let diffBits = 0;
    for (let i = 0; i < bitsA.length; i++) {
      if (bitsA[i] !== bitsB[i]) diffBits++;
    }
    let diffHexChars = 0;
    for (let i = 0; i < hexA.length; i++) {
      if (hexA[i] !== hexB[i]) diffHexChars++;
    }
    return {
      diffBits,
      totalBits: 256,
      percent: Number(((diffBits / 256) * 100).toFixed(2)),
      diffHexChars,
      totalHexChars: 64,
    };
  }

  async function runSHA256(text, salt) {
    const cleanSalt = (salt || '').trim();
    const plainHash = await computeSha256Hex(text);

    let saltedHash = null;
    let saltedInput = null;
    let saltDiff = null;

    if (cleanSalt) {
      saltedInput = `${cleanSalt}:${text}`;
      saltedHash = await computeSha256Hex(saltedInput);
      saltDiff = compareSha256Hashes(plainHash.hex, saltedHash.hex);
    }

    // Default Avalanche Effect pair (Hello vs hello)
    const avalancheA = 'Hello';
    const avalancheB = 'hello';
    const [avHashA, avHashB] = await Promise.all([
      computeSha256Hex(avalancheA),
      computeSha256Hex(avalancheB),
    ]);
    const avDiff = compareSha256Hashes(avHashA.hex, avHashB.hex);

    return {
      output: saltedHash ? saltedHash.hex : plainHash.hex,
      mode: 'hash',
      algorithmId: 'sha256',
      steps: {
        type: 'sha256',
        mode: 'hash',
        text,
        salt: cleanSalt,
        plainHash,
        saltedInput,
        saltedHash,
        saltDiff,
        avalanche: {
          textA: avalancheA,
          textB: avalancheB,
          hashA: avHashA.hex,
          hashB: avHashB.hex,
          diff: avDiff,
        },
      },
    };
  }

  const sha256Cipher = {
    id: 'sha256',
    name: 'دالة التجزئة SHA-256',
    englishName: 'SHA-256 Hash & Salt',
    category: 'asymmetric',
    available: true,
    isAsync: true,
    isOneWay: true,
    liveUpdate: true,
    computeHash: computeSha256Hex,
    compareHashes: compareSha256Hashes,
    meta: {
      summary:
        'دالة تجزئة تشفيرية (Cryptographic Hash Function) تحوّل أي نص مهما كان طوله (عربي أو إنجليزي) إلى بصمة رقمية ثابتة الطول (256 بت = 64 خانة ست عشرية) عبر Web Crypto API، وتُستخدم للتحقق من سلامة الملفات وتخزين كلمات المرور بأمان مع Salt.',
      inputRequirements:
        'النص: أي نص بأي لغة (عربي، إنجليزي، أرقام، إيموجي) ويُحسب فورياً. خانة Salt اختيارية لإضافة قيمة عشوائية قبل التجزئة.',
      securityLevel: 'آمن جداً للتجزئة — عملية أحادية الاتجاه (One-Way)',
      securityBadge: 'success',
      vulnerability:
        'ملاحظة أمنية حاسمة: التجزئة عملية ذات اتجاه واحد (One-way) وليست تشفيراً قابلاً للعكس (لا يمكن استرجاع النص الأصلي من البصمة). لكن عند تخزين كلمات المرور بدون Salt تكون عرضة لهجمات جداول قوس قزح (Rainbow Tables)، لذلك نضيف Salt عشوائياً فريداً لكل مستخدم.',
    },
    example: {
      text: 'مرحباً CryptoLab 2026',
      key: 'c9f4a21b8e7d305f',
      description: 'مثال SHA-256 لنص عربي/إنجليزي مع Salt عشوائي وتوضيح تأثير الانهيار (Hello ↔ hello)',
    },
    fields: {
      textLabel: 'النص المراد تجزئته (عربي أو إنجليزي)',
      textPlaceholder: 'اكتب أي نص هنا لحساب بصمة SHA-256 فورياً...',
      textHint: 'يدعم العربية والإنجليزية والإيموجي — يتحدث الناتج تلقائياً أثناء الكتابة',
      textDir: 'auto',
      keyLabel: 'قيمة الملح الاختيارية (Salt — اختياري)',
      keyPlaceholder: 'اتركه فارغاً أو اضغط «توليد Salt عشوائي»',
      keyHint: 'إضافة Salt فريد يغيّر البصمة جذرياً ويحمي كلمات المرور من هجمات Rainbow Tables',
      keyType: 'text',
      keyDir: 'ltr',
      primaryActionLabel: 'حساب بصمة SHA-256',
      keyGenerator: {
        label: 'توليد Salt عشوائي',
        generate() {
          return { key: generateRandomSalt(8) };
        },
      },
    },
    validate(text) {
      const errors = { text: '', key: '' };
      if (!text || text.length === 0) {
        errors.text = 'يرجى إدخال نص لحساب بصمة SHA-256 الخاصة به.';
      }
      return {
        valid: !errors.text,
        errors,
      };
    },
    encrypt(text, salt) {
      return runSHA256(text, salt);
    },
    decrypt() {
      throw new Error('دالة التجزئة SHA-256 أحادية الاتجاه ولا يمكن فك تشفيرها.');
    },
  };

  /* =========================================================================
   * 11. AES-128 Educational (Full NIST FIPS-197 4×4 State Matrix & 10 Rounds)
   * ========================================================================= */

  const AES_SBOX = [
    0x63, 0x7c, 0x77, 0x7b, 0xf2, 0x6b, 0x6f, 0xc5, 0x30, 0x01, 0x67, 0x2b, 0xfe, 0xd7, 0xab, 0x76,
    0xca, 0x82, 0xc9, 0x7d, 0xfa, 0x59, 0x47, 0xf0, 0xad, 0xd4, 0xa2, 0xaf, 0x9c, 0xa4, 0x72, 0xc0,
    0xb7, 0xfd, 0x93, 0x26, 0x36, 0x3f, 0xf7, 0xcc, 0x34, 0xa5, 0xe5, 0xf1, 0x71, 0xd8, 0x31, 0x15,
    0x04, 0xc7, 0x23, 0xc3, 0x18, 0x96, 0x05, 0x9a, 0x07, 0x12, 0x80, 0xe2, 0xeb, 0x27, 0xb2, 0x75,
    0x09, 0x83, 0x2c, 0x1a, 0x1b, 0x6e, 0x5a, 0xa0, 0x52, 0x3b, 0xd6, 0xb3, 0x29, 0xe3, 0x2f, 0x84,
    0x53, 0xd1, 0x00, 0xed, 0x20, 0xfc, 0xb1, 0x5b, 0x6a, 0xcb, 0xbe, 0x39, 0x4a, 0x4c, 0x58, 0xcf,
    0xd0, 0xef, 0xaa, 0xfb, 0x43, 0x4d, 0x33, 0x85, 0x45, 0xf9, 0x02, 0x7f, 0x50, 0x3c, 0x9f, 0xa8,
    0x51, 0xa3, 0x40, 0x8f, 0x92, 0x9d, 0x38, 0xf5, 0xbc, 0xb6, 0xda, 0x21, 0x10, 0xff, 0xf3, 0xd2,
    0xcd, 0x0c, 0x13, 0xec, 0x5f, 0x97, 0x44, 0x17, 0xc4, 0xa7, 0x7e, 0x3d, 0x64, 0x5d, 0x19, 0x73,
    0x60, 0x81, 0x4f, 0xdc, 0x22, 0x2a, 0x90, 0x88, 0x46, 0xee, 0xb8, 0x14, 0xde, 0x5e, 0x0b, 0xdb,
    0xe0, 0x32, 0x3a, 0x0a, 0x49, 0x06, 0x24, 0x5c, 0xc2, 0xd3, 0xac, 0x62, 0x91, 0x95, 0xe4, 0x79,
    0xe7, 0xc8, 0x37, 0x6d, 0x8d, 0xd5, 0x4e, 0xa9, 0x6c, 0x56, 0xf4, 0xea, 0x65, 0x7a, 0xae, 0x08,
    0xba, 0x78, 0x25, 0x2e, 0x1c, 0xa6, 0xb4, 0xc6, 0xe8, 0xdd, 0x74, 0x1f, 0x4b, 0xbd, 0x8b, 0x8a,
    0x70, 0x3e, 0xb5, 0x66, 0x48, 0x03, 0xf6, 0x0e, 0x61, 0x35, 0x57, 0xb9, 0x86, 0xc1, 0x1d, 0x9e,
    0xe1, 0xf8, 0x98, 0x11, 0x69, 0xd9, 0x8e, 0x94, 0x9b, 0x1e, 0x87, 0xe9, 0xce, 0x55, 0x28, 0xdf,
    0x8c, 0xa1, 0x89, 0x0d, 0xbf, 0xe6, 0x42, 0x68, 0x41, 0x99, 0x2d, 0x0f, 0xb0, 0x54, 0xbb, 0x16,
  ];

  const AES_INV_SBOX = new Array(256);
  for (let i = 0; i < 256; i++) {
    AES_INV_SBOX[AES_SBOX[i]] = i;
  }

  const AES_RCON = [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36];

  function aesByteHex(b) {
    return (b & 0xff).toString(16).padStart(2, '0').toUpperCase();
  }

  function aesHexToBytes(hexStr) {
    const clean = hexStr.replace(/\s+/g, '');
    const bytes = [];
    for (let i = 0; i < 32; i += 2) {
      bytes.push(parseInt(clean.slice(i, i + 2), 16));
    }
    return bytes;
  }

  function aesBytesToState(bytes) {
    // 4x4 matrix stored as [row][col], filled column-major per FIPS-197
    const state = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];
    for (let i = 0; i < 16; i++) {
      state[i % 4][Math.floor(i / 4)] = bytes[i];
    }
    return state;
  }

  function aesStateToHex(state) {
    let out = '';
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out += aesByteHex(state[r][c]);
      }
    }
    return out;
  }

  function aesCloneState(state) {
    return state.map((row) => row.slice());
  }

  function aesStateHexGrid(state) {
    return state.map((row) => row.map(aesByteHex));
  }

  function aesGfMul(a, b) {
    let p = 0;
    let x = a & 0xff;
    let y = b & 0xff;
    for (let i = 0; i < 8; i++) {
      if (y & 1) p ^= x;
      const hiBit = x & 0x80;
      x = (x << 1) & 0xff;
      if (hiBit) x ^= 0x1b;
      y >>= 1;
    }
    return p & 0xff;
  }

  function aesExpandKey(keyBytes) {
    const words = [];
    for (let i = 0; i < 4; i++) {
      words.push([keyBytes[4 * i], keyBytes[4 * i + 1], keyBytes[4 * i + 2], keyBytes[4 * i + 3]]);
    }
    for (let i = 4; i < 44; i++) {
      let temp = words[i - 1].slice();
      if (i % 4 === 0) {
        // RotWord + SubWord + Rcon
        temp = [
          AES_SBOX[temp[1]] ^ AES_RCON[i / 4 - 1],
          AES_SBOX[temp[2]],
          AES_SBOX[temp[3]],
          AES_SBOX[temp[0]],
        ];
      }
      const prev = words[i - 4];
      words.push([
        prev[0] ^ temp[0],
        prev[1] ^ temp[1],
        prev[2] ^ temp[2],
        prev[3] ^ temp[3],
      ]);
    }
    const roundKeys = [];
    for (let r = 0; r <= 10; r++) {
      const flat = [];
      for (let w = 0; w < 4; w++) {
        flat.push(...words[r * 4 + w]);
      }
      roundKeys.push(aesBytesToState(flat));
    }
    return roundKeys;
  }

  function aesSubBytes(state, inverse) {
    const box = inverse ? AES_INV_SBOX : AES_SBOX;
    return state.map((row) => row.map((b) => box[b]));
  }

  function aesShiftRows(state, inverse) {
    const out = aesCloneState(state);
    for (let r = 1; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const srcCol = inverse ? (c - r + 4) % 4 : (c + r) % 4;
        out[r][c] = state[r][srcCol];
      }
    }
    return out;
  }

  function aesMixColumns(state, inverse) {
    const out = aesCloneState(state);
    const mat = inverse
      ? [
          [14, 11, 13, 9],
          [9, 14, 11, 13],
          [13, 9, 14, 11],
          [11, 13, 9, 14],
        ]
      : [
          [2, 3, 1, 1],
          [1, 2, 3, 1],
          [1, 1, 2, 3],
          [3, 1, 1, 2],
        ];
    for (let c = 0; c < 4; c++) {
      const col = [state[0][c], state[1][c], state[2][c], state[3][c]];
      for (let r = 0; r < 4; r++) {
        out[r][c] =
          aesGfMul(mat[r][0], col[0]) ^
          aesGfMul(mat[r][1], col[1]) ^
          aesGfMul(mat[r][2], col[2]) ^
          aesGfMul(mat[r][3], col[3]);
      }
    }
    return out;
  }

  function aesAddRoundKey(state, roundKey) {
    const out = aesCloneState(state);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        out[r][c] = state[r][c] ^ roundKey[r][c];
      }
    }
    return out;
  }

  function runAES128(hexBlock, hexKey, mode) {
    const isEncrypt = mode === 'encrypt';
    const blockBytes = aesHexToBytes(hexBlock);
    const keyBytes = aesHexToBytes(hexKey);
    const roundKeys = aesExpandKey(keyBytes);

    let state = aesBytesToState(blockBytes);
    const timeline = [];

    timeline.push({
      round: 0,
      op: 'initial',
      opLabel: 'الحالة الابتدائية (Initial State)',
      desc: 'تنظيم البايتات الـ 16 المدخلة داخل مصفوفة الحالة 4×4 عموداً بعد عمود (Column-Major).',
      beforeState: aesStateHexGrid(state),
      afterState: aesStateHexGrid(state),
      roundKey: null,
    });

    if (isEncrypt) {
      // Round 0: Initial AddRoundKey
      const b0 = aesStateHexGrid(state);
      state = aesAddRoundKey(state, roundKeys[0]);
      timeline.push({
        round: 0,
        op: 'addroundkey',
        opLabel: 'AddRoundKey (الجولة 0)',
        desc: 'تطبيق XOR بين مصفوفة الحالة ومفتاح الجولة الابتدائي K0 قبل بدء الجولات العشر.',
        beforeState: b0,
        afterState: aesStateHexGrid(state),
        roundKey: aesStateHexGrid(roundKeys[0]),
      });

      for (let r = 1; r <= 10; r++) {
        // 1. SubBytes
        const bSub = aesStateHexGrid(state);
        state = aesSubBytes(state, false);
        timeline.push({
          round: r,
          op: 'subbytes',
          opLabel: `SubBytes (الجولة ${r})`,
          desc: 'استبدال كل بايت بشكل غير خطي عبر جدول التعويض القياسي AES S-Box لتحقيق خاصية الإرباك (Confusion).',
          beforeState: bSub,
          afterState: aesStateHexGrid(state),
          roundKey: null,
        });

        // 2. ShiftRows
        const bShift = aesStateHexGrid(state);
        state = aesShiftRows(state, false);
        timeline.push({
          round: r,
          op: 'shiftrows',
          opLabel: `ShiftRows (الجولة ${r})`,
          desc: 'إزاحة دائرية أفقية لليسار: الصف 0 ثابت، الصف 1 بمقدار 1، الصف 2 بمقدار 2، الصف 3 بمقدار 3.',
          beforeState: bShift,
          afterState: aesStateHexGrid(state),
          roundKey: null,
        });

        // 3. MixColumns (Rounds 1..9 only)
        if (r < 10) {
          const bMix = aesStateHexGrid(state);
          state = aesMixColumns(state, false);
          timeline.push({
            round: r,
            op: 'mixcolumns',
            opLabel: `MixColumns (الجولة ${r})`,
            desc: 'خلط كل عمود على حدة بضربه في مصفوفة ثابتة ضمن حقل غالوا GF(2⁸) لتحقيق خاصية الانتشار (Diffusion).',
            beforeState: bMix,
            afterState: aesStateHexGrid(state),
            roundKey: null,
          });
        }

        // 4. AddRoundKey
        const bArk = aesStateHexGrid(state);
        state = aesAddRoundKey(state, roundKeys[r]);
        timeline.push({
          round: r,
          op: 'addroundkey',
          opLabel: `AddRoundKey (الجولة ${r}${r === 10 ? ' — الأخيرة' : ''})`,
          desc:
            r === 10
              ? 'تطبيق XOR مع المفتاح النهائي K10 (تُستثنى عملية MixColumns في الجولة العاشرة الأخيرة) لإنتاج النص المشفر.'
              : `تطبيق عملية XOR بت-بـ-بت بين مصفوفة الحالة ومفتاح الجولة المشتق K${r}.`,
          beforeState: bArk,
          afterState: aesStateHexGrid(state),
          roundKey: aesStateHexGrid(roundKeys[r]),
        });
      }
    } else {
      // FIPS-197 Inverse Cipher
      const b0 = aesStateHexGrid(state);
      state = aesAddRoundKey(state, roundKeys[10]);
      timeline.push({
        round: 10,
        op: 'addroundkey',
        opLabel: 'AddRoundKey (الجولة 10 — بداية فك التشفير)',
        desc: 'تطبيق XOR بين الكتلة المشفرة ومفتاح الجولة الأخير K10 للبدء بعكس الجولات.',
        beforeState: b0,
        afterState: aesStateHexGrid(state),
        roundKey: aesStateHexGrid(roundKeys[10]),
      });

      for (let r = 9; r >= 0; r--) {
        const bShift = aesStateHexGrid(state);
        state = aesShiftRows(state, true);
        timeline.push({
          round: r,
          op: 'shiftrows',
          opLabel: `InvShiftRows (نحو الجولة ${r})`,
          desc: 'إزاحة دائرية عكسية لليمين لإعادة بايتات كل صف إلى مواقعها الأصلية.',
          beforeState: bShift,
          afterState: aesStateHexGrid(state),
          roundKey: null,
        });

        const bSub = aesStateHexGrid(state);
        state = aesSubBytes(state, true);
        timeline.push({
          round: r,
          op: 'subbytes',
          opLabel: `InvSubBytes (نحو الجولة ${r})`,
          desc: 'استبدال عكسي لكل بايت عبر جدول Inverse S-Box.',
          beforeState: bSub,
          afterState: aesStateHexGrid(state),
          roundKey: null,
        });

        const bArk = aesStateHexGrid(state);
        state = aesAddRoundKey(state, roundKeys[r]);
        timeline.push({
          round: r,
          op: 'addroundkey',
          opLabel: `AddRoundKey (مع K${r})`,
          desc: `تطبيق XOR مع مفتاح الجولة K${r}.`,
          beforeState: bArk,
          afterState: aesStateHexGrid(state),
          roundKey: aesStateHexGrid(roundKeys[r]),
        });

        if (r > 0) {
          const bMix = aesStateHexGrid(state);
          state = aesMixColumns(state, true);
          timeline.push({
            round: r,
            op: 'mixcolumns',
            opLabel: `InvMixColumns (نحو الجولة ${r})`,
            desc: 'خلط عكسي للأعمدة في GF(2⁸) بمصفوفة المعكوس [0E, 0B, 0D, 09].',
            beforeState: bMix,
            afterState: aesStateHexGrid(state),
            roundKey: null,
          });
        }
      }
    }

    const outputHex = aesStateToHex(state);

    return {
      output: outputHex,
      mode,
      algorithmId: 'aes_edu',
      steps: {
        type: 'aes_edu',
        mode,
        inputHex: hexBlock.replace(/\s+/g, '').toUpperCase(),
        keyHex: hexKey.replace(/\s+/g, '').toUpperCase(),
        roundKeysHex: roundKeys.map((rk, i) => ({
          round: i,
          hex: aesStateToHex(rk),
          grid: aesStateHexGrid(rk),
        })),
        timeline,
      },
    };
  }

  const aesEduCipher = {
    id: 'aes_edu',
    name: 'معيار AES-128 (تعليمي)',
    englishName: 'AES-128 Rounds',
    category: 'modern',
    available: true,
    meta: {
      summary:
        'معيار التشفير المتقدم (Advanced Encryption Standard) المعتمد عالمياً منذ 2001؛ يشفّر كتلة بيانات بطول 128 بت (مصفوفة حالة 4×4 بايت) عبر 10 جولات تتكوّن كل منها من SubBytes و ShiftRows و MixColumns و AddRoundKey (وتُحذف MixColumns في الجولة الأخيرة).',
      inputRequirements:
        'كتلة البيانات: 32 خانة ست عشرية (Hex: 0–9, A–F) تمثل 16 بايت (128 بت). المفتاح: 32 خانة ست عشرية (128 بت).',
      securityLevel: 'آمن جداً — المعيار العالمي المعتمد (NIST FIPS-197)',
      securityBadge: 'success',
      vulnerability:
        'يُعد AES-128 آمناً عملياً ضد جميع هجمات القوة الغاشمة (2¹²⁸ مفتاحاً) والتحليل الخطي والتفاضلي بفضل التصميم الرياضي لـ S-Box وحقل غالوا GF(2⁸). ملاحظة عملية: في التطبيقات الواقعية يُستخدم ضمن أوضاع تشغيل مؤمّنة مثل AES-GCM (كما في خزنة الرسائل) وليس بوضع ECB المنفرد.',
    },
    example: {
      text: '3243F6A8885A308D313198A2E0370734',
      key: '2B7E151628AED2A6ABF7158809CF4F3C',
      description: 'المثال القياسي الرسمي من NIST FIPS-197 Appendix B (يعطي 3925841D02DC09FBDC118597196A0B32)',
    },
    fields: {
      textLabel: 'كتلة البيانات 128-bit (32 خانة Hex)',
      textPlaceholder: '3243F6A8885A308D313198A2E0370734',
      textHint: '32 خانة ست عشرية (0–9, A–F) تمثل مصفوفة 4×4 بايت',
      textDir: 'ltr',
      textExactLength: 32,
      textUnit: 'Hex',
      keyLabel: 'المفتاح 128-bit (32 خانة Hex)',
      keyPlaceholder: '2B7E151628AED2A6ABF7158809CF4F3C',
      keyHint: '32 خانة ست عشرية لتوليد مفاتيح الجولات K0..K10',
      keyType: 'text',
      keyDir: 'ltr',
      keyExactLength: 32,
      keyUnit: 'Hex',
      keyGenerator: {
        label: 'توليد مفتاح 128-bit عشوائي',
        generate() {
          return { key: generateRandomSalt(16).toUpperCase() };
        },
      },
    },
    validate(text, key) {
      const errors = { text: '', key: '' };
      const cleanText = (text || '').replace(/\s+/g, '').toUpperCase();
      const cleanKey = (key || '').replace(/\s+/g, '').toUpperCase();

      if (!cleanText) {
        errors.text = 'يرجى إدخال كتلة البيانات المكونة من 32 خانة ست عشرية (Hex).';
      } else if (!/^[0-9A-F]+$/.test(cleanText)) {
        errors.text = 'يُسمح فقط بالخانات الست عشرية (0–9 و A–F) دون أحرف أخرى.';
      } else if (cleanText.length !== 32) {
        errors.text = `يجب أن يكون طول الكتلة 32 خانة Hex (16 بايت) بالضبط — الحالي: ${cleanText.length}.`;
      }

      if (!cleanKey) {
        errors.key = 'يرجى إدخال مفتاح 128-bit مكوّن من 32 خانة ست عشرية (Hex).';
      } else if (!/^[0-9A-F]+$/.test(cleanKey)) {
        errors.key = 'يُسمح في المفتاح بالخانات الست عشرية (0–9 و A–F) فقط.';
      } else if (cleanKey.length !== 32) {
        errors.key = `يجب أن يكون طول المفتاح 32 خانة Hex (16 بايت) بالضبط — الحالي: ${cleanKey.length}.`;
      }

      return {
        valid: !errors.text && !errors.key,
        errors,
      };
    },
    encrypt(text, key) {
      return runAES128(text, key, 'encrypt');
    },
    decrypt(text, key) {
      return runAES128(text, key, 'decrypt');
    },
  };

  /* =========================================================================
   * Registry Export
   * ========================================================================= */

  const categories = [
    {
      id: 'substitution',
      title: 'التعويض الكلاسيكي',
      subtitle: 'Substitution',
      items: [
        'caesar',
        'monoalphabetic',
        'playfair',
        'hill',
        'vigenere',
        'autokey',
        'otp',
      ],
    },
    {
      id: 'transposition',
      title: 'التبديل',
      subtitle: 'Transposition',
      items: ['railfence', 'rowtransposition'],
    },
    {
      id: 'modern',
      title: 'التشفير الحديث',
      subtitle: 'Modern Symmetric',
      items: ['sdes', 'aes_edu'],
    },
    {
      id: 'asymmetric',
      title: 'المفتاح العام والتجزئة',
      subtitle: 'Asymmetric & Hash',
      items: ['rsa', 'sha256'],
    },
  ];

  const algorithms = {
    caesar: caesarCipher,
    monoalphabetic: monoalphabeticCipher,
    playfair: playfairCipher,
    hill: hillCipher,
    vigenere: vigenereCipher,
    autokey: autokeyCipher,
    otp: otpCipher,
    railfence: railFenceCipher,
    rowtransposition: rowTranspositionCipher,
    sdes: sdesCipher,
    aes_edu: aesEduCipher,
    rsa: rsaCipher,
    sha256: sha256Cipher,
  };

  // Sync each algorithm's category field with the 4-category sidebar hierarchy
  categories.forEach((cat) => {
    cat.items.forEach((id) => {
      if (algorithms[id]) algorithms[id].category = cat.id;
    });
  });

  /**
   * Public registration helper for seamlessly plugging in future algorithms.
   */
  function registerAlgorithm(algoDefinition) {
    if (!algoDefinition || !algoDefinition.id) {
      throw new Error('Algorithm definition must include an id.');
    }
    algorithms[algoDefinition.id] = algoDefinition;
    const cat = categories.find((c) => c.id === algoDefinition.category);
    if (cat && !cat.items.includes(algoDefinition.id)) {
      cat.items.push(algoDefinition.id);
    }
  }

  CryptoLab.Ciphers = {
    categories,
    algorithms,
    registerAlgorithm,
    get(id) {
      return algorithms[id] || null;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
