// Page images that used to be bundled inside the frontend and are now managed
// through the backend. Each slot is a named place on the website. "multiple"
// slots (such as the homepage gallery) hold an ordered list of images.
//
// `legacy` lists the frontend files migrated into the slot by
// scripts/migrate-static-images.js (paths relative to frontend/src/img/).
export const SITE_IMAGE_SLOTS = Object.freeze([
  { key: 'home.banner', label: 'Homepage banner', page: 'Home', multiple: false, legacy: ['Embaded/DSC04953.jpg'] },
  {
    key: 'home.gallery',
    label: 'Homepage "Join our program" gallery',
    page: 'Home',
    multiple: true,
    legacy: Array.from({ length: 15 }, (_, i) => `Embaded/${i + 1}.jpg`)
  },
  { key: 'home.welfare.visually_impaired', label: 'Welfare: Visually Impaired Support', page: 'Home', multiple: false, legacy: ['Embaded/15.jpg'] },
  { key: 'home.welfare.flood_relief', label: 'Welfare: Flood & Disaster Relief', page: 'Home', multiple: false, legacy: ['Embaded/12.jpg'] },
  { key: 'home.welfare.winter_clothing', label: 'Welfare: Winter Clothing', page: 'Home', multiple: false, legacy: ['Embaded/5.jpg'] },
  { key: 'home.story.founder', label: 'Our Story portrait', page: 'Home', multiple: false, legacy: ['Embaded/dada.png'] },
  { key: 'about.banner', label: 'About page banner', page: 'About', multiple: false, legacy: ['Embaded/9.jpg'] },
  { key: 'about.founder', label: 'About: founder portrait', page: 'About', multiple: false, legacy: ['Embaded/dada.png'] },
  { key: 'about.family', label: 'About: family photo', page: 'About', multiple: false, legacy: ['Embaded/family.png'] },
  { key: 'about.certificate', label: 'About: registration certificate', page: 'About', multiple: false, legacy: ['Embaded/certificate.png'] },
  { key: 'about.purpose', label: 'About: mission, vision & values photo', page: 'About', multiple: false, legacy: [] },
  { key: 'community.banner', label: 'Our Work page banner', page: 'Our Work', multiple: false, legacy: ['Embaded/12.jpg'] },
  { key: 'moments.banner', label: 'Moments page banner', page: 'Moments', multiple: false, legacy: ['Embaded/family.png'] },
  { key: 'forms.photo', label: 'Appointment & volunteer pages photo', page: 'Forms', multiple: false, legacy: [] },
  { key: 'contact.banner', label: 'Contact page banner', page: 'Contact', multiple: false, legacy: ['Embaded/4.jpg'] }
]);

export function findSlot(key) {
  return SITE_IMAGE_SLOTS.find((slot) => slot.key === key) || null;
}
