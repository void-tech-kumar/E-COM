import Link from 'next/link';
import { requireUser } from '../../lib/auth';
import { db } from '../../lib/db';
import { money } from '../../lib/commerce-rules.mjs';
import { removeFromCart,placeOrder } from '../commerce';
export const dynamic='force-dynamic';
export default async function Cart({searchParams}) {
  const user=await requireUser();
  const {error}=await searchParams;
  const [cart]=await db()`SELECT c.id,s.shop_name FROM carts c JOIN shop_applications s ON s.id=c.shop_id
    WHERE c.customer_id=${user.id} AND NOT c.checked_out`;
  const lines=cart?await db()`SELECT i.quantity,p.id,p.name,p.price_paise FROM cart_items i JOIN products p ON p.id=i.product_id
    WHERE i.cart_id=${cart.id} ORDER BY p.id`:[];
  const total=lines.reduce((sum,p)=>sum+p.quantity*p.price_paise,0);
  const fee=process.env.DELIVERY_FEE_PAISE;
  const deliveryReady=Boolean(process.env.DELIVERY_PINS && /^\d{1,7}$/.test(fee??''));
  return <section className="panel"><p className="eyebrow">CASH ON DELIVERY</p><h1>Your cart</h1>
    {typeof error==='string'&&<p className="notice" role="alert">{error.slice(0,200)}</p>}
    {!lines.length?<p>Your cart is empty. <Link href="/products">Browse products</Link></p>:<>
      <h2>{cart.shop_name}</h2>
      {lines.map(p=><article className="status-card" key={p.id}><h3>{p.name}</h3><p>{p.quantity} × {money(p.price_paise)}</p>
        <form action={removeFromCart}><button className="text-button" name="id" value={p.id}>Remove</button></form></article>)}
      <form action={removeFromCart}><button className="text-button" name="id" value="all">Clear cart</button></form>
      <p>Subtotal: <strong>{money(total)}</strong></p>
      {deliveryReady&&<p>Delivery: {money(Number(fee))} · Total due on delivery: <strong>{money(total+Number(fee))}</strong></p>}
      <h2>Checkout</h2>
      <p>Cash on delivery only. Online payment is currently unavailable.</p>
      {!deliveryReady?<p className="notice">Checkout is not yet open for this marketplace.</p>:
      <form action={placeOrder} className="form">
        <input type="hidden" name="cart" value={cart.id}/><input type="hidden" name="subtotal" value={total}/>
        <label>Name<input name="recipient" autoComplete="name" minLength={2} maxLength={100} required/></label>
        <label>Delivery address<textarea name="address" autoComplete="street-address" minLength={8} maxLength={500} required/></label>
        <label>Phone<input name="phone" autoComplete="tel" type="tel" required maxLength={25}/></label>
        <label>PIN code<input name="pin" autoComplete="postal-code" inputMode="numeric" pattern="[1-9][0-9]{5}" required/></label>
        <fieldset><legend>Payment method</legend>
          <label className="checkbox"><input type="radio" name="payment" value="cod" defaultChecked/> Cash on delivery</label>
          <label className="checkbox"><input type="radio" disabled/> UPI (unavailable)</label>
          <label className="checkbox"><input type="radio" disabled/> Card (unavailable)</label>
          <label className="checkbox"><input type="radio" disabled/> Other online payment (unavailable)</label>
        </fieldset>
        <button>Place COD order</button>
      </form>}
    </>}
  </section>;
}
