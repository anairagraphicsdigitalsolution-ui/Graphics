'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase, hasSupabase } from '@/lib/supabase';

type Project = { id:string; title:string; department:string; summary:string; image_url:string };
type Staff = {
  id?:string; slug:string; full_name:string; designation:string; short_bio:string;
  biography:string; avatar_url:string; cover_url:string; skills:string[]; experience:string;
  location:string; website_url:string; linkedin_url:string;
  instagram_url:string; project_ids:string[]; published:boolean; sort_order:number; page_settings:Record<string,any>;
};
const empty:Staff={slug:'',full_name:'',designation:'',short_bio:'',biography:'',avatar_url:'',cover_url:'',skills:[],experience:'',location:'Kullu, Himachal Pradesh, India',website_url:'',linkedin_url:'',instagram_url:'',project_ids:[],published:false,sort_order:0,page_settings:{}};
const slugify=(s:string)=>s.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

export default function StaffAdminPage(){
 const [loading,setLoading]=useState(true),[authorized,setAuthorized]=useState(false),[busy,setBusy]=useState(false);
 const [staff,setStaff]=useState<Staff[]>([]),[projects,setProjects]=useState<Project[]>([]);
 const [editing,setEditing]=useState<Staff|null>(null),[notice,setNotice]=useState('');
 const [skillText,setSkillText]=useState('');
 const ps=editing?.page_settings||{};
 function setPageSetting(key:string,value:any){setEditing(v=>v?{...v,page_settings:{...(v.page_settings||{}),[key]:value}}:v)}
 async function uploadAsset(file:File|undefined,key:string){if(!supabase||!file)return;if(!file.type.startsWith('image/')||file.size>12*1024*1024){setNotice('Choose an image up to 12 MB.');return;}const path='team/'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9.-]/g,'-');const {error}=await supabase.storage.from('portfolio-media').upload(path,file,{upsert:false,cacheControl:'31536000'});if(error){setNotice(error.message);return;}const {data}=supabase.storage.from('portfolio-media').getPublicUrl(path);setPageSetting(key,data.publicUrl);setNotice('Image uploaded. Save the portfolio to apply it.');}
 useEffect(()=>{let active=true;(async()=>{if(!supabase){setLoading(false);return;}const {data:{session}}=await supabase.auth.getSession();if(!session){setLoading(false);return;}const {data}=await supabase.from('admin_users').select('user_id').eq('user_id',session.user.id).maybeSingle();if(!active)return;setAuthorized(Boolean(data?.user_id));if(data?.user_id)await load();setLoading(false);})();return()=>{active=false};},[]);
 async function load(){if(!supabase)return;const [s,p]=await Promise.all([supabase.from('staff_profiles').select('*').order('sort_order').order('full_name'),supabase.from('projects').select('id,title,department,summary,image_url').order('sort_order')]);if(s.error)setNotice(s.error.message+' — Apply the staff portfolio migration first.');else setStaff((s.data||[]) as Staff[]);if(!p.error)setProjects((p.data||[]) as Project[]);}
 const selectedCount=useMemo(()=>editing?.project_ids.length||0,[editing]);
 function begin(item?:Staff){const next=item?{...item,skills:item.skills||[],project_ids:item.project_ids||[]}: {...empty,sort_order:staff.length+1};setEditing(next);setSkillText((next.skills||[]).join(', '));setNotice('');}
 async function upload(file?:File){if(!supabase||!file)return;if(!file.type.startsWith('image/')||file.size>10*1024*1024){setNotice('Choose an image up to 10 MB.');return;}const path='team/'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9.-]/g,'-');const {error}=await supabase.storage.from('portfolio-media').upload(path,file,{upsert:false,cacheControl:'31536000'});if(error){setNotice(error.message);return;}const {data}=supabase.storage.from('portfolio-media').getPublicUrl(path);setEditing(v=>v?{...v,avatar_url:data.publicUrl}:v);setNotice('Profile photo uploaded. Save the profile to publish the change.');}
 async function save(e:React.FormEvent){e.preventDefault();if(!supabase||!editing)return;setBusy(true);const slug=slugify(editing.slug||editing.full_name);if(!slug){setNotice('Enter a valid staff name or URL slug.');setBusy(false);return;}const payload={...editing,slug,skills:skillText.split(',').map(x=>x.trim()).filter(Boolean),project_ids:editing.project_ids,updated_at:new Date().toISOString()};const {id,...values}=payload;const result=id?await supabase.from('staff_profiles').update(values).eq('id',id):await supabase.from('staff_profiles').insert(values);setBusy(false);if(result.error){setNotice(result.error.message);return;}setEditing(null);setNotice('Staff portfolio saved successfully.');await load();}
 async function remove(item:Staff){if(!supabase||!item.id||!confirm('Delete this staff portfolio? This will not delete company projects.'))return;const {error}=await supabase.from('staff_profiles').delete().eq('id',item.id);setNotice(error?.message||'Staff profile deleted.');if(!error)await load();}
 if(loading)return <main className="admin-wrap"><div className="admin-box">Loading staff management…</div></main>;
 if(!hasSupabase)return <main className="admin-wrap"><div className="admin-box"><h1>Supabase connection required</h1><Link href="/admin">Back to Admin</Link></div></main>;
 if(!authorized)return <main className="admin-wrap"><div className="admin-box"><h1>Super Admin access required</h1><p>Sign in through the main Anaira CMS using an authorised admin account.</p><Link className="btn" href="/admin">Open Admin Login</Link></div></main>;
 return <main className="admin-wrap"><div className="admin-box">
  <div style={{display:'flex',justifyContent:'space-between',gap:16,alignItems:'center',flexWrap:'wrap'}}><div><div className="eyebrow">ANAIRA CMS · TEAM</div><h1 style={{margin:'8px 0'}}>Staff Portfolio Management</h1><p style={{color:'var(--muted)'}}>Create staff profiles and assign existing company projects to each person&apos;s portfolio.</p></div><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><Link className="btn" href="/admin">← Main Admin</Link><Link className="btn" href="/team" target="_blank">View Team ↗</Link></div></div>
  {notice?<p className="notice" style={{marginTop:18}}>{notice}</p>:null}
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',margin:'24px 0 16px',gap:12}}><h2>Team members ({staff.length})</h2><button className="btn" onClick={()=>begin()}>+ Add Staff Member</button></div>
  {editing?<form onSubmit={save} style={{padding:22,background:'#f7f7f3',borderRadius:12,marginBottom:24,color:'#17251d'}}>
   <div style={{display:'flex',justifyContent:'space-between',gap:12,alignItems:'center'}}><h2>{editing.id?'Edit staff portfolio':'Create staff portfolio'}</h2><button type="button" className="filter" onClick={()=>setEditing(null)}>Close</button></div>
   <div className="admin-grid">
    <label>Full name *<input required value={editing.full_name} onChange={e=>setEditing({...editing,full_name:e.target.value,slug:editing.slug||slugify(e.target.value)})}/></label>
    <label>URL slug *<input required value={editing.slug} onChange={e=>setEditing({...editing,slug:slugify(e.target.value)})} placeholder="e.g. rahul-sharma"/></label>
    <label>Designation<input value={editing.designation} onChange={e=>setEditing({...editing,designation:e.target.value})} placeholder="Senior Graphic Designer"/></label>
    <label>Experience<input value={editing.experience} onChange={e=>setEditing({...editing,experience:e.target.value})} placeholder="4+ years"/></label>
    <label>Profile image URL<input value={editing.avatar_url} onChange={e=>setEditing({...editing,avatar_url:e.target.value})} placeholder="https://..."/></label>
    <label>Upload profile image<input type="file" accept="image/*" onChange={e=>upload(e.target.files?.[0])}/></label>
    <label>Cover image URL<input value={editing.cover_url} onChange={e=>setEditing({...editing,cover_url:e.target.value})}/></label>
    <label>Location<input value={editing.location} onChange={e=>setEditing({...editing,location:e.target.value})}/></label>
    <label>Personal website<input value={editing.website_url} onChange={e=>setEditing({...editing,website_url:e.target.value})}/></label>
    <label>LinkedIn URL<input value={editing.linkedin_url} onChange={e=>setEditing({...editing,linkedin_url:e.target.value})}/></label>
    <label>Instagram URL<input value={editing.instagram_url} onChange={e=>setEditing({...editing,instagram_url:e.target.value})}/></label>
    <label>Display order<input type="number" min="0" value={editing.sort_order} onChange={e=>setEditing({...editing,sort_order:Number(e.target.value)})}/></label>
   </div>
   <label style={{display:'block',marginTop:14}}>Short introduction<textarea rows={3} value={editing.short_bio} onChange={e=>setEditing({...editing,short_bio:e.target.value})}/></label>
   <label style={{display:'block',marginTop:14}}>Full biography<textarea rows={6} value={editing.biography} onChange={e=>setEditing({...editing,biography:e.target.value})}/></label>
   <label style={{display:'block',marginTop:14}}>Skills (comma separated)<input value={skillText} onChange={e=>setSkillText(e.target.value)} placeholder="Graphic Design, Branding, UI/UX"/></label>
   <section style={{marginTop:26,padding:18,border:'1px solid #d7c28c',borderRadius:12,background:'#fffdf7'}}><h2>Complete Portfolio Page Editor</h2><p style={{color:'#657368'}}>Settings apply only to this staff member’s standalone portfolio.</p>
    <h3>Header settings</h3><div className="admin-grid">
     <label>Header brand title<input value={ps.headerTitle??'Anaira Graphics'} onChange={e=>setPageSetting('headerTitle',e.target.value)}/></label>
     <label>Header tagline<input value={ps.headerTagline??'CREATIVE PEOPLE · STAFF PORTFOLIO'} onChange={e=>setPageSetting('headerTagline',e.target.value)}/></label>
     <label>Header logo URL<input value={ps.headerLogo??''} onChange={e=>setPageSetting('headerLogo',e.target.value)} placeholder="Default Anaira logo"/></label>
     <label>Upload header logo<input type="file" accept="image/*" onChange={e=>uploadAsset(e.target.files?.[0],'headerLogo')}/></label>
     <label>Header background<input type="color" value={ps.headerBackground??'#041b12'} onChange={e=>setPageSetting('headerBackground',e.target.value)}/></label>
     <label>Header text colour<input type="color" value={ps.headerText??'#f4e7c3'} onChange={e=>setPageSetting('headerText',e.target.value)}/></label>
    </div>
    <h3 style={{marginTop:22}}>Footer settings</h3><div className="admin-grid">
     <label>Footer heading<input value={ps.footerTitle??'Anaira Graphics & Digital Solution'} onChange={e=>setPageSetting('footerTitle',e.target.value)}/></label>
     <label>Footer description<input value={ps.footerDescription??'Creative design, innovative software and smart digital solutions.'} onChange={e=>setPageSetting('footerDescription',e.target.value)}/></label>
     <label>Footer logo URL<input value={ps.footerLogo??''} onChange={e=>setPageSetting('footerLogo',e.target.value)}/></label>
     <label>Upload footer logo<input type="file" accept="image/*" onChange={e=>uploadAsset(e.target.files?.[0],'footerLogo')}/></label>
     <label>Footer background<input type="color" value={ps.footerBackground??'#03180f'} onChange={e=>setPageSetting('footerBackground',e.target.value)}/></label>
     <label>Footer text colour<input type="color" value={ps.footerText??'#d7e0d7'} onChange={e=>setPageSetting('footerText',e.target.value)}/></label>
     <label>Footer contact email<input value={ps.footerEmail??''} onChange={e=>setPageSetting('footerEmail',e.target.value)}/></label>
     <label>Footer phone / WhatsApp<input value={ps.footerPhone??''} onChange={e=>setPageSetting('footerPhone',e.target.value)}/></label>
     <label>Copyright text<input value={ps.copyright??'© 2027 Anaira Graphics & Digital Solution. All rights reserved.'} onChange={e=>setPageSetting('copyright',e.target.value)}/></label>
    </div>
    <h3 style={{marginTop:22}}>Page content & appearance</h3><div className="admin-grid">
     <label>Hero eyebrow<input value={ps.heroEyebrow??'THE PERSON BEHIND THE CRAFT'} onChange={e=>setPageSetting('heroEyebrow',e.target.value)}/></label>
     <label>Hero title override<input value={ps.heroTitle??''} onChange={e=>setPageSetting('heroTitle',e.target.value)} placeholder="Leave blank to use staff name"/></label>
     <label>Hero background colour<input type="color" value={ps.heroBackground??'#03180f'} onChange={e=>setPageSetting('heroBackground',e.target.value)}/></label>
     <label>Accent colour<input type="color" value={ps.accentColor??'#e4c477'} onChange={e=>setPageSetting('accentColor',e.target.value)}/></label>
     <label>Hero background image URL<input value={ps.heroImage??''} onChange={e=>setPageSetting('heroImage',e.target.value)}/></label>
     <label>Upload hero background<input type="file" accept="image/*" onChange={e=>uploadAsset(e.target.files?.[0],'heroImage')}/></label>
     <label>About section heading<input value={ps.aboutHeading??'A little about my work.'} onChange={e=>setPageSetting('aboutHeading',e.target.value)}/></label>
     <label>Skills section heading<input value={ps.skillsHeading??'Skills & capabilities'} onChange={e=>setPageSetting('skillsHeading',e.target.value)}/></label>
     <label>Projects section heading<input value={ps.projectsHeading??'Work that speaks.'} onChange={e=>setPageSetting('projectsHeading',e.target.value)}/></label>
     <label>Contact CTA heading<input value={ps.contactHeading??'Have a project in mind?'} onChange={e=>setPageSetting('contactHeading',e.target.value)}/></label>
     <label>Contact button label<input value={ps.contactButton??'DISCUSS A PROJECT'} onChange={e=>setPageSetting('contactButton',e.target.value)}/></label>
     <label>Contact page URL<input value={ps.contactUrl??'/contact'} onChange={e=>setPageSetting('contactUrl',e.target.value)}/></label>
    </div>
    <h3 style={{marginTop:22}}>Advanced content controls</h3><div className="admin-grid">
     <label>Hero supporting description<textarea rows={3} value={ps.heroDescription??''} onChange={e=>setPageSetting('heroDescription',e.target.value)} placeholder="Short paragraph shown below the role"/></label>
     <label>About body override<textarea rows={5} value={ps.aboutText??''} onChange={e=>setPageSetting('aboutText',e.target.value)} placeholder="Leave blank to use the staff biography"/></label>
     <label>About image URL<input value={ps.aboutImage??''} onChange={e=>setPageSetting('aboutImage',e.target.value)}/></label>
     <label>Upload About image<input type="file" accept="image/*" onChange={e=>uploadAsset(e.target.files?.[0],'aboutImage')}/></label>
     <label>Contact description<textarea rows={3} value={ps.contactDescription??''} onChange={e=>setPageSetting('contactDescription',e.target.value)}/></label>
     <label>Contact email<input value={ps.contactEmail??''} onChange={e=>setPageSetting('contactEmail',e.target.value)}/></label>
     <label>Contact WhatsApp number<input value={ps.contactWhatsapp??''} onChange={e=>setPageSetting('contactWhatsapp',e.target.value)}/></label>
     <label>Contact button URL<input value={ps.contactUrl??'/contact'} onChange={e=>setPageSetting('contactUrl',e.target.value)}/></label>
     <label>Top announcement text<input value={ps.announcement??''} onChange={e=>setPageSetting('announcement',e.target.value)}/></label>
     <label>Header top left text<input value={ps.headerTopLeft??'ANAIRA GRAPHICS & DIGITAL SOLUTION'} onChange={e=>setPageSetting('headerTopLeft',e.target.value)}/></label>
     <label>Header top right text<input value={ps.headerTopRight??'ESTABLISHED 2013 · KULLU, INDIA'} onChange={e=>setPageSetting('headerTopRight',e.target.value)}/></label>
     <label>Footer address<input value={ps.footerAddress??'Kullu, Himachal Pradesh, India'} onChange={e=>setPageSetting('footerAddress',e.target.value)}/></label>
     <label>Footer website URL<input value={ps.footerWebsite??'https://graphics.anairapos.in/'} onChange={e=>setPageSetting('footerWebsite',e.target.value)}/></label>
     <label>Footer Instagram URL<input value={ps.footerInstagram??''} onChange={e=>setPageSetting('footerInstagram',e.target.value)}/></label>
     <label>Footer LinkedIn URL<input value={ps.footerLinkedin??''} onChange={e=>setPageSetting('footerLinkedin',e.target.value)}/></label>
     <label>Page background<input type="color" value={ps.pageBackground??'#f1eee5'} onChange={e=>setPageSetting('pageBackground',e.target.value)}/></label>
     <label>Body text colour<input type="color" value={ps.bodyText??'#10291d'} onChange={e=>setPageSetting('bodyText',e.target.value)}/></label>
     <label>Section background<input type="color" value={ps.sectionBackground??'#f1eee5'} onChange={e=>setPageSetting('sectionBackground',e.target.value)}/></label>
     <label>Button text<input value={ps.buttonText??''} onChange={e=>setPageSetting('buttonText',e.target.value)}/></label>
     <label>SEO page title<input value={ps.seoTitle??''} onChange={e=>setPageSetting('seoTitle',e.target.value)}/></label>
     <label>SEO description<textarea rows={2} value={ps.seoDescription??''} onChange={e=>setPageSetting('seoDescription',e.target.value)}/></label>
    </div>
    <h3 style={{marginTop:22}}>Custom section</h3><div className="admin-grid">
     <label>Custom section heading<input value={ps.customHeading??''} onChange={e=>setPageSetting('customHeading',e.target.value)}/></label>
     <label>Custom section eyebrow<input value={ps.customEyebrow??'MORE ABOUT ME'} onChange={e=>setPageSetting('customEyebrow',e.target.value)}/></label>
     <label>Custom section content<textarea rows={5} value={ps.customContent??''} onChange={e=>setPageSetting('customContent',e.target.value)}/></label>
     <label>Custom section image URL<input value={ps.customImage??''} onChange={e=>setPageSetting('customImage',e.target.value)}/></label>
     <label>Upload custom section image<input type="file" accept="image/*" onChange={e=>uploadAsset(e.target.files?.[0],'customImage')}/></label>
    </div>
    <div style={{display:'flex',gap:16,flexWrap:'wrap',marginTop:18}}>{[['showAbout','Show About'],['showSkills','Show Skills'],['showProjects','Show Projects'],['showContact','Show Contact CTA'],['showHeader','Show Header'],['showFooter','Show Footer']].map(([key,label])=><label key={key} style={{display:'flex',gap:8,alignItems:'center'}}><input type="checkbox" checked={ps[key]!==false} onChange={e=>setPageSetting(key,e.target.checked)}/>{label}</label>)}</div>
   </section>
   <div style={{marginTop:20}}><h3>Assign company projects ({selectedCount} selected)</h3><p style={{fontSize:13,color:'#68756c'}}>Only selected projects appear in this staff member&apos;s public portfolio. The original company project remains unchanged.</p>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:8,marginTop:10,maxHeight:320,overflowY:'auto'}}>
     {projects.map(project=><label key={project.id} style={{display:'flex',gap:9,alignItems:'flex-start',padding:10,border:'1px solid #d9ded8',borderRadius:8,background:'#fff'}}><input type="checkbox" checked={editing.project_ids.includes(project.id)} onChange={e=>setEditing(v=>v?{...v,project_ids:e.target.checked?[...v.project_ids,project.id]:v.project_ids.filter(id=>id!==project.id)}:v)}/><span><b>{project.title}</b><small style={{display:'block',color:'#68756c'}}>{project.department}</small></span></label>)}
    </div>
   </div>
   <label style={{display:'flex',gap:9,alignItems:'center',marginTop:20}}><input type="checkbox" checked={editing.published} onChange={e=>setEditing({...editing,published:e.target.checked})}/> Publish this profile on the public website</label>
   <div style={{display:'flex',gap:10,marginTop:20}}><button className="btn" disabled={busy}>{busy?'Saving…':'Save Staff Portfolio'}</button><button type="button" className="filter" onClick={()=>setEditing(null)}>Cancel</button></div>
  </form>:null}
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:14}}>
   {staff.map(person=><article key={person.id} className="card" style={{overflow:'hidden'}}><div style={{height:160,background:'#10291f',display:'grid',placeItems:'center'}}>{person.avatar_url?<img src={person.avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}}/>:<strong style={{fontSize:42,color:'#d6b36a'}}>{person.full_name.slice(0,1)}</strong>}</div><div className="card-body"><span className="pill">{person.published?'Published':'Draft'}</span><h3>{person.full_name}</h3><p>{person.designation}</p><p style={{fontSize:12}}>{person.project_ids?.length||0} assigned projects · /team/{person.slug}</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="filter active" onClick={()=>begin(person)}>Edit</button><a className="filter" href={`/team/${person.slug}`} target="_blank" rel="noreferrer">Preview ↗</a><button className="filter" onClick={()=>remove(person)}>Delete</button></div></div></article>)}
  </div>
 </div></main>;
}
