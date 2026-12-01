import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const baseUrl = (site ? site.toString() : 'https://blog.a502.cam').replace(/\/$/, '');

  const pageModules = import.meta.glob('./**/*.{astro,md,mdx}', { eager: true });

  const routes = Object.keys(pageModules)
    .filter((filePath) => !filePath.includes('sitemap.xml'))
    .map((filePath) => {
      let route = filePath
        .replace(/^\.\//, '')
        .replace(/\.(astro|md|mdx)$/, '')
        .replace(/\/index$/, '')
        .replace(/^index$/, '');

      return route ? `${baseUrl}/${route}` : `${baseUrl}/`;
    });

  const uniqueRoutes = Array.from(new Set(routes));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueRoutes
  .map(
    (loc) => `  <url>
    <loc>${loc}</loc>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
