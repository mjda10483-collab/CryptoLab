/**
 * CryptoLab — Trilingual Internationalization Engine (AR / EN / FR)
 * -----------------------------------------------------------------
 * Manages Arabic (RTL), English (LTR), and French (LTR) translations across
 * the entire interface, sidebar, algorithms, Message Vault, Codebreaker, and Footer.
 * Persists user language choice in localStorage.
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});

  const STORAGE_KEY = 'cryptolab-lang';
  const SUPPORTED_LANGS = ['ar', 'en', 'fr'];

  const TRANSLATIONS = {
    ar: {
      dir: 'rtl',
      pageTitle: 'CryptoLab — مختبر التشفير التعليمي والعملي',
      brandTagline: 'مختبر التشفير التعليمي التفاعلي',
      brandHomeTitle: 'العودة إلى الصفحة الرئيسية',
      navAcademic: 'المختبر التعليمي',
      navVault: 'تشفير الرسائل',
      navGame: 'تحدي فك الشيفرة',
      presenterOn: 'إنهاء العرض',
      presenterOff: 'وضع المحاضرة',
      soundOn: 'الصوت',
      soundOff: 'صامت',
      themeLight: 'نهاري',
      themeDark: 'ليلي',
      installApp: 'تثبيت التطبيق',
      homeTagline: 'عالم التشفير الحي',
      sidebarTitle: 'خوارزميات المختبر',
      activeCount: '{n} نشطة',
      sidebarTipTitle: 'وضع عرض المحاضرة',
      sidebarTipBody: 'اضغط «وضع المحاضرة» بالأعلى لإخفاء القائمة وتكبير المسرح التفاعلي للطلاب.',
      mobileAlgoPicker: 'تبديل الخوارزمية (11 خوارزمية)',
      loadExample: 'جرّب مثالاً جاهزاً',
      showDetails: 'التفاصيل الأكاديمية والأمان',
      hideDetails: 'إخفاء التفاصيل الأكاديمية',
      infoHowItWorks: 'فكرة وطريقة العمل',
      infoInputReq: 'نوع الإدخال المطلوب',
      infoSecurity: 'مستوى الأمان ونقطة الضعف',
      labControlsTitle: 'الإدخال والتحكم',
      caesarSliderTitle: 'تحريك عجلة قيصر تفاعلياً',
      btnEncrypt: 'تشفير (Encrypt)',
      btnDecrypt: 'فك التشفير',
      btnHash: 'حساب بصمة SHA-256',
      btnUseOutput: 'عكس الإدخال',
      btnClear: 'مسح',
      btnCopy: 'نسخ',
      btnCopied: 'تم النسخ ✓',
      resultEncryptBadge: 'نتيجة التشفير (Ciphertext)',
      resultDecryptBadge: 'نتيجة فك التشفير (Plaintext)',
      resultHashBadge: 'بصمة SHA-256 (256-bit Hex)',
      resultHashSaltBadge: 'بصمة SHA-256 (مع Salt)',
      stageTabVisual: 'المسرح البصري الحي',
      stageTabSteps: 'خطوات الحل والجداول',
      btnPrintPdf: 'طباعة / PDF',
      btnPlay: 'تشغيل',
      btnPause: 'إيقاف',
      speedLabel: 'السرعة:',
      stageReady: 'جاهز',
      stageLive256: 'مباشر 256-bit',
      visualizerEmpty: 'نفّذ عملية التشفير أو اضغط «جرّب مثالاً جاهزاً» لاستعراض جميع الخطوات الحسابية والجداول بالتفصيل.',
      stageIdleTitle: 'المسرح البصري التفاعلي جاهز',
      stageIdleDesc: 'أدخل القيم واضغط تشفير أو فك التشفير، أو اضغط «جرّب مثالاً جاهزاً» لتشغيل الحركة التفاعلية خطوة بخطوة.',
      stageShaIdleTitle: 'بصمة SHA-256 ومقياس تأثير الانهيار الحي',
      stageShaIdleDesc: 'ابدأ بكتابة أي نص عربي أو إنجليزي في خانة الإدخال، أو اضغط «جرّب مثالاً جاهزاً» لمشاهدة شبكة الـ 256 بت.',
      stageCaesarPreviewBadge: 'معاينة حية للعجلة',
      stageCaesarPreviewDesc: 'حرّك شريط الإزاحة أو اكتب نصاً واضغط تشفير لمشاهدة الشعاع الضوئي يربط كل حرف بنظيره المشفر.',
      modeEncryptPill: 'وضع التشفير',
      modeDecryptPill: 'وضع فك التشفير',
      modeHashPill: 'تجزئة أحادية الاتجاه',
      vaultTitle: 'خزنة تشفير الرسائل',
      vaultSubtitle: 'تشفير عملي حقيقي للرسائل العربية والإنجليزية والإيموجي باستخدام معيار AES-256-GCM واشتقاق المفاتيح PBKDF2-SHA256 عبر Web Crypto API.',
      vaultTabEncrypt: 'تشفير رسالة',
      vaultTabDecrypt: 'فك تشفير رسالة',
      vaultPlainLabel: 'الرسالة الأصلية',
      vaultPlainPlaceholder: 'اكتب رسالتك هنا باللغة العربية أو الإنجليزية مع الإيموجي 🔐✨...',
      vaultPassLabel: 'كلمة السر السرية',
      vaultPassHint: 'تُستخدم لاشتقاق مفتاح AES-256 عشوائياً عبر Salt فريد',
      vaultPassPlaceholder: 'أدخل كلمة سر قوية...',
      vaultShow: 'إظهار',
      vaultHide: 'إخفاء',
      vaultEncryptBtn: 'تشفير الرسالة الآن',
      vaultEncrypting: 'جارٍ التشفير...',
      vaultClearFields: 'مسح الحقول',
      vaultEncSuccess: 'تم التشفير بنجاح',
      vaultCopySecretLink: 'نسخ رابط سري 🔗',
      vaultTestDecrypt: 'تجربة فك التشفير ↗',
      vaultCopyBase64: 'نسخ Base64',
      vaultCipherLabel: 'النص المشفر (بصيغة Base64)',
      vaultCipherHint: 'الصق النص المشفر الناتج من CryptoLab',
      vaultDecPassLabel: 'كلمة السر',
      vaultDecPassHint: 'يجب أن تطابق كلمة السر المستخدمة أثناء التشفير',
      vaultDecPassPlaceholder: 'أدخل كلمة السر لفك التشفير...',
      vaultDecryptBtn: 'فك تشفير الرسالة',
      vaultDecrypting: 'جارٍ التحقق وفك التشفير...',
      vaultDecSuccess: 'تم التحقق وفك التشفير',
      vaultOriginalMsg: 'الرسالة الأصلية',
      vaultCopyPlain: 'نسخ الرسالة',
      vaultPrivacyText: 'تشفير محلي 100% داخل المتصفح — لا تُرسل رسائلك أو كلمات السر إلى أي خادم.',
      vaultStatsUnit: '{c} حرف • {b} بايت',
      gameTitle: 'تحدي فك الشيفرة',
      gameSubtitle: 'اختبر ذكاءك التشفيري عبر تحديات عملية متجددة في 3 مستويات: مبتدئ، متوسط، ومحترف. اكسر الشيفرات، احصد النقاط، واستعن بالتلميحات!',
      gameLevelBeginner: 'مبتدئ',
      gameLevelIntermediate: 'متوسط',
      gameLevelPro: 'محترف',
      gameScore: 'النقاط:',
      gameStreak: 'السلسلة 🔥:',
      gameBest: 'الأعلى 🏆:',
      gameChallengeOf: 'التحدي {i} من {t}',
      gameCheckAnswer: 'تحقق من الإجابة ✓',
      gameHintBtn: '💡 تلميح (-25 نقطة)',
      gameSkipBtn: 'إظهار الحل وتخطي',
      gameHintPrefix: '💡 تلميح:',
      gameCorrectMsg: 'إجابة صحيحة! +{p} نقطة 🎉',
      gameSkippedMsg: 'تم إظهار الحل: {a}',
      gameWrongMsg: 'إجابة غير صحيحة — الحل الصحيح هو: {a}',
      gameNextBtn: 'التحدي التالي ←',
      gameFinishBtn: 'عرض النتيجة النهائية 🏆',
      gameRoundEnded: 'انتهت الجولة — {r}',
      gameRoundSummaryDesc: 'أكملت جميع تحديات مستوى {l} بنجاح!',
      gameRoundScore: 'نقاط الجولة',
      gameCorrectAnswers: 'الإجابات الصحيحة ({p}%)',
      gameBestScoreLabel: 'أعلى رصيد مسجل',
      gameReplayBtn: 'جولة جديدة بتحديات متجددة ↻',
      rankExpert: 'خبير أمن سيبراني 🏆',
      rankAnalyst: 'محلل شيفرات بارع 🛡️',
      rankExplorer: 'مغامر تشفير واعد 🔐',
      footerCreditPrefix: 'صُمم وطُوّر بواسطة',
      footerDevName: 'مجد العمري',
      footerAboutBtn: 'عن المطوّر',
      devBio: 'طالبة أمن سيبراني وشغوفة بالتشفير وتطوير الويب؛ طوّرت منصة CryptoLab لتكون مختبراً تعليمياً وعملياً يقرّب مفاهيم التشفير الحديثة والكلاسيكية بطريقة بصرية ممتعة.',
      toastCopied: 'تم النسخ إلى الحافظة بنجاح ✓',
      toastCopyFail: 'تعذر النسخ التلقائي — يمكنك تحديد النص ونسخه يدوياً.',
      toastSecretLinkCopied: 'تم نسخ الرابط السري 🔗 — أرسله للمستلم وأخبره بكلمة السر بشكل منفصل!',
      toastSecretLinkLoaded: 'تم فتح رسالة مشفرة من الرابط السري — أدخل كلمة السر لفك التشفير 🔐',
      toastPrintEmpty: 'نفّذ عملية التشفير أو اضغط «جرّب مثالاً جاهزاً» أولاً لطباعة خطوات الحل.',
      toastExampleLoaded: 'تم تحميل المثال الموثق وتشغيل المسرح البصري ✓',
      toastExampleHashLoaded: 'تم تحميل المثال وحساب بصمة SHA-256 وتأثير الانهيار ✓',
      toastFixErrors: 'يرجى تصحيح الأخطاء في الحقول قبل المتابعة.',
      toastGenerated: 'تم التوليد العشوائي بنجاح ✓',
      toastOutputMoved: 'تم نقل النتيجة إلى خانة النص — اضغط فك التشفير للتحقق!',
      toastInstalled: 'تم تثبيت تطبيق CryptoLab بنجاح 🎉',
      toastVaultEncOk: 'تم تشفير الرسالة بنجاح عبر AES-256-GCM ✓',
      toastVaultDecOk: 'تم فك التشفير والتحقق من سلامة الرسالة ✓',
      toastVaultSent: 'تم نقل النص المشفر — أدخل كلمة السر لتجربة فك التشفير.',
      catTitles: {
        classical: 'التشفير الكلاسيكي',
        modern: 'التشفير الحديث',
        asymmetric: 'التشفير غير المتماثل والتجزئة',
      },
    },

    en: {
      dir: 'ltr',
      pageTitle: 'CryptoLab — Interactive Cryptography Lab & Message Vault',
      brandTagline: 'Interactive Cryptography Lab',
      brandHomeTitle: 'Return to Home Page',
      navAcademic: 'Academic Lab',
      navVault: 'Message Vault',
      navGame: 'Codebreaker',
      presenterOn: 'Exit Presenter',
      presenterOff: 'Presenter Mode',
      soundOn: 'Sound',
      soundOff: 'Muted',
      themeLight: 'Light',
      themeDark: 'Dark',
      installApp: 'Install App',
      homeTagline: 'The Living World of Cryptography',
      sidebarTitle: 'Lab Algorithms',
      activeCount: '{n} Active',
      sidebarTipTitle: 'Presenter Mode',
      sidebarTipBody: 'Click Presenter Mode in the top bar to hide the sidebar and expand the live stage for lectures.',
      mobileAlgoPicker: 'Switch Algorithm (11 Active)',
      loadExample: 'Try Verified Example',
      showDetails: 'Academic Details & Security',
      hideDetails: 'Hide Academic Details',
      infoHowItWorks: 'How It Works',
      infoInputReq: 'Required Input Format',
      infoSecurity: 'Security Level & Vulnerabilities',
      labControlsTitle: 'Input & Controls',
      caesarSliderTitle: 'Rotate Caesar Wheel Live',
      btnEncrypt: 'Encrypt',
      btnDecrypt: 'Decrypt',
      btnHash: 'Compute SHA-256 Hash',
      btnUseOutput: 'Use Output as Input',
      btnClear: 'Clear',
      btnCopy: 'Copy',
      btnCopied: 'Copied ✓',
      resultEncryptBadge: 'Encryption Result (Ciphertext)',
      resultDecryptBadge: 'Decryption Result (Plaintext)',
      resultHashBadge: 'SHA-256 Digest (256-bit Hex)',
      resultHashSaltBadge: 'Salted SHA-256 Digest',
      stageTabVisual: 'Live Visual Stage',
      stageTabSteps: 'Step-by-Step Tables',
      btnPrintPdf: 'Print / PDF',
      btnPlay: 'Play',
      btnPause: 'Pause',
      speedLabel: 'Speed:',
      stageReady: 'Ready',
      stageLive256: 'Live 256-bit',
      visualizerEmpty: 'Run an encryption or click "Try Verified Example" to inspect every mathematical step and table.',
      stageIdleTitle: 'Interactive Visual Stage Ready',
      stageIdleDesc: 'Enter values and click Encrypt/Decrypt, or press "Try Verified Example" to launch the step-by-step animation.',
      stageShaIdleTitle: 'Live SHA-256 & 256-Bit Avalanche Heatmap',
      stageShaIdleDesc: 'Start typing any text or click "Try Verified Example" to watch all 256 bits flip in real time.',
      stageCaesarPreviewBadge: 'Live Cipher Wheel Preview',
      stageCaesarPreviewDesc: 'Drag the Shift Slider or enter text and click Encrypt to watch the glowing beam map each letter.',
      modeEncryptPill: 'Encrypt Mode',
      modeDecryptPill: 'Decrypt Mode',
      modeHashPill: 'One-Way Hash',
      vaultTitle: 'Message Vault',
      vaultSubtitle: 'Real-world local encryption for Arabic, English & Emoji messages using AES-256-GCM and PBKDF2-SHA256 via the native Web Crypto API.',
      vaultTabEncrypt: 'Encrypt Message',
      vaultTabDecrypt: 'Decrypt Message',
      vaultPlainLabel: 'Original Message',
      vaultPlainPlaceholder: 'Type your message in English, Arabic, or Emoji 🔐✨...',
      vaultPassLabel: 'Secret Passphrase',
      vaultPassHint: 'Derives a unique AES-256 key using a random 16-byte Salt',
      vaultPassPlaceholder: 'Enter a strong password...',
      vaultShow: 'Show',
      vaultHide: 'Hide',
      vaultEncryptBtn: 'Encrypt Message Now',
      vaultEncrypting: 'Encrypting...',
      vaultClearFields: 'Clear Fields',
      vaultEncSuccess: 'Encrypted Successfully',
      vaultCopySecretLink: 'Copy Secret Link 🔗',
      vaultTestDecrypt: 'Test Decryption ↗',
      vaultCopyBase64: 'Copy Base64',
      vaultCipherLabel: 'Encrypted Ciphertext (Base64)',
      vaultCipherHint: 'Paste the Base64 ciphertext generated by CryptoLab',
      vaultDecPassLabel: 'Passphrase',
      vaultDecPassHint: 'Must match the exact password used during encryption',
      vaultDecPassPlaceholder: 'Enter password to decrypt...',
      vaultDecryptBtn: 'Decrypt Message',
      vaultDecrypting: 'Verifying & Decrypting...',
      vaultDecSuccess: 'Verified & Decrypted',
      vaultOriginalMsg: 'Original Message',
      vaultCopyPlain: 'Copy Message',
      vaultPrivacyText: '100% local in-browser encryption — neither your messages nor passwords ever leave your device.',
      vaultStatsUnit: '{c} chars • {b} bytes',
      gameTitle: 'Codebreaker Challenge',
      gameSubtitle: 'Test your cryptanalysis skills across 3 dynamic levels: Beginner, Intermediate, and Pro. Crack ciphers, earn points, and use hints!',
      gameLevelBeginner: 'Beginner',
      gameLevelIntermediate: 'Intermediate',
      gameLevelPro: 'Pro',
      gameScore: 'Score:',
      gameStreak: 'Streak 🔥:',
      gameBest: 'Best 🏆:',
      gameChallengeOf: 'Challenge {i} of {t}',
      gameCheckAnswer: 'Check Answer ✓',
      gameHintBtn: '💡 Hint (-25 pts)',
      gameSkipBtn: 'Reveal & Skip',
      gameHintPrefix: '💡 Hint:',
      gameCorrectMsg: 'Correct Answer! +{p} pts 🎉',
      gameSkippedMsg: 'Solution Revealed: {a}',
      gameWrongMsg: 'Incorrect — Correct solution: {a}',
      gameNextBtn: 'Next Challenge →',
      gameFinishBtn: 'View Final Score 🏆',
      gameRoundEnded: 'Round Complete — {r}',
      gameRoundSummaryDesc: 'You finished all challenges in {l} mode!',
      gameRoundScore: 'Round Score',
      gameCorrectAnswers: 'Correct Answers ({p}%)',
      gameBestScoreLabel: 'All-Time High Score',
      gameReplayBtn: 'Play Fresh Round ↻',
      rankExpert: 'Cybersecurity Master 🏆',
      rankAnalyst: 'Skilled Cryptanalyst 🛡️',
      rankExplorer: 'Rising Codebreaker 🔐',
      footerCreditPrefix: 'Designed & Developed by',
      footerDevName: 'Majd Al-Omari',
      footerAboutBtn: 'About Developer',
      devBio: 'Cybersecurity student passionate about cryptography and web development. Created CryptoLab as an interactive academic and practical platform to bring classical and modern encryption to life.',
      toastCopied: 'Copied to clipboard ✓',
      toastCopyFail: 'Auto-copy unavailable — please select and copy manually.',
      toastSecretLinkCopied: 'Secret link copied 🔗 — send the link and share the password separately!',
      toastSecretLinkLoaded: 'Encrypted message loaded from secret link — enter the password to unlock 🔐',
      toastPrintEmpty: 'Run an encryption or load a verified example first to print steps.',
      toastExampleLoaded: 'Verified example loaded & live stage started ✓',
      toastExampleHashLoaded: 'Example hashed with SHA-256 & Avalanche comparison ✓',
      toastFixErrors: 'Please fix the highlighted input errors before continuing.',
      toastGenerated: 'Random value generated ✓',
      toastOutputMoved: 'Output moved to input — click Decrypt to verify!',
      toastInstalled: 'CryptoLab installed as an app 🎉',
      toastVaultEncOk: 'Message encrypted with AES-256-GCM ✓',
      toastVaultDecOk: 'Message authenticated & decrypted ✓',
      toastVaultSent: 'Ciphertext moved — enter the password to test decryption.',
      catTitles: {
        classical: 'Classical Ciphers',
        modern: 'Modern Symmetric',
        asymmetric: 'Asymmetric & Hashing',
      },
      algoNames: {
        caesar: 'Caesar Cipher',
        monoalphabetic: 'Monoalphabetic Cipher',
        playfair: 'Playfair Cipher',
        vigenere: 'Vigenère Cipher',
        hill: 'Hill Cipher (2×2)',
        otp: 'One-Time Pad (OTP)',
        railfence: 'Rail Fence Cipher',
        sdes: 'Simplified DES (S-DES)',
        aes_edu: 'AES-128 (Educational)',
        rsa: 'RSA Asymmetric',
        sha256: 'SHA-256 Hash & Salt',
      },
      algoMeta: {
        caesar: {
          summary: 'One of the oldest substitution ciphers, shifting every English letter forward by a fixed key K (0–25) modulo 26.',
          inputRequirements: 'Text: English letters A–Z and spaces. Key: integer shift from 0 to 25.',
          securityLevel: 'Very Weak (Educational Only)',
          vulnerability: 'Tiny keyspace of only 25 shifts allows instant Brute Force attacks and trivial Frequency Analysis.',
          storyEra: 'Ancient Rome • 58 BC',
          story: 'Julius Caesar used a shift of 3 to protect military orders sent to his generals — sparking the birth of organized military cryptography.',
        },
        monoalphabetic: {
          summary: 'Generalizes Caesar by mapping each of the 26 letters to a unique random substitution alphabet.',
          inputRequirements: 'Text: English letters A–Z and spaces. Key: 26 unique English letters (or click Generate).',
          securityLevel: 'Weak (Frequency Analysis)',
          vulnerability: 'Despite 26! ≈ 4×10²⁶ keys defeating Brute Force, single-letter frequencies remain untouched and fall quickly to Frequency Analysis.',
          storyEra: 'Golden Age • 9th–15th Century',
          story: 'With 26! possible keys it seemed unbreakable until Arab polymath Al-Kindi invented frequency analysis in the 9th century to crack it.',
        },
        playfair: {
          summary: 'Encrypts digraph letter pairs using a 5×5 keyword matrix (merging I/J) with Row, Column, and Rectangle rules.',
          inputRequirements: 'Text: English letters A–Z (spaces ignored, repeated pair letters separated with X). Key: English keyword.',
          securityLevel: 'Weak (Digraph Analysis)',
          vulnerability: 'Masks single-letter frequencies via 625 digraphs, yet still leaks digraph frequencies and structural symmetry.',
          storyEra: 'Telegraph & WWI • 1854',
          story: 'Invented by Charles Wheatstone and championed by Lord Playfair, British forces used it to encrypt field telegrams without machines.',
        },
        vigenere: {
          summary: 'Polyalphabetic cipher repeating a keyword across the message to apply a different Caesar shift to each character.',
          inputRequirements: 'Text: English letters A–Z and spaces. Key: English letters only (A–Z).',
          securityLevel: 'Weak (Kasiski Attack)',
          vulnerability: 'Periodic key repetition allows attackers to find key length via Kasiski Examination or Index of Coincidence, then break each column.',
          storyEra: 'Renaissance Europe • 1553',
          story: 'Known for three centuries as "le chiffre indéchiffrable" until Friedrich Kasiski published a mathematical method to deduce its key length in 1863.',
        },
        hill: {
          summary: 'Polygraphic linear-algebra cipher multiplying 2-letter vectors by an invertible 2×2 key matrix modulo 26.',
          inputRequirements: 'Text: English letters A–Z (padded with X if odd). Key: 2×2 integer matrix with gcd(det(K), 26) = 1.',
          securityLevel: 'Moderate Classical (Weak vs Known-Plaintext)',
          vulnerability: 'Strong against Ciphertext-Only attacks by hiding letter frequencies, but completely broken by Known-Plaintext attacks using just 2 pairs to solve K = C·P⁻¹ mod 26.',
          storyEra: 'Linear Algebra Era • 1929',
          story: 'Mathematician Lester Hill introduced matrix multiplication to cryptography, mixing multiple letters in a single linear transformation.',
        },
        otp: {
          summary: 'Combines each letter with a truly random, single-use key of equal length modulo 26 — achieving Shannon Perfect Secrecy.',
          inputRequirements: 'Text: English letters A–Z and spaces. Key: English letters matching the exact letter count of the text.',
          securityLevel: 'Mathematically Unbreakable (Perfect Secrecy)',
          vulnerability: 'Theoretically unbreakable only if the key is truly random, full-length, and never reused. Key reuse (Two-Time Pad) leaks plaintext differences instantly.',
          storyEra: 'Cold War Hotline • 1917–1963',
          story: 'Used on the Washington–Moscow hotline and proven by Claude Shannon in 1949 to offer perfect secrecy when keys are never reused.',
        },
        railfence: {
          summary: 'Pure transposition cipher writing characters diagonally along a Zig-Zag rail grid and reading row-by-row.',
          inputRequirements: 'Text: At least 2 English letters. Key: Number of rails between 2 and 10 (less than text length).',
          securityLevel: 'Very Weak (Transposition Only)',
          vulnerability: 'Preserves exact letter frequencies and has very few rail counts, making it instantly broken by Brute Force.',
          storyEra: 'Field Signals • 19th Century',
          story: 'Named after zig-zag wooden fences, soldiers loved it for fast hand encryption in the field with zero codebooks required.',
        },
        sdes: {
          summary: 'Educational 2-round Feistel cipher operating on 8-bit blocks with a 10-bit key via P10, P8, IP, E/P, S-Boxes, and P4.',
          inputRequirements: 'Block: Exact 8 binary bits (0/1). Key: Exact 10 binary bits (0/1).',
          securityLevel: 'Educational Only (Not Secure)',
          vulnerability: 'Only 2¹⁰ = 1024 possible keys allow Brute Force cracking in under a millisecond; designed strictly to teach DES mechanics.',
          storyEra: '1970s Mainframes • 1977 (DES)',
          story: 'Mirrors IBM’s historic 1977 DES standard — introducing Feistel rounds and non-linear S-Boxes that secured global banking networks.',
        },
        aes_edu: {
          summary: 'Global NIST FIPS-197 standard encrypting 128-bit blocks (4×4 byte state) across 10 rounds of SubBytes, ShiftRows, MixColumns, and AddRoundKey.',
          inputRequirements: 'Block: 32 Hex characters (16 bytes). Key: 32 Hex characters (128-bit key).',
          securityLevel: 'Highly Secure — Global Standard (NIST FIPS-197)',
          vulnerability: 'Practically unbreakable by Brute Force (2¹²⁸ keys). In production, always pair with authenticated modes like AES-GCM rather than raw ECB.',
          storyEra: 'Modern Global Standard • 2001 (NIST)',
          story: 'Belgian cryptographers Daemen & Rijmen won NIST’s global competition in 2001 with Rijndael — now protecting the modern internet and banking.',
        },
        rsa: {
          summary: 'Foundational public-key cryptosystem using primes p and q to derive public (e, n) and private (d, n) keys with exact BigInt math.',
          inputRequirements: 'Primes p ≠ q (optional e). Input: integer < n or short text (decrypted via space-separated numbers).',
          securityLevel: 'Very Strong at ≥ 2048-bit (Small Primes Here)',
          vulnerability: 'Relies on integer factorization hardness. Small classroom primes are trivially factored; production RSA requires ≥ 2048-bit keys + OAEP padding.',
          storyEra: 'Public-Key Revolution • 1977 (MIT)',
          story: 'Rivest, Shamir, and Adleman solved the internet key-exchange problem at MIT by separating a public locking key from a secret unlocking key.',
        },
        sha256: {
          summary: 'Cryptographic one-way hash transforming any text into a fixed 256-bit (64 hex) fingerprint via Web Crypto API, with Salting and Avalanche Demo.',
          inputRequirements: 'Text: Any UTF-8 text (English, Arabic, Emoji). Salt: Optional random string to defeat Rainbow Tables.',
          securityLevel: 'Highly Secure Hash — One-Way Function',
          vulnerability: 'Hashing is strictly one-way (irreversible). Storing unsalted password hashes is vulnerable to Rainbow Tables — always add a unique random Salt.',
          storyEra: 'Blockchain & TLS Era • 2001',
          story: 'Part of NIST’s SHA-2 family, SHA-256 underpins HTTPS certificates, software integrity checks, and modern blockchain networks.',
        },
      },
      fieldOverrides: {
        caesar: { textLabel: 'Text (English A–Z)', keyLabel: 'Shift Key (0 – 25)' },
        monoalphabetic: { textLabel: 'Text (English A–Z)', keyLabel: '26-Letter Substitution Key', genLabel: 'Generate Random Key' },
        playfair: { textLabel: 'Text (English A–Z)', keyLabel: 'Keyword (5×5 Matrix)' },
        vigenere: { textLabel: 'Text (English A–Z)', keyLabel: 'Keyword (A–Z)' },
        hill: { textLabel: 'Text (English A–Z)', keyLabel: 'Key Matrix K (2×2)' },
        otp: { textLabel: 'Text (English A–Z)', keyLabel: 'One-Time Random Key', genLabel: 'Generate Matching Key' },
        railfence: { textLabel: 'Text (English A–Z)', keyLabel: 'Number of Rails (2 – 10)' },
        sdes: { textLabel: '8-Bit Binary Block', keyLabel: '10-Bit Binary Key' },
        aes_edu: { textLabel: '128-Bit Data Block (32 Hex)', keyLabel: '128-Bit Key (32 Hex)', genLabel: 'Generate Random 128-Bit Key' },
        rsa: { textLabel: 'Message (Number < n or Short Text)', keyLabel: 'RSA Key Generation (Primes p & q)', genLabel: 'Generate Random Primes' },
        sha256: { textLabel: 'Text to Hash (Any Language)', keyLabel: 'Optional Salt', genLabel: 'Generate Random Salt' },
      },
    },

    fr: {
      dir: 'ltr',
      pageTitle: 'CryptoLab — Laboratoire Interactif de Cryptographie',
      brandTagline: 'Laboratoire de Cryptographie Interactif',
      brandHomeTitle: 'Retour à l’accueil',
      navAcademic: 'Labo Académique',
      navVault: 'Coffre à Messages',
      navGame: 'Décrypteur',
      presenterOn: 'Quitter Présentation',
      presenterOff: 'Mode Cours',
      soundOn: 'Son',
      soundOff: 'Muet',
      themeLight: 'Clair',
      themeDark: 'Sombre',
      installApp: 'Installer l’app',
      homeTagline: 'Le Monde Vivant de la Cryptographie',
      sidebarTitle: 'Algorithmes du Labo',
      activeCount: '{n} Actifs',
      sidebarTipTitle: 'Mode Présentation',
      sidebarTipBody: 'Cliquez sur « Mode Cours » en haut pour masquer le menu et agrandir la scène visuelle.',
      mobileAlgoPicker: 'Changer d’algorithme (11 Actifs)',
      loadExample: 'Essayer un exemple',
      showDetails: 'Détails Académiques & Sécurité',
      hideDetails: 'Masquer les détails',
      infoHowItWorks: 'Fonctionnement',
      infoInputReq: 'Format d’entrée requis',
      infoSecurity: 'Niveau de sécurité & Failles',
      labControlsTitle: 'Entrée & Contrôles',
      caesarSliderTitle: 'Tourner la roue de César',
      btnEncrypt: 'Chiffrer',
      btnDecrypt: 'Déchiffrer',
      btnHash: 'Calculer SHA-256',
      btnUseOutput: 'Réutiliser le résultat',
      btnClear: 'Effacer',
      btnCopy: 'Copier',
      btnCopied: 'Copié ✓',
      resultEncryptBadge: 'Résultat du chiffrement',
      resultDecryptBadge: 'Résultat du déchiffrement',
      resultHashBadge: 'Empreinte SHA-256 (256 bits)',
      resultHashSaltBadge: 'Empreinte SHA-256 (Salée)',
      stageTabVisual: 'Scène Visuelle Live',
      stageTabSteps: 'Étapes & Tableaux',
      btnPrintPdf: 'Imprimer / PDF',
      btnPlay: 'Lire',
      btnPause: 'Pause',
      speedLabel: 'Vitesse :',
      stageReady: 'Prêt',
      stageLive256: 'Direct 256-bit',
      visualizerEmpty: 'Lancez un chiffrement ou cliquez sur « Essayer un exemple » pour afficher toutes les étapes détaillées.',
      stageIdleTitle: 'Scène Visuelle Interactive Prête',
      stageIdleDesc: 'Saisissez vos données et cliquez sur Chiffrer, ou essayez un exemple vérifié pour lancer l’animation.',
      stageShaIdleTitle: 'Empreinte SHA-256 & Effet Avalanche 256 Bits',
      stageShaIdleDesc: 'Commencez à taper un texte ou cliquez sur « Essayer un exemple » pour voir les 256 bits s’illuminer.',
      stageCaesarPreviewBadge: 'Aperçu en direct de la roue',
      stageCaesarPreviewDesc: 'Faites glisser le curseur ou saisissez un texte pour observer le faisceau lumineux relier chaque lettre.',
      modeEncryptPill: 'Mode Chiffrement',
      modeDecryptPill: 'Mode Déchiffrement',
      modeHashPill: 'Hachage à sens unique',
      vaultTitle: 'Coffre à Messages',
      vaultSubtitle: 'Chiffrement local réel (Arabe, Anglais, Français, Emoji) avec AES-256-GCM et PBKDF2-SHA256 via Web Crypto API.',
      vaultTabEncrypt: 'Chiffrer un message',
      vaultTabDecrypt: 'Déchiffrer un message',
      vaultPlainLabel: 'Message original',
      vaultPlainPlaceholder: 'Écrivez votre message ici avec des émojis 🔐✨...',
      vaultPassLabel: 'Mot de passe secret',
      vaultPassHint: 'Dérive une clé AES-256 unique avec un sel aléatoire de 16 octets',
      vaultPassPlaceholder: 'Entrez un mot de passe robuste...',
      vaultShow: 'Afficher',
      vaultHide: 'Masquer',
      vaultEncryptBtn: 'Chiffrer maintenant',
      vaultEncrypting: 'Chiffrement...',
      vaultClearFields: 'Effacer',
      vaultEncSuccess: 'Chiffrement réussi',
      vaultCopySecretLink: 'Copier lien secret 🔗',
      vaultTestDecrypt: 'Tester le déchiffrement ↗',
      vaultCopyBase64: 'Copier Base64',
      vaultCipherLabel: 'Texte chiffré (Base64)',
      vaultCipherHint: 'Collez le texte Base64 généré par CryptoLab',
      vaultDecPassLabel: 'Mot de passe',
      vaultDecPassHint: 'Doit correspondre exactement au mot de passe utilisé',
      vaultDecPassPlaceholder: 'Entrez le mot de passe...',
      vaultDecryptBtn: 'Déchiffrer le message',
      vaultDecrypting: 'Vérification...',
      vaultDecSuccess: 'Vérifié et déchiffré',
      vaultOriginalMsg: 'Message original',
      vaultCopyPlain: 'Copier le message',
      vaultPrivacyText: 'Chiffrement 100% local dans le navigateur — aucune donnée n’est envoyée à un serveur.',
      vaultStatsUnit: '{c} car. • {b} octets',
      gameTitle: 'Défi Décrypteur',
      gameSubtitle: 'Testez vos talents en cryptanalyse sur 3 niveaux dynamiques : Débutant, Intermédiaire et Pro. Cassez les codes et cumulez les points !',
      gameLevelBeginner: 'Débutant',
      gameLevelIntermediate: 'Intermédiaire',
      gameLevelPro: 'Pro',
      gameScore: 'Score :',
      gameStreak: 'Série 🔥 :',
      gameBest: 'Record 🏆 :',
      gameChallengeOf: 'Défi {i} sur {t}',
      gameCheckAnswer: 'Vérifier ✓',
      gameHintBtn: '💡 Indice (-25 pts)',
      gameSkipBtn: 'Révéler et passer',
      gameHintPrefix: '💡 Indice :',
      gameCorrectMsg: 'Bonne réponse ! +{p} pts 🎉',
      gameSkippedMsg: 'Solution révélée : {a}',
      gameWrongMsg: 'Incorrect — La bonne réponse est : {a}',
      gameNextBtn: 'Défi suivant →',
      gameFinishBtn: 'Voir le score final 🏆',
      gameRoundEnded: 'Manche terminée — {r}',
      gameRoundSummaryDesc: 'Vous avez terminé tous les défis du niveau {l} !',
      gameRoundScore: 'Score de la manche',
      gameCorrectAnswers: 'Bonnes réponses ({p}%)',
      gameBestScoreLabel: 'Meilleur score',
      gameReplayBtn: 'Nouvelle manche ↻',
      rankExpert: 'Expert en Cybersécurité 🏆',
      rankAnalyst: 'Cryptanalyste Aguerri 🛡️',
      rankExplorer: 'Apprenti Décrypteur 🔐',
      footerCreditPrefix: 'Conçu et développé par',
      footerDevName: 'Majd Al-Omari',
      footerAboutBtn: 'À propos',
      devBio: 'Étudiante en cybersécurité passionnée par la cryptographie et le développement web. Créatrice de CryptoLab pour rendre le chiffrement moderne et classique visuel et accessible.',
      toastCopied: 'Copié dans le presse-papiers ✓',
      toastCopyFail: 'Copie automatique indisponible — veuillez copier manuellement.',
      toastSecretLinkCopied: 'Lien secret copié 🔗 — partagez le mot de passe séparément !',
      toastSecretLinkLoaded: 'Message chiffré chargé depuis le lien — entrez le mot de passe 🔐',
      toastPrintEmpty: 'Lancez un chiffrement ou un exemple avant d’imprimer les étapes.',
      toastExampleLoaded: 'Exemple vérifié chargé et scène lancée ✓',
      toastExampleHashLoaded: 'Exemple haché avec SHA-256 et effet avalanche ✓',
      toastFixErrors: 'Veuillez corriger les erreurs saisies avant de continuer.',
      toastGenerated: 'Valeur aléatoire générée ✓',
      toastOutputMoved: 'Résultat transféré — cliquez sur Déchiffrer pour vérifier !',
      toastInstalled: 'CryptoLab installé avec succès 🎉',
      toastVaultEncOk: 'Message chiffré avec AES-256-GCM ✓',
      toastVaultDecOk: 'Message vérifié et déchiffré ✓',
      toastVaultSent: 'Texte chiffré transféré — entrez le mot de passe.',
      catTitles: {
        classical: 'Chiffrement Classique',
        modern: 'Symétrique Moderne',
        asymmetric: 'Asymétrique & Hachage',
      },
      algoNames: {
        caesar: 'Chiffre de César',
        monoalphabetic: 'Substitution Monoalphabétique',
        playfair: 'Chiffre de Playfair',
        vigenere: 'Chiffre de Vigenère',
        hill: 'Chiffre de Hill (2×2)',
        otp: 'Masque Jetable (OTP)',
        railfence: 'Chiffre Rail Fence',
        sdes: 'DES Simplifié (S-DES)',
        aes_edu: 'AES-128 (Éducatif)',
        rsa: 'RSA Asymétrique',
        sha256: 'Hachage SHA-256 & Sel',
      },
      algoMeta: {
        caesar: {
          summary: 'L’un des plus anciens chiffrements par décalage : chaque lettre anglaise est décalée d’une clé fixe K (0–25) modulo 26.',
          inputRequirements: 'Texte : lettres anglaises A–Z et espaces. Clé : entier entre 0 et 25.',
          securityLevel: 'Très faible (Éducatif)',
          vulnerability: 'Seulement 25 clés possibles : cassable instantanément par force brute ou analyse fréquentielle.',
          storyEra: 'Rome Antique • 58 av. J.-C.',
          story: 'Jules César décalait chaque lettre de 3 positions pour protéger ses ordres militaires secrets sur le champ de bataille.',
        },
        monoalphabetic: {
          summary: 'Associe chacune des 26 lettres à une permutation unique de l’alphabet.',
          inputRequirements: 'Texte : lettres A–Z et espaces. Clé : 26 lettres uniques sans répétition.',
          securityLevel: 'Faible (Analyse fréquentielle)',
          vulnerability: 'Malgré 26! clés, la fréquence exacte des lettres reste inchangée et cède rapidement à l’analyse fréquentielle.',
          storyEra: 'Âge d’Or • IXe–XVe siècle',
          story: 'Longtemps jugé inviolable avec ses 26! clés, il fut brisé au IXe siècle grâce à l’analyse fréquentielle inventée par Al-Kindi.',
        },
        playfair: {
          summary: 'Chiffre des paires de lettres (digrammes) via une matrice 5×5 (I/J fusionnés) selon les règles Ligne, Colonne et Rectangle.',
          inputRequirements: 'Texte : lettres A–Z (lettres doublées séparées par X). Clé : mot-clé anglais.',
          securityLevel: 'Faible (Analyse de digrammes)',
          vulnerability: 'Masque les fréquences de lettres isolées mais expose celles des paires de lettres dans les textes longs.',
          storyEra: 'Télégraphe & 1re GM • 1854',
          story: 'Inventé par Wheatstone et promu par Lord Playfair, il servit à chiffrer rapidement les télégrammes militaires britanniques.',
        },
        vigenere: {
          summary: 'Chiffrement polyalphabétique répétant un mot-clé pour appliquer des décalages différents à chaque lettre.',
          inputRequirements: 'Texte : lettres A–Z et espaces. Clé : mot-clé composé uniquement de lettres A–Z.',
          securityLevel: 'Faible (Test de Kasiski)',
          vulnerability: 'La répétition périodique de la clé permet d’en déterminer la longueur par le test de Kasiski puis de casser chaque colonne.',
          storyEra: 'Renaissance • 1553',
          story: 'Surnommé pendant trois siècles « le chiffre indéchiffrable » jusqu’à la méthode de Kasiski publiée en 1863.',
        },
        hill: {
          summary: 'Chiffrement par algèbre linéaire multipliant des vecteurs de 2 lettres par une matrice 2×2 inversible modulo 26.',
          inputRequirements: 'Texte : lettres A–Z. Clé : matrice 2×2 telle que gcd(det(K), 26) = 1.',
          securityLevel: 'Moyen (Vulnérable au texte clair connu)',
          vulnerability: 'Robuste contre les attaques sur texte chiffré seul, mais brisé par une attaque à texte clair connu résolvant K = C·P⁻¹ mod 26.',
          storyEra: 'Algèbre Linéaire • 1929',
          story: 'Lester Hill introduisit le calcul matriciel en cryptographie pour mélanger plusieurs lettres dans une seule transformation.',
        },
        otp: {
          summary: 'Additionne chaque lettre avec une clé vraiment aléatoire à usage unique de même longueur (mod 26) — secret parfait.',
          inputRequirements: 'Texte : lettres A–Z et espaces. Clé : même nombre de lettres exact que le texte.',
          securityLevel: 'Inviolable mathématiquement (Secret Parfait)',
          vulnerability: 'Inviolable uniquement si la clé est aléatoire et jamais réutilisée. Réutiliser la clé expose aussitôt la différence des messages.',
          storyEra: 'Guerre Froide • 1917–1963',
          story: 'Utilisé sur le téléphone rouge Washington–Moscou et démontré inviolable par Claude Shannon en 1949.',
        },
        railfence: {
          summary: 'Chiffrement par transposition écrivant les lettres en zig-zag sur plusieurs rails avant de les lire ligne par ligne.',
          inputRequirements: 'Texte : au moins 2 lettres A–Z. Clé : nombre de rails entre 2 et 10.',
          securityLevel: 'Très faible (Transposition seule)',
          vulnerability: 'Ne modifie aucune lettre et possède très peu de clés possibles, facilement cassable par force brute.',
          storyEra: 'Signaux de Terrain • XIXe siècle',
          story: 'Inspiré des clôtures en zig-zag, il permettait aux soldats de brouiller un message en quelques secondes sans matériel.',
        },
        sdes: {
          summary: 'Version éducative de DES à 2 tours Feistel sur blocs de 8 bits avec une clé de 10 bits (P10, P8, IP, E/P, S-Boxes, P4).',
          inputRequirements: 'Bloc : exactement 8 bits (0/1). Clé : exactement 10 bits (0/1).',
          securityLevel: 'Éducatif uniquement',
          vulnerability: 'Seulement 2¹⁰ = 1024 clés possibles (force brute instantanée) ; conçu pour illustrer l’architecture DES.',
          storyEra: 'Ordinateurs des années 70 • 1977',
          story: 'Reproduit la structure historique de DES conçue par IBM avec réseau de Feistel et boîtes S-Boxes.',
        },
        aes_edu: {
          summary: 'Standard mondial NIST FIPS-197 chiffrant des blocs de 128 bits (matrice 4×4) en 10 tours : SubBytes, ShiftRows, MixColumns et AddRoundKey.',
          inputRequirements: 'Bloc : 32 caractères Hex (16 octets). Clé : 32 caractères Hex (128 bits).',
          securityLevel: 'Très sûr — Standard Mondial (NIST FIPS-197)',
          vulnerability: 'Résistant à la force brute (2¹²⁸ clés). En pratique, toujours l’utiliser en mode authentifié comme AES-GCM.',
          storyEra: 'Standard Mondial • 2001 (NIST)',
          story: 'Rijndael, conçu par Daemen et Rijmen, remporta le concours du NIST en 2001 pour sécuriser Internet et les banques.',
        },
        rsa: {
          summary: 'Chiffrement asymétrique à clé publique (e, n) et clé privée (d, n) générées depuis deux nombres premiers p et q avec calcul exact BigInt.',
          inputRequirements: 'Nombres premiers p ≠ q (e optionnel). Message : entier < n ou court texte.',
          securityLevel: 'Très sûr dès 2048 bits (Éducatif ici)',
          vulnerability: 'Basé sur la difficulté de factoriser n = p×q. Les petits nombres premiers éducatifs se factorisent vite ; en réel il faut ≥ 2048 bits + OAEP.',
          storyEra: 'Révolution Clé Publique • 1977 (MIT)',
          story: 'Rivest, Shamir et Adleman ont résolu l’échange de clés sur Internet en séparant la clé publique de chiffrement de la clé secrète.',
        },
        sha256: {
          summary: 'Fonction de hachage à sens unique produisant une empreinte fixe de 256 bits (64 hex) via Web Crypto API, avec Salage et Effet Avalanche.',
          inputRequirements: 'Texte : tout texte UTF-8. Sel (Salt) : chaîne aléatoire optionnelle contre les tables arc-en-ciel.',
          securityLevel: 'Très sûr — Sens unique (One-Way)',
          vulnerability: 'Le hachage est irréversible. Sans sel aléatoire, les mots de passe restent exposés aux attaques par Rainbow Tables.',
          storyEra: 'Ère Blockchain & TLS • 2001',
          story: 'Membre de la famille SHA-2, SHA-256 protège les certificats HTTPS, l’intégrité des logiciels et les blockchains.',
        },
      },
      fieldOverrides: {
        caesar: { textLabel: 'Texte (A–Z)', keyLabel: 'Clé de décalage (0 – 25)' },
        monoalphabetic: { textLabel: 'Texte (A–Z)', keyLabel: 'Clé de substitution (26 lettres)', genLabel: 'Générer une clé aléatoire' },
        playfair: { textLabel: 'Texte (A–Z)', keyLabel: 'Mot-clé (Matrice 5×5)' },
        vigenere: { textLabel: 'Texte (A–Z)', keyLabel: 'Mot-clé (A–Z)' },
        hill: { textLabel: 'Texte (A–Z)', keyLabel: 'Matrice Clé K (2×2)' },
        otp: { textLabel: 'Texte (A–Z)', keyLabel: 'Clé aléatoire à usage unique', genLabel: 'Générer une clé de même taille' },
        railfence: { textLabel: 'Texte (A–Z)', keyLabel: 'Nombre de rails (2 – 10)' },
        sdes: { textLabel: 'Bloc binaire (8 bits)', keyLabel: 'Clé binaire (10 bits)' },
        aes_edu: { textLabel: 'Bloc 128 bits (32 Hex)', keyLabel: 'Clé 128 bits (32 Hex)', genLabel: 'Générer clé 128 bits' },
        rsa: { textLabel: 'Message (Nombre < n ou court texte)', keyLabel: 'Clés RSA (Premiers p & q)', genLabel: 'Générer des premiers aléatoires' },
        sha256: { textLabel: 'Texte à hacher (toute langue)', keyLabel: 'Sel optionnel (Salt)', genLabel: 'Générer un sel aléatoire' },
      },
    },
  };

  let currentLang = 'ar';
  const listeners = [];

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) {
      currentLang = saved;
    }
  } catch (_) {}

  function format(str, params) {
    if (!params || typeof str !== 'string') return str;
    return str.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : `{${k}}`));
  }

  function t(key, params) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.ar;
    const val = dict[key] !== undefined ? dict[key] : TRANSLATIONS.ar[key];
    return typeof val === 'string' ? format(val, params) : val !== undefined ? val : key;
  }

  function getAlgoLocalized(algo) {
    if (!algo) return null;
    if (currentLang === 'ar') {
      return {
        name: algo.name,
        meta: algo.meta,
        fields: algo.fields,
      };
    }
    const dict = TRANSLATIONS[currentLang] || {};
    const name = (dict.algoNames && dict.algoNames[algo.id]) || algo.englishName || algo.name;
    const mOver = (dict.algoMeta && dict.algoMeta[algo.id]) || {};
    const fOver = (dict.fieldOverrides && dict.fieldOverrides[algo.id]) || {};

    return {
      name,
      meta: {
        ...algo.meta,
        summary: mOver.summary || algo.meta.summary,
        inputRequirements: mOver.inputRequirements || algo.meta.inputRequirements,
        securityLevel: mOver.securityLevel || algo.meta.securityLevel,
        vulnerability: mOver.vulnerability || algo.meta.vulnerability,
      },
      fields: {
        ...algo.fields,
        textLabel: fOver.textLabel || algo.fields.textLabel,
        keyLabel: fOver.keyLabel || algo.fields.keyLabel,
        keyGenerator: algo.fields.keyGenerator
          ? {
              ...algo.fields.keyGenerator,
              label: fOver.genLabel || algo.fields.keyGenerator.label,
            }
          : null,
      },
    };
  }

  function getStoryLocalized(algoId, defaultStory) {
    if (!defaultStory) return null;
    if (currentLang === 'ar') return defaultStory;
    const dict = TRANSLATIONS[currentLang] || {};
    const mOver = (dict.algoMeta && dict.algoMeta[algoId]) || {};
    return {
      ...defaultStory,
      era: mOver.storyEra || defaultStory.era,
      story: mOver.story || defaultStory.story,
    };
  }

  function getCategoryTitle(catId, fallback) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.ar;
    return (dict.catTitles && dict.catTitles[catId]) || fallback;
  }

  function applyDomTranslations() {
    if (typeof document === 'undefined') return;
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.ar;
    document.documentElement.lang = currentLang;
    document.documentElement.dir = dict.dir;
    document.title = dict.pageTitle;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = t(key);
      if (typeof val === 'string') el.placeholder = val;
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      const val = t(key);
      if (typeof val === 'string') el.title = val;
    });

    // Sync language selector controls
    document.querySelectorAll('[data-lang-select]').forEach((sel) => {
      sel.value = currentLang;
    });
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang-btn') === currentLang);
    });
  }

  function setLang(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) return;
    currentLang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
    applyDomTranslations();
    listeners.forEach((fn) => {
      try {
        fn(lang);
      } catch (_) {}
    });
  }

  CryptoLab.I18n = {
    SUPPORTED_LANGS,
    getLang() {
      return currentLang;
    },
    getDir() {
      return (TRANSLATIONS[currentLang] || TRANSLATIONS.ar).dir;
    },
    t,
    setLang,
    applyDomTranslations,
    getAlgoLocalized,
    getStoryLocalized,
    getCategoryTitle,
    onChange(fn) {
      if (typeof fn === 'function') listeners.push(fn);
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
