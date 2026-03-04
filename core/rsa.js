// core/rsa.js — RSA Encryption (educational, small primes)

function gcd(a, b) {
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

function modPow(base, exp, mod) {
  // BigInt-based modular exponentiation
  base = BigInt(base); exp = BigInt(exp); mod = BigInt(mod);
  if (mod === 1n) return 0n;
  let result = 1n;
  base = base % mod;
  while (exp > 0n) {
    if (exp % 2n === 1n) result = (result * base) % mod;
    exp = exp / 2n;
    base = (base * base) % mod;
  }
  return result;
}

function modInverse(e, phi) {
  // Extended Euclidean algorithm
  let [old_r, r] = [BigInt(e), BigInt(phi)];
  let [old_s, s] = [1n, 0n];
  while (r !== 0n) {
    const q = old_r / r;
    [old_r, r] = [r, old_r - q * r];
    [old_s, s] = [s, old_s - q * s];
  }
  if (old_s < 0n) old_s += BigInt(phi);
  return old_s;
}

function isPrime(n) {
  if (n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

export function generateRSAKeys(p, q) {
  const steps = [];

  if (!isPrime(p)) return { error: `${p} is not prime` };
  if (!isPrime(q)) return { error: `${q} is not prime` };
  if (p === q) return { error: 'p and q must be different primes' };

  const n = p * q;
  steps.push({ label: 'n = p × q', value: `${p} × ${q} = ${n}`, desc: 'Modulus — product of the two primes' });

  const phi = (p - 1) * (q - 1);
  steps.push({ label: 'φ(n) = (p−1)(q−1)', value: `${p-1} × ${q-1} = ${phi}`, desc: 'Euler\'s totient — number of integers coprime with n' });

  // Find e: 1 < e < phi, gcd(e, phi) = 1
  let e = 65537;
  if (e >= phi || gcd(e, phi) !== 1) {
    e = 3;
    while (e < phi && gcd(e, phi) !== 1) e += 2;
  }
  steps.push({ label: 'e (public exponent)', value: `${e}`, desc: `Chosen so gcd(e, φ(n)) = 1. Common choice: 65537` });

  const d = Number(modInverse(e, phi));
  steps.push({ label: 'd = e⁻¹ mod φ(n)', value: `${d}`, desc: 'Private exponent — modular inverse of e' });
  steps.push({ label: 'Public Key', value: `(e=${e}, n=${n})`, desc: 'Share this freely' });
  steps.push({ label: 'Private Key', value: `(d=${d}, n=${n})`, desc: 'Keep this secret!' });

  return { p, q, n, phi, e, d, steps };
}

export function rsaEncrypt(message, e, n) {
  const steps = [];
  const results = [];

  for (let i = 0; i < Math.min(message.length, 8); i++) {
    const m = message.charCodeAt(i);
    if (m >= n) {
      results.push({ char: message[i], m, c: null, error: `m (${m}) ≥ n (${n}) — use larger primes` });
      continue;
    }
    const c = Number(modPow(m, e, n));
    steps.push({ label: `'${message[i]}'`, value: `${m}^${e} mod ${n} = ${c}`, m, e, n, c });
    results.push({ char: message[i], m, c });
  }

  const cipherArr = results.filter(r => r.c !== null).map(r => r.c);
  return { cipherArr, steps, cipherStr: cipherArr.join(' ') };
}

export function rsaDecrypt(cipherStr, d, n) {
  const cipherArr = cipherStr.trim().split(/\s+/).map(Number).filter(x => !isNaN(x));
  const steps = [];
  const results = [];

  for (const c of cipherArr) {
    const m = Number(modPow(c, d, n));
    const char = m >= 32 && m < 127 ? String.fromCharCode(m) : '?';
    steps.push({ label: `c=${c}`, value: `${c}^${d} mod ${n} = ${m} ('${char}')`, c, d, n, m });
    results.push({ c, m, char });
  }

  return { plaintext: results.map(r => r.char).join(''), steps };
}

// Factoring attack — trial division (only works for small n)
export function factorAttack(n) {
  const steps = [];
  steps.push({ label: 'Target', value: `n = ${n}`, desc: 'Attempting to factor n into p and q' });

  if (n < 4) return { steps, error: 'n too small' };

  for (let i = 2; i <= Math.sqrt(n) + 1; i++) {
    steps.push({ label: `Try ${i}`, value: `${n} % ${i} = ${n % i}`, desc: n % i === 0 ? '✓ Found factor!' : 'Not a factor' });
    if (n % i === 0) {
      const p = i, q = n / i;
      steps.push({ label: 'Factored!', value: `${n} = ${p} × ${q}`, desc: 'Private key can now be computed' });
      const phi = (p-1)*(q-1);
      return { steps, p, q, phi, success: true };
    }
    if (steps.length > 30) {
      steps.push({ label: '...', value: 'Too many steps to display', desc: 'Use small primes for demo' });
      break;
    }
  }

  return { steps, success: false, error: 'Could not factor in reasonable time' };
}