// ui/charts.js — Chart & data visualization for CryptoLab

/* ══════════════════════════════════════════════════
   FREQUENCY ANALYSIS CHART
══════════════════════════════════════════════════ */
export function renderFrequencyChart(res) {
  const el = document.getElementById('freq-chart');
  if (!res.total) {
    el.innerHTML = '<div class="empty-state">Paste ciphertext and click Analyze</div>';
    return;
  }

  const maxPct = Math.max(
    ...res.bars.map(b => parseFloat(b.pct)),
    ...res.bars.map(b => b.englishPct)
  );

  el.innerHTML = `
    <div style="display:flex;gap:1rem;margin-bottom:.75rem;font-size:.68rem;font-family:var(--font-mono);flex-wrap:wrap">
      <span style="display:flex;align-items:center;gap:.35rem">
        <span style="width:14px;height:5px;background:var(--orange);display:inline-block;border-radius:2px"></span>
        Your text
      </span>
      <span style="display:flex;align-items:center;gap:.35rem">
        <span style="width:14px;height:5px;background:var(--blue);opacity:.45;display:inline-block;border-radius:2px"></span>
        English average
      </span>
    </div>

    <div style="font-size:.7rem;color:var(--text-muted);margin-bottom:.65rem;font-family:var(--font-mono);display:flex;gap:1rem;flex-wrap:wrap">
      <span>IC: <strong style="color:var(--text)">${res.indexOfCoincidence}</strong></span>
      <span>χ²: <strong style="color:var(--text)">${res.chiSquared}</strong></span>
      <span>Likely Caesar shift: <strong style="color:var(--orange)">${res.likelyShift}</strong></span>
      <span>Letters: <strong style="color:var(--text)">${res.total}</strong></span>
    </div>

    ${res.bars.map(b => {
      const textWidth    = maxPct > 0 ? (parseFloat(b.pct)    / maxPct * 100).toFixed(1) : 0;
      const englishWidth = maxPct > 0 ? (b.englishPct         / maxPct * 100).toFixed(1) : 0;
      return `
        <div class="freq-bar-row">
          <span class="freq-letter">${b.letter}</span>
          <div class="freq-bar-wrap" style="position:relative;height:18px">
            <div class="freq-bar-fill english"
              style="width:${englishWidth}%;position:absolute;top:4px;height:10px;border-radius:99px;background:var(--blue);opacity:.4"></div>
            <div class="freq-bar-fill"
              style="width:${textWidth}%;position:absolute;top:4px;height:10px;border-radius:99px;background:var(--orange)"></div>
          </div>
          <span class="freq-pct">${b.pct}%</span>
          <span class="step-note" style="width:2rem;text-align:right">${b.count}</span>
        </div>`;
    }).join('')}`;
}

/* ══════════════════════════════════════════════════
   PASSWORD ENTROPY GAUGE
   A small inline SVG arc gauge shown beside strength
══════════════════════════════════════════════════ */
export function renderEntropyGauge(entropy, color) {
  const el = document.getElementById('pw-entropy-gauge');
  if (!el) return;

  const max = 128;
  const pct = Math.min(entropy / max, 1);
  const r = 28, cx = 36, cy = 36;
  const circumference = Math.PI * r; // half circle
  const dashOffset = circumference * (1 - pct);

  el.innerHTML = `
    <svg width="72" height="44" viewBox="0 0 72 44">
      <path d="M 8 36 A ${r} ${r} 0 0 1 64 36"
        fill="none" stroke="var(--border)" stroke-width="5" stroke-linecap="round"/>
      <path d="M 8 36 A ${r} ${r} 0 0 1 64 36"
        fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"
        stroke-dasharray="${circumference}"
        stroke-dashoffset="${dashOffset}"
        style="transition:stroke-dashoffset .5s ease,stroke .3s"/>
      <text x="36" y="34" text-anchor="middle"
        font-family="var(--font-mono)" font-size="9" fill="var(--text-sub)">${entropy}b</text>
    </svg>`;
}

/* ══════════════════════════════════════════════════
   AES STATE MATRIX (standalone 4×4 hex grid)
══════════════════════════════════════════════════ */
export function renderStateMatrix(containerId, state, prevState = null) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div class="round-grid" style="max-width:160px">
      ${state.map((b, i) => {
        const changed = prevState && b !== prevState[i];
        return `<div class="round-cell ${changed ? 'changed' : ''}">${b.toString(16).padStart(2, '0')}</div>`;
      }).join('')}
    </div>`;
}

/* ══════════════════════════════════════════════════
   MORSE WAVEFORM (canvas-based timing diagram)
══════════════════════════════════════════════════ */
export function renderMorseWaveform(morseStr) {
  const container = document.getElementById('morse-signal');
  if (!container) return;

  // Build timing sequence
  const DOT = 1, DASH = 3, SYM_GAP = 1, LETTER_GAP = 3, WORD_GAP = 7;
  const seq = []; // { high: bool, len: number }

  const tokens = morseStr.trim().split(' ');
  tokens.forEach((tok, ti) => {
    if (tok === '/') {
      seq.push({ high: false, len: WORD_GAP });
      return;
    }
    [...tok].forEach((ch, ci) => {
      seq.push({ high: true, len: ch === '.' ? DOT : DASH });
      if (ci < tok.length - 1) seq.push({ high: false, len: SYM_GAP });
    });
    if (ti < tokens.length - 1 && tokens[ti + 1] !== '/') {
      seq.push({ high: false, len: LETTER_GAP });
    }
  });

  const unit = 10; // px per unit
  const totalW = seq.reduce((s, e) => s + e.len * unit, 0);
  const H = 40, PAD = 8;

  const canvas = document.createElement('canvas');
  canvas.width  = Math.min(totalW, 700);
  canvas.height = H + PAD * 2;
  canvas.style.cssText = 'width:100%;height:auto;display:block';

  const ctx = canvas.getContext('2d');
  const scale = canvas.width / totalW;

  // Background
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-input').trim() || '#f5f0e8';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Waveform
  const orange = getComputedStyle(document.documentElement).getPropertyValue('--orange').trim() || '#f97316';
  ctx.strokeStyle = orange;
  ctx.lineWidth = 2;
  ctx.beginPath();

  let x = 0;
  let prevHigh = false;
  seq.forEach((seg, i) => {
    const w = seg.len * unit * scale;
    const y = seg.high ? PAD : H + PAD;
    if (i === 0) {
      ctx.moveTo(0, y);
    } else if (seg.high !== prevHigh) {
      ctx.lineTo(x, prevHigh ? PAD : H + PAD);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(x + w, y);
    x += w;
    prevHigh = seg.high;
  });
  ctx.stroke();

  // Fill under high segments
  ctx.fillStyle = orange + '22';
  x = 0;
  seq.forEach(seg => {
    const w = seg.len * unit * scale;
    if (seg.high) ctx.fillRect(x, PAD, w, H);
    x += w;
  });

  container.innerHTML = '';
  container.appendChild(canvas);
}