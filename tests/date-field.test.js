import test from 'node:test';
import assert from 'node:assert/strict';
import { mask, toIso, fromIso } from '../js/date-field/date-field.js';

test('дата руками: точки встают сами, лишнее отбрасывается', () => {
  assert.equal(mask('26'), '26');
  assert.equal(mask('2610'), '26.10');
  assert.equal(mask('26101981'), '26.10.1981');
  assert.equal(mask('26.10.19815'), '26.10.1981');
  assert.equal(mask('a2b6'), '26');
});

test('дата руками: в ISO только существующая', () => {
  assert.equal(toIso('26.10.1981'), '1981-10-26');
  assert.equal(toIso('29.02.2000'), '2000-02-29');
  assert.equal(toIso('29.02.2001'), '');
  assert.equal(toIso('31.04.1990'), '');
  assert.equal(toIso('26.10.19'), '');
  assert.equal(fromIso('1981-10-26'), '26.10.1981');
  assert.equal(fromIso(''), '');
});
