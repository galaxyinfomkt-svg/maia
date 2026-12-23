import Link from 'next/link';
import ContactForm from '@/components/forms/ContactForm';
import ProofLine from '@/components/ProofLine';
import { PHONE, PHONE_LINK } from '@/lib/constants';

interface EstimateBlockProps {
  title?: string;
  subtitle?: string;
}

/**
 * Title + estimate form + proof line, for the end of pages that had no form
 * at all (articles, project pages, /reviews/). It carries id="estimate", the
 * target of every "Free Estimate" button, so use it once per page and never
 * on a page that already has HeroWithForm.
 */
export default function EstimateBlock({
  title = 'Get a free written estimate',
  subtitle = 'Tell us about your house. We visit, measure and send you a written price.',
}: EstimateBlockProps) {
  return (
    <aside id="estimate" aria-label="Free estimate request" className="scroll-mt-28 bg-slate-900 py-16">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-xl text-center">
          <header>
            <h2 className="text-3xl font-bold text-white mb-3">{title}</h2>
            <p className="text-white/80 mb-6">{subtitle}</p>
          </header>
          <ContactForm lazy />
          <footer>
          <ProofLine tone="dark" className="mt-3" />
          <p className="text-sm text-white/70">
            No obligation. Prefer to talk?{' '}
            <a href={PHONE_LINK} data-cta="estimate_block" className="inline-flex min-h-11 items-center font-semibold text-amber-400 underline underline-offset-4">
              Call {PHONE}
            </a>
            {' · '}
            <Link href="/privacy/" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white">
              Privacy
            </Link>
          </p>
          </footer>
        </div>
      </div>
    </aside>
  );
}
