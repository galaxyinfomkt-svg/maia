'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { PHONE, PHONE_LINK } from '@/lib/constants';
import { useEstimateHref } from '@/lib/useEstimateHref';

/**
 * Phone-only bar fixed to the bottom of the screen: Call + Free Estimate.
 *
 * It replaces the round call button, which was the only shortcut on a phone
 * and had no label. The bar hides while the estimate form is on screen, so it
 * can never sit on top of the form's own submit button. On desktop nothing
 * floats: the header is already sticky and carries both actions.
 */
export default function StickyBar() {
  const pathname = usePathname();
  const estimateHref = useEstimateHref();
  const [formOnScreen, setFormOnScreen] = useState(false);

  useEffect(() => {
    setFormOnScreen(false);
    if (typeof IntersectionObserver === 'undefined') return;

    const targets = Array.from(document.querySelectorAll('[data-estimate-form]'));
    if (targets.length === 0) return;

    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        setFormOnScreen(visible.size > 0);
      },
      { threshold: 0.05 }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <div
      aria-hidden={formOnScreen}
      className={`fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 bg-white/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgba(0,0,0,0.12)] transition-transform duration-200 lg:hidden ${
        formOnScreen ? 'pointer-events-none translate-y-full' : 'translate-y-0'
      }`}
    >
      <a
        href={PHONE_LINK}
        data-cta="sticky_call"
        tabIndex={formOnScreen ? -1 : undefined}
        aria-label={`Call ${PHONE}`}
        className="flex h-14 items-center justify-center gap-2 rounded-full border-2 border-slate-900 bg-white text-sm font-bold text-slate-900"
      >
        <svg className="h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
        </svg>
        <span className="whitespace-nowrap">Call {PHONE}</span>
      </a>
      <a
        href={estimateHref}
        data-cta="sticky_estimate"
        tabIndex={formOnScreen ? -1 : undefined}
        className="flex h-14 items-center justify-center rounded-full bg-amber-400 text-base font-bold text-slate-900"
      >
        Free Estimate
      </a>
    </div>
  );
}
