/* ═══════════════════════════════════════════════════════════════════════
   AUTHORED CITY PAGES (/cities/<slug>)

   A town page written by hand lives as one JSON file in
   src/data/city/<slug>.json and is compiled into city-pages.generated.ts by
   scripts/gera_cidades.py. A town with no entry keeps the computed layout.
   ═══════════════════════════════════════════════════════════════════════ */

import { CITY_PAGES } from './city-pages.generated';

export interface CityPageText {
  /** Meta description, at most 155 characters. */
  meta: string;
  /** Two or three sentences that answer "siding contractor in <town>" on their own. */
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
  faqs: { q: string; a: string }[];
  /** Where the numbers on the page come from. */
  sources: string;
}

export function getCityPage(citySlug: string): CityPageText | null {
  return CITY_PAGES[citySlug] ?? null;
}
