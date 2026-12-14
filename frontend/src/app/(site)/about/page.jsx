import AboutPage from '@/components/site/about/AboutPage';
import { getSite, getSiteImages } from '@/lib/api-server';
import { siteImage } from '@/lib/media';
import { createPageMetadata } from '@/lib/site';
import bannerImg from '@/img/Embaded/9.jpg';
import founderImg from '@/img/Embaded/dada.png';
import familyImg from '@/img/Embaded/family.png';
import purposeImg from '@/img/Embaded/1.jpg';
import certificateImg from '@/img/Embaded/certificate.png';

export const metadata = createPageMetadata({
  title: 'About Us — Our Story, Mission & Team',
  description: 'The story of Amzad Ali Memorial Foundation: founded in 2005 in Imadpur, Phulpur, registered with the Department of Social Services in 2007, and the people who run it.',
  path: '/about',
});

export const dynamic = 'force-dynamic';

export default async function Page() {
  const [site, siteImages] = await Promise.all([getSite(), getSiteImages()]);
  const images = {
    banner: siteImage(siteImages, 'about.banner', bannerImg),
    founder: siteImage(siteImages, 'about.founder', founderImg),
    family: siteImage(siteImages, 'about.family', familyImg),
    purpose: siteImage(siteImages, 'about.purpose', purposeImg),
    certificate: siteImage(siteImages, 'about.certificate', certificateImg),
  };
  return <AboutPage site={site} images={images} />;
}
