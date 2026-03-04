// core/xor.js — XOR Cipher

export function xorEncrypt(text, key) {
  if (!key) key = 'key';
  const steps = [];
  for (let i = 0; i < text.length; i++) {
    const msgByte = text.charCodeAt(i);
    const keyByte = key.charCodeAt(i % key.length);
    const outByte = msgByte ^ keyByte;
    steps.push({
      index: i,
      char: text[i],
      keyChar: key[i % key.length],
      msgByte,
      keyByte,
      outByte,
      msgBits: toBinary(msgByte),
      keyBits: toBinary(keyByte),
      outBits: toBinary(outByte),
      outHex: outByte.toString(16).padStart(2, '0')
    });
  }
  return steps;
}

// XOR decrypt is the same operation
export function xorDecrypt(hexStr, key) {
  if (!key) key = 'key';
  const bytes = hexStr.trim().split(/\s+/).map(h => parseInt(h, 16)).filter(b => !isNaN(b));
  const steps = [];
  for (let i = 0; i < bytes.length; i++) {
    const cipherByte = bytes[i];
    const keyByte = key.charCodeAt(i % key.length);
    const outByte = cipherByte ^ keyByte;
    steps.push({
      index: i,
      cipherByte,
      keyChar: key[i % key.length],
      keyByte,
      outByte,
      char: String.fromCharCode(outByte),
      cipherBits: toBinary(cipherByte),
      keyBits: toBinary(keyByte),
      outBits: toBinary(outByte),
    });
  }
  return steps;
}

// Known-plaintext attack: if we know part of plaintext, recover key
export function knownPlaintextAttack(ciphertextHex, knownPlaintext) {
  const bytes = ciphertextHex.trim().split(/\s+/).map(h => parseInt(h, 16)).filter(b => !isNaN(b));
  const recovered = [];
  for (let i = 0; i < Math.min(bytes.length, knownPlaintext.length); i++) {
    const keyByte = bytes[i] ^ knownPlaintext.charCodeAt(i);
    recovered.push({
      index: i,
      cipherByte: bytes[i],
      plainByte: knownPlaintext.charCodeAt(i),
      keyByte,
      keyChar: String.fromCharCode(keyByte)
    });
  }
  const keyStr = recovered.map(r => r.keyChar).join('');
  return { recovered, keyStr };
}

function toBinary(byte) {
  return byte.toString(2).padStart(8, '0');
}