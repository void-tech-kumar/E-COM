import Link from 'next/link';
export default function Home() {
  return <>
    <section className="hero"><div>
      <p className="eyebrow">LOCAL SHOPS · VERIFIED SELLERS</p>
      <h1>Good shops.<br/>Closer to home.</h1>
      <p className="lede">A marketplace built around real local shops. Every seller is reviewed before they can start selling.</p>
      <div className="actions"><Link className="button" href="/shop/apply">Apply to sell</Link><Link className="button secondary" href="/products">Browse products</Link></div>
    </div><div className="art" aria-hidden="true"><span>LOCAL<br/>IS GOOD.</span><small>E · COM</small></div></section>
    <section className="tiles" aria-label="Marketplace commitments">
      <article><p className="eyebrow">01 / TRUST</p><h2>Verified shops</h2><p>New shops are reviewed before they can publish products.</p></article>
      <article><p className="eyebrow">02 / PAYMENT</p><h2>Pay on delivery</h2><p>Cash on delivery is planned for launch. Online payments are currently unavailable.</p></article>
      <article><p className="eyebrow">03 / ACCESS</p><h2>Sell locally</h2><p>Apply with your shop details and follow the review in your account.</p></article>
    </section>
  </>;
}
