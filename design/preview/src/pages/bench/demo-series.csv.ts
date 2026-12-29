import { csv } from '../../site/bench';

export const GET = () => new Response(csv(), { headers: { 'content-type': 'text/csv; charset=utf-8' } });
