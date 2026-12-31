import React, { useState } from 'react';
import { api } from './api';
import { t } from './i18n';
import { Field } from './Menu';

// Shop details and timings, as in "Edit shop" in the seller app.
// Tax and licence numbers (GSTIN, PAN, FSSAI) and the map location stay in the app, where they are checked.
const WEEKLY_OFFS = ['None', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
// The server keeps times as "9:00 AM"; the browser's time box uses "09:00".
const to24 = (t) => { const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(t || ''); if (!m) return ''; const h = (Number(m[1]) % 12) + (m[3].toUpperCase() === 'PM' ? 12 : 0); return `${String(h).padStart(2, '0')}:${m[2]}`; };
const to12 = (t) => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

export default function Shop({ shop, onSaved }) {
  const [f, setF] = useState(() => ({
    shop_name: shop?.shop_name || '', owner_name: shop?.owner_name || '', phone_number: shop?.phone_number || '',
    description: shop?.description || '', address: shop?.address || '', town: shop?.town || '',
    opening_time: to24(shop?.opening_time || '9:00 AM'), closing_time: to24(shop?.closing_time || '9:00 PM'),
    weekly_off: shop?.weekly_off || 'None', estimated_delivery_time: String(shop?.estimated_delivery_time || 30),
    breaks: (Array.isArray(shop?.breaks) ? shop.breaks : []).map((b) => ({ start: to24(b.start), end: to24(b.end) })),
    pickup_code_required: !!shop?.pickup_code_required,
  }));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const setBreak = (i, k, v) => setF((o) => ({ ...o, breaks: o.breaks.map((b, n) => (n === i ? { ...b, [k]: v } : b)) }));

  async function save(e) {
    e.preventDefault();
    if (!f.shop_name.trim()) { setMsg({ bad: true, text: 'Shop name is needed.' }); return; }
    if (!f.owner_name.trim()) { setMsg({ bad: true, text: 'Owner name is needed.' }); return; }
    if (!f.opening_time || !f.closing_time) { setMsg({ bad: true, text: 'Choose the opening and closing time.' }); return; }
    if (f.breaks.some((b) => !b.start || !b.end)) { setMsg({ bad: true, text: 'Every break needs a start and an end time.' }); return; }
    setBusy(true); setMsg(null);
    try {
      await api('/vendors/myshop/', { method: 'PATCH', body: {
        shop_name: f.shop_name.trim(), owner_name: f.owner_name.trim(), phone_number: f.phone_number.trim(),
        description: f.description.trim(), address: f.address.trim(), town: f.town.trim(),
        opening_time: to12(f.opening_time), closing_time: to12(f.closing_time), weekly_off: f.weekly_off,
        estimated_delivery_time: parseInt(f.estimated_delivery_time, 10) || 30,
        breaks: f.breaks.map((b) => ({ start: to12(b.start), end: to12(b.end) })),
        pickup_code_required: f.pickup_code_required,
      } });
      setMsg({ bad: false, text: 'Saved. Buyers see the new details now.' });
      onSaved();
    } catch (err) { setMsg({ bad: true, text: err.message }); }
    finally { setBusy(false); }
  }

  return (
    <section className="sw-page">
      <div className="sw-page-head"><h2>{t('Shop details and timings')}</h2></div>
      <form className="sw-form" onSubmit={save}>
        <div className="sw-two">
          <Field label={t('Shop name *')}><input className="sw-input" maxLength={200} value={f.shop_name} onChange={(e) => set('shop_name', e.target.value)} /></Field>
          <Field label={t('Owner name *')}><input className="sw-input" maxLength={100} value={f.owner_name} onChange={(e) => set('owner_name', e.target.value)} /></Field>
          <Field label={t('Shop phone')}><input className="sw-input" inputMode="tel" maxLength={15} value={f.phone_number} onChange={(e) => set('phone_number', e.target.value)} /></Field>
          <Field label={t('Town')}><input className="sw-input" maxLength={100} value={f.town} onChange={(e) => set('town', e.target.value)} /></Field>
        </div>
        <Field label={t('Address')}><input className="sw-input" value={f.address} onChange={(e) => set('address', e.target.value)} /></Field>
        <Field label={t('About the shop')}><textarea className="sw-input" rows={2} value={f.description} onChange={(e) => set('description', e.target.value)} /></Field>

        <h3>{t('Pickup by delivery partner')}</h3>
        {/* Founder, 31 Dec 2026: the restaurant chooses whether the rider must give the pickup code. */}
        <label className="sw-check"><input type="checkbox" checked={f.pickup_code_required} onChange={(e) => set('pickup_code_required', e.target.checked)} />{' '}
          {t('Ask the delivery partner for the pickup code')}</label>
        <p className="sw-muted">{t('Off: the partner picks up without a code (good when you are busy or have no printer). On: the partner must scan the QR or type the 4-digit code from the slip or this panel.')}</p>

        <h3>{t('Timings')}</h3>
        <div className="sw-two">
          <Field label={t('Opens at *')}><input type="time" className="sw-input" value={f.opening_time} onChange={(e) => set('opening_time', e.target.value)} /></Field>
          <Field label={t('Closes at *')}><input type="time" className="sw-input" value={f.closing_time} onChange={(e) => set('closing_time', e.target.value)} /></Field>
        </div>
        <div className="sw-box">
          <b>{t('Breaks')}</b><span className="sw-muted"> Buyers cannot order during a break, e.g. 3 PM to 5 PM.</span>
          {f.breaks.map((b, i) => (
            <div key={i} className="sw-line">
              <input type="time" className="sw-input" aria-label={t('Break from')} value={b.start} onChange={(e) => setBreak(i, 'start', e.target.value)} />
              <span>{t('to')}</span>
              <input type="time" className="sw-input" aria-label={t('Break to')} value={b.end} onChange={(e) => setBreak(i, 'end', e.target.value)} />
              <button type="button" className="sw-link" aria-label={t('Remove break')} onClick={() => setF((o) => ({ ...o, breaks: o.breaks.filter((_, n) => n !== i) }))}>✕</button>
            </div>
          ))}
          {f.breaks.length < 3 && <button type="button" className="sw-link" onClick={() => setF((o) => ({ ...o, breaks: [...o.breaks, { start: '15:00', end: '17:00' }] }))}>{t('+ Add a break')}</button>}
        </div>
        <div className="sw-two">
          <Field label={t('Weekly holiday')}>
            <select className="sw-input" value={f.weekly_off} onChange={(e) => set('weekly_off', e.target.value)}>{WEEKLY_OFFS.map((d) => <option key={d}>{d}</option>)}</select>
          </Field>
          <Field label={t('Usual delivery time (minutes)')}>
            <input className="sw-input" inputMode="numeric" maxLength={3} value={f.estimated_delivery_time} onChange={(e) => set('estimated_delivery_time', e.target.value.replace(/\D/g, ''))} />
          </Field>
        </div>

        <h3>{t('Tax and licence')}</h3>
        <div className="sw-facts">
          <div><span className="sw-muted">GSTIN</span><b>{shop?.gstin || 'Not added'}</b></div>
          <div><span className="sw-muted">PAN</span><b>{shop?.pan || 'Not added'}</b></div>
          <div><span className="sw-muted">FSSAI</span><b>{shop?.fssai_number || 'Not added'}</b></div>
        </div>
        <p className="sw-muted">{t('To change these, the shop photo or the map location, use the seller app → Profile → Edit shop.')}</p>

        {msg && <p className={msg.bad ? 'sw-error' : 'sw-ok'} role="status">{msg.text}</p>}
        <div className="sw-form-foot"><button className="sw-btn sw-btn-main" disabled={busy}>{busy ? t('Saving…') : t('Save')}</button></div>
      </form>
    </section>
  );
}
