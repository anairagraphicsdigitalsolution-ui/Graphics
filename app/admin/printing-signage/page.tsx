'use client';

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import "./printing-signage-admin.css";
import { supabase } from "@/lib/supabase";
import { printingSignageDefaults as defaults } from "@/lib/printing-signage-content";

export default function PrintingSignageAdmin() {
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [data, setData] = useState<any>(defaults);

  const load = useCallback(async () => {
    if (!supabase) { setNotice("Supabase connection is not configured."); setLoading(false); return; }
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) { setAuthorized(false); setLoading(false); return; }
    const { data: admin, error } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
    if (error || !admin?.user_id) { setAuthorized(false); setLoading(false); return; }
    setAuthorized(true);
    const { data: row, error: settingsError } = await supabase.from("site_settings").select("value").eq("id", "main").maybeSingle();
    if (settingsError) setNotice(settingsError.message);
    const saved = row?.value?.printing_signage_page;
    if (saved && typeof saved === "object") setData({ ...defaults, ...saved });
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const update = (key: string, value: any) => setData((current: any) => ({ ...current, [key]: value }));

  async function uploadImage(file?: File): Promise<string | null> {
    if (!supabase || !file) return null;
    if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
      setNotice("Choose an image under 10 MB."); return null;
    }
    const name = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9.-]/g, "-");
    const path = `printing-signage/${Date.now()}-${crypto.randomUUID()}-${name}`;
    const { error } = await supabase.storage.from("portfolio-media").upload(path, file, { upsert: false, cacheControl: "31536000", contentType: file.type });
    if (error) { setNotice(error.message); return null; }
    return supabase.storage.from("portfolio-media").getPublicUrl(path).data.publicUrl;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true); setNotice("");
    const { data: current, error: readError } = await supabase.from("site_settings").select("value").eq("id", "main").maybeSingle();
    if (readError) { setNotice(readError.message); setBusy(false); return; }
    const value = { ...(current?.value || {}), printing_signage_page: data };
    const { error } = await supabase.from("site_settings").upsert({ id: "main", value });
    setNotice(error ? error.message : "Printing & Signage page settings saved successfully.");
    setBusy(false);
  }

  async function setHeroImage(file?: File) {
    if (!file) return; setBusy(true);
    const url = await uploadImage(file); if (url) update("heroImage", url);
    setBusy(false);
  }

  async function addServiceImage(index: number, file?: File) {
    if (!file) return; setBusy(true);
    const url = await uploadImage(file);
    if (url) setData((v: any) => { const services = [...v.services]; services[index] = { ...services[index], image: url }; return { ...v, services }; });
    setBusy(false);
  }

  async function addGalleryFiles(files?: FileList | null) {
    if (!files?.length) return; setBusy(true);
    const added: any[] = [];
    for (const file of Array.from(files)) {
      const url = await uploadImage(file);
      if (url) added.push({ id: crypto.randomUUID(), title: file.name.replace(/\.[^.]+$/, ""), caption: "", image: url, alt: file.name, enabled: true });
    }
    setData((v: any) => ({ ...v, gallery: [...(v.gallery || []), ...added] }));
    setBusy(false);
  }

  const field = (label: string, key: string, multiline = false) => <label className="ps-admin-field">{label}{multiline ? <textarea rows={3} value={data[key] || ""} onChange={e => update(key, e.target.value)} /> : <input value={data[key] ?? ""} onChange={e => update(key, e.target.value)} />}</label>;

  if (loading) return <main className="admin-wrap"><div className="admin-box">Loading Printing & Signage settings…</div></main>;
  if (!authorized) return <main className="admin-wrap"><div className="admin-box"><h1>Admin access required</h1><p>Sign in using the authorised Anaira Website Admin account.</p><Link className="btn" href="/admin">Open Website Admin</Link></div></main>;

  return <main className="admin-wrap ps-admin"><div className="admin-box">
    <div className="ps-admin-head"><div><div className="eyebrow">ANAIRA WEBSITE CMS</div><h1>Printing & Signage Settings</h1><p>Every text field, service card, image, gallery item and page colour below is editable. Changes go live after saving.</p></div><div className="ps-admin-links"><Link className="btn" href="/admin">← Website Admin</Link><Link className="filter" href="/printing-signage" target="_blank">Preview Page ↗</Link></div></div>
    {notice && <p className="notice">{notice}</p>}
    <form onSubmit={save}>
      <section className="ps-admin-section"><h2>1. Page & Hero</h2><div className="ps-admin-grid">
        {field("Eyebrow","eyebrow")}{field("Main heading","title")}{field("Hero description","description",true)}{field("Hero bottom label","heroMark")}
        <label className="ps-admin-field ps-admin-wide">Intro proof points (one per line)<textarea rows={3} value={(data.proofItems||[]).join("\n")} onChange={e=>update("proofItems",e.target.value.split("\n").map(x=>x.trim()).filter(Boolean))}/></label>
        {field("Hero image URL","heroImage")}
        <label className="ps-admin-field">Upload hero image<input type="file" accept="image/*" onChange={e => void setHeroImage(e.target.files?.[0])}/></label>
        <label className="ps-admin-field">Overlay colour<input type="color" value={data.heroOverlayColor} onChange={e => update("heroOverlayColor",e.target.value)}/></label>
        <label className="ps-admin-field">Overlay opacity ({data.heroOverlayOpacity}%)<input type="range" min="0" max="100" value={data.heroOverlayOpacity} onChange={e => update("heroOverlayOpacity",Number(e.target.value))}/></label>
      </div>{data.heroImage && <img className="ps-admin-preview" src={data.heroImage} alt="Hero preview"/>}</section>

      <section className="ps-admin-section"><h2>2. Introduction</h2><div className="ps-admin-grid">{field("Section eyebrow","introEyebrow")}{field("Heading","introTitle")}{field("Introduction text","intro",true)}</div></section>

      <section className="ps-admin-section"><h2>3. Printing & Signage headings</h2><div className="ps-admin-grid">{field("Printing section eyebrow","printEyebrow")}{field("Printing section heading","printTitle")}{field("Printing section description","printDescription",true)}{field("Signage section eyebrow","signageEyebrow")}{field("Signage section heading","signageTitle")}{field("Signage section description","signageDescription",true)}</div></section>

      <section className="ps-admin-section"><div className="ps-admin-section-title"><h2>4. Services & categories</h2><button type="button" className="filter" onClick={() => update("services",[...data.services,{title:"New service",tag:"SERVICE CATEGORY",description:"Describe this service.",items:[],image:defaults.heroImage,enabled:true}])}>+ Add service</button></div>
        {(data.services || []).map((item: any, i: number) => <article className="ps-admin-card" key={i}><div className="ps-admin-section-title"><h3>{String(i+1).padStart(2,"0")} · {item.title}</h3><div><label className="ps-admin-toggle"><input type="checkbox" checked={item.enabled !== false} onChange={e => { const a=[...data.services];a[i]={...a[i],enabled:e.target.checked};update("services",a); }}/> Show on page</label><button type="button" className="filter" onClick={() => update("services",data.services.filter((_:any,j:number)=>j!==i))}>Remove</button></div></div><div className="ps-admin-grid">
          <label className="ps-admin-field">Section<select value={item.section || "printing"} onChange={e=>{const a=[...data.services];a[i]={...a[i],section:e.target.value};update("services",a);}}><option value="printing">Printing & promotional</option><option value="signage">Signage & outdoor</option></select></label>
          <label className="ps-admin-field">Service title<input value={item.title} onChange={e=>{const a=[...data.services];a[i]={...a[i],title:e.target.value};update("services",a);}}/></label>
          <label className="ps-admin-field">Tag / category<input value={item.tag} onChange={e=>{const a=[...data.services];a[i]={...a[i],tag:e.target.value};update("services",a);}}/></label>
          <label className="ps-admin-field ps-admin-wide">Description<textarea rows={2} value={item.description} onChange={e=>{const a=[...data.services];a[i]={...a[i],description:e.target.value};update("services",a);}}/></label>
          <label className="ps-admin-field ps-admin-wide">Deliverables (one per line)<textarea rows={4} value={(item.items||[]).join("\n")} onChange={e=>{const a=[...data.services];a[i]={...a[i],items:e.target.value.split("\n").map(x=>x.trim()).filter(Boolean)};update("services",a);}}/></label>
          <label className="ps-admin-field">Image URL<input value={item.image||""} onChange={e=>{const a=[...data.services];a[i]={...a[i],image:e.target.value};update("services",a);}}/></label>
          <label className="ps-admin-field">Upload service image<input type="file" accept="image/*" onChange={e=>void addServiceImage(i,e.target.files?.[0])}/></label>
        </div>{item.image && <img className="ps-admin-thumb" src={item.image} alt={item.title}/>}</article>)}
      </section>

      <section className="ps-admin-section"><h2>5. Process</h2><div className="ps-admin-grid">{field("Process eyebrow","processEyebrow")}{field("Process heading","processTitle")}{field("Process description","processDescription",true)}<label className="ps-admin-field ps-admin-wide">Steps (one per line)<textarea rows={5} value={(data.process||[]).join("\n")} onChange={e=>update("process",e.target.value.split("\n").map(x=>x.trim()).filter(Boolean))}/></label></div></section>

      <section className="ps-admin-section"><div className="ps-admin-section-title"><div><h2>6. Project gallery</h2><p>Upload genuine Anaira project photos and artwork here. Do not label stock imagery as completed client work.</p></div><label className="filter">Upload images<input type="file" accept="image/*" multiple hidden onChange={e=>void addGalleryFiles(e.target.files)}/></label></div><div className="ps-admin-grid" style={{marginTop:14}}>{field("Gallery eyebrow","galleryEyebrow")}{field("Gallery heading","galleryTitle")}{field("Gallery description","galleryDescription",true)}</div>
        {(data.gallery||[]).map((item:any,i:number)=><article className="ps-admin-card" key={item.id||i}><div className="ps-admin-section-title"><strong>Gallery item {i+1}</strong><label className="ps-admin-toggle"><input type="checkbox" checked={item.enabled!==false} onChange={e=>{const a=[...data.gallery];a[i]={...a[i],enabled:e.target.checked};update("gallery",a);}}/> Visible</label></div><div className="ps-admin-grid">
          <label className="ps-admin-field">Title<input value={item.title||""} onChange={e=>{const a=[...data.gallery];a[i]={...a[i],title:e.target.value};update("gallery",a);}}/></label>
          <label className="ps-admin-field">Caption<input value={item.caption||""} onChange={e=>{const a=[...data.gallery];a[i]={...a[i],caption:e.target.value};update("gallery",a);}}/></label>
          <label className="ps-admin-field">Image URL<input value={item.image||""} onChange={e=>{const a=[...data.gallery];a[i]={...a[i],image:e.target.value};update("gallery",a);}}/></label>
          <label className="ps-admin-field">Alt text<input value={item.alt||""} onChange={e=>{const a=[...data.gallery];a[i]={...a[i],alt:e.target.value};update("gallery",a);}}/></label>
        </div><img className="ps-admin-thumb" src={item.image} alt={item.alt||item.title}/><button type="button" className="filter" onClick={()=>update("gallery",data.gallery.filter((_:any,j:number)=>j!==i))}>Remove gallery item</button></article>)}
      </section>

      <section className="ps-admin-section"><h2>7. Contact & CTA</h2><div className="ps-admin-grid">{field("CTA eyebrow","ctaEyebrow")}{field("CTA heading","ctaTitle")}{field("CTA description","ctaDescription",true)}{field("CTA button text","ctaButton")}{field("WhatsApp number with country code","whatsapp")}{field("Display phone number","call")}{field("Service area text","serviceArea")}</div></section>

      <section className="ps-admin-section"><h2>8. Appearance & visibility</h2><div className="ps-admin-grid">
        <label className="ps-admin-field">Page background<input type="color" value={data.backgroundColor} onChange={e=>update("backgroundColor",e.target.value)}/></label>
        <label className="ps-admin-field">Accent colour<input type="color" value={data.accentColor} onChange={e=>update("accentColor",e.target.value)}/></label>
        <label className="ps-admin-field">Text colour<input type="color" value={data.textColor} onChange={e=>update("textColor",e.target.value)}/></label>
        <label className="ps-admin-toggle"><input type="checkbox" checked={data.pageEnabled!==false} onChange={e=>update("pageEnabled",e.target.checked)}/> Publish page</label>
        {(["showIntroSection","showPrintSection","showSignageSection","showProcessSection","showGallerySection","showCtaSection"] as const).map((key,i)=><label className="ps-admin-toggle" key={key}><input type="checkbox" checked={data[key]!==false} onChange={e=>update(key,e.target.checked)}/>{["Show introduction","Show printing services","Show signage services","Show process","Show gallery","Show contact CTA"][i]}</label>)}
      </div></section>
      <div className="ps-admin-save"><button className="btn" disabled={busy}>{busy ? "Working…" : "Save Printing & Signage Settings"}</button><Link className="filter" href="/printing-signage" target="_blank">Open live preview ↗</Link></div>
    </form>
  </div></main>;
}
