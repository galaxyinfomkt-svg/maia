/* Text written for each service hub (/services/<slug>/) only.
   One JSON per service in src/data/service-hub/; a service without a file
   shows just its services.ts description. */
import siding from '@/data/service-hub/siding.json';
import fiberCement from '@/data/service-hub/fiber-cement-siding.json';
import cedar from '@/data/service-hub/cedar-shingle-siding.json';
import clapboard from '@/data/service-hub/clapboard-siding.json';
import replacement from '@/data/service-hub/siding-replacement.json';
import repair from '@/data/service-hub/siding-repair.json';
import trim from '@/data/service-hub/exterior-trim.json';
import windows from '@/data/service-hub/windows.json';
import doors from '@/data/service-hub/doors.json';

export interface HubGuide {
  service: string;
  sections: { heading: string; paragraphs: string[] }[];
  sources?: string;
}

const GUIDES: Record<string, HubGuide> = {
  siding,
  'fiber-cement-siding': fiberCement,
  'cedar-shingle-siding': cedar,
  'clapboard-siding': clapboard,
  'siding-replacement': replacement,
  'siding-repair': repair,
  'exterior-trim': trim,
  windows,
  doors,
};

export function hubGuideFor(slug: string): HubGuide | undefined {
  const g = GUIDES[slug];
  return g && g.sections && g.sections.length ? g : undefined;
}
