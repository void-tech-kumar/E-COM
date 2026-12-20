import Link from 'next/link';
import './style.css';

export const metadata = { title: 'E-COM', description: 'Shop products from verified local sellers.' };

function Icon({ name }) {
  const paths = { search:'m20 20-4.4-4.4M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z', cart:'M3 4h2l2 11h12l2-8H6m3 13h.01M18 20h.01', account:'M20 20v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z' };
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}

export default function RootLayout({ children }) {
  return <html lang="en"><body>
    <a className="skip-link" href="#content">Skip to content</a>
    <header className="site-header"><div className="site-shell masthead">
      <Link className="brand" href="/" aria-label="E-COM home"><span className="brand-mark" aria-hidden="true">e</span><span>E-COM</span></Link>
      <form className="site-search" method="get" action="/products" role="search">
        <label className="sr-only" htmlFor="site-search">Search products or shops</label>
        <input id="site-search" name="q" type="search" required maxLength={100} placeholder="Search products or shops"/>
        <button aria-label="Search" type="submit"><Icon name="search"/></button>
      </form>
      <nav aria-label="Main" className="header-links">
        <Link href="/account"><Icon name="account"/> <span>Account</span></Link>
        <Link href="/cart"><Icon name="cart"/> <span>Cart</span></Link>
      </nav>
    </div><div className="navigation"><nav className="site-shell" aria-label="Marketplace">
      <Link href="/products">All products</Link><Link href="/orders">My orders</Link><Link href="/shop/apply">Sell on E-COM</Link>
    </nav></div></header>
    <main id="content" className="site-shell">{children}</main>
    <footer><div className="site-shell footer"><span>E-COM Marketplace</span><nav aria-label="Footer"><Link href="/products">Shop</Link><Link href="/shop/apply">Sell on E-COM</Link></nav></div></footer></body></html>;
}
