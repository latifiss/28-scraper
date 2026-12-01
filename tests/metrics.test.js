const test = require('node:test');
const assert = require('node:assert/strict');
const { renderMetrics } = require('../monitoring/metrics');

test('renders Prometheus scraper metrics with escaped labels', () => {
  const output = renderMetrics([{
    id: 'forex-usd-ghs',
    name: 'USD "GHS"',
    category: 'forex',
    health: { status: 'healthy', score: 100 },
    totalRuns: 3,
    successfulRuns: 2,
    failedRuns: 1,
    emptyRuns: 0,
    consecutiveFailures: 1,
    lastDurationMs: 1500,
    lastRunAt: '2026-12-01T12:00:00.000Z',
  }], 1000);

  assert.match(output, /# TYPE scraper_runs_total counter/);
  assert.match(output, /scraper_runs_total\{[^\n]*status="success"\} 2/);
  assert.match(output, /scraper_health_status\{[^\n]*\} 0/);
  assert.match(output, /scraper="USD \\"GHS\\""/);
  assert.match(output, /scraper_last_duration_seconds/);
});
