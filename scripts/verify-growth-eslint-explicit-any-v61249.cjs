const fs = require('node:fs');
const files = [
  'lib/growth-knowledge-ocr.ts',
  'lib/growth-send-policy.ts',
  'lib/growth-server.ts',
  'lib/growth-whatsapp.ts',
  'lib/studio-content.ts',
];
let failures = 0;
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  const matches = [...source.matchAll(/:\s*any\b|\bas\s+any\b/g)];
  const ok = matches.length === 0;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${file}: ${matches.length} explicit-any annotations`);
  if (!ok) failures++;
}
const ocr = fs.readFileSync('lib/growth-knowledge-ocr.ts', 'utf8');
const policy = fs.readFileSync('lib/growth-send-policy.ts', 'utf8');
const whatsapp = fs.readFileSync('lib/growth-whatsapp.ts', 'utf8');
const server = fs.readFileSync('lib/growth-server.ts', 'utf8');
const studio = fs.readFileSync('lib/studio-content.ts', 'utf8');
const guards = [
  ['OCR provider JSON is handled as unknown with record guards', /const payload: unknown[\s\S]*?asRecord\(payload\)/.test(ocr)],
  ['lead suppression input is unknown and narrowed before property access', /evaluateLeadChannelSuppression\(lead:unknown[\s\S]*?recordOf\(lead\)/.test(policy)],
  ['plan feature data is narrowed to a string-keyed record', /features: Record<string, unknown> \| null/.test(server)],
  ['WhatsApp database client is typed and decrypted secret is narrowed', /db: SupabaseClient[\s\S]*?const decrypted: unknown/.test(whatsapp)],
  ['studio defaults use inferred structural typing', /export const studioDefaults=\{/.test(studio)],
];
for (const [name, ok] of guards) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failures++; }
console.log(`RESULT ${files.length + guards.length - failures}/${files.length + guards.length} PASS`);
process.exitCode = failures ? 1 : 0;
