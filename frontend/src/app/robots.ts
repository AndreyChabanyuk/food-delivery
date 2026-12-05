import type { MetadataRoute } from 'next';
import { getPublicSiteUrl } from '@/shared/api/catalog.server';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getPublicSiteUrl();
  const isProduction = process.env.VERCEL_ENV
    ? process.env.VERCEL_ENV === 'production'
    : process.env.NODE_ENV === 'production';

  if (!isProduction) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }

  return {
    rules: { userAgent: '*', allow: '/' },
    ...(siteUrl ? { sitemap: new URL('/sitemap.xml', siteUrl).toString() } : {}),
  };
}
