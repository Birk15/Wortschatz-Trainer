import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPacks, pickWord } from './packs.js';

const readJson = name => JSON.parse(readFileSync(new URL(`../../database/${name}.json`, import.meta.url), 'utf8').replace(/^\uFEFF/, ''));
const words = readJson('words');
const definitions = readJson('packs');

test('95 words occur exactly once in four packs of 20 and one of 15', () => {
  const packs = buildPacks(words, definitions);
  assert.deepEqual(packs.map(pack => pack.words.length), [20, 20, 20, 20, 15]);
  assert.equal(new Set(definitions.map(pack => pack.id)).size, definitions.length);
  const assigned = definitions.flatMap(pack => pack.words);
  assert.equal(assigned.length, 95);
  assert.equal(new Set(assigned).size, 95);
  assert.deepEqual([...assigned].sort(), words.map(entry => entry.word).sort());
});

test('personal words are split into extra packs and custom definitions remain intact', () => {
  const extra = Array.from({ length: 41 }, (_, i) => ({ word: `Zusatz ${i}`, definition: 'Eigene Definition' }));
  const custom = words.map(entry => entry.word === 'Tenor' ? { ...entry, definition: 'Meine Erklärung' } : entry);
  const packs = buildPacks([...custom, ...extra], definitions);
  assert.deepEqual(packs.slice(5).map(pack => pack.words.length), [20, 20, 1]);
  assert.equal(packs[1].words.find(entry => entry.word === 'Tenor').definition, 'Meine Erklärung');
  assert.equal(packs.flatMap(pack => pack.words).length, 136);
});

test('missing entries are not reintroduced and empty packs are omitted', () => {
  assert.deepEqual(buildPacks([], definitions), []);
  const packs = buildPacks([words[0]], definitions);
  assert.equal(packs.length, 1);
  assert.deepEqual(packs[0].words, [words[0]]);
});

test('random selection cannot escape the selected pack or immediately repeat', () => {
  for (const pack of buildPacks(words, definitions)) {
    const previous = pack.words[0].word;
    for (const random of [() => 0, () => 0.5, () => 0.999999]) {
      const entry = pickWord(pack.words, previous, random);
      assert.ok(pack.words.includes(entry));
      assert.notEqual(entry.word, previous);
    }
  }
  assert.equal(pickWord([words[0]], words[0].word), words[0]);
  assert.throws(() => pickWord([]), /keine Wörter/);
});

