"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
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

type OrbitItem = {
  id: string;
  label: string;
  detail: string;
  icon: string;
  image: string;
  href: string;
  group: "services" | "software";
};

const services: OrbitItem[] = [
  { id: "creative", label: "Creative Design", detail: "Brand identity, graphic design, print and campaign creative.", icon: "✎", image: "/images/homepage/expertise-1.jpg", href: "/creative", group: "services" },
  { id: "social", label: "Social Media", detail: "Social media management, paid campaigns and lead generation.", icon: "◎", image: "/images/homepage/expertise-2.jpg", href: "/social-media", group: "services" },
  { id: "web", label: "Web & Booking", detail: "Business websites, e-commerce and booking experiences.", icon: "⌘", image: "/images/homepage/expertise-3.jpg", href: "/websites", group: "services" },
  { id: "software", label: "Business Software", detail: "Purpose-built software for everyday business operations.", icon: "▦", image: "/images/homepage/expertise-4.jpg", href: "/software", group: "services" },
  { id: "growth", label: "Growth & SEO", detail: "Search visibility, local SEO and measurable digital growth.", icon: "↗", image: "/images/homepage/expertise-5.jpg", href: "/digital-growth", group: "services" },
];

const softwareItems: OrbitItem[] = [
  { id: "pos", label: "POS", detail: "Billing, inventory and daily business operations.", icon: "▤", image: "/images/homepage/expertise-4.jpg", href: "/software", group: "software" },
  { id: "crm", label: "CRM", detail: "Customer records, leads, follow-ups and relationships.", icon: "♧", image: "/images/homepage/expertise-5.jpg", href: "/software", group: "software" },
  { id: "healthcare", label: "Healthcare", detail: "Clinic and hospital management workflows.", icon: "✚", image: "/images/homepage/expertise-4.jpg", href: "/software", group: "software" },
  { id: "school", label: "School ERP", detail: "Connected student, staff and school administration.", icon: "⌂", image: "/images/homepage/expertise-3.jpg", href: "/software", group: "software" },
  { id: "hotel", label: "Hotel PMS", detail: "Property, room and guest management.", icon: "⌑", image: "/images/homepage/expertise-3.jpg", href: "/software", group: "software" },
  { id: "booking", label: "Booking Engine", detail: "Availability, rates and booking workflows.", icon: "▣", image: "/images/homepage/expertise-3.jpg", href: "/software", group: "software" },
  { id: "marketplace", label: "Marketplace", detail: "Connected marketplace experiences for businesses.", icon: "◇", image: "/images/homepage/expertise-2.jpg", href: "/software", group: "software" },
];

const serviceTiles = [
  ["Design", "Branding & Creative Solutions"],
  ["Develop", "Web, App & Custom Software"],
  ["Grow", "Marketing, SEO & Business Growth"],
  ["Support", "Reliable & End-to-End Assistance"],
];

export default function HomeAbout3D({
  eyebrow, title, description, heroImage, cardSettings = {},
  buttonText = "Know More About Anaira", buttonHref = "/about",
}: Props) {
  const allItems = useMemo(() => [
    ...services.map((item) => ({ ...item, image: cardSettings[({creative:"branding",social:"social",web:"web",software:"software",growth:"growth"} as const)[item.id as "creative"|"social"|"web"|"software"|"growth"]]?.image || item.image })),
    ...softwareItems.map((item) => ({ ...item, image: cardSettings.software?.image || item.image })),
  ], [cardSettings]);
  const [selectedId, setSelectedId] = useState("creative");
  const [serviceAngle, setServiceAngle] = useState(0);
  const [softwareAngle, setSoftwareAngle] = useState(0);
  const [paused, setPaused] = useState(false);
  const selected = allItems.find((item) => item.id === selectedId) || allItems[0];

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setServiceAngle((v) => v + 0.22);
      setSoftwareAngle((v) => v - 0.16);
    }, 40);
    return () => window.clearInterval(timer);
  }, [paused]);

  const choose = (item: OrbitItem, index: number, count: number) => {
    setSelectedId(item.id);
    const target = -(index * (360 / count));
    if (item.group === "services") setServiceAngle(target);
    else setSoftwareAngle(target);
  };

  const renderOrbit = (items: OrbitItem[], angle: number, radiusX: number, radiusY: number, yOffset: number) =>
    items.map((item, index) => {
      const radians = (index * 360 / items.length + angle) * Math.PI / 180;
      const depth = Math.cos(radians);
      const x = Math.sin(radians) * radiusX;
      const y = yOffset + Math.sin(radians) * radiusY;
      const isSelected = selectedId === item.id;
      return (
        <button
          type="button"
          key={item.id}
          className={`${s.orbitCard} ${item.group === "software" ? s.softwareOrbit : s.serviceOrbit} ${isSelected ? s.orbitSelected : ""}`}
          style={{ transform: `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), ${depth * 75}px)`, zIndex: Math.round(20 + depth * 10), opacity: 0.68 + (depth + 1) * 0.16 }}
          onClick={() => choose(item, index, items.length)}
          aria-pressed={isSelected}
          aria-label={`Show ${item.label}`}
        >
          <span className={s.orbitIcon}>{item.icon}</span><span>{item.label}</span>
        </button>
      );
    });

  return (
    <section className={s.wrap} aria-label="About Anaira">
      <div className={s.inner}>
        <div className={s.copy}>
          <span className={s.eyebrow}>{eyebrow}</span>
          <h2>{title}</h2>
          <p>{description}</p>
          <div className={s.actions}>
            <Link className={s.primary} href={buttonHref}>{buttonText} ↗</Link>
            <Link className={s.ghost} href="/contact">Start a project</Link>
          </div>
          <dl className={s.stats}>
            <div><dt>13+</dt><dd>Years of Experience</dd></div>
            <div><dt>500+</dt><dd>Projects Delivered</dd></div>
            <div><dt>300+</dt><dd>Happy Clients</dd></div>
          </dl>
        </div>

        <div className={s.visual} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false); }}>
          <div className={s.stage}>
            <div className={s.orbitRing} />
            <div className={s.orbitRingSecond} />
            <div className={s.board} style={{ backgroundImage: `url(${JSON.stringify(heroImage)})` }}>
              <img src="/anaira-logo.png" alt="Anaira Graphics & Digital Solution" />
            </div>
            {renderOrbit(services, serviceAngle, 190, 64, -52)}
            {renderOrbit(softwareItems, softwareAngle, 245, 76, 56)}
            <span className={s.type} aria-hidden="true">Aa</span>
            <span className={s.swatches} aria-hidden="true"><i /><i /><i /><i /></span>
          </div>
          <div className={s.detailCard} key={selected.id}>
            <img src={selected.image} alt={selected.label} />
            <div className={s.detailCopy}>
              <span className={s.detailKicker}>{selected.group === "services" ? "ANAIRA SERVICE" : "ANAIRA SOFTWARE"}</span>
              <h3>{selected.label}</h3>
              <p>{selected.detail}</p>
              <Link href={selected.href}>View details <b>↗</b></Link>
            </div>
          </div>
        </div>
      </div>

      <ul className={s.services}>
        {serviceTiles.map(([name, text]) => (
          <li key={name}><strong>{name}</strong><span>{text}</span></li>
        ))}
      </ul>
    </section>
  );
}
