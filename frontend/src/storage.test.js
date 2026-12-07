import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCollectionStore } from './storage.js';

const seed = { words: [{ word: 'präzise', definition: 'Genau' }] };
function memory() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test('new words persist and duplicates are rejected', () => {
  const storage = memory();
  const store = createCollectionStore(storage, seed);
  store.add({ word: ' mutig ', definition: 'Tapfer' });
  assert.equal(createCollectionStore(storage, seed).read().words[1].word, 'mutig');
  assert.equal(seed.words.length, 1);
  assert.throws(() => store.add({ word: 'MUTIG', definition: 'Tapfer' }), /bereits/);
});

test('invalid words and storage failures never claim success', () => {
  const store = createCollectionStore(memory(), seed);
  for (const word of ['', ' ', 'x'.repeat(101)]) {
    assert.throws(() => store.add({ word, definition: 'Test' }));
  }
  assert.throws(() => store.add({ word: 'neu', definition: '' }));
  const unavailable = createCollectionStore({ getItem: () => null, setItem: () => { throw new Error('Quota'); } }, seed);
  assert.throws(() => unavailable.add({ word: 'neu', definition: 'Test' }), /Speichern/);
});

test('word-only and legacy backups import without losing existing definitions', () => {
  const store = createCollectionStore(memory(), seed);
  const backup = { words: [{ word: 'präzise', definition: 'Changed' }, { word: 'neu', definition: 'Test' }], synonyms: 'ignored legacy field' };
  assert.equal(store.import(backup), 1);
  assert.equal(store.read().words[0].definition, 'Genau');
  assert.equal(store.import({ words: backup.words }), 0);
  assert.deepEqual(Object.keys(store.read()), ['words']);
  const before = store.read();
  assert.throws(() => store.import({ words: [{ word: '', definition: 'Bad' }] }));
  assert.deepEqual(store.read(), before);
});

test('legacy storage loses synonyms but retains every personal word and revision', () => {
  const storage = memory();
  const words = [...seed.words, { word: 'persönlich', definition: 'Mein Eintrag' }];
  storage.setItem('wortschatz.collection.v1', JSON.stringify({ words, synonyms: [{ word: 'alt', synonyms: ['früher'] }], wordsRevision: '2026-10-03' }));
  const store = createCollectionStore(storage, seed, '2026-10-03');
  assert.deepEqual(store.read(), { words });
  const persisted = JSON.parse(storage.getItem('wortschatz.collection.v1'));
  assert.equal('synonyms' in persisted, false);
  assert.equal(persisted.wordsRevision, '2026-10-03');
  assert.deepEqual(createCollectionStore(storage, seed, '2026-10-03').read().words, words);
});

test('corrupt data and failed migrations leave previous storage intact', () => {
  let writes = 0;
  const store = createCollectionStore({ getItem: () => '{broken', setItem: () => { writes++; } }, seed);
  assert.throws(() => store.read(), /nicht gelesen/);
  assert.equal(writes, 0);
  const raw = JSON.stringify({ ...seed, synonyms: [] });
  const unavailable = createCollectionStore({ getItem: () => raw, setItem: () => { throw new Error('Quota'); } }, seed, '2026-10-03');
  assert.throws(() => unavailable.read(), /Speichern/);
});

test('historical explicit word replacement still applies only once', () => {
  const storage = memory();
  createCollectionStore(storage, seed).add({ word: 'alt', definition: 'Alt' });
  const newSeed = { words: [{ word: 'katalogisieren', definition: 'Geordnet erfassen' }] };
  const store = createCollectionStore(storage, newSeed, '2026-10-03');
  assert.deepEqual(store.read(), newSeed);
  store.add({ word: 'später', definition: 'Nach dem Wechsel' });
  assert.equal(createCollectionStore(storage, newSeed, '2026-10-03').read().words.length, 2);
});

test('new supplied words reach existing collections without replacing personal definitions', () => {
  const storage = memory();
  const old = createCollectionStore(storage, seed, '2026-10-03');
  old.add({ word: 'Antlitz', definition: 'Meine Erklärung' });
  old.add({ word: 'persönlich', definition: 'Eigener Eintrag' });
  const additions = [{ word: 'Antlitz', definition: 'Gesicht' }, { word: 'obsolet', definition: 'Veraltet' }];
  const updated = createCollectionStore(storage, seed, '2026-10-03', additions);
  const result = updated.read();
  assert.equal(result.words.length, 4);
  assert.equal(result.words.find(entry => entry.word === 'Antlitz').definition, 'Meine Erklärung');
  assert.ok(result.words.some(entry => entry.word === 'persönlich'));
  assert.ok(result.words.some(entry => entry.word === 'obsolet'));
  assert.deepEqual(updated.read(), result);
});
