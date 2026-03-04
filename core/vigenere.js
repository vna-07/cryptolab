// core/vigenere.js — Vigenère Cipher

export function vigenereEncrypt(text, keyword) {
  keyword = keyword.toUpperCase().replace(/[^A-Z]/g, '') || 'KEY';
  const steps = [];
  let ki = 0;
  for (const ch of text) {
    if (/[a-zA-Z]/.test(ch)) {
      const upper = ch.toUpperCase();
      const k = keyword[ki % keyword.length];
      const shift = k.charCodeAt(0) - 65;
      const encUpper = String.fromCharCode(((upper.charCodeAt(0) - 65 + shift) % 26) + 65);
      const out = ch === ch.toLowerCase() ? encUpper.toLowerCase() : encUpper;
      steps.push({ in: ch, key: k, shift, out });
      ki++;
    } else {
      steps.push({ in: ch, key: '', shift: 0, out: ch });
    }
  }
  return steps;
}

export function vigenereDecrypt(text, keyword) {
  keyword = keyword.toUpperCase().replace(/[^A-Z]/g, '') || 'KEY';
  const steps = [];
  let ki = 0;
  for (const ch of text) {
    if (/[a-zA-Z]/.test(ch)) {
      const upper = ch.toUpperCase();
      const k = keyword[ki % keyword.length];
      const shift = k.charCodeAt(0) - 65;
      const decUpper = String.fromCharCode(((upper.charCodeAt(0) - 65 - shift + 26) % 26) + 65);
      const out = ch === ch.toLowerCase() ? decUpper.toLowerCase() : decUpper;
      steps.push({ in: ch, key: k, shift, out });
      ki++;
    } else {
      steps.push({ in: ch, key: '', shift: 0, out: ch });
    }
  }
  return steps;
}

// Kasiski-style attack: find likely key length then frequency-attack each column
export function kasiskiAttack(ciphertext) {
  const upper = ciphertext.toUpperCase().replace(/[^A-Z]/g, '');
  if (upper.length < 20) return { error: 'Need at least 20 letters for Kasiski analysis.' };

  // Find repeated trigrams and their distances
  const distances = [];
  for (let i = 0; i < upper.length - 3; i++) {
    const tri = upper.slice(i, i + 3);
    for (let j = i + 3; j < upper.length - 2; j++) {
      if (upper.slice(j, j + 3) === tri) {
        distances.push(j - i);
      }
    }
  }

  // Find likely key length via GCD of distances
  const keyLen = distances.length > 0 ? mostCommonFactor(distances) : guessKeyLen(upper);

  // Split into columns, frequency-analyze each
  const columns = [];
  for (let col = 0; col < keyLen; col++) {
    const colText = [];
    for (let i = col; i < upper.length; i += keyLen) colText.push(upper[i]);
    const shift = bestShift(colText.join(''));
    columns.push({ col, shift, letter: String.fromCharCode(65 + shift) });
  }

  const keyword = columns.map(c => c.letter).join('');
  return { keyLen, keyword, columns };
}

function bestShift(text) {
  const engFreq = [8.2,1.5,2.8,4.3,12.7,2.2,2.0,6.1,7.0,0.2,0.8,4.0,2.4,6.7,7.5,1.9,0.1,6.0,6.3,9.1,2.8,1.0,2.4,0.2,2.0,0.1];
  let best = 0, bestScore = -Infinity;
  for (let s = 0; s < 26; s++) {
    let score = 0;
    const counts = new Array(26).fill(0);
    for (const ch of text) counts[(ch.charCodeAt(0) - 65 + 26 - s) % 26]++;
    const total = text.length;
    for (let i = 0; i < 26; i++) score += (counts[i] / total) * engFreq[i];
    if (score > bestScore) { bestScore = score; best = s; }
  }
  return best;
}

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

function mostCommonFactor(distances) {
  const factors = {};
  for (const d of distances) {
    for (let f = 2; f <= Math.min(d, 20); f++) {
      if (d % f === 0) factors[f] = (factors[f] || 0) + 1;
    }
  }
  let best = 3, bestCount = 0;
  for (const [f, count] of Object.entries(factors)) {
    if (count > bestCount) { bestCount = count; best = parseInt(f); }
  }
  return best;
}

function guessKeyLen(text) {
  // Index of coincidence method
  let bestLen = 3, bestIC = 0;
  for (let len = 2; len <= 10; len++) {
    let totalIC = 0;
    for (let col = 0; col < len; col++) {
      const colText = [];
      for (let i = col; i < text.length; i += len) colText.push(text[i]);
      totalIC += indexOfCoincidence(colText.join(''));
    }
    const avgIC = totalIC / len;
    if (avgIC > bestIC) { bestIC = avgIC; bestLen = len; }
  }
  return bestLen;
}

function indexOfCoincidence(text) {
  const counts = new Array(26).fill(0);
  for (const ch of text) counts[ch.charCodeAt(0) - 65]++;
  const n = text.length;
  if (n < 2) return 0;
  let sum = 0;
  for (const c of counts) sum += c * (c - 1);
  return sum / (n * (n - 1));
}