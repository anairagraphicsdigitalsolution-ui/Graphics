import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteLayout } from '@/components/site-shell';
import { supabase } from '@/lib/supabase';

export const revalidate = 0;

type Profile = {
  id: string; slug: string; full_name: string; designation: string;
  short_bio: string; biography: string; avatar_url: string; cover_url: string;
  skills: string[]; experience: string; location: string; email: string;
  phone: string; website_url: string; linkedin_url: string; instagram_url: string;
  project_ids: string[];
};

export default async function StaffPortfolioPage({ params }: { params: Promise<{slug:string}> }) {
  const { slug } = await params;
  if (!supabase) notFound();
  const { data: profile } = await supabase.from('staff_profiles').select('*')
    .eq('slug', slug).eq('published', true).maybeSingle();
  if (!profile) notFound();
  const person = profile as Profile;
  let projects: any[] = [];
  if (person.project_ids?.length) {
    const { data } = await supabase.from('projects').select('id,title,category,department,summary,image_url,live_url,sort_order')
      .in('id', person.project_ids).order('sort_order');
    projects = data || [];
    const order = new Map(person.project_ids.map((id,index)=>[id,index]));
    projects.sort((a,b)=>(order.get(a.id) ?? 999)-(order.get(b.id) ?? 999));
  }
  const initials = person.full_name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();

  return <SiteLayout>
    <section style={{background:person.cover_url ? `linear-gradient(90deg,#06150fef,#06150f99),url("${person.cover_url}") center/cover` : 'radial-gradient(circle at 75% 10%,#21442f,#07150f 55%)',padding:'clamp(64px,9vw,120px) 0',color:'#fff'}}>
      <div className="container" style={{display:'grid',gridTemplateColumns:'minmax(190px,280px) 1fr',gap:36,alignItems:'center'}}>
        <div style={{width:'100%',aspectRatio:'1',borderRadius:18,overflow:'hidden',border:'1px solid #d6b36a66',background:'#173426',display:'grid',placeItems:'center'}}>
          {person.avatar_url ? <img src={person.avatar_url} alt={person.full_name} style={{width:'100%',height:'100%',objectFit:'cover'}}/> : <span style={{fontSize:72,fontWeight:800,color:'#d6b36a'}}>{initials}</span>}
        </div>
        <div><Link href="/team" style={{color:'#e4c77e',textDecoration:'none'}}>← OUR TEAM</Link>
          <p style={{color:'#d6b36a',letterSpacing:'.16em',fontSize:12,fontWeight:700,marginTop:22}}>ANAIRA CREATIVE PROFILE</p>
          <h1 style={{fontSize:'clamp(38px,6vw,68px)',lineHeight:1.04,margin:'10px 0'}}>{person.full_name}</h1>
          <h2 style={{fontSize:20,fontWeight:500,color:'#e7d6ad'}}>{person.designation}</h2>
          <p style={{maxWidth:700,color:'#e2e8e3',lineHeight:1.8}}>{person.short_bio}</p>
          {person.experience ? <p style={{color:'#d6b36a',fontSize:13}}>EXPERIENCE · {person.experience}</p> : null}
        </div>
      </div>
    </section>
    <section className="section"><div className="container">
      {person.biography ? <div style={{maxWidth:850,marginBottom:48}}><div className="eyebrow">ABOUT THE CREATOR</div><h2>Craft, curiosity and attention to detail.</h2><p style={{lineHeight:1.9,color:'var(--muted)',whiteSpace:'pre-wrap'}}>{person.biography}</p></div> : null}
      {person.skills?.length ? <div style={{marginBottom:52}}><div className="eyebrow">EXPERTISE</div><h2>Skills & capabilities</h2><div className="filters">{person.skills.map(skill=><span className="filter active" key={skill}>{skill}</span>)}</div></div> : null}
      <div className="eyebrow">SELECTED CONTRIBUTIONS</div><h2>Projects and creative work</h2>
      {projects.length ? <div className="grid" style={{marginTop:24}}>{projects.map(project=><article className="card" key={project.id}>
        <div className="card-img">{project.image_url ? <img src={project.image_url} alt={project.title} loading="lazy"/> : <span>{project.title.slice(0,2).toUpperCase()}</span>}</div>
        <div className="card-body"><span className="pill">{project.department || project.category}</span><h3>{project.title}</h3><p>{project.summary}</p><Link className="card-link" href={`/projects/${project.id}`}>VIEW CASE STUDY ↗</Link></div>
      </article>)}</div> : <p style={{color:'var(--muted)'}}>Selected projects will be added soon.</p>}
      <div style={{marginTop:56,padding:28,borderRadius:14,background:'#0b2117',color:'#fff'}}>
        <h2 style={{color:'#e4c77e'}}>Connect with {person.full_name.split(' ')[0]}</h2>
        <p style={{color:'#d8e0da'}}>Interested in a project or collaboration? Contact Anaira and mention this team member.</p>
        <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:18}}>
          <Link className="btn" href="/contact">Discuss a Project ↗</Link>
          {person.linkedin_url ? <a className="btn" href={person.linkedin_url} target="_blank" rel="noreferrer">LinkedIn ↗</a> : null}
          {person.instagram_url ? <a className="btn" href={person.instagram_url} target="_blank" rel="noreferrer">Instagram ↗</a> : null}
          {person.website_url ? <a className="btn" href={person.website_url} target="_blank" rel="noreferrer">Personal Website ↗</a> : null}
        </div>
      </div>
    </div></section>
  </SiteLayout>;
}
