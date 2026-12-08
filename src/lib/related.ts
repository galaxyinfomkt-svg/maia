// One place that pairs each blog article with the service page it supports.
// The article links to its service and the service page lists its articles.
import { services, getServiceBySlug } from './services';
import { getAllPosts } from './blog';

const ARTICLE_SERVICE: Record<string, string> = {
  'choosing-right-siding-massachusetts': 'siding',
  'siding-contractors-boston-metro': 'siding',
  'vinyl-vs-fiber-cement-siding': 'fiber-cement-siding',
  'james-hardie-siding-installation': 'fiber-cement-siding',
  'best-siding-colors-new-england-homes': 'clapboard-siding',
  'hiring-general-contractor-massachusetts': 'siding-replacement',
  'home-renovation-roi': 'siding-replacement',
  'exterior-renovation-timeline': 'siding-replacement',
  'winter-home-preparation-guide': 'siding-repair',
  'home-exterior-maintenance-checklist': 'exterior-trim',
  'energy-efficient-windows-guide': 'windows',
  'signs-need-new-windows': 'windows',
  'mass-save-rebates-windows-doors': 'windows',
  'window-replacement-cost-massachusetts': 'windows',
  'front-door-curb-appeal': 'doors',
  'storm-doors-vs-screen-doors': 'doors',
  'patio-door-options-guide': 'doors',
};

export function serviceForPost(postSlug: string) {
  return getServiceBySlug(ARTICLE_SERVICE[postSlug] ?? '') ?? services[0];
}

export function postsForService(serviceSlug: string) {
  return getAllPosts().filter((post) => ARTICLE_SERVICE[post.slug] === serviceSlug);
}
