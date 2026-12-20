'use client';
import { createAuthClient } from '@neon/auth/next';
import { useState } from 'react';

const auth = createAuthClient();
export default function AuthForm() {
  const [mode, setMode] = useState('signIn');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const codeMode = ['verify','reset'].includes(mode);
  const resetMode = mode === 'reset' || mode === 'forgot';
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setMessage('');
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') ?? '');
    const otp = String(form.get('otp') ?? '');
    try {
      let result;
      if (mode === 'verify') {
        result = await auth.emailOtp.verifyEmail({ email, otp });
        if (!result?.error) { setMode('signIn'); setMessage('Email verified. Sign in to continue.'); return; }
      } else if (mode === 'reset') {
        result = await auth.emailOtp.resetPassword({ email, otp, password });
        if (!result?.error) { setMode('signIn'); setMessage('Password updated. Sign in to continue.'); return; }
      } else if (mode === 'forgot' || mode === 'requestVerify') {
        result = mode === 'forgot'
          ? await auth.emailOtp.requestPasswordReset({ email })
          : await auth.emailOtp.sendVerificationOtp({ email, type: 'email-verification' });
        if (!result?.error) { setMode(mode === 'forgot' ? 'reset' : 'verify'); setMessage('Check your inbox for a code.'); return; }
      } else {
        result = mode === 'signUp'
          ? await auth.signUp.email({ email, password, name: String(form.get('name') ?? '').trim() })
          : await auth.signIn.email({ email, password });
        if (!result?.error) {
          if (mode === 'signUp' && !result?.data?.user?.emailVerified) {
            await auth.emailOtp.sendVerificationOtp({ email, type: 'email-verification' });
            setMode('verify'); setMessage('Check your inbox for a verification code.'); return;
          }
          location.assign('/account'); return;
        }
        if (mode === 'signIn' && result?.error?.code === 'EMAIL_NOT_VERIFIED') {
          setMode('requestVerify'); setMessage('Verify your email before continuing.'); return;
        }
      }
      setMessage(result?.error?.message || 'Could not complete the request. Try again.');
    } catch { setMessage('The sign-in service did not respond. Try again.'); }
    finally { setBusy(false); }
  }
  const labels = { signIn: 'Sign in', signUp: 'Create account', requestVerify: 'Send verification code', verify: 'Verify email', forgot: 'Send reset code', reset: 'Reset password' };
  return <><form onSubmit={submit} className="form">
    {mode === 'signUp' && <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={100}/></label>}
    <label>Email<input name="email" type="email" autoComplete="email" required readOnly={codeMode} value={email} onChange={e=>setEmail(e.target.value)} /></label>
    {codeMode && <label>Code<input name="otp" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" /></label>}
    {(mode === 'signIn' || mode === 'signUp' || mode === 'reset') && <label>{resetMode ? 'New password' : 'Password'}<input name="password" type="password" autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'} minLength={mode === 'signIn' ? 1 : 12} maxLength={128} required /></label>}
    <button disabled={busy}>{busy ? 'Please wait…' : labels[mode]}</button>
    {message && <p className="notice" role="status">{message}</p>}
  </form>
  <div className="switches">{Object.entries({ signIn:'Sign in', signUp:'Create an account', forgot:'Forgot password?', requestVerify:'Verify an email' }).filter(([name])=>name!==mode).map(([name,label])=><button className="text-button" key={name} onClick={()=>{setMode(name);setMessage('')}}>{label}</button>)}</div></>;
}
