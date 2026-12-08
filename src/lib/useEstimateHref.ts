'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/** Where a "Free Estimate" button goes when the page has no form of its own. */
export const ESTIMATE_FALLBACK_HREF = '/contact/#estimate';

/**
 * "#estimate" when the current page carries the estimate form (the element
 * with id="estimate"), otherwise the form on /contact/. Checked in the DOM on
 * every navigation, so there is no list of routes to keep in step.
 */
export function useEstimateHref(): string {
  const pathname = usePathname();
  const [href, setHref] = useState(ESTIMATE_FALLBACK_HREF);

  useEffect(() => {
    setHref(document.getElementById('estimate') ? '#estimate' : ESTIMATE_FALLBACK_HREF);
  }, [pathname]);

  return href;
}
