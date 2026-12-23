import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { HeroWithForm, ServicesSection, CTASection, RealReviews } from '@/components/sections';
import { JsonLd, Breadcrumbs, orgRef, absoluteUrl } from '@/components/seo';
import { services, getServiceBySlug } from '@/lib/services';
import { cities } from '@/lib/cities';
import { PHONE, SITE_URL, HIC_NUMBER, heroPhotoFor } from '@/lib/constants';
import { AVERAGE_RATING, GOOGLE_REVIEW_COUNT } from '@/lib/reviews';
import { TOWN_COUNT } from '@/lib/site-facts';
import { postsForService } from '@/lib/related';
import { hubGuideFor } from '@/lib/service-hubs';

const BeforeAfter = dynamic(() => import('@/components/sections/BeforeAfter'), {
  loading: () => <div className="py-24 bg-slate-900" />,
});

interface ServicePageProps {
  params: Promise<{ service: string }>;
}

export async function generateStaticParams() {
  return services.map((service) => ({ service: service.slug }));
}

/* Title and description per service: the word people search with
   (installation, replacement, repair), one brand mention, and only claims
   the site can prove (own crew, HIC number, Google rating, free written
   estimate). Prices, timelines and warranty terms stay out of the snippet
   until the owner confirms them. A service missing here falls back to the
   generic pattern below. */
const SERVICE_META: Record<string, { title: string; description: string }> = {
  siding: {
    title: 'Vinyl Siding Installation in Central MA | Maia Construction',
    description: `Insulated and standard vinyl siding over drainable housewrap, with flashing and trim, installed by our own crew. MA HIC #${HIC_NUMBER}. Free written estimate.`,
  },
  'fiber-cement-siding': {
    title: 'James Hardie Fiber Cement Siding in MA | Maia Construction',
    description: `Fiber cement lap, panel and shingle siding installed to James Hardie's written spec so the warranty holds. Licensed MA HIC #${HIC_NUMBER}. Free estimate.`,
  },
  'cedar-shingle-siding': {
    title: 'Cedar Shingle Siding Installers in MA | Maia Construction',
    description: `Natural and pre-finished cedar shingles, coursed and nailed by hand by our own crew. Licensed MA HIC #${HIC_NUMBER}. Free on-site written estimate.`,
  },
  'clapboard-siding': {
    title: 'Clapboard Siding in Massachusetts | Maia Construction',
    description: `Wood, fiber cement or vinyl clapboard with the period trim kept intact on older New England homes. Licensed MA HIC #${HIC_NUMBER}. Free on-site estimate.`,
  },
  'siding-replacement': {
    title: 'Whole-House Siding Replacement in MA | Maia Construction',
    description: `Tear-off to the sheathing, repairs and new siding in the material you choose, by our own crew. MA HIC #${HIC_NUMBER}. ${AVERAGE_RATING} on Google (${GOOGLE_REVIEW_COUNT}). Free written estimate.`,
  },
  'siding-repair': {
    title: 'Siding Repair in Central Massachusetts | Maia Construction',
    description: `Storm damage, cracked panels, rot and leaks repaired and matched to your wall by our own crew. Licensed MA HIC #${HIC_NUMBER}. Free written estimate.`,
  },
  'exterior-trim': {
    title: 'Exterior Trim, Soffit & Fascia Repair MA | Maia Construction',
    description: `PVC and wood trim, soffit, fascia and corner boards built to shed water, installed by our own crew. Licensed MA HIC #${HIC_NUMBER}. Free on-site estimate.`,
  },
  windows: {
    title: 'Window Replacement in Central MA | Maia Construction',
    description: `Insert and full-frame replacement windows, each opening measured and flashed by our own crew. Licensed MA HIC #${HIC_NUMBER}. Free written estimate.`,
  },
  doors: {
    title: 'Entry & Patio Door Installation in MA | Maia Construction',
    description: `Entry, patio and storm doors set in a square, flashed opening by our own crew. Licensed MA HIC #${HIC_NUMBER}. Free written estimate.`,
  },
};

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { service: serviceSlug } = await params;
  const service = getServiceBySlug(serviceSlug);
  if (!service) return {};

  const custom = SERVICE_META[service.slug];
  const title = custom ? custom.title : `${service.name} in Massachusetts | Maia Construction`;
  const description = custom
    ? custom.description
    : `${service.shortDescription} Licensed HIC #${HIC_NUMBER}, ${TOWN_COUNT} towns from our Charlton shop. Free estimate: ${PHONE}.`;
  const url = `${SITE_URL}/services/${service.slug}/`;

  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, url, type: 'website', images: [{ url: absoluteUrl(service.image) }] },
    alternates: { canonical: url },
  };
}

/* Questions that are true of every service, answered once. */
const COMMON_FAQS = [
  {
    question: 'Do you use subcontractors?',
    answer: 'The installation is done by our own crew. We tell you in writing if any specialist trade is involved on your job.',
  },
  {
    question: 'Do you pull the permits?',
    answer: `Yes. We file with your building department and schedule the inspections. We are licensed under Massachusetts HIC #${HIC_NUMBER}.`,
  },
  {
    question: 'What happens if you find rot once the old material is off?',
    answer: 'You see it before we cover it. Repairs are charged at the rate agreed in the written quote, so nothing is renegotiated mid-job.',
  },
];

export default async function ServicePage({ params }: ServicePageProps) {
  const { service: serviceSlug } = await params;
  const service = getServiceBySlug(serviceSlug);
  if (!service) notFound();

  const faqs = [...service.faq.map((f) => ({ question: f.q, answer: f.a })), ...COMMON_FAQS];
  const pageUrl = `${SITE_URL}/services/${service.slug}/`;
  const relatedPosts = postsForService(service.slug);
  const guide = hubGuideFor(service.slug);

  // Every town, grouped by county, so all 109 city pages for this service
  // are one click from the service hub.
  const byCounty = cities.reduce<Record<string, typeof cities>>((acc, c) => {
    (acc[c.county] ||= []).push(c);
    return acc;
  }, {});
  const counties = Object.keys(byCounty).sort((a, b) => byCounty[b].length - byCounty[a].length);

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${pageUrl}#service`,
    name: service.name,
    description: service.shortDescription,
    url: pageUrl,
    serviceType: service.name,
    image: absoluteUrl(service.image),
    provider: orgRef,
    areaServed: counties.map((county) => ({ '@type': 'AdministrativeArea', name: `${county} County, Massachusetts` })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE_URL}/services/` },
      { '@type': 'ListItem', position: 3, name: service.name, item: pageUrl },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })),
  };

  return (
    <>
      <JsonLd data={serviceSchema} />
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />

      <HeroWithForm
        badge={`HIC #${HIC_NUMBER} · ${AVERAGE_RATING} from ${GOOGLE_REVIEW_COUNT} Google reviews`}
        title={
          <>
            <span className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 bg-clip-text text-transparent">{service.name}</span>{' '}
            in Massachusetts
          </>
        }
        subtitle={`${service.shortDescription} Our own crew, from Charlton to ${TOWN_COUNT} towns.`}
        backgroundImage={heroPhotoFor(`service/${service.slug}`)}
      />

      <div className="bg-slate-50 border-b border-slate-200">
        <div className="container mx-auto px-4">
          <Breadcrumbs items={[{ label: 'Services', href: '/services/' }, { label: service.name }]} />
        </div>
      </div>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 mb-6">About our {service.shortName}</h2>
            <div className="space-y-5 text-lg text-gray-700 leading-relaxed">
              {service.fullDescription.split('\n\n').map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>

            {/* Text written for this service only (src/data/service-hub/<slug>.json). */}
            {guide?.sections.map((sec) => (
              <div key={sec.heading}>
                <h3 className="text-2xl font-bold text-slate-900 mt-12 mb-4">{sec.heading}</h3>
                <div className="space-y-5 text-lg text-gray-700 leading-relaxed">
                  {sec.paragraphs.map((p) => (
                    <p key={p.slice(0, 32)}>{p}</p>
                  ))}
                </div>
              </div>
            ))}
            {guide?.sources && (
              <footer>
                <p className="mt-6 text-xs text-gray-500">Sources: {guide.sources}</p>
              </footer>
            )}

            <h3 className="text-2xl font-bold text-slate-900 mt-12 mb-4">What is included</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {service.features.map((feature) => (
                <div key={feature} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <svg className="w-5 h-5 text-amber-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-800">{feature}</span>
                </div>
              ))}
            </div>

            <h3 className="text-2xl font-bold text-slate-900 mt-12 mb-4">Why homeowners choose it</h3>
            <ul className="grid md:grid-cols-2 gap-2 text-gray-700">
              {service.benefits.map((b) => (
                <li key={b} className="flex gap-2"><span className="text-amber-500" aria-hidden="true">✓</span>{b}</li>
              ))}
            </ul>

            <h3 className="text-2xl font-bold text-slate-900 mt-12 mb-4">How the job runs</h3>
            <ol className="space-y-4">
              {service.steps.map((step, i) => (
                <li key={step.name} className="flex gap-4">
                  <span className="w-8 h-8 rounded-full bg-amber-400 text-slate-900 font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                  <div>
                    <p className="font-bold text-slate-900">{step.name}</p>
                    <p className="text-gray-600">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="grid md:grid-cols-3 gap-4 mt-10">
              {[
                ['Typical cost', service.costRange],
                ['Timeline', service.timeline],
                ['Warranty', service.warranty],
              ].map(([label, value]) => (
                <div key={label} className="bg-amber-50 p-5 rounded-2xl border border-amber-200">
                  <p className="text-sm text-amber-800 font-semibold mb-1">{label}</p>
                  <p className="font-bold text-slate-900">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Photos, town list, reviews, other services and the CTA are the same on
          every service page, so they sit outside the page's own text (aside/nav). */}
      <aside aria-label="Before and after photos">
        <footer>
          <BeforeAfter title={`Before and after`} subtitle="Real jobs, photographed on site. Drag to compare." />
        </footer>
      </aside>

      {/* ── Every town for this service ── */}
      <nav aria-label={`${service.name} by town`} className="py-16 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">{service.name} by town</h2>
            <p className="text-gray-700 mb-10 max-w-3xl">
              Each town has its own page: how far it is from the shop, what its winter does to a wall, and our finished jobs nearest to it.
            </p>
            <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
              {counties.map((county) => (
                <div key={county}>
                  <h3 className="font-bold text-slate-900 mb-3">{county} County</h3>
                  <ul className="space-y-1.5">
                    {byCounty[county]
                      .slice()
                      .sort((a, b) => a.name.localeCompare(b.name))
                      .map((c) => (
                        <li key={c.slug}>
                          <Link href={`/services/${service.slug}/${c.slug}`} className="text-gray-700 hover:text-amber-700 hover:underline">
                            {c.name}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <aside aria-label="Google reviews">
        <footer>
          <RealReviews seed={`service-${service.slug}`} />
        </footer>
      </aside>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 mb-8">{service.name} questions</h2>
            <div className="space-y-3">
              {service.faq.map((faq) => (
                <details key={faq.q} className="bg-slate-50 rounded-xl border border-slate-200">
                  <summary className="px-6 py-4 cursor-pointer font-bold text-slate-900">{faq.q}</summary>
                  <p className="px-6 pb-5 text-gray-700 leading-relaxed">{faq.a}</p>
                </details>
              ))}
              {/* Same three answers on every service page: the section footer. */}
              <footer className="space-y-3">
                {COMMON_FAQS.map((faq) => (
                  <details key={faq.question} className="bg-slate-50 rounded-xl border border-slate-200">
                    <summary className="px-6 py-4 cursor-pointer font-bold text-slate-900">{faq.question}</summary>
                    <p className="px-6 pb-5 text-gray-700 leading-relaxed">{faq.answer}</p>
                  </details>
                ))}
              </footer>
            </div>
          </div>
        </div>
      </section>

      {relatedPosts.length > 0 && (
        <nav aria-label="Related guides" className="py-16 bg-slate-50">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">Related guides</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {relatedPosts.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}/`}
                    className="block h-full rounded-xl border border-slate-200 bg-white p-5 hover:border-amber-400 transition-colors"
                  >
                    <span className="font-semibold text-slate-900">{post.title}</span>
                    <span className="mt-1 block text-sm text-gray-600">{post.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}

      <nav aria-label="Our other services">
        <ServicesSection title="Our other services" subtitle="Everything on the outside of the house, from the siding to the trim." exclude={service.slug} />
      </nav>

      <aside aria-label="Free estimate">
        <footer>
          <CTASection title={`Free ${service.name.toLowerCase()} estimate`} subtitle={`We come to you anywhere in our ${TOWN_COUNT} towns. Call ${PHONE} or request a free written estimate.`} />
        </footer>
      </aside>
    </>
  );
}
