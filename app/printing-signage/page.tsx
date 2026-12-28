import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/site-shell";
import { getPortfolioContent } from "@/lib/content";
import { printingSignageDefaults as defaults } from "@/lib/printing-signage-content";
import "./printing-signage.css";

export const metadata: Metadata = {
  title: "Printing & Signage Solutions | Anaira Graphics & Digital Solution",
  description: "Flex banners, hoardings, shop boards, outdoor signage, event backdrops, menus, brochures, catalogues and print-ready artwork by Anaira in Kullu, Himachal Pradesh."
};

export const revalidate = 0;

export default async function PrintingSignagePage() {
  const { settings } = await getPortfolioContent();
  const data = { ...defaults, ...(settings.printing_signage_page || {}) };
  const services = (Array.isArray(data.services) ? data.services : defaults.services).filter((item: any) => item.enabled !== false);
  const gallery = (Array.isArray(data.gallery) ? data.gallery : []).filter((item: any) => item.enabled !== false && item.image);
  const whatsapp = String(data.whatsapp || defaults.whatsapp).replace(/\D/g, "");
  const enquiry = (title = "Printing & Signage") => `https://wa.me/${whatsapp}?text=${encodeURIComponent("Hello Anaira, I would like to enquire about " + title + ". Please guide me with the next steps.")}`;

  if (data.pageEnabled === false) return <SiteLayout><main className="ps-disabled"><h1>This service page is being updated.</h1><Link href="/services">Explore all services</Link></main></SiteLayout>;

  return <SiteLayout>
    <main className="ps-page" style={{ ["--ps-bg" as any]: data.backgroundColor, ["--ps-accent" as any]: data.accentColor, ["--ps-ink" as any]: data.textColor }}>
      <section className="ps-hero" style={{ backgroundImage: `linear-gradient(90deg, ${data.heroOverlayColor || defaults.heroOverlayColor}${Math.round(Number(data.heroOverlayOpacity ?? 82) * 2.55).toString(16).padStart(2,"0")} 0%, rgba(7,31,21,.48) 100%), url("${data.heroImage || defaults.heroImage}")` }}>
        <div className="container ps-hero-inner">
          <span className="ps-eyebrow">{data.eyebrow}</span>
          <h1>{data.title}</h1>
          <p>{data.description}</p>
          <div className="ps-hero-actions"><a href={enquiry()} target="_blank" rel="noreferrer">{data.ctaButton || "Discuss your project"} <span>↗</span></a><span>ANAIRA · KULLU · INDIA</span></div>
        </div>
        <div className="ps-hero-mark">PRINT <i/> SIGN <i/> DISPLAY</div>
      </section>

      <section className="ps-intro section"><div className="container ps-intro-grid"><div><span className="ps-kicker">{data.introEyebrow}</span><h2>{data.introTitle}</h2></div><div><p>{data.intro}</p><div className="ps-proof"><span>01&nbsp; Purpose-led design</span><span>02&nbsp; Print-aware artwork</span><span>03&nbsp; Clear communication</span></div></div></div></section>

      <section className="ps-services section"><div className="container">
        <div className="ps-section-heading"><div><span className="ps-kicker">WHAT WE CREATE</span><h2>{data.printTitle}</h2></div><p>{data.printDescription}</p></div>
        <div className="ps-grid">{services.filter((s: any) => /flex|hoarding|backdrop|menu|brochure|flyer|catalogue|cmyk|print/i.test(s.title + " " + s.tag)).map((item: any, i: number) => <article className="ps-card" key={item.title}><div className="ps-card-image"><img src={item.image || defaults.heroImage} alt={item.title}/><span>{String(i+1).padStart(2,"0")}</span></div><div className="ps-card-body"><span className="ps-tag">{item.tag}</span><h3>{item.title}</h3><p>{item.description}</p><ul>{(item.items || []).map((line: string) => <li key={line}>{line}</li>)}</ul><a href={enquiry(item.title)} target="_blank" rel="noreferrer">Enquire about this service <b>↗</b></a></div></article>)}</div>
      </div></section>

      <section className="ps-signage section"><div className="container">
        <div className="ps-section-heading"><div><span className="ps-kicker">MAKE YOUR LOCATION STAND OUT</span><h2>{data.signageTitle}</h2></div><p>{data.signageDescription}</p></div>
        <div className="ps-signage-feature">{services.filter((s: any) => /signage|shop board|outdoor/i.test(s.title + " " + s.tag)).map((item: any) => <article key={item.title}><img src={item.image || defaults.heroImage} alt={item.title}/><div><span className="ps-tag">{item.tag}</span><h3>{item.title}</h3><p>{item.description}</p><ul>{(item.items || []).map((line: string) => <li key={line}>{line}</li>)}</ul><a href={enquiry(item.title)} target="_blank" rel="noreferrer">Request a signage enquiry ↗</a></div></article>)}</div>
      </div></section>

      <section className="ps-process section"><div className="container"><div className="ps-section-heading"><div><span className="ps-kicker">A SIMPLE PROCESS</span><h2>{data.processTitle}</h2></div><p>Good print work starts with a clear brief and careful review before final output.</p></div><div className="ps-process-grid">{(data.process || defaults.process).map((step: string, i: number) => <article key={step}><span>0{i+1}</span><h3>{step}</h3></article>)}</div></div></section>

      {gallery.length > 0 && <section className="ps-gallery section"><div className="container"><div className="ps-section-heading"><div><span className="ps-kicker">WORK & INSPIRATION</span><h2>{data.galleryTitle}</h2></div><p>{data.galleryDescription}</p></div><div className="ps-gallery-grid">{gallery.map((item: any) => <figure key={item.id || item.image}><img src={item.image} alt={item.alt || item.title}/><figcaption><strong>{item.title}</strong>{item.caption && <span>{item.caption}</span>}</figcaption></figure>)}</div></div></section>}

      <section className="ps-cta"><div className="container ps-cta-inner"><div><span className="ps-kicker">LET’S MAKE IT VISIBLE</span><h2>{data.ctaTitle}</h2><p>{data.ctaDescription}</p><small>{data.serviceArea}</small></div><div className="ps-cta-actions"><a href={enquiry()} target="_blank" rel="noreferrer">{data.ctaButton} ↗</a><a href={`tel:${String(data.call || defaults.call).replace(/[^+\d]/g, "")}`}>Call {data.call || defaults.call}</a><Link href="/contact">Other enquiries</Link></div></div></section>
    </main>
  </SiteLayout>;
}
