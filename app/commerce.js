'use server';
import { redirect } from 'next/navigation';
import { db } from '../lib/db';
import { requireUser } from '../lib/auth';
import { safeImage } from '../lib/images';
import { delivery, field, orderChange, returnOpen, toPaise, validId } from '../lib/commerce-rules.mjs';

const withError = (path, error) => redirect(path+'?error='+encodeURIComponent(error));

export async function saveProduct(form) {
  const user = await requireUser();
  if (!user.emailVerified) redirect('/account');
  const id=field(form,'id'), name=field(form,'name'), description=field(form,'description'), stock=field(form,'stock'), expectedStock=field(form,'expectedStock');
  const price=toPaise(field(form,'price')), active=form.get('active')==='yes';
  if ((id && !validId(id)) || name.length<2 || name.length>120 || description.length>1200 || price===null || !/^\d{1,5}$/.test(stock)) {
    withError('/shop/products','Check the product name, price and stock.');
  }
  let photo;
  try { photo=await safeImage(form.get('photo')); } catch(e) { withError('/shop/products',e.message); }
  const ok=await db().begin(async sql=>{
    const [shop]=await sql`SELECT id FROM shop_applications WHERE applicant_id=${user.id} AND status='approved' FOR SHARE`;
    if (!shop) return false;
    if (id) {
      const [p]=await sql`UPDATE products SET name=${name},description=${description},price_paise=${price},
          stock=${Number(stock)},photo=COALESCE(${photo},photo),active=${active} WHERE id=${id} AND shop_id=${shop.id} AND stock=${Number(expectedStock)} RETURNING id`;
      return Boolean(p);
    }
    await sql`INSERT INTO products (shop_id,name,description,price_paise,stock,photo,active)
      VALUES (${shop.id},${name},${description},${price},${Number(stock)},${photo},${active})`;
    return true;
  });
  if (!ok) withError('/account','The product or its stock changed. Reopen the product and try again.');
  redirect('/shop/products');
}

export async function addToCart(form) {
  const user=await requireUser(), id=field(form,'id');
  if (!user.emailVerified || !validId(id)) redirect('/products');
  const error=await db().begin(async sql=>{
    const [product]=await sql`SELECT p.shop_id,p.stock,s.applicant_id FROM products p JOIN shop_applications s ON s.id=p.shop_id
      WHERE p.id=${id} AND p.active AND s.status='approved'`;
    if (!product || product.stock<1) return 'This product is no longer available.';
    if (product.applicant_id===user.id) return 'You cannot buy products from your own shop.';
    await sql`INSERT INTO carts (customer_id,shop_id) VALUES (${user.id},${product.shop_id})
      ON CONFLICT (customer_id) WHERE NOT checked_out DO NOTHING`;
    const [cart]=await sql`SELECT id,shop_id FROM carts WHERE customer_id=${user.id} AND NOT checked_out FOR UPDATE`;
    if (!cart) return 'Your cart changed; please try again.';
    if (cart.shop_id!==product.shop_id) return 'Your cart already contains products from another shop. Clear that cart before adding this product.';
    const [{ count }]=await sql`SELECT count(*)::integer AS count FROM cart_items WHERE cart_id=${cart.id}`;
    const [existing]=await sql`SELECT quantity FROM cart_items WHERE cart_id=${cart.id} AND product_id=${id}`;
    if (!existing && count>=20) return 'Your cart can contain up to 20 different products.';
    const next=(existing?.quantity??0)+1;
    if (next>Math.min(product.stock,50)) return 'There is not enough stock for another one.';
    await sql`INSERT INTO cart_items VALUES (${cart.id},${id},${next})
      ON CONFLICT (cart_id,product_id) DO UPDATE SET quantity=excluded.quantity`;
    return null;
  });
  if (error) withError('/cart',error);
  redirect('/cart');
}

export async function removeFromCart(form) {
  const user=await requireUser(), id=field(form,'id');
  await db().begin(async sql=>{
    const [cart]=await sql`SELECT id FROM carts WHERE customer_id=${user.id} AND NOT checked_out FOR UPDATE`;
    if (!cart) return;
    if (validId(id)) await sql`DELETE FROM cart_items WHERE cart_id=${cart.id} AND product_id=${id}`;
    else if (id==='all') await sql`DELETE FROM cart_items WHERE cart_id=${cart.id}`;
    const [left]=await sql`SELECT 1 FROM cart_items WHERE cart_id=${cart.id} LIMIT 1`;
    if (!left) await sql`DELETE FROM carts WHERE id=${cart.id}`;
  });
  redirect('/cart');
}

export async function placeOrder(form) {
  const user=await requireUser(), id=field(form,'cart'), pin=field(form,'pin');
  const recipient=field(form,'recipient'), address=field(form,'address'), phone=field(form,'phone').replace(/[() -]/g,'');
  if (!user.emailVerified || !validId(id) || field(form,'payment')!=='cod') redirect('/cart');
  const fee=delivery(pin);
  if (fee===null) withError('/cart','Cash on delivery is not available for this PIN code.');
  if (recipient.length<2 || recipient.length>100 || address.length<8 || address.length>500 || !/^\+?[0-9]{10,15}$/.test(phone)) {
    withError('/cart','Check the delivery name, address and phone.');
  }
  const result=await db().begin(async sql=>{
    const [cart]=await sql`SELECT id,shop_id,checked_out FROM carts WHERE id=${id} AND customer_id=${user.id} FOR UPDATE`;
    if (!cart) return {error:'Cart not found.'};
    if (cart.checked_out) {
      const [existing]=await sql`SELECT id FROM orders WHERE cart_id=${cart.id}`;
      return {id:existing?.id};
    }
    const [shop]=await sql`SELECT id FROM shop_applications WHERE id=${cart.shop_id} AND status='approved' AND applicant_id<>${user.id} FOR SHARE`;
    if (!shop) return {error:'This shop is not taking orders.'};
    const lines=await sql`SELECT p.id,p.name,p.price_paise,p.stock,p.active,p.shop_id,c.quantity
      FROM cart_items c JOIN products p ON p.id=c.product_id WHERE c.cart_id=${id} ORDER BY p.id FOR UPDATE OF p`;
    if (!lines.length || lines.some(p=>!p.active||p.stock<p.quantity||p.shop_id!==shop.id)) return {error:'A product is no longer available in that quantity.'};
    const total=lines.reduce((sum,p)=>sum+p.price_paise*p.quantity,0);
    if (total>10000000) return {error:'The maximum order subtotal is ₹1,00,000.'};
    const expected=field(form,'subtotal');
    if (!/^\d{1,9}$/.test(expected) || Number(expected)!==total) return {error:'Prices changed. Review the new cart total before ordering.'};
    const [order]=await sql`INSERT INTO orders (cart_id,customer_id,shop_id,recipient,ship_address,ship_phone,ship_pin,subtotal_paise,shipping_paise)
      VALUES (${cart.id},${user.id},${shop.id},${recipient},${address},${phone},${pin},${total},${fee}) RETURNING id`;
    for (const p of lines) {
      await sql`UPDATE products SET stock=stock-${p.quantity} WHERE id=${p.id}`;
      await sql`INSERT INTO order_items VALUES (${order.id},${p.id},${p.name},${p.price_paise},${p.quantity})`;
    }
    await sql`UPDATE carts SET checked_out=true WHERE id=${cart.id}`;
    await sql`INSERT INTO order_events (order_id,actor_id,event) VALUES (${order.id},${user.id},'placed')`;
    return {id:order.id};
  });
  if (!result.id) withError('/cart',result.error??'Could not place the order.');
  redirect('/orders/'+result.id);
}

export async function updateOrder(form) {
  const user=await requireUser(), id=field(form,'id'), action=field(form,'action');
  if (!validId(id)) redirect('/orders');
  const note=field(form,'note').slice(0,500), tracking=field(form,'tracking').slice(0,150);
  const error=await db().begin(async sql=>{
    const [o]=await sql`SELECT o.*,s.applicant_id AS seller_id FROM orders o JOIN shop_applications s ON s.id=o.shop_id
      WHERE o.id=${id} AND (o.customer_id=${user.id} OR s.applicant_id=${user.id}) FOR UPDATE OF o`;
    if (!o) return 'Order not found.';
    const actor=o.customer_id===user.id?'customer':'seller';
    const change=orderChange(o.status,o.payment_state,action,actor,returnOpen(o.delivered_at,process.env.RETURN_WINDOW_DAYS));
    if (!change) return 'This order cannot be changed that way.';
    if (action==='deliver' && form.get('cash_collected')!=='yes') return 'Confirm that COD was collected first.';
    if (action==='record_refund' && !note) return 'Record a refund reference after sending the refund.';
    if (action==='request_return' && !note) return 'Enter the return reason.';
    await sql`UPDATE orders SET status=${change.status},payment_state=${change.payment},
      tracking=CASE WHEN ${action}='ship' THEN ${tracking||null} ELSE tracking END,
      delivered_at=CASE WHEN ${action}='deliver' THEN now() ELSE delivered_at END,
      paid_at=CASE WHEN ${action}='deliver' THEN now() ELSE paid_at END,
      paid_recorded_by=CASE WHEN ${action}='deliver' THEN ${user.id} ELSE paid_recorded_by END WHERE id=${id}`;
    if (action==='cancel') {
      const lines=await sql`SELECT product_id,quantity FROM order_items WHERE order_id=${id} ORDER BY product_id`;
      for (const p of lines) await sql`UPDATE products SET stock=stock+${p.quantity} WHERE id=${p.product_id}`;
    }
    await sql`INSERT INTO order_events (order_id,actor_id,event,note) VALUES (${id},${user.id},${action},${note||null})`;
    return null;
  });
  if (error) withError('/orders/'+id,error);
  redirect('/orders/'+id);
}
