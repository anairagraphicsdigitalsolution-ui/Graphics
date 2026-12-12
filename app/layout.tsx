import AISalesChat from '@/components/ai-sales-chat';
import Script from 'next/script';
import type { Metadata } from 'next';
import './globals.css';

const siteUrl = 'https://graphics.anairapos.in';
const siteTitle = 'Anaira Graphics & Digital Solution';
const siteDescription =
  'Anaira Graphics & Digital Solution helps businesses grow with premium graphic design, website development, custom software, digital marketing, SEO and hospitality technology. Established in 2013.';
const gaId = process.env.NEXT_PUBLIC_GA_ID;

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
      'Creative design, innovative software and smart digital solutions to build stronger brands and better businesses.',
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
        {children}
        <AISalesChat />
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
