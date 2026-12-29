// The design preview is closed to crawlers. The product site allows them and names its sitemap here.
export const GET = () => new Response('User-agent: *\nDisallow: /\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
