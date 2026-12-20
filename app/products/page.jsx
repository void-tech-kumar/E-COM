import Link from 'next/link';
import { db } from '../../lib/db';
import { money } from '../../lib/commerce-rules.mjs';
export const dynamic='force-dynamic';
export default async function Products({ searchParams }) {
  const params=await searchParams;
  const query=typeof params.q==='string'?params.q.trim().slice(0,100):'';
  const page=typeof params.page==='string'&&/^[1-9][0-9]{0,3}$/.test(params.page)?Number(params.page):1;
  const rows=await db()`SELECT p.id,p.name,p.price_paise,p.photo IS NOT NULL AS has_photo,p.stock,s.shop_name
    FROM products p JOIN shop_applications s ON s.id=p.shop_id
    WHERE p.active AND s.status='approved' AND (${query}='' OR strpos(lower(p.name || ' ' || s.shop_name),lower(${query}))>0)
    ORDER BY p.id DESC LIMIT 25 OFFSET ${(page-1)*24}`;
  return <section><p className="eyebrow">THE MARKETPLACE</p><h1>Shop local</h1>
    <form className="actions" action="/products"><label>Search <input name="q" defaultValue={query} maxLength={100}/></label><button>Search</button></form>
    {!rows.length&&<p>No products found.</p>}
    <div className="tiles">{rows.slice(0,24).map(p=><article key={p.id}>
      {p.has_photo&&<img className="product-photo" src={'/api/products/'+p.id+'/image'} alt="" loading="lazy"/>}
      <p className="eyebrow">{p.shop_name}</p><h2><Link href={'/products/'+p.id}>{p.name}</Link></h2>
      <p>{money(p.price_paise)}{p.stock===0?' · Out of stock':''}</p>
    </article>)}</div>
    <nav className="actions" aria-label="Catalog pages">
      {page>1&&<Link href={'/products?q='+encodeURIComponent(query)+'&page='+(page-1)}>Previous</Link>}
      {rows.length>24&&<Link href={'/products?q='+encodeURIComponent(query)+'&page='+(page+1)}>Next</Link>}
    </nav>
  </section>;
}
