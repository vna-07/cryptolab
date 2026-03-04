// core/caesar.js — Caesar Cipher

export function caesarEncrypt(text, shift) {
  shift = ((shift % 26) + 26) % 26;
  return text.split('').map(ch => shiftChar(ch, shift));
}

export function caesarDecrypt(text, shift) {
  return caesarEncrypt(text, 26 - shift);
}

function shiftChar(ch, shift) {
  if (ch >= 'a' && ch <= 'z') {
    return { in: ch, out: String.fromCharCode(((ch.charCodeAt(0) - 97 + shift) % 26) + 97), shift };
  }
  if (ch >= 'A' && ch <= 'Z') {
    return { in: ch, out: String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65), shift };
  }
  return { in: ch, out: ch, shift: 0 };
}

export function caesarBruteForce(ciphertext) {
  const results = [];
  for (let s = 1; s <= 25; s++) {
    const decoded = caesarEncrypt(ciphertext, 26 - s).map(r => r.out).join('');
    const score = englishScore(decoded);
    results.push({ shift: s, text: decoded, score });
  }
  results.sort((a, b) => b.score - a.score);
  return results;
}

// Simple English letter frequency scoring
function englishScore(text) {
  const freq = { e:12.7,t:9.1,a:8.2,o:7.5,i:7.0,n:6.7,s:6.3,h:6.1,r:6.0,d:4.3,l:4.0,c:2.8,u:2.8,m:2.4,w:2.4,f:2.2,g:2.0,y:2.0,p:1.9,b:1.5,v:1.0,k:0.8,j:0.2,x:0.2,q:0.1,z:0.1 };
  let score = 0;
  const lower = text.toLowerCase();
  for (const ch of lower) {
    if (freq[ch]) score += freq[ch];
  }
  return score;
}