import { notFound } from 'next/navigation';
import Link from 'next/link';
import { admin, requireUser } from '../../lib/auth';
import { db } from '../../lib/db';
import { reviewShop } from '../actions';
export const dynamic = 'force-dynamic';

const filters = { pending:'Pending', approved:'Approved', rejected:'Rejected', suspended:'Suspended' };
export default async function Admin({ searchParams }) {
  if (!admin(await requireUser())) notFound();
  const params = await searchParams;
  const status = typeof params.status === 'string' && Object.hasOwn(filters,params.status) ? params.status : 'pending';
  const page = typeof params.page === 'string' && /^[1-9][0-9]{0,3}$/.test(params.page) ? Number(params.page) : 1;
  const rows = await db()`SELECT a.id, a.shop_name, a.shop_location, a.contact_phone, a.contact_email, a.status, a.reason,
    EXISTS(SELECT 1 FROM verification_documents d WHERE d.application_id=a.id AND d.kind='gst') AS has_gst
    FROM shop_applications a WHERE a.status=${status} ORDER BY a.submitted_at DESC, a.id DESC LIMIT 21 OFFSET ${(page-1)*20}`;
  return <section className="panel"><p className="eyebrow">ADMIN / SHOP VERIFICATION</p><h1>Review applications</h1>
    {params.error === 'reason' && <p className="notice" role="alert">Enter a reason when rejecting or suspending a shop.</p>}
    <nav className="tabs" aria-label="Application status">{Object.entries(filters).map(([key,label])=><Link key={key} href={'/admin?status='+key} aria-current={key===status?'page':undefined}>{label}</Link>)}</nav>
    {!rows.length && <p>No {status} applications on this page.</p>}
    {rows.slice(0,20).map(row => <article className="status-card" key={row.id}>
      <h2>{row.shop_name}</h2><span className={'badge '+row.status}>{row.status}</span>
      <p>{row.shop_location}</p><p>{row.contact_phone} · {row.contact_email}</p>
      {row.reason && <p>Review note: {row.reason}</p>}
      <div className="actions">
        <a href={'/api/documents/'+row.id+'/owner'} target="_blank" rel="noopener noreferrer">Owner photo</a>
        {row.has_gst ? <a href={'/api/documents/'+row.id+'/gst'} target="_blank" rel="noopener noreferrer">GST certificate</a> : <span>GST certificate not submitted</span>}
      </div>
      {row.status !== 'rejected' && <form className="form" action={reviewShop}>
        <input type="hidden" name="id" value={row.id} />
        {row.status !== 'suspended' && <label>Review note<input name="reason" maxLength={500} placeholder="Required for rejection or suspension" /></label>}
        <div className="actions">
          {row.status === 'pending' && <><button name="action" value="approve">Approve</button><button className="secondary" name="action" value="reject">Reject</button></>}
          {row.status === 'approved' && <button className="secondary" name="action" value="suspend">Suspend shop</button>}
          {row.status === 'suspended' && <button name="action" value="restore">Restore approval</button>}
        </div>
      </form>}
    </article>)}
    <nav className="actions" aria-label="Application pages">
      {page > 1 && <Link href={'/admin?status='+status+'&page='+(page-1)}>Previous</Link>}
      {rows.length > 20 && <Link href={'/admin?status='+status+'&page='+(page+1)}>Next</Link>}
    </nav>
  </section>;
}
