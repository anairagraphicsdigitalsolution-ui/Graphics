import type { MetadataRoute } from 'next';

const siteUrl = 'https://graphics.anairapos.in';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    '',
    '/creative',
    '/printing-signage',
    '/social-media',
    '/websites',
    '/software',
    '/digital-growth',
    '/about',
    '/contact',
    '/vyapar',
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : 0.7,
  }));
}
