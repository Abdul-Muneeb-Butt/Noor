// Remove Arabic marks (harakat) so we can count the real letters of a word
export const stripDiacritics = (s) => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');

// Some surah texts start verse 1 with the Bismillah. Remove it so it shows once on top.
export function cleanVerse(ayah, surahNumber) {
  const isFirst = ayah.numberInSurah === 1;
  if (isFirst && surahNumber !== 1 && surahNumber !== 9 && stripDiacritics(ayah.text).startsWith('بسم')) {
    return ayah.text.split(' ').slice(4).join(' '); // Bismillah = 4 words
  }
  return ayah.text;
}

export const splitWords = (text) => text.split(/\s+/).filter(Boolean);

// Which word is being recited? We spread the verse time over the words by their letter count.
// fraction = how far the verse audio has played (0 to 1)
export function activeWordIndex(words, fraction) {
  const weights = words.map((w) => {
    const len = stripDiacritics(w).length;
    return len === 0 ? 0 : Math.max(2, len); // pause marks have weight 0
  });
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  let last = 0;
  for (let i = 0; i < words.length; i++) {
    if (weights[i] === 0) continue;
    acc += weights[i];
    last = i;
    if (fraction <= acc / total) return i;
  }
  return last;
}