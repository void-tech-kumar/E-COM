import Link from 'next/link';
import { money } from '../lib/commerce-rules.mjs';

export function ProductImage({ id, name, hasPhoto, detail = false }) {
  return hasPhoto
    ? <img className="product-photo" src={'/api/products/'+id+'/image'} alt={detail ? name : ''} loading={detail ? 'eager' : 'lazy'}/>
    : <div className="photo-placeholder"><svg width="31" height="31" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7l8-4 8 4v10l-8 4-8-4V7Zm0 0 8 4m8-4-8 4m0 0v10M8 5l8 4"/></svg><span>No photo</span></div>;
}

export default function ProductGrid({ products }) {
  return <ul className="product-grid">
    {products.map(p=><li key={p.id}>
      <Link href={'/products/'+p.id} className="product-card">
        <div className="product-media"><ProductImage id={p.id} name={p.name} hasPhoto={p.has_photo}/></div>
        <div className="product-info"><p className="product-seller">{p.shop_name}</p><h3>{p.name}</h3>
          <div className="product-price"><strong>{money(p.price_paise)}</strong>{p.stock===0&&<span>Out of stock</span>}</div>
        </div>
      </Link>
    </li>)}
  </ul>;
}
