import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireUser } from '../../../lib/auth';
import { db } from '../../../lib/db';
import { money,orderChange,returnOpen,validId } from '../../../lib/commerce-rules.mjs';
import { updateOrder } from '../../commerce';
export const dynamic='force-dynamic';
const verbs={confirm:'Confirm',ship:'Mark shipped',deliver:'Record delivery and COD',cancel:'Cancel order',request_return:'Request return',receive_return:'Record return received',record_refund:'Record refund sent'};
export default async function Order({params,searchParams}){
  const user=await requireUser();
  const {id}=await params, {error}=await searchParams;
  if (!validId(id)) notFound();
  const [o]=await db()`SELECT o.*,s.applicant_id AS seller_id,s.shop_name FROM orders o JOIN shop_applications s ON s.id=o.shop_id
    WHERE o.id=${id} AND (o.customer_id=${user.id} OR s.applicant_id=${user.id})`;
  if (!o) notFound();
  const role=o.customer_id===user.id?'customer':'seller';
  const lines=await db()`SELECT label,quantity,unit_price_paise FROM order_items WHERE order_id=${id} ORDER BY product_id`;
  const events=await db()`SELECT id,event,note,created_at FROM order_events WHERE order_id=${id} ORDER BY id`;
  return <section className="panel"><Link href={role==='customer'?'/orders':'/shop/orders'}>Back to orders</Link>
    <p className="eyebrow">{o.shop_name} · CASH ON DELIVERY</p><h1>Order #{id}</h1>
    {typeof error==='string'&&<p className="notice" role="alert">{error.slice(0,180)}</p>}
    <p>{o.status.replaceAll('_',' ')} · COD {o.payment_state.replaceAll('_',' ')}</p>
    {o.tracking&&<p>Tracking reference: {o.tracking}</p>}
    <h2>Delivery details</h2><p>{o.recipient}<br/>{o.ship_address}, {o.ship_pin}<br/>{o.ship_phone}</p>
    <h2>Items</h2><ul>{lines.map((p,i)=><li key={i}>{p.label} · {p.quantity} × {money(p.unit_price_paise)}</li>)}</ul>
    <p>Delivery: {money(o.shipping_paise)} · <strong>Total {money(o.subtotal_paise+o.shipping_paise)}</strong></p>
    <h2>Updates</h2><ol>{events.map(ev=><li key={ev.id}>{ev.event.replaceAll('_',' ')}{ev.note?' · '+ev.note:''}</li>)}</ol>
    {Object.entries(verbs).filter(([action])=>orderChange(o.status,o.payment_state,action,role,returnOpen(o.delivered_at,process.env.RETURN_WINDOW_DAYS))).map(([action,title])=>
      <form className="form" action={updateOrder} key={action}>
        <input type="hidden" name="id" value={id}/><input type="hidden" name="action" value={action}/>
        {action==='ship'&&<label>Tracking reference (optional)<input name="tracking" maxLength={150}/></label>}
        {action==='deliver'&&<label className="checkbox"><input name="cash_collected" type="checkbox" value="yes" required/> I confirm that the delivery was completed and cash was collected.</label>}
        {['request_return','record_refund','cancel'].includes(action)&&<label>{action==='record_refund'?'Refund reference':'Reason'}<input name="note" maxLength={500} required={action!=='cancel'}/></label>}
        <button>{title}</button>
      </form>)}
  </section>;
}
