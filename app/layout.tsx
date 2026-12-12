import AISalesChat from '@/components/ai-sales-chat';
import Script from 'next/script';
import type { Metadata } from 'next';
import './globals.css';

const siteUrl = 'https://graphics.anairapos.in';
const siteTitle = 'Anaira Graphics & Digital Solution';
const siteDescription =
  'Anaira Graphics & Digital Solution helps businesses grow with premium graphic design, website development, custom software, digital marketing, SEO and hospitality technology. Established in 2013.';
const gtmId = process.env.NEXT_PUBLIC_GTM_ID;
// Search Console ownership verification is injected through GOOGLE_SITE_VERIFICATION.

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: '%s | Anaira Graphics',
  },
  description: siteDescription,
  alternates: { canonical: '/' },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: siteTitle,
    title: siteTitle,
    description:
      'Creative design, innovative software and smart digital solutions to build stronger brands and better businesses.',
    locale: 'en_IN',
    images: [
      {
        url: '/images/homepage/anaira-workspace.jpg',
        alt: 'Anaira Graphics & Digital Solution — creative design and technology',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description:
      'Creative design, innovative software and smart business technology.',
    images: ['/images/homepage/anaira-workspace.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {gtmId ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
              title="Google Tag Manager"
            />
          </noscript>
        ) : null}
        {children}
        <AISalesChat />
        {gtmId ? (
          <Script id="google-tag-manager" strategy="afterInteractive">
            {`
              (function(w,d,s,l,i){
                w[l]=w[l]||[];
                w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});
                var f=d.getElementsByTagName(s)[0],
                    j=d.createElement(s),dl=l!=='dataLayer'?'&l='+l:'';
                j.async=true;
                j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
                f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${gtmId}');
            `}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
