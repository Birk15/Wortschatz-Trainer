import words from '../../database/words.json';
import definitions from '../../database/packs.json';
import { createCollectionStore } from './storage';
import { buildPacks } from './packs';

export function getCollectionStore() {
  return createCollectionStore(window.localStorage, { words }, '2026-10-03');
}

export function getPacks() {
  return buildPacks(getCollectionStore().read().words, definitions);
}

