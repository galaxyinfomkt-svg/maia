import fs from 'fs';
import path from 'path';
import { BlogPostMeta } from '@/types';

const BLOG_DIR = path.join(process.cwd(), 'src/content/blog');

// Static blog posts data (since MDX dynamic imports can be complex)
export const blogPosts: BlogPostMeta[] = [
  {
    slug: 'choosing-right-siding-massachusetts',
    title: 'Best Siding for New England Homes: Vinyl, Hardie or Cedar?',
    description: 'How vinyl, fiber cement and cedar hold up to New England freeze-thaw, wind and salt, with upkeep and trade-offs, from a licensed MA siding crew.',
    date: '2026-01-10',
    author: 'Maia Construction',
    image: '/images/before-after/exterior-before-worcester-ma.webp',
    tags: ['Siding', 'Home Improvement', 'Massachusetts'],
  },
  {
    slug: 'energy-efficient-windows-guide',
    title: 'Energy-Efficient Windows: Complete Homeowner Guide 2026',
    description: 'Learn how energy-efficient windows can reduce your heating bills by up to 30%. Covers U-factor, SHGC ratings, and best brands.',
    date: '2026-01-08',
    updated: '2026-12-08',
    author: 'Maia Construction',
    image: '/images/windows/window-installation-massachusetts-1.webp',
    tags: ['Windows', 'Energy Efficiency', 'Home Improvement'],
  },
  {
    slug: 'front-door-curb-appeal',
    title: 'Transform Your Home\'s Curb Appeal with the Right Front Door',
    description: 'Your front door makes the first impression. Discover how to choose a door that enhances your home\'s style and security.',
    date: '2026-01-05',
    author: 'Maia Construction',
    image: '/images/doors/door-installation-massachusetts-1.webp',
    tags: ['Doors', 'Curb Appeal', 'Home Value'],
  },
  {
    slug: 'hiring-general-contractor-massachusetts',
    title: '10 Questions to Ask Before Hiring a General Contractor',
    description: 'Protect your investment by asking the right questions. Learn what to look for in a licensed Massachusetts contractor.',
    date: '2026-01-15',
    author: 'Maia Construction',
    image: '/images/general-contractor/home-renovation-massachusetts-2.webp',
    tags: ['General Contractor', 'Home Improvement', 'Tips'],
  },
  {
    slug: 'winter-home-preparation-guide',
    title: 'Preparing Your Massachusetts Home for Winter: A Complete Checklist',
    description: 'Get your home ready for harsh New England winters. From insulation to weatherstripping, protect your home from the cold.',
    date: '2026-01-18',
    author: 'Maia Construction',
    image: '/images/general-contractor/home-renovation-massachusetts-3.webp',
    tags: ['Home Maintenance', 'Winter', 'Massachusetts'],
  },
  {
    slug: 'home-renovation-roi',
    title: 'Home Renovations with the Best Return on Investment in 2026',
    description: 'Discover which home improvements offer the highest ROI. From siding replacement to window upgrades, make smart investments.',
    date: '2026-01-20',
    author: 'Maia Construction',
    image: '/images/general-contractor/home-renovation-massachusetts-4.webp',
    tags: ['Home Value', 'ROI', 'Home Improvement'],
  },
  {
    slug: 'vinyl-vs-fiber-cement-siding',
    title: 'Vinyl vs. Fiber Cement Siding for Massachusetts Homes',
    description: 'Compare vinyl and fiber cement siding for a Massachusetts home: lifespan, upkeep, fire resistance, looks and resale, from a licensed siding crew.',
    date: '2026-01-22',
    author: 'Maia Construction',
    image: '/images/before-after/exterior-after-worcester-ma.webp',
    tags: ['Siding', 'Home Improvement', 'Comparison'],
  },
  {
    slug: 'signs-need-new-windows',
    title: '7 Signs It\'s Time to Replace Your Windows',
    description: 'Don\'t ignore these warning signs. Learn when window replacement becomes necessary and how to spot the red flags.',
    date: '2026-01-25',
    author: 'Maia Construction',
    image: '/images/windows/window-installation-massachusetts-2.webp',
    tags: ['Windows', 'Home Maintenance', 'Tips'],
  },
  {
    slug: 'exterior-renovation-timeline',
    title: 'What to Expect: Timeline for Your Exterior Renovation Project',
    description: 'Planning an exterior renovation? Understand the typical timeline for siding, windows, and door installation projects.',
    date: '2026-01-28',
    author: 'Maia Construction',
    image: '/images/before-after/exterior-before-worcester-ma.webp',
    tags: ['Home Improvement', 'Planning', 'General Contractor'],
  },
  {
    slug: 'mass-save-rebates-windows-doors',
    title: 'Mass Save Window Rebates: Who Qualifies and How to Apply',
    description: 'What Mass Save does and does not cover for windows and doors in 2026, the federal tax credit that ended in 2025, and the steps to apply.',
    date: '2026-02-01',
    updated: '2026-12-08',
    author: 'Maia Construction',
    image: '/images/windows/window-installation-massachusetts-3.webp',
    tags: ['Windows', 'Doors', 'Massachusetts', 'Energy Efficiency'],
  },
  {
    slug: 'best-siding-colors-new-england-homes',
    title: 'Best Siding Colors for New England Colonial & Cape Cod Homes',
    description: 'Choose the perfect siding color for your Massachusetts home. Color trends, timeless options, and tips for boosting curb appeal.',
    date: '2026-02-05',
    author: 'Maia Construction',
    image: '/images/before-after/exterior-before-worcester-ma.webp',
    tags: ['Siding', 'Curb Appeal', 'Home Value'],
  },
  {
    slug: 'storm-doors-vs-screen-doors',
    title: 'Storm Doors vs. Screen Doors: Which Does Your Home Need?',
    description: 'Compare storm doors and screen doors for Massachusetts homes. Benefits, costs, and which option provides better protection and value.',
    date: '2026-02-08',
    author: 'Maia Construction',
    image: '/images/doors/door-installation-massachusetts-2.webp',
    tags: ['Doors', 'Home Improvement', 'Comparison'],
  },
  {
    slug: 'siding-contractors-boston-metro',
    title: 'Finding the Best Siding Contractors in Boston Metro Area',
    description: 'Tips for choosing a reliable siding contractor in Boston, Cambridge, Brookline, and surrounding areas. What to look for and red flags to avoid.',
    date: '2026-02-10',
    author: 'Maia Construction',
    image: '/images/before-after/exterior-before-worcester-ma.webp',
    tags: ['Siding', 'Boston', 'Massachusetts', 'Tips'],
  },
  {
    slug: 'window-replacement-cost-massachusetts',
    title: 'Window Replacement Cost in Massachusetts (2026 Prices)',
    description: 'What MA homeowners pay per window installed, what moves the price, and how to read a quote. From a licensed Massachusetts installer.',
    date: '2026-02-15',
    updated: '2026-12-08',
    author: 'Maia Construction',
    image: '/images/windows/window-installation-massachusetts-4.webp',
    tags: ['Windows', 'Cost Guide', 'Massachusetts'],
  },
  {
    slug: 'james-hardie-siding-installation',
    title: 'James Hardie Siding Cost in Massachusetts: Is It Worth It?',
    description: 'What drives the cost of James Hardie fiber cement siding in Massachusetts, how long it lasts, its fire rating, install rules and when it pays off.',
    date: '2026-02-20',
    author: 'Maia Construction',
    image: '/images/before-after/exterior-after-worcester-ma.webp',
    tags: ['Siding', 'James Hardie', 'Home Value'],
  },
  {
    slug: 'patio-door-options-guide',
    title: 'Sliding vs French vs Bi-Fold: Choosing the Right Patio Door',
    description: 'Compare patio door styles for your Massachusetts home. Pros, cons, and costs of sliding, French, and bi-fold doors for New England weather.',
    date: '2026-03-01',
    author: 'Maia Construction',
    image: '/images/doors/door-installation-massachusetts-3.webp',
    tags: ['Doors', 'Patio Doors', 'Comparison'],
  },
  {
    slug: 'home-exterior-maintenance-checklist',
    title: 'Annual Home Exterior Maintenance Checklist for Massachusetts',
    description: 'Keep your siding, windows, and doors in top condition with this seasonal maintenance guide. Prevent costly repairs with regular inspections.',
    date: '2026-03-10',
    author: 'Maia Construction',
    image: '/images/general-contractor/home-renovation-massachusetts-1.webp',
    tags: ['Home Maintenance', 'Tips', 'Massachusetts'],
  },
];

export function getAllPosts(): BlogPostMeta[] {
  return blogPosts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function getPostBySlug(slug: string): BlogPostMeta | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function getRecentPosts(limit = 3): BlogPostMeta[] {
  return getAllPosts().slice(0, limit);
}

export function getPostsByTag(tag: string): BlogPostMeta[] {
  return blogPosts.filter((post) =>
    post.tags.map((t) => t.toLowerCase()).includes(tag.toLowerCase())
  );
}

export function getAllTags(): string[] {
  const tags = new Set<string>();
  blogPosts.forEach((post) => {
    post.tags.forEach((tag) => tags.add(tag));
  });
  return Array.from(tags);
}
