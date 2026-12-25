/**
 * CryptoLab — Academic Paper-and-Pencil Manual Guide (AR / EN / FR)
 * ----------------------------------------------------------------------------
 * Provides 4 structured exam-study cards for all 13 Academic Lab algorithms:
 *  1. Formula / Core Rule
 *  2. Step-by-Step Manual Encryption
 *  3. Step-by-Step Manual Decryption
 *  4. Exam Cheat Sheet (Reference tables + Strength & Vulnerability summary)
 * Also renders a clean Print/PDF summary sheet paired with live solution steps.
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

  function getLang() {
    return CryptoLab.I18n && typeof CryptoLab.I18n.getLang === 'function'
      ? CryptoLab.I18n.getLang()
      : 'ar';
  }

  /* =========================================================================
   * 1. Reusable Exam Cheat-Sheet Visual Reference Widgets
   * ========================================================================= */

  function buildA0Z25StripHtml() {
    let cells = '';
    for (let i = 0; i < 26; i++) {
      cells += `<div class="mg-az-cell"><span>${ALPHABET[i]}</span><small>${i}</small></div>`;
    }
    return `
      <div class="mg-ref-block">
        <div class="mg-ref-title" dir="ltr">A = 0 … Z = 25 Reference Strip</div>
        <div class="mg-az-strip" dir="ltr">${cells}</div>
      </div>
    `;
  }

  function buildMod26InverseTableHtml() {
    const pairs = [
      [1, 1], [3, 9], [5, 21], [7, 15], [9, 3], [11, 19],
      [15, 7], [17, 23], [19, 11], [21, 5], [23, 17], [25, 25],
    ];
    const chips = pairs
      .map(([a, inv]) => `<span class="mg-inv-chip" dir="ltr">${a}⁻¹ ≡ <strong>${inv}</strong></span>`)
      .join('');
    return `
      <div class="mg-ref-block">
        <div class="mg-ref-title" dir="ltr">Multiplicative Inverses (mod 26) — gcd(a, 26) = 1</div>
        <div class="mg-inv-grid" dir="ltr">${chips}</div>
      </div>
    `;
  }

  function buildPlayfairRulesHtml(l) {
    const t = {
      ar: [
        ['نفس الصف (Same Row)', 'تشفير: خطوة لليمين (دائرياً) • فك التشفير: خطوة لليسار'],
        ['نفس العمود (Same Column)', 'تشفير: خطوة للأسفل (دائرياً) • فك التشفير: خطوة للأعلى'],
        ['المستطيل (Rectangle)', 'استبدل عمود كل حرف بعمود الحرف الآخر (نفس القاعدة للتشفير وفك التشفير)'],
        ['قواعد التجهيز', 'ادمج I و J في خانة واحدة • افصل الحرفين المكررين في نفس الزوج بـ X • أضف X في النهاية إذا كان الطول فردياً'],
      ],
      en: [
        ['Same Row', 'Encrypt: shift 1 right (wrap) • Decrypt: shift 1 left (wrap)'],
        ['Same Column', 'Encrypt: shift 1 down (wrap) • Decrypt: shift 1 up (wrap)'],
        ['Rectangle', 'Swap columns of the two letters (identical for Encrypt & Decrypt)'],
        ['Prep Rules', 'Merge I/J into one cell • Insert X between duplicate letters in a pair • Pad trailing X if odd length'],
      ],
      fr: [
        ['Même ligne', 'Chiffrer : 1 case à droite • Déchiffrer : 1 case à gauche'],
        ['Même colonne', 'Chiffrer : 1 case en bas • Déchiffrer : 1 case en haut'],
        ['Rectangle', 'Échanger les colonnes des deux lettres (identique dans les deux sens)'],
        ['Préparation', 'Fusionner I/J • Insérer X entre lettres identiques d’une paire • Ajouter X si longueur impaire'],
      ],
    }[l];
    return `
      <div class="mg-ref-block">
        <div class="mg-rules-list">
          ${t.map(([k, v]) => `<div class="mg-rule-item"><strong>${escapeHtml(k)}:</strong> <span>${escapeHtml(v)}</span></div>`).join('')}
        </div>
      </div>
    `;
  }

  function buildSdesTablesHtml() {
    const s0 = [[1, 0, 3, 2], [3, 2, 1, 0], [0, 2, 1, 3], [3, 1, 3, 2]];
    const s1 = [[0, 1, 2, 3], [2, 0, 1, 3], [3, 0, 1, 0], [2, 1, 0, 3]];
    const renderMiniS = (name, m) => `
      <div class="mg-mini-sbox">
        <div class="mg-mini-sbox-title">${name}</div>
        <table>
          <thead><tr><th>R\\C</th><th>00</th><th>01</th><th>10</th><th>11</th></tr></thead>
          <tbody>
            ${m.map((r, ri) => `<tr><th>${ri.toString(2).padStart(2, '0')}</th>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
    return `
      <div class="mg-ref-block" dir="ltr">
        <div class="mg-ref-title">Standard Stallings S-DES Permutation Tables</div>
        <div class="mg-perm-grid">
          <div><strong>P10:</strong> [3, 5, 2, 7, 4, 10, 1, 9, 8, 6]</div>
          <div><strong>P8:</strong> [6, 3, 7, 4, 8, 5, 10, 9]</div>
          <div><strong>IP:</strong> [2, 6, 3, 1, 4, 8, 5, 7]</div>
          <div><strong>IP⁻¹:</strong> [4, 1, 3, 5, 7, 2, 8, 6]</div>
          <div><strong>E/P:</strong> [4, 1, 2, 3, 2, 3, 4, 1]</div>
          <div><strong>P4:</strong> [2, 4, 3, 1]</div>
        </div>
        <div class="mg-sbox-pair">
          ${renderMiniS('S0 (Row = b1b4, Col = b2b3)', s0)}
          ${renderMiniS('S1 (Row = b1b4, Col = b2b3)', s1)}
        </div>
      </div>
    `;
  }

  function buildAesSummaryTableHtml(l) {
    const note =
      l === 'en'
        ? '10 Rounds on 4×4 Hex State (Round 0: AddRoundKey only • Rounds 1–9: all 4 ops • Round 10: NO MixColumns)'
        : l === 'fr'
        ? '10 tours sur matrice 4×4 (Tour 0 : AddRoundKey • Tours 1–9 : 4 étapes • Tour 10 : SANS MixColumns)'
        : '10 جولات على مصفوفة 4×4 بايت (الجولة 0: AddRoundKey فقط • الجولات 1–9: العمليات الأربع • الجولة 10: بدون MixColumns)';
    return `
      <div class="mg-ref-block">
        <div class="mg-ref-title" dir="ltr">AES-128 Round Pipeline</div>
        <p class="mg-ref-note">${escapeHtml(note)}</p>
        <div class="mg-perm-grid" dir="ltr">
          <div><strong>1. SubBytes:</strong> S-Box byte lookup</div>
          <div><strong>2. ShiftRows:</strong> Row r ← left by r (0,1,2,3)</div>
          <div><strong>3. MixColumns:</strong> GF(2⁸) column matrix</div>
          <div><strong>4. AddRoundKey:</strong> State ⊕ RoundKey(i)</div>
        </div>
      </div>
    `;
  }

  function buildRsaSummaryTableHtml() {
    return `
      <div class="mg-ref-block" dir="ltr">
        <div class="mg-ref-title">RSA Exam Formulas</div>
        <div class="mg-perm-grid">
          <div><strong>Modulus:</strong> n = p × q</div>
          <div><strong>Totient:</strong> φ(n) = (p − 1)(q − 1)</div>
          <div><strong>Public e:</strong> 1 &lt; e &lt; φ(n), gcd(e, φ(n)) = 1</div>
          <div><strong>Private d:</strong> (e × d) mod φ(n) = 1</div>
          <div><strong>Encrypt:</strong> C = Mᵉ mod n</div>
          <div><strong>Decrypt:</strong> M = Cᵈ mod n</div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
   * 2. Trilingual Manual Guides for All 13 Algorithms
   * ========================================================================= */

  const GUIDES = {
    caesar: {
      formula: 'C = (P + K) mod 26  |  P = (C − K + 26) mod 26',
      refType: 'az',
      ar: {
        idea: 'إزاحة كل حرف إنجليزي للأمام بمقدار ثابت K داخل الأبجدية الدائرية (A=0 حتى Z=25).',
        encrypt: [
          'حوّل كل حرف في النص الأصلي إلى رقمه (A=0 .. Z=25).',
          'أضف قيمة المفتاح K إلى رقم كل حرف.',
          'خذ باقي القسمة على 26 (إذا كان الناتج ≥ 26 اطرح 26).',
          'حوّل الرقم الناتج مرة أخرى إلى حرف إنجليزي.',
        ],
        decrypt: [
          'حوّل كل حرف مشفر إلى رقمه (0–25).',
          'اطرح المفتاح K من الرقم (C − K).',
          'إذا كان الناتج سالباً أضف 26 لتصحيح الباقي الموجب.',
          'أعد الرقم إلى الحرف المقابل في الأبجدية.',
        ],
        strength: 'سهلة وسريعة التنفيذ بالورقة والقلم ومثالية لفهم الحساب المعياري mod 26.',
        weakness: 'تملك 25 مفتاحاً فقط، لذا تُكسر فوراً بهجوم القوة الغاشمة (Brute Force) أو تحليل التكرار.',
      },
      en: {
        idea: 'Shift every English letter forward by a fixed key K around the circular alphabet (A=0 .. Z=25).',
        encrypt: [
          'Convert each plaintext letter to its number (A=0 .. Z=25).',
          'Add the shift key K to each letter value.',
          'Take modulo 26 (if sum ≥ 26, subtract 26).',
          'Convert the resulting number back into a letter.',
        ],
        decrypt: [
          'Convert each ciphertext letter to its number (0–25).',
          'Subtract the shift key K (C − K).',
          'If negative, add 26 to stay in the 0–25 range.',
          'Map the number back to its plaintext letter.',
        ],
        strength: 'Extremely fast to compute by hand and ideal for teaching modular arithmetic.',
        weakness: 'Only 25 non-trivial keys exist — trivially broken by Brute Force or Frequency Analysis.',
      },
      fr: {
        idea: 'Décaler chaque lettre anglaise d’une clé fixe K sur l’alphabet circulaire (A=0 .. Z=25).',
        encrypt: [
          'Convertir chaque lettre claire en nombre (A=0 .. Z=25).',
          'Ajouter la clé K à chaque valeur.',
          'Appliquer modulo 26 (soustraire 26 si ≥ 26).',
          'Reconvertir le nombre obtenu en lettre.',
        ],
        decrypt: [
          'Convertir chaque lettre chiffrée en nombre (0–25).',
          'Soustraire la clé K (C − K).',
          'Si le résultat est négatif, ajouter 26.',
          'Convertir le nombre en lettre claire.',
        ],
        strength: 'Très simple à exécuter à la main pour apprendre l’arithmétique modulaire.',
        weakness: 'Seulement 25 clés possibles : cassable instantanément par force brute.',
      },
    },

    monoalphabetic: {
      formula: 'C = SubTable[P]  |  P = SubTable⁻¹[C]  (|KeySpace| = 26!)',
      refType: 'az',
      ar: {
        idea: 'استبدال كل حرف من الأبجدية الأصلية بحرف فريد ثابت من جدول تبديل عشوائي مكوّن من 26 حرفاً دون تكرار.',
        encrypt: [
          'اكتب الأبجدية الأصلية (A..Z) في صف علوي، وتحتها حروف المفتاح الـ 26 في صف سفلي.',
          'ابحث عن كل حرف من النص الأصلي في الصف العلوي.',
          'اكتب الحرف المقابل له مباشرة في الصف السفلي.',
        ],
        decrypt: [
          'استخدم نفس جدول التبديل ذي الصفين.',
          'ابحث عن كل حرف مشفر في الصف السفلي (صف المفتاح).',
          'اصعد للخانة المقابلة في الصف العلوي للحصول على الحرف الأصلي.',
        ],
        strength: 'مساحة مفاتيح هائلة (26! ≈ 4×10²⁶) تجعل هجوم القوة الغاشمة مستحيلاً.',
        weakness: 'تحافظ على نسب تكرار الحروف كما هي، فتسقط بسهولة أمام تحليل التكرار (Frequency Analysis).',
      },
      en: {
        idea: 'Replace each letter with a fixed unique substitute from a 26-letter permutation key.',
        encrypt: [
          'Write A–Z on the top row and the 26-letter key directly beneath it.',
          'Locate each plaintext letter in the top row.',
          'Write down the corresponding letter from the bottom row.',
        ],
        decrypt: [
          'Use the exact same two-row substitution table.',
          'Locate each ciphertext letter in the bottom (key) row.',
          'Read the plaintext letter directly above it in the top row.',
        ],
        strength: 'Huge keyspace (26! ≈ 4×10²⁶) completely defeats Brute Force search.',
        weakness: 'Preserves exact single-letter frequencies, falling quickly to Frequency Analysis.',
      },
      fr: {
        idea: 'Remplacer chaque lettre par un substitut unique issu d’une permutation de 26 lettres.',
        encrypt: [
          'Écrire A–Z sur la ligne du haut et la clé de 26 lettres dessous.',
          'Repérer chaque lettre du texte clair en haut.',
          'Noter la lettre correspondante sur la ligne du bas.',
        ],
        decrypt: [
          'Utiliser la même table à deux lignes.',
          'Chercher chaque lettre chiffrée dans la ligne du bas.',
          'Lire la lettre claire directement au-dessus.',
        ],
        strength: 'Espace de clés immense (26!) rendant la force brute impraticable.',
        weakness: 'Conserve les fréquences des lettres et cède à l’analyse fréquentielle.',
      },
    },

    playfair: {
      formula: '5×5 Keyword Matrix (I = J) • Digraph Pairs (Row / Col / Rectangle)',
      refType: 'playfair',
      ar: {
        idea: 'تشفير النص كأزواج حروف (Digraphs) عبر مصفوفة 5×5 مبنية من الكلمة المفتاحية وباقي الأبجدية مع دمج I/J.',
        encrypt: [
          'ابنِ مصفوفة 5×5: اكتب حروف المفتاح دون تكرار (حوّل J إلى I)، ثم أكمل بباقي الأبجدية بالترتيب.',
          'قسّم النص لأزواج؛ إذا تكرر نفس الحرف داخل زوج افصله بـ X، وإذا بقي حرف وحيد في النهاية أضف X.',
          'طبّق القاعدة لكل زوج: نفس الصف ← يمين • نفس العمود ← أسفل • مستطيل ← بدّل الأعمدة.',
        ],
        decrypt: [
          'ابنِ نفس مصفوفة 5×5 باستخدام نفس الكلمة المفتاحية.',
          'قسّم النص المشفر إلى أزواج من حرفين.',
          'اعكس الاتجاه فقط: نفس الصف ← يسار • نفس العمود ← أعلى • المستطيل يبقى تبديل أعمدة كما هو.',
          'احذف حروف الحشو X الزائدة من السياق بعد القراءة.',
        ],
        strength: 'تُخفي تكرار الحروف الفردية عبر 625 زوجاً حرفياً بدلاً من 26 حرفاً.',
        weakness: 'لا تزال قابلة للكسر عبر تحليل تكرار الأزواج الحرفية (Digraph Frequency) في النصوص الطويلة.',
      },
      en: {
        idea: 'Encrypt letter pairs (digraphs) using a 5×5 keyword matrix (merging I/J) with Row, Column, and Rectangle rules.',
        encrypt: [
          'Build the 5×5 matrix: write unique keyword letters (J→I), then fill remaining alphabet letters.',
          'Split plaintext into pairs; insert X between duplicate letters in a pair and pad odd ends with X.',
          'Transform each pair: Same Row → right • Same Col → down • Rectangle → swap columns.',
        ],
        decrypt: [
          'Rebuild the exact same 5×5 matrix from the keyword.',
          'Split ciphertext into 2-letter pairs.',
          'Reverse Row/Col shifts: Same Row → left • Same Col → up • Rectangle → still swap columns.',
          'Remove filler X characters by reading context.',
        ],
        strength: 'Destroys single-letter frequency profiles by encrypting 625 digraphs.',
        weakness: 'Still leaks digraph frequencies and structural symmetry across longer ciphertexts.',
      },
      fr: {
        idea: 'Chiffrer des paires de lettres (digrammes) via une matrice 5×5 construite depuis un mot-clé (I=J).',
        encrypt: [
          'Construire la matrice 5×5 : lettres uniques du mot-clé (J→I) puis le reste de l’alphabet.',
          'Découper en paires ; insérer X entre lettres doublées et à la fin si longueur impaire.',
          'Appliquer : Même ligne → droite • Même colonne → bas • Rectangle → échanger colonnes.',
        ],
        decrypt: [
          'Reconstruire la même matrice 5×5.',
          'Découper le chiffré en paires.',
          'Inverser : Même ligne → gauche • Même colonne → haut • Rectangle → échanger colonnes.',
          'Retirer les X de remplissage selon le contexte.',
        ],
        strength: 'Masque la fréquence des lettres individuelles grâce aux 625 digrammes.',
        weakness: 'Vulnérable à l’analyse fréquentielle des digrammes sur des textes longs.',
      },
    },

    hill: {
      formula: 'C = (K × P) mod 26  |  P = (K⁻¹ × C) mod 26  |  K⁻¹ = det⁻¹ · adj(K) mod 26',
      refType: 'hill',
      ar: {
        idea: 'تشفير جبر خطي يضرب مصفوفة المفتاح 2×2 من اليسار في متجهات عمودية ثنائية من النص الأصلي بتطبيق mod 26.',
        encrypt: [
          'قسّم النص إلى أزواج حروف (أضف X إذا كان الطول فردياً) وحوّل كل زوج إلى متجه عمودي [p₁, p₂]ᵀ.',
          'اضرب مصفوفة المفتاح K من اليسار في المتجه: c₁ = (k₀₀p₁ + k₀₁p₂) mod 26، و c₂ = (k₁₀p₁ + k₁₁p₂) mod 26.',
          'حوّل القيمتين الناتجتين (c₁, c₂) إلى حرفين مشفرين.',
        ],
        decrypt: [
          'احسب المحدد det(K) = (k₀₀·k₁₁ − k₀₁·k₁₀) mod 26 وتأكد أن gcd(det, 26) = 1.',
          'أوجد المعكوس الضربي det⁻¹ من جدول معكوسات mod 26 أدناه (بحيث det × det⁻¹ ≡ 1 mod 26).',
          'كوّن المصفوفة المرافقة adj(K) = [[k₁₁, −k₀₁], [−k₁₀, k₀₀]] mod 26 ثم اضربها في det⁻¹ لإيجاد K⁻¹.',
          'اضرب K⁻¹ من اليسار في كل متجه مشفر C بتطبيق mod 26 لاستعادة النص الأصلي.',
        ],
        strength: 'قوية ضد هجوم النص المشفر فقط (Ciphertext-Only) لأنها تخلط الحروف وتخفي تكرارها الفردي.',
        weakness: 'ضعيفة جداً أمام هجوم النص الأصلي المعروف (Known-Plaintext) لأنها خطية: زوجان معروفان يكشفان K فوراً.',
      },
      en: {
        idea: 'Linear-algebra polygraphic cipher left-multiplying 2×1 letter column vectors by an invertible 2×2 key matrix modulo 26.',
        encrypt: [
          'Group plaintext into 2-letter vectors [p₁, p₂]ᵀ (pad with X if odd).',
          'Left-multiply K × P: c₁ = (k₀₀p₁ + k₀₁p₂) mod 26 and c₂ = (k₁₀p₁ + k₁₁p₂) mod 26.',
          'Convert (c₁, c₂) back into two ciphertext letters.',
        ],
        decrypt: [
          'Compute det(K) = (k₀₀k₁₁ − k₀₁k₁₀) mod 26 and confirm gcd(det, 26) = 1.',
          'Find det⁻¹ from the mod 26 inverse table below (det × det⁻¹ ≡ 1 mod 26).',
          'Form adj(K) = [[k₁₁, −k₀₁], [−k₁₀, k₀₀]] mod 26 and compute K⁻¹ = det⁻¹ · adj(K) mod 26.',
          'Left-multiply P = (K⁻¹ × C) mod 26 for each ciphertext pair.',
        ],
        strength: 'Strong against Ciphertext-Only attacks because it completely hides single-letter frequencies.',
        weakness: 'Completely broken by Known-Plaintext attacks due to linearity (just 2 known pairs solve K).',
      },
      fr: {
        idea: 'Chiffrement linéaire multipliant à gauche des vecteurs colonnes de 2 lettres par une matrice 2×2 inversible mod 26.',
        encrypt: [
          'Grouper le texte en vecteurs [p₁, p₂]ᵀ (compléter par X si impair).',
          'Calculer K × P mod 26 : c₁ = (k₀₀p₁ + k₀₁p₂) mod 26, c₂ = (k₁₀p₁ + k₁₁p₂) mod 26.',
          'Convertir (c₁, c₂) en lettres chiffrées.',
        ],
        decrypt: [
          'Calculer det(K) = (k₀₀k₁₁ − k₀₁k₁₀) mod 26 avec gcd(det, 26) = 1.',
          'Trouver l’inverse det⁻¹ dans la table mod 26 ci-dessous.',
          'Calculer adj(K) = [[k₁₁, −k₀₁], [−k₁₀, k₀₀]] mod 26 puis K⁻¹ = det⁻¹ · adj(K) mod 26.',
          'Multiplier P = (K⁻¹ × C) mod 26 pour chaque paire.',
        ],
        strength: 'Robuste face aux attaques sur texte chiffré seul en masquant les fréquences.',
        weakness: 'Très vulnérable aux attaques à texte clair connu à cause de sa linéarité.',
      },
    },

    vigenere: {
      formula: 'Ci = (Pi + Ki) mod 26  |  Pi = (Ci − Ki + 26) mod 26',
      refType: 'az',
      ar: {
        idea: 'تشفير متعدد الأبجديات يكرر كلمة مفتاحية بطول النص بحيث يتغيّر مقدار الإزاحة من حرف لآخر باستخدام جدول 26×26 أو الجمع mod 26.',
        encrypt: [
          'كرّر الكلمة المفتاحية فوق النص الأصلي حتى تتساوى مع عدد حروفه.',
          'لكل حرف: إما أن تجمع (Pi + Ki) mod 26، أو تقاطع صف المفتاح Ki مع عمود النص Pi في جدول فيجنير 26×26.',
          'اكتب الحرف الناتج لكل موضع بالتتابع.',
        ],
        decrypt: [
          'كرّر نفس الكلمة المفتاحية فوق النص المشفر.',
          'اطرح (Ci − Ki + 26) mod 26 لكل حرف — أو ابحث عن الحرف المشفر Ci داخل صف المفتاح Ki ثم اصعد لاسم العمود Pi.',
        ],
        strength: 'الحرف الواحد في النص الأصلي يظهر مشفراً بعدة حروف مختلفة، ما يُضعف تحليل التكرار البسيط.',
        weakness: 'تكرار المفتاح الدوري يكشف طول المفتاح عبر اختبار كاسيسكي، ثم يُكسر كل عمود كشفرة قيصر.',
      },
      en: {
        idea: 'Polyalphabetic cipher repeating a keyword across the message using either (Pi + Ki) mod 26 or the 26×26 Vigenère Tableau.',
        encrypt: [
          'Repeat the keyword above the plaintext to match its letter length.',
          'For each pair, compute (Pi + Ki) mod 26 — or intersect Key Row Ki with Plaintext Col Pi in the 26×26 Tableau.',
          'Write down the resulting ciphertext letter.',
        ],
        decrypt: [
          'Repeat the exact same keyword above the ciphertext.',
          'Compute (Ci − Ki + 26) mod 26 — or locate Ci in Key Row Ki and read the top Plaintext Column header Pi.',
        ],
        strength: 'Maps the same plaintext letter to multiple ciphertext letters, flattening simple frequency counts.',
        weakness: 'Periodic key repetition allows Kasiski Examination to discover key length and break each column like Caesar.',
      },
      fr: {
        idea: 'Chiffrement polyalphabétique répétant un mot-clé avec (Pi + Ki) mod 26 ou le tableau de Vigenère 26×26.',
        encrypt: [
          'Répéter le mot-clé au-dessus du texte clair.',
          'Calculer (Pi + Ki) mod 26 ou croiser la ligne clé Ki et la colonne claire Pi dans le tableau 26×26.',
        ],
        decrypt: [
          'Aligner le même mot-clé au-dessus du texte chiffré.',
          'Calculer (Ci − Ki + 26) mod 26 ou chercher Ci sur la ligne Ki pour lire la colonne Pi.',
        ],
        strength: 'Une même lettre claire produit plusieurs lettres chiffrées différentes.',
        weakness: 'La périodicité de la clé est exposée par le test de Kasiski.',
      },
    },

    autokey: {
      formula: 'KeyStream = SeedKey + Plaintext  |  Ci = (Pi + Ki) mod 26',
      refType: 'az',
      ar: {
        idea: 'تطوير لفيجنير يمنع تكرار المفتاح الدوري عبر إلصاق أحرف النص الأصلي نفسه بعد الكلمة المفتاحية الابتدائية.',
        encrypt: [
          'اكتب المفتاح الابتدائي أولاً، ثم ألحق به بداية النص الأصلي نفسه حتى يصبح طول المفتاح مساوياً لطول النص.',
          'طبّق نفس معادلة فيجنير: Ci = (Pi + Ki) mod 26 لكل عمود.',
        ],
        decrypt: [
          'ابدأ بفك تشفير أول أحرف باستخدام المفتاح الابتدائي فقط: Pi = (Ci − Ki + 26) mod 26.',
          'كل حرف أصلي Pi تستخرجه، اكتبه فوراً في سطر المفتاح لتستكمل به فك تشفير الحروف التالية بالتتابع!',
        ],
        strength: 'يُلغي التكرار الدوري للمفتاح ويُبطل اختبار كاسيسكي القياسي.',
        weakness: 'بما أن بقية المفتاح هي النص الأصلي نفسه، تبقى الإحصائيات اللغوية مترابطة ويمكن كسره بتحليل الترابط.',
      },
      en: {
        idea: 'Vigenère Running Key variant eliminating periodic repetition by extending the seed keyword with the plaintext itself.',
        encrypt: [
          'Write the seed keyword, then append the plaintext letters right after it until lengths match.',
          'Apply Ci = (Pi + Ki) mod 26 column by column.',
        ],
        decrypt: [
          'Decrypt the first letters using the initial seed keyword: Pi = (Ci − Ki + 26) mod 26.',
          'Immediately append each recovered plaintext letter Pi to the key row to unlock the subsequent letters sequentially!',
        ],
        strength: 'Eliminates periodic key repetition and defeats standard Kasiski key-length attacks.',
        weakness: 'Because the extended key is English plaintext itself, statistical correlation attacks still break it.',
      },
      fr: {
        idea: 'Variante de Vigenère supprimant la périodicité en prolongeant le mot-clé initial par le texte clair lui-même.',
        encrypt: [
          'Écrire le mot-clé initial puis coller le début du texte clair pour égaler la longueur.',
          'Appliquer Ci = (Pi + Ki) mod 26 pour chaque position.',
        ],
        decrypt: [
          'Déchiffrer les premières lettres avec la clé initiale : Pi = (Ci − Ki + 26) mod 26.',
          'Ajouter chaque lettre claire trouvée Pi à la suite de la clé pour déchiffrer la suite pas à pas.',
        ],
        strength: 'Supprime la répétition périodique de la clé (résiste à Kasiski).',
        weakness: 'La clé prolongée conserve les statistiques de la langue naturelle.',
      },
    },

    otp: {
      formula: 'Ci = (Pi + Ki) mod 26  |  Pi = (Ci − Ki + 26) mod 26  (|Key| = |Plaintext|)',
      refType: 'az',
      ar: {
        idea: 'جمع كل حرف من النص مع حرف عشوائي حقيقي من مفتاح بنفس الطول تماماً يُستخدم مرة واحدة فقط ويُتلف بعدها.',
        encrypt: [
          'تأكد أن المفتاح العشوائي مساوٍ لعدد حروف النص الأصلي تماماً دون تكرار.',
          'حوّل النص والمفتاح إلى أرقام (0–25) واجمع كل زوج: Ci = (Pi + Ki) mod 26.',
        ],
        decrypt: [
          'اكتب نفس المفتاح العشوائي تحت النص المشفر.',
          'اطرح كل حرف مفتاح من الحرف المشفر المقابل: Pi = (Ci − Ki + 26) mod 26.',
        ],
        strength: 'النظام الوحيد المثبت رياضياً أنه يحقق السرية المثالية (Perfect Secrecy) وفق كلود شانون.',
        weakness: 'صعوبة توزيع مفاتيح عشوائية ضخمة بأمان، وإعادة استخدام المفتاح مرتين (Two-Time Pad) تكسره فوراً.',
      },
      en: {
        idea: 'Combine each plaintext letter modulo 26 with a truly random, full-length key used strictly once.',
        encrypt: [
          'Ensure the truly random key has the exact same number of letters as the plaintext.',
          'Convert both to 0–25 and compute Ci = (Pi + Ki) mod 26.',
        ],
        decrypt: [
          'Align the exact same single-use key under the ciphertext.',
          'Subtract modulo 26: Pi = (Ci − Ki + 26) mod 26.',
        ],
        strength: 'Proven by Claude Shannon to provide mathematically unbreakable Perfect Secrecy.',
        weakness: 'Impractical key distribution at scale; reusing a key even once (Two-Time Pad) breaks security.',
      },
      fr: {
        idea: 'Additionner modulo 26 chaque lettre avec une clé vraiment aléatoire, de même longueur, utilisée une seule fois.',
        encrypt: [
          'Vérifier que la clé aléatoire a exactement la même longueur que le message.',
          'Calculer Ci = (Pi + Ki) mod 26.',
        ],
        decrypt: [
          'Aligner la clé unique sous le texte chiffré.',
          'Soustraire modulo 26 : Pi = (Ci − Ki + 26) mod 26.',
        ],
        strength: 'Seul système mathématiquement inviolable (Secret Parfait de Shannon).',
        weakness: 'Distribution de clés difficile ; réutiliser une clé compromet immédiatement les messages.',
      },
    },

    railfence: {
      formula: 'Zig-Zag Depth d  |  Depth 2 Shortcut: Mid = ⌈L / 2⌉ (Stack Top & Bottom Halves)',
      refType: 'none',
      ar: {
        idea: 'تبديل مواقع (Transposition) يكتب الحروف قطرياً على شكل مسار متعرج عبر d صفوف ثم يقرأ الصفوف أفقياً.',
        encrypt: [
          'أزل المسافات (وفق منهج Stallings) وارسم d صفوف أفقية.',
          'اكتب الحروف قطرياً للأسفل حتى الصف الأخير ثم اصعد للأعلى وهكذا على شكل Zig-Zag.',
          'اقرأ حروف الصف 1 أفقياً، ثم الصف 2، حتى آخر صف لتكوين النص المشفر.',
        ],
        decrypt: [
          'طريقة الامتحان المختصرة للعمق 2 (Depth = 2): احسب الطول L واقسم النص من المنتصف عند Mid = ⌈L / 2⌉.',
          'ضع النصف الأول في الصف العلوي والنصف الثاني تحته مباشرة، ثم اقرأ عمودياً (فوق ← تحت) لاستعادة النص الأصلي فوراً!',
          'للعمق > 2: ضع علامات (*) على مسار Zig-Zag أولاً، ثم عبّئ حروف المشفر صفاً بصف، وأخيراً اقرأ على طول المسار.',
        ],
        strength: 'تبديل مواقع سريع جداً بالورقة والقلم دون أي حسابات رياضية أو جداول.',
        weakness: 'لا تغير الحروف نفسها وتملك عدداً محدوداً جداً من الأعماق الممكنة، فتُكسر فوراً بالتجربة (Brute Force).',
      },
      en: {
        idea: 'Transposition cipher writing letters diagonally across d rails in a Zig-Zag wave, then reading row by row.',
        encrypt: [
          'Strip spaces (Stallings convention) and draw d horizontal rails.',
          'Write characters diagonally downward to rail d, then upward to rail 1 in a Zig-Zag.',
          'Read off rail 1 left-to-right, then rail 2, etc., to form the ciphertext.',
        ],
        decrypt: [
          'Exam Shortcut for Depth = 2: split length L at Mid = ⌈L / 2⌉ into two halves.',
          'Stack Top Half directly above Bottom Half, then read vertically column-by-column (Top → Bottom)!',
          'For Depth > 2: mark the Zig-Zag slots with *, fill them row-by-row from ciphertext, then read along the Zig-Zag.',
        ],
        strength: 'Ultra-fast hand transposition requiring zero arithmetic or lookup tables.',
        weakness: 'Leaves letter frequencies unchanged and has very few depths — broken in seconds by Brute Force.',
      },
      fr: {
        idea: 'Transposition écrivant les lettres en zig-zag sur d rails puis lisant ligne par ligne.',
        encrypt: [
          'Retirer les espaces (convention Stallings) et tracer d lignes.',
          'Écrire les lettres en diagonale montante/descendante (zig-zag).',
          'Lire horizontalement ligne 1 puis ligne 2, etc.',
        ],
        decrypt: [
          'Raccourci d’examen (Profondeur = 2) : couper à Mid = ⌈L / 2⌉ en deux moitiés.',
          'Superposer la 1re moitié sur la 2e puis lire verticalement colonne par colonne !',
          'Pour Profondeur > 2 : marquer le trajet par *, remplir ligne par ligne, puis lire en zig-zag.',
        ],
        strength: 'Très rapide à la main sans aucun calcul.',
        weakness: 'Fréquences intactes et très peu de clés possibles (force brute immédiate).',
      },
    },

    rowtransposition: {
      formula: 'Write Row-by-Row into Matrix (N cols) → Read Columns in Key Order (1 .. N)',
      refType: 'none',
      ar: {
        idea: 'كتابة حروف النص أفقياً داخل جدول من N أعمدة، ثم قراءة الأعمدة عمودياً بترتيب أرقام المفتاح تصاعدياً (1، 2، ...، N).',
        encrypt: [
          'اكتب أرقام المفتاح في الصف العلوي (مثل: 3 4 2 1 5 6 7) وحدد عدد الأعمدة N.',
          'اكتب النص أفقياً صفاً تلو الآخر تحت الأعمدة (أكمل الصف الأخير بـ X أو XYZ عند الحاجة).',
          'اقرأ العمود الذي يحمل الرقم 1 من الأعلى للأسفل، ثم العمود 2، وهكذا حتى N.',
        ],
        decrypt: [
          'احسب عدد الصفوف = الطول ÷ N واكتب أرقام المفتاح في الأعلى.',
          'قسّم النص المشفر إلى N مقاطع متساوية، وعبّئ المقطع الأول عمودياً تحت العمود رقم 1، والثاني تحت رقم 2، وهكذا.',
          'اقرأ الجدول أفقياً صفاً تلو الآخر من اليسار لليمين لاستعادة النص الأصلي.',
        ],
        strength: 'تبعثر بنية الرسالة بشكل أقوى من السياج المتعرج، وتزداد قوتها كثيراً عند تطبيقها مرتين متتاليتين.',
        weakness: 'تحافظ على تكرار الحروف دون تغيير ويمكن كسرها عبر إعادة ترتيب الأعمدة (Anagramming).',
      },
      en: {
        idea: 'Write plaintext row-by-row into an N-column matrix, then read columns vertically in ascending key order (1 .. N).',
        encrypt: [
          'Write the numeric key header (e.g., 3 4 2 1 5 6 7) defining N columns.',
          'Fill plaintext horizontally row by row (pad final row with X/XYZ if needed).',
          'Read column labeled 1 top-to-bottom, then column 2, up to column N.',
        ],
        decrypt: [
          'Compute rows = Length / N and write the key digits across the top.',
          'Slice ciphertext into N column chunks and fill vertically under column 1, then 2, ..., N.',
          'Read the completed matrix horizontally row-by-row to recover plaintext.',
        ],
        strength: 'Stronger diffusion than Rail Fence; applying multiple rounds makes it significantly tougher.',
        weakness: 'Single-letter frequencies remain untouched and fall to columnar anagramming.',
      },
      fr: {
        idea: 'Écrire le texte ligne par ligne dans une grille de N colonnes, puis lire les colonnes dans l’ordre numérique (1..N).',
        encrypt: [
          'Placer la clé numérique en en-tête (ex. 3 4 2 1 5 6 7).',
          'Remplir le texte clair ligne par ligne (compléter avec X si nécessaire).',
          'Lire verticalement la colonne 1, puis 2, jusqu’à N.',
        ],
        decrypt: [
          'Calculer le nombre de lignes = Longueur / N.',
          'Découper le chiffré et remplir verticalement la colonne 1, puis 2, ..., N.',
          'Lire horizontalement ligne par ligne.',
        ],
        strength: 'Meilleur brassage que Rail Fence, renforcé en plusieurs passages.',
        weakness: 'Conserve les fréquences exactes des lettres (anagrammes).',
      },
    },

    sdes: {
      formula: 'Encrypt: IP → fK(K1) → SW → fK(K2) → IP⁻¹  |  Decrypt: IP → fK(K2) → SW → fK(K1) → IP⁻¹',
      refType: 'sdes',
      ar: {
        idea: 'نموذج تعليمي لبنية Feistel يعالج كتلة من 8 بت بمفتاح 10 بت عبر جولتين ومفاتيح فرعية K1 و K2 وصناديق S0 و S1.',
        encrypt: [
          'توليد المفاتيح: طبّق P10 على المفتاح (10 بت) ← قسّمه لنصفين ← LS-1 ← P8 لاستخراج K1 ← LS-2 ← P8 لاستخراج K2.',
          'طبّق IP على الكتلة (8 بت) وقسّمها إلى L0 (4 بت) و R0 (4 بت).',
          'الجولة 1 (fK مع K1): طبّق E/P(R0) ← XOR مع K1 ← استخرج 2 بت من S0 و 2 بت من S1 ← طبّق P4 ← احسب L0 ⊕ P4.',
          'طبّق SW (تبديل النصفين)، ثم كرّر fK في الجولة 2 باستخدام K2، وأخيراً طبّق IP⁻¹ للحصول على الناتج.',
        ],
        decrypt: [
          'ولّد نفس المفتاحين K1 و K2 بنفس الخطوات تماماً دون أي تغيير.',
          'نفّذ نفس سلسلة التشفير بالكامل (IP → fK → SW → fK → IP⁻¹) لكن اعكس ترتيب المفتاحين: استخدم K2 في الجولة الأولى و K1 في الجولة الثانية!',
        ],
        strength: 'تُدرّب الطالب على كل مبادئ التشفير الكتلي الحديث (التشويش والانتشار، Feistel، و S-Boxes) بالورقة والقلم.',
        weakness: 'للتعليم فقط: تملك 2¹⁰ = 1024 مفتاحاً فقط وتُكسر في أقل من جزء من ألف من الثانية.',
      },
      en: {
        idea: 'Educational 2-round Feistel block cipher transforming 8-bit blocks with a 10-bit key via K1, K2, and S0/S1 boxes.',
        encrypt: [
          'Key Gen: Apply P10 → split 5+5 → LS-1 → P8 gives K1 → LS-2 → P8 gives K2.',
          'Apply IP to 8-bit plaintext and split into L0 (4 bits) and R0 (4 bits).',
          'Round 1 (fK with K1): E/P(R0) → XOR K1 → S0 & S1 lookups → P4 → L0 ⊕ P4.',
          'Apply SW (swap halves), run Round 2 with K2, then apply IP⁻¹ for final ciphertext.',
        ],
        decrypt: [
          'Generate the exact same K1 and K2 using the identical Key Schedule.',
          'Run the exact same pipeline (IP → fK → SW → fK → IP⁻¹) with reversed subkeys: K2 in Round 1 and K1 in Round 2!',
        ],
        strength: 'Teaches every core modern block-cipher concept (Feistel, Confusion, Diffusion, S-Boxes) by hand.',
        weakness: 'Strictly academic: 2¹⁰ = 1024 keys are cracked instantly by Brute Force.',
      },
      fr: {
        idea: 'Chiffrement par bloc éducatif de Feistel (8 bits, clé 10 bits) en 2 tours avec sous-clés K1, K2 et boîtes S0/S1.',
        encrypt: [
          'Clés : P10 → diviser 5+5 → LS-1 → P8 donne K1 → LS-2 → P8 donne K2.',
          'Appliquer IP au bloc 8 bits → L0 | R0.',
          'Tour 1 (K1) : E/P(R0) → XOR K1 → S0 & S1 → P4 → L0 ⊕ P4.',
          'Appliquer SW, répéter fK au Tour 2 avec K2, puis appliquer IP⁻¹.',
        ],
        decrypt: [
          'Générer exactement les mêmes K1 et K2.',
          'Appliquer exactement le même circuit en inversant les sous-clés : K2 au Tour 1 puis K1 au Tour 2 !',
        ],
        strength: 'Illustre parfaitement le réseau de Feistel et les S-Boxes sur papier.',
        weakness: 'Uniquement éducatif : 1024 clés cassées instantanément.',
      },
    },

    aes_edu: {
      formula: '10 Rounds on 4×4 Hex State: SubBytes → ShiftRows → MixColumns → AddRoundKey',
      refType: 'aes',
      ar: {
        idea: 'معيار التشفير العالمي (NIST FIPS-197) يعالج كتلة 128 بت كمصفوفة 4×4 بايت (تُعبّأ عموداً بعمود) عبر 10 جولات غير فايستلية (SPN).',
        encrypt: [
          'رتّب الـ 16 بايت داخل مصفوفة 4×4 عموداً بعمود، ثم طبّق الجولة الابتدائية: AddRoundKey (XOR مع K0).',
          'في الجولات 1 إلى 9 طبّق بالترتيب: SubBytes (تعويض S-Box) ← ShiftRows (إزاحة الصف r لليسار بمقدار r) ← MixColumns ← AddRoundKey.',
          'في الجولة 10 الأخيرة طبّق SubBytes ← ShiftRows ← AddRoundKey فقط (بدون MixColumns!).',
        ],
        decrypt: [
          'ابدأ بمفتاح الجولة الأخيرة K10 (AddRoundKey).',
          'في كل جولة عكسية (من 9 نزولاً إلى 1) طبّق العمليات العكسية: InvShiftRows (لليمين) ← InvSubBytes ← AddRoundKey ← InvMixColumns.',
          'في الخطوة الأخيرة طبّق InvShiftRows ← InvSubBytes ← AddRoundKey مع K0.',
        ],
        strength: 'آمن عالمياً ومقاوم للقوة الغاشمة (2¹²⁸ مفتاحاً) مع انتشار وتشويش فائقَين في كل جولة.',
        weakness: 'في التطبيق العملي يجب عدم استخدام وضع ECB وحده، بل الاعتماد على أوضاع مصادَقة مثل AES-GCM.',
      },
      en: {
        idea: 'Global NIST FIPS-197 SPN cipher processing a 128-bit block as a column-major 4×4 byte matrix over 10 rounds.',
        encrypt: [
          'Arrange 16 bytes column-by-column into the 4×4 State and XOR with K0 (Initial AddRoundKey).',
          'For Rounds 1–9 run: SubBytes → ShiftRows (left by row index) → MixColumns → AddRoundKey.',
          'For Final Round 10 run: SubBytes → ShiftRows → AddRoundKey only (NO MixColumns!).',
        ],
        decrypt: [
          'Start with AddRoundKey using the final Round Key K10.',
          'Reverse from Round 9 down to 1: InvShiftRows (right) → InvSubBytes → AddRoundKey → InvMixColumns.',
          'Finish with InvShiftRows → InvSubBytes → AddRoundKey using K0.',
        ],
        strength: 'Global security standard (2¹²⁸ keys) with rapid avalanche diffusion across all 16 bytes.',
        weakness: 'Never use raw ECB mode in production; always pair AES with authenticated modes like AES-GCM.',
      },
      fr: {
        idea: 'Standard mondial NIST FIPS-197 traitant un bloc de 128 bits en matrice 4×4 (par colonnes) sur 10 tours.',
        encrypt: [
          'Placer les 16 octets par colonne dans la matrice 4×4 puis appliquer AddRoundKey (K0).',
          'Tours 1 à 9 : SubBytes → ShiftRows → MixColumns → AddRoundKey.',
          'Tour 10 final : SubBytes → ShiftRows → AddRoundKey (SANS MixColumns !).',
        ],
        decrypt: [
          'Commencer par AddRoundKey avec K10.',
          'Inverser des tours 9 à 1 : InvShiftRows → InvSubBytes → AddRoundKey → InvMixColumns.',
          'Terminer par InvShiftRows → InvSubBytes → AddRoundKey (K0).',
        ],
        strength: 'Standard mondial hautement sécurisé (2¹²⁸ clés).',
        weakness: 'Ne jamais utiliser le mode ECB seul en production ; privilégier AES-GCM.',
      },
    },

    rsa: {
      formula: 'n = p·q  |  φ(n) = (p−1)(q−1)  |  C = Mᵉ mod n  |  M = Cᵈ mod n',
      refType: 'rsa',
      ar: {
        idea: 'تشفير غير متماثل يستخدم مفتاحاً عاماً (e, n) للتشفير للجميع ومفتاحاً خاصاً سرياً (d, n) لفك التشفير، اعتماداً على صعوبة تحليل n إلى p × q.',
        encrypt: [
          'توليد المفاتيح: اختر عددين أوليين p و q ← احسب n = p × q و φ(n) = (p−1)(q−1).',
          'اختر e بحيث gcd(e, φ(n)) = 1، ثم أوجد d المعكوس الضربي لـ e في mod φ(n).',
          'لتشفير رقم M < n احسب C = Mᵉ mod n (استخدم التربيع المتكرر في الامتحان لتبسيط الأسس الكبيرة).',
        ],
        decrypt: [
          'استخدم المفتاح الخاص السري (d, n) فقط.',
          'احسب M = Cᵈ mod n بطريقة التربيع المتكرر (Square-and-Multiply) لاستعادة الرقم الأصلي بدقة.',
        ],
        strength: 'يحل معضلة تبادل المفاتيح عبر الإنترنت المفتوح ويُستخدم في التوقيع الرقمي وشهادات HTTPS.',
        weakness: 'الأعداد الأولية الصغيرة في المختبر تُحلَّل فوراً؛ يتطلب واقعياً ≥ 2048 بت مع حشو OAEP وهو أبطأ من AES.',
      },
      en: {
        idea: 'Asymmetric public-key cipher locking messages with public (e, n) and unlocking only with secret private (d, n), backed by integer factorization hardness.',
        encrypt: [
          'Key Gen: Pick primes p ≠ q → compute n = p × q and φ(n) = (p−1)(q−1).',
          'Choose e with gcd(e, φ(n)) = 1, then find d where (e × d) mod φ(n) = 1.',
          'For message M < n, compute C = Mᵉ mod n (use Square-and-Multiply on paper).',
        ],
        decrypt: [
          'Use the secret private key (d, n).',
          'Compute M = Cᵈ mod n via Square-and-Multiply to recover M.',
        ],
        strength: 'Solves key exchange over untrusted networks and enables digital signatures.',
        weakness: 'Small classroom primes factor trivially; production RSA needs ≥ 2048 bits + OAEP and is slower than AES.',
      },
      fr: {
        idea: 'Chiffrement asymétrique utilisant une clé publique (e, n) pour chiffrer et une clé privée (d, n) pour déchiffrer.',
        encrypt: [
          'Clés : choisir p ≠ q premiers → n = p × q et φ(n) = (p−1)(q−1).',
          'Choisir e premier avec φ(n), puis calculer d tel que (e × d) mod φ(n) = 1.',
          'Calculer C = Mᵉ mod n (exponentiation rapide sur papier).',
        ],
        decrypt: [
          'Utiliser la clé privée (d, n).',
          'Calculer M = Cᵈ mod n pour retrouver le message M.',
        ],
        strength: 'Résout l’échange de clés sur Internet et permet les signatures numériques.',
        weakness: 'Les petits nombres premiers se factorisent vite ; en réel ≥ 2048 bits + OAEP requis.',
      },
    },

    sha256: {
      formula: 'H = SHA-256(Message) → Fixed 256-bit (64 Hex) • One-Way (Irreversible)',
      refType: 'none',
      ar: {
        idea: 'دالة تجزئة تشفيرية أحادية الاتجاه تحوّل أي نص مهما كان طوله إلى بصمة رقمية ثابتة من 256 بت (64 خانة Hex) لا يمكن عكسها.',
        encrypt: [
          'تُحوَّل الرسالة إلى بتات (UTF-8) وتُحشى (Padding) لتصبح مضاعفاً لـ 512 بت مع إضافة طول الرسالة في آخر 64 بت.',
          'تُقسّم الرسالة إلى كتل 512 بت وتمر كل كتلة عبر 64 جولة ضغط (Bitwise Rotations, XOR, Ch, Maj) لتحديث 8 مسجلات (a..h).',
          'عند حفظ كلمات المرور: نضيف Salt عشوائياً فريداً قبل التجزئة: SHA-256(Salt + Password).',
        ],
        decrypt: [
          'تنبيه امتحاني مهم: SHA-256 ليست تشفيراً ولا يوجد لها «فك تشفير» (One-Way Function)!',
          'للتحقق من كلمة مرور أو ملف: نُعيد حساب SHA-256 للمدخل الجديد (مع نفس الـ Salt) ونقارن البصمتين؛ أي تطابق يثبت السلامة.',
        ],
        strength: 'تأثير انهيار فائق (تغيير بت واحد يقلب ~50% من البتات) ومقاومة عالية للتصادم (Collision Resistance).',
        weakness: 'تخزين بصمات كلمات المرور بدون Salt يعرّضها لهجمات جداول قوس قزح (Rainbow Tables).',
      },
      en: {
        idea: 'Cryptographic one-way hash compressing any input into a fixed 256-bit (64 hex char) digest that cannot be reversed.',
        encrypt: [
          'Convert message to UTF-8 bits and pad to a multiple of 512 bits (appending 64-bit length).',
          'Process each 512-bit block through 64 compression rounds updating eight 32-bit state words (a..h).',
          'For passwords, always prepend a unique random Salt: SHA-256(Salt + Password).',
        ],
        decrypt: [
          'Critical Exam Rule: SHA-256 is strictly ONE-WAY — there is NO decryption function!',
          'To verify a password or file, recompute SHA-256 on the new input (with the same Salt) and compare digests.',
        ],
        strength: 'Strong Avalanche Effect (1-bit change flips ~50% of output bits) and collision resistance.',
        weakness: 'Unsalted password hashes remain vulnerable to precomputed Rainbow Table attacks.',
      },
      fr: {
        idea: 'Fonction de hachage à sens unique transformant tout message en empreinte fixe de 256 bits (64 hex).',
        encrypt: [
          'Convertir en bits UTF-8 et compléter (padding) en blocs de 512 bits.',
          'Exécuter 64 tours de compression sur chaque bloc pour mettre à jour les 8 registres.',
          'Pour les mots de passe, toujours ajouter un sel aléatoire : SHA-256(Salt + MotDePasse).',
        ],
        decrypt: [
          'Règle clé d’examen : SHA-256 est IRRÉVERSIBLE (sens unique), il n’existe pas de déchiffrement !',
          'Pour vérifier, on recalcule le hash avec le même sel et on compare les empreintes.',
        ],
        strength: 'Effet avalanche (~50% des bits changent pour 1 bit modifié) et résistance aux collisions.',
        weakness: 'Sans sel aléatoire, les mots de passe hachés restent vulnérables aux Rainbow Tables.',
      },
    },
  };

  /* =========================================================================
   * 3. Renderers (Manual Guide 4-Card Tab + Print/PDF Summary Sheet)
   * ========================================================================= */

  function buildRefBlock(refType, l) {
    switch (refType) {
      case 'az':
        return buildA0Z25StripHtml();
      case 'hill':
        return buildA0Z25StripHtml() + buildMod26InverseTableHtml();
      case 'playfair':
        return buildPlayfairRulesHtml(l);
      case 'sdes':
        return buildSdesTablesHtml();
      case 'aes':
        return buildAesSummaryTableHtml(l);
      case 'rsa':
        return buildRsaSummaryTableHtml();
      default:
        return '';
    }
  }

  function getHeadings(l) {
    if (l === 'en') {
      return {
        c1: '1. Core Idea & Formula',
        c2: '2. Manual Encryption Steps (Paper & Pencil)',
        c3: '3. Manual Decryption Steps',
        c4: '4. Exam Cheat Sheet & Tips',
        strength: 'Key Strength:',
        weakness: 'Main Weakness:',
        pdfTitle: 'Manual Formula & Exam Quick Reference',
      };
    }
    if (l === 'fr') {
      return {
        c1: '1. Idée & Formule Mathématique',
        c2: '2. Chiffrement Manuel (Papier & Crayon)',
        c3: '3. Déchiffrement Manuel',
        c4: '4. Fiche Mémo & Astuces d’Examen',
        strength: 'Point fort :',
        weakness: 'Point faible :',
        pdfTitle: 'Résumé de la Méthode Manuelle & Formule',
      };
    }
    return {
      c1: '1. الفكرة والقانون الأساسي',
      c2: '2. خطوات التشفير اليدوي (بالورقة والقلم)',
      c3: '3. خطوات فك التشفير اليدوي',
      c4: '4. مرجع الامتحان (Cheat Sheet & Tips)',
      strength: 'أهم ميزة:',
      weakness: 'أهم نقطة ضعف:',
      pdfTitle: 'ملخص القانون وطريقة الحل اليدوي للمراجعة',
    };
  }

  function renderManualGuideHtml(algoId) {
    const entry = GUIDES[algoId];
    if (!entry) return '';
    const l = getLang();
    const copy = entry[l] || entry.ar;
    const h = getHeadings(l);

    return `
      <div class="mg-cards-grid">
        <!-- Card 1: Idea & Formula -->
        <article class="card mg-card mg-card-formula">
          <div class="mg-card-head">
            <span class="mg-card-icon" aria-hidden="true">📐</span>
            <h3>${escapeHtml(h.c1)}</h3>
          </div>
          <p class="mg-idea-text">${escapeHtml(copy.idea)}</p>
          <div class="mg-formula-box" dir="ltr">${escapeHtml(entry.formula)}</div>
        </article>

        <!-- Card 2: Manual Encryption -->
        <article class="card mg-card">
          <div class="mg-card-head">
            <span class="mg-card-icon" aria-hidden="true">🔒</span>
            <h3>${escapeHtml(h.c2)}</h3>
          </div>
          <ol class="mg-step-list">
            ${copy.encrypt.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ol>
        </article>

        <!-- Card 3: Manual Decryption -->
        <article class="card mg-card">
          <div class="mg-card-head">
            <span class="mg-card-icon" aria-hidden="true">🔓</span>
            <h3>${escapeHtml(h.c3)}</h3>
          </div>
          <ol class="mg-step-list">
            ${copy.decrypt.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ol>
        </article>

        <!-- Card 4: Exam Cheat Sheet & Tips -->
        <article class="card mg-card mg-card-cheat">
          <div class="mg-card-head">
            <span class="mg-card-icon" aria-hidden="true">📋</span>
            <h3>${escapeHtml(h.c4)}</h3>
          </div>
          ${buildRefBlock(entry.refType, l)}
          <div class="mg-tips-strip">
            <div class="mg-tip is-pro"><strong>✓ ${escapeHtml(h.strength)}</strong> ${escapeHtml(copy.strength)}</div>
            <div class="mg-tip is-con"><strong>⚠ ${escapeHtml(h.weakness)}</strong> ${escapeHtml(copy.weakness)}</div>
          </div>
        </article>
      </div>
    `;
  }

  function renderPrintSummaryHtml(algoId) {
    const entry = GUIDES[algoId];
    if (!entry) return '';
    const l = getLang();
    const copy = entry[l] || entry.ar;
    const h = getHeadings(l);

    return `
      <div class="pdf-manual-summary">
        <div class="pdf-manual-head">
          <h3>📐 ${escapeHtml(h.pdfTitle)}</h3>
          <code dir="ltr">${escapeHtml(entry.formula)}</code>
        </div>
        <p class="pdf-manual-idea">${escapeHtml(copy.idea)}</p>
        <div class="pdf-manual-cols">
          <div>
            <strong>${escapeHtml(h.c2)}</strong>
            <ol>${copy.encrypt.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
          </div>
          <div>
            <strong>${escapeHtml(h.c3)}</strong>
            <ol>${copy.decrypt.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
          </div>
        </div>
        ${buildRefBlock(entry.refType, l)}
      </div>
    `;
  }

  CryptoLab.ManualGuide = {
    GUIDES,
    render(algoId, containerEl) {
      if (containerEl) {
        containerEl.innerHTML = renderManualGuideHtml(algoId);
      }
    },
    renderPrintSummary(algoId, containerEl) {
      if (containerEl) {
        containerEl.innerHTML = renderPrintSummaryHtml(algoId);
      }
    },
    getGuide(algoId) {
      return GUIDES[algoId] || null;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
