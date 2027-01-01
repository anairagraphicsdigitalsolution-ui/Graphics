const fs = require('fs');
const route = fs.readFileSync('app/api/growth/intelligence/route.ts', 'utf8');
const checks = [
  ['AI Intelligence imports atomic workspace quota service', /consumeGrowthQuota\s*,\s*quotaErrorMessage/.test(route)],
  ['AI Intelligence imports token cost estimator', /estimateOpenAICost/.test(route)],
  ['AI calls consume tenant ai_messages quota before provider request', /consumeGrowthQuota\s*\(\s*db\s*,\s*orgId\s*,\s*['"]ai_messages['"]\s*,\s*1\s*,\s*undefined\s*,\s*\{\s*operation:\s*['"]growth_intelligence_ai['"]\s*,\s*model\s*\}\s*\)/.test(route)],
  ['Quota denial blocks provider call with quota-aware HTTP status', /if\s*\(\s*!quota\.allowed\s*\)\s*throw new GrowthIntelligenceError\s*\(\s*quotaErrorMessage\s*\(\s*quota\s*\)\s*,\s*quota\.reason\s*===\s*['"]quota_exceeded['"]\s*\?\s*402\s*:\s*503\s*\)/.test(route)],
  ['Provider request has a bounded timeout', /signal:\s*AbortSignal\.timeout\s*\(\s*30000\s*\)/.test(route)],
  ['Provider token usage is written to tenant usage ledger', /growth_usage_logs['"]\s*\)\.insert\s*\(\s*\{[\s\S]*?organization_id:\s*orgId[\s\S]*?provider:\s*['"]openai['"][\s\S]*?operation:\s*['"]growth_intelligence_ai['"][\s\S]*?input_units:\s*promptTokens[\s\S]*?output_units:\s*completionTokens/.test(route)],
  ['Estimated cost is recorded', /estimated_cost:\s*estimateOpenAICost\s*\(\s*model\s*,\s*promptTokens\s*,\s*completionTokens\s*\)/.test(route)],
  ['Quota errors return their specific HTTP status', /error\s+instanceof\s+GrowthIntelligenceError\s*\?\s*error\.status\s*:\s*500/.test(route)],
  ['Usage log failure is visible in server logs', /\[growth-intelligence\]\s+Usage log insert failed/.test(route)],
  ['Strategy and follow-up share the metered AI helper', (route.match(/aiJson\s*\(\s*c\.db\s*,\s*orgId\s*,/g) || []).length >= 2],
  ['External campaign launch remains absent from this helper', !/campaigns\.insert|publish_content|send_whatsapp/.test(route)],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; }
console.log(`RESULT ${checks.length - failed}/${checks.length} passed`);
process.exitCode = failed ? 1 : 0;
