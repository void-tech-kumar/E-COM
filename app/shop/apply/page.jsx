import Link from 'next/link';
import { redirect } from 'next/navigation';
import { admin, requireUser } from '../../../lib/auth';
import { db } from '../../../lib/db';
import { applyForShop } from '../../actions';
export const dynamic = 'force-dynamic';

export default async function Apply({ searchParams }) {
  const user = await requireUser();
  if (!user.emailVerified || admin(user)) redirect('/account');
  const [existing] = await db()`SELECT id FROM shop_applications WHERE applicant_id = ${user.id}`;
  if (existing) redirect('/account');
  const { error } = await searchParams;
  return <section className="panel"><p className="eyebrow">SELL ON E-COM</p><h1>Apply to open a shop</h1>
    <p>Enter your store details. You can sell only after an admin approves the application.</p>
    {typeof error === 'string' && <p className="notice" role="alert">{error.slice(0,180)}</p>}
    <form className="form" action={applyForShop}>
      <label>Shop name<input name="shop" required minLength={2} maxLength={120}/></label>
      <label>Shop address and location<textarea name="location" required minLength={8} maxLength={500} placeholder="Street, area, city, state and PIN code"/></label>
      <label>Contact phone<input name="phone" type="tel" autoComplete="tel" required maxLength={25} /></label>
      <label>Contact email<input name="email" type="email" autoComplete="email" defaultValue={user.email} required maxLength={254} /></label>
      <label>Owner photo<input name="owner" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
      <label>GST certificate photo (optional)<input name="gst" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      <p className="hint">JPEG, PNG or WebP. Up to 1.5 MB per file. Don’t upload an Aadhaar card.</p>
      <label className="checkbox"><input name="consent" type="checkbox" value="yes" required/> I agree to share these details and photos with E-COM’s admin for shop verification. These uploads won’t appear on my public storefront.</label>
      <div className="actions"><button>Submit application</button><Link href="/account">Back to account</Link></div>
    </form>
  </section>;
}
