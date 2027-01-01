import Link from 'next/link';
import { SiteLayout, PageHero } from '@/components/site-shell';
import { supabase } from '@/lib/supabase';

export const revalidate=0;
type StaffProfile={id:string;slug:string;full_name:string;designation:string;short_bio:string;avatar_url:string;skills:string[];experience:string};
export default async function TeamPage(){
 let staff:StaffProfile[]=[];
 if(supabase){const {data}=await supabase.from('staff_profiles').select('id,slug,full_name,designation,short_bio,avatar_url,skills,experience').eq('published',true).order('sort_order').order('full_name');staff=(data||[]) as StaffProfile[];}
 return <SiteLayout>
  <main className="ana-team-directory">
   <style jsx>{`
    .ana-team-directory{background:linear-gradient(135deg,#f6f2e8,#e8e0cf);color:#10291d;overflow:hidden}
    .ana-team-intro{position:relative;padding:clamp(65px,9vw,115px) 0;background:radial-gradient(ellipse at 75% 20%,#d5b15a2c,transparent 32%),linear-gradient(125deg,#041b12,#0b3926 55%,#03170f);color:#fff}
    .ana-team-intro:after{content:"";position:absolute;right:-130px;top:-200px;width:620px;height:620px;border:1px solid #e1bd6d55;border-radius:50%;transform:rotateX(68deg) rotateZ(-24deg);box-shadow:0 0 0 35px #e1bd6d0a,0 0 0 80px #e1bd6d08;pointer-events:none}
    .ana-team-kicker{color:#e5c77c;font-size:10px;font-weight:850;letter-spacing:.23em}
    .ana-team-title{max-width:900px;margin:20px 0;font:600 clamp(42px,7vw,82px)/.98 Georgia,serif;letter-spacing:-.055em;color:#fff8e8}
    .ana-team-lead{max-width:690px;color:#d4e1d7;line-height:1.9;font-size:15px}
    .ana-team-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:28px;padding:clamp(45px,7vw,85px) 0}
    .ana-team-card{position:relative;display:block;overflow:hidden;border:1px solid #d4b66e;border-radius:13px;background:linear-gradient(145deg,#fffdf7,#e9e1d1);color:#10291d;text-decoration:none;box-shadow:0 5px 0 #b99b5c,0 18px 35px #10291d17;transform:perspective(1100px) rotateY(0deg);transition:transform .28s,box-shadow .28s}
    .ana-team-card:hover{transform:perspective(1100px) translateY(-9px) rotateY(-2deg);box-shadow:0 9px 0 #b99b5c,0 28px 48px #10291d27}
    .ana-team-photo{height:320px;position:relative;overflow:hidden;background:radial-gradient(circle at 50% 35%,#245b3f,#061b12 72%);display:grid;place-items:center}
    .ana-team-photo:after{content:"";position:absolute;inset:10px;border:1px solid #e7c87866;pointer-events:none;border-radius:7px}
    .ana-team-photo img{width:100%;height:100%;object-fit:cover;transition:transform .55s}
    .ana-team-card:hover .ana-team-photo img{transform:scale(1.055)}
    .ana-team-initial{font:700 78px Georgia,serif;color:#e7c878;text-shadow:0 10px 30px #0008}
    .ana-team-copy{padding:25px}
    .ana-team-role{display:inline-flex;padding:7px 10px;border:1px solid #c9aa65;border-radius:5px;color:#75551e;font-size:9px;font-weight:850;letter-spacing:.1em;text-transform:uppercase}
    .ana-team-name{font:600 27px/1.15 Georgia,serif;margin:16px 0 9px}
    .ana-team-summary{min-height:54px;color:#667368;font-size:13px;line-height:1.7}
    .ana-team-skills{color:#8b6c2f;font-size:10px;font-weight:750;line-height:1.8}
    .ana-team-link{display:inline-block;margin-top:20px;padding-bottom:6px;border-bottom:1px solid #a8843e;color:#173e2b;font-size:10px;font-weight:900;letter-spacing:.13em}
    .ana-team-empty{margin:65px auto;max-width:760px;padding:42px;border:1px solid #d4b66e;border-radius:14px;background:linear-gradient(145deg,#fffdf7,#e9e1d1);box-shadow:0 5px 0 #b99b5c,0 20px 45px #10291d17;text-align:center}
    @media(max-width:650px){.ana-team-photo{height:270px}.ana-team-card:hover{transform:translateY(-3px)}.ana-team-empty{padding:28px 20px}}
    @media(prefers-reduced-motion:reduce){.ana-team-card,.ana-team-photo img{transition:none}}
   `}</style>
   <section className="ana-team-intro"><div className="container" style={{position:'relative',zIndex:1}}><p className="ana-team-kicker">THE PEOPLE BEHIND THE WORK · EST. 2013</p><h1 className="ana-team-title">Creative minds.<br/>Meaningful work.</h1><p className="ana-team-lead">Meet the designers, developers and digital specialists shaping the Anaira experience. Explore the people, their expertise and the work they bring to life.</p></div></section>
   <section className="container">
    {staff.length?<div className="ana-team-grid">{staff.map(person=><Link key={person.id} href={`/team/${person.slug}`} className="ana-team-card"><div className="ana-team-photo">{person.avatar_url?<img src={person.avatar_url} alt={person.full_name} loading="lazy"/>:<span className="ana-team-initial">{person.full_name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</span>}</div><div className="ana-team-copy"><span className="ana-team-role">{person.designation||'Anaira Team'}</span><h2 className="ana-team-name">{person.full_name}</h2><p className="ana-team-summary">{person.short_bio||'Discover the profile, skills and selected contributions.'}</p>{person.skills?.length?<p className="ana-team-skills">{person.skills.slice(0,4).join(' · ')}</p>:null}{person.experience?<p className="ana-team-skills">{person.experience} experience</p>:null}<span className="ana-team-link">EXPLORE PORTFOLIO ↗</span></div></Link>)}</div>:<div className="ana-team-empty"><p className="ana-team-kicker" style={{color:'#98712c'}}>ANAIRA CREATIVE PEOPLE</p><h2 style={{font:'600 34px Georgia,serif'}}>Our team portfolios are being prepared.</h2><p style={{color:'#657368',lineHeight:1.8}}>Staff profiles will appear here once they are published by the Anaira team.</p><Link className="btn" href="/contact">Contact Anaira ↗</Link></div>}
   </section>
  </main>
 </SiteLayout>;
}
