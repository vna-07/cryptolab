// core/morse.js — Morse Code

const MORSE_MAP = {
  'A':'.-','B':'-...','C':'-.-.','D':'-..','E':'.','F':'..-.','G':'--.','H':'....','I':'..','J':'.---','K':'-.-','L':'.-..','M':'--','N':'-.','O':'---','P':'.--.','Q':'--.-','R':'.-.','S':'...','T':'-','U':'..-','V':'...-','W':'.--','X':'-..-','Y':'-.--','Z':'--..',
  '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.',
  '.':'.-.-.-',',':'--..--','?':'..--..','!':'-.-.--','/':'-..-.','(':'-.--.',')':'-.--.-','&':'.-...','=':'-...-','+':'.-.-.','–':'-....-','_':'..--.-','"':'.-..-.','$':'...-..-','@':'.--.-.',
  ' ': '/'
};

const MORSE_REVERSE = Object.fromEntries(Object.entries(MORSE_MAP).map(([k,v]) => [v,k]));

export function morseEncode(text) {
  const steps = [];
  for (const ch of text.toUpperCase()) {
    const code = MORSE_MAP[ch];
    if (code) {
      steps.push({ char: ch === ' ' ? 'SPACE' : ch, morse: code });
    } else {
      steps.push({ char: ch, morse: '?' });
    }
  }
  return steps;
}

export function morseDecode(morse) {
  // Split by word separator (/) and letter separator (space)
  const words = morse.trim().split(/\s*\/\s*/);
  const steps = [];
  for (const word of words) {
    const letters = word.trim().split(/\s+/);
    for (const code of letters) {
      if (!code) continue;
      const ch = MORSE_REVERSE[code];
      steps.push({ morse: code, char: ch || '?' });
    }
    steps.push({ morse: '/', char: ' ' });
  }
  return steps;
}

export function stepsToString(steps) {
  return steps.map(s => s.char === 'SPACE' ? ' ' : s.char).join('');
}

export function stepsToMorse(steps) {
  return steps.map(s => s.morse).join(' ');
}

// Web Audio API morse playback
export function playMorse(morseString) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const dotDur = 0.08; // seconds
  let t = ctx.currentTime + 0.1;

  for (let i = 0; i < morseString.length; i++) {
    const ch = morseString[i];
    if (ch === '.') {
      beep(ctx, t, dotDur); t += dotDur + dotDur * 0.5;
    } else if (ch === '-') {
      beep(ctx, t, dotDur * 3); t += dotDur * 3 + dotDur * 0.5;
    } else if (ch === ' ') {
      // Letter gap already added; check for word gap (/)
      t += dotDur * 2;
    } else if (ch === '/') {
      t += dotDur * 4;
    }
  }
}

function beep(ctx, startTime, duration) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = 600;
  osc.type = 'sine';
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(0.3, startTime + 0.005);
  gain.gain.setValueAtTime(0.3, startTime + duration - 0.005);
  gain.gain.linearRampToValueAtTime(0, startTime + duration);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

export { MORSE_MAP };