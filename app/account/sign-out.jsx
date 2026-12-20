'use client';
import { createAuthClient } from '@neon/auth/next';
import { useState } from 'react';
const auth = createAuthClient();
export default function SignOut() {
  const [message, setMessage] = useState('');
  return <><button className="text-button" onClick={async ()=>{
    try { const result = await auth.signOut(); if (result?.error) throw Error(); location.assign('/'); }
    catch { setMessage('Could not sign out. Try again.'); }
  }}>Sign out</button>{message && <p role="status">{message}</p>}</>;
}
