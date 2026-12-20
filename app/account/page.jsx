import Link from 'next/link';
import { requireUser } from '../../lib/auth';
import { db } from '../../lib/db';
import { role } from '../../lib/rules.mjs';
import SignOut from './sign-out';
export const dynamic = 'force-dynamic';

const summary = { pending:'Your shop is waiting for verification. You cannot publish or sell yet.',
  approved:'Your shop is approved. You can publish products and manage orders.',
  rejected:'Your application was not approved.',
  suspended:'Your shop is suspended and cannot sell.' };

export default async function Account() {
  const user = await requireUser();
  const [shop] = await db()`SELECT shop_name, status, reason FROM shop_applications WHERE applicant_id = ${user.id}`;
  const access = role(user, shop, process.env.ADMIN_EMAIL);
  return <section className="panel"><p className="eyebrow">YOUR ACCOUNT</p><h1>Hello, {user.name || 'there'}</h1>
    <p>Signed in as <strong>{user.email}</strong></p>
    {!user.emailVerified && <p className="notice">Verify your email to apply to sell. <Link href="/sign-in">Open email verification</Link></p>}
    {access === 'admin' ? <Link className="button" href="/admin">Open admin review queue</Link> :
      shop ? <article className="status-card"><p className="eyebrow">SHOP APPLICATION</p><h2>{shop.shop_name}</h2><span className={'badge '+shop.status}>{shop.status}</span>
        <p>{summary[shop.status]}</p>
        {shop.reason && ['rejected','suspended'].includes(shop.status) && <p>Review note: {shop.reason}</p>}
      </article> : <><p>You have a customer account.</p>{user.emailVerified && <Link className="button" href="/shop/apply">Apply to sell</Link>}</>}
    <div className="actions">
      <Link href="/orders">My orders</Link>
      {shop?.status==='approved'&&<Link href="/shop/products">Manage products</Link>}
      {['approved','suspended'].includes(shop?.status)&&<Link href="/shop/orders">Seller orders</Link>}
    </div><div className="switches"><SignOut /></div>
  </section>;
}
