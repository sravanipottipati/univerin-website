import React, { useState } from 'react';
import { sendOtp, verifyOtp, saveSession } from './api';
import { t, setLang, useLang } from './i18n';

// Phone number and OTP, the same as the seller app. Only restaurant accounts can use this page.
export default function Login({ onDone }) {
  const lang = useLang();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const clean = phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');

  async function send(e) {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(clean)) { setError(t('Enter your 10-digit mobile number.')); return; }
    setBusy(true); setError('');
    try { await sendOtp(clean); setSent(true); setOtp(''); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function verify(e) {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) { setError(t('Enter the 6-digit OTP.')); return; }
    setBusy(true); setError('');
    try {
      const d = await verifyOtp(clean, otp);
      if (d?.user?.user_type !== 'vendor') {
        setError(t('This number is not a restaurant account. Please use the number you use in the UNIVERIN seller app.'));
        return;
      }
      saveSession({ access: d.tokens.access, refresh: d.tokens.refresh, name: d.user.full_name || '' });
      onDone();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="sw-login">
      <div className="sw-login-card">
        <div className="sw-logo">UNIVERIN</div>
        <LangSwitch lang={lang} />
        <h1>{t('Seller login')}</h1>
        <p className="sw-muted">{t('Manage orders and print order slips from your computer.')}</p>
        {!sent ? (
          <form onSubmit={send}>
            <label className="sw-label" htmlFor="sw-phone">{t('Mobile number')}</label>
            <div className="sw-phone">
              <span>+91</span>
              <input id="sw-phone" className="sw-input" inputMode="numeric" autoComplete="tel-national" maxLength={14}
                value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t('10-digit number')} autoFocus />
            </div>
            {error && <p className="sw-error" role="alert">{error}</p>}
            <button className="sw-btn sw-btn-main" disabled={busy}>{busy ? t('Sending…') : t('Send OTP')}</button>
          </form>
        ) : (
          <form onSubmit={verify}>
            <label className="sw-label" htmlFor="sw-otp">{t('OTP sent to +91 {n}', { n: clean })}</label>
            <input id="sw-otp" className="sw-input sw-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
              value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} autoFocus />
            {error && <p className="sw-error" role="alert">{error}</p>}
            <button className="sw-btn sw-btn-main" disabled={busy}>{busy ? t('Checking…') : t('Log in')}</button>
            <button type="button" className="sw-link" disabled={busy} onClick={() => { setSent(false); setError(''); }}>{t('Change number')}</button>
          </form>
        )}
      </div>
    </div>
  );
}

export function LangSwitch({ lang }) {
  return (
    <div className="sw-lang" role="group" aria-label="Language / భాష">
      <button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
      <button type="button" className={lang === 'te' ? 'on' : ''} onClick={() => setLang('te')}>తెలుగు</button>
    </div>
  );
}
