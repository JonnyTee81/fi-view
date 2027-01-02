import assert from 'node:assert/strict';
import test from 'node:test';
import { validatePgTapOutput } from './pgTap.mjs';

test('pgTAP validation accepts a passing plan', () => {
  assert.equal(validatePgTapOutput('ok 1 - pass\n1..1\n'), '1..1');
});

test('pgTAP validation rejects failed assertions even when a plan is present', () => {
  assert.throws(() => validatePgTapOutput('not ok 1 - deliberate failure\n1..1\n'), /failed assertions/);
});

test('pgTAP validation rejects output without a final plan', () => {
  assert.throws(() => validatePgTapOutput('ok 1 - incomplete\n'), /final plan/);
});
