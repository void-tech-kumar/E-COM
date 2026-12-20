import Link from 'next/link';
import { requireUser } from '../../lib/auth';
import { db } from '../../lib/db';
import { money } from '../../lib/commerce-rules.mjs';
export const dynamic='force-dynamic';
export default async function Orders(){
  const user=await requireUser();
  const rows=await db()`SELECT o.id,o.status,o.subtotal_paise,o.shipping_paise,s.shop_name FROM orders o
    JOIN shop_applications s ON s.id=o.shop_id WHERE o.customer_id=${user.id} ORDER BY o.id DESC LIMIT 100`;
  return <section className="panel"><p className="eyebrow">CUSTOMER ACCOUNT</p><h1>Your orders</h1>
    {!rows.length&&<p>No orders yet. <Link href="/products">Browse products</Link></p>}
    {rows.map(o=><article className="status-card" key={o.id}><h2><Link href={'/orders/'+o.id}>Order #{o.id}</Link></h2>
      <p>{o.shop_name} · {o.status.replaceAll('_',' ')} · {money(o.subtotal_paise+o.shipping_paise)}</p></article>)}
  </section>;
}
