"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import s from "./home-about-3d.module.css";

type CardKey = "growth" | "branding" | "social" | "software" | "web";
type Props = {
  eyebrow: string;
  title: string;
  description: string;
  heroImage: string;
  compact?: boolean;
  buttonText?: string;
  buttonHref?: string;
  cardSettings?: Partial<Record<CardKey, { image?: string; size?: string }>>;
};

type Item = { id: string; title: string; description: string; slug: string; icon: string; image?: string; group: 0 | 1 };
const media = "https://nrsdqrqkffhbicfskilb.supabase.co/storage/v1/object/public/portfolio-media/2026-12-10/";
const serviceItems: Item[] = [
  { id:"creative", title:"Creative design", description:"Branding, print and campaign design", slug:"creative", icon:"🎨", image:media+"d18e6270-1a3f-4112-a01b-0fd0f7c1c093-Warm-Graphic-Design-Studio-Setup.png", group:0 },
  { id:"social-media", title:"Social & ads", description:"Social media, paid campaigns and leads", slug:"social-media", icon:"📣", image:media+"27069b1a-0b4b-476e-8f3b-e683822873d0-Social-Media-Marketing-Workspace.png", group:0 },
  { id:"websites", title:"Websites", description:"Business, e-commerce and booking sites", slug:"websites", icon:"🌐", image:media+"a91c9397-1895-4da2-a54b-b4112ee3e41e-Himalayan-Hotel-Booking-Workspace.png", group:0 },
  { id:"software", title:"Software & ERP", description:"Systems built for daily business work", slug:"software", icon:"💻", image:media+"fcfc2526-4128-487c-975a-9ef8e848b29b-Modern-Software-Developer-Workspace.png", group:0 },
  { id:"digital-growth", title:"SEO & growth", description:"Search visibility and local SEO", slug:"digital-growth", icon:"📈", image:media+"c1095d5e-1c95-4e0e-aa39-7752db25ee20-Growth-Engine-Office-Dashboard.png", group:0 },
];
const softwareItems: Item[] = [
  { id:"pos", title:"POS", description:"Billing, inventory and operations", slug:"pos", icon:"🧾", group:1 },
  { id:"crm", title:"CRM", description:"Leads, follow-ups and customers", slug:"crm", icon:"🤝", group:1 },
  { id:"healthcare", title:"Healthcare", description:"Clinic and hospital management", slug:"healthcare", icon:"🩺", group:1 },
  { id:"school-erp", title:"School ERP", description:"Staff, students and parents", slug:"school-erp", icon:"🎓", group:1 },
  { id:"hotel-pms", title:"Hotel PMS", description:"Property and guest management", slug:"hotel-pms", icon:"🏨", group:1 },
  { id:"booking", title:"Booking Engine", description:"Availability, rates and bookings", slug:"booking", icon:"📅", group:1 },
  { id:"marketplace", title:"Marketplace", description:"For hospitality and food businesses", slug:"marketplace", icon:"🛒", group:1 },
];
const tiles = [
  ["Design","Branding & Creative Solutions"],
  ["Develop","Web, App & Custom Software"],
  ["Grow","Marketing, SEO & Business Growth"],
  ["Support","Reliable & End-to-End Assistance"],
] as const;

export default function HomeAbout3D({ eyebrow, title, description, buttonText="Know more about Anaira", buttonHref="/about", cardSettings={} }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<(HTMLElement | null)[]>([]);
  const worldRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const dotsRef = useRef<(HTMLElement | null)[]>([]);
  const anglesRef = useRef([0, .4]);
  const targetsRef = useRef<(number | null)[]>([null,null]);
  const tiltRef = useRef({x:0,y:0,targetX:0,targetY:0});
  const dragRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const [selected, setSelected] = useState<Item>(serviceItems[0]);
  const [paused, setPaused] = useState(false);
  const choose = useCallback((item: Item, index: number) => {
    setSelected(item);
    const list = item.group === 0 ? serviceItems : softwareItems;
    const baseAngle = index * Math.PI * 2 / list.length;
    const current = anglesRef.current[item.group];
    const full = Math.PI * 2;
    targetsRef.current[item.group] = current + (((( -baseAngle - current) % full) + full * 1.5) % full) - Math.PI;
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const nodes = statsRef.current.filter(Boolean) as HTMLElement[];
    if (!nodes.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      nodes.forEach((node) => {
        const target = Number(node.dataset.count || 0);
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / 1400);
          node.textContent = `${Math.round(target * progress)}+`;
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.35 });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const world = worldRef.current;
    if (!stage || !world) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = 0;
    const loop = (time: number) => {
      const dt = last ? Math.min(32, time-last) : 16;
      last = time;
      const tilt = tiltRef.current;
      tilt.x += (tilt.targetX-tilt.x)*.08;
      tilt.y += (tilt.targetY-tilt.y)*.08;
      world.style.transform = `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`;
      if (!reduced && !pausedRef.current && dragRef.current === null) {
        if (targetsRef.current[0] === null) anglesRef.current[0] += dt*.00008;
        if (targetsRef.current[1] === null) anglesRef.current[1] -= dt*.000055;
      }
      targetsRef.current.forEach((target,k) => {
        if (target !== null) {
          anglesRef.current[k] += (target-anglesRef.current[k])*.085;
          if (Math.abs(target-anglesRef.current[k]) < .002) targetsRef.current[k] = null;
        }
      });
      const half = stage.clientWidth/2;
      const groups = [serviceItems,softwareItems];
      let dotIndex = 0;
      groups.forEach((group,k) => {
        const radius = Math.min(k ? 330 : 200, half-(k?55:80));
        const yOffset = k ? 75 : -65;
        const vertical = k ? 80 : 45;
        const dots = k ? 70 : 48;
        for(let j=0;j<dots;j++){
          const node=dotsRef.current[dotIndex++];
          if(!node) continue;
          const t=j*Math.PI*2/dots+anglesRef.current[k], z=Math.cos(t);
          node.style.transform=`translate3d(${Math.sin(t)*radius}px,${yOffset+z*vertical}px,${z*radius*.55}px)`;
          node.style.opacity=String(.25+.3*(z+1)/2);
        }
        group.forEach((item,i)=>{
          const node=buttonsRef.current[k===0?i:serviceItems.length+i];
          if(!node) return;
          const t=i*Math.PI*2/group.length+anglesRef.current[k], z=Math.cos(t);
          node.style.transform=`translate3d(${Math.sin(t)*radius}px,${yOffset+z*vertical}px,${z*radius*.55}px) translate(-50%,-50%)`;
          node.style.opacity=String(.65+.35*(z+1)/2);
          node.style.zIndex=String(Math.round(10+z*10));
        });
      });
      frame=requestAnimationFrame(loop);
    };
    frame=requestAnimationFrame(loop);
    return ()=>cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const timer=window.setInterval(()=>{
      if(pausedRef.current || dragRef.current!==null || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const current=selected;
      const list=current.group===0?serviceItems:softwareItems;
      let index=list.findIndex(x=>x.id===current.id)+1;
      let group=current.group;
      if(index>=list.length){group=group===0?1:0;index=0;}
      choose((group===0?serviceItems:softwareItems)[index],index);
    },3500);
    return ()=>window.clearInterval(timer);
  },[selected,choose]);

  const onPointerMove=(e:React.PointerEvent<HTMLDivElement>)=>{
    const rect=stageRef.current?.getBoundingClientRect(); if(!rect)return;
    tiltRef.current.targetY=((e.clientX-rect.left)/rect.width-.5)*12;
    tiltRef.current.targetX=((e.clientY-rect.top)/rect.height-.5)*-10;
    if(dragRef.current!==null){
      const delta=(e.clientX-dragRef.current)*.008; dragRef.current=e.clientX;
      anglesRef.current[0]+=delta; anglesRef.current[1]+=delta*.7;
      targetsRef.current=[null,null];
    }
  };
  const onPointerDown=(e:React.PointerEvent<HTMLDivElement>)=>{dragRef.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);};
  const onPointerUp=(e:React.PointerEvent<HTMLDivElement>)=>{dragRef.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);};
  const renderButtons=(list:Item[],group:number,offset:number)=><>{list.map((item,index)=><button ref={el=>{buttonsRef.current[offset+index]=el;}} key={item.id} type="button" className={`${s.orbitButton} ${group===1?s.softwareButton:""}`} aria-pressed={selected.id===item.id} onClick={()=>choose(item,index)}>{item.icon} {item.title}</button>)}</>;

  return <section className={s.wrap} aria-label="About Anaira" onPointerEnter={()=>setPaused(true)} onPointerLeave={()=>{setPaused(false);tiltRef.current.targetX=0;tiltRef.current.targetY=0;}}>
    <div className={s.wrapInner}>
      <div className={s.copy}>
        {eyebrow && <div className={s.eyebrow}>{eyebrow}</div>}
        <h2>{title}</h2><p>{description}</p>
        <div className={s.actions}><Link className={s.buttonPrimary} href={buttonHref}>{buttonText}</Link><Link className={s.buttonSecondary} href="/contact">Start a project</Link></div>
        <div className={s.stats}><div><b ref={el=>{statsRef.current[0]=el;}} data-count="13">13+</b>Years of experience</div><div><b ref={el=>{statsRef.current[1]=el;}} data-count="500">500+</b>Projects delivered</div><div><b ref={el=>{statsRef.current[2]=el;}} data-count="300">300+</b>Happy clients</div></div>
      </div>
      <div className={s.showcase} onFocusCapture={()=>setPaused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setPaused(false);}}>
        <div className={s.stage} ref={stageRef} onPointerMove={onPointerMove} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
          <div className={s.world} ref={worldRef}>
            <div className={s.globe} aria-hidden="true">{Array.from({length:5},(_,i)=><i key={i} style={{"--n":i} as React.CSSProperties}/>)}</div>
            <img className={s.logo} src="/anaira-logo.png" alt="Anaira logo"/>
            {renderButtons(serviceItems,0,0)}{renderButtons(softwareItems,1,serviceItems.length)}
            {Array.from({length:118},(_,i)=><i key={i} ref={el=>{dotsRef.current[i]=el;}} className={s.particle}/>)}
          </div>
        </div>
        <div className={s.legend}><span><i/>Our services</span><span><i/>Our software</span></div>
        <div className={s.detailCard} key={selected.id}>
          {selected.image ? <img src={selected.image} alt={selected.title}/> : <i className={s.detailIcon}>{selected.icon}</i>}
          <div><b>{selected.group===1?`Anaira ${selected.title}`:selected.title}</b><span>{selected.description}</span><Link href={selected.group===1?`/projects/anaira-${selected.slug}`:`/${selected.slug}`}>View details</Link></div>
        </div>
      </div>
    </div>
    <div className={s.bottomTiles}>{tiles.map(([name,desc])=><div key={name}><b>{name}</b><span>{desc}</span></div>)}</div>
  </section>;
}
