import Link from 'next/link';
import { HIC_NUMBER } from '@/lib/constants';
import { AVERAGE_RATING, GOOGLE_REVIEW_COUNT } from '@/lib/reviews';

interface ProofLineProps {
  /** 'dark' = light text for dark backgrounds. */
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * The one line of proof that sits next to every estimate form: the Google
 * rating with its review count (linked to /reviews/) and the state licence
 * number. Both numbers come from single constants.
 */
export default function ProofLine({ tone = 'dark', className = '' }: ProofLineProps) {
  const text = tone === 'dark' ? 'text-white' : 'text-slate-900';
  const link = tone === 'dark' ? 'hover:text-amber-300' : 'hover:text-amber-700';
  return (
    <p className={`text-sm font-semibold ${text} ${className}`}>
      <Link href="/reviews/" className={`inline-flex min-h-11 items-center underline underline-offset-4 ${link}`}>
        <span className="text-amber-400 mr-1" aria-hidden="true">★</span>
        {AVERAGE_RATING} from {GOOGLE_REVIEW_COUNT} Google reviews
      </Link>
      <span className="mx-2" aria-hidden="true">·</span>
      <span className="whitespace-nowrap">MA HIC #{HIC_NUMBER}</span>
    </p>
  );
}
