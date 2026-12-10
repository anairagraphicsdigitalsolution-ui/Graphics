const fs = require('fs');
const page = fs.readFileSync('app/page.tsx','utf8');
const css = fs.readFileSync('app/globals.css','utf8');
const admin = fs.readFileSync('app/admin/page.tsx','utf8');
const checks = [
  ['Homepage expertise section renders left showcase and six cards', page.includes('expertise-photo-wrap') && page.includes('depts.slice(0,6)')],
  ['Three-column desktop card grid', css.includes('grid-template-columns:repeat(3,minmax(0,1fr))')],
  ['Bottom proof strip with metrics and CTA', page.includes('expertise-proof-strip') && page.includes('home_expertise_stats')],
  ['Responsive tablet and mobile layouts', css.includes('@media(max-width:1100px)') && css.includes('@media(max-width:760px)')],
  ['Admin has dedicated Homepage Expertise section', admin.includes("settingsSection==='expertise'") && admin.includes('Homepage Expertise Section')],
  ['Admin exposes content width and typography controls', admin.includes('home_expertise_container_width') && admin.includes('home_expertise_heading_size')],
  ['Admin exposes showcase ratio and card image controls', admin.includes('home_expertise_photo_ratio') && admin.includes('home_expertise_card_image_height')],
  ['Admin exposes per-card colour and image controls', admin.includes('title_color') && admin.includes('description_color') && admin.includes('Upload card image') || admin.includes('Replace card image')],
  ['About Studio controls removed from Expertise tab', !admin.slice(admin.indexOf("{settingsSection==='expertise'"),admin.indexOf("{settingsSection==='showcase'")).includes('About section heading')],
  ['Existing site settings save action retained', admin.includes('Save Website Settings')]
];
let failed=0;
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++;}
console.log(`Homepage expertise verification: ${checks.length-failed}/${checks.length} passed`);
if(failed)process.exit(1);
