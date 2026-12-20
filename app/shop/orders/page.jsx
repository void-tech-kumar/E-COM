import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireUser } from '../../../lib/auth';
import { db } from '../../../lib/db';
import { money } from '../../../lib/commerce-rules.mjs';
export const dynamic='force-dynamic';
export default async function SellerOrders() {
  const user=await requireUser();
  const [shop]=await db()`SELECT id,shop_name,status FROM shop_applications WHERE applicant_id=${user.id} AND status IN ('approved','suspended')`;
  if (!shop) redirect('/account');
  const orders=await db()`SELECT id,status,payment_state,subtotal_paise,shipping_paise FROM orders WHERE shop_id=${shop.id} ORDER BY id DESC LIMIT 100`;
  const [summary]=await db()`SELECT count(*) FILTER (WHERE status IN ('placed','confirmed','shipped'))::integer AS open_orders,
    coalesce(sum(subtotal_paise+shipping_paise) FILTER (WHERE payment_state='collected'),0)::bigint AS collected
    FROM orders WHERE shop_id=${shop.id}`;
  const stock=await db()`SELECT id,name,stock FROM products WHERE shop_id=${shop.id} AND active AND stock<=5 ORDER BY stock,id LIMIT 10`;
  return <section className="panel"><p className="eyebrow">{shop.shop_name} · SELLER</p><h1>Seller orders</h1>
    {shop.status==='approved'&&<Link href="/shop/products">Manage products</Link>}
    <p>{summary.open_orders} open orders · {money(summary.collected)} recorded as collected</p>
    <h2>Low stock</h2>{stock.length?<ul>{stock.map(p=><li key={p.id}>{p.name}: {p.stock}</li>)}</ul>:<p>No low-stock products.</p>}
    <h2>Recent orders</h2>{orders.map(o=><article className="status-card" key={o.id}><Link href={'/orders/'+o.id}>Order #{o.id}</Link>
      <p>{o.status.replaceAll('_',' ')} · {money(o.subtotal_paise+o.shipping_paise)} · COD {o.payment_state.replaceAll('_',' ')}</p></article>)}
  </section>;
}
