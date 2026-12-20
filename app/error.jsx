'use client';
import Link from 'next/link';

export default function RouteError({ reset }) {
  return <section className="panel"><p className="eyebrow">E-COM MARKETPLACE</p>
    <h1>Something went wrong</h1><p role="alert">We couldn’t load this securely. Try again in a moment.</p>
    <div className="actions"><button onClick={reset}>Try again</button><Link href="/">Go to home</Link></div>
  </section>;
}
