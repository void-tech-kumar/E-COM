import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireUser } from '../../../lib/auth';
import { db } from '../../../lib/db';
import { money,validId } from '../../../lib/commerce-rules.mjs';
import { saveProduct } from '../../commerce';
export const dynamic='force-dynamic';
export default async function SellerProducts({searchParams}) {
  const user=await requireUser();
  const [shop]=await db()`SELECT id,shop_name FROM shop_applications WHERE applicant_id=${user.id} AND status='approved'`;
  if (!shop) redirect('/account');
  const params=await searchParams;
  const [editing]=validId(params.edit??'')?await db()`SELECT id,name,description,price_paise,stock,active FROM products WHERE id=${params.edit} AND shop_id=${shop.id}`:[];
  const rows=await db()`SELECT id,name,stock,price_paise,active FROM products WHERE shop_id=${shop.id} ORDER BY id DESC LIMIT 100`;
  return <section className="panel"><p className="eyebrow">{shop.shop_name} · SELLER</p><h1>Manage products</h1>
    <Link href="/shop/orders">Seller orders</Link>
    {typeof params.error==='string'&&<p className="notice" role="alert">{params.error.slice(0,180)}</p>}
    <h2>{editing?'Edit product':'Add a product'}</h2>
    <form className="form" action={saveProduct} key={editing?.id??'new'}>
      {editing&&<><input type="hidden" name="id" value={editing.id}/><input type="hidden" name="expectedStock" value={editing.stock}/></>}
      <label>Product name<input name="name" required minLength={2} maxLength={120} defaultValue={editing?.name}/></label>
      <label>Description<textarea name="description" maxLength={1200} defaultValue={editing?.description}/></label>
      <label>Price in rupees<input name="price" type="number" min="1" max="100000" step=".01" required defaultValue={editing?editing.price_paise/100:''}/></label>
      <label>Stock<input name="stock" type="number" min="0" max="99999" required defaultValue={editing?.stock}/></label>
      <label>Product photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label>
      <label className="checkbox"><input type="checkbox" name="active" value="yes" defaultChecked={editing?.active??true}/> Publish to the public catalog</label>
      <div className="actions"><button>Save product</button>{editing&&<Link href="/shop/products">Cancel edit</Link>}</div>
    </form>
    {rows.map(p=><article className="status-card" key={p.id}><h2>{p.name}</h2>
      <p>{money(p.price_paise)} · {p.stock} in stock · {p.active?'Published':'Hidden'}</p>
      <Link href={'/shop/products?edit='+p.id}>Edit product</Link>
    </article>)}
  </section>;
}
