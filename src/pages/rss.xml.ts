import type { APIRoute } from 'astro';

interface PostModule {
  url?: string;
  frontmatter?: {
    title?: string;
    description?: string;
    date?: string | Date;
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = ({ site }) => {
  const baseUrl = (site ? site.toString() : 'https://blog.a502.cam').replace(/\/$/, '');

  const postModules = import.meta.glob<PostModule>('./posts/*.{md,mdx}', { eager: true });

  const posts = Object.entries(postModules)
    .map(([filePath, mod]) => {
      const slug = filePath
        .replace(/^\.\/posts\//, '')
        .replace(/\.(md|mdx)$/, '');
      const link = mod.url ? new URL(mod.url, `${baseUrl}/`).toString() : `${baseUrl}/posts/${slug}`;
      const title = mod.frontmatter?.title || slug;
      const description = mod.frontmatter?.description || '';
      const rawDate = mod.frontmatter?.date ? new Date(mod.frontmatter.date) : null;
      const validDate = rawDate && !Number.isNaN(rawDate.getTime()) ? rawDate : null;

      return {
        title,
        description,
        link,
        pubDate: validDate,
      };
    })
    .sort((a, b) => (b.pubDate?.getTime() || 0) - (a.pubDate?.getTime() || 0));

  const itemsXml = posts
    .map((post) => {
      const pubDateTag = post.pubDate
        ? `\n      <pubDate>${escapeXml(post.pubDate.toUTCString())}</pubDate>`
        : '';

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(post.link)}</link>
      <guid isPermaLink="true">${escapeXml(post.link)}</guid>
      <description>${escapeXml(post.description)}</description>${pubDateTag}
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>مدونتي</title>
    <link>${escapeXml(baseUrl)}/</link>
    <description>مدونة شخصية وتقنية باللغة العربية على blog.a502.cam.</description>
    <language>ar</language>
    <atom:link href="${escapeXml(baseUrl)}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
