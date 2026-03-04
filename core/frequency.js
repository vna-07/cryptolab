// core/frequency.js — Letter Frequency Analysis

const ENGLISH_FREQ = {
  a:8.2,b:1.5,c:2.8,d:4.3,e:12.7,f:2.2,g:2.0,h:6.1,i:7.0,j:0.2,k:0.8,l:4.0,
  m:2.4,n:6.7,o:7.5,p:1.9,q:0.1,r:6.0,s:6.3,t:9.1,u:2.8,v:1.0,w:2.4,x:0.2,y:2.0,z:0.1
};

export function analyzeFrequency(text) {
  const counts = {};
  let total = 0;

  for (const ch of text.toLowerCase()) {
    if (ch >= 'a' && ch <= 'z') {
      counts[ch] = (counts[ch] || 0) + 1;
      total++;
    }
  }

  if (total === 0) return { bars: [], total: 0, indexOfCoincidence: 0 };

  const bars = Object.keys(ENGLISH_FREQ).map(letter => ({
    letter: letter.toUpperCase(),
    count: counts[letter] || 0,
    pct: ((counts[letter] || 0) / total * 100).toFixed(1),
    englishPct: ENGLISH_FREQ[letter],
    ratio: ((counts[letter] || 0) / total * 100) / ENGLISH_FREQ[letter]
  }));

  // Sort by frequency desc
  bars.sort((a, b) => b.count - a.count);

  // Index of coincidence
  let ic = 0;
  if (total > 1) {
    let sum = 0;
    for (const c of Object.values(counts)) sum += c * (c - 1);
    ic = sum / (total * (total - 1));
  }

  // Chi-squared test against English
  let chiSq = 0;
  for (const bar of bars) {
    const expected = (bar.englishPct / 100) * total;
    if (expected > 0) chiSq += Math.pow(bar.count - expected, 2) / expected;
  }

  // Most likely shift (for Caesar analysis)
  const likelyShift = findLikelyShift(counts, total);

  return { bars, total, indexOfCoincidence: ic.toFixed(4), chiSquared: chiSq.toFixed(2), likelyShift };
}

function findLikelyShift(counts, total) {
  let bestShift = 0, bestScore = -Infinity;
  const engArr = Object.values(ENGLISH_FREQ);
  for (let s = 0; s < 26; s++) {
    let score = 0;
    for (let i = 0; i < 26; i++) {
      const letter = String.fromCharCode(97 + i);
      const observed = (counts[letter] || 0) / total;
      score += observed * engArr[(i - s + 26) % 26];
    }
    if (score > bestScore) { bestScore = score; bestShift = s; }
  }
  return bestShift;
}

export { ENGLISH_FREQ };