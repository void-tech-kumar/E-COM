import { getAuth } from '../../../../lib/auth';
export const dynamic = 'force-dynamic';
export function GET(request, context) { return getAuth().handler().GET(request, context); }
export function POST(request, context) { return getAuth().handler().POST(request, context); }
