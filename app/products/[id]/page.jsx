import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '../../../lib/db';
import { money,validId } from '../../../lib/commerce-rules.mjs';
import { addToCart } from '../../commerce';
export const dynamic='force-dynamic';
export default async function Product({ params }) {
  const {id}=await params;
  if (!validId(id)) notFound();
  const [p]=await db()`SELECT p.id,p.name,p.description,p.price_paise,p.photo IS NOT NULL AS has_photo,p.stock,s.shop_name
    FROM products p JOIN shop_applications s ON s.id=p.shop_id WHERE p.id=${id} AND p.active AND s.status='approved'`;
  if (!p) notFound();
  return <section className="panel"><Link href="/products">All products</Link>
    <p className="eyebrow">{p.shop_name} · VERIFIED SELLER</p><h1>{p.name}</h1>
    {p.has_photo&&<img className="product-photo" src={'/api/products/'+p.id+'/image'} alt={p.name}/>}
    <p>{p.description}</p><p><strong>{money(p.price_paise)}</strong></p>
    {p.stock>0?<form action={addToCart}><input type="hidden" name="id" value={id}/><button>Add to cart</button></form>:<p>Out of stock</p>}
  </section>;
}
