// Log in or sign up with the phone number and an OTP, like the app.
import React, { useState } from 'react';
import { api, saveSession } from './api';
import { t } from './i18n';

export default function Login({ title = 'Log in to place your order' }) {
  const [phone, setPhone] = useState(''); const [name, setName] = useState(''); const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone');   // phone, name (new customer), otp
  const [isNew, setIsNew] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const digits = phone.replace(/\D/g, '').slice(-10);

  const send = async (newCustomer = isNew) => {
    setBusy(true); setErr('');
    try {
      if (newCustomer) await api('/users/send-register-otp/', { method: 'POST', body: { phone_number: digits, full_name: name.trim(), user_type: 'buyer' } });
      else await api('/users/send-login-otp/', { method: 'POST', body: { phone_number: digits } });
      setStep('otp');
    } catch (e) {
      if (!newCustomer && e.status === 404) { setIsNew(true); setStep('name'); } else setErr(e.message);
    } finally { setBusy(false); }
  };
  const verify = async () => {
    setBusy(true); setErr('');
    try {
      const d = isNew
        ? await api('/users/verify-register-otp/', { method: 'POST', body: { phone_number: digits, otp: otp.trim(), full_name: name.trim(), user_type: 'buyer' } })
        : await api('/users/verify-login-otp/', { method: 'POST', body: { phone_number: digits, otp: otp.trim() } });
      if (d.user?.user_type && d.user.user_type !== 'buyer') { setErr('This number is a seller or delivery partner account. Please use your customer number.'); return; }
      saveSession({ access: d.tokens.access, refresh: d.tokens.refresh, user: d.user });
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <section className="ow-card ow-login">
      <h2>{title}</h2>
      <p className="ow-muted">{t('Use the same number as the UNIVERIN app. New here? You can sign up in a few seconds.')}</p>
      {step === 'phone' ? (
        <form onSubmit={(e) => { e.preventDefault(); if (/^[6-9]\d{9}$/.test(digits)) send(false); else setErr('Enter your 10-digit mobile number.'); }}>
          <label className="ow-lab">{t('Mobile number')}<span className="ow-phone"><b>+91</b><input inputMode="numeric" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, '').slice(0, 12))} placeholder="98765 43210" /></span></label>
          <button type="submit" className="ow-btn wide" disabled={busy}>{busy ? t('Sending…') : t('Get OTP')}</button>
        </form>
      ) : step === 'name' ? (
        <form onSubmit={(e) => { e.preventDefault(); if (name.trim().length >= 2) send(true); else setErr('Please enter your name.'); }}>
          <p>{t('Welcome!')} <b>+91 {digits}</b> {t('is new to UNIVERIN.')}</p>
          <label className="ow-lab">{t('Your name')}<input className="ow-in" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></label>
          <button type="submit" className="ow-btn wide" disabled={busy}>{busy ? t('Sending…') : t('Sign up and get OTP')}</button>
          <button type="button" className="ow-link" onClick={() => { setStep('phone'); setIsNew(false); }}>{t('Change number')}</button>
        </form>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (otp.trim().length >= 4) verify(); }}>
          <p>{t('We sent an OTP to')} <b>+91 {digits}</b>.</p>
          <label className="ow-lab">{t('OTP')}<input className="ow-in ow-otp" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} /></label>
          <button type="submit" className="ow-btn wide" disabled={busy || otp.length < 4}>{busy ? t('Checking…') : t('Verify and continue')}</button>
          <div className="ow-row"><button type="button" className="ow-link" onClick={() => send()} disabled={busy}>{t('Send OTP again')}</button><button type="button" className="ow-link" onClick={() => { setStep('phone'); setOtp(''); setIsNew(false); }}>{t('Change number')}</button></div>
        </form>
      )}
      {err ? <p className="ow-err" role="alert">{err}</p> : null}
    </section>
  );
}
