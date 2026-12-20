import { db } from '../../../../../lib/db';
import { validId } from '../../../../../lib/commerce-rules.mjs';
export const dynamic='force-dynamic';
export async function GET(_request,{params}) {
  const {id}=await params;
  if (!validId(id)) return new Response(null,{status:404});
  const [p]=await db()`SELECT p.photo FROM products p JOIN shop_applications s ON s.id=p.shop_id
      WHERE p.id=${id} AND p.active AND s.status='approved'`;
  if (!p?.photo) return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
  return new Response(new Uint8Array(p.photo),{headers:{'Content-Type':'image/jpeg','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
