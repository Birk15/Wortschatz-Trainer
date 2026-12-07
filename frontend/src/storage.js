const KEY = 'wortschatz.collection.v1';
const normalize = value => value.normalize('NFC').trim().toLocaleLowerCase('de');

function text(value, maximum) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maximum) {
    throw new Error(`Bitte verwende ausgefüllte Textfelder mit höchstens ${maximum} Zeichen.`);
  }
  return value.trim().normalize('NFC');
}

export function validateEntry(entry) {
  if (!entry || typeof entry !== 'object') throw new Error('Ungültiger Eintrag.');
  return { word: text(entry.word, 100), definition: text(entry.definition, 2000) };
}

export function validateCollection(value) {
  if (!value || !Array.isArray(value.words)) {
    throw new Error('Die JSON-Sicherung muss die Liste „words“ enthalten.');
  }
  const words = value.words.map(validateEntry);
  if (new Set(words.map(entry => normalize(entry.word))).size !== words.length) {
    throw new Error('Die JSON-Sicherung enthält doppelte Wörter.');
  }
  // Old backups remain importable; removed fields are deliberately ignored.
  return { words };
}

export function createCollectionStore(storage, seed, wordsRevision = null, additions = []) {
  function read() {
    const raw = storage.getItem(KEY);
    if (raw === null) return validateCollection(seed);
    let stored;
    let collection;
    try {
      stored = JSON.parse(raw);
      collection = validateCollection(stored);
    } catch (cause) {
      throw new Error('Die gespeicherte Sammlung konnte nicht gelesen werden. Deine Daten wurden nicht überschrieben.', { cause });
    }
    const replaceWords = wordsRevision !== null && stored.wordsRevision !== wordsRevision;
    if (replaceWords) collection.words = validateCollection(seed).words;
    const known = new Set(collection.words.map(entry => normalize(entry.word)));
    const missing = additions.map(validateEntry).filter(entry => !known.has(normalize(entry.word)));
    collection.words.push(...missing);
    // Keep the existing word revision: grouping must not reset personal words.
    if (replaceWords || missing.length || Object.hasOwn(stored, 'synonyms')) write(collection);
    return collection;
  }

  function write(collection) {
    try { storage.setItem(KEY, JSON.stringify({ ...collection, ...(wordsRevision === null ? {} : { wordsRevision }) })); }
    catch (cause) { throw new Error('Speichern auf diesem Gerät nicht möglich. Bitte prüfe den freien Speicher und die Safari-Einstellungen.', { cause }); }
  }

  return {
    read,
    add(value) {
      const entry = validateEntry(value);
      const collection = read();
      if (collection.words.some(item => normalize(item.word) === normalize(entry.word))) {
        throw new Error('Dieses Wort ist bereits vorhanden.');
      }
      collection.words.push(entry);
      write(collection);
      return entry;
    },
    import(value) {
      const incoming = validateCollection(value);
      const collection = read();
      const known = new Set(collection.words.map(entry => normalize(entry.word)));
      const additions = incoming.words.filter(entry => !known.has(normalize(entry.word)));
      collection.words.push(...additions);
      write(collection);
      return additions.length;
    },
  };
}
