// Seeds the About / Our Work / programme content from the completed website
// questionnaire (Nov 2026). Each table is only seeded while it is empty, so
// anything edited in the admin panel is never overwritten.

const SETTINGS = {
  founded_year: 2005,
  story: [
    'Amzad Ali Memorial Foundation (AAMF) was established in 2005 in Imadpur, Phulpur, Mymensingh, to honour the legacy of the late Amzad Ali Miah, who dedicated his life to helping people wholeheartedly.',
    'Founded by his family and local community leaders — led by founding President Advocate Md. Shamsul Hoque and General Secretary Md. Emdadul Hoque — the foundation was created to keep his humanitarian spirit alive.',
    'Its core purpose is to stand beside underprivileged people in rural Bangladesh by providing free healthcare, vision care and socio-economic assistance.'
  ],
  founder: {
    name: 'Amzad Ali Miah',
    years: '',
    bio: 'Amzad Ali Miah lived in Village Imadpur (Post Office: Payari) under Phulpur Upazila in Mymensingh District. He spent most of his life serving the people of his community with compassion and generosity, and was widely respected for his selfless dedication to supporting the poor and uplifting his neighbours. His enduring legacy of service inspired the creation of the foundation.'
  },
  mission: 'To uplift underprivileged communities in rural Bangladesh by providing free healthcare, sight-restoring eye operations and essential relief.',
  vision: 'A healthy, educated and self-reliant society where impoverished people have equitable access to quality medical care, education and socio-economic opportunities.',
  values: ['Compassion', 'Service', 'Unity'],
  registration: {
    number: 'জেসসেকা / ম / নিবন্ধন – ২ / ৩৭৩ / ০৭ (JSSKA / M / Nibondhon - 2 / 373 / 07)',
    authority: 'Department of Social Services (সমাজসেবা অধিদপ্তর), District Social Services Office, Mymensingh',
    date: '2007-04-23'
  },
  areas_served: [
    { district: 'Mymensingh', places: ['Phulpur (Imadpur, Payari)', 'Tarakanda', 'Haluaghat', 'Gouripur', 'Mymensingh Sadar'] },
    { district: 'Sherpur', places: ['Nokla', 'Nalitabari', 'Sherpur Sadar'] },
    { district: 'Netrokona', places: ['Purbadhala', 'Netrokona Sadar', 'Mohanganj', 'Kendua'] },
    { district: 'Kishoreganj', places: ['Kishoreganj'] }
  ],
  offices: [
    { label: 'Present office', address: '21/A, Gobinda Ganguly Road, Mymensingh-2200', map_url: '' },
    { label: 'Permanent office', address: 'Village: Imadpur, P.O.: Payari, Upazila: Phulpur, Mymensingh-2250', map_url: '' }
  ],
  phone: '01761102062',
  email: 'mhoque10@gmail.com',
  social: { facebook: '', youtube: '', linkedin: '' },
  book: {
    title: 'Shasthyo Kotha',
    isbn: '978-984-34-5464-5',
    author: 'Dr. Md. Sayedul Hoque',
    description: 'A health awareness book published by the foundation in 2018 to promote preventive health education.'
  },
  future_vision:
    'AAMF is a strictly non-political, non-profit social welfare organisation. Our long-term vision is to establish permanent clinics, a modern medical college and educational institutions to serve rural northern Mymensingh.'
};

const STATS = [
  ['patients_treated', 'Patients treated', 35000, 'healthcare', 'patients', true],
  ['eye_operations', 'Free eye operations', 2500, 'eye_operations', 'none', true],
  ['relief_families', 'Families helped with food and clothing', 5000, 'relief_welfare', 'none', true],
  ['students_supported', 'Students supported', 100, null, 'none', true],
  ['volunteers', 'Volunteers', 100, null, 'none', true],
  ['tube_wells', 'Tube wells installed', 30, null, 'none', true],
  ['healthcare_last_year', 'Patients last year', 2200, 'healthcare', 'none', false],
  ['eye_last_year', 'Operations last year', 60, 'eye_operations', 'none', false],
  ['relief_last_year', 'Families last year', 600, 'relief_welfare', 'none', false]
];

// [year, title, numbers, location, program, milestone]
const TIMELINE = [
  [2005, 'Foundation started and patient treatment began', '1,000 patients', 'Imadpur, Phulpur', 'healthcare', true],
  [2007, 'Registered with the Department of Social Services and free eye operation programme started', '30 eye operations', 'Phulpur, Mymensingh', 'eye_operations', true],
  [2009, 'Tube well installation project started', '30 tube wells in total (2009–2012)', 'Phulpur', null, true],
  [2010, 'Clothing distribution started', 'Annual relief', '', 'relief_welfare', false],
  [2011, 'Winter blanket distribution started', 'Annual winter relief', '', 'relief_welfare', true],
  [2012, 'Healthcare and medical camp outreach', '1,000 patients', '', 'healthcare', false],
  [2015, 'Healthcare and medical camp outreach', '1,000 patients', '', 'healthcare', false],
  [2018, "Health awareness book 'Shasthyo Kotha' published", 'ISBN 978-984-34-5464-5', 'Imadpur, Phulpur', null, false],
  [2019, 'Healthcare and medical camp outreach', '1,800 patients', '', 'healthcare', false],
  [2022, 'Specialist health camp started', '40 specialist doctors', 'Phulpur and surrounding areas', 'healthcare', true],
  [2023, 'Free medicine distribution started', 'Every year since', 'Phulpur and surrounding areas', 'healthcare', false],
  [2026, 'Monthly healthcare camps and relief distribution', '2,200 patients', 'Phulpur', 'healthcare', true]
];

const PROGRAMS = [
  {
    key: 'healthcare',
    slug: 'healthcare',
    name: 'Healthcare',
    tagline: 'Free monthly health camps and specialist consultations for rural patients.',
    description:
      'We organise regular primary healthcare camps and specialist doctor consultations for underserved rural patients in Phulpur and surrounding upazilas. Patients receive free check-ups, diagnoses and essential medicines supported by leading pharmaceutical partners.',
    start: 2005,
    frequency: 'Once a month',
    steps: ['Registration', 'Doctor check-up', 'Free medicine and follow-up'],
    partners: 'Ideal Eyecare Center Hospital, Square Pharma, Renata, Aristopharma'
  },
  {
    key: 'eye_operations',
    slug: 'free-eye-operations',
    name: 'Free Eye Operations',
    tagline: 'Sight-restoring cataract surgery at no cost to the patient.',
    description:
      'We identify rural patients suffering from preventable blindness and cataracts and provide completely free eye surgery. Working with our partner eye hospital, we cover screening, surgery and post-operative care so patients can regain their sight.',
    start: 2007,
    frequency: 'Depending on available funds',
    steps: ['Registration', 'Eye screening and check-up', 'Surgery', 'Follow-up'],
    partners: 'Ideal Eyecare Center Hospital'
  },
  {
    key: 'relief_welfare',
    slug: 'relief-and-welfare',
    name: 'Relief & Welfare',
    tagline: 'Food, Eid clothing and winter blankets for families in hardship.',
    description:
      'We distribute essential food packages, Eid clothing and winter blankets to low-income families and disaster-affected communities, protecting vulnerable households during seasonal hardship and emergencies.',
    start: 2010,
    frequency: 'Once a year',
    steps: ['Free registration', 'Needs verification', 'Relief distribution'],
    partners: 'Personal donations, ACI, pharmaceutical sponsors'
  }
];

const PEOPLE = [
  ['Advocate Md. Shamsul Hoque', 'President', "Senior advocate leading AAMF's strategic vision and community outreach since its founding."],
  ['Brigadier (Retd.) Dr. Md. Azizul Hoque', 'Vice-President', 'Retired military physician guiding healthcare initiatives and specialist medical camps.'],
  ['Md. Muzammel Hoque', 'Vice-President', 'Community leader supporting foundation governance and local welfare programmes.'],
  ['Md. Emdadul Hoque', 'General Secretary', 'Oversees daily operations, programme execution and community partnerships across Mymensingh.'],
  ['Professor Dr. A. K. M. Aminul Hoque', 'Joint Secretary', 'Senior medical professor advising on clinical standards and rural healthcare delivery.'],
  ['Colonel (Retd.) Abdul Awal Bhuiyan', 'Joint Secretary', 'Retired army officer supporting organisational management and disaster relief coordination.'],
  ['Dr. Md. Sayedul Hoque', 'Treasurer', 'Physician and author of Shasthyo Kotha, managing financial transparency and healthcare programmes.'],
  ['Tamjida Hoque', 'Organizing Secretary', 'Coordinates field volunteers, health camp logistics and regional outreach.'],
  ['Dr. Rumina Sharmin Shanta', 'Publicity Secretary', 'Physician leading public awareness, health education and foundation communications.'],
  ['Engr. A. K. M. Enamul Hoque', 'Literature, Cultural & Religious Affairs Secretary', 'Engineer organising cultural, educational and community-building initiatives.'],
  ['A. K. M. Badruddoza Abedin', 'Education & Student Welfare Secretary', 'Leads student scholarship support and youth development activities.'],
  ['Sabera Hoque', "Women's Affairs Secretary", "Champions maternal health, women's welfare and family support initiatives."],
  ['Engr. Md. Ariful Islam Tushar', 'Public Welfare Secretary', 'Engineer coordinating clean water, relief distribution and infrastructure welfare projects.'],
  ['Md. Mofizul Islam', 'Sports Secretary', 'Promotes youth engagement and recreational programmes.'],
  ['Professor Dr. Mst. Firoza Khatun', 'Executive Member', "Senior medical educator supporting clinical outreach and women's health camps."],
  ['Engr. Md. Iqbal Hossain', 'Executive Member', 'Engineer contributing technical expertise to foundation projects and operations.'],
  ['Dr. Farzana Shabnam', 'Executive Member', 'Medical doctor providing clinical care and consultation during monthly health camps.']
];

const PARTNERS = [
  ['Square Pharma', 'Free medicine and donation', true],
  ['Renata', 'Free medicine and donation', true],
  ['ACI', 'Donation', true],
  ['Aristopharma Ltd', 'Free medicine and donation', true],
  // Not yet confirmed for publishing: hidden until a Super Admin turns it on.
  ['Ideal Eyecare Center Hospital', 'Hospital partner for eye operations and healthcare', false]
];

async function isEmpty(sequelize, table) {
  const [[row]] = await sequelize.query(`SELECT COUNT(*) AS n FROM \`${table}\``);
  return Number(row.n) === 0;
}

export default {
  name: '006-seed-site-content',
  phase: 'data',
  async up({ sequelize }) {
    for (const [key, value] of Object.entries(SETTINGS)) {
      await sequelize.query(
        'INSERT IGNORE INTO site_settings (setting_key, value, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
        { replacements: [key, JSON.stringify(value)] }
      );
    }

    if (await isEmpty(sequelize, 'impact_stats')) {
      let order = 0;
      for (const [key, label, value, program, auto, featured] of STATS) {
        await sequelize.query(
          `INSERT INTO impact_stats (stat_key, label, value, suffix, is_approx, auto_source, auto_since, program_key, is_featured, sort_order, created_at, updated_at)
           VALUES (?, ?, ?, '+', 0, ?, ${auto === 'patients' ? 'NOW()' : 'NULL'}, ?, ?, ?, NOW(), NOW())`,
          { replacements: [key, label, value, auto, program, featured ? 1 : 0, order++] }
        );
      }
    }

    if (await isEmpty(sequelize, 'timeline_entries')) {
      for (const [year, title, numbers, location, program, milestone] of TIMELINE) {
        await sequelize.query(
          `INSERT INTO timeline_entries (year, title, numbers, location, program_key, is_milestone, is_published, sort_order, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 1, 0, NOW(), NOW())`,
          { replacements: [year, title, numbers || null, location || null, program, milestone ? 1 : 0] }
        );
      }
    }

    if (await isEmpty(sequelize, 'programs')) {
      let order = 0;
      for (const p of PROGRAMS) {
        await sequelize.query(
          `INSERT INTO programs (program_key, slug, name, tagline, description, start_year, frequency, steps, partners_text, is_published, sort_order, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, NOW(), NOW())`,
          { replacements: [p.key, p.slug, p.name, p.tagline, p.description, p.start, p.frequency, JSON.stringify(p.steps), p.partners, order++] }
        );
      }
    }

    if (await isEmpty(sequelize, 'people')) {
      let order = 0;
      for (const [name, role, bio] of PEOPLE) {
        await sequelize.query(
          `INSERT INTO people (name, role, member_group, bio, is_published, sort_order, created_at, updated_at)
           VALUES (?, ?, 'executive', ?, 1, ?, NOW(), NOW())`,
          { replacements: [name, role, bio, order++] }
        );
      }
    }

    if (await isEmpty(sequelize, 'partners')) {
      let order = 0;
      for (const [name, contribution, published] of PARTNERS) {
        await sequelize.query(
          `INSERT INTO partners (name, contribution, is_published, sort_order, created_at, updated_at)
           VALUES (?, ?, ?, ?, NOW(), NOW())`,
          { replacements: [name, contribution, published ? 1 : 0, order++] }
        );
      }
    }
  }
};
