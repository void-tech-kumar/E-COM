import { admin, signedInUser } from '../../../../../lib/auth';
import { db } from '../../../../../lib/db';
export const dynamic = 'force-dynamic';
const privateHeaders = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };

export async function GET(_request, { params }) {
  if (!admin(await signedInUser())) return new Response(null, { status: 404, headers: privateHeaders });
  const { id, kind } = await params;
  if (!/^[1-9][0-9]{0,14}$/.test(id) || !['owner','gst'].includes(kind)) {
    return new Response(null, { status: 404, headers: privateHeaders });
  }
  const [doc] = await db()`SELECT content FROM verification_documents WHERE application_id = ${id} AND kind = ${kind}`;
  return new Response(doc ? new Uint8Array(doc.content) : null, {
    status: doc ? 200 : 404, headers: { ...privateHeaders, 'Content-Type': 'image/jpeg', 'Content-Security-Policy': "default-src 'none'; sandbox" },
  });
}
