import Link from 'next/link';
import {SiteLayout,PageHero} from '@/components/site-shell';
import {getPortfolioContent} from '@/lib/content';

export const revalidate=0;
const bookingUrl='https://crm.anairapos.in/anaira/hotels';

export default async function AnairaHotelsPage(){
  const {settings}=await getPortfolioContent();
  return <SiteLayout>
    <PageHero eyebrow="ANAIRA HOSPITALITY · HOTEL BOOKING ENGINE" title="Find a stay that feels right." description="Discover hotels, explore room options and plan your next trip through Anaira Hotels — a dedicated hotel discovery and booking experience." image={settings.services_hero_image||'/images/homepage/expertise-4.jpg'} overlayColor="#08271c" overlayOpacity={78}/>
    <main className="anaira-hotels-service">
      <div className="container anaira-hotels-service-inner">
        <div className="anaira-hotels-service-visual"><span>ANAIRA HOSPITALITY</span><strong>Your next stay<br/>starts here.</strong></div>
        <div className="anaira-hotels-service-copy">
          <span className="services-overline">DISCOVER · COMPARE · BOOK</span>
          <h2>Introducing Anaira Hotels</h2>
          <p>Explore hotel listings and property details, review room options and availability, and move through a connected booking journey. Anaira Hotels is built to make discovering stays simpler for travellers while giving hospitality businesses a digital channel to present their properties.</p>
          <ul><li>Explore hotel listings and property information</li><li>Review room options and available rates</li><li>Discover stays for your next destination</li><li>A digital marketplace channel for hospitality businesses</li></ul>
          <div className="anaira-hotels-home-actions"><a className="anaira-hotels-primary" href={bookingUrl} target="_blank" rel="noopener noreferrer">Explore Hotels ↗</a><Link className="anaira-hotels-secondary" href="/contact">Hotel owner enquiries</Link></div>
        </div>
      </div>
      <section className="services-proof-band"><div className="container services-proof-grid">
        <article><span>01</span><div><h3>Discover</h3><p>Browse hotel options and property details.</p></div></article>
        <article><span>02</span><div><h3>Explore</h3><p>Review room choices and stay information.</p></div></article>
        <article><span>03</span><div><h3>Plan</h3><p>Continue to the Anaira Hotels booking experience.</p></div></article>
      </div></section>
      <section className="services-cta-premium"><div className="container services-cta-inner"><div><span className="services-overline">READY TO FIND YOUR NEXT STAY?</span><h2>Explore Anaira Hotels.</h2><p>Open the hotel booking marketplace and discover your next stay.</p></div><div className="services-cta-actions"><a className="btn" href={bookingUrl} target="_blank" rel="noopener noreferrer">Visit Hotel Booking Engine ↗</a></div></div></section>
    </main>
  </SiteLayout>;
}
