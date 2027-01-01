import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export const revalidate = 0;

type Profile = {
  id:string; slug:string; full_name:string; designation:string; short_bio:string;
  biography:string; avatar_url:string; cover_url:string; skills:string[]; experience:string;
  location:string; website_url:string; linkedin_url:string; instagram_url:string; project_ids:string[]; page_settings?:Record<string,any>;
};
const cleanSlug=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]/g,'');

export default async function StaffPortfolioPage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  if(!supabase) notFound();
  let profile:Profile|null=null;
  const exact=await supabase.from('staff_profiles').select('*').eq('slug',slug).eq('published',true).maybeSingle();
  if(exact.data) profile=exact.data as Profile;
  // Accept older/shared links that omit hyphens, then send visitors to the canonical URL.
  if(!profile){
    const {data}=await supabase.from('staff_profiles').select('*').eq('published',true);
    profile=((data||[]) as Profile[]).find(item=>cleanSlug(item.slug)===cleanSlug(slug))||null;
    if(profile && profile.slug!==slug) redirect('/team/'+profile.slug);
  }
  if(!profile) notFound();
  const person=profile;
  const settings=person.page_settings||{};
  let projects:any[]=[];
  if(person.project_ids?.length){
    const {data}=await supabase.from('projects').select('id,title,category,department,summary,image_url,live_url,sort_order').in('id',person.project_ids).order('sort_order');
    projects=data||[];
    const order=new Map(person.project_ids.map((id,index)=>[id,index]));
    projects.sort((a,b)=>(order.get(a.id)??999)-(order.get(b.id)??999));
  }
  const initials=person.full_name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();
  const skills=person.skills||[];
  return <>
<div className="staff-single-page"><style>{`
.staff-single-page{background:#f1eee5;color:#10291d;min-height:100vh}.staff-single-header{background:linear-gradient(110deg,#041b12,#0b3926 55%,#041b12);border-bottom:1px solid #c8a75e}.staff-single-top{display:flex;justify-content:space-between;gap:15px;padding:10px clamp(18px,5vw,76px);border-bottom:1px solid #d9bd7733;color:#d9c48f;font-size:9px;font-weight:800;letter-spacing:.18em;text-transform:uppercase}.staff-single-nav{max-width:1440px;margin:auto;padding:15px clamp(18px,4vw,58px);display:flex;align-items:center;justify-content:space-between;gap:22px}.staff-single-brand{display:flex;align-items:center;gap:13px;color:#fff;text-decoration:none}.staff-single-brand img{width:54px;height:54px;object-fit:contain;border:1px solid #d7b767;border-radius:12px;background:#f8f1df;padding:4px}.staff-single-brand strong{display:block;font:700 17px Georgia,serif}.staff-single-brand small{display:block;margin-top:4px;color:#dfc77e;font-size:8px;font-weight:800;letter-spacing:.19em}.staff-single-links{display:flex;align-items:center;justify-content:flex-end;gap:clamp(12px,2vw,28px);flex-wrap:wrap}.staff-single-links a{color:#e8e5d8;text-decoration:none;font-size:10px;font-weight:750;letter-spacing:.08em;text-transform:uppercase}.staff-single-links a.staff-nav-cta{padding:13px 17px;border:1px solid #f0d28a;border-radius:5px;background:linear-gradient(145deg,#ffe8a2,#d6aa49);color:#14291d}.staff-single-footer{background:linear-gradient(125deg,#03180f,#0b3926 58%,#03170f);color:#d7e0d7;border-top:1px solid #c9a85f;padding:54px clamp(20px,5vw,76px) 22px}.staff-footer-inner{max-width:1320px;margin:auto;display:grid;grid-template-columns:1.4fr .8fr .9fr;gap:36px}.staff-footer-title{font:600 25px Georgia,serif;color:#f4e7c3;margin:0 0 12px}.staff-footer-copy{max-width:390px;color:#b9c8bd;font-size:12px;line-height:1.9}.staff-footer-heading{color:#e6c77b;font-size:9px;font-weight:900;letter-spacing:.2em;margin:4px 0 17px}.staff-footer-links{display:grid;gap:12px}.staff-footer-links a{color:#d6dfd7;text-decoration:none;font-size:12px}.staff-footer-bottom{max-width:1320px;margin:38px auto 0;padding-top:18px;border-top:1px solid #e1c16c33;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;color:#91a79a;font-size:10px}@media(max-width:760px){.staff-single-nav{align-items:flex-start;flex-direction:column}.staff-single-links{justify-content:flex-start;gap:13px 18px}.staff-footer-inner{grid-template-columns:1fr;gap:25px}}
`}</style>{settings.showHeader!==false?<header className="staff-single-header" style={{background:settings.headerBackground||undefined,color:settings.headerText||undefined}}><div className="staff-single-top"><span>{settings.headerTopLeft||"ANAIRA GRAPHICS & DIGITAL SOLUTION"}</span><span>{settings.headerTopRight||"ESTABLISHED 2013 · KULLU, INDIA"}</span></div><nav className="staff-single-nav" aria-label="Staff portfolio navigation"><a className="staff-single-brand" href="#top"><img src={settings.headerLogo||"/anaira-logo.png"} alt="Anaira logo"/><span><strong>{settings.headerTitle||"Anaira Graphics"}</strong><small>{settings.headerTagline||"CREATIVE PEOPLE · STAFF PORTFOLIO"}</small></span></a><div className="staff-single-links"><a href="#top">Profile</a><a href="#about">About</a><a href="#skills">Expertise</a><a href="#work">Selected Work</a><a href="#contact" className="staff-nav-cta">Contact Us ↗</a></div></nav></header>:null}<main id="top" className="ana-staff-profile">
      <style>{`
       .ana-staff-profile{--gold:#e4c477;--ink:#071c13;overflow:hidden;background:#f1eee5;color:#10291d}
       .staff-stage{position:relative;isolation:isolate;min-height:660px;padding:clamp(65px,9vw,118px) 0 90px;background:radial-gradient(ellipse at 73% 42%,rgba(205,166,78,.24),transparent 30%),radial-gradient(ellipse at 18% 80%,rgba(30,105,69,.35),transparent 38%),linear-gradient(125deg,#03180f,#0a3825 54%,#03170f);color:#fff}
       .staff-stage:before{content:"";position:absolute;z-index:-1;inset:22px;border:1px solid rgba(226,193,119,.22);pointer-events:none}
       .staff-stage:after{content:"";position:absolute;z-index:-1;width:660px;height:660px;right:-120px;top:0;border:1px solid rgba(222,186,101,.19);border-radius:50%;transform:rotateX(68deg) rotateZ(-22deg);box-shadow:0 0 0 34px rgba(222,186,101,.035),0 0 0 78px rgba(222,186,101,.025),inset 0 0 55px #d6ad4b12}
       .staff-layout{display:grid;grid-template-columns:minmax(270px,.78fr) minmax(0,1.22fr);gap:clamp(38px,7vw,100px);align-items:center;position:relative}
       .staff-portrait-wrap{position:relative;max-width:420px;margin:auto;perspective:1200px}
       .staff-portrait{position:relative;aspect-ratio:4/5;padding:10px;border:1px solid #d9b967;border-radius:18px;background:linear-gradient(145deg,#f7e6ae,#99732d 48%,#f7e6ae);box-shadow:0 5px 0 #75541f,0 30px 65px #0008;transform:rotateY(7deg) rotateX(2deg);transform-style:preserve-3d}
       .staff-portrait-inner{height:100%;overflow:hidden;border-radius:11px;background:linear-gradient(145deg,#174b34,#061b12);display:grid;place-items:center}
       .staff-portrait-inner img{width:100%;height:100%;object-fit:cover}
       .staff-initials{font:700 clamp(75px,12vw,130px)/1 Georgia,serif;color:#e8c979;text-shadow:0 8px 24px #0008}
       .staff-portrait-tag{position:absolute;right:-24px;bottom:34px;padding:15px 20px;border:1px solid #f1d58c;border-radius:8px;background:linear-gradient(145deg,#f8e8b8,#bd913a);color:#14291d;box-shadow:0 5px 0 #77551e,0 15px 25px #0005;transform:translateZ(55px) rotate(-3deg);font-size:10px;font-weight:900;letter-spacing:.13em}
       .staff-kicker{color:#e6c77b;font-size:10px;font-weight:850;letter-spacing:.24em;text-transform:uppercase}
       .staff-title{font:600 clamp(43px,6vw,78px)/.99 Georgia,serif;letter-spacing:-.055em;margin:20px 0 14px;color:#fff9e9;text-shadow:0 8px 25px #0005}
       .staff-role{font-size:clamp(17px,2vw,22px);color:#e8d6a9;font-weight:600}
       .staff-bio{max-width:650px;color:#d5e1d8;line-height:1.9;font-size:15px;margin-top:23px}
       .staff-meta{display:flex;gap:10px 22px;flex-wrap:wrap;margin-top:26px;color:#e4d5ad;font-size:12px}
       .staff-meta span{padding:9px 12px;border:1px solid #d9b96755;background:#ffffff09;border-radius:5px;backdrop-filter:blur(8px)}
       .staff-section{padding:clamp(60px,8vw,100px) 0}
       .staff-panel{padding:clamp(25px,4vw,48px);border:1px solid #d9c28d;border-radius:14px;background:linear-gradient(145deg,#fffdf7,#e9e1d0);box-shadow:0 5px 0 #c0a66c,0 22px 48px #173a2718,inset 0 1px #fff}
       .staff-heading{font:600 clamp(31px,4vw,48px)/1.08 Georgia,serif;letter-spacing:-.035em;margin:10px 0 18px;color:#10291d}
       .staff-skill{display:inline-flex;padding:12px 16px;border:1px solid #c8ad70;border-radius:8px;background:linear-gradient(145deg,#fffdf7,#e9dfc9);box-shadow:0 3px 0 #b49a60,0 8px 15px #173a2712;color:#234330;font-size:12px;font-weight:750}
       .staff-project{overflow:hidden;border:1px solid #d8c28e;border-radius:12px;background:linear-gradient(145deg,#fffdf8,#eae2d2);box-shadow:0 4px 0 #b99d60,0 16px 30px #10291d17;transition:transform .25s,box-shadow .25s}
       .staff-project:hover{transform:translateY(-7px) rotateX(1deg);box-shadow:0 7px 0 #b99d60,0 24px 38px #10291d25}
       .staff-project-visual{height:230px;background:linear-gradient(145deg,#103d29,#061b12);display:grid;place-items:center;overflow:hidden}
       .staff-project-visual img{width:100%;height:100%;object-fit:cover;transition:transform .5s}
       .staff-project:hover img{transform:scale(1.045)}
       .staff-project-body{padding:23px}
       .staff-cta{margin-top:65px;padding:clamp(28px,5vw,55px);border:1px solid #d8b867;border-radius:14px;background:radial-gradient(circle at 85% 0,#1e6242,#0a2c1d 50%,#041a11);color:#fff;box-shadow:0 5px 0 #8b692d,0 25px 45px #10291d26}
       .staff-cta h2{font:600 clamp(30px,4vw,44px)/1.1 Georgia,serif;color:#f0d58e}
       .staff-button{display:inline-flex;align-items:center;justify-content:center;padding:14px 20px;border:1px solid #f1d58c;border-radius:7px;background:linear-gradient(145deg,#f8e8b8,#c99d48);color:#14291d;text-decoration:none;font-size:11px;font-weight:900;letter-spacing:.1em;box-shadow:0 4px 0 #806027,0 10px 20px #0003;transition:transform .2s}
       .staff-button:hover{transform:translateY(-3px)}
       @media(max-width:760px){.staff-stage{min-height:0;padding:65px 0}.staff-layout{grid-template-columns:1fr;gap:42px}.staff-portrait-wrap{width:min(78%,330px)}.staff-portrait{transform:none}.staff-stage:after{right:-360px}.staff-title{font-size:clamp(42px,12vw,64px)}.staff-portrait-tag{right:-15px}.staff-project-visual{height:190px}}
       @media(prefers-reduced-motion:reduce){.staff-project,.staff-project img,.staff-button{transition:none}}
      `}</style>
      <section className="staff-stage" style={{backgroundColor:settings.heroBackground||undefined,...(settings.heroImage?{backgroundImage:`linear-gradient(110deg,rgba(3,24,15,.9),rgba(5,35,23,.7)),url("${settings.heroImage}")`,backgroundSize:"cover",backgroundPosition:"center"}:person.cover_url?{backgroundImage:`linear-gradient(110deg,rgba(3,24,15,.97),rgba(5,35,23,.82)),url("${person.cover_url}")`,backgroundSize:'cover',backgroundPosition:'center'}:{})}}>
       <div className="container staff-layout">
        <div className="staff-portrait-wrap"><div className="staff-portrait"><div className="staff-portrait-inner">{person.avatar_url?<img src={person.avatar_url} alt={person.full_name}/>:<span className="staff-initials">{initials}</span>}</div></div><div className="staff-portrait-tag">ANAIRA · CREATIVE PEOPLE</div></div>
        <div><Link href="/team" style={{color:'#e6c77b',textDecoration:'none',fontSize:11,letterSpacing:'.15em'}}>← MEET OUR TEAM</Link><p className="staff-kicker" style={{marginTop:30}}>{settings.heroEyebrow||"THE PERSON BEHIND THE CRAFT"}</p><h1 className="staff-title">{settings.heroTitle||person.full_name}</h1><div className="staff-role">{person.designation||'Anaira Team Member'}</div><p className="staff-bio">{settings.heroDescription||person.short_bio||"Creating thoughtful work and meaningful digital experiences with the Anaira team."}</p><div className="staff-meta">{person.experience?<span>✦ {person.experience} experience</span>:null}{person.location?<span>⌖ {person.location}</span>:null}<span>ANAIRA GRAPHICS & DIGITAL SOLUTION</span></div></div>
       </div>
      </section>
      <section className="staff-section"><div className="container">
       {person.biography&&settings.showAbout!==false?<div id="about" className="staff-panel" style={{maxWidth:930,marginBottom:55}}><p className="staff-kicker" style={{color:'#98712c'}}>PROFILE · STORY</p><h2 className="staff-heading">{settings.aboutHeading||"A little about my work."}</h2><p style={{whiteSpace:'pre-wrap',lineHeight:2,color:'#526257',margin:0}}>{settings.aboutText||person.biography}</p></div>:null}
       {skills.length&&settings.showSkills!==false?<div id="skills" style={{marginBottom:60}}><p className="staff-kicker" style={{color:'#98712c'}}>WHAT I DO</p><h2 className="staff-heading">{settings.skillsHeading||"Skills & capabilities"}</h2><div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:25}}>{skills.map(skill=><span className="staff-skill" key={skill}>{skill}</span>)}</div></div>:null}
       {settings.showProjects!==false?<div id="work"><p className="staff-kicker" style={{color:'#98712c'}}>SELECTED CONTRIBUTIONS</p><h2 className="staff-heading">{settings.projectsHeading||"Work that speaks."}</h2><p style={{color:'#68776c',lineHeight:1.8}}>A selection of projects and experiences contributed to at Anaira.</p>
        {projects.length?<div className="grid" style={{marginTop:28,gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,270px),1fr))'}}>{projects.map(project=><article className="staff-project" key={project.id}><div className="staff-project-visual">{project.image_url?<img src={project.image_url} alt={project.title} loading="lazy"/>:<span style={{font:'700 44px Georgia,serif',color:'#e4c477'}}>{project.title.slice(0,2).toUpperCase()}</span>}</div><div className="staff-project-body"><span className="pill">{project.department||project.category||'PROJECT'}</span><h3 style={{font:'600 24px Georgia,serif',margin:'14px 0 8px'}}>{project.title}</h3><p style={{color:'#657368',lineHeight:1.7,fontSize:13}}>{project.summary}</p><Link className="card-link" href={`/projects/${project.id}`}>VIEW CASE STUDY ↗</Link></div></article>)}</div>:<div className="staff-panel" style={{marginTop:25}}><p style={{margin:0,color:'#68776c'}}>Selected work is being curated for this profile. Please check back soon.</p></div>}
       </div>:null}
       {settings.showContact!==false?<section id="contact" className="staff-cta"><p className="staff-kicker">LET’S CREATE SOMETHING MEANINGFUL</p><h2>{settings.contactHeading||"Have a project in mind?"}</h2><p style={{color:'#d4e0d7',lineHeight:1.8,maxWidth:620}}>{settings.contactDescription||"Connect with Anaira to discuss your next creative, branding or digital project."}</p><div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:24}}><Link className="staff-button" href={settings.contactUrl||"/contact"}>{settings.contactButton||"DISCUSS A PROJECT"} ↗</Link>{person.linkedin_url?<a className="staff-button" href={person.linkedin_url} target="_blank" rel="noreferrer">LINKEDIN ↗</a>:null}{person.instagram_url?<a className="staff-button" href={person.instagram_url} target="_blank" rel="noreferrer">INSTAGRAM ↗</a>:null}{person.website_url?<a className="staff-button" href={person.website_url} target="_blank" rel="noreferrer">PERSONAL WEBSITE ↗</a>:null}</div></section>
      </div></section>
</main><footer className="staff-single-footer" style={{background:settings.footerBackground||undefined,color:settings.footerText||undefined}}><div className="staff-footer-inner"><div>{settings.footerLogo?<img src={settings.footerLogo} alt="Anaira logo" style={{maxWidth:150,maxHeight:65,objectFit:"contain",marginBottom:15}}/>:null}<h2 className="staff-footer-title">{settings.footerTitle||"Anaira Graphics & Digital Solution"}</h2><p className="staff-footer-copy">Creative design, innovative software and smart digital solutions to build stronger brands and better businesses. Established 2013 · Kullu, Himachal Pradesh.</p></div><div><p className="staff-footer-heading">EXPLORE THIS PORTFOLIO</p><div className="staff-footer-links"><a href="#top">Profile overview</a><a href="#about">About the person</a><a href="#skills">Skills & expertise</a><a href="#work">Selected contributions</a></div></div><div><p className="staff-footer-heading">CONNECT WITH ANAIRA</p><div className="staff-footer-links"><a href="/contact">Contact Anaira ↗</a><a href="/team">Meet the full team ↗</a><a href="/">Visit company website ↗</a></div></div></div><div className="staff-footer-bottom"><span>{settings.copyright||"{settings.copyright||"© 2027 Anaira Graphics & Digital Solution. All rights reserved."}"}</span><span>Designed with purpose · Powered by Anaira</span></div></footer></div></>;
}
