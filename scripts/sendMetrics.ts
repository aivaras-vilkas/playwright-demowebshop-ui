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

  console.log(
    'Endpoint suffix:',
    process.env.GRAFANA_OTLP_ENDPOINT?.slice(-40)
  );

  console.log('Metrics:', metrics);

  const auth = Buffer.from(
    `${process.env.GRAFANA_INSTANCE_ID}:${process.env.GRAFANA_TOKEN}`
  ).toString('base64');

  const exporter = new OTLPMetricExporter({
    url: process.env.GRAFANA_OTLP_ENDPOINT,
    headers: {
      Authorization: `Basic ${auth}`,
    },
  });

  console.log('Using Basic authentication');
  console.log('OTLP exporter created');

  const meterProvider = new MeterProvider({
    readers: [
      new PeriodicExportingMetricReader({
        exporter,
        exportIntervalMillis: 1000,
      }),
    ],
  });

  console.log('Meter provider created');

  const meter = meterProvider.getMeter('playwright');

  console.log('Meter created');

  const counter = meter.createCounter('playwright_test_runs');

  console.log('Counter created');

  counter.add(1);

  console.log('Counter incremented');

  console.log('Waiting 5 seconds before export...');

  await new Promise((resolve) => setTimeout(resolve, 5000));

  try {
    console.log('Calling forceFlush()...');

    await meterProvider.forceFlush();

    console.log('forceFlush() completed');

    console.log('Calling shutdown()...');

    await meterProvider.shutdown();

    console.log('shutdown() completed');

    console.log('Metrics exported successfully');
  } catch (error) {
    console.error('EXPORT ERROR:', error);
    throw error;
  }
}

main().catch((err) => {
  console.error('Metric export failed:', err);
  process.exit(1);
});