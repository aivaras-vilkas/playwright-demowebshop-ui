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
const passRate = ((passed / total) * 100).toFixed(2);

console.log('================');
console.log('Test Summary');
console.log('================');
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(`Skipped: ${skipped}`);
console.log(`Flaky: ${flaky}`);
console.log(`Duration: ${durationSec}s`);
console.log(`Pass Rate: ${passRate}%`);
