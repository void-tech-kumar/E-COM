'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { safeImage } from '../lib/images';
import { admin, requireUser } from '../lib/auth';
import { db } from '../lib/db';
import { applicationFields, nextStatus } from '../lib/rules.mjs';

export async function applyForShop(form) {
  const user = await requireUser();
  if (!user.emailVerified || admin(user)) redirect('/account');
  let data, owner, gst;
  try {
    data = applicationFields(form);
    if (form.get('consent') !== 'yes') throw new Error('Confirm how we will use the documents.');
    owner = await safeImage(form.get('owner'), true);
    gst = await safeImage(form.get('gst'), false);
  } catch (err) {
    redirect('/shop/apply?error=' + encodeURIComponent(err.message));
  }
  await db().begin(async sql => {
    const [application] = await sql`
      INSERT INTO shop_applications (applicant_id, shop_name, shop_location, contact_phone, contact_email)
      VALUES (${user.id}, ${data.shop}, ${data.location}, ${data.phone}, ${data.email})
      ON CONFLICT (applicant_id) DO NOTHING RETURNING id
    `;
    if (!application) return;
    await sql`INSERT INTO verification_documents VALUES (${application.id}, 'owner', ${owner})`;
    if (gst) await sql`INSERT INTO verification_documents VALUES (${application.id}, 'gst', ${gst})`;
  });
  revalidatePath('/account');
  redirect('/account');
}

export async function reviewShop(form) {
  const user = await requireUser();
  if (!admin(user)) redirect('/account');
  const id = String(form.get('id') ?? '');
  const action = String(form.get('action') ?? '');
  const reason = String(form.get('reason') ?? '').trim().slice(0, 500);
  if (!/^[1-9][0-9]{0,14}$/.test(id)) redirect('/admin');
  if (['reject','suspend'].includes(action) && !reason) redirect('/admin?error=reason');
  await db().begin(async sql => {
    const [current] = await sql`SELECT status FROM shop_applications WHERE id = ${id} FOR UPDATE`;
    if (!current) return;
    const next = nextStatus(current.status, action);
    if (!next) return;
    await sql`UPDATE shop_applications
      SET status = ${next}, reason = ${reason || null}, reviewed_at = now(), reviewed_by = ${user.id}
      WHERE id = ${id}`;
    await sql`INSERT INTO shop_review_log (application_id, actor_id, old_status, new_status, reason)
      VALUES (${id}, ${user.id}, ${current.status}, ${next}, ${reason || null})`;
  });
  revalidatePath('/admin');
  redirect('/admin');
}
