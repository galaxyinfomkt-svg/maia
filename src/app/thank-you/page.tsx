import { Metadata } from 'next';
import Link from 'next/link';
import LeadEvent from './LeadEvent';
import { PHONE, PHONE_LINK, SITE_URL, BUSINESS_HOURS } from '@/lib/constants';

/**
 * Where the estimate form sends people after they submit it (the form's
 * "redirect" action in Bee Pro Hub). Kept out of the index and out of the
 * sitemap: it is a confirmation, not a landing page.
 */
export const metadata: Metadata = {
  title: 'Thank You: We Received Your Request',
  description: 'Your estimate request reached Maia Construction.',
  alternates: { canonical: `${SITE_URL}/thank-you/` },
  robots: {
    index: false,
    follow: true,
    googleBot: { index: false, follow: true },
  },
};

export default function ThankYouPage() {
  return (
    <>
      <LeadEvent />
      <section className="bg-slate-900 py-20 text-white">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Thank you. We received your request.</h1>
            <p className="text-lg text-white/90 mb-4">
              Your details reached our office in Charlton. We will contact you at the phone number or
              email you gave us to arrange a visit and a free written estimate.
            </p>
            <p className="text-white/80 mb-8">
              Need to talk now? Call us Monday to Saturday, {BUSINESS_HOURS.weekdays}.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href={PHONE_LINK}
                data-cta="thank_you"
                className="inline-flex min-h-11 items-center rounded-full bg-amber-400 px-8 py-4 text-lg font-bold text-slate-900"
              >
                Call {PHONE}
              </a>
              <Link
                href="/projects/"
                className="inline-flex min-h-11 items-center rounded-full border-2 border-white/60 px-8 py-4 text-lg font-bold text-white hover:bg-white/10"
              >
                See our finished jobs
              </Link>
            </div>
            <p className="mt-10 text-sm text-white/70">
              <Link href="/reviews/" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white">
                Read our Google reviews
              </Link>
              <span className="mx-2" aria-hidden="true">·</span>
              <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white">
                Back to the home page
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
