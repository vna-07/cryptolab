# 🔐 CryptoLab — Encryption Visualizer

An interactive, browser-based encryption visualizer and attack simulator. Built as a static site — no backend, no build step, no dependencies.

**Live demo:** [vna-07.github.io/cryptolab](https://vna-07.github.io/cryptolab)

---

## Features

### Classical Ciphers
| Cipher | Encrypt | Decrypt | Attack |
|--------|---------|---------|--------|
| Caesar | ✅ | ✅ | Brute force (all 25 shifts) |
| Vigenère | ✅ | ✅ | Kasiski + Index of Coincidence |
| XOR | ✅ | ✅ | Known-plaintext attack |
| Morse Code | ✅ | ✅ | Audio playback + waveform |

### Modern Cryptography
| Algorithm | Feature |
|-----------|---------|
| AES-128 | Encrypt/decrypt + 10-round visualizer (SubBytes, ShiftRows, MixColumns, AddRoundKey) |
| RSA | Key generation, encrypt/decrypt, factoring attack |

### Tools
- **Frequency Analysis** — letter distribution chart vs English baseline, chi-squared, Index of Coincidence
- **Password Analyzer** — entropy calculation, crack time estimate, strength scoring
- **Password Generator** — configurable length, charset, instant analysis
- **Hash Visualizer** — MD5, SHA-1, SHA-256 with avalanche effect demonstration

---

## File Structure

```
cryptolab/
├── index.html          # App shell + all panel markup
├── app.js              # Event wiring + orchestration
├── css/
│   └── style.css       # Full design system (light + dark mode)
├── core/               # Pure cipher logic (no DOM)
│   ├── caesar.js
│   ├── vigenere.js
│   ├── xor.js
│   ├── morse.js
│   ├── aes.js
│   ├── rsa.js
│   ├── frequency.js
│   ├── password.js
│   └── hash.js
└── ui/                 # DOM rendering only
    ├── render.js       # All HTML/DOM render functions
    └── charts.js       # Canvas charts, waveforms, gauges
```

---

## Running Locally

Since the project uses ES modules (`import/export`), it must be served — not opened as a file directly.

**Option 1 — VS Code Live Server**
Right-click `index.html` → Open with Live Server

**Option 2 — Node**
```bash
npx serve .
```

**Option 3 — Python**
```bash
python -m http.server 8080
```

Then open `http://localhost:8080`

---

## Design

Consistent with the AlgoVis project — warm beige palette, orange accents, Syne + Fira Code fonts, light/dark mode.

- **Light mode** — `#f5f0e8` warm beige background
- **Dark mode** — `#111110` near-black background
- **Accent** — `#f97316` orange throughout

---

## Tech Stack

- Vanilla JS (ES Modules) — zero dependencies
- Web Crypto API — SHA-1, SHA-256
- Web Audio API — Morse code playback
- Canvas API — Morse waveform timing diagram
- CSS custom properties — full theming system

---

## License

MIT © 2026 Ayolela Vena · GitHub: [vna-07](https://github.com/vna-07)
