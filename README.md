<div align="center">

# 🔐 CryptoLab
### Interactive Cryptography Learning Platform & Privacy Vault

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_CryptoLab-3AA3AE?style=for-the-badge&logo=githubpages&logoColor=white)](https://mjda10483-collab.github.io/CryptoLab/)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable_Offline-E11D48?style=for-the-badge&logo=pwa&logoColor=white)](https://mjda10483-collab.github.io/CryptoLab/)
[![Client Side](https://img.shields.io/badge/100%25-Client_Side-0F3B44?style=for-the-badge&logo=javascript&logoColor=white)](#tech-stack)

**A modern, 100% client-side Progressive Web App (PWA) designed for cybersecurity students and instructors to visualize, test, and break 13 cryptographic algorithms—wrapped in an Apple Liquid Glass dual-theme interface.**

[🚀 Live Demo](https://mjda10483-collab.github.io/CryptoLab/) • [✨ Features](#-key-features) • [🎨 Visual Showcase](#-visual-showcase) • [🛠️ Tech Stack](#️-tech-stack) • [🇸🇦 النسخة العربية](#-النسخة-العربية)

</div>

---

## ✨ Key Features

### 🧪 1. Interactive Educational Lab (13 Algorithms)
Explore classical and modern cryptography with live step-by-step visualizations, real-time encryption/decryption, and a **Pen & Paper Manual Guide** for university exams:
* **Classical Substitution:** Caesar Cipher, Monoalphabetic, Playfair, Hill Cipher (2×2), Vigenère, Autokey, One-Time Pad (OTP).
* **Transposition:** Rail Fence, Row Transposition.
* **Modern & Hashing:** Modern symmetric, asymmetric, and cryptographic hashing modules.
* **Lecture Mode & PDF Export:** Distraction-free classroom presentation mode and printable algorithm summaries.

### 🔍 2. Cipher Breaker Lab (Cryptanalysis)
Put on the analyst's hat to inspect, analyze, and crack mystery ciphertexts interactively.

### 🛡️ 3. Privacy Vault (AES-256 Steganography)
Encrypt sensitive text messages with **AES-256** and conceal them invisibly inside images—all processed locally in the browser with zero server uploads.

### 🎨 4. Dual-Theme Apple Liquid Glass UI & Seasonal Effects
* **Data Tide (Day Mode):** Crisp, academic light-teal glassmorphism designed for comfortable daytime study.
* **Crimson Obsidian (Night Mode):** Deep obsidian black with crimson ambient lighting and cyan holographic accents.
* **Winter Frost Toggle (❄️):** Optional organic snow caps and subtle falling snow particles.
* **Multilingual Support:** Seamless switching between **Arabic (AR)**, **English (EN)**, and **French (FR)**.

### 🤖 5. Local Identity & 3D Holographic Profile
* Track explored algorithms (`0/13`), XP, and unlocked badges—100% private via `localStorage`.
* Features an interactive **2.5D/3D holographic android** with orbiting perspective rings, floating particle clouds, and a pull-cord theme switch.

### 📱 6. Offline-First PWA
Installable directly on **iOS, Android, and Desktop** as a standalone app with Service Worker caching for offline classroom use.

---

## 📸 Visual Showcase

| ☀️ Data Tide (Day Mode & Welcome Portal) | 🌙 Crimson Obsidian (Night Mode & 3D Profile) |
| :---: | :---: |
| ![CryptoLab Day Mode](./screenshots/Screenshot%202026-12-24%20210730.png) | ![CryptoLab Night Mode](./screenshots/Screenshot%202026-12-24%20210635.png) |

---

## 🛠️ Tech Stack

* **Core:** HTML5, CSS3 (Glassmorphism, CSS Variables, 3D Transforms), Vanilla JavaScript (ES6+)
* **Graphics & Motion:** HTML5 Canvas (3D Particles, Ambient Snow, Interactive Visualizers)
* **PWA & Storage:** Service Workers (`sw.js`), Web App Manifest (`manifest.json`), `localStorage`
* **Hosting:** GitHub Pages

---

## 🚀 Run Locally

No build tools or dependencies required:

```bash
# 1. Clone the repository
git clone [https://github.com/mjda10483-collab/CryptoLab.git](https://github.com/mjda10483-collab/CryptoLab.git)

# 2. Navigate into the folder
cd CryptoLab

# 3. Start a local server (Python example)
python -m http.server 8000
