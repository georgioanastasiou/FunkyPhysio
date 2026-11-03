import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // /studio is the Sanity admin UI — nothing there is content for search.
      disallow: ['/private/', '/studio'],
    },
    sitemap: 'https://www.funkyphysio.com/sitemap.xml',
  }
}
