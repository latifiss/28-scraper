const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluateHealth } = require('../monitoring/health');

test('unregistered scraper reports unknown health', () => {
  const result = evaluateHealth(null);
  assert.equal(result.status, 'unknown');
  assert.equal(result.score, null);
});

test('recent successful run reports healthy', () => {
  const now = Date.now();
  const result = evaluateHealth({
    lastRunAt: new Date(now - 1000).toISOString(),
    lastStatus: 'success',
    consecutiveFailures: 0,
    lastDurationMs: 500,
    timeoutMs: 5000,
    staleAfterMs: 60_000,
  }, now);
  assert.equal(result.status, 'healthy');
  assert.equal(result.score, 100);
});

test('failed run reports unhealthy', () => {
  const now = Date.now();
  const result = evaluateHealth({
    lastRunAt: new Date(now - 1000).toISOString(),
    lastStatus: 'failed',
    consecutiveFailures: 1,
    lastDurationMs: 500,
    timeoutMs: 5000,
    staleAfterMs: 60_000,
  }, now);
  assert.equal(result.status, 'unhealthy');
  assert.ok(result.score < 50);
});

test('stale run reports degraded', () => {
  const now = Date.now();
  const result = evaluateHealth({
    lastRunAt: new Date(now - 120_000).toISOString(),
    lastStatus: 'success',
    consecutiveFailures: 0,
    lastDurationMs: 500,
    timeoutMs: 5000,
    staleAfterMs: 60_000,
  }, now);
  assert.equal(result.status, 'degraded');
});
