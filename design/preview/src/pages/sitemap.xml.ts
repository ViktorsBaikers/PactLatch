// The sitemap of the product site: every route in every language, each naming its other languages.
import { LOCALES, PAGES, canonical } from '../site/routes';

const SCREENS = [...Object.values(PAGES).map((page) => page.pair.split('/')[0]), 'D03-INTEGRATION', 'D03-COMPATIBILITY'];
export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${SCREENS.flatMap((screen) =>
      LOCALES.map((locale) => `<url><loc>${canonical(screen, locale)}</loc>${LOCALES.map((each) => `<xhtml:link rel="alternate" hreflang="${each}" href="${canonical(screen, each)}"/>`).join('')}</url>`),
    ).join('\n')}\n</urlset>\n`,
    { headers: { 'content-type': 'application/xml; charset=utf-8' } },
  );
