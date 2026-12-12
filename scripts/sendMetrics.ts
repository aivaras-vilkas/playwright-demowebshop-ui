import * as fs from 'fs';
import {
  MeterProvider,
  PeriodicExportingMetricReader,
} from '@opentelemetry/sdk-metrics';

import {
  OTLPMetricExporter,
} from '@opentelemetry/exporter-metrics-otlp-http';

async function main() {
  const metrics = JSON.parse(
    fs.readFileSync('metrics.json', 'utf8')
  );

  console.log('=== Grafana OTLP Diagnostics ===');
  console.log('Endpoint configured:', !!process.env.GRAFANA_OTLP_ENDPOINT);
  console.log('Token configured:', !!process.env.GRAFANA_TOKEN);
  console.log(
    'Instance ID configured:',
    !!process.env.GRAFANA_INSTANCE_ID
  );

  const auth = Buffer.from(
    `${process.env.GRAFANA_INSTANCE_ID}:${process.env.GRAFANA_TOKEN}`
  ).toString('base64');

  const exporter = new OTLPMetricExporter({
    url: process.env.GRAFANA_OTLP_ENDPOINT,
    headers: {
      Authorization: `Basic ${auth}`,
    },
  });

  const meterProvider = new MeterProvider({
    readers: [
      new PeriodicExportingMetricReader({
        exporter,
        exportIntervalMillis: 1000,
      }),
    ],
  });

  const meter = meterProvider.getMeter('playwright');

  const totalTests = meter.createCounter('playwright_total_tests');
  const passedTests = meter.createCounter('playwright_passed_tests');
  const failedTests = meter.createCounter('playwright_failed_tests');
  const skippedTests = meter.createCounter('playwright_skipped_tests');
  const flakyTests = meter.createCounter('playwright_flaky_tests');
  const durationSeconds = meter.createCounter('playwright_duration_seconds');
  const passRate = meter.createCounter('playwright_pass_rate');

  totalTests.add(metrics.total);
  passedTests.add(metrics.passed);
  failedTests.add(metrics.failed);
  skippedTests.add(metrics.skipped);
  flakyTests.add(metrics.flaky);
  durationSeconds.add(metrics.durationSec);
  passRate.add(metrics.passRate);

  console.log('Metrics added:', metrics);

  await new Promise((resolve) => setTimeout(resolve, 5000));

  await meterProvider.forceFlush();
  await meterProvider.shutdown();

  console.log('Metrics exported successfully');
}

main().catch((err) => {
  console.error('Metric export failed:', err);
  process.exit(1);
});