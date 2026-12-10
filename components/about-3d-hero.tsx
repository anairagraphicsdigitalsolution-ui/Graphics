"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";

type CardKey = "growth" | "branding" | "social" | "software" | "web";
type CardSetting = { image?: string; size?: "small" | "medium" | "large" };
type Props = { eyebrow: string; title: string; description: string; heroImage: string; compact?: boolean; cardSettings?: Partial<Record<CardKey, CardSetting>>; buttonText?: string; buttonHref?: string };
export default function About3DHero({ eyebrow, title, description, heroImage, compact = false, cardSettings = {}, buttonText = "Know More About Anaira", buttonHref = "/contact" }: Props) {
  const card = (key: CardKey, fallback: string) => ({ image: cardSettings[key]?.image || fallback, size: cardSettings[key]?.size || "medium" });
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = wrap.current, scene = stage.current;
    if (!host || !scene || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(pointer:fine)").matches) return;
    const move = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      scene.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
      scene.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
    };
    const reset = () => { scene.style.setProperty("--rx", "0deg"); scene.style.setProperty("--ry", "0deg"); };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", reset);
    return () => { host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", reset); };
  }, []);
  return <section className={`ana-about3d${compact ? " ana-about3d-compact" : ""}`} aria-label="About Anaira">
    <div className="ana-about3d-bg" style={{backgroundImage:`url(${JSON.stringify(heroImage)})`}} aria-hidden="true"/>
    <div className="ana-about3d-shade" aria-hidden="true"/>
    <div className="ana-about3d-inner">
      <div className="ana-about3d-copy">
        <div className="ana-about3d-eyebrow">{eyebrow}</div>
        {compact ? <h2>{title}</h2> : <h1>{title}</h1>}
        <p>{description}</p>
        <div className="ana-about3d-pills"><span>▦ &nbsp; Since 2013</span><span>◇ &nbsp; Creative &amp; Technology</span><span>↗ &nbsp; End-to-End Support</span></div>
        <div className="ana-about3d-stats">
          <div><i>♛</i><strong>13+</strong><small>Years of Experience</small></div>
          <div><i>▱</i><strong>500+</strong><small>Projects Delivered</small></div>
          <div><i>♧</i><strong>300+</strong><small>Happy Clients</small></div>
        </div>
        <div className="ana-about3d-actions"><Link className="ana-about3d-primary" href={buttonHref}>{buttonText} <span>↗</span></Link><a className="ana-about3d-story" href="#our-approach"><b>▶</b><span>Our Story<small>Discover our approach</small></span></a></div>
      </div>
      <div className="ana-about3d-visual" ref={wrap}>
        <div className="ana-about3d-glow"/>
        <div className="ana-about3d-mountains"/>
        <div className="ana-about3d-scene" ref={stage}>
          <div className="ana-about3d-orbit orbit-a"><i/></div><div className="ana-about3d-orbit orbit-b"><i/></div><div className="ana-about3d-orbit orbit-c"/>
          <div className="ana-about3d-design-orbit design-orbit-a" aria-hidden="true"><span className="design-token token-pen">✒</span><span className="design-token token-type">Aa</span><span className="design-token token-vector">◇</span><span className="design-token token-grid">▦</span></div>
          <div className="ana-about3d-design-orbit design-orbit-b" aria-hidden="true"><span className="design-token token-palette">◉</span><span className="design-token token-crop">⌗</span><span className="design-token token-shape">⬡</span></div>
          <div className={`ana-about3d-float growth card-${card("growth","/images/homepage/expertise-5.jpg").size}`}><header>ANAIRA GROWTH <b>↗</b></header><div className="ana-about3d-card-image"><img src={card("growth","/images/homepage/expertise-5.jpg").image} alt="Anaira growth and SEO work"/></div></div>
          <div className={`ana-about3d-float branding card-${card("branding","/images/homepage/expertise-1.jpg").size}`}><header>CREATIVE DESIGN <b>✦</b></header><div className="ana-about3d-card-image"><img src={card("branding","/images/homepage/expertise-1.jpg").image} alt="Anaira creative design work"/></div></div>
          <div className={`ana-about3d-float social card-${card("social","/images/homepage/expertise-2.jpg").size}`}><header>SOCIAL MEDIA <b>◎</b></header><div className="ana-about3d-card-image"><img src={card("social","/images/homepage/expertise-2.jpg").image} alt="Anaira social media campaigns"/></div></div>
          <div className={`ana-about3d-float software card-${card("software","/images/homepage/expertise-4.jpg").size}`}><header>BUSINESS SOFTWARE <b>▦</b></header><div className="ana-about3d-card-image"><img src={card("software","/images/homepage/expertise-4.jpg").image} alt="Anaira business software"/></div></div>
          <div className={`ana-about3d-float web card-${card("web","/images/homepage/expertise-3.jpg").size}`}><header>WEB &amp; BOOKING <b>⌘</b></header><div className="ana-about3d-card-image"><img src={card("web","/images/homepage/expertise-3.jpg").image} alt="Anaira website and booking projects"/></div></div>
          <div className="ana-about3d-emblem" aria-label="Anaira Graphics and Digital Solution logo"><img src="/anaira-logo.png" alt="Anaira Graphics &amp; Digital Solution" /></div>
          <div className="ana-about3d-laptop"><div className="screen"><i/><div/><div/><div/></div><span/></div>
          <div className="ana-about3d-phone"><i/><b/><b/><b/></div>
          <div className="ana-about3d-pos"><div><i/><i/><i/><i/><i/><i/></div><span/></div>
          <div className="ana-about3d-pedestal">DESIGN · BRAND · DEVELOP · GROW</div>
          <i className="spark s1"/><i className="spark s2"/><i className="spark s3"/><i className="spark s4"/>
        </div>
        <div className="ana-about3d-years"><strong>13+</strong><span>YEARS OF IDEAS<br/>MADE REAL</span></div>
      </div>
    </div>
    <div className="ana-about3d-services"><div><b>✎</b><span><strong>Design</strong><small>Branding &amp; Creative Solutions</small></span></div><div><b>‹/›</b><span><strong>Develop</strong><small>Web, App &amp; Custom Software</small></span></div><div><b>↗</b><span><strong>Grow</strong><small>Marketing, SEO &amp; Business Growth</small></span></div><div><b>♧</b><span><strong>Support</strong><small>Reliable &amp; End-to-End Assistance</small></span></div></div>
  </section>;
}
