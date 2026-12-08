const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
let failed = 0;
function check(label, ok) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`);
  if (!ok) failed++;
}
const hobby = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const action = fs.readFileSync(path.join(root, '.github/workflows/anaira-growth-worker.yml'), 'utf8');
const worker = fs.readFileSync(path.join(root, 'app/api/growth/worker/route.ts'), 'utf8');
check('Vercel Hobby has no more than two cron jobs', Array.isArray(hobby.crons) && hobby.crons.length <= 2);
check('Vercel Hobby worker schedule is daily', hobby.crons?.some(x => x.path === '/api/growth/worker' && x.schedule === '0 3 * * *'));
check('GitHub Actions fallback invokes worker every five minutes', action.includes('cron: "*/5 * * * *"'));
check('GitHub Actions worker uses protected CRON_SECRET header', action.includes('Authorization: Bearer ${CRON_SECRET}'));
check('GitHub Actions workflow is manually dispatchable', action.includes('workflow_dispatch:'));
check('worker route rejects requests without CRON_SECRET', worker.includes("req.headers.get('authorization')!==`Bearer ${secret}`"));
check('setup guide explains GitHub Actions secret configuration', fs.readFileSync(path.join(root, 'ANAIRA-AI-GROWTH-SETUP.md'), 'utf8').includes('ANAIRA_GROWTH_CRON_SECRET'));
check('worker endpoint supports authenticated GET invocation', worker.includes('export async function GET(req:NextRequest)'));
check('no Pro-only Vercel config remains', !fs.existsSync(path.join(root, 'vercel.pro.json')));
process.exitCode = failed ? 1 : 0;
