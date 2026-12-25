/**
 * CryptoLab — Image Steganography Engine (LSB — Least Significant Bit)
 * ----------------------------------------------------------------------------
 * Hides and extracts UTF-8 secret messages (with optional AES-256-GCM encryption
 * via CryptoLab.Vault) inside the Least Significant Bit of RGB channels using
 * HTML5 Canvas, producing lossless PNG images visually identical to the original.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});

  const MAGIC = [0x43, 0x4c, 0x53, 0x42]; // "CLSB"
  const HEADER_BYTES = 9; // 4 magic + 1 flags + 4 length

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

  /* =========================================================================
   * 1. Pure LSB Bit-Level Encoding & Decoding (Exported for Unit Testing)
   * ========================================================================= */

  function calcMaxPayloadBytes(pixelCount) {
    // 3 bits per pixel (R, G, B), minus 9-byte header
    const totalBytes = Math.floor((pixelCount * 3) / 8);
    return Math.max(0, totalBytes - HEADER_BYTES);
  }

  function packPacket(payloadBytes, isEncrypted) {
    const packet = new Uint8Array(HEADER_BYTES + payloadBytes.length);
    packet[0] = MAGIC[0];
    packet[1] = MAGIC[1];
    packet[2] = MAGIC[2];
    packet[3] = MAGIC[3];
    packet[4] = isEncrypted ? 0x01 : 0x00;

    const len = payloadBytes.length;
    packet[5] = (len >>> 24) & 0xff;
    packet[6] = (len >>> 16) & 0xff;
    packet[7] = (len >>> 8) & 0xff;
    packet[8] = len & 0xff;

    packet.set(payloadBytes, HEADER_BYTES);
    return packet;
  }

  function embedBytesInRgba(rgba, payloadBytes, isEncrypted) {
    const pixelCount = Math.floor(rgba.length / 4);
    const maxPayload = calcMaxPayloadBytes(pixelCount);
    if (payloadBytes.length > maxPayload) {
      throw new Error(
        `الرسالة أكبر من سعة الصورة (${payloadBytes.length} بايت > السعة القصوى ${maxPayload} بايت).`
      );
    }

    const packet = packPacket(payloadBytes, isEncrypted);
    const totalBits = packet.length * 8;
    const out = new Uint8ClampedArray(rgba);

    // Snapshot first 3 pixels before & after for educational LSB visual breakdown
    const beforeSample = [
      { r: out[0], g: out[1], b: out[2] },
      { r: out[4], g: out[5], b: out[6] },
    ];

    let bitIndex = 0;
    for (let px = 0; px < pixelCount && bitIndex < totalBits; px++) {
      const base = px * 4;
      // Ensure opaque alpha so Canvas PNG export never premultiplies RGB channels
      out[base + 3] = 255;
      for (let ch = 0; ch < 3 && bitIndex < totalBits; ch++) {
        const byteIdx = bitIndex >> 3;
        const bitPos = 7 - (bitIndex & 7);
        const bit = (packet[byteIdx] >> bitPos) & 1;
        out[base + ch] = (out[base + ch] & 0xfe) | bit;
        bitIndex++;
      }
    }

    const afterSample = [
      { r: out[0], g: out[1], b: out[2] },
      { r: out[4], g: out[5], b: out[6] },
    ];

    return {
      rgba: out,
      bitsWritten: totalBits,
      bytesWritten: packet.length,
      beforeSample,
      afterSample,
    };
  }

  function extractBytesFromRgba(rgba) {
    const pixelCount = Math.floor(rgba.length / 4);
    const totalAvailableBytes = Math.floor((pixelCount * 3) / 8);
    if (totalAvailableBytes < HEADER_BYTES) {
      throw new Error('الصورة صغيرة جداً ولا تحتوي على رسالة مخفية من CryptoLab.');
    }

    // Helper to read `numBytes` starting at bitOffset 0
    function readBytes(count) {
      const result = new Uint8Array(count);
      let bitIdx = 0;
      const totalBits = count * 8;
      for (let px = 0; px < pixelCount && bitIdx < totalBits; px++) {
        const base = px * 4;
        for (let ch = 0; ch < 3 && bitIdx < totalBits; ch++) {
          const bit = rgba[base + ch] & 1;
          const byteIdx = bitIdx >> 3;
          result[byteIdx] = (result[byteIdx] << 1) | bit;
          bitIdx++;
        }
      }
      return result;
    }

    const header = readBytes(HEADER_BYTES);
    if (
      header[0] !== MAGIC[0] ||
      header[1] !== MAGIC[1] ||
      header[2] !== MAGIC[2] ||
      header[3] !== MAGIC[3]
    ) {
      throw new Error('لم يتم العثور على رسالة مخفية بصيغة CryptoLab LSB داخل هذه الصورة (تأكد من رفع الصورة بصيغة PNG الأصلية دون ضغط).');
    }

    const isEncrypted = header[4] === 0x01;
    const payloadLen =
      ((header[5] << 24) >>> 0) + (header[6] << 16) + (header[7] << 8) + header[8];

    if (payloadLen <= 0 || HEADER_BYTES + payloadLen > totalAvailableBytes) {
      throw new Error('ترويسة البيانات داخل الصورة تالفة أو تعرضت الصورة لإعادة ضغط JPEG.');
    }

    const fullPacket = readBytes(HEADER_BYTES + payloadLen);
    const payloadBytes = fullPacket.slice(HEADER_BYTES);
    return { payloadBytes, isEncrypted };
  }

  /* =========================================================================
   * 2. Visual LSB Bit-Diff Helper
   * ========================================================================= */

  function formatByteLsbHtml(byteVal, changed) {
    const bin = byteVal.toString(2).padStart(8, '0');
    const head = bin.slice(0, 7);
    const lsb = bin[7];
    return `<span class="lsb-byte" dir="ltr">${head}<strong class="lsb-bit ${changed ? 'is-flipped' : ''}">${lsb}</strong></span>`;
  }

  function buildLsbBreakdownHtml(beforeSample, afterSample, bitsWritten) {
    const l = lang();
    const title =
      l === 'en'
        ? `How LSB Steganography Hid ${bitsWritten} Bits Invisibly`
        : l === 'fr'
        ? `Comment la stéganographie LSB a caché ${bitsWritten} bits`
        : `كيف أُخفيت ${bitsWritten} بت داخل الصورة دون أن تلاحظها العين؟`;
    const caption =
      l === 'en'
        ? 'Only the rightmost bit (Least Significant Bit) of each R, G, B channel changes by at most ±1 out of 255 — a 0.39% color shift completely invisible to the human eye.'
        : l === 'fr'
        ? 'Seul le bit de poids faible (LSB) de chaque canal R, G, B change au maximum de ±1 sur 255 — imperceptible à l’œil nu.'
        : 'نعدّل البت الأخير فقط (Least Significant Bit) في قنوات الأحمر والأخضر والأزرق لكل بكسل، فيتغير اللون بمقدار ±1 من أصل 255 كحد أقصى — فرق مستحيل تمييزه بالعين البشرية!';

    const rows = [0, 1]
      .map((i) => {
        const b = beforeSample[i];
        const a = afterSample[i];
        return `
          <tr>
            <td>Pixel #${i + 1}</td>
            <td dir="ltr">${formatByteLsbHtml(b.r, b.r !== a.r)} → ${formatByteLsbHtml(a.r, b.r !== a.r)} <small>(${b.r}→${a.r})</small></td>
            <td dir="ltr">${formatByteLsbHtml(b.g, b.g !== a.g)} → ${formatByteLsbHtml(a.g, b.g !== a.g)} <small>(${b.g}→${a.g})</small></td>
            <td dir="ltr">${formatByteLsbHtml(b.b, b.b !== a.b)} → ${formatByteLsbHtml(a.b, b.b !== a.b)} <small>(${b.b}→${a.b})</small></td>
          </tr>
        `;
      })
      .join('');

    return `
      <div class="stego-explainer">
        <div class="stego-explainer-head">
          <strong>🔬 ${escapeHtml(title)}</strong>
          <span class="badge badge-info" dir="ltr">Δ ≤ 1/255 (LSB)</span>
        </div>
        <p class="field-hint">${escapeHtml(caption)}</p>
        <div class="table-wrap" style="margin-top:10px;">
          <table class="step-table stego-lsb-table">
            <thead>
              <tr>
                <th>Pixel</th>
                <th dir="ltr">Red (R)</th>
                <th dir="ltr">Green (G)</th>
                <th dir="ltr">Blue (B)</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* =========================================================================
   * 3. Interactive Steganography UI Controller
   * ========================================================================= */

  const ui = {
    mode: 'encode', // 'encode' | 'decode'
    encodeImg: null, // { width, height, dataUrl, imageData, maxBytes }
    draftMsg: '',
    encodedResult: null, // { dataUrl, bitsWritten, bytesWritten, beforeSample, afterSample, encrypted }
    decodeImg: null, // { width, height, dataUrl, imageData, detectedEncrypted }
    decodedText: null,
    decodeNeedsPass: false,
    errorMsg: '',
    successMsg: '',
  };

  function loadImageFromDataUrl(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        // Cap huge camera images cleanly at 1600px max dimension so browser stays snappy
        const maxDim = 1600;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxDim || h > maxDim) {
          const scale = maxDim / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        resolve({
          width: w,
          height: h,
          dataUrl: canvas.toDataURL('image/png'),
          imageData,
          maxBytes: calcMaxPayloadBytes(w * h),
        });
      };
      img.onerror = () => reject(new Error('تعذر قراءة الصورة المختارة.'));
      img.src = dataUrl;
    });
  }

  function createDemoCoverImage() {
    const w = 480;
    const h = 300;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    // Rich dark cyber-gradient scenic canvas
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#1e3a8a');
    grad.addColorStop(1, '#0e7490');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle geometric rings & constellation grid
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    for (let r = 36; r <= 180; r += 36) {
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.45, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
    ctx.beginPath();
    ctx.arc(w * 0.25, h * 0.68, 72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '700 22px monospace';
    ctx.fillText('CryptoLab • Cover Image', 28, 52);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '500 13px monospace';
    ctx.fillText('480 × 300 PNG • Ready for LSB Steganography', 28, 78);

    const imageData = ctx.getImageData(0, 0, w, h);
    return {
      width: w,
      height: h,
      dataUrl: canvas.toDataURL('image/png'),
      imageData,
      maxBytes: calcMaxPayloadBytes(w * h),
    };
  }

  let mountedEl = null;

  function renderStegoUI(container) {
    if (!container) return;
    const l = lang();
    const copy = {
      ar: {
        encodeTab: 'إخفاء رسالة في صورة (Encode)',
        decodeTab: 'استخراج رسالة من صورة (Decode)',
        encStep1: 'اختيار الصورة الحاملة (PNG / JPG)',
        encStep2: 'الرسالة السرية وخيار الحماية الإضافية',
        encStep3: 'الصورة الناتجة وتحليل بتات LSB',
        decStep1: 'رفع الصورة المعدّلة (PNG)',
        decStep2: 'استخراج وفك تشفير البيانات',
        decStep3: 'الرسالة المخفية المستخرجة',
        uploadTitle: 'اختر صورة (PNG / JPG)',
        demoImgBtn: 'توليد صورة تجريبية جاهزة',
        msgLabel: 'الرسالة السرية المراد إخفاؤها',
        msgPlaceholder: 'اكتب رسالتك السرية هنا بالعربية أو الإنجليزية أو الإيموجي 🔐...',
        passLabel: 'تشفير الرسالة بكلمة سر قبل الإخفاء (اختياري — AES-256-GCM)',
        passPlaceholder: 'اتركه فارغاً للإخفاء المباشر، أو أدخل كلمة سر لحماية مزدوجة...',
        hideBtn: 'إخفاء الرسالة داخل الصورة (LSB)',
        downloadBtn: 'تحميل الصورة المعدّلة (PNG)',
        testDecodeBtn: 'اختبار الاستخراج فوراً ↗',
        decodeUpload: 'ارفع الصورة المعدّلة (PNG) لاستخراج الرسالة',
        decodePassLabel: 'كلمة السر لفك التشفير (مطلوبة لهذه الصورة)',
        decodeBtn: 'استخراج الرسالة المخفية',
        recoveredTitle: 'الرسالة المخفية المستخرجة بنجاح',
        copyBtn: 'نسخ الرسالة',
        capPrefix: 'سعة الصورة:',
        bytes: 'بايت',
        pngNote: 'ملاحظة: احفظ الصورة دائماً بصيغة PNG غير المضغوطة (ضغط JPEG/WhatsApp يغيّر البكسلات ويمحو بتات LSB).',
        successHide: 'تم إخفاء الرسالة بنجاح داخل البكسلات! يمكنك تحميل الصورة (PNG) أو اختبار استخراجها الآن.',
        successExtract: 'تم استخراج الرسالة المخفية من بتات الصورة بنجاح ✓',
      },
      en: {
        encodeTab: 'Hide Message in Image (Encode)',
        decodeTab: 'Extract Message from Image (Decode)',
        encStep1: 'Choose Cover Image (PNG / JPG)',
        encStep2: 'Secret Message & Optional AES Lock',
        encStep3: 'Stego PNG Output & LSB Bit Analysis',
        decStep1: 'Upload Stego Image (PNG)',
        decStep2: 'Extract & Verify Hidden Data',
        decStep3: 'Recovered Secret Message',
        uploadTitle: 'Upload Cover Image (PNG / JPG)',
        demoImgBtn: 'Generate Sample Cover Image',
        msgLabel: 'Secret Message to Hide',
        msgPlaceholder: 'Type your secret message in English, Arabic, or Emoji 🔐...',
        passLabel: 'Optional AES-256-GCM Passphrase Before Embedding',
        passPlaceholder: 'Leave blank for direct LSB, or enter a password for double protection...',
        hideBtn: 'Hide Message Inside Image (LSB)',
        downloadBtn: 'Download Stego Image (PNG)',
        testDecodeBtn: 'Test Extraction Now ↗',
        decodeUpload: 'Upload Stego Image (PNG) to Extract Hidden Message',
        decodePassLabel: 'Decryption Passphrase (Required for this Image)',
        decodeBtn: 'Extract Hidden Message',
        recoveredTitle: 'Hidden Message Extracted Successfully',
        copyBtn: 'Copy Message',
        capPrefix: 'Image Capacity:',
        bytes: 'bytes',
        pngNote: 'Tip: Always share the generated image as lossless PNG (JPEG or WhatsApp compression alters pixel LSBs).',
        successHide: 'Message embedded cleanly inside pixel LSBs! Download the lossless PNG or test extraction now.',
        successExtract: 'Hidden message extracted from image LSBs successfully ✓',
      },
      fr: {
        encodeTab: 'Cacher un message (Encode)',
        decodeTab: 'Extraire un message (Decode)',
        encStep1: 'Choisir l’image porteuse (PNG / JPG)',
        encStep2: 'Message secret & Protection AES optionnelle',
        encStep3: 'Image PNG générée & Analyse LSB',
        decStep1: 'Importer l’image PNG modifiée',
        decStep2: 'Extraire et vérifier les bits cachés',
        decStep3: 'Message secret récupéré',
        uploadTitle: 'Choisir une image (PNG / JPG)',
        demoImgBtn: 'Générer une image de test',
        msgLabel: 'Message secret à dissimuler',
        msgPlaceholder: 'Écrivez votre message secret ici 🔐...',
        passLabel: 'Mot de passe AES-256-GCM optionnel avant insertion',
        passPlaceholder: 'Laissez vide pour LSB direct, ou ajoutez un mot de passe...',
        hideBtn: 'Cacher dans l’image (LSB)',
        downloadBtn: 'Télécharger l’image PNG',
        testDecodeBtn: 'Tester l’extraction ↗',
        decodeUpload: 'Importer l’image PNG pour extraire le message',
        decodePassLabel: 'Mot de passe requis pour déchiffrer',
        decodeBtn: 'Extraire le message caché',
        recoveredTitle: 'Message secret extrait avec succès',
        copyBtn: 'Copier',
        capPrefix: 'Capacité :',
        bytes: 'octets',
        pngNote: 'Astuce : envoyez toujours l’image en PNG sans perte (la compression JPEG détruit les bits LSB).',
        successHide: 'Message dissimulé avec succès dans les bits LSB ! Téléchargez le PNG ou testez l’extraction.',
        successExtract: 'Message caché extrait de l’image avec succès ✓',
      },
    }[l];

    const isEnc = ui.mode === 'encode';

    const encodePanel = `
      <div class="lab-flow-stack">
        <!-- (1) Cover Image -->
        <div class="stego-step-block">
          <div class="lab-section-title" style="margin-bottom:10px;">
            <span class="lab-seq-badge">1</span>
            <h3>${escapeHtml(copy.encStep1)}</h3>
          </div>
          <div class="stego-dropzone" id="stegoEncodeDrop">
            <input type="file" id="stegoEncodeFile" accept="image/png,image/jpeg,image/webp" class="hidden" />
            ${
              ui.encodeImg
                ? `<img src="${ui.encodeImg.dataUrl}" alt="Cover preview" class="stego-preview-img" />
                   <div class="stego-img-meta" dir="ltr">${ui.encodeImg.width}×${ui.encodeImg.height} px • ${escapeHtml(copy.capPrefix)} ${ui.encodeImg.maxBytes.toLocaleString()} ${escapeHtml(copy.bytes)}</div>`
                : `<div class="stego-drop-icon" aria-hidden="true">🖼️</div>
                   <strong>${escapeHtml(copy.uploadTitle)}</strong>`
            }
            <div class="stego-drop-actions">
              <button type="button" id="stegoPickEncodeBtn" class="btn btn-secondary btn-sm">${escapeHtml(copy.uploadTitle)}</button>
              <button type="button" id="stegoDemoImgBtn" class="btn btn-accent btn-sm">✨ ${escapeHtml(copy.demoImgBtn)}</button>
            </div>
          </div>
        </div>

        <!-- (2) Message & Optional Password -->
        <div class="stego-step-block">
          <div class="lab-section-title" style="margin-bottom:10px;">
            <span class="lab-seq-badge">2</span>
            <h3>${escapeHtml(copy.encStep2)}</h3>
          </div>
          <div class="field-group">
            <label for="stegoSecretMsg">${escapeHtml(copy.msgLabel)}</label>
            <textarea id="stegoSecretMsg" class="input-control" rows="3" placeholder="${escapeHtml(copy.msgPlaceholder)}">${escapeHtml(ui.draftMsg)}</textarea>
          </div>
          <div class="field-group">
            <label for="stegoEncodePass">${escapeHtml(copy.passLabel)}</label>
            <div class="password-wrap">
              <input type="password" id="stegoEncodePass" class="input-control" placeholder="${escapeHtml(copy.passPlaceholder)}" autocomplete="new-password" />
              <button type="button" id="stegoEncodePassToggle" class="password-toggle" aria-label="Toggle Password">${l === 'en' ? 'Show' : l === 'fr' ? 'Afficher' : 'إظهار'}</button>
            </div>
            <div id="stegoCrackWrap" class="strength-wrap crack-meter-wrap hidden">
              <div class="strength-bar crack-bar">
                <div id="stegoCrackFill" class="strength-fill crack-fill"></div>
              </div>
              <div class="crack-meta-row">
                <span id="stegoCrackLabel" class="strength-label"></span>
                <span id="stegoCrackBadge" class="crack-time-pill"></span>
              </div>
              <div id="stegoCrackTip" class="crack-tip-text"></div>
            </div>
          </div>
          <button type="button" id="stegoRunEncodeBtn" class="btn btn-primary btn-lg">
            🖼️ ${escapeHtml(copy.hideBtn)}
          </button>
          <p class="field-hint" style="margin-top:8px;">${escapeHtml(copy.pngNote)}</p>
        </div>

        <!-- (3) Result PNG & LSB Bit Breakdown -->
        <div class="stego-step-block">
          <div class="lab-section-title" style="margin-bottom:10px;">
            <span class="lab-seq-badge">3</span>
            <h3>${escapeHtml(copy.encStep3)}</h3>
          </div>
          ${
            ui.encodedResult
              ? `
                <div class="stego-result-card">
                  <div class="ca-winner-head">
                    <span class="badge badge-success">PNG Ready ✓</span>
                    <span class="badge badge-info" dir="ltr">${ui.encodedResult.bitsWritten} bits (${ui.encodedResult.bytesWritten} B)${ui.encodedResult.encrypted ? ' • AES-256-GCM' : ''}</span>
                  </div>
                  <img src="${ui.encodedResult.dataUrl}" alt="Stego PNG output" class="stego-preview-img" />
                  <div class="action-row" style="margin-top:10px;justify-content:center;">
                    <a id="stegoDownloadLink" href="${ui.encodedResult.dataUrl}" download="cryptolab-stego.png" class="btn btn-primary">
                      ⬇ ${escapeHtml(copy.downloadBtn)}
                    </a>
                    <button type="button" id="stegoSendToDecodeBtn" class="btn btn-secondary">
                      ${escapeHtml(copy.testDecodeBtn)}
                    </button>
                  </div>
                </div>
                ${buildLsbBreakdownHtml(ui.encodedResult.beforeSample, ui.encodedResult.afterSample, ui.encodedResult.bitsWritten)}
              `
              : `
                <div class="stego-empty-state">
                  <div class="stage-idle-icon">LSB</div>
                  <p class="field-hint">${escapeHtml(copy.pngNote)}</p>
                </div>
              `
          }
        </div>
      </div>
    `;

    const decodePanel = `
      <div class="lab-flow-stack">
        <!-- (1) Upload PNG -->
        <div class="stego-step-block">
          <div class="lab-section-title" style="margin-bottom:10px;">
            <span class="lab-seq-badge">1</span>
            <h3>${escapeHtml(copy.decStep1)}</h3>
          </div>
          <div class="stego-dropzone" id="stegoDecodeDrop">
            <input type="file" id="stegoDecodeFile" accept="image/png,image/*" class="hidden" />
            ${
              ui.decodeImg
                ? `<img src="${ui.decodeImg.dataUrl}" alt="Stego input" class="stego-preview-img" />
                   <div class="stego-img-meta" dir="ltr">${ui.decodeImg.width}×${ui.decodeImg.height} px</div>`
                : `<div class="stego-drop-icon" aria-hidden="true">🔍</div>
                   <strong>${escapeHtml(copy.decodeUpload)}</strong>`
            }
            <div class="stego-drop-actions">
              <button type="button" id="stegoPickDecodeBtn" class="btn btn-secondary btn-sm">${escapeHtml(copy.decodeUpload)}</button>
            </div>
          </div>
        </div>

        <!-- (2) Extract & Optional Decrypt -->
        <div class="stego-step-block">
          <div class="lab-section-title" style="margin-bottom:10px;">
            <span class="lab-seq-badge">2</span>
            <h3>${escapeHtml(copy.decStep2)}</h3>
          </div>
          ${
            ui.decodeNeedsPass
              ? `
                <div class="field-group" style="margin-bottom:0;">
                  <label for="stegoDecodePass">${escapeHtml(copy.decodePassLabel)}</label>
                  <div class="ca-inline-input">
                    <div class="password-wrap" style="flex:1 1 210px;">
                      <input type="password" id="stegoDecodePass" class="input-control" placeholder="••••••••" autocomplete="current-password" />
                      <button type="button" id="stegoDecodePassToggle" class="password-toggle" aria-label="Toggle Password">${l === 'en' ? 'Show' : l === 'fr' ? 'Afficher' : 'إظهار'}</button>
                    </div>
                    <button type="button" id="stegoRunDecodeBtn" class="btn btn-primary">🔓 ${escapeHtml(copy.decodeBtn)}</button>
                  </div>
                </div>
              `
              : `
                <button type="button" id="stegoRunDecodeBtn" class="btn btn-primary btn-lg">
                  🔓 ${escapeHtml(copy.decodeBtn)}
                </button>
              `
          }
        </div>

        <!-- (3) Recovered Output -->
        ${
          ui.decodedText !== null
            ? `
              <div class="stego-step-block">
                <div class="lab-section-title" style="margin-bottom:10px;">
                  <span class="lab-seq-badge">3</span>
                  <h3>${escapeHtml(copy.decStep3)}</h3>
                </div>
                <div class="ca-winner-spotlight" style="margin-top:0;">
                  <div class="ca-winner-head">
                    <span class="badge badge-success">${escapeHtml(copy.recoveredTitle)} ✓</span>
                    <button type="button" id="stegoCopyDecodedBtn" class="btn btn-ghost btn-sm">${escapeHtml(copy.copyBtn)}</button>
                  </div>
                  <div class="vault-output-plain" dir="auto" style="margin-top:8px;">${escapeHtml(ui.decodedText)}</div>
                </div>
              </div>
            `
            : ''
        }
      </div>
    `;

    container.innerHTML = `
      <div class="stego-subtabs" role="tablist">
        <button type="button" class="vault-tab ${isEnc ? 'active' : ''}" data-stego-mode="encode">${escapeHtml(copy.encodeTab)}</button>
        <button type="button" class="vault-tab ${!isEnc ? 'active' : ''}" data-stego-mode="decode">${escapeHtml(copy.decodeTab)}</button>
      </div>

      ${ui.errorMsg ? `<div class="stego-status-banner is-error" role="alert">⚠ ${escapeHtml(ui.errorMsg)}</div>` : ''}
      ${ui.successMsg ? `<div class="stego-status-banner is-success" role="status">✓ ${escapeHtml(ui.successMsg)}</div>` : ''}

      ${isEnc ? encodePanel : decodePanel}
    `;

    // Bind subtabs
    container.querySelectorAll('[data-stego-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const msgEl = container.querySelector('#stegoSecretMsg');
        if (msgEl) ui.draftMsg = msgEl.value;
        ui.mode = btn.getAttribute('data-stego-mode');
        ui.errorMsg = '';
        ui.successMsg = '';
        playFx('tick');
        renderStegoUI(container);
      });
    });

    if (isEnc) {
      const fileIn = container.querySelector('#stegoEncodeFile');
      const pickBtn = container.querySelector('#stegoPickEncodeBtn');
      const demoBtn = container.querySelector('#stegoDemoImgBtn');
      const runBtn = container.querySelector('#stegoRunEncodeBtn');
      const sendBtn = container.querySelector('#stegoSendToDecodeBtn');
      const msgBox = container.querySelector('#stegoSecretMsg');
      const passBox = container.querySelector('#stegoEncodePass');
      const passToggle = container.querySelector('#stegoEncodePassToggle');

      if (msgBox) {
        msgBox.addEventListener('input', () => {
          ui.draftMsg = msgBox.value;
        });
      }

      if (passBox && passToggle) {
        passToggle.addEventListener('click', () => {
          const isPw = passBox.type === 'password';
          passBox.type = isPw ? 'text' : 'password';
          passToggle.textContent = isPw
            ? l === 'en' ? 'Hide' : l === 'fr' ? 'Masquer' : 'إخفاء'
            : l === 'en' ? 'Show' : l === 'fr' ? 'Afficher' : 'إظهار';
        });
      }
      if (passBox && CryptoLab.Companion && typeof CryptoLab.Companion.attachPasswordPeeker === 'function') {
        CryptoLab.Companion.attachPasswordPeeker(passBox, passToggle);
      }

      if (passBox && CryptoLab.Vault && typeof CryptoLab.Vault.estimatePasswordCrackTime === 'function') {
        passBox.addEventListener('input', () => {
          const val = passBox.value;
          const wrap = container.querySelector('#stegoCrackWrap');
          const fill = container.querySelector('#stegoCrackFill');
          const lbl = container.querySelector('#stegoCrackLabel');
          const bdg = container.querySelector('#stegoCrackBadge');
          const tip = container.querySelector('#stegoCrackTip');
          if (!wrap) return;
          if (!val) {
            wrap.classList.add('hidden');
            return;
          }
          const est = CryptoLab.Vault.estimatePasswordCrackTime(val);
          const fmt = CryptoLab.Vault.formatCrackEstimate(est, l);
          wrap.classList.remove('hidden');
          fill.className = `strength-fill crack-fill is-${est.level}`;
          fill.style.width = `${est.percent}%`;
          lbl.textContent = `${fmt.levelText} • ${fmt.attackText}`;
          bdg.textContent = `⏱ ${fmt.timeText}`;
          bdg.className = `crack-time-pill is-${est.level}`;
          tip.textContent = fmt.tipText;
        });
      }

      if (pickBtn && fileIn) pickBtn.addEventListener('click', () => fileIn.click());
      if (fileIn) {
        fileIn.addEventListener('change', () => {
          const f = fileIn.files && fileIn.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = async () => {
            try {
              ui.encodeImg = await loadImageFromDataUrl(reader.result);
              ui.encodedResult = null;
              ui.errorMsg = '';
              ui.successMsg = '';
              playFx('tick');
              renderStegoUI(container);
            } catch (e) {
              ui.errorMsg = e.message;
              ui.successMsg = '';
              renderStegoUI(container);
            }
          };
          reader.readAsDataURL(f);
        });
      }

      if (demoBtn) {
        demoBtn.addEventListener('click', () => {
          ui.encodeImg = createDemoCoverImage();
          ui.encodedResult = null;
          ui.errorMsg = '';
          ui.successMsg = '';
          playFx('tick');
          renderStegoUI(container);
        });
      }

      if (runBtn) {
        runBtn.addEventListener('click', async () => {
          const msgEl = container.querySelector('#stegoSecretMsg');
          const passEl = container.querySelector('#stegoEncodePass');
          const msg = msgEl ? msgEl.value : '';
          const pass = passEl ? passEl.value : '';
          ui.draftMsg = msg;

          if (!ui.encodeImg) {
            ui.errorMsg =
              l === 'en'
                ? 'No cover image selected — please upload an image or click "Generate Sample Cover Image" first.'
                : l === 'fr'
                ? 'Aucune image sélectionnée — importez une image ou générez une image de test.'
                : 'لم يتم تحديد صورة بعد — يرجى رفع صورة (PNG/JPG) أو الضغط على «توليد صورة تجريبية جاهزة» أولاً.';
            ui.successMsg = '';
            playFx('error');
            renderStegoUI(container);
            return;
          }
          if (!msg.trim()) {
            ui.errorMsg =
              l === 'en'
                ? 'Secret message is empty — please write the text you want to hide inside the image.'
                : l === 'fr'
                ? 'Le message est vide — saisissez le texte secret à cacher.'
                : 'خانة الرسالة فارغة — يرجى كتابة الرسالة السرية المراد إخفاؤها داخل الصورة.';
            ui.successMsg = '';
            playFx('error');
            renderStegoUI(container);
            return;
          }

          try {
            let finalText = msg;
            let encrypted = false;
            if (pass.trim() && CryptoLab.Vault) {
              const enc = await CryptoLab.Vault.encryptMessage(msg, pass);
              finalText = enc.base64;
              encrypted = true;
            }
            const payloadBytes = new TextEncoder().encode(finalText);
            const embedded = embedBytesInRgba(
              ui.encodeImg.imageData.data,
              payloadBytes,
              encrypted
            );

            const canvas = document.createElement('canvas');
            canvas.width = ui.encodeImg.width;
            canvas.height = ui.encodeImg.height;
            const ctx = canvas.getContext('2d');
            const outImgData = new ImageData(
              embedded.rgba,
              ui.encodeImg.width,
              ui.encodeImg.height
            );
            ctx.putImageData(outImgData, 0, 0);

            ui.encodedResult = {
              dataUrl: canvas.toDataURL('image/png'),
              imageData: outImgData,
              width: ui.encodeImg.width,
              height: ui.encodeImg.height,
              bitsWritten: embedded.bitsWritten,
              bytesWritten: embedded.bytesWritten,
              beforeSample: embedded.beforeSample,
              afterSample: embedded.afterSample,
              encrypted,
            };
            ui.errorMsg = '';
            ui.successMsg = copy.successHide;
            if (CryptoLab.Profile && typeof CryptoLab.Profile.recordVaultOp === 'function') {
              CryptoLab.Profile.recordVaultOp();
            }
            if (CryptoLab.HomeFX && typeof CryptoLab.HomeFX.showPointCloudLoader === 'function') {
              CryptoLab.HomeFX.showPointCloudLoader('LSB STEGO // EMBED', 460);
            }
            playFx('lock', false);
            renderStegoUI(container);
          } catch (err) {
            ui.errorMsg = err.message || 'فشلت عملية الإخفاء.';
            ui.successMsg = '';
            playFx('error');
            renderStegoUI(container);
          }
        });
      }

      if (sendBtn && ui.encodedResult) {
        sendBtn.addEventListener('click', () => {
          ui.decodeImg = {
            width: ui.encodedResult.width,
            height: ui.encodedResult.height,
            dataUrl: ui.encodedResult.dataUrl,
            imageData: ui.encodedResult.imageData,
          };
          ui.decodedText = null;
          ui.decodeNeedsPass = ui.encodedResult.encrypted;
          ui.errorMsg = '';
          ui.successMsg = '';
          ui.mode = 'decode';
          playFx('tick');
          renderStegoUI(container);
        });
      }
    } else {
      const fileIn = container.querySelector('#stegoDecodeFile');
      const pickBtn = container.querySelector('#stegoPickDecodeBtn');
      const runBtn = container.querySelector('#stegoRunDecodeBtn');
      const copyBtn = container.querySelector('#stegoCopyDecodedBtn');
      const decPassBox = container.querySelector('#stegoDecodePass');
      const decPassToggle = container.querySelector('#stegoDecodePassToggle');

      if (decPassBox && decPassToggle) {
        decPassToggle.addEventListener('click', () => {
          const isPw = decPassBox.type === 'password';
          decPassBox.type = isPw ? 'text' : 'password';
          decPassToggle.textContent = isPw
            ? l === 'en' ? 'Hide' : l === 'fr' ? 'Masquer' : 'إخفاء'
            : l === 'en' ? 'Show' : l === 'fr' ? 'Afficher' : 'إظهار';
        });
      }
      if (decPassBox && CryptoLab.Companion && typeof CryptoLab.Companion.attachPasswordPeeker === 'function') {
        CryptoLab.Companion.attachPasswordPeeker(decPassBox, decPassToggle);
      }

      if (pickBtn && fileIn) pickBtn.addEventListener('click', () => fileIn.click());
      if (fileIn) {
        fileIn.addEventListener('change', () => {
          const f = fileIn.files && fileIn.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = async () => {
            try {
              ui.decodeImg = await loadImageFromDataUrl(reader.result);
              ui.decodedText = null;
              ui.decodeNeedsPass = false;
              ui.errorMsg = '';
              ui.successMsg = '';
              try {
                const peek = extractBytesFromRgba(ui.decodeImg.imageData.data);
                ui.decodeNeedsPass = peek.isEncrypted;
                if (!peek.isEncrypted) {
                  ui.decodedText = new TextDecoder().decode(peek.payloadBytes);
                  ui.successMsg = copy.successExtract;
                  playFx('lock', true);
                } else {
                  playFx('tick');
                }
              } catch (peekErr) {
                ui.errorMsg = peekErr.message;
                playFx('error');
              }
              renderStegoUI(container);
            } catch (e) {
              ui.errorMsg = e.message;
              renderStegoUI(container);
            }
          };
          reader.readAsDataURL(f);
        });
      }

      if (runBtn) {
        runBtn.addEventListener('click', async () => {
          if (!ui.decodeImg) {
            ui.errorMsg =
              l === 'en'
                ? 'Please upload an encoded PNG image first.'
                : l === 'fr'
                ? 'Veuillez importer une image PNG d’abord.'
                : 'لم يتم تحديد صورة — يرجى رفع الصورة المعدّلة (PNG) أولاً.';
            ui.successMsg = '';
            playFx('error');
            renderStegoUI(container);
            return;
          }
          try {
            const extracted = extractBytesFromRgba(ui.decodeImg.imageData.data);
            const rawStr = new TextDecoder().decode(extracted.payloadBytes);
            if (extracted.isEncrypted) {
              ui.decodeNeedsPass = true;
              const passEl = container.querySelector('#stegoDecodePass');
              const pass = passEl ? passEl.value : '';
              if (!pass) {
                ui.errorMsg =
                  l === 'en'
                    ? 'This hidden message is encrypted with AES-256-GCM — please enter the password.'
                    : l === 'fr'
                    ? 'Ce message caché est chiffré — entrez le mot de passe.'
                    : 'الرسالة المخفية محمية بكلمة سر AES-256-GCM — يرجى إدخال كلمة السر.';
                ui.successMsg = '';
                playFx('error');
                renderStegoUI(container);
                return;
              }
              const dec = await CryptoLab.Vault.decryptMessage(rawStr, pass);
              ui.decodedText = dec.plaintext;
            } else {
              ui.decodedText = rawStr;
            }
            ui.errorMsg = '';
            ui.successMsg = copy.successExtract;
            if (CryptoLab.Profile && typeof CryptoLab.Profile.recordVaultOp === 'function') {
              CryptoLab.Profile.recordVaultOp();
            }
            if (CryptoLab.HomeFX && typeof CryptoLab.HomeFX.showPointCloudLoader === 'function') {
              CryptoLab.HomeFX.showPointCloudLoader('LSB STEGO // EXTRACT', 440);
            }
            playFx('lock', true);
            renderStegoUI(container);
          } catch (err) {
            ui.errorMsg = err.message || 'فشل استخراج الرسالة.';
            ui.successMsg = '';
            playFx('error');
            renderStegoUI(container);
          }
        });
      }

      if (copyBtn && ui.decodedText !== null) {
        copyBtn.addEventListener('click', () => {
          if (navigator.clipboard) navigator.clipboard.writeText(ui.decodedText).catch(() => {});
          playFx('tick');
          copyBtn.textContent = l === 'ar' ? 'تم النسخ ✓' : l === 'fr' ? 'Copié ✓' : 'Copied ✓';
          if (CryptoLab.Companion && typeof CryptoLab.Companion.showCopyThumbsUp === 'function') {
            CryptoLab.Companion.showCopyThumbsUp(copyBtn);
          }
        });
      }
    }
  }

  CryptoLab.Stego = {
    MAGIC,
    calcMaxPayloadBytes,
    embedBytesInRgba,
    extractBytesFromRgba,
    prefillMessage(cipherText) {
      ui.mode = 'encode';
      ui.draftMsg = String(cipherText || '');
      ui.encodedResult = null;
      ui.errorMsg = '';
      const l = lang();
      ui.successMsg =
        l === 'en'
          ? 'Encrypted AES-256 message transferred here! Now pick or generate a cover image (Step 1) and click Hide.'
          : l === 'fr'
          ? 'Message chiffré AES-256 transféré ici ! Choisissez une image (Étape 1) puis cliquez sur Cacher.'
          : 'تم نقل رسالتك المشفّرة بـ AES-256 بنجاح! اختر صورة أو ولّد صورة تجريبية في الخطوة (1) ثم اضغط «إخفاء الرسالة داخل الصورة».';
      if (mountedEl) renderStegoUI(mountedEl);
    },
    mount(containerEl) {
      mountedEl = containerEl;
      renderStegoUI(mountedEl);
    },
    refreshLanguage() {
      if (mountedEl) renderStegoUI(mountedEl);
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
