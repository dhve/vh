import test from 'node:test';
import assert from 'node:assert/strict';

import * as notebook from '../studio-notebook.mjs';
const empty = { need: '', workaround: '', control: '', result: '' };

test('a notebook recovers from invalid or unsupported browser data', () => {
  assert.equal(typeof notebook.parseNotebook, 'function');
  for (const raw of [null, '', '{broken', 'null', '[]', '"text"', '{"version":2,"fields":{"need":"old"}}']) {
    assert.deepEqual(notebook.parseNotebook(raw), empty);
  }
});

test('restoring a notebook preserves plain text and ignores non-string fields', () => {
  assert.equal(typeof notebook.parseNotebook, 'function');
  const restored = notebook.parseNotebook(JSON.stringify({ version: 1, fields: {
    need: 'A shelf\nfor everyday things <script>example</script>',
    workaround: ['not a string'], control: null, result: 'A clearer result.', unrelated: 'omit',
  } }));
  assert.deepEqual(restored, {
    need: 'A shelf\nfor everyday things <script>example</script>', workaround: '', control: '', result: 'A clearer result.',
  });
});

test('oversized saved notes are bounded to the editable field length', () => {
  assert.equal(typeof notebook.parseNotebook, 'function');
  const restored = notebook.parseNotebook(JSON.stringify({ version: 1, fields: { need: 'x'.repeat(3000) } }));
  assert.equal(restored.need.length, 2000);
});

test('a downloaded brief includes all entered content as plain text', () => {
  assert.equal(typeof notebook.formatNotebook, 'function');
  const output = notebook.formatNotebook({ need: 'Find the keys', workaround: 'Check every pocket', control: 'One button', result: 'Know where to look' });
  for (const phrase of ['Find the keys', 'Check every pocket', 'One button', 'Know where to look', 'https://vh.do/studio/']) assert.ok(output.includes(phrase));
  assert.ok(output.indexOf('Find the keys') < output.indexOf('One button'));
  assert.doesNotMatch(output, /undefined|\[object Object\]/);
});

test('an edit preserves fields most recently saved by another tab', () => {
  const current = JSON.stringify({ version: 1, fields: { ...empty, need: 'Find the keys' } });
  const merged = notebook.mergeNotebookEdits(current, { workaround: 'Check the pockets' });
  assert.deepEqual(merged, { ...empty, need: 'Find the keys', workaround: 'Check the pockets' });
});

test('editing after another tab clears cannot restore its old fields', () => {
  const merged = notebook.mergeNotebookEdits(null, { result: 'A fresh idea' });
  assert.deepEqual(merged, { ...empty, result: 'A fresh idea' });
});
