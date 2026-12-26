"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Project } from "@/lib/data";

type SectionConfig = {
  key: string; kind: Project["kind"]; eyebrow: string; title: string; description: string;
  cardTag: string; cta: string; href: string; subheading: string; support: string;
};
const sections: SectionConfig[] = [
  { key:"website_portfolio", kind:"website", eyebrow:"WEBSITE PORTFOLIO", title:"Websites we’ve created.", description:"Explore selected business, hospitality and e-commerce websites designed and developed by Anaira.", cardTag:"WEBSITE PROJECT", cta:"Explore All Websites", href:"/websites", subheading:"Selected website projects.", support:"Purpose-built websites. Thoughtful design. Digital experiences that work." },
  { key:"software_portfolio", kind:"product", eyebrow:"OUR SOFTWARE PORTFOLIO", title:"Built by Anaira. Built for business.", description:"Explore Anaira-owned software products, designed, developed and maintained by our team.", cardTag:"ANAIRA SOFTWARE", cta:"Explore Our Software", href:"/software", subheading:"Our Software", support:"Purpose-built systems. Connected workflows. One technology partner." },
  { key:"client_portfolio", kind:"client-software", eyebrow:"MADE FOR OUR CLIENTS", title:"Technology made around your business.", description:"Custom software solutions planned, designed and developed for our clients and their real workflows.", cardTag:"CLIENT PROJECT", cta:"View Full Portfolio", href:"/portfolio", subheading:"Client Software Projects", support:"Real business requirements. Custom workflows. Practical digital solutions." },
];
function PortfolioBlock({config, projects, settings}:{config:SectionConfig;projects:Project[];settings:Record<string,any>}) {
  const [filter,setFilter]=useState("all");
  const [query,setQuery]=useState("");
  const prefix=config.key;
  const items=useMemo(()=>projects.filter(p=>p.kind===config.kind).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)),[projects,config.kind]);
  const categories=useMemo(()=>Array.from(new Set(items.map(p=>p.department||p.category).filter(Boolean))) as string[],[items]);
  const visible=useMemo(()=>items.filter(p=>{
    const category=p.department||p.category||"";
    const matchesFilter=filter==="all"||category===filter;
    const haystack=[p.title,p.summary,p.description,p.category,p.department,p.industry,...(p.technologies||[])].join(" ").toLowerCase();
    return matchesFilter&&haystack.includes(query.toLowerCase());
  }),[items,filter,query]);
  const limit=Math.max(1,Math.min(30,Number(settings[`${prefix}_limit`]||items.length||6)));
  const shown=visible.slice(0,limit);
  const eyebrow=settings[`${prefix}_eyebrow`]||config.eyebrow;
  const title=settings[`${prefix}_title`]||config.title;
  const description=settings[`${prefix}_description`]||config.description;
  return <section className={`anaira-portfolio-section ${prefix}`} style={{"--ap-bg":settings[`${prefix}_background`]||"#f3ecdc","--ap-green":settings[`${prefix}_green`]||"#0d3b2b","--ap-gold":settings[`${prefix}_gold`]||"#bd8730"} as React.CSSProperties}>
    <div className="ap-wrap">
      <header className="ap-top">
        <div className="ap-eyebrow">{eyebrow}</div>
        <div className="ap-hero-row"><div className="ap-hero"><h2>{title}</h2></div><p className="ap-hero-copy">{description}</p></div>
      </header>
      <div className="ap-section-head"><div><div className="ap-kicker">{settings[`${prefix}_kicker`]||config.cardTag}</div><h3>{settings[`${prefix}_subheading`]||config.subheading}</h3><p>{settings[`${prefix}_supporting_text`]||config.support}</p></div><div className="ap-count">{items.length.toString().padStart(2,"0")} {config.kind==="website"?"WEBSITES":config.kind==="product"?"PRODUCTS":"PROJECTS"}</div></div>
      <div className="ap-toolbar">
        <div className="ap-toolbar-note">Explore the work, discover the details.</div>
        {settings[`${prefix}_search_enabled`]!==false&&<label className="ap-search"><span>⌕</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={`Search ${config.kind==="website"?"websites":config.kind==="product"?"software":"client projects"}…`} aria-label={`Search ${eyebrow}`}/></label>}
      </div>
      {settings[`${prefix}_filters_enabled`]!==false&&categories.length>1&&<div className="ap-filters"><button className={filter==="all"?"active":""} onClick={()=>setFilter("all")}>All {config.kind==="website"?"Websites":config.kind==="product"?"Products":"Projects"}</button>{categories.map(c=><button key={c} className={filter===c?"active":""} onClick={()=>setFilter(c)}>{c.replaceAll("-"," ")}</button>)}</div>}
      {shown.length>0?<div className="ap-grid">{shown.map((p,i)=><Link className="ap-card" href={`/projects/${p.id}`} key={p.id}>
        <div className="ap-visual">{p.image_url?<img src={p.image_url} alt={p.title} loading="lazy" decoding="async"/>:<div className="ap-placeholder">{p.title.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()}</div>}<span className="ap-tag"><i/> {config.cardTag}</span><span className="ap-index">{String(i+1).padStart(2,"0")}</span></div>
        <div className="ap-card-body"><div className="ap-meta">{(p.department||p.category||p.industry||config.cardTag).replaceAll("-"," ")}</div><h4>{p.title}</h4><p>{p.summary}</p><div className="ap-chips">{(p.technologies||[]).slice(0,3).map(t=><span key={t}>{t}</span>)}</div><div className="ap-card-foot"><span>VIEW DETAILS</span><b>↗</b></div></div>
      </Link>)}</div>:<div className="ap-empty">No matching work found. Try another search or category.</div>}
      <div className="ap-bottom"><span>{settings[`${prefix}_bottom_note`]||"ANAIRA GRAPHICS & DIGITAL SOLUTION · EST. 2013"}</span><Link href={settings[`${prefix}_cta_url`]||config.href}>{settings[`${prefix}_cta_text`]||config.cta} <b>↗</b></Link></div>
    </div>
  </section>;
}
export default function HomePortfolioShowcase({projects,settings}:{projects:Project[];settings:Record<string,any>}) {
  const [active,setActive]=useState("software_portfolio");
  const activeConfig=sections.find(s=>s.key===active)||sections[1];
  const enabledSections=sections.filter(s=>settings[`${s.key}_enabled`]!==false);
  const selected=enabledSections.some(s=>s.key===active)?activeConfig:(enabledSections[0]||activeConfig);
  return <div className="anaira-portfolio-hub">
    <div className="ap-selector-wrap">
      <div className="ap-selector-label">EXPLORE OUR WORK</div>
      <div className="ap-selector" role="tablist" aria-label="Portfolio type">
        {sections.map(s=><button type="button" role="tab" aria-selected={selected.key===s.key} key={s.key} className={selected.key===s.key?"active":""} disabled={settings[`${s.key}_enabled`]===false} onClick={()=>setActive(s.key)}>{s.key==="website_portfolio"?"WEBSITE PORTFOLIO":s.key==="software_portfolio"?"OUR SOFTWARE PORTFOLIO":"MADE FOR OUR CLIENTS"}</button>)}
      </div>
    </div>
    {settings[`${selected.key}_enabled`]!==false&&<PortfolioBlock key={selected.key} config={selected} projects={projects} settings={settings}/>}
  </div>;
}
