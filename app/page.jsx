import Link from 'next/link';
import { db } from '../lib/db';
import ProductGrid from './product-grid';
export const dynamic = 'force-dynamic';

export default async function Home() {
  const products=await db()`SELECT p.id,p.name,p.price_paise,p.photo IS NOT NULL AS has_photo,p.stock,s.shop_name
    FROM products p JOIN shop_applications s ON s.id=p.shop_id
    WHERE p.active AND s.status='approved' AND p.stock>0 ORDER BY p.id DESC LIMIT 8`;
  return <>
    <section className="store-intro" aria-labelledby="store-title">
      <div><p className="eyebrow">E-COM MARKETPLACE</p><h1 id="store-title">Shop from local sellers</h1>
        <p>Browse verified shops and pay cash on delivery where available.</p>
        <Link className="button" href="/products">Browse products</Link>
      </div>
      <ul className="store-notes"><li><strong>Verified sellers</strong><span>Shops are reviewed before listing</span></li>
        <li><strong>Cash on delivery</strong><span>Check your PIN code before ordering</span></li></ul>
    </section>
    <section className="store-section" aria-labelledby="latest-title">
      <div className="section-heading"><h2 id="latest-title">New listings</h2><Link href="/products">View all products</Link></div>
      {products.length?<ProductGrid products={products}/>:<div className="empty-state"><h3>No listings yet</h3>
        <p>Products will appear here as verified shops start listing them.</p><Link href="/shop/apply">Apply to sell on E-COM</Link></div>}
    </section>
  </>;
}
