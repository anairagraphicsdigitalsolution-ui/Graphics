const fs=require("node:fs");
const assert=require("node:assert/strict");
const root=process.cwd();
const hero=fs.readFileSync(root+"/components/home-service-hero.tsx","utf8");
const switcher=fs.readFileSync(root+"/components/home-hero.tsx","utf8");
const admin=fs.readFileSync(root+"/app/admin/page.tsx","utf8");
const defaults=fs.readFileSync(root+"/lib/home-hero-defaults.ts","utf8");
const data=fs.readFileSync(root+"/lib/data.ts","utf8");
const css=fs.readFileSync(root+"/app/globals.css","utf8");
const checks=[
 ["3D service carousel component exists",hero.includes("anaira-service-carousel")],
 ["selected service controls full-hero image",hero.includes("backgroundImage: `url(\"${current.image_url}\")`")],
 ["service cards update active state",hero.includes("setActive((index + cards.length) % cards.length)")],
 ["previous and next navigation",hero.includes("Previous service")&&hero.includes("Next service")],
 ["touch swipe support",hero.includes("onPointerDown")&&hero.includes("onPointerUp")],
 ["reduced motion support",hero.includes("hero_service_reduced_motion")&&css.includes("prefers-reduced-motion:reduce")],
 ["existing HomeHero routes through mode switch",switcher.includes("HomeServiceHero")&&switcher.includes("service-carousel-3d")],
 ["admin contains hero experience mode switch",admin.includes("Premium 3D Service Carousel")&&admin.includes("Existing Digital Globe Hero")],
 ["admin contains service card manager",admin.includes("Service Card Manager")&&admin.includes("+ Add Service Card")],
 ["admin uploads full and thumbnail images",admin.includes("Upload full hero image")&&admin.includes("Upload card thumbnail")&&admin.includes("Upload mobile-specific image")],
 ["admin saves settings to existing CMS record",admin.includes("site_settings")&&admin.includes("Save Website Settings")],
 ["default service cards include six Anaira service categories",["Graphic Design","Software Development","Website Development","Digital Marketing","Hospitality Solutions","Healthcare Solutions"].every(x=>defaults.includes(x))],
 ["default settings enable the new hero mode",data.includes('hero_experience_mode:"service-carousel-3d"')],
 ["responsive mobile hero CSS exists",css.includes("@media(max-width:760px){.anaira-service-hero")&&css.includes("@media(max-width:420px)")],
 ["desktop/tablet/mobile card transforms use explicit offsets",hero.includes("--card-x-desktop")&&hero.includes("--card-x-mobile")&&css.includes("translateX(var(--card-x-mobile))")]
];
let failed=0;
for(const [name,ok] of checks){console.log(`${ok?"PASS":"FAIL"} ${name}`);if(!ok)failed++;}
console.log(`${checks.length-failed}/${checks.length} hero checks passed`);
process.exitCode=failed?1:0;
