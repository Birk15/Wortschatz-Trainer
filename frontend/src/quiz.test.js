import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAnswers } from './quiz.js';

test('ignores case, surrounding whitespace and Unicode composition', () => {
  assert.deepEqual(evaluateAnswers(['  PRÄZISE  '], ['präzise']), [true]);
  assert.deepEqual(evaluateAnswers(['scho\u0308n'], ['schön']), [true]);
});

test('incorrect and empty word answers are rejected', () => {
  assert.deepEqual(evaluateAnswers(['falsch'], ['richtig']), [false]);
  assert.deepEqual(evaluateAnswers([''], ['richtig']), [false]);
});

