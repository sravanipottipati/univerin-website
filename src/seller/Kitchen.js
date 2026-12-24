import React, { useEffect, useRef, useState } from 'react';
import { api } from './api';
import { shortOrderNo, comboOf, comboLine, customisationRows, minutesLeft } from './orderText';
import { t } from './i18n';

// Kitchen screen (founder, 24 Dec 2026): for a TV or tablet in the kitchen. Big cards for the
// orders being cooked, oldest first, with how long is left. Accepting stays at the counter.
export default function Kitchen({ orders, now, onChanged, onExit }) {
  const box = useRef(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');
  const cooking = (orders || []).filter((o) => (o.status === 'accepted' || o.status === 'preparing') && !o.food_ready_at)
    .sort((a, b) => new Date(a.ready_at || a.created_at) - new Date(b.ready_at || b.created_at));
  const ready = (orders || []).filter((o) => (o.status === 'accepted' || o.status === 'preparing') && o.food_ready_at);
  const waiting = (orders || []).filter((o) => o.status === 'placed').length;

  // Full screen on open; Esc or "Exit" leaves it.
  useEffect(() => {
    const el = box.current;
    if (el?.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {});
    return () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  }, []);

  async function done(o) {
    setBusy(o.id); setError('');
    try { await api(`/orders/${o.id}/food-ready/`, { method: 'POST', body: {} }); await onChanged(); }
    catch (e) { setError(e.message); }
    finally { setBusy(null); }
  }

  return (
    <div className="sw-kds" ref={box}>
      <header className="sw-kds-top">
        <b>🍳 {t('Kitchen screen')}</b>
        <span>{t('{n} cooking', { n: cooking.length })} · {t('{n} ready for pickup', { n: ready.length })}</span>
        {waiting > 0 && <span className="sw-kds-wait">🔔 {t('{n} new order(s) at the counter', { n: waiting })}</span>}
        <span className="sw-kds-clock">{new Date(now).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span>
        <button className="sw-btn" onClick={onExit}>{t('Exit')}</button>
      </header>
      {error && <div className="sw-banner sw-banner-bad" role="alert">{error}</div>}
      {cooking.length === 0 ? <p className="sw-kds-empty">{t('Nothing to cook right now.')}</p> : (
        <div className="sw-kds-grid">
          {cooking.map((o) => {
            const left = minutesLeft(o, now);
            const late = left === 0;
            return (
              <article key={o.id} className={`sw-kds-card ${late ? 'late' : left !== null && left <= 3 ? 'soon' : ''}`}>
                <div className="sw-kds-head">
                  <span className="sw-kds-no">#{shortOrderNo(o)}</span>
                  <span className="sw-kds-left">{left === null ? '' : late ? t('Late') : t('{n} min left', { n: left })}</span>
                </div>
                <ul>
                  {(o.items || []).map((i, n) => (
                    <li key={i.id || n}>
                      <b>{i.quantity} ×</b> {i.product_name || i.name}
                      {comboOf(i).map((c, k) => <div key={k} className="sw-kds-sub">{comboLine(c)}</div>)}
                      {customisationRows(i.customisation).map((r) => <div key={r} className="sw-kds-sub sw-kds-custom">{r}</div>)}
                    </li>
                  ))}
                </ul>
                {o.instructions && <div className="sw-kds-note">📝 {o.instructions}</div>}
                <button className="sw-kds-done" disabled={busy === o.id} onClick={() => done(o)}>
                  {busy === o.id ? t('Please wait…') : `✓ ${t('Food ready')}`}
                </button>
              </article>
            );
          })}
        </div>
      )}
      {ready.length > 0 && (
        <div className="sw-kds-ready">{t('Ready, waiting for pickup')}: {ready.map((o) => `#${shortOrderNo(o)}`).join('  ·  ')}</div>
      )}
    </div>
  );
}
