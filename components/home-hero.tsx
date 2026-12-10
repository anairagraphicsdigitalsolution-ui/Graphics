"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import HomeServiceHero from "@/components/home-service-hero";

type Slide = { url: string; alt?: string };
type Props = { settings: any; projects?: any[] };

export default function HomeHero({ settings, projects = [] }: Props) {
  const heroImageSources = [
    settings.hero_image_url,
    settings.heroImage,
    settings.hero_background_image_url
  ].filter((url: any) => typeof url === "string" && url.trim());
  const slides: Slide[] = [
    ...heroImageSources.map((url: string) => ({ url, alt: "Anaira homepage hero image" })),
    ...(Array.isArray(settings.hero_slides) ? settings.hero_slides.filter((x: any) => x?.url) : [])
  ].filter((slide, i, all) => all.findIndex(item => item.url === slide.url) === i);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [projectReveal, setProjectReveal] = useState(false);
  const effect = settings.hero_transition || "fade";
  const interval = Math.max(2500, Number(settings.hero_interval) || 6000);
  const threeD = settings.hero_3d_enabled !== false;

  useEffect(() => {
    if ((settings.hero_experience_mode || "service-carousel-3d") === "service-carousel-3d") return;
    if (slides.length < 2 || paused || settings.hero_autoplay === false) return;
    const id = window.setInterval(() => setIndex(v => (v + 1) % slides.length), interval);
    return () => window.clearInterval(id);
  }, [slides.length, paused, interval, settings.hero_autoplay, settings.hero_experience_mode]);

  if ((settings.hero_experience_mode || "service-carousel-3d") === "service-carousel-3d") return <HomeServiceHero settings={settings}/>;

  const handlePointerMove = (event: React.MouseEvent<HTMLElement>) => {
    if (!threeD || window.matchMedia("(max-width: 850px)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty("--pointer-x", `${x * 12}px`);
    event.currentTarget.style.setProperty("--pointer-y", `${y * 10}px`);
    event.currentTarget.style.setProperty("--rotate-y", `${x * -2.2}deg`);
    event.currentTarget.style.setProperty("--rotate-x", `${y * 1.8}deg`);
  };
  const resetPointer = (event: React.MouseEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--pointer-x", "0px");
    event.currentTarget.style.setProperty("--pointer-y", "0px");
    event.currentTarget.style.setProperty("--rotate-y", "0deg");
    event.currentTarget.style.setProperty("--rotate-x", "0deg");
  };

  const overlay = settings.hero_overlay_color || "#061b13";
  const opacity = Math.min(0.95, Math.max(0, Number(settings.hero_overlay_opacity ?? 42) / 100));
  const titleColor = settings.hero_title_color || "#ffffff";
  const accentColor = settings.hero_accent_color || "#e3b23c";
  const bodyColor = settings.hero_body_color || "#f1eadb";
  const eyebrowColor = settings.hero_eyebrow_color || accentColor;
  const metaColor = settings.hero_meta_color || "#f1eadb";
  const primaryButtonBg = settings.hero_primary_button_bg || "#e3b23c";
  const primaryButtonText = settings.hero_primary_button_text || "#102017";
  const secondaryButtonText = settings.hero_secondary_button_text || "#ffffff";
  const title1 = settings.hero_title_line1 || "We Build";
  const accent1 = settings.hero_title_accent1 || "Brands.";
  const title2 = settings.hero_title_line2 || "We Build";
  const accent2 = settings.hero_title_accent2 || "Technology.";
  const legacyStat2 = settings.hero_stat_2_value === "Design + Tech" || settings.hero_stat_2_label === "One creative partner";
  const legacyStat3 = settings.hero_stat_3_value === "End-to-End" || settings.hero_stat_3_label === "Digital solutions";
  const projectPriority = ["graphics-portfolio", "anaira-pos", "anaira-crm", "anaira-healthcare", "anaira-school-erp", "anaira-hotel-pms"];
  const projectCards = projectPriority
    .map(id => projects.find((project: any) => project?.id === id))
    .filter(Boolean)
    .concat(projects.filter((project: any) => !projectPriority.includes(project?.id)))
    .filter((project: any, index: number, list: any[]) => project?.id && list.findIndex((item: any) => item?.id === project.id) === index)
    .slice(0, 6);

  const configuredCards = Array.isArray(settings.hero_project_cards) ? settings.hero_project_cards : [];
  const projectCardsConfigured = projectCards.map((project: any, i: number) => {
    const config = configuredCards.find((item: any) => item?.project_id === project.id) || configuredCards[i] || {};
    return { ...project, ...config, id: project.id, title: config.title || project.title, image_url: config.image_url || project.image_url, kind: config.kind || project.kind, description: config.description || "", card_label: config.card_label || config.category || "", cta_label: config.cta_label || "VIEW PROJECT ↗", enabled: config.enabled !== false };
  }).filter((project: any) => project.enabled).slice(0, 6);


  return <section className={`hero home-hero ${threeD ? "home-hero-3d" : ""} hero-effect-${effect}`} style={{ backgroundColor: "#061b13", "--hero-overlay-opacity": opacity, "--hero-overlay-color": overlay, "--hero-3d-overlay-opacity": settings.hero_overlay_enabled === false ? 0 : opacity, "--hero-image-position": settings.hero_image_position || "center center", "--hero-image-fit": settings.hero_image_fit || "cover", "--hero-3d-bg-opacity": settings.hero_3d_background_enabled === false ? 0 : Math.min(.95, Math.max(0, Number(settings.hero_3d_background_opacity ?? 70) / 100)), "--hero-scene": slides[index]?.url ? `url("${slides[index].url}")` : (settings.hero_3d_image_url ? `url("${settings.hero_3d_image_url}")` : `url("/images/anaira-hero-stage-v10.jpg")`), "--hero-card-width": `${Math.max(230,Math.min(340,Number(settings.hero_card_width)||300))}px`, "--hero-card-glow": `${Math.max(10,Math.min(100,Number(settings.hero_card_glow??70)))/100}`, "--hero-card-side-inset": `${Math.max(0,Math.min(12,Number(settings.hero_card_side_inset??2)))}%`, "--hero-card-row-1": `${Math.max(5,Math.min(22,Number(settings.hero_card_row_1??12)))}%`, "--hero-card-row-2": `${Math.max(28,Math.min(52,Number(settings.hero_card_row_2??40)))}%`, "--hero-card-row-3": `${Math.max(55,Math.min(82,Number(settings.hero_card_row_3??68)))}%` } as React.CSSProperties}
    onMouseMove={handlePointerMove} onMouseLeave={e => { setPaused(false); if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setProjectReveal(false); resetPointer(e); }} onMouseEnter={() => { if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setProjectReveal(true); }} onFocusCapture={() => setProjectReveal(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setProjectReveal(false); }}>
    <div className={`hero-slides ${threeD ? "hero-slides-3d" : ""}`} aria-hidden="true" style={{ backgroundColor: "#071a14" }}>
      {slides.map((slide, i) => <div key={`${slide.url}-${i}`} className={`hero-slide ${i === index ? "is-active" : ""}`} style={{ backgroundImage: `url("${slide.url}")`, backgroundPosition: settings.hero_image_position || "center center", backgroundSize: settings.hero_image_fit || "cover", transitionDuration: effect === "fade" ? "1200ms" : "900ms" }} />)}
      {settings.hero_overlay_enabled !== false && <><div className="hero-overlay" style={{ backgroundColor: overlay, opacity: threeD ? Math.min(.72, opacity * .72) : opacity }}/><div className="hero-tint"/></>}
    </div>
    {threeD && <>
      <div className="hero-3d-scene" aria-hidden="true">
        
        <div className="hero-3d-shade"/>
        <div className="hero-3d-glow hero-3d-glow-one"/>
        <div className="hero-3d-glow hero-3d-glow-two"/>
      </div>
      <div
        className={`hero-spatial-stage ${projectReveal ? "is-project-revealed" : ""}`}
        aria-label="Interactive Anaira digital globe and project selector"
        tabIndex={0}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target.closest("a")) return;
          if (window.matchMedia("(max-width: 850px), (hover: none)").matches) {
            setProjectReveal(value => !value);
          }
        }}
        onKeyDown={(event) => {
          if ((event.key === "Enter" || event.key === " ") && !(event.target as HTMLElement).closest("a")) {
            event.preventDefault();
            setProjectReveal(value => !value);
          }
        }}
      >
        <svg className="anaira-globe-connectors" aria-hidden="true" viewBox="0 0 1000 650" preserveAspectRatio="none" style={{display:settings.hero_globe_connectors_enabled===false?"none":"block"}}>
          <defs>
            <filter id="anaira-wire-glow"><feGaussianBlur stdDeviation="3.2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            <linearGradient id="anaira-wire-gradient" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ff514b" stopOpacity=".12"/><stop offset=".5" stopColor="#ff8170" stopOpacity=".95"/><stop offset="1" stopColor="#ff514b" stopOpacity=".12"/></linearGradient>
          </defs>
          <g className="anaira-wire-lines" filter="url(#anaira-wire-glow)">
            <path id="anaira-wire-path-1" d="M145 105 C255 105 335 205 500 325"/>
            <path id="anaira-wire-path-2" d="M855 105 C745 105 665 205 500 325"/>
            <path id="anaira-wire-path-3" d="M145 325 C270 325 340 325 500 325"/>
            <path id="anaira-wire-path-4" d="M855 325 C730 325 660 325 500 325"/>
            <path id="anaira-wire-path-5" d="M145 545 C255 545 335 445 500 325"/>
            <path id="anaira-wire-path-6" d="M855 545 C745 545 665 445 500 325"/>
            <path id="anaira-card-cable-left" className="anaira-wire-side" d="M145 105 C48 180 48 250 145 325 C48 400 48 470 145 545"/>
            <path id="anaira-card-cable-right" className="anaira-wire-side" d="M855 105 C952 180 952 250 855 325 C952 400 952 470 855 545"/>
            <path id="anaira-card-cable-top" className="anaira-wire-orbit" d="M145 105 C360 8 640 8 855 105"/>
            <path id="anaira-card-cable-bottom" className="anaira-wire-orbit" d="M145 545 C360 642 640 642 855 545"/>
          </g>
          <g className="anaira-wire-sparks" filter="url(#anaira-wire-glow)" aria-hidden="true">
            <circle r="5.2" className="anaira-current-spark"><animateMotion dur="5.2s" repeatCount="indefinite"><mpath href="#anaira-wire-path-1"/></animateMotion></circle>
            <circle r="3.1" className="anaira-current-spark-core"><animateMotion dur="5.2s" begin="-2.1s" repeatCount="indefinite"><mpath href="#anaira-wire-path-1"/></animateMotion></circle>
            <circle r="5.2" className="anaira-current-spark"><animateMotion dur="5.8s" repeatCount="indefinite"><mpath href="#anaira-wire-path-2"/></animateMotion></circle>
            <circle r="3.1" className="anaira-current-spark-core"><animateMotion dur="5.8s" begin="-2.8s" repeatCount="indefinite"><mpath href="#anaira-wire-path-2"/></animateMotion></circle>
            <circle r="5.2" className="anaira-current-spark"><animateMotion dur="4.8s" repeatCount="indefinite"><mpath href="#anaira-wire-path-3"/></animateMotion></circle>
            <circle r="3.1" className="anaira-current-spark-core"><animateMotion dur="4.8s" begin="-2.4s" repeatCount="indefinite"><mpath href="#anaira-wire-path-3"/></animateMotion></circle>
            <circle r="5.2" className="anaira-current-spark"><animateMotion dur="5.4s" repeatCount="indefinite"><mpath href="#anaira-wire-path-4"/></animateMotion></circle>
            <circle r="3.1" className="anaira-current-spark-core"><animateMotion dur="5.4s" begin="-2.7s" repeatCount="indefinite"><mpath href="#anaira-wire-path-4"/></animateMotion></circle>
            <circle r="5.2" className="anaira-current-spark"><animateMotion dur="6.2s" repeatCount="indefinite"><mpath href="#anaira-wire-path-5"/></animateMotion></circle>
            <circle r="3.1" className="anaira-current-spark-core"><animateMotion dur="6.2s" begin="-3.1s" repeatCount="indefinite"><mpath href="#anaira-wire-path-5"/></animateMotion></circle>
            <circle r="5.2" className="anaira-current-spark"><animateMotion dur="5.6s" repeatCount="indefinite"><mpath href="#anaira-wire-path-6"/></animateMotion></circle>
            <circle r="3.1" className="anaira-current-spark-core"><animateMotion dur="5.6s" begin="-2.6s" repeatCount="indefinite"><mpath href="#anaira-wire-path-6"/></animateMotion></circle>
            <circle r="5.2" className="anaira-current-spark"><animateMotion dur="6.4s" repeatCount="indefinite"><mpath href="#anaira-card-cable-left"/></animateMotion></circle>
            <circle r="3.1" className="anaira-current-spark-core"><animateMotion dur="6.4s" begin="-3.0s" repeatCount="indefinite"><mpath href="#anaira-card-cable-left"/></animateMotion></circle>
            <circle r="5.2" className="anaira-current-spark"><animateMotion dur="6.8s" repeatCount="indefinite"><mpath href="#anaira-card-cable-right"/></animateMotion></circle>
            <circle r="3.1" className="anaira-current-spark-core"><animateMotion dur="6.8s" begin="-3.2s" repeatCount="indefinite"><mpath href="#anaira-card-cable-right"/></animateMotion></circle>
            <circle r="5.2" className="anaira-current-spark"><animateMotion dur="7.2s" repeatCount="indefinite"><mpath href="#anaira-card-cable-top"/></animateMotion></circle>
            <circle r="3.1" className="anaira-current-spark-core"><animateMotion dur="7.2s" begin="-3.4s" repeatCount="indefinite"><mpath href="#anaira-card-cable-top"/></animateMotion></circle>
            <circle r="5.2" className="anaira-current-spark"><animateMotion dur="7.6s" repeatCount="indefinite"><mpath href="#anaira-card-cable-bottom"/></animateMotion></circle>
            <circle r="3.1" className="anaira-current-spark-core"><animateMotion dur="7.6s" begin="-3.7s" repeatCount="indefinite"><mpath href="#anaira-card-cable-bottom"/></animateMotion></circle>
          </g>
          <g className="anaira-wire-nodes">
            <circle cx="145" cy="105" r="5"/><circle cx="855" cy="105" r="5"/>
            <circle cx="145" cy="325" r="5"/><circle cx="855" cy="325" r="5"/>
            <circle cx="145" cy="545" r="5"/><circle cx="855" cy="545" r="5"/>
            <circle cx="500" cy="325" r="6"/>
          </g>
        </svg>
        {settings.hero_globe_enabled!==false&&<div className="anaira-globe-wrap" aria-label="Rotating Anaira digital network globe with Anaira logo" style={{"--globe-size":`${Math.max(200,Math.min(380,Number(settings.hero_globe_size)||400))}px`,"--globe-speed":`${Math.max(12,Math.min(90,Number(settings.hero_globe_rotation_seconds)||32))}s`,"--globe-x":`${Math.max(35,Math.min(65,Number(settings.hero_globe_left??50)))}%`,"--globe-y":`${Math.max(20,Math.min(65,Number(settings.hero_globe_top??40)))}%`,"--globe-color":settings.hero_globe_color||"#ff493d","--globe-highlight":settings.hero_globe_highlight||"#ffb18a","--globe-logo-speed":`${Math.max(4,Math.min(30,Number(settings.hero_globe_logo_rotation_seconds)||10))}s`,"--globe-logo-scale":`${Math.max(45,Math.min(110,Number(settings.hero_globe_logo_scale)||82))}%`,"--globe-base-glow":`${Math.max(10,Math.min(100,Number(settings.hero_globe_pedestal_intensity)||70))/100}`} as React.CSSProperties}>
          <div className="anaira-globe-aura"/>
          <div className="anaira-globe-orbit anaira-globe-orbit-a"/>
          <div className="anaira-globe-orbit anaira-globe-orbit-b"/>
          <div className="anaira-globe-sphere">
            <div className="anaira-globe-latitudes"/>
            <div className="anaira-globe-longitudes"/>
            <div className="anaira-globe-meridian"/>
            <div className="anaira-globe-grid" aria-hidden="true">{Array.from({length:10},(_,i)=><i key={i} className={i<5?"globe-longitude":"globe-latitude"}/>)}</div>
            <div className="anaira-globe-network">
              {Array.from({length:Math.max(8,Math.min(28,Number(settings.hero_globe_nodes)||18))},(_,i)=><i key={i} style={{"--node-x":`${(i*47+13)%88+6}%`,"--node-y":`${(i*67+9)%82+9}%`,"--node-delay":`${(i%7)*-.42}s`} as React.CSSProperties}/>)}
            </div>
            <div className="anaira-globe-core" aria-label="Rotating Anaira logo">
              <img src={settings.hero_globe_logo_url || "/anaira-logo.png"} alt="Anaira Graphics & Digital Solution" />
            </div>
          </div>
          <div className="anaira-globe-base-light"/>
          <div className="anaira-globe-pedestal" aria-hidden="true"><i/><i/><i/><span/></div>
        </div>}
                <div className="hero-project-cards" id="anaira-hero-project-cards">
          {projectCardsConfigured.map((project: any, i: number) => (
            <Link href={project.href || `/projects/${project.id}`} className={`hero-project-card hero-project-card-${i + 1}`} key={project.id} tabIndex={0} aria-label={`Open ${project.title} project`}>
              <div className="hero-project-card-visual">
                {project.image_url ? <img src={project.image_url} alt="" loading="lazy"/> : <span className="project-card-symbol">{project.kind === "creative" ? "✦" : project.id.includes("hotel") || project.id.includes("booking") ? "⌂" : project.id.includes("healthcare") ? "✚" : project.id.includes("pos") ? "▣" : "◈"}</span>}
                <span className="project-card-open">↗</span>
              </div>
              <div className="hero-project-card-copy"><small>{project.card_label || (project.kind === "product" ? "ANAIRA PRODUCT" : project.kind === "creative" ? "CREATIVE PORTFOLIO" : project.kind === "website" ? "WEBSITE PROJECT" : project.kind === "service" ? "ANAIRA SERVICE" : "SOFTWARE PROJECT")}</small><strong>{project.title}</strong>{project.description ? <em className="hero-project-card-description">{project.description}</em> : null}<span>{project.cta_label || "VIEW PROJECT ↗"}</span></div>
            </Link>
          ))}
        </div>
      </div>
      <div className="hero-3d-particle-field" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ "--particle": i, left: `${(i * 53 + 7) % 100}%`, top: `${(i * 37 + 11) % 100}%` } as React.CSSProperties} />)}
      </div>
    </>}
    <div className="container hero-content hero-3d-content">
      <div className="eyebrow" style={{ color: eyebrowColor }}><span className="hero-location-pin">⌖</span>{settings.hero_location || "KULLU, HIMACHAL PRADESH"}<i/></div>
      <h1 style={{ color: titleColor }}><span className="hero-title-line"><span>{title1}</span> <em style={{ color: accentColor }}>{accent1}</em></span><span className="hero-title-line"><span>{title2}</span> <em style={{ color: accentColor }}>{accent2}</em></span></h1>
      <p style={{ color: bodyColor }}>{settings.hero_description || "Creative Design, Powerful Software & Digital Platforms for Hospitality, Healthcare, Education, Retail and Growing Businesses."}</p>
      <div className="hero-actions"><Link className="btn hero-3d-primary" style={{ backgroundColor: primaryButtonBg, borderColor: primaryButtonBg, color: primaryButtonText }} href="/portfolio">{settings.primary_cta || "Explore Our Work"} <span>→</span></Link><Link className="btn outline hero-3d-secondary" style={{ color: secondaryButtonText, borderColor: accentColor }} href="/contact">{settings.secondary_cta || "Start a Project"} <span>→</span></Link></div>
      <div className="hero-meta hero-3d-stats" style={{ color: metaColor }}><div><strong>{settings.hero_stat_1_value || "2013"}</strong><span>{settings.hero_stat_1_label || "Established"}</span></div><div><strong>{legacyStat2 ? "100+" : (settings.hero_stat_2_value || "100+")}</strong><span>{legacyStat2 ? "Projects" : (settings.hero_stat_2_label || "Projects")}</span></div><div><strong>{settings.hero_stat_clients_value || "50+"}</strong><span>{settings.hero_stat_clients_label || "Business Clients"}</span></div><div><strong>{legacyStat3 ? "10+" : (settings.hero_stat_3_value || "10+")}</strong><span>{legacyStat3 ? "Own Products" : (settings.hero_stat_3_label || "Own Products")}</span></div></div>
    </div>
    {slides.length > 1 && <><div className={`hero-controls ${threeD ? "hero-controls-3d" : ""}`}><button type="button" aria-label="Previous slide" onClick={() => setIndex(v => (v - 1 + slides.length) % slides.length)}>‹</button><span>{String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span><button type="button" aria-label="Next slide" onClick={() => setIndex(v => (v + 1) % slides.length)}>›</button></div><div className={`hero-dots ${threeD ? "hero-dots-3d" : ""}`}>{slides.map((_, i) => <button key={i} type="button" aria-label={`Go to slide ${i + 1}`} className={i === index ? "active" : ""} onClick={() => setIndex(i)}/>)}</div></>}
  </section>;
}
