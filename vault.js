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

  /**
   * Evaluates password strength for user guidance.
   */
  function evaluatePasswordStrength(password) {
    if (!password) {
      return { score: 0, label: '', level: 'none' };
    }
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (password.length < 6 || score <= 2) {
      return { score: 1, label: 'ضعيفة — يُفضّل استخدام 10 أحرف فأكثر مع أرقام ورموز', level: 'weak' };
    }
    if (score === 3) {
      return { score: 2, label: 'متوسطة — يمكن تقويتها بإضافة رموز أو زيادة الطول', level: 'medium' };
    }
    return { score: 3, label: 'قوية — كلمة سر ممتازة للتشفير', level: 'strong' };
  }

  CryptoLab.Vault = {
    encryptMessage,
    decryptMessage,
    evaluatePasswordStrength,
    constants: {
      PBKDF2_ITERATIONS,
      SALT_LENGTH,
      IV_LENGTH,
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
