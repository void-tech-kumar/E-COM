import Link from 'next/link';
import { db } from '../lib/db';
import ProductGrid from './product-grid';
export const dynamic = 'force-dynamic';

export default async function Home() {
  const products=await db()`SELECT p.id,p.name,p.price_paise,p.photo IS NOT NULL AS has_photo,p.stock,s.shop_name
    FROM products p JOIN shop_applications s ON s.id=p.shop_id
    WHERE p.active AND s.status='approved' AND p.stock>0 ORDER BY p.id DESC LIMIT 8`;
  return <>
    <section className="market-hero" aria-labelledby="store-title">
      <div className="market-copy"><p className="market-kicker"><span aria-hidden="true"/> THE NEIGHBOURHOOD MARKET</p>
        <h1 id="store-title">The good stuff<br/>is <em>close by.</em></h1>
        <p>Shop from local sellers you can trust. Every shop is reviewed before it can sell.</p>
        <div className="market-actions"><Link className="button" href="/products">Explore the market <span aria-hidden="true">↗</span></Link></div>
      </div>
      <div className="market-art">
        <img src="/ecom-market.svg" width="590" height="350" alt="" fetchPriority="high"/>
        <span className="market-stamp" aria-hidden="true">LOCAL<br/>SHOPS</span>
      </div>
    </section>
    <section className="market-lanes" aria-label="Quick links">
      <Link href="/products"><span className="lane-index" aria-hidden="true">01</span><span><strong>Browse the market</strong><small>All products from verified shops</small></span><span className="lane-arrow" aria-hidden="true">↗</span></Link>
      <Link href="/products?in_stock=1"><span className="lane-index" aria-hidden="true">02</span><span><strong>Available now</strong><small>Show only items in stock</small></span><span className="lane-arrow" aria-hidden="true">↗</span></Link>
      <Link href="/shop/apply"><span className="lane-index" aria-hidden="true">03</span><span><strong>Open your shop</strong><small>Apply to sell on E-COM</small></span><span className="lane-arrow" aria-hidden="true">↗</span></Link>
    </section>
    <section className="store-section market-listings" aria-labelledby="latest-title">
      <div className="section-heading"><div><p className="market-kicker">ON THE SHELVES</p><h2 id="latest-title">New in the market</h2></div><Link href="/products">View all products</Link></div>
      {products.length?<ProductGrid products={products}/>:<div className="market-empty"><div className="empty-box-icon" aria-hidden="true">↳</div><div><h3>The first shelves are filling up</h3>
        <p>New listings will show here as verified shops add their products.</p></div><Link href="/shop/apply">Selling on E-COM</Link></div>}
    </section>
  </>;
}
