import { cities } from '@/lib/cities';

/**
 * Facts the site repeats in many places, each defined once.
 *
 * The number of towns is counted from the data, never typed: when a town is
 * added to or removed from cities.ts, every "N towns" on the site follows.
 */
export const TOWN_COUNT = cities.length;

/** The registered name of the business (Massachusetts state record). */
export const LEGAL_NAME = 'Maia Construction Inc';

/** One label for every estimate button on the site. */
export const ESTIMATE_CTA = 'Get a Free Estimate';
