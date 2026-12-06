import * as fs from 'fs';

const metrics = JSON.parse(
  fs.readFileSync('metrics.json', 'utf8')
);

console.log('Metrics ready for upload');
console.log(metrics);

console.log(
  'Endpoint configured:',
  !!process.env.GRAFANA_OTLP_ENDPOINT
);

console.log(
  'Token configured:',
  !!process.env.GRAFANA_TOKEN
);