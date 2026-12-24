"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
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
const serviceKeys: CardKey[] = ["branding","social","web","software","growth"];
const bottomTiles = [
  ["Design","Branding & Creative Solutions"],
  ["Develop","Web, App & Custom Software"],
  ["Grow","Marketing, SEO & Business Growth"],
  ["Support","Reliable & End-to-End Assistance"],
] as const;

export default function HomeAbout3D({
  eyebrow, title, description, buttonText="Know more about Anaira",
  buttonHref="/about", cardSettings={},
}: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dotRefs = useRef<(HTMLElement | null)[]>([]);
  const statsRefs = useRef<(HTMLElement | null)[]>([]);
  const selectedButtonRef = useRef<HTMLButtonElement | null>(null);
  const angles = useRef([0, .4]);
  const targets = useRef<(number | null)[]>([null, null]);
  const tilt = useRef({ x:0, y:0, targetX:0, targetY:0 });
  const drag = useRef<number | null>(null);
  const hold = useRef(false);
  const tour = useRef<[number, number]>([0, 0]);
  const auto = useRef(true);
  const [selected, setSelected] = useState<Item>(() => ({
    ...serviceItems[0],
    image: cardSettings.branding?.image || serviceItems[0].image,
  }));
  const services = useMemo(() => serviceItems.map((item, i) => ({
    ...item,
    image: cardSettings[serviceKeys[i]]?.image || item.image,
  })), [cardSettings]);

  const choose = useCallback((group: 0 | 1, index: number) => {
    const list = group === 0 ? services : softwareItems;
    const item = list[index];
    if (!item) return;
    selectedButtonRef.current?.setAttribute("aria-pressed", "false");
    const nextButton = buttonRefs.current[group === 0 ? index : services.length + index];
    selectedButtonRef.current = nextButton;
    nextButton?.setAttribute("aria-pressed", "true");
    setSelected(item);
    const full = Math.PI * 2;
    const current = angles.current[group];
    const destination = -index * full / list.length;
    targets.current[group] = current + (((destination - current) % full + full * 1.5) % full) - Math.PI;
    tour.current = [group, index];
  }, [services]);

  useEffect(() => {
    auto.current = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const world = worldRef.current;
    if (!stage || !world) return;
    let frame = 0;
    const loop = () => {
      const t = tilt.current;
      t.x += (t.targetX - t.x) * .08;
      t.y += (t.targetY - t.y) * .08;
      world.style.transform = `rotateX(${t.x}deg) rotateY(${t.y}deg)`;

      if (auto.current && !hold.current && drag.current === null) {
        if (targets.current[0] === null) angles.current[0] += .0032;
        if (targets.current[1] === null) angles.current[1] -= .0022;
      }
      targets.current.forEach((target, k) => {
        if (target !== null) {
          angles.current[k] += (target - angles.current[k]) * .08;
          if (Math.abs(target - angles.current[k]) < .002) targets.current[k] = null;
        }
      });

      const half = stage.clientWidth / 2;
      const groups = [services, softwareItems];
      let dotIndex = 0;
      groups.forEach((list, k) => {
        const radius = Math.min(k ? 330 : 200, half - (k ? 55 : 80));
        const yOffset = k ? 75 : -65;
        const vertical = k ? 80 : 45;
        const count = k ? 70 : 48;
        for (let j = 0; j < count; j++) {
          const node = dotRefs.current[dotIndex++];
          if (!node) continue;
          const a = j * Math.PI * 2 / count + angles.current[k];
          const z = Math.cos(a);
          node.style.transform = `translate3d(${Math.sin(a)*radius}px,${yOffset+z*vertical}px,${z*radius*.55}px)`;
          node.style.opacity = String(.25 + .3 * (z + 1) / 2);
        }
        list.forEach((_, i) => {
          const node = buttonRefs.current[k === 0 ? i : services.length + i];
          if (!node) return;
          const a = i * Math.PI * 2 / list.length + angles.current[k];
          const z = Math.cos(a);
          node.style.transform = `translate3d(${Math.sin(a)*radius}px,${yOffset+z*vertical}px,${z*radius*.55}px) translate(-50%,-50%)`;
          node.style.opacity = String(.65 + .35 * (z + 1) / 2);
          node.style.zIndex = String(Math.round(10 + z * 10));
        });
      });
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [services]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!auto.current || hold.current || drag.current !== null) return;
      let [group, index] = tour.current;
      index++;
      const list = group === 0 ? services : softwareItems;
      if (index >= list.length) { index = 0; group = group === 0 ? 1 : 0; }
      choose(group as 0 | 1, index);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [choose, services]);

  useEffect(() => {
    const onPointerUp = () => { drag.current = null; };
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, []);

  useEffect(() => {
    if (!auto.current || !("IntersectionObserver" in window)) return;
    const observers = statsRefs.current.filter(Boolean).map((entry) => {
      const node = entry as HTMLElement;
      const observer = new IntersectionObserver(([item]) => {
        if (!item.isIntersecting) return;
        observer.disconnect();
        const target = Number(node.dataset.count || 0);
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / 1400);
          node.textContent = `${Math.round(target * progress)}+`;
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      observer.observe(node);
      return observer;
    });
    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (auto.current) {
      const rect = stageRef.current?.getBoundingClientRect();
      if (rect) {
        tilt.current.targetY = ((event.clientX - rect.left) / rect.width - .5) * 12;
        tilt.current.targetX = ((event.clientY - rect.top) / rect.height - .5) * -10;
      }
    }
    if (drag.current !== null) {
      const delta = (event.clientX - drag.current) * .008;
      drag.current = event.clientX;
      angles.current[0] += delta;
      angles.current[1] += delta * .7;
      targets.current = [null, null];
    }
  };

  const renderButtons = (list: Item[], group: 0 | 1, offset: number) => list.map((item, index) => (
    <button
      ref={(node) => { buttonRefs.current[offset + index] = node; }}
      key={item.id}
      type="button"
      className={group === 1 ? `${s.orbitButton} ${s.softwareButton}` : s.orbitButton}
      aria-pressed={selected.id === item.id}
      onClick={() => choose(group, index)}
    >{item.icon} {item.title}</button>
  ));

  return (
    <section
      className={s.wrap}
      aria-label="About Anaira"
      onPointerEnter={() => { hold.current = true; }}
      onPointerLeave={() => { hold.current = false; }}
      onFocusCapture={() => { hold.current = true; }}
      onBlurCapture={() => { hold.current = false; }}
    >
      <div className={s.wrapInner}>
        <div className={s.copy}>
          {eyebrow && <div className={s.eyebrow}>{eyebrow}</div>}
          <h2>{title}</h2>
          <p>{description}</p>
          <div className={s.actions}>
            <Link className={s.buttonPrimary} href={buttonHref}>{buttonText}</Link>
            <Link className={s.buttonSecondary} href="/contact">Start a project</Link>
          </div>
          <div className={s.stats}>
            <div><b ref={node => { statsRefs.current[0] = node; }} data-count="13">13+</b>Years of experience</div>
            <div><b ref={node => { statsRefs.current[1] = node; }} data-count="500">500+</b>Projects delivered</div>
            <div><b ref={node => { statsRefs.current[2] = node; }} data-count="300">300+</b>Happy clients</div>
          </div>
        </div>

        <div className={s.showcase}>
          <div
            className={s.stage}
            ref={stageRef}
            onPointerDown={event => { drag.current = event.clientX; }}
            onPointerMove={onPointerMove}
            onPointerLeave={() => { tilt.current.targetX = 0; tilt.current.targetY = 0; }}
          >
            <div className={s.world} ref={worldRef}>
              <div className={s.globe} aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => <i key={i} style={{ "--n": i } as React.CSSProperties} />)}
              </div>
              <img className={s.logo} src="/anaira-logo.png" alt="Anaira logo" />
              {renderButtons(services, 0, 0)}
              {renderButtons(softwareItems, 1, services.length)}
              {Array.from({ length: 118 }, (_, i) => <i key={i} ref={node => { dotRefs.current[i] = node; }} className={s.particle} />)}
            </div>
          </div>
          <div className={s.legend}>
            <span><i />Our services</span>
            <span><i />Our software</span>
          </div>
          <div className={s.detailCard} key={selected.id}>
            {selected.group === 0 && selected.image
              ? <img src={selected.image} alt="" />
              : <i className={s.detailIcon}>{selected.icon}</i>}
            <div>
              <b>{selected.group === 1 ? `Anaira ${selected.title}` : selected.title}</b>
              <span>{selected.description}</span>
              <Link href={selected.group === 1 ? `/projects/anaira-${selected.slug}` : `/${selected.slug}`}>View details</Link>
            </div>
          </div>
        </div>
      </div>

      <div className={s.bottomTiles}>
        {bottomTiles.map(([name, detail]) => <div key={name}><b>{name}</b><span>{detail}</span></div>)}
      </div>
    </section>
  );
}
