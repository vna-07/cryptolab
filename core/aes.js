// core/aes.js — AES-128 (educational implementation with round visualization)

// S-box
const SBOX = [
  0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
  0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
  0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
  0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
  0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
  0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
  0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
  0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
  0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
  0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
  0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
  0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
  0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
  0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
  0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
  0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16
];

const INV_SBOX = new Array(256);
for (let i = 0; i < 256; i++) INV_SBOX[SBOX[i]] = i;

const RCON = [0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36];

function xtime(a) { return ((a << 1) ^ ((a & 0x80) ? 0x1b : 0)) & 0xff; }
function gmul(a, b) {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    const hi = a & 0x80;
    a = (a << 1) & 0xff;
    if (hi) a ^= 0x1b;
    b >>= 1;
  }
  return p;
}

// Expand key to 11 round keys (each 16 bytes)
function keyExpansion(keyBytes) {
  const w = [];
  for (let i = 0; i < 4; i++) {
    w.push([keyBytes[4*i], keyBytes[4*i+1], keyBytes[4*i+2], keyBytes[4*i+3]]);
  }
  for (let i = 4; i < 44; i++) {
    let temp = [...w[i-1]];
    if (i % 4 === 0) {
      temp = [SBOX[temp[1]]^RCON[i/4-1], SBOX[temp[2]], SBOX[temp[3]], SBOX[temp[0]]];
    }
    w.push(w[i-4].map((b, j) => b ^ temp[j]));
  }
  // Build 11 round keys
  const rk = [];
  for (let r = 0; r < 11; r++) {
    const key = [];
    for (let c = 0; c < 4; c++) key.push(...w[r*4+c]);
    rk.push(key);
  }
  return rk;
}

function addRoundKey(state, rk) {
  return state.map((b, i) => b ^ rk[i]);
}

function subBytes(state) {
  return state.map(b => SBOX[b]);
}

function invSubBytes(state) {
  return state.map(b => INV_SBOX[b]);
}

function shiftRows(state) {
  // state is column-major: [col0byte0,col0byte1,...col3byte3]
  // Convert to row-major, shift, convert back
  const m = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      m[r*4+c] = state[c*4+r];
  const shifted = [
    m[0], m[5], m[10], m[15],
    m[4], m[9], m[14], m[3],
    m[8], m[13], m[2], m[7],
    m[12], m[1], m[6], m[11]
  ];
  const out = new Array(16);
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      out[c*4+r] = shifted[r*4+c];
  return out;
}

function invShiftRows(state) {
  const m = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      m[r*4+c] = state[c*4+r];
  const shifted = [
    m[0], m[13], m[10], m[7],
    m[4], m[1], m[14], m[11],
    m[8], m[5], m[2], m[15],
    m[12], m[9], m[6], m[3]
  ];
  const out = new Array(16);
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      out[c*4+r] = shifted[r*4+c];
  return out;
}

function mixColumns(state) {
  const out = new Array(16);
  for (let c = 0; c < 4; c++) {
    const s = state.slice(c*4, c*4+4);
    out[c*4]   = gmul(s[0],2)^gmul(s[1],3)^s[2]^s[3];
    out[c*4+1] = s[0]^gmul(s[1],2)^gmul(s[2],3)^s[3];
    out[c*4+2] = s[0]^s[1]^gmul(s[2],2)^gmul(s[3],3);
    out[c*4+3] = gmul(s[0],3)^s[1]^s[2]^gmul(s[3],2);
  }
  return out;
}

function invMixColumns(state) {
  const out = new Array(16);
  for (let c = 0; c < 4; c++) {
    const s = state.slice(c*4, c*4+4);
    out[c*4]   = gmul(s[0],14)^gmul(s[1],11)^gmul(s[2],13)^gmul(s[3],9);
    out[c*4+1] = gmul(s[0],9)^gmul(s[1],14)^gmul(s[2],11)^gmul(s[3],13);
    out[c*4+2] = gmul(s[0],13)^gmul(s[1],9)^gmul(s[2],14)^gmul(s[3],11);
    out[c*4+3] = gmul(s[0],11)^gmul(s[1],13)^gmul(s[2],9)^gmul(s[3],14);
  }
  return out;
}

function stringToBytes(str, len = 16) {
  const bytes = new Array(len).fill(0);
  for (let i = 0; i < Math.min(str.length, len); i++) bytes[i] = str.charCodeAt(i) & 0xff;
  return bytes;
}

function bytesToHex(bytes) {
  return bytes.map(b => b.toString(16).padStart(2,'0')).join(' ');
}

export function aesEncrypt(text, keyStr) {
  const rounds = [];
  const keyBytes = stringToBytes(keyStr, 16);
  const rk = keyExpansion(keyBytes);

  // Pad/truncate text to 16 bytes
  let state = stringToBytes(text, 16);
  rounds.push({ label: 'Initial State', state: [...state], description: 'Plaintext loaded into 4×4 state matrix' });

  state = addRoundKey(state, rk[0]);
  rounds.push({ label: 'AddRoundKey (Initial)', state: [...state], description: 'XOR with round key 0' });

  for (let r = 1; r <= 10; r++) {
    const prev = [...state];
    state = subBytes(state);
    const afterSub = [...state];
    state = shiftRows(state);
    const afterShift = [...state];
    if (r < 10) {
      state = mixColumns(state);
    }
    state = addRoundKey(state, rk[r]);
    rounds.push({
      label: `Round ${r}`,
      state: [...state],
      afterSub,
      afterShift,
      description: r < 10
        ? 'SubBytes → ShiftRows → MixColumns → AddRoundKey'
        : 'SubBytes → ShiftRows → AddRoundKey (no MixColumns)'
    });
  }

  return {
    ciphertext: bytesToHex(state),
    rounds,
    stateBytes: state
  };
}

export function aesDecrypt(hexStr, keyStr) {
  const keyBytes = stringToBytes(keyStr, 16);
  const rk = keyExpansion(keyBytes);
  let state = hexStr.trim().split(/\s+/).map(h => parseInt(h,16)).filter(b => !isNaN(b)).slice(0,16);
  if (state.length < 16) state = [...state, ...new Array(16-state.length).fill(0)];

  const rounds = [];
  rounds.push({ label: 'Ciphertext Input', state: [...state], description: 'Ciphertext loaded into state matrix' });

  state = addRoundKey(state, rk[10]);
  rounds.push({ label: 'AddRoundKey (Round 10)', state: [...state], description: 'XOR with final round key' });

  for (let r = 9; r >= 0; r--) {
    state = invShiftRows(state);
    state = invSubBytes(state);
    state = addRoundKey(state, rk[r]);
    if (r > 0) state = invMixColumns(state);
    rounds.push({
      label: `Inv Round ${10-r}`,
      state: [...state],
      description: r > 0
        ? 'InvShiftRows → InvSubBytes → AddRoundKey → InvMixColumns'
        : 'InvShiftRows → InvSubBytes → AddRoundKey'
    });
  }

  const text = state.map(b => b >= 32 && b < 127 ? String.fromCharCode(b) : '.').join('');
  return { plaintext: text, rounds };
}