// core/password.js — Password Strength & Generator

export function analyzePassword(password) {
  const checks = {
    length:    password.length >= 12,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    numbers:   /[0-9]/.test(password),
    symbols:   /[^A-Za-z0-9]/.test(password),
    noRepeat:  !/(.)\1{2}/.test(password),
    noCommon:  !isCommon(password),
  };

  // Calculate character space
  let pool = 0;
  if (checks.lowercase) pool += 26;
  if (checks.uppercase) pool += 26;
  if (checks.numbers)   pool += 10;
  if (checks.symbols)   pool += 32;
  if (pool === 0) pool = 26;

  const entropy = Math.floor(password.length * Math.log2(pool));
  const crackTime = estimateCrackTime(entropy);

  let strength, color, score;
  if      (entropy < 28) { strength = 'Very Weak';   color = '#ef4444'; score = 10; }
  else if (entropy < 36) { strength = 'Weak';         color = '#f97316'; score = 30; }
  else if (entropy < 60) { strength = 'Reasonable';   color = '#f59e0b'; score = 55; }
  else if (entropy < 128){ strength = 'Strong';        color = '#22c55e'; score = 80; }
  else                   { strength = 'Very Strong';   color = '#3b82f6'; score = 100; }

  return {
    password, entropy, pool, strength, color, score,
    crackTime, checks,
    details: [
      { label: 'Length',        value: password.length,    pass: checks.length },
      { label: 'Uppercase',     value: checks.uppercase ? '✓' : '✗', pass: checks.uppercase },
      { label: 'Lowercase',     value: checks.lowercase ? '✓' : '✗', pass: checks.lowercase },
      { label: 'Numbers',       value: checks.numbers   ? '✓' : '✗', pass: checks.numbers },
      { label: 'Symbols',       value: checks.symbols   ? '✓' : '✗', pass: checks.symbols },
      { label: 'No repeats',    value: checks.noRepeat  ? '✓' : '✗', pass: checks.noRepeat },
      { label: 'Not common',    value: checks.noCommon  ? '✓' : '✗', pass: checks.noCommon },
      { label: 'Entropy',       value: `${entropy} bits`,  pass: entropy >= 60 },
      { label: 'Char pool',     value: `${pool} chars`,    pass: pool >= 62 },
    ]
  };
}

function estimateCrackTime(entropy) {
  // Assume 10 billion guesses/second (modern GPU)
  const guesses = Math.pow(2, entropy);
  const seconds = guesses / 1e10;
  if (seconds < 1)          return 'instantly';
  if (seconds < 60)         return `${Math.round(seconds)} seconds`;
  if (seconds < 3600)       return `${Math.round(seconds/60)} minutes`;
  if (seconds < 86400)      return `${Math.round(seconds/3600)} hours`;
  if (seconds < 31536000)   return `${Math.round(seconds/86400)} days`;
  if (seconds < 3.15e9)     return `${Math.round(seconds/31536000)} years`;
  if (seconds < 3.15e12)    return `${(seconds/3.15e9).toFixed(1)} thousand years`;
  if (seconds < 3.15e15)    return `${(seconds/3.15e12).toFixed(1)} million years`;
  return 'longer than the universe';
}

const COMMON = ['password','123456','qwerty','abc123','letmein','monkey','1234567890','password1','iloveyou','admin','welcome','login','master','dragon','pass'];

function isCommon(pw) {
  return COMMON.includes(pw.toLowerCase());
}

export function generatePassword({ length = 16, upper = true, lower = true, nums = true, syms = true }) {
  const sets = [];
  if (upper) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  if (lower) sets.push('abcdefghijklmnopqrstuvwxyz');
  if (nums)  sets.push('0123456789');
  if (syms)  sets.push('!@#$%^&*()_+-=[]{}|;:,.<>?');

  if (!sets.length) sets.push('abcdefghijklmnopqrstuvwxyz');

  const all = sets.join('');
  let pw = '';

  // Ensure at least one from each set
  for (const set of sets) {
    pw += set[Math.floor(Math.random() * set.length)];
  }

  // Fill remainder
  for (let i = pw.length; i < length; i++) {
    pw += all[Math.floor(Math.random() * all.length)];
  }

  // Shuffle
  return pw.split('').sort(() => Math.random() - 0.5).join('');
}