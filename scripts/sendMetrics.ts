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

  console.log('Endpoint configured:', !!process.env.GRAFANA_OTLP_ENDPOINT);
  console.log('Token configured:', !!process.env.GRAFANA_TOKEN);

  console.log(
    'Endpoint suffix:',
    process.env.GRAFANA_OTLP_ENDPOINT?.slice(-30)
  );

  console.log('Metrics:', metrics);

  const exporter = new OTLPMetricExporter({
    url: process.env.GRAFANA_OTLP_ENDPOINT,
    headers: {
      Authorization: `Bearer ${process.env.GRAFANA_TOKEN}`,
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

  meter
    .createObservableGauge('playwright_total_tests')
    .addCallback((obs) => {
      obs.observe(metrics.total);
    });

  meter
    .createObservableGauge('playwright_passed_tests')
    .addCallback((obs) => {
      obs.observe(metrics.passed);
    });

  meter
    .createObservableGauge('playwright_failed_tests')
    .addCallback((obs) => {
      obs.observe(metrics.failed);
    });

  meter
    .createObservableGauge('playwright_pass_rate')
    .addCallback((obs) => {
      obs.observe(metrics.passRate);
    });

  meter
    .createObservableGauge('playwright_duration_seconds')
    .addCallback((obs) => {
      obs.observe(metrics.durationSec);
    });

  console.log('Forcing metric export...');

  await new Promise((resolve) => setTimeout(resolve, 5000));

  await meterProvider.forceFlush();
  await meterProvider.shutdown();

  console.log('Metrics exported successfully');
}

main().catch((err) => {
  console.error('Metric export failed:', err);
  process.exit(1);
});