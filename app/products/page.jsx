import Link from 'next/link';
import { db } from '../../lib/db';
import ProductGrid from '../product-grid';
export const dynamic='force-dynamic';
const sorts = { newest:'Newest', price_low:'Price: low to high', price_high:'Price: high to low' };

export default async function Products({ searchParams }) {
  const params=await searchParams;
  const query=typeof params.q==='string'?params.q.trim().slice(0,100):'';
  const page=typeof params.page==='string'&&/^[1-9][0-9]{0,3}$/.test(params.page)?Number(params.page):1;
  const sort=typeof params.sort==='string'&&Object.hasOwn(sorts,params.sort)?params.sort:'newest';
  const inStock=params.in_stock==='1';
  const sql=db();
  const order=sort==='price_low'?sql`p.price_paise ASC, p.id DESC`:sort==='price_high'?sql`p.price_paise DESC, p.id DESC`:sql`p.id DESC`;
  const rows=await sql`SELECT p.id,p.name,p.price_paise,p.photo IS NOT NULL AS has_photo,p.stock,s.shop_name
    FROM products p JOIN shop_applications s ON s.id=p.shop_id
    WHERE p.active AND s.status='approved' AND (${query}='' OR strpos(lower(p.name || ' ' || s.shop_name),lower(${query}))>0)
      AND (NOT ${inStock} OR p.stock > 0)
    ORDER BY ${order} LIMIT 25 OFFSET ${(page-1)*24}`;
  function linkTo(nextPage) {
    const packed=new URLSearchParams({q:query,sort,page:String(nextPage)});
    if(inStock)packed.set('in_stock','1');
    return '/products?'+packed.toString();
  }
  return <section aria-labelledby="catalog-title">
    <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span>Products</span></nav>
    <div className="catalog-heading"><h1 id="catalog-title">{query?'Results for “'+query+'”':'All products'}</h1>
      <p>Browse products from verified shops.</p></div>
    <form className="catalog-controls" action="/products" method="get">
      {query&&<input type="hidden" name="q" value={query}/>}
      <label className="catalog-stock"><input type="checkbox" name="in_stock" value="1" defaultChecked={inStock}/> In stock only</label>
      <label className="catalog-sort">Sort by <select name="sort" defaultValue={sort}>{Object.entries(sorts).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      <button type="submit" className="secondary">Apply</button>
      {(query||inStock||sort!=='newest')&&<Link href="/products" className="clear-filter">Clear filters</Link>}
    </form>
    {rows.length?<ProductGrid products={rows.slice(0,24)}/>:<div className="empty-state"><h2>No products found</h2>
      <p>{query||inStock?'Try another search or clear your filters.':'New products will appear after verified shops list them.'}</p></div>}
    <nav className="actions pagination" aria-label="Catalog pages">
      {page>1&&<Link href={linkTo(page-1)}>Previous page</Link>}
      {rows.length>24&&<Link href={linkTo(page+1)}>Next page</Link>}
    </nav>
  </section>;
}
