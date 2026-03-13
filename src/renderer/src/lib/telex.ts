/**
 * Telex Vietnamese input method converter.
 *
 * Rules:
 *   Vowel combos : aa→â  aw→ă  ee→ê  oo→ô  ow→ơ  uw→ư  dd→đ
 *   Tone keys    : s=sắc(1)  f=huyền(2)  r=hỏi(3)  x=ngã(4)  j=nặng(5)  z=bỏ dấu(0)
 *
 * Undo behaviour:
 *   Typing the same modifier twice undoes the combo  (aww → aw,  ass → a)
 */

// ── Tone tables ──────────────────────────────────────────────────────────────
//   index: 0=flat 1=sắc 2=huyền 3=hỏi 4=ngã 5=nặng

const TONE_SETS: Readonly<Record<string, readonly string[]>> = {
  a: ['a', 'á', 'à', 'ả', 'ã', 'ạ'],
  ă: ['ă', 'ắ', 'ằ', 'ẳ', 'ẵ', 'ặ'],
  â: ['â', 'ấ', 'ầ', 'ẩ', 'ẫ', 'ậ'],
  e: ['e', 'é', 'è', 'ẻ', 'ẽ', 'ẹ'],
  ê: ['ê', 'ế', 'ề', 'ể', 'ễ', 'ệ'],
  i: ['i', 'í', 'ì', 'ỉ', 'ĩ', 'ị'],
  o: ['o', 'ó', 'ò', 'ỏ', 'õ', 'ọ'],
  ô: ['ô', 'ố', 'ồ', 'ổ', 'ỗ', 'ộ'],
  ơ: ['ơ', 'ớ', 'ờ', 'ở', 'ỡ', 'ợ'],
  u: ['u', 'ú', 'ù', 'ủ', 'ũ', 'ụ'],
  ư: ['ư', 'ứ', 'ừ', 'ử', 'ữ', 'ự'],
  y: ['y', 'ý', 'ỳ', 'ỷ', 'ỹ', 'ỵ'],
}

// Reverse lookup: lowercased Vietnamese vowel → [baseVowel, toneIndex]
const CHAR_INFO: Readonly<Record<string, [string, number]>> = (() => {
  const m: Record<string, [string, number]> = {}
  for (const [base, tones] of Object.entries(TONE_SETS)) {
    tones.forEach((v, i) => {
      m[v] = [base, i]
    })
  }
  return m
})()

// Two-character raw sequences → combined Vietnamese char (lowercase)
const VOWEL_COMBOS: Readonly<Record<string, string>> = {
  ow: 'ơ',
  uw: 'ư',
  aw: 'ă',
  aa: 'â',
  ee: 'ê',
  oo: 'ô',
  dd: 'đ',
}

// Tone key → tone index
const TONE_KEYS: Readonly<Record<string, number>> = {
  s: 1,
  f: 2,
  r: 3,
  x: 4,
  j: 5,
  z: 0,
}

// Vowels that act as glides at the edges of a vowel cluster
const GLIDE_VOWELS = new Set(['i', 'y', 'u', 'o'])

// ── Helpers ───────────────────────────────────────────────────────────────────

function isVowel(ch: string): boolean {
  return ch.toLowerCase() in CHAR_INFO
}

/**
 * Find the index of the "main vowel" in a word string (the vowel that
 * should receive the tone mark).
 *
 * Algorithm:
 *   1. Locate the last contiguous vowel cluster in the word.
 *   2. Strip leading glide vowels (i/y/u/o) from the cluster.
 *   3. If there is no trailing consonant, also strip trailing glide vowels.
 *   4. The last vowel of the remaining sub-cluster is the main vowel.
 *
 * Examples:  chao→a  ia→a  uô→ô  ươi→ơ  iêu→ê
 */
function findMainVowelIndex(word: string): number {
  const vPos: number[] = []
  for (let k = 0; k < word.length; k++) {
    if (isVowel(word[k])) vPos.push(k)
  }
  if (vPos.length === 0) return -1
  if (vPos.length === 1) return vPos[0]

  // Find the last contiguous vowel cluster
  const lastV = vPos[vPos.length - 1]
  let clusterStart = lastV
  while (clusterStart > 0 && isVowel(word[clusterStart - 1])) clusterStart--

  const cluster = word.slice(clusterStart, lastV + 1)
  const hasTrailingConsonant = lastV < word.length - 1 && !isVowel(word[lastV + 1])

  let lo = 0
  let hi = cluster.length - 1

  // Strip leading glides
  while (lo < hi && GLIDE_VOWELS.has(cluster[lo].toLowerCase())) lo++

  // Strip trailing glides only when the syllable has no final consonant
  if (!hasTrailingConsonant) {
    while (hi > lo && GLIDE_VOWELS.has(cluster[hi].toLowerCase())) hi--
  }

  return clusterStart + hi
}

function applyCase(src: string, refChar: string): string {
  return refChar !== refChar.toLowerCase() ? src.toUpperCase() : src
}

// ── Main export ───────────────────────────────────────────────────────────────

/**
 * Convert a raw Telex key sequence for one word into its Vietnamese equivalent.
 *
 * The function processes the raw buffer from scratch on every keystroke, so
 * calling it with 'chaof' always produces 'chào' regardless of intermediate
 * states. This also naturally handles double-key undo: 'aww' → 'aw'.
 */
export function convertTelex(raw: string): string {
  let result = ''
  let i = 0

  while (i < raw.length) {
    const ch = raw[i]
    const chL = ch.toLowerCase()

    // ── Two-char vowel combo ─────────────────────────────────────────────────
    if (i + 1 < raw.length) {
      const nextCh = raw[i + 1]
      const two = chL + nextCh.toLowerCase()

      if (two in VOWEL_COMBOS) {
        const thirdCh = raw[i + 2] ?? ''

        // Undo: typing the second key again cancels the combo  (aww → aw)
        if (thirdCh.toLowerCase() === nextCh.toLowerCase()) {
          result += ch + nextCh // output the raw pair literally
          i += 3 // consume ch + nextCh + undo-key
          continue
        }

        result += applyCase(VOWEL_COMBOS[two], ch)
        i += 2
        continue
      }
    }

    // ── Tone key ─────────────────────────────────────────────────────────────
    if (chL in TONE_KEYS) {
      const toneIdx = TONE_KEYS[chL]
      const mainPos = findMainVowelIndex(result)

      if (mainPos !== -1) {
        const mainCh = result[mainPos]
        const info = CHAR_INFO[mainCh.toLowerCase()]

        if (info) {
          const [base, currentTone] = info
          // Applying the same tone a second time removes it (toggle to flat)
          const newTone = currentTone === toneIdx ? 0 : toneIdx
          const newVowel = applyCase(TONE_SETS[base][newTone], mainCh)
          result = result.slice(0, mainPos) + newVowel + result.slice(mainPos + 1)
          i++
          continue
        }
      }
      // No vowel in result → treat as a regular character
    }

    // ── Regular character ────────────────────────────────────────────────────
    result += ch
    i++
  }

  return result
}

/** Returns true if the character is a Telex modifier key (tone or vowel combo trigger). */
export function isTelexModifier(ch: string): boolean {
  const l = ch.toLowerCase()
  return l in TONE_KEYS || ['a', 'o', 'u', 'e', 'd', 'w'].includes(l)
}
