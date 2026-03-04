// ui/render.js — All DOM rendering functions for CryptoLab

/* ══════════════════════════════════════════════════
   CAESAR
══════════════════════════════════════════════════ */
export function renderCaesarSteps(steps) {
  const el = document.getElementById('caesar-steps');
  const filtered = steps.filter(s => /[a-zA-Z]/.test(s.in)).slice(0, 20);
  if (!filtered.length) {
    el.innerHTML = '<div class="empty-state">No alphabetic characters to show</div>';
    return;
  }
  el.innerHTML = filtered.map((s, i) => `
    <div class="step-row" style="animation-delay:${i * 0.02}s">
      <span class="step-char">${s.in}</span>
      <span class="step-arrow">+${s.shift}→</span>
      <span class="step-out">${s.out}</span>
      <span class="step-note">ASCII ${s.in.charCodeAt(0)} → ${s.out.charCodeAt(0)}</span>
    </div>
  `).join('') + (steps.length > 20
    ? `<div class="step-note" style="padding:.3rem .5rem">…and ${steps.length - 20} more characters</div>`
    : '');
}

export function renderCaesarAttack(results) {
  const el = document.getElementById('caesar-attack-out');
  el.innerHTML =
    '<div style="font-size:.68rem;font-weight:700;color:var(--text-muted);margin-bottom:.3rem">TOP RESULTS</div>' +
    results.slice(0, 6).map((r, i) => `
      <div class="attack-row ${i === 0 ? 'best' : ''}">
        <span>Shift ${r.shift}</span>
        <span style="flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${r.text.slice(0, 40)}</span>
        <span style="color:var(--text-muted)">${r.score.toFixed(0)}</span>
      </div>
    `).join('');
}

/* ══════════════════════════════════════════════════
   VIGENÈRE
══════════════════════════════════════════════════ */
export function renderVigenereSteps(steps) {
  const el = document.getElementById('vig-steps');
  const letters = steps.filter(s => /[a-zA-Z]/.test(s.in)).slice(0, 15);
  if (!letters.length) {
    el.innerHTML = '<div class="empty-state">No alphabetic characters</div>';
    return;
  }
  el.innerHTML = `
    <div style="font-family:var(--font-mono);font-size:.72rem;margin-bottom:.5rem;color:var(--text-muted)">
      Showing first ${letters.length} letter transformations
    </div>` +
    letters.map((s, i) => `
      <div class="step-row" style="animation-delay:${i * 0.03}s">
        <span class="step-char">${s.in}</span>
        <span class="step-arrow">key:${s.key}(+${s.shift})→</span>
        <span class="step-out">${s.out}</span>
      </div>
    `).join('');
}

export function renderKasiskiResult(res) {
  const el = document.getElementById('vig-attack-out');
  if (res.error) {
    el.innerHTML = `<div class="step-note" style="color:var(--red)">${res.error}</div>`;
    return;
  }
  el.innerHTML = `
    <div class="rsa-step"><strong>Estimated Key Length:</strong> ${res.keyLen}</div>
    <div class="rsa-step"><strong>Likely Keyword:</strong> <span style="color:var(--orange)">${res.keyword}</span></div>
    <div class="rsa-step">${res.columns.map(c => `Col ${c.col + 1}: shift ${c.shift} → <strong>${c.letter}</strong>`).join(' · ')}</div>`;
}

/* ══════════════════════════════════════════════════
   XOR
══════════════════════════════════════════════════ */
export function renderXorBits(steps, isDecrypt = false) {
  const el = document.getElementById('xor-steps');
  if (!steps.length) {
    el.innerHTML = '<div class="empty-state">Enter text to see XOR bit operations</div>';
    return;
  }
  el.innerHTML = steps.map(s => `
    <div class="bit-row">
      <span class="bit-label">${isDecrypt ? 'CT' : s.char}</span>
      <span class="bit-val msg">${isDecrypt ? s.cipherBits : s.msgBits}</span>
      <span class="bit-label">⊕</span>
      <span class="bit-val key">${s.keyBits}</span>
      <span class="bit-label">=</span>
      <span class="bit-val out">${s.outBits}</span>
    </div>
  `).join('') + '<div class="step-note" style="padding:.3rem .5rem">Showing first 4 bytes</div>';
}

export function renderXorAttack(res) {
  const el = document.getElementById('xor-steps');
  el.innerHTML = `
    <div class="rsa-step"><strong>Recovered Key:</strong> <span style="color:var(--orange)">${res.keyStr}</span></div>` +
    res.recovered.slice(0, 8).map(r => `
      <div class="step-row">
        <span class="step-char">${r.cipherByte.toString(16).padStart(2, '0')}</span>
        <span class="step-arrow">⊕ ${r.plainByte.toString(16).padStart(2, '0')} →</span>
        <span class="step-out">${r.keyChar}</span>
        <span class="step-note">0x${r.keyByte.toString(16).padStart(2,'0')}</span>
      </div>
    `).join('');
}

/* ══════════════════════════════════════════════════
   MORSE
══════════════════════════════════════════════════ */
export function renderMorseSignal(morse) {
  const el = document.getElementById('morse-signal');
  if (!morse.trim()) {
    el.innerHTML = '<div class="empty-state">No signal to display</div>';
    return;
  }
  const chunks = morse.split(' ').slice(0, 60);
  let html = '<div class="morse-signal-wrap">';
  for (const chunk of chunks) {
    if (chunk === '/') { html += '<span class="morse-word-gap"></span>'; continue; }
    for (const ch of chunk) {
      if (ch === '.') html += '<span class="morse-dot"></span>';
      else if (ch === '-') html += '<span class="morse-dash"></span>';
    }
    html += '<span class="morse-gap"></span>';
  }
  html += '</div>';
  el.innerHTML = html;
}

export function renderMorseReference(MORSE_MAP) {
  const el = document.getElementById('morse-ref');
  if (!el) return;
  el.innerHTML = Object.entries(MORSE_MAP)
    .filter(([k]) => k.length === 1 && k !== ' ')
    .map(([k, v]) => `<div class="morse-ref-item"><strong>${k}</strong> ${v}</div>`)
    .join('');
}

/* ══════════════════════════════════════════════════
   AES
══════════════════════════════════════════════════ */
export function renderAesRounds(rounds) {
  const el = document.getElementById('aes-rounds');
  el.innerHTML = rounds.map((r, i) => `
    <div class="round-card" style="animation-delay:${i * 0.04}s">
      <div class="round-title">${r.label}</div>
      <div style="font-size:.65rem;color:var(--text-muted);margin-bottom:.35rem">${r.description}</div>
      <div class="round-grid">
        ${r.state.map((b, j) => {
          const prev = i > 0 ? rounds[i - 1].state[j] : null;
          const changed = prev !== null && b !== prev;
          return `<div class="round-cell ${changed ? 'changed' : ''}">${b.toString(16).padStart(2, '0')}</div>`;
        }).join('')}
      </div>
    </div>
  `).join('');
}

/* ══════════════════════════════════════════════════
   RSA
══════════════════════════════════════════════════ */
export function renderRsaKeys(steps) {
  const el = document.getElementById('rsa-keys');
  el.innerHTML = `
    <div class="rsa-key-box">
      ${steps.map(s => `
        <div>
          <span class="rsa-key-label">${s.label}: </span>
          <span class="rsa-key-val">${s.value}</span>
        </div>
      `).join('')}
    </div>`;
}

export function renderRsaSteps(steps) {
  const el = document.getElementById('rsa-steps');
  el.innerHTML = steps.map((s, i) => `
    <div class="rsa-step" style="animation-delay:${i * 0.05}s">
      <strong>${s.label}:</strong> ${s.value}
      ${s.desc ? `<div style="font-size:.67rem;color:var(--text-muted);margin-top:.1rem">${s.desc}</div>` : ''}
    </div>
  `).join('');
}

export function renderRsaError(msg) {
  const el = document.getElementById('rsa-keys');
  if (el) el.innerHTML = `<div class="step-note" style="color:var(--red)">${msg}</div>`;
}

/* ══════════════════════════════════════════════════
   HASH
══════════════════════════════════════════════════ */
export function renderHashes(hashes) {
  const el = document.getElementById('hash-out');
  el.innerHTML = `
    <div class="hash-row">
      <div class="hash-algo">MD5 <span style="color:var(--red);font-size:.6rem">(broken — avoid)</span></div>
      <div class="hash-val">${hashes.md5}</div>
    </div>
    <div class="hash-row">
      <div class="hash-algo">SHA-1 <span style="color:var(--amber);font-size:.6rem">(deprecated)</span></div>
      <div class="hash-val">${hashes.sha1}</div>
    </div>
    <div class="hash-row">
      <div class="hash-algo">SHA-256 <span style="color:var(--green);font-size:.6rem">(recommended)</span></div>
      <div class="hash-val">${hashes.sha256}</div>
    </div>`;
}

export function renderAvalanche(av, original, modified) {
  const el = document.getElementById('hash-avalanche');
  el.innerHTML = `
    <div style="font-size:.72rem;color:var(--text-muted);margin-bottom:.5rem;font-family:var(--font-mono)">
      Changing <strong style="color:var(--text)">"${escHtml(original)}"</strong> →
      <strong style="color:var(--text)">"${escHtml(modified)}"</strong>
      flips <strong style="color:var(--orange)">${av.changed}/${av.total} bits (${av.pct}%)</strong> of SHA-256
    </div>
    <div class="avalanche-row">
      ${av.diff.map((c, i) =>
        `<div class="av-bit ${c ? 'changed' : 'same'}" title="Bit ${i}: ${c ? 'flipped' : 'same'}" style="animation-delay:${i * 0.003}s"></div>`
      ).join('')}
    </div>
    <div style="font-size:.65rem;color:var(--text-muted);margin-top:.5rem">
      🟠 Orange = flipped &nbsp;·&nbsp; ⬜ Grey = unchanged
    </div>`;
}

/* ══════════════════════════════════════════════════
   PASSWORD
══════════════════════════════════════════════════ */
export function renderPasswordStrength(res) {
  const el = document.getElementById('pw-result');
  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.4rem">
      <span style="font-size:.85rem;font-weight:700;color:${res.color}">${res.strength}</span>
      <span style="font-family:var(--font-mono);font-size:.72rem;color:var(--text-muted)">${res.entropy} bits · pool: ${res.pool}</span>
    </div>
    <div class="strength-bar-wrap">
      <div class="strength-bar-fill" style="width:${res.score}%;background:${res.color}"></div>
    </div>
    <div style="font-size:.72rem;color:var(--text-muted);margin:.35rem 0 .65rem">
      Estimated crack time: <strong style="color:var(--text)">${res.crackTime}</strong>
    </div>
    <div class="strength-details">
      ${res.details.map(d => `
        <div class="strength-item">
          <span>${d.label}</span>
          <span style="color:${d.pass ? 'var(--green)' : 'var(--red)'}">${d.value}</span>
        </div>
      `).join('')}
    </div>`;
}

export function renderGeneratedPassword(pw) {
  const el = document.getElementById('pw-gen-out');
  el.innerHTML = `
    <div class="pw-gen-result">
      <span>${pw}</span>
      <button class="run-btn secondary"
        style="padding:.2rem .5rem;font-size:.68rem;flex-shrink:0"
        onclick="navigator.clipboard.writeText(${JSON.stringify(pw)})">Copy</button>
    </div>`;
}

/* ══════════════════════════════════════════════════
   SHARED UTILITIES
══════════════════════════════════════════════════ */
export function setStatus(s) {
  const chip = document.getElementById('chip-status');
  if (!chip) return;
  chip.textContent = s;
  chip.style.borderColor = s === 'running' ? 'var(--orange)' : s === 'done' ? 'var(--green)' : 'var(--border)';
  chip.style.color       = s === 'running' ? 'var(--orange)' : s === 'done' ? 'var(--green)' : 'var(--text-dim)';
}

export function updateStats(chars, key, entropy, security) {
  document.getElementById('stat-chars').textContent    = chars    ?? '0';
  document.getElementById('stat-key').textContent      = key      ?? '—';
  document.getElementById('stat-entropy').textContent  = entropy  ?? '—';
  document.getElementById('stat-security').textContent = security ?? '—';
}

export function copyText(id) {
  const el = document.getElementById(id);
  if (!el) return;
  navigator.clipboard.writeText(el.value).catch(() => {
    el.select();
    document.execCommand('copy');
  });
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}