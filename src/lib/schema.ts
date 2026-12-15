// schema.org structured data. Google reads this to show the clinic's
// address, hours and phone in search results and Maps.
import { clinic } from '../config';
import { facilities, type Facility } from '../data/facilities';
import { t } from '../i18n/ui';

/** Short clinic reference for pages that don't carry the full clinicSchema. */
function clinicRef(site: URL) {
  return {
    '@type': 'MedicalClinic',
    '@id': new URL('/#clinic', site).href,
    name: clinic.name,
    url: site.href,
    logo: new URL('/images/logo.jpg', site).href,
  };
}

/** Short doctor reference: the same person as physicianSchema. */
function doctorRef(site: URL) {
  return {
    '@type': 'Person',
    '@id': new URL('/#doctor', site).href,
    name: clinic.doctor.name,
    jobTitle: 'Ayurvedic physician',
    url: new URL('/about/', site).href,
  };
}

export function clinicSchema(site: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    '@id': new URL('/#clinic', site).href,
    name: clinic.name,
    alternateName: [clinic.shortName, 'Satva Ayur Ayurvedic Clinic, JP Nagar'],
    description:
      'Ayurvedic clinic in J. P. Nagar, Bengaluru offering doctor consultation, classical Ayurvedic therapies, Panchakarma, Swarna Prashana for children and an authorised Vaidyaratnam medicine counter.',
    url: site.href,
    telephone: clinic.mobileHref,
    email: clinic.email,
    image: new URL('/og-default.png', site).href,
    logo: new URL('/images/logo.jpg', site).href,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${clinic.address.street}, ${clinic.address.locality}`,
      addressLocality: clinic.address.city,
      addressRegion: clinic.address.region,
      postalCode: clinic.address.postalCode,
      addressCountry: clinic.address.country,
    },
    ...(clinic.geo && { geo: { '@type': 'GeoCoordinates', latitude: clinic.geo.lat, longitude: clinic.geo.lng } }),
    openingHoursSpecification: clinic.openingHours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    hasMap: clinic.mapsLink,
    availableLanguage: ['English', 'Kannada', 'Hindi'],
    areaServed: [
      { '@type': 'City', name: 'Bengaluru' },
      ...t('en').home.areas.map((name) => ({ '@type': 'Place', name })),
    ],
    knowsAbout: ['Ayurveda', 'Panchakarma', 'Abhyanga', 'Shirodhara', 'Swarna Prashana', 'Skin disorders', 'Diabetes', 'Thyroid disorders'],
    availableService: facilities.map((f) => ({
      '@type': 'MedicalTherapy',
      name: f.title,
      description: f.tagline,
      url: new URL(`/facilities/${f.slug}/`, site).href,
    })),
    employee: doctorRef(site),
    potentialAction: {
      '@type': 'ReserveAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: new URL('/consultation/', site).href,
        actionPlatform: ['https://schema.org/DesktopWebPlatform', 'https://schema.org/MobileWebPlatform'],
      },
      result: { '@type': 'Reservation', name: 'Ayurvedic consultation' },
    },
    ...(clinic.social.length > 0 && { sameAs: clinic.social }),
  };
}

export function websiteSchema(site: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': new URL('/#website', site).href,
    name: clinic.name,
    alternateName: clinic.shortName,
    url: site.href,
    inLanguage: 'en-IN',
    publisher: { '@id': new URL('/#clinic', site).href },
  };
}

export function physicianSchema(site: URL) {
  return {
    '@context': 'https://schema.org',
    // schema.org's Physician is a kind of business; the doctor is a Person who works for the clinic.
    ...doctorRef(site),
    honorificSuffix: clinic.doctor.qualification,
    description: `${clinic.doctor.qualification} Ayurvedic physician with over ${clinic.doctor.experienceYears} years of clinical experience, with a special interest in skin disorders, diabetes and thyroid-related conditions.`,
    image: new URL(clinic.doctor.photo, site).href,
    hasCredential: { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: clinic.doctor.qualification },
    identifier: clinic.doctor.registration,
    knowsAbout: ['Ayurveda', 'Skin disorders', 'Diabetes', 'Thyroid disorders', 'Panchakarma'],
    worksFor: clinicRef(site),
  };
}

export function articleSchema(opts: {
  site: URL;
  url: string;
  title: string;
  description: string;
  author: string;
  pubDate: Date;
  updatedDate?: Date;
  image?: string;
  lang: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: opts.title,
    description: opts.description,
    inLanguage: opts.lang,
    datePublished: opts.pubDate.toISOString(),
    dateModified: (opts.updatedDate ?? opts.pubDate).toISOString(),
    author: opts.author === clinic.doctor.name ? doctorRef(opts.site) : { '@type': 'Person', name: opts.author },
    publisher: clinicRef(opts.site),
    mainEntityOfPage: opts.url,
    ...(opts.image && { image: new URL(opts.image, opts.site).href }),
  };
}

/** One facility page: the group of therapies, offered by the clinic. */
export function serviceSchema(site: URL, facility: Facility) {
  const url = new URL(`/facilities/${facility.slug}/`, site).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name: `${facility.title} – ${facility.subtitle}`,
    serviceType: facility.subtitle,
    description: facility.intro,
    url,
    image: new URL(facility.image, site).href,
    provider: clinicRef(site),
    areaServed: { '@type': 'City', name: clinic.address.city },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: facility.title,
      itemListElement: facility.therapies.map((th) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: th.name, ...(th.text && { description: th.text }) },
      })),
    },
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
  };
}
