import { getAuth } from '../../../../lib/auth';
export const dynamic = 'force-dynamic';

async function proxy(method, request, context) {
  const upstream = await getAuth().handler()[method](request, context);
  const headers = new Headers(upstream.headers);
  headers.set('Cache-Control', 'private, no-store');
  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers });
}
export function GET(request, context) { return proxy('GET', request, context); }
export function POST(request, context) { return proxy('POST', request, context); }
