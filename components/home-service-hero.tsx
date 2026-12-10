"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Palette, Code2, Monitor, TrendingUp, BedDouble, HeartPulse, Sparkles } from "lucide-react";
import { defaultHeroServiceCards } from "@/lib/home-hero-defaults";
import AnairaThreeCarousel from "@/components/anaira-three-carousel";

type ServiceCard = {
  id: string; title: string; eyebrow: string; description: string; image_url: string;
  thumbnail_url?: string; primary_label: string; primary_url: string;
  secondary_label: string; secondary_url: string; enabled: boolean; accent?: string;
  accent_secondary?: string; features?: string[]; icon?: string;
};
type Props = { settings: Record<string, any> };

function ServiceGlyph({ title }: { title: string }) {
  const t = title.toLowerCase();
  const Icon = t.includes("graphic") || t.includes("design") ? Palette
    : t.includes("software") ? Code2 : t.includes("website") || t.includes("web") ? Monitor
    : t.includes("marketing") || t.includes("growth") ? TrendingUp
    : t.includes("hospital") || t.includes("hotel") ? BedDouble
    : t.includes("health") || t.includes("clinic") ? HeartPulse : Sparkles;
  return <Icon aria-hidden="true" strokeWidth={1.6} />;
}

export default function HomeServiceHero({ settings }: Props) {
  const cards = useMemo(() => {
    const source = Array.isArray(settings.hero_service_cards) && settings.hero_service_cards.length
      ? settings.hero_service_cards : defaultHeroServiceCards;
    const enabled = source.filter((c: ServiceCard) => c && c.enabled !== false && c.title);
    if (!(Array.isArray(settings.hero_service_cards) && settings.hero_service_cards.length)) {
      const order = ["hospitality-solutions", "healthcare-solutions", "graphic-design", "website-development", "digital-marketing", "software-development"];
      enabled.sort((a: ServiceCard, b: ServiceCard) => {
        const ai = order.indexOf(a.id), bi = order.indexOf(b.id);
        return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
      });
    }
    const limit = Math.max(3, Math.min(8, Number(settings.hero_reference_card_count) || 5));
    return enabled.slice(0, limit);
  }, [settings.hero_service_cards, settings.hero_reference_card_count]);

  const startAt = Math.max(0, cards.findIndex((c: ServiceCard) => c.id === (settings.hero_service_default_id || "graphic-design")));
  const [active, setActive] = useState(startAt);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [bgOffset, setBgOffset] = useState({ x: 0, y: 0 });
  const [progress, setProgress] = useState(false);
  const pointerStart = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const current = cards[active] || cards[0];
  const autoplay = settings.hero_reference_autoplay !== false && settings.hero_service_autoplay_enabled !== false && cards.length > 1 && settings.hero_service_reduced_motion !== true;
  const interval = Math.max(3000, Math.min(20000, Number(settings.hero_reference_interval_ms || settings.hero_service_interval_ms) || 4500));
  const accent = current?.accent || settings.hero_reference_accent || "#ffb347";
  const accent2 = current?.accent_secondary || settings.hero_reference_accent_secondary || "#ff4fa0";
  const style = {
    "--pc": accent, "--pc2": accent2,
    "--hero-ref-height": `${Math.max(680, Math.min(760, Number(settings.hero_reference_height) || 760))}px`,
    "--hero-ref-duration": `${settings.hero_service_reduced_motion === true ? 0 : 700}ms`,
    "--hero-bg-top": settings.hero_reference_bg_top || "#05302a",
    "--hero-bg-mid": settings.hero_reference_bg_mid || "#031812",
    "--hero-bg-bottom": settings.hero_reference_bg_bottom || "#020f0b",
    "--hero-overlay": settings.hero_reference_overlay_color || "#020f0b",
    "--hero-overlay-alpha": `${Math.max(0,Math.min(100,Number(settings.hero_reference_overlay_opacity??72)))/100}`,
    "--hero-copy-width": `${Math.max(380,Math.min(760,Number(settings.hero_reference_copy_width)||560))}px`,
    "--hero-stage-height": `${Math.max(480,Math.min(900,Number(settings.hero_reference_stage_height)||620))}px`,
  } as React.CSSProperties;

  const sceneConfig = useMemo(() => ({
    cardWidth: settings.hero_reference_card_width,
    cardHeight: settings.hero_reference_card_height,
    cardSpacing: settings.hero_reference_3d_spacing,
    sideScale: settings.hero_reference_side_scale,
    activeScale: settings.hero_reference_active_scale,
    sideAngle: settings.hero_reference_side_angle,
    cardDepth: settings.hero_reference_depth,
    cardIconColor: settings.hero_card_icon_color || "",
    cardEyebrowColor: settings.hero_card_eyebrow_color || "",
    cardTitleColor: settings.hero_card_title_color || "#ffffff",
    cardActionColor: settings.hero_card_action_color || "",
    platformEnabled: settings.hero_reference_platform_enabled,
    platformY: settings.hero_reference_platform_y,
    reflectionOpacity: settings.hero_reference_reflection_opacity,
    platformRadius: settings.hero_reference_platform_radius,
    innerRingRadius: settings.hero_reference_inner_ring_radius,
    cameraFov: settings.hero_reference_camera_fov,
    cameraDistance: settings.hero_reference_camera_distance,
    particleCount: settings.hero_reference_particle_count,
  }), [settings.hero_reference_card_width, settings.hero_reference_card_height, settings.hero_reference_3d_spacing, settings.hero_reference_side_scale, settings.hero_reference_active_scale, settings.hero_reference_side_angle, settings.hero_reference_depth, settings.hero_reference_platform_enabled, settings.hero_reference_platform_y, settings.hero_reference_reflection_opacity, settings.hero_reference_platform_radius, settings.hero_reference_inner_ring_radius, settings.hero_reference_camera_fov, settings.hero_reference_camera_distance, settings.hero_reference_particle_count]);

  useEffect(() => {
    const selected = cards.findIndex((c: ServiceCard) => c.id === (settings.hero_service_default_id || "graphic-design"));
    setActive(selected >= 0 ? selected : 0);
  }, [settings.hero_service_default_id, cards.length]);

  const go = useCallback((index: number) => {
    if (!cards.length) return;
    setActive((index + cards.length) % cards.length);
    setTilt({ x: 0, y: 0 });
    setProgress(false);
    setPaused(true);
  }, [cards.length]);

  useEffect(() => {
    if (!autoplay || paused) return;
    const timer = window.setInterval(() => {
      setActive(v => (v + 1) % cards.length);
      setTilt({ x: 0, y: 0 });
    }, interval);
    return () => window.clearInterval(timer);
  }, [autoplay, paused, interval, cards.length]);

  useEffect(() => {
    if (!autoplay || paused) { setProgress(false); return; }
    setProgress(true);
    const id = window.setTimeout(() => setProgress(false), interval);
    return () => window.clearTimeout(id);
  }, [active, autoplay, paused, interval]);

  useEffect(() => {
    if (settings.hero_reference_particles === false || settings.hero_service_reduced_motion === true) return;
    const canvas = document.querySelector<HTMLCanvasElement>(".anaira-exact-particles");
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let frame = 0;
    let width = 0, height = 0;
    let particles: {x:number;y:number;r:number;v:number;a:number}[] = [];
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width; height = rect.height;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = Array.from({length:Math.round(width/22)},()=>({x:Math.random()*width,y:Math.random()*height,r:Math.random()*1.8+.4,v:Math.random()*.35+.1,a:Math.random()*.6+.2}));
    };
    resize();
    window.addEventListener("resize",resize);
    const draw = () => {
      context.clearRect(0,0,width,height);
      particles.forEach(p=>{
        p.y-=p.v;
        if(p.y < -5){p.y=height+5;p.x=Math.random()*width;}
        context.globalAlpha=p.a;
        context.fillStyle=accent;
        context.shadowColor=accent;
        context.shadowBlur=8;
        context.beginPath();context.arc(p.x,p.y,p.r,0,Math.PI*2);context.fill();
      });
      context.globalAlpha=1;
      frame=window.requestAnimationFrame(draw);
    };
    frame=window.requestAnimationFrame(draw);
    return ()=>{window.cancelAnimationFrame(frame);window.removeEventListener("resize",resize);};
  },[settings.hero_reference_particles,settings.hero_service_reduced_motion,accent]);

  const onStageMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (settings.hero_reference_parallax === false) return;
    setBgOffset({ x: (event.clientX / window.innerWidth - .5) * -26, y: (event.clientY / window.innerHeight - .5) * -18 });
    const card = stageRef.current?.querySelector<HTMLElement>(".anaira-exact-card[data-offset='0']");
    if (!card || settings.hero_reference_card_tilt === false) return;
    const r = card.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - .5;
    const y = (event.clientY - r.top) / r.height - .5;
    if (Math.abs(x) > .8 || Math.abs(y) > .8) { setTilt({ x: 0, y: 0 }); return; }
    setTilt({ x: x * 16, y: -y * 14 });
  };

  if (!cards.length) return <section className="anaira-exact-hero"><div className="anaira-exact-copy"><h1>End-to-End <span>Digital Solutions</span></h1></div></section>;

  return (
    <section className="anaira-exact-hero" style={style}>
      <div className="anaira-exact-bg" aria-hidden="true" style={{ transform: `translate(${bgOffset.x}px,${bgOffset.y}px)` }}>
        <div className="anaira-exact-bg-image" key={current.id} style={{ backgroundImage: `url("${current.image_url}")` }} />
      </div>
      <div className="anaira-exact-overlay" aria-hidden="true" />
      {settings.hero_reference_particles !== false && <canvas className="anaira-exact-particles" aria-hidden="true" />}
      <div className="anaira-exact-layout">
        <div className="anaira-exact-copy" key={`${current.id}-copy`}>
          <p className="eyebrow" style={{color:settings.hero_service_eyebrow_color||"#eab944"}}>{current.eyebrow || "CREATIVE · BRANDING · VISUAL IDENTITY"}</p>
          <h1 style={{color:settings.hero_service_heading_color||"#ffffff"}}><span style={{background:"none",WebkitTextFillColor:settings.hero_service_title_color||current.accent||"#f4bd4f",color:settings.hero_service_title_color||current.accent||"#f4bd4f"}}>{current.title}</span></h1>
          <p className="lead" style={{color:settings.hero_service_description_color||"#f0f2ed"}}>{current.description || settings.hero_service_description || "Creative, digital and technology solutions that create real business impact."}</p>
          <div className="tags" style={{"--hero-chip-text":settings.hero_service_chip_text_color||"#eab944"} as React.CSSProperties}>{(current.features?.length ? current.features : ["Brand Identity", "Campaign Creatives", "Print & Packaging"]).slice(0,3).map((x:string)=><span key={x}>{x}</span>)}</div>
          <div className="btns" style={{"--hero-primary-btn-text":settings.hero_service_primary_button_text_color||"#171006","--hero-secondary-btn-text":settings.hero_service_secondary_button_text_color||"#ffffff"} as React.CSSProperties}>
            <Link className="btn primary" href={current.primary_url || "/services"}>{current.primary_label || "Explore Services"} <b>→</b></Link>
            <Link className="btn secondary" href={current.secondary_url || "/portfolio"}>{current.secondary_label || "View Projects"} ↗</Link>
          </div>
          <div className="stats" style={{"--hero-stat-value":settings.hero_service_stat_value_color||"#eab944","--hero-stat-label":settings.hero_service_stat_label_color||"#d8ddd8"} as React.CSSProperties}>
            <div><b>{settings.hero_stat_1_value || "2013"}</b><small>{settings.hero_stat_1_label || "Established"}</small></div>
            <div><b>{settings.hero_stat_2_value || "Design + Tech"}</b><small>{settings.hero_stat_2_label || "One creative partner"}</small></div>
            <div><b>{settings.hero_stat_clients_value || "50+"}</b><small>{settings.hero_stat_clients_label || "Business Clients"}</small></div>
          </div>
        </div>
        <div
          ref={stageRef}
          className="anaira-exact-stage"
          role="region"
          aria-label="Anaira services carousel"
          tabIndex={0}
          onMouseMove={onStageMove}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => { setPaused(false); setTilt({x:0,y:0}); }}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          onKeyDown={e => { if(e.key==="ArrowLeft"){e.preventDefault();go(active-1);} if(e.key==="ArrowRight"){e.preventDefault();go(active+1);} }}
          onPointerDown={e => { pointerStart.current=e.clientX; }}
          onPointerUp={e => { if(pointerStart.current===null)return;const d=e.clientX-pointerStart.current;pointerStart.current=null;if(Math.abs(d)>60)go(active+(d<0?1:-1)); }}
        >
          <AnairaThreeCarousel
            cards={cards}
            active={active}
            onSelect={go}
            enabled={settings.hero_reference_three_d !== false}
            config={sceneConfig}
          />
          <div className="anaira-exact-pad" aria-hidden="true">
            <span className="anaira-ramp-base" />
            <span className="anaira-ramp-top" />
            <span className="anaira-ramp-ring anaira-ramp-ring-outer" />
            <span className="anaira-ramp-ring anaira-ramp-ring-inner" />
            <span className="anaira-ramp-core-glow" />
          </div>
          <div className="anaira-exact-cards">
            {cards.map((card:ServiceCard,index:number)=>{
              let offset=((index-active)%cards.length+cards.length)%cards.length;
              if(offset>cards.length/2)offset-=cards.length;
              const selected=offset===0;
              const visible=Math.abs(offset)<=2;
              return <button
                type="button" key={card.id}
                className={`anaira-exact-card ${selected?"selected":""} ${visible?"visible":""}`}
                data-offset={offset}
                style={{
                  "--o":offset,
                  "--card-x":`${offset*(Number(settings.hero_reference_card_spacing)||230)}px`,
                  "--card-accent":card.accent||accent,
                  "--card-accent2":card.accent_secondary||accent2,
                  "--card-image":`url("${card.thumbnail_url||card.image_url}")`,
                  "--card-rx":selected?`${tilt.y}deg`:"0deg",
                  "--card-ry":selected?`${tilt.x}deg`:"0deg",
                } as React.CSSProperties}
                onClick={()=>go(index)} aria-pressed={selected} aria-label={`Select ${card.title}`} tabIndex={visible?0:-1}
              >
                <span className="card-icon"><ServiceGlyph title={card.title}/></span>
                <small className="card-kicker">{String(index+1).padStart(2,"0")} / {card.eyebrow||"ANAIRA SERVICES"}</small>
                <strong className="card-title">{card.title}</strong>
                <span className="card-shot" />
                <span className="card-go">{selected?"SELECTED":"EXPLORE"} <b>↗</b></span>
              </button>;
            })}
          </div>
          {settings.hero_reference_controls_enabled !== false && <div className="anaira-exact-controls">
            {settings.hero_reference_arrows_enabled !== false && <button type="button" aria-label="Previous service" onClick={()=>go(active-1)}>←</button>}
            {settings.hero_reference_dots_enabled !== false && <div className="dots">{cards.map((c:ServiceCard,i:number)=><button type="button" key={c.id} aria-label={`Go to ${c.title}`} aria-current={i===active?"true":undefined} onClick={()=>go(i)}/>)}</div>}
            {settings.hero_reference_arrows_enabled !== false && <button type="button" aria-label="Next service" onClick={()=>go(active+1)}>→</button>}
            {settings.hero_reference_progress_enabled !== false && <div className={`progress ${progress?"running":""}`} key={`${active}-${progress}`}><i style={{animationDuration:`${interval}ms`}}/></div>}
          </div>}
          {settings.hero_reference_counter_enabled !== false && <div className="anaira-exact-count">{String(active+1).padStart(2,"0")} <span>/</span> {String(cards.length).padStart(2,"0")}<small>SELECT A SERVICE</small></div>}
        </div>
      </div>
      {settings.hero_reference_bottom_strip_enabled !== false && <div className="anaira-exact-bottom"><span>✦ {settings.hero_bottom_label_1||"Custom Solutions"}</span><span>◇ {settings.hero_bottom_label_2||"Industry Ready"}</span><span>⌘ {settings.hero_bottom_label_3||"Cloud & Secure"}</span><span>◉ {settings.hero_bottom_label_4||"Ongoing Support"}</span><span>∞ {settings.hero_bottom_label_5||"Scalable & Future Ready"}</span></div>}
    </section>
  );
}
