import type { MetadataRoute } from 'next';
import { getPublicSiteUrl } from '@/shared/api/catalog.server';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getPublicSiteUrl();
  const isProduction = process.env.CONTEXT
    ? process.env.CONTEXT === 'production'
    : process.env.NODE_ENV === 'production';

  if (!isProduction) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }

  return {
    rules: { userAgent: '*', allow: '/' },
    ...(siteUrl ? { sitemap: new URL('/sitemap.xml', siteUrl).toString() } : {}),
  };
}
