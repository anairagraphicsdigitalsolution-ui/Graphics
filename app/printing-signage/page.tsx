import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/site-shell";
import { getPortfolioContent } from "@/lib/content";
import { printingSignageDefaults as defaults } from "@/lib/printing-signage-content";
import "./printing-signage.css";

export const metadata: Metadata = {
  title: "Printing & Signage Solutions | Anaira Graphics & Digital Solution",
  description: "Flex banners, hoardings, shop boards, outdoor signage, event backdrops, menus, brochures, catalogues and print-ready artwork by Anaira in Kullu, Himachal Pradesh.",
  alternates: { canonical: "https://graphics.anairapos.in/printing-signage" }
};

export const revalidate = 0;

export default async function PrintingSignagePage() {
  const { settings } = await getPortfolioContent();
  const data = { ...defaults, ...(settings.printing_signage_page || {}) };
  const services = (Array.isArray(data.services) ? data.services : defaults.services).filter((item: any) => item.enabled !== false);
  const gallery = (Array.isArray(data.gallery) ? data.gallery : []).filter((item: any) => item.enabled !== false && item.image);
  const whatsapp = String(data.whatsapp || defaults.whatsapp).replace(/\D/g, "");
  const enquiry = (title = "Printing & Signage") => {
    const message = [
      "Namaste Anaira Graphics & Digital Solution! 👋",
      "",
      `Mujhe aapki *${title}* service ke liye enquiry aur quotation chahiye.`,
      "",
      "Kripya mujhe ye details share karein:",
      "• Available design / printing options",
      "• Approx. price aur quotation",
      "• Required size aur specifications",
      "• Expected completion time",
      "",
      "*Meri requirement:*",
      "• Quantity:",
      "• Size:",
      "• Location:",
      "• Project details:",
      "",
      "Main reference photo, content ya sample design yahin WhatsApp par share kar sakta/sakti hoon.",
      "",
      "Thank you!\n— Enquiry via Anaira website"
    ].join("\\n");
    return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
  };

  if (data.pageEnabled === false) return <SiteLayout><main className="ps-disabled"><h1>This service page is being updated.</h1><Link href="/services">Explore all services</Link></main></SiteLayout>;

  const proofItems = (data.proofItems || defaults.proofItems).slice(0, 3);

  return <SiteLayout>
    <main className="ps-page" style={{ ["--ps-bg" as any]: data.backgroundColor, ["--ps-accent" as any]: data.accentColor, ["--ps-ink" as any]: data.textColor }}>
      <section className="ps-hero" style={{ backgroundImage: `linear-gradient(90deg, ${data.heroOverlayColor || defaults.heroOverlayColor}${Math.round(Number(data.heroOverlayOpacity ?? 82) * 2.55).toString(16).padStart(2,"0")} 0%, rgba(7,31,21,.48) 100%), url("${data.heroImage || defaults.heroImage}")` }}>
        <div className="container ps-hero-inner">
          <span className="ps-eyebrow">{data.eyebrow}</span>
          <h1>{data.title}</h1>
          <p>{data.description}</p>
          <div className="ps-hero-actions"><a href={enquiry()} target="_blank" rel="noreferrer">{data.ctaButton || "Discuss your project"} <span>↗</span></a><span>ANAIRA · KULLU · INDIA</span></div>
        </div>
        <div className="ps-hero-mark">{data.heroMark}</div>
      </section>

      <section className="ps-trust" aria-label="Anaira print service highlights"><div className="container">{proofItems.map((item: string, i: number) => <div className="ps-trust-item" key={item}><b>0{i + 1}</b><span>{item}</span></div>)}</div></section>

      <section className="ps-intro section" hidden={data.showIntroSection === false}><div className="container ps-intro-grid"><div><span className="ps-kicker">{data.introEyebrow}</span><h2>{data.introTitle}</h2></div><div><p>{data.intro}</p><div className="ps-proof">{proofItems.map((item: string) => <span key={item}>{item}</span>)}</div></div></div></section>

      <section className="ps-services section" hidden={data.showPrintSection === false}><div className="container">
        <div className="ps-section-heading"><div><span className="ps-kicker">{data.printEyebrow}</span><h2>{data.printTitle}</h2></div><p>{data.printDescription}</p></div>
        <div className="ps-grid">{services.filter((s: any) => (s.section || "printing") === "printing").map((item: any, i: number) => <article className="ps-card" key={item.title}><div className="ps-card-image"><img src={item.image || defaults.heroImage} alt={item.title}/><span>{String(i+1).padStart(2,"0")}</span></div><div className="ps-card-body"><span className="ps-tag">{item.tag}</span><h3>{item.title}</h3><p>{item.description}</p><ul>{(item.items || []).map((line: string) => <li key={line}>{line}</li>)}</ul><a href={enquiry(item.title)} target="_blank" rel="noreferrer">Enquire about this service <b>↗</b></a></div></article>)}</div>
      </div></section>

      <section className="ps-signage section" hidden={data.showSignageSection === false}><div className="container">
        <div className="ps-section-heading"><div><span className="ps-kicker">{data.signageEyebrow}</span><h2>{data.signageTitle}</h2></div><p>{data.signageDescription}</p></div>
        <div className="ps-signage-feature">{services.filter((s: any) => s.section === "signage").map((item: any) => <article key={item.title}><img src={item.image || defaults.heroImage} alt={item.title}/><div><span className="ps-tag">{item.tag}</span><h3>{item.title}</h3><p>{item.description}</p><ul>{(item.items || []).map((line: string) => <li key={line}>{line}</li>)}</ul><a href={enquiry(item.title)} target="_blank" rel="noreferrer">Request a signage enquiry ↗</a></div></article>)}</div>
      </div></section>

      <section className="ps-process section" hidden={data.showProcessSection === false}><div className="container"><div className="ps-section-heading"><div><span className="ps-kicker">{data.processEyebrow}</span><h2>{data.processTitle}</h2></div><p>{data.processDescription}</p></div><div className="ps-process-grid">{(data.process || defaults.process).map((step: string, i: number) => <article key={step}><span>0{i+1}</span><h3>{step}</h3></article>)}</div></div></section>

      {data.showGallerySection !== false && gallery.length > 0 && <section className="ps-gallery section"><div className="container"><div className="ps-section-heading"><div><span className="ps-kicker">{data.galleryEyebrow}</span><h2>{data.galleryTitle}</h2></div><p>{data.galleryDescription}</p></div><div className="ps-gallery-grid">{gallery.map((item: any) => <figure key={item.id || item.image}><img src={item.image} alt={item.alt || item.title}/><figcaption><strong>{item.title}</strong>{item.caption && <span>{item.caption}</span>}</figcaption></figure>)}</div></div></section>}

      <section className="ps-cta" hidden={data.showCtaSection === false}><div className="container ps-cta-inner"><div><span className="ps-kicker">{data.ctaEyebrow}</span><h2>{data.ctaTitle}</h2><p>{data.ctaDescription}</p><small>{data.serviceArea}</small></div><div className="ps-cta-actions"><a href={enquiry()} target="_blank" rel="noreferrer">{data.ctaButton} ↗</a><a href={`tel:${String(data.call || defaults.call).replace(/[^+\d]/g, "")}`}>Call {data.call || defaults.call}</a><Link href="/contact">Other enquiries</Link></div></div></section>
    </main>
  </SiteLayout>;
}
