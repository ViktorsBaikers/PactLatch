import { json } from '../../site/bench';

export const GET = () => new Response(json(), { headers: { 'content-type': 'application/json' } });
