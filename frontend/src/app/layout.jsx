import '@/index.css';
import { jsonLd, siteConfig } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Free Healthcare, Eye Operations & Relief`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: 'nonprofit',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: siteConfig.locale,
    url: '/',
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.name,
    description: siteConfig.description,
    images: [siteConfig.ogImage.url],
  },
  // Google Search Console: set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION to the code
  // from the "HTML tag" method.
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }, { url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

const siteSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'NGO',
      '@id': `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      url: siteConfig.url,
      logo: `${siteConfig.url}/aamf-logo-full.png`,
      image: `${siteConfig.url}/og-image.png`,
      alternateName: ['AAMF', 'AAM Foundation', 'The Amzad Ali Memorial Foundation'],
      description: siteConfig.description,
      foundingDate: '2005',
      foundingLocation: {
        '@type': 'Place',
        name: 'Phulpur, Mymensingh, Bangladesh',
      },
      email: siteConfig.contact.email,
      telephone: siteConfig.contact.phone,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Village Imadpur, P.O. Payari',
        addressLocality: 'Phulpur',
        addressRegion: 'Mymensingh',
        postalCode: '2250',
        addressCountry: 'BD',
      },
      areaServed: ['Mymensingh', 'Sherpur', 'Netrokona', 'Kishoreganj'].map((name) => ({ '@type': 'AdministrativeArea', name: `${name} District, Bangladesh` })),
      knowsAbout: ['Free health camps', 'Free eye operations', 'Cataract surgery', 'Disaster relief', 'Winter clothing distribution'],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'general inquiries',
        telephone: siteConfig.contact.phone,
        email: siteConfig.contact.email,
        availableLanguage: ['English', 'Bengali'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.name,
      publisher: { '@id': `${siteConfig.url}/#organization` },
      inLanguage: 'en',
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(siteSchema) }}
        />
        {children}
      </body>
    </html>
  );
}
