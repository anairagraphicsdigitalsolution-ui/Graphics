import Link from 'next/link';
import { SiteLayout, PageHero } from '@/components/site-shell';
import { supabase } from '@/lib/supabase';

export const revalidate = 0;

type StaffProfile = {
  id: string; slug: string; full_name: string; designation: string;
  short_bio: string; avatar_url: string; skills: string[]; experience: string;
};

export default async function TeamPage() {
  let staff: StaffProfile[] = [];
  if (supabase) {
    const { data } = await supabase.from('staff_profiles')
      .select('id,slug,full_name,designation,short_bio,avatar_url,skills,experience')
      .eq('published', true).order('sort_order').order('full_name');
    staff = (data || []) as StaffProfile[];
  }

  return <SiteLayout>
    <PageHero eyebrow="THE PEOPLE BEHIND THE WORK" title="Meet the Anaira creative team."
      description="Meet the designers, developers and digital specialists who turn ideas into thoughtful creative work and reliable technology." />
    <section className="section"><div className="container">
      {staff.length ? <div className="grid" style={{gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,260px),1fr))'}}>
        {staff.map(person => <Link key={person.id} href={`/team/${person.slug}`} className="card" style={{overflow:'hidden',textDecoration:'none'}}>
          <div style={{height:290,background:'linear-gradient(145deg,#10291f,#07140f)',display:'grid',placeItems:'center',overflow:'hidden'}}>
            {person.avatar_url ? <img src={person.avatar_url} alt={person.full_name} loading="lazy" style={{width:'100%',height:'100%',objectFit:'cover'}}/> :
              <span style={{fontSize:64,fontWeight:800,color:'#d6b36a'}}>{person.full_name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</span>}
          </div>
          <div className="card-body"><span className="pill">{person.designation || 'Anaira Team'}</span>
            <h3>{person.full_name}</h3><p>{person.short_bio}</p>
            {person.skills?.length ? <p style={{fontSize:12,color:'var(--muted)'}}>{person.skills.slice(0,4).join(' · ')}</p> : null}
            <span className="card-link">VIEW PORTFOLIO ↗</span>
          </div>
        </Link>)}
      </div> : <div className="admin-box" style={{maxWidth:760,margin:'0 auto',textAlign:'center'}}>
        <h2>Our team portfolios are being prepared.</h2>
        <p>We are preparing individual profiles and selected work for the Anaira team. Please check back soon.</p>
        <Link className="btn" href="/contact">Contact Anaira ↗</Link>
      </div>}
    </div></section>
  </SiteLayout>;
}
