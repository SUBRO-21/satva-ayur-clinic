// Clinic details used across the site and in Google structured data.
// Everything in [brackets] or marked TODO is a placeholder — replace before launch.
// Keep name, address and phone written exactly as they appear on the Google Business Profile.

const mapsQuery = encodeURIComponent(
  'Satva Ayur Health Centre, 1753, 17th Main Rd, KSRTC Layout, 2nd Phase, J. P. Nagar, Bengaluru 560078',
);

export const clinic = {
  name: 'Satva Ayur Health Centre',
  tagline: 'Life through Ayurveda',
  shortName: 'Satva Ayur',
  doctor: {
    name: 'Dr. Gayathri S',
    qualification: 'BAMS',
    registration: 'Reg. No. 32005A',
    photo: '/images/doctor-gayathri.jpg',
    experienceYears: 10,
  },
  mobile: '+91 94489 42843',
  mobileHref: '+919448942843',
  whatsapp: '919448942843', // TODO: confirm the mobile number is the clinic's WhatsApp
  whatsappDisplay: '+91 94489 42843',
  email: 'SatvaAyur@gmail.com',
  // Consultation form email delivery (web3forms.com). TODO: create a free access key
  // there with SatvaAyur@gmail.com and paste it here. While empty, the form sends via WhatsApp only.
  web3formsKey: '',
  address: {
    street: '1753, 17th Main Rd, KSRTC Layout, 2nd Phase',
    locality: 'J. P. Nagar',
    city: 'Bengaluru',
    region: 'Karnataka',
    postalCode: '560078',
    country: 'IN',
  },
  // TODO: exact clinic coordinates from Google Maps (5+ decimals), e.g. { lat: 12.34567, lng: 77.12345 }. Left out of Google's data until then.
  geo: undefined as { lat: number; lng: number } | undefined,
  // Used for structured data. Human-readable hours live in src/i18n/ui.ts.
  openingHours: [
    // Consultation
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '10:30', closes: '18:30' },
    // Therapies
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '07:00', closes: '19:00' },
  ],
  mapsLink: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
  mapsEmbed: `https://www.google.com/maps?q=${mapsQuery}&output=embed`,
  social: [] as string[], // TODO: Instagram, Facebook, YouTube URLs
};

export const fullAddress = [
  clinic.address.street,
  clinic.address.locality,
  `${clinic.address.city} ${clinic.address.postalCode}`,
  clinic.address.region,
].join(', ');
