/**
 * CryptoLab — Message Vault (AES-256-GCM + PBKDF2 via Web Crypto API)
 * --------------------------------------------------------------------
 * Binary payload layout before Base64 encoding:
 *   [ Version (1 byte = 0x01) | Salt (16 bytes) | IV (12 bytes) | Ciphertext + 16-byte GCM Tag ]
 *
 * Works 100% locally in the browser with full Unicode / Arabic / Emoji support.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});

  const VERSION_BYTE = 1;
  const SALT_LENGTH = 16;
  const IV_LENGTH = 12;
  const PBKDF2_ITERATIONS = 150000;
  const MIN_PAYLOAD_BYTES = 1 + SALT_LENGTH + IV_LENGTH + 16; // header + GCM 128-bit tag

  function ensureWebCrypto() {
    if (
      typeof global.crypto === 'undefined' ||
      typeof global.crypto.subtle === 'undefined' ||
      typeof global.crypto.getRandomValues === 'undefined'
    ) {
      const err = new Error(
        'واجهة Web Crypto API غير متاحة في هذا المتصفح أو السياق الأمني الحالي. يرجى استخدام متصفح حديث مثل Chrome أو Edge أو Firefox.'
      );
      err.code = 'UNSUPPORTED_CONTEXT';
      throw err;
    }
    return global.crypto;
  }

  function bytesToBase64(bytes) {
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, slice);
    }
    return btoa(binary);
  }

  function base64ToBytes(b64) {
    const cleaned = b64.replace(/\s+/g, '');
    if (!cleaned || cleaned.length % 4 === 1 || !/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) {
      const err = new Error('صيغة النص المشفر غير صالحة (Base64 غير صحيح). تأكد من نسخ النص المشفر كاملاً دون نقص.');
      err.code = 'INVALID_BASE64';
      throw err;
    }
    try {
      const binary = atob(cleaned);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes;
    } catch (_) {
      const err = new Error('تعذر فك ترميز Base64. يرجى التأكد من صحة النص المشفر.');
      err.code = 'INVALID_BASE64';
      throw err;
    }
  }

  async function deriveAesKey(password, salt, usages) {
    const cryptoApi = ensureWebCrypto();
    const encoder = new TextEncoder();
    const keyMaterial = await cryptoApi.subtle.importKey(
      'raw',
      encoder.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    return cryptoApi.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      usages
    );
  }

  /**
   * Encrypts any UTF-8 text (Arabic, English, Emoji, etc.) with AES-256-GCM.
   * @param {string} plaintext
   * @param {string} password
   * @returns {Promise<{ base64: string, metadata: object }>}
   */
  async function encryptMessage(plaintext, password) {
    if (!plaintext || !plaintext.length) {
      const err = new Error('يرجى إدخال الرسالة المراد تشفيرها.');
      err.code = 'EMPTY_TEXT';
      throw err;
    }
    if (!password || !password.length) {
      const err = new Error('يرجى إدخال كلمة السر للتشفير.');
      err.code = 'EMPTY_PASSWORD';
      throw err;
    }

    const cryptoApi = ensureWebCrypto();
    const encoder = new TextEncoder();
    const plaintextBytes = encoder.encode(plaintext);

    const salt = cryptoApi.getRandomValues(new Uint8Array(SALT_LENGTH));
    const iv = cryptoApi.getRandomValues(new Uint8Array(IV_LENGTH));
    const key = await deriveAesKey(password, salt, ['encrypt']);

    const encryptedBuffer = await cryptoApi.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      plaintextBytes
    );
    const cipherBytes = new Uint8Array(encryptedBuffer);

    const payload = new Uint8Array(1 + SALT_LENGTH + IV_LENGTH + cipherBytes.length);
    payload[0] = VERSION_BYTE;
    payload.set(salt, 1);
    payload.set(iv, 1 + SALT_LENGTH);
    payload.set(cipherBytes, 1 + SALT_LENGTH + IV_LENGTH);

    return {
      base64: bytesToBase64(payload),
      metadata: {
        algorithm: 'AES-256-GCM',
        kdf: `PBKDF2-SHA256 (${PBKDF2_ITERATIONS.toLocaleString('en-US')} دورة)`,
        plainBytes: plaintextBytes.length,
        totalBytes: payload.length,
      },
    };
  }

  /**
   * Decrypts a Base64 AES-256-GCM payload created by `encryptMessage`.
   * @param {string} base64Payload
   * @param {string} password
   * @returns {Promise<{ plaintext: string, metadata: object }>}
   */
  async function decryptMessage(base64Payload, password) {
    if (!base64Payload || !base64Payload.trim()) {
      const err = new Error('يرجى إدخال النص المشفر بصيغة Base64.');
      err.code = 'EMPTY_CIPHER';
      throw err;
    }
    if (!password || !password.length) {
      const err = new Error('يرجى إدخال كلمة السر لفك التشفير.');
      err.code = 'EMPTY_PASSWORD';
      throw err;
    }

    const cryptoApi = ensureWebCrypto();
    const payload = base64ToBytes(base64Payload);

    if (payload.length < MIN_PAYLOAD_BYTES) {
      const err = new Error('النص المشفر قصير جداً أو غير مكتمل. تأكد من نسخه بالكامل.');
      err.code = 'INVALID_FORMAT';
      throw err;
    }

    const version = payload[0];
    if (version !== VERSION_BYTE) {
      const err = new Error('إصدار التشفير غير مدعوم أو أن النص المشفر ليس من إنشاء CryptoLab.');
      err.code = 'INVALID_VERSION';
      throw err;
    }

    const salt = payload.slice(1, 1 + SALT_LENGTH);
    const iv = payload.slice(1 + SALT_LENGTH, 1 + SALT_LENGTH + IV_LENGTH);
    const cipherBytes = payload.slice(1 + SALT_LENGTH + IV_LENGTH);

    const key = await deriveAesKey(password, salt, ['decrypt']);

    try {
      const decryptedBuffer = await cryptoApi.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        cipherBytes
      );
      const decoder = new TextDecoder('utf-8', { fatal: true });
      const plaintext = decoder.decode(decryptedBuffer);

      return {
        plaintext,
        metadata: {
          algorithm: 'AES-256-GCM',
          verified: true,
          plainBytes: decryptedBuffer.byteLength,
        },
      };
    } catch (_) {
      const err = new Error(
        'فشل فك التشفير: كلمة السر غير صحيحة، أو أن النص المشفر تالف أو تم التلاعب به.'
      );
      err.code = 'AUTH_FAILED';
      throw err;
    }
  }

  const COMMON_PASSWORDS = new Set([
    'password', '123456', '12345678', '123456789', '1234567890', 'qwerty', 'abc123',
    'admin', 'letmein', 'welcome', 'iloveyou', 'monkey', 'dragon', 'football',
    '111111', '000000', 'passw0rd', 'p@ssword', 'p@ssw0rd', 'secret', 'cryptolab',
    'hello', 'test', '12345', '1234', 'qwertyuiop', 'asdfgh', 'zxcvbn', 'master',
    'shadow', 'sunshine', 'princess', 'superman', 'trustno1', 'baseball', 'soccer',
  ]);

  const SEQUENCES = ['abcdefghijklmnopqrstuvwxyz', '0123456789', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

  function hasSimpleSequence(str) {
    const low = str.toLowerCase();
    for (const seq of SEQUENCES) {
      for (let i = 0; i <= seq.length - 4; i++) {
        const sub = seq.slice(i, i + 4);
        if (low.includes(sub)) return true;
      }
    }
    return false;
  }

  /**
   * Estimates expected crack time under Dictionary & GPU Brute-Force attacks
   * (~10^10 guesses/sec fast-hash benchmark so users learn true password resilience).
   */
  function estimatePasswordCrackTime(password) {
    if (!password) {
      return {
        level: 'none',
        percent: 0,
        entropyBits: 0,
        seconds: 0,
        attackType: 'none',
        tipKey: '',
      };
    }

    const chars = Array.from(password);
    const len = chars.length;
    const lower = password.toLowerCase();
    const stripped = lower.replace(/[^a-z0-9]/g, '');

    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSymbol = /[^A-Za-z0-9\s]/.test(password);
    const hasUnicode = /[^\x00-\x7F]/.test(password);

    // Check dictionary / common word / repeated char / simple sequence patterns
    const isExactCommon = COMMON_PASSWORDS.has(lower) || COMMON_PASSWORDS.has(stripped);
    const containsCommonWord =
      len <= 12 &&
      Array.from(COMMON_PASSWORDS).some((w) => w.length >= 5 && lower.includes(w));
    const isRepeated = /^([\s\S])\1+$/.test(password);
    const isSequence = len <= 10 && hasSimpleSequence(password);

    let charset = 0;
    if (hasLower) charset += 26;
    if (hasUpper) charset += 26;
    if (hasDigit) charset += 10;
    if (hasSymbol) charset += 32;
    if (hasUnicode) charset += 36;
    if (charset === 0) charset = 26;

    // Effective length penalizes repeats and dictionary substrings
    const uniqueCount = new Set(chars).size;
    let effectiveLen = len;
    if (uniqueCount <= 2) effectiveLen = Math.min(effectiveLen, 2.5);
    else if (uniqueCount < len * 0.5) effectiveLen = len * 0.65;

    let attackType = 'bruteforce';
    let entropyBits = effectiveLen * Math.log2(charset);

    if (isExactCommon || isRepeated) {
      attackType = 'dictionary';
      entropyBits = Math.min(entropyBits, 10);
    } else if (containsCommonWord || isSequence) {
      attackType = 'dictionary';
      entropyBits = Math.min(entropyBits, Math.max(18, (len - 5) * 4.5 + 14));
    }

    // Average guesses = 0.5 * 2^entropyBits; GPU cluster benchmark = 1e10 guesses/sec
    const guessesPerSec = 1e10;
    const seconds = Math.pow(2, Math.max(0, entropyBits - 1)) / guessesPerSec;

    let level = 'very-weak';
    let percent = 14;
    if (seconds < 10) {
      level = 'very-weak';
      percent = 16;
    } else if (seconds < 3600) {
      level = 'weak';
      percent = 36;
    } else if (seconds < 86400 * 365) {
      level = 'fair';
      percent = 60;
    } else if (seconds < 86400 * 365 * 100) {
      level = 'strong';
      percent = 82;
    } else {
      level = 'very-strong';
      percent = 100;
    }

    let tipKey = 'great';
    if (isExactCommon || containsCommonWord || isRepeated) tipKey = 'dict';
    else if (len < 10) tipKey = 'length';
    else if (!hasSymbol || !hasDigit) tipKey = 'symbols';
    else if (!(hasUpper && hasLower) && !hasUnicode) tipKey = 'case';
    else if (seconds < 86400 * 365 * 100) tipKey = 'longer';

    return {
      level,
      percent,
      entropyBits: Math.round(entropyBits),
      seconds,
      attackType,
      tipKey,
    };
  }

  function formatCrackEstimate(est, lang) {
    const l = lang === 'en' || lang === 'fr' ? lang : 'ar';
    if (!est || est.level === 'none') {
      return { timeText: '', attackText: '', tipText: '', levelText: '' };
    }

    const s = est.seconds;
    let timeText = '';
    if (s < 1) {
      timeText = l === 'en' ? 'Instant (< 1 sec)' : l === 'fr' ? 'Instantané (< 1 s)' : 'فوري (أقل من ثانية)';
    } else if (s < 60) {
      const n = Math.max(1, Math.round(s));
      timeText = l === 'en' ? `~${n} seconds` : l === 'fr' ? `~${n} secondes` : `~${n} ثوانٍ`;
    } else if (s < 3600) {
      const n = Math.max(1, Math.round(s / 60));
      timeText = l === 'en' ? `~${n} minutes` : l === 'fr' ? `~${n} minutes` : `~${n} دقيقة`;
    } else if (s < 86400) {
      const n = Math.max(1, Math.round(s / 3600));
      timeText = l === 'en' ? `~${n} hours` : l === 'fr' ? `~${n} heures` : `~${n} ساعة`;
    } else if (s < 86400 * 30) {
      const n = Math.max(1, Math.round(s / 86400));
      timeText = l === 'en' ? `~${n} days` : l === 'fr' ? `~${n} jours` : `~${n} يوم`;
    } else if (s < 86400 * 365) {
      const n = Math.max(1, Math.round(s / (86400 * 30)));
      timeText = l === 'en' ? `~${n} months` : l === 'fr' ? `~${n} mois` : `~${n} أشهر`;
    } else if (s < 86400 * 365 * 100) {
      const n = Math.max(1, Math.round(s / (86400 * 365)));
      timeText = l === 'en' ? `~${n} years` : l === 'fr' ? `~${n} ans` : `~${n} سنة`;
    } else {
      timeText = l === 'en' ? 'Centuries+' : l === 'fr' ? 'Des siècles+' : 'قرون+';
    }

    const attackText =
      est.attackType === 'dictionary'
        ? l === 'en'
          ? 'Dictionary Attack'
          : l === 'fr'
          ? 'Attaque par dictionnaire'
          : 'هجوم القاموس'
        : l === 'en'
        ? 'Brute Force'
        : l === 'fr'
        ? 'Force brute'
        : 'القوة الغاشمة';

    const levelLabels = {
      ar: {
        'very-weak': 'ضعيفة جداً',
        weak: 'ضعيفة',
        fair: 'متوسطة',
        strong: 'قوية',
        'very-strong': 'حصينة جداً',
      },
      en: {
        'very-weak': 'Very Weak',
        weak: 'Weak',
        fair: 'Moderate',
        strong: 'Strong',
        'very-strong': 'Ultra Strong',
      },
      fr: {
        'very-weak': 'Très faible',
        weak: 'Faible',
        fair: 'Moyenne',
        strong: 'Forte',
        'very-strong': 'Très forte',
      },
    };

    const tips = {
      ar: {
        dict: 'تجنّب الكلمات الشائعة أو المتتاليات (مثل 1234 و password) لأنها تُكسر فوراً بالقاموس.',
        length: 'اجعل طول كلمة المرور 12 حرفاً فأكثر لرفع وقت الكسر أسيّاً.',
        symbols: 'أضف أرقاماً ورموزاً خاصة (!@#$%) لمضاعفة الإنتروبيا.',
        case: 'امزج بين الأحرف الكبيرة (A–Z) والصغيرة (a–z) لتصعيب التخمين.',
        longer: 'جيدة! أضف حرفين أو رمزاً إضافياً لتصل لمستوى قرون.',
        great: 'ممتازة! مقاومة عالية جداً لهجمات القاموس والقوة الغاشمة.',
      },
      en: {
        dict: 'Avoid common words or sequences (like password, 1234) — dictionary attacks crack them instantly.',
        length: 'Use at least 12 characters to increase brute-force time exponentially.',
        symbols: 'Mix in digits and special symbols (!@#$%) to multiply entropy.',
        case: 'Combine UPPERCASE and lowercase letters to expand the search space.',
        longer: 'Solid! Add 2 more characters or symbols to reach centuries.',
        great: 'Excellent! Highly resilient against both Dictionary and Brute Force attacks.',
      },
      fr: {
        dict: 'Évitez les mots courants ou suites simples (1234, password), cassés aussitôt par dictionnaire.',
        length: 'Utilisez au moins 12 caractères pour allonger le temps de cassage.',
        symbols: 'Ajoutez des chiffres et symboles (!@#$%) pour augmenter l’entropie.',
        case: 'Mélangez MAJUSCULES et minuscules pour élargir l’espace de recherche.',
        longer: 'Bien ! Ajoutez 2 caractères ou symboles pour atteindre des siècles.',
        great: 'Excellente ! Très résistante au dictionnaire et à la force brute.',
      },
    };

    return {
      timeText,
      attackText,
      levelText: levelLabels[l][est.level] || '',
      tipText: tips[l][est.tipKey] || '',
    };
  }

  /**
   * Evaluates password strength for user guidance (backward-compatible wrapper).
   */
  function evaluatePasswordStrength(password) {
    const est = estimatePasswordCrackTime(password);
    if (est.level === 'none') {
      return { score: 0, label: '', level: 'none', est };
    }
    const fmt = formatCrackEstimate(est, 'ar');
    const legacyLevel =
      est.level === 'very-weak' || est.level === 'weak'
        ? 'weak'
        : est.level === 'fair'
        ? 'medium'
        : 'strong';
    return {
      score: legacyLevel === 'weak' ? 1 : legacyLevel === 'medium' ? 2 : 3,
      label: `${fmt.levelText} — ${fmt.timeText}`,
      level: legacyLevel,
      est,
    };
  }

  CryptoLab.Vault = {
    encryptMessage,
    decryptMessage,
    evaluatePasswordStrength,
    estimatePasswordCrackTime,
    formatCrackEstimate,
    constants: {
      PBKDF2_ITERATIONS,
      SALT_LENGTH,
      IV_LENGTH,
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
