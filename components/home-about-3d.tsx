"use client";

import Link from "next/link";
import type { PointerEvent } from "react";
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

const cards: { key: CardKey; label: string; image: string }[] = [
  { key: "branding", label: "Creative Design", image: "/images/homepage/expertise-1.jpg" },
  { key: "social", label: "Social Media", image: "/images/homepage/expertise-2.jpg" },
  { key: "web", label: "Web & Booking", image: "/images/homepage/expertise-3.jpg" },
  { key: "software", label: "Business Software", image: "/images/homepage/expertise-4.jpg" },
  { key: "growth", label: "Growth & SEO", image: "/images/homepage/expertise-5.jpg" },
];

const services = [
  ["Design", "Branding & Creative Solutions"],
  ["Develop", "Web, App & Custom Software"],
  ["Grow", "Marketing, SEO & Business Growth"],
  ["Support", "Reliable & End-to-End Assistance"],
];

function tilt(e: PointerEvent<HTMLDivElement>) {
  if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 22}deg`);
  e.currentTarget.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -16}deg`);
}

function reset(e: PointerEvent<HTMLDivElement>) {
  e.currentTarget.style.removeProperty("--rx");
  e.currentTarget.style.removeProperty("--ry");
}

export default function HomeAbout3D({
  eyebrow, title, description, heroImage, cardSettings = {},
  buttonText = "Know More About Anaira", buttonHref = "/about",
}: Props) {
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

        <div className={s.stage} onPointerMove={tilt} onPointerLeave={reset}>
          <div className={s.scene}>
            <div className={s.ring} aria-hidden="true" />
            <div className={s.board} style={{ backgroundImage: `url(${JSON.stringify(heroImage)})` }}>
              <img src="/anaira-logo.png" alt="Anaira Graphics & Digital Solution" />
            </div>
            {cards.map((c) => (
              <figure key={c.key} className={`${s.card} ${s[c.key]} ${s[cardSettings[c.key]?.size || "medium"] || ""}`}>
                <img src={cardSettings[c.key]?.image || c.image} alt="" loading="lazy" />
                <figcaption>{c.label}</figcaption>
              </figure>
            ))}
            <span className={s.type} aria-hidden="true">Aa</span>
            <span className={s.swatches} aria-hidden="true"><i /><i /><i /><i /></span>
          </div>
        </div>
      </div>

      <ul className={s.services}>
        {services.map(([name, text]) => (
          <li key={name}><strong>{name}</strong><span>{text}</span></li>
        ))}
      </ul>
    </section>
  );
}
