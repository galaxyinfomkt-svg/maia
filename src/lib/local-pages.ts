/* ═══════════════════════════════════════════════════════════════════════
   AUTHORED SERVICE × CITY PAGES

   Each page that has been written by hand lives as one JSON file in
   src/data/local/<service>/<city>.json and is compiled into
   local-pages.generated.ts by scripts/gera_local.py, which refuses to write
   unless the fact lock (scripts/trava.py) and the similarity gate
   (scripts/semelhanca.py) both pass.

   A service × city URL with no entry here keeps the previous layout, so the
   site can move over in batches.
   ═══════════════════════════════════════════════════════════════════════ */

import { LOCAL_PAGES } from './local-pages.generated';

export interface LocalPage {
  /** Meta description, at most 155 characters. */
  meta: string;
  /** Two or three sentences that answer the search on their own. */
  answer: string;
  /** What this town's houses do to this kind of job. */
  housesHeading: string;
  houses: string[];
  /** Material or product choice for this town. */
  materialHeading: string;
  material: string[];
  /** Permit office and the local rules that apply. */
  permitHeading: string;
  permit: string;
  /** One of our photographed jobs, by id in projects.ts. Null when none fits. */
  nearby: { heading: string; projectId: string; text: string } | null;
  faqs: { q: string; a: string }[];
  /** Where the numbers on the page come from. */
  sources: string;
}

export function getLocalPage(serviceSlug: string, citySlug: string): LocalPage | null {
  return LOCAL_PAGES[`${serviceSlug}/${citySlug}`] ?? null;
}

export function hasLocalPage(serviceSlug: string, citySlug: string): boolean {
  return `${serviceSlug}/${citySlug}` in LOCAL_PAGES;
}

/** Services that already have an authored page for a town. */
export function authoredServicesFor(citySlug: string): string[] {
  return Object.keys(LOCAL_PAGES)
    .filter((k) => k.endsWith(`/${citySlug}`))
    .map((k) => k.split('/')[0]);
}
