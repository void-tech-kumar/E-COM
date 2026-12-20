import Link from 'next/link';
import './style.css';

export const metadata = { title: 'E-COM Marketplace', description: 'A marketplace for verified local shops.' };
export default function RootLayout({ children }) {
  return <html lang="en"><body><header className="site-header">
    <Link className="brand" href="/">E<span>·</span>COM</Link>
    <nav aria-label="Main"><Link href="/products">Shop</Link><Link href="/cart">Cart</Link><Link href="/account">My account</Link></nav>
  </header><main>{children}</main><footer>E-COM Marketplace</footer></body></html>;
}
