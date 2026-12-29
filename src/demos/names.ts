/** Name cleaning, ported from norm.py in the Amazon ML Challenge repository and shortened. */

const LEGAL = new Set(
  'llc inc ltd limited private pvt corp corporation co company llp plc lp the and of incorporated sarl sas sa gmbh ag bv'.split(' '),
);
const LEGAL_SKELETON = new Set(['prvt', 'lmtd', 'lmt', 'ltd', 'llp', 'kmpn', 'prvtl']);

// All nine Indic blocks share one layout, so a single table of offsets covers them.
const VOWELS: Record<number, string> = {
  0x05: 'a', 0x06: 'a', 0x07: 'i', 0x08: 'i', 0x09: 'u', 0x0a: 'u', 0x0b: 'ri', 0x0e: 'e', 0x0f: 'e', 0x10: 'ai',
  0x12: 'o', 0x13: 'o', 0x14: 'au',
};
const SIGNS: Record<number, string> = {
  0x3e: 'a', 0x3f: 'i', 0x40: 'i', 0x41: 'u', 0x42: 'u', 0x43: 'ri', 0x46: 'e', 0x47: 'e', 0x48: 'ai', 0x49: 'o',
  0x4a: 'o', 0x4b: 'o', 0x4c: 'au',
};
const CONSONANTS =
  'k kh g gh ng ch chh j jh ny t th d dh n t th d dh n n p ph b bh m y r r l l l v sh sh s h'.split(' ');

export function transliterate(s: string) {
  let out = '';
  let open = false; // last letter still carries its built-in "a"
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (c < 0x900 || c > 0xd7f) {
      out += ch;
      open = false;
      continue;
    }
    const o = c & 0x7f;
    if (o >= 0x15 && o <= 0x39) {
      out += CONSONANTS[o - 0x15] + 'a';
      open = true;
    } else if (VOWELS[o]) {
      out += VOWELS[o];
      open = false;
    } else if (SIGNS[o] || o === 0x4d) {
      if (open) out = out.slice(0, -1);
      out += SIGNS[o] ?? '';
      open = false;
    } else if (o === 0x02 || o === 0x01) {
      out += 'n';
      open = false;
    }
  }
  return out;
}

const RULES: [string, string][] = [
  ['ph', 'f'], ['kh', 'k'], ['gh', 'g'], ['bh', 'b'], ['dh', 'd'], ['th', 't'], ['jh', 'j'], ['sh', 's'], ['ch', 'k'],
  ['ck', 'k'], ['qu', 'k'], ['x', 'ks'], ['c', 'k'], ['q', 'k'], ['w', 'v'], ['z', 'j'], ['g', 'j'],
];

/** The consonants that are left once spelling habits are ironed out: "Mysore" and "Mysuru" both give "msr". */
export function skeleton(token: string) {
  for (const [a, b] of RULES) token = token.replaceAll(a, b);
  return token.replace(/[aeiouyh]/g, '').replace(/(.)\1+/g, '$1');
}

export function clean(raw: string) {
  const s = transliterate(raw)
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replaceAll('&', ' and ')
    .replace(/['.]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim();
  const all = s.split(/\s+/).filter(Boolean);
  const core = all.filter((t) => !LEGAL.has(t) && !LEGAL_SKELETON.has(skeleton(t)));
  return core.length ? core : all;
}

const grams = (s: string) => {
  const p = `  ${s} `;
  return Array.from({ length: Math.max(0, p.length - 2) }, (_, i) => p.slice(i, i + 3));
};
function dice(a: string[], b: string[]) {
  if (!a.length || !b.length) return 0;
  const left = [...b];
  let hit = 0;
  for (const g of a) {
    const i = left.indexOf(g);
    if (i >= 0) {
      hit++;
      left.splice(i, 1);
    }
  }
  return (2 * hit) / (a.length + b.length);
}

export function similarity(a: string[], b: string[]) {
  const letters = dice(grams(a.join(' ')), grams(b.join(' ')));
  const sound = dice(a.flatMap((t) => grams(skeleton(t))), b.flatMap((t) => grams(skeleton(t))));
  return 0.45 * letters + 0.55 * sound;
}
