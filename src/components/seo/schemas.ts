import { SITE_NAME, SITE_URL, ADDRESS, EMAIL, IMAGES, LOGO_URL, SOCIAL_LINKS, GOOGLE_MAPS_URL, HIC_NUMBER } from '@/lib/constants';
import { LEGAL_NAME } from '@/lib/site-facts';
import { cities } from '@/lib/cities';

/** One id for the business, reused by every page that refers to it. */
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Reference to the business node, for provider / publisher / author / creator. */
export const orgRef = { '@id': ORG_ID };

/** Absolute URL for a site-relative path. Structured data must not carry relative URLs. */
export function absoluteUrl(path: string): string {
  return path.startsWith('http') ? path : `${SITE_URL}${path}`;
}

/** The counties we work in, read from the town list. */
const COUNTIES = Array.from(new Set(cities.map((c) => c.county))).sort();

/**
 * The business: one entity, rendered once in the root layout on every page.
 *
 * No aggregateRating and no review: Google does not show stars for ratings a
 * business publishes about itself, and treats them as self-serving. No
 * founder or founding date until the owner confirms them.
 */
export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'HomeAndConstructionBusiness',
  '@id': ORG_ID,
  name: SITE_NAME,
  legalName: LEGAL_NAME,
  url: `${SITE_URL}/`,
  logo: {
    '@type': 'ImageObject',
    url: absoluteUrl(LOGO_URL),
    width: 200,
    height: 200,
  },
  image: [absoluteUrl(IMAGES.hero)],
  telephone: '+1-508-859-9880',
  email: EMAIL,
  address: {
    '@type': 'PostalAddress',
    streetAddress: ADDRESS.street,
    addressLocality: ADDRESS.city,
    addressRegion: ADDRESS.state,
    postalCode: ADDRESS.zip,
    addressCountry: 'US',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: ADDRESS.lat.toFixed(5),
    longitude: ADDRESS.lng.toFixed(5),
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '07:00',
      closes: '19:00',
    },
  ],
  priceRange: '$$',
  areaServed: COUNTIES.map((county) => ({
    '@type': 'AdministrativeArea',
    name: `${county} County, Massachusetts`,
  })),
  hasCredential: {
    '@type': 'EducationalOccupationalCredential',
    credentialCategory: 'license',
    name: `Massachusetts Home Improvement Contractor License #${HIC_NUMBER}`,
  },
  sameAs: [
    SOCIAL_LINKS.facebook,
    SOCIAL_LINKS.instagram,
    SOCIAL_LINKS.youtube,
    GOOGLE_MAPS_URL,
  ],
};

// WebSite node, also rendered once in the root layout.
export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  publisher: orgRef,
  inLanguage: 'en-US',
};

// Speakable schema for AI voice assistants
export function createSpeakableSchema(page: {
  name: string;
  url: string;
  description: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}${page.url}/#webpage`,
    name: page.name,
    description: page.description,
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.aeo-answer', '.aeo-speakable'],
    },
    isPartOf: { '@id': WEBSITE_ID },
    about: orgRef,
  };
}

// Service Schema Generator
export function createServiceSchema(service: {
  name: string;
  description: string;
  image: string;
  slug: string;
  priceRange?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${SITE_URL}/services/${service.slug}/#service`,
    name: service.name,
    description: service.description,
    provider: orgRef,
    areaServed: {
      '@type': 'State',
      name: 'Massachusetts',
    },
    image: absoluteUrl(service.image),
    url: `${SITE_URL}/services/${service.slug}/`,
    priceRange: service.priceRange || '$$',
    serviceType: service.name,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${service.name} Services`,
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: service.name,
          },
        },
      ],
    },
  };
}

// HowTo Schema Generator for blog guides
export function createHowToSchema(howTo: {
  name: string;
  description: string;
  image?: string;
  totalTime?: string;
  estimatedCost?: { min: number; max: number; currency?: string };
  steps: Array<{
    name: string;
    text: string;
    image?: string;
  }>;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: howTo.name,
    description: howTo.description,
    image: howTo.image,
    totalTime: howTo.totalTime,
    estimatedCost: howTo.estimatedCost
      ? {
          '@type': 'MonetaryAmount',
          currency: howTo.estimatedCost.currency || 'USD',
          minValue: howTo.estimatedCost.min,
          maxValue: howTo.estimatedCost.max,
        }
      : undefined,
    step: howTo.steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
      image: step.image,
    })),
    tool: [
      { '@type': 'HowToTool', name: 'Professional installation tools' },
    ],
    supply: [
      { '@type': 'HowToSupply', name: 'Siding/Windows/Doors materials' },
    ],
  };
}

/** A date-only value ("2026-02-15") as a full timestamp with the Eastern offset. */
function withEasternTime(date: string): string {
  if (date.includes('T')) return date;
  const month = Number(date.slice(5, 7));
  // Daylight time covers roughly mid-March to early November; whole months only.
  const offset = month >= 4 && month <= 10 ? '-04:00' : '-05:00';
  return `${date}T08:00:00${offset}`;
}

// Article schema for blog posts. The author is the business until a named
// person signs the articles; publisher and author point at the one org node.
export function createArticleSchema(article: {
  title: string;
  description: string;
  image?: string;
  datePublished: string;
  dateModified?: string;
  slug: string;
  tags?: string[];
}) {
  const url = `${SITE_URL}/blog/${article.slug}/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: article.title,
    description: article.description,
    ...(article.image ? { image: [absoluteUrl(article.image)] } : {}),
    datePublished: withEasternTime(article.datePublished),
    dateModified: withEasternTime(article.dateModified || article.datePublished),
    author: orgRef,
    publisher: orgRef,
    isPartOf: { '@id': WEBSITE_ID },
    ...(article.tags && article.tags.length ? { keywords: article.tags.join(', ') } : {}),
    inLanguage: 'en-US',
  };
}

// FAQ Schema Generator
export function createFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

// Local Business Schema for city pages
export function createLocalBusinessSchema(city: {
  name: string;
  slug: string;
  service?: string;
}) {
  // There is one business, in Charlton. A city page describes an area we
  // serve, not a branch — so this emits a Service whose provider is the real
  // organization, rather than a LocalBusiness claiming a premises in every
  // city on the site. The rating lives on the organization entity alone; it
  // used to be repeated here across ~2,470 pages.
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${city.service || 'Siding, window and door'} services in ${city.name}, MA`,
    description: `Professional ${city.service || 'siding, window and door'} installation for homes in ${city.name}, Massachusetts. Licensed Massachusetts contractor working out of Charlton.`,
    url: city.service
      ? `${SITE_URL}/services/${city.service}/${city.slug}/`
      : `${SITE_URL}/cities/${city.slug}/`,
    serviceType: city.service || 'Home exterior contracting',
    provider: orgRef,
    areaServed: {
      '@type': 'City',
      name: city.name,
      containedInPlace: {
        '@type': 'State',
        name: 'Massachusetts',
      },
    },
  };
}

// Video Schema for video gallery
export function createVideoSchema(video: {
  name: string;
  description: string;
  thumbnailUrl: string;
  uploadDate: string;
  duration?: string;
  embedUrl?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.name,
    description: video.description,
    thumbnailUrl: video.thumbnailUrl,
    uploadDate: video.uploadDate,
    duration: video.duration,
    embedUrl: video.embedUrl,
    publisher: orgRef,
  };
}

// Breadcrumb Schema Generator
export function createBreadcrumbSchema(items: Array<{ name: string; url?: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url ? `${SITE_URL}${item.url}` : undefined,
    })),
  };
}

// Product Schema for specific service offerings
export function createProductSchema(product: {
  name: string;
  description: string;
  image: string;
  brand?: string;
  priceRange: { min: number; max: number };
  category: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.image,
    brand: product.brand
      ? {
          '@type': 'Brand',
          name: product.brand,
        }
      : undefined,
    category: product.category,
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'USD',
      lowPrice: product.priceRange.min,
      highPrice: product.priceRange.max,
      offerCount: '1',
      availability: 'https://schema.org/InStock',
      seller: orgRef,
    },
    // No aggregateRating here: the Google reviews are about the company,
    // not about an individual product, and repeating them per product is
    // exactly the self-serving pattern Google discounts.
  };
}
