const fs = require('fs');
const production = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const actions = fs.readFileSync('.github/workflows/anaira-growth-worker.yml', 'utf8');
const worker = fs.readFileSync('app/api/growth/worker/route.ts', 'utf8');
const checks = [
  ['Vercel Hobby cron count stays within the two-job limit', Array.isArray(production.crons) && production.crons.length <= 2],
  ['Vercel Hobby worker schedule is daily', production.crons?.some(x => x.path === '/api/growth/worker' && x.schedule === '0 3 * * *')],
  ['GitHub Actions fallback invokes worker every five minutes', actions.includes('cron: "*/5 * * * *"')],
  ['GitHub Actions worker protects invocation with CRON_SECRET', actions.includes('Authorization: Bearer ${CRON_SECRET}')],
  ['worker endpoint rejects unauthorized requests', worker.includes("req.headers.get('authorization')!==`Bearer ${secret}`")],
  ['worker processes workflows and autonomous schedules', worker.includes('processWorkflowRuns') && worker.includes('runAutonomousSchedules')],
  ['no Pro-only Vercel config remains', !fs.existsSync('vercel.pro.json')],
];
let failed = 0;
for (const [name, pass] of checks) { console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`); if (!pass) failed++; }
console.log(`${checks.length - failed}/${checks.length} worker cadence checks passed`);
process.exit(failed ? 1 : 0);
