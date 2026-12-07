export const normalizeWord = value => value.normalize('NFC').trim().toLocaleLowerCase('de');
export const PACK_SIZE = 20;

// Resolve membership against the device collection, preserving custom definitions.
export function buildPacks(words, definitions) {
  const available = new Map(words.map(entry => [normalizeWord(entry.word), entry]));
  const assigned = new Set();
  const packs = definitions.map(pack => {
    const entries = pack.words.flatMap(word => {
      const key = normalizeWord(word);
      if (!available.has(key) || assigned.has(key)) return [];
      assigned.add(key);
      return [available.get(key)];
    });
    return { id: pack.id, title: pack.title, words: entries };
  }).filter(pack => pack.words.length);
  const extra = words.filter(entry => !assigned.has(normalizeWord(entry.word)));
  for (let index = 0; index < extra.length; index += PACK_SIZE) {
    packs.push({ id: `eigene-${index / PACK_SIZE + 1}`, title: `Eigene Wörter · ${index / PACK_SIZE + 1}`, words: extra.slice(index, index + PACK_SIZE) });
  }
  return packs;
}

export function pickWord(words, previous = '', random = Math.random) {
  if (!words.length) throw new Error('Diese Packung enthält keine Wörter.');
  const candidates = words.filter(entry => normalizeWord(entry.word) !== normalizeWord(previous));
  const pool = candidates.length ? candidates : words;
  return pool[Math.floor(random() * pool.length)];
}

