import { ReactNode } from 'react';

export interface BlogPostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  /** Date of the last real revision (YYYY-MM-DD). Feeds dateModified and the sitemap. */
  updated?: string;
  author: string;
  image?: string;
  tags: string[];
}

export interface BlogPost extends BlogPostMeta {
  content: ReactNode;
}
