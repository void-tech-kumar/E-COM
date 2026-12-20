import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '../../../lib/db';
import { money,validId,pinPattern,delivery } from '../../../lib/commerce-rules.mjs';
import { addToCart } from '../../commerce';
import { ProductImage } from '../../product-grid';
export const dynamic='force-dynamic';

export default async function Product({ params,searchParams }) {
  const {id}=await params;
  if (!validId(id)) notFound();
  const [p]=await db()`SELECT p.id,p.name,p.description,p.price_paise,p.photo IS NOT NULL AS has_photo,p.stock,s.shop_name
    FROM products p JOIN shop_applications s ON s.id=p.shop_id WHERE p.id=${id} AND p.active AND s.status='approved'`;
  if (!p) notFound();
  const {pin:rawPin}=await searchParams;
  const pin=typeof rawPin==='string'&&pinPattern.test(rawPin)?rawPin:'';
  const fee=pin?delivery(pin):null;
  const open=Boolean(process.env.DELIVERY_PINS && /^\d{1,7}$/.test(process.env.DELIVERY_FEE_PAISE??''));
  return <section aria-labelledby="product-title">
    <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/products">Products</Link></nav>
    <div className="product-detail"><div className="detail-media"><ProductImage id={id} name={p.name} hasPhoto={p.has_photo} detail/></div>
      <div className="detail-info"><p className="product-seller">Sold by {p.shop_name}</p><h1 id="product-title">{p.name}</h1>
        <span className="verified-label">Verified seller</span>
        <p className="detail-price">{money(p.price_paise)}</p>
        <p className={p.stock>0?'in-stock':'out-stock'}>{p.stock>0?'In stock':'Out of stock'}</p>
        <div className="delivery-box"><h2>Delivery</h2>
          {open?<form method="get" action={'/products/'+id} className="pin-form">
              <label htmlFor="pin">Delivery PIN code</label><div><input id="pin" name="pin" inputMode="numeric" autoComplete="postal-code" pattern="[1-9][0-9]{5}" maxLength={6} defaultValue={pin} placeholder="6-digit PIN code" required/><button className="secondary">Check</button></div>
            </form>:<p>Delivery orders aren’t open yet.</p>}
          {open&&typeof rawPin==='string'&&<p role="status">{!pin?'Enter a valid six-digit PIN code.':fee===null?'Cash on delivery is not available at this PIN code.':fee===0?'Cash on delivery is available. Free delivery.':'Cash on delivery is available. Delivery fee: '+money(fee)+'.'}</p>}
        </div>
        {p.stock>0&&<form action={addToCart} className="purchase-form"><input type="hidden" name="id" value={id}/><button>Add to cart</button></form>}
        <p className="hint">Cash on delivery only. Online payment is currently unavailable.</p>
      </div>
    </div>
    {p.description&&<div className="product-description"><h2>Product details</h2><p>{p.description}</p></div>}
  </section>;
}
