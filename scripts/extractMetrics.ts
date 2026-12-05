import * as fs from 'fs';

const report = JSON.parse(
  fs.readFileSync('test-results.json', 'utf8')
);

const stats = report.stats;

const passed = stats.expected;
const failed = stats.unexpected;
const skipped = stats.skipped;
const flaky = stats.flaky;
const durationSec = Math.round(stats.duration / 1000);

const total = passed + failed;
const passRate = Number(
  ((passed / total) * 100).toFixed(2)
);

const metrics = {
  timestamp: new Date().toISOString(),
  total,
  passed,
  failed,
  skipped,
  flaky,
  durationSec,
  passRate
};

fs.writeFileSync(
  'metrics.json',
  JSON.stringify(metrics, null, 2)
);

console.log(metrics);