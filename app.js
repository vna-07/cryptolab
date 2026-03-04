// app.js — CryptoLab main controller
// Imports core cipher logic and delegates all rendering to ui/render.js + ui/charts.js

import { caesarEncrypt, caesarDecrypt, caesarBruteForce }   from './core/caesar.js';
import { vigenereEncrypt, vigenereDecrypt, kasiskiAttack }   from './core/vigenere.js';
import { xorEncrypt, xorDecrypt, knownPlaintextAttack }      from './core/xor.js';
import { morseEncode, morseDecode, stepsToString, stepsToMorse, playMorse, MORSE_MAP } from './core/morse.js';
import { aesEncrypt, aesDecrypt }                            from './core/aes.js';
import { generateRSAKeys, rsaEncrypt, rsaDecrypt, factorAttack } from './core/rsa.js';
import { analyzeFrequency }                                  from './core/frequency.js';
import { analyzePassword, generatePassword }                 from './core/password.js';
import { hashAll, avalancheCompare }                         from './core/hash.js';

import {
  renderCaesarSteps, renderCaesarAttack,
  renderVigenereSteps, renderKasiskiResult,
  renderXorBits, renderXorAttack,
  renderMorseSignal, renderMorseReference,
  renderAesRounds,
  renderRsaKeys, renderRsaSteps, renderRsaError,
  renderHashes, renderAvalanche,
  renderPasswordStrength, renderGeneratedPassword,
  setStatus, updateStats, copyText
} from './ui/render.js';

import { renderFrequencyChart, renderMorseWaveform } from './ui/charts.js';

/* ══════════════════════════════════════════════════
   SPLASH SCREEN
══════════════════════════════════════════════════ */
(function initSplash() {
  const splash   = document.getElementById('splash');
  const app      = document.getElementById('app');
  const skipBtn  = document.getElementById('splash-skip');
  const fill     = document.getElementById('entropy-fill');
  const val      = document.getElementById('entropy-val');
  const labelEl  = document.getElementById('splash-label-text');
  const cipherEl = document.getElementById('splash-cipher');

  const chars  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?/~`';
  const labels = [
    'Initializing encryption engine…',
    'Loading cipher modules…',
    'Generating entropy pool…',
    'Compiling S-box tables…',
    'Ready.'
  ];

  let frame = 0;
  const cipherInterval = setInterval(() => {
    const len = 18 + Math.floor(Math.sin(frame * 0.1) * 4);
    cipherEl.textContent = Array.from({ length: len }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join('');
    frame++;
  }, 80);

  let pct = 0;
  const entropyInterval = setInterval(() => {
    pct = Math.min(pct + Math.random() * 2.5, 100);
    fill.style.width = pct + '%';
    val.textContent  = Math.floor(pct) + '%';
    if (pct >= 100) clearInterval(entropyInterval);
  }, 40);

  let labelIdx = 0;
  const labelInterval = setInterval(() => {
    labelIdx = (labelIdx + 1) % labels.length;
    labelEl.textContent = labels[labelIdx];
  }, 900);

  const autoTimer = setTimeout(enterApp, 4000);
  skipBtn.addEventListener('click', () => { clearTimeout(autoTimer); enterApp(); });

  function enterApp() {
    clearInterval(cipherInterval);
    clearInterval(entropyInterval);
    clearInterval(labelInterval);
    splash.classList.add('hidden');
    app.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }
})();

/* ══════════════════════════════════════════════════
   NAVIGATION
══════════════════════════════════════════════════ */
const navItems    = document.querySelectorAll('.nav-item');
const allPanels   = document.querySelectorAll('.panel');
const topbarTitle = document.getElementById('topbar-title');
const topbarSub   = document.getElementById('topbar-sub');
const chipMode    = document.getElementById('chip-mode');

const META = {
  intro:     { title: 'Introduction',        sub: 'the science of secret messages',    chip: 'overview'  },
  caesar:    { title: 'Caesar Cipher',        sub: 'shift-based substitution cipher',   chip: 'classical' },
  vigenere:  { title: 'Vigenère Cipher',      sub: 'polyalphabetic substitution',       chip: 'classical' },
  xor:       { title: 'XOR Cipher',           sub: 'bitwise encryption primitive',      chip: 'classical' },
  morse:     { title: 'Morse Code',           sub: 'dot-dash signal encoding',          chip: 'encoding'  },
  aes:       { title: 'AES-128',              sub: 'advanced encryption standard',      chip: 'modern'    },
  rsa:       { title: 'RSA',                  sub: 'asymmetric public-key encryption',  chip: 'modern'    },
  frequency: { title: 'Frequency Analysis',   sub: 'statistical ciphertext analysis',   chip: 'tools'     },
  password:  { title: 'Password Tools',       sub: 'strength analysis & generation',    chip: 'tools'     },
  hash:      { title: 'Hash Visualizer',      sub: 'MD5 · SHA-1 · SHA-256 + avalanche', chip: 'tools'     },
};

navItems.forEach(item => {
  item.addEventListener('click', () => {
    navItems.forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    allPanels.forEach(p => p.classList.remove('active'));
    document.getElementById(`panel-${item.dataset.mode}`)?.classList.add('active');
    const m = META[item.dataset.mode] || {};
    topbarTitle.textContent = m.title || item.dataset.mode;
    topbarSub.textContent   = m.sub   || '';
    chipMode.textContent    = m.chip  || 'tool';
    setStatus('idle');
  });
});

/* Shared mode tab wiring */
document.querySelectorAll('.mode-tabs').forEach(tabs => {
  tabs.querySelectorAll('.mode-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });
});

function getActiveTab(panelEl) {
  return panelEl.querySelector('.mode-tab.active')?.dataset.cipherMode || 'encrypt';
}

/* ══════════════════════════════════════════════════
   CAESAR
══════════════════════════════════════════════════ */
const caesarShift    = document.getElementById('caesar-shift');
const caesarShiftVal = document.getElementById('caesar-shift-val');
caesarShift?.addEventListener('input', () => { caesarShiftVal.textContent = caesarShift.value; });

document.getElementById('caesar-run')?.addEventListener('click', () => {
  const input = document.getElementById('caesar-input').value;
  const shift  = parseInt(caesarShift.value);
  const mode   = getActiveTab(document.getElementById('panel-caesar'));
  setStatus('running');

  if (mode === 'attack') {
    renderCaesarAttack(caesarBruteForce(input));
    setStatus('done'); return;
  }
  const steps  = mode === 'encrypt' ? caesarEncrypt(input, shift) : caesarDecrypt(input, shift);
  document.getElementById('caesar-output').value = steps.map(s => s.out).join('');
  renderCaesarSteps(steps);
  updateStats(input.length, `shift ${shift}`, '—', 'F');
  setStatus('done');
});

document.getElementById('caesar-copy')?.addEventListener('click',   () => copyText('caesar-output'));
document.getElementById('caesar-attack')?.addEventListener('click', () => {
  const input = document.getElementById('caesar-input').value
             || document.getElementById('caesar-output').value;
  renderCaesarAttack(caesarBruteForce(input));
});

/* ══════════════════════════════════════════════════
   VIGENÈRE
══════════════════════════════════════════════════ */
document.getElementById('vig-run')?.addEventListener('click', () => {
  const input   = document.getElementById('vig-input').value;
  const keyword = document.getElementById('vig-key').value || 'KEY';
  const mode    = getActiveTab(document.getElementById('panel-vigenere'));
  setStatus('running');

  if (mode === 'attack') {
    renderKasiskiResult(kasiskiAttack(input));
    setStatus('done'); return;
  }
  const steps = mode === 'encrypt'
    ? vigenereEncrypt(input, keyword)
    : vigenereDecrypt(input, keyword);
  document.getElementById('vig-output').value = steps.map(s => s.out).join('');
  renderVigenereSteps(steps);
  updateStats(input.replace(/[^a-zA-Z]/g, '').length, keyword, '—', 'C');
  setStatus('done');
});

document.getElementById('vig-copy')?.addEventListener('click',   () => copyText('vig-output'));
document.getElementById('vig-attack')?.addEventListener('click', () =>
  renderKasiskiResult(kasiskiAttack(document.getElementById('vig-input').value))
);

/* ══════════════════════════════════════════════════
   XOR
══════════════════════════════════════════════════ */
document.getElementById('xor-run')?.addEventListener('click', () => {
  const input = document.getElementById('xor-input').value;
  const key   = document.getElementById('xor-key').value || 'key';
  const mode  = getActiveTab(document.getElementById('panel-xor'));
  setStatus('running');

  if (mode === 'decrypt') {
    const steps = xorDecrypt(input, key);
    document.getElementById('xor-output').value = steps.map(s => s.char).join('');
    renderXorBits(steps.slice(0, 4), true);
  } else if (mode === 'attack') {
    renderXorAttack(knownPlaintextAttack(
      document.getElementById('xor-output').value || input, input
    ));
  } else {
    const steps = xorEncrypt(input, key);
    document.getElementById('xor-output').value = steps.map(s => s.outHex).join(' ');
    renderXorBits(steps.slice(0, 4), false);
    updateStats(input.length, key, '—', 'D');
  }
  setStatus('done');
});

document.getElementById('xor-copy')?.addEventListener('click', () => copyText('xor-output'));

/* ══════════════════════════════════════════════════
   MORSE
══════════════════════════════════════════════════ */
renderMorseReference(MORSE_MAP);

document.getElementById('morse-run')?.addEventListener('click', () => {
  const input = document.getElementById('morse-input').value;
  const mode  = getActiveTab(document.getElementById('panel-morse'));
  setStatus('running');

  if (mode === 'decrypt') {
    const steps = morseDecode(input);
    document.getElementById('morse-output').value = stepsToString(steps);
    renderMorseWaveform(input);
    renderMorseSignal(input);
  } else {
    const steps    = morseEncode(input);
    const morseStr = stepsToMorse(steps);
    document.getElementById('morse-output').value = morseStr;
    renderMorseWaveform(morseStr);
    renderMorseSignal(morseStr);
    updateStats(input.length, '—', '—', 'N/A');
  }
  setStatus('done');
});

document.getElementById('morse-play')?.addEventListener('click', () => {
  const morse = document.getElementById('morse-output').value;
  if (morse) playMorse(morse);
});
document.getElementById('morse-copy')?.addEventListener('click', () => copyText('morse-output'));

/* ══════════════════════════════════════════════════
   AES
══════════════════════════════════════════════════ */
document.getElementById('aes-run')?.addEventListener('click', () => {
  const input = document.getElementById('aes-input').value;
  const key   = document.getElementById('aes-key').value || 'mysecretkey12345';
  const mode  = getActiveTab(document.getElementById('panel-aes'));
  setStatus('running');

  if (mode === 'decrypt') {
    const { plaintext, rounds } = aesDecrypt(input, key);
    document.getElementById('aes-output').value = plaintext;
    renderAesRounds(rounds);
  } else {
    const { ciphertext, rounds } = aesEncrypt(input, key);
    document.getElementById('aes-output').value = ciphertext;
    renderAesRounds(rounds);
    updateStats(input.length, '128 bits', '128 bits', 'A+');
  }
  setStatus('done');
});

document.getElementById('aes-copy')?.addEventListener('click', () => copyText('aes-output'));

/* ══════════════════════════════════════════════════
   RSA
══════════════════════════════════════════════════ */
let rsaState = null;

function bindRsaKeygen() {
  document.getElementById('rsa-keygen')?.addEventListener('click', () => {
    const p = parseInt(document.getElementById('rsa-p').value);
    const q = parseInt(document.getElementById('rsa-q').value);
    setStatus('running');
    const res = generateRSAKeys(p, q);
    if (res.error) { renderRsaError(res.error); setStatus('idle'); return; }
    rsaState = res;
    renderRsaKeys(res.steps);
    renderRsaSteps(res.steps);
    updateStats('—', `${Math.floor(Math.log2(res.n))} bits`, '—', res.n > 1000 ? 'C' : 'F');
    setStatus('done');
  });
}
bindRsaKeygen();

document.querySelectorAll('#panel-rsa .mode-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const mode = tab.dataset.cipherMode;
    const body = document.getElementById('rsa-body');

    if (mode === 'keygen') {
      body.innerHTML = `
        <div class="rsa-keygen">
          <div class="field-row">
            <div class="field">
              <label class="field-label">Prime p</label>
              <input class="crypto-input-sm" id="rsa-p" type="number" value="61" />
            </div>
            <div class="field">
              <label class="field-label">Prime q</label>
              <input class="crypto-input-sm" id="rsa-q" type="number" value="53" />
            </div>
          </div>
          <button class="run-btn" id="rsa-keygen" style="margin-top:.75rem">Generate Keys →</button>
          <div id="rsa-keys" style="margin-top:.75rem"></div>
        </div>`;
      bindRsaKeygen();

    } else if (mode === 'encrypt') {
      if (!rsaState) { body.innerHTML = '<div class="empty-state">Generate keys first using the Key Gen tab</div>'; return; }
      body.innerHTML = `
        <div class="field">
          <label class="field-label">Message (short text, max 8 chars)</label>
          <input class="crypto-input-sm" id="rsa-msg" type="text" placeholder="Hi" value="Hi" />
        </div>
        <button class="run-btn" id="rsa-enc-btn" style="margin-top:.75rem">Encrypt →</button>
        <div id="rsa-enc-out" style="margin-top:.75rem;font-family:var(--font-mono);font-size:.75rem;color:var(--orange)"></div>`;
      document.getElementById('rsa-enc-btn').addEventListener('click', () => {
        const msg = document.getElementById('rsa-msg').value;
        const { cipherArr, steps } = rsaEncrypt(msg, rsaState.e, rsaState.n);
        rsaState.lastCipher = cipherArr.join(' ');
        document.getElementById('rsa-enc-out').textContent = 'Ciphertext: ' + rsaState.lastCipher;
        renderRsaSteps(steps);
        setStatus('done');
      });

    } else if (mode === 'decrypt') {
      if (!rsaState) { body.innerHTML = '<div class="empty-state">Generate keys first using the Key Gen tab</div>'; return; }
      body.innerHTML = `
        <div class="field">
          <label class="field-label">Ciphertext (space-separated numbers)</label>
          <input class="crypto-input-sm" id="rsa-ct" type="text" value="${rsaState.lastCipher || ''}" />
        </div>
        <button class="run-btn" id="rsa-dec-btn" style="margin-top:.75rem">Decrypt →</button>
        <div id="rsa-dec-out" style="margin-top:.75rem;font-family:var(--font-mono);font-size:.75rem;color:var(--green)"></div>`;
      document.getElementById('rsa-dec-btn').addEventListener('click', () => {
        const ct = document.getElementById('rsa-ct').value;
        const { plaintext, steps } = rsaDecrypt(ct, rsaState.d, rsaState.n);
        document.getElementById('rsa-dec-out').textContent = 'Plaintext: ' + plaintext;
        renderRsaSteps(steps);
        setStatus('done');
      });

    } else if (mode === 'attack') {
      if (!rsaState) { body.innerHTML = '<div class="empty-state">Generate keys first using the Key Gen tab</div>'; return; }
      body.innerHTML = `
        <div class="rsa-step">Attempting to factor <strong>n = ${rsaState.n}</strong></div>
        <button class="run-btn" id="rsa-factor-btn" style="margin-top:.75rem">Launch Factoring Attack →</button>`;
      document.getElementById('rsa-factor-btn').addEventListener('click', () => {
        const res = factorAttack(rsaState.n);
        renderRsaSteps(res.steps);
        setStatus(res.success ? 'done' : 'idle');
      });
    }
  });
});

/* ══════════════════════════════════════════════════
   FREQUENCY ANALYSIS
══════════════════════════════════════════════════ */
document.getElementById('freq-run')?.addEventListener('click', () => {
  const text = document.getElementById('freq-input').value;
  setStatus('running');
  const res = analyzeFrequency(text);
  renderFrequencyChart(res);
  updateStats(res.total, '—', res.indexOfCoincidence, '—');
  setStatus('done');
});

/* ══════════════════════════════════════════════════
   PASSWORD TOOLS
══════════════════════════════════════════════════ */
const pwInput = document.getElementById('pw-input');
pwInput?.addEventListener('input', () => {
  if (pwInput.value) renderPasswordStrength(analyzePassword(pwInput.value));
});

document.getElementById('pw-length')?.addEventListener('input', function () {
  document.getElementById('pw-len-val').textContent = this.value;
});

document.getElementById('pw-gen')?.addEventListener('click', () => {
  const pw = generatePassword({
    length: parseInt(document.getElementById('pw-length').value),
    upper:  document.getElementById('pw-upper').checked,
    lower:  document.getElementById('pw-lower').checked,
    nums:   document.getElementById('pw-nums').checked,
    syms:   document.getElementById('pw-syms').checked,
  });
  renderGeneratedPassword(pw);
  if (pwInput) {
    pwInput.value = pw;
    const res = analyzePassword(pw);
    renderPasswordStrength(res);
    updateStats(pw.length, `${pw.length} chars`, `${res.entropy} bits`, res.strength[0]);
  }
});

/* ══════════════════════════════════════════════════
   HASH VISUALIZER
══════════════════════════════════════════════════ */
document.getElementById('hash-run')?.addEventListener('click', async () => {
  const input = document.getElementById('hash-input').value;
  setStatus('running');
  const hashes = await hashAll(input);
  renderHashes(hashes);

  if (input.length > 0) {
    const modified  = input.slice(0, -1) + String.fromCharCode((input.charCodeAt(input.length - 1) + 1) % 128);
    const modHashes = await hashAll(modified);
    renderAvalanche(avalancheCompare(hashes.sha256, modHashes.sha256), input, modified);
  }
  updateStats(input.length, '—', '256 bits', 'A+');
  setStatus('done');
});