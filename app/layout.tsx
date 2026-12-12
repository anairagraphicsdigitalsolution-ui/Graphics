import AISalesChat from '@/components/ai-sales-chat';
import type { Metadata } from 'next';
import './globals.css';

const siteUrl = 'https://graphics.anairapos.in';
const siteTitle = 'Anaira Graphics & Digital Solution';
const siteDescription =
  'Anaira Graphics & Digital Solution helps businesses grow with premium graphic design, website development, custom software, digital marketing, SEO and hospitality technology. Established in 2013.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: '%s | Anaira Graphics',
  },
  description: siteDescription,
  alternates: {
    canonical: '/',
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
      </body>
    </html>
  );
}
