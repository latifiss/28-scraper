function escapeLabel(value) {
  return String(value == null ? '' : value)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/"/g, '\\"');
}

function labelSet(values) {
  return Object.entries(values)
    .map(([key, value]) => key + '="' + escapeLabel(value) + '"')
    .join(',');
}

function renderMetrics(scrapers, generatedAt = Date.now()) {
  const lines = [];
  const add = (name, help, type, samples) => {
    lines.push('# HELP ' + name + ' ' + help);
    lines.push('# TYPE ' + name + ' ' + type);
    samples.forEach((sample) => lines.push(name + sample));
  };
  const labels = (scraper) => labelSet({
    scraper_id: scraper.id,
    scraper: scraper.name,
    category: scraper.category,
  });

  add('scraper_health_status', 'Scraper health state: healthy=0, degraded=1, unhealthy=2, unknown=3.', 'gauge',
    scrapers.map((s) => ['{' + labels(s) + '} ' + ({ healthy: 0, degraded: 1, unhealthy: 2, unknown: 3 }[s.health.status] ?? 3)]));
  add('scraper_health_score', 'Current scraper health score from 0 to 100.', 'gauge',
    scrapers.filter((s) => s.health.score != null).map((s) => ['{' + labels(s) + '} ' + s.health.score]));
  add('scraper_runs_total', 'Total observed scraper executions since process start.', 'counter',
    scrapers.map((s) => ['{' + labels(s) + ',status="all"} ' + s.totalRuns]));
  add('scraper_runs_total', 'Total observed scraper executions by outcome.', 'counter',
    scrapers.flatMap((s) => [
      ['{' + labels(s) + ',status="success"} ' + s.successfulRuns],
      ['{' + labels(s) + ',status="failed"} ' + s.failedRuns],
      ['{' + labels(s) + ',status="empty"} ' + s.emptyRuns],
    ]));
  add('scraper_consecutive_failures', 'Current consecutive scraper failures.', 'gauge',
    scrapers.map((s) => ['{' + labels(s) + '} ' + s.consecutiveFailures]));
  add('scraper_last_duration_seconds', 'Duration of the latest scraper execution in seconds.', 'gauge',
    scrapers.filter((s) => s.lastDurationMs != null).map((s) => ['{' + labels(s) + '} ' + (s.lastDurationMs / 1000)]));
  add('scraper_last_run_timestamp_seconds', 'Unix timestamp of the latest scraper execution.', 'gauge',
    scrapers.filter((s) => s.lastRunAt).map((s) => ['{' + labels(s) + '} ' + (Date.parse(s.lastRunAt) / 1000)]));
  lines.push('# HELP scraper_monitoring_generated_timestamp_seconds Unix timestamp when this metrics response was generated.');
  lines.push('# TYPE scraper_monitoring_generated_timestamp_seconds gauge');
  lines.push('scraper_monitoring_generated_timestamp_seconds ' + (generatedAt / 1000));
  return lines.join('\n') + '\n';
}

module.exports = { renderMetrics };
