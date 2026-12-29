// The release feed. No release is published, so the feed is valid and empty.
import { ORIGIN } from '../../site/routes';

export const GET = () =>
  new Response(`<?xml version="1.0" encoding="utf-8"?>\n<rss version="2.0"><channel><title>PactLatch releases</title><link>${ORIGIN}/releases</link><description>No release is published yet.</description></channel></rss>\n`, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
