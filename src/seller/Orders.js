import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api, logout } from './api';
import { printSlip, PAPERS, testOrder } from './print';
import Menu from './Menu';
import Reports from './Reports';
import Kitchen from './Kitchen';
import { t, useLang } from './i18n';
import { LangSwitch } from './Login';
import Shop from './Shop';
import { Earnings, Insights, Coupons, Agreement, Notifications, Help } from './More';

import {
  TABS, PREP_CHOICES, REASONS, shortOrderNo, comboOf, comboLine, customisationRows, money,
  acceptTimer, minutesAgo, minutesLeft,
} from './orderText';

// Every page of the seller app. Orders keep running (and ringing) on every page.
const PAGES = [['orders', 'Orders'], ['menu', 'Menu'], ['shop', 'Shop & timings'], ['earnings', 'Earnings'], ['reports', 'Reports'], ['insights', 'Insights'],
  ['offers', 'Offers'], ['agreement', 'Agreement'], ['notifications', 'Notifications'], ['help', 'Help']];

const POLL_MS = 10000;   // full list, when the server has no quick check
const PULSE_MS = 3000;   // quick check for changes
const FULL_MS = 30000;   // full list at least this often
const SETTINGS = 'univerin_seller_settings';
const PRINTED = 'univerin_seller_printed';

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function keep(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* not saved, still works */ }
}

// A short "ding ding" made in the browser, so no sound file is needed.
function ding() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = ding.ctx || (ding.ctx = new Ctx());
    if (ctx.state === 'suspended') ctx.resume();
    [0, 0.35].forEach((at) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.3);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + 0.32);
    });
  } catch { /* no sound on this browser */ }
}

// A low, long tone for "no internet", different from the new-order ding.
function alarm() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = ding.ctx || (ding.ctx = new Ctx());
    if (ctx.state === 'suspended') ctx.resume();
    [0, 0.6].forEach((at) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'square'; o.frequency.value = 330;
      g.gain.setValueAtTime(0.25, ctx.currentTime + at);
      g.gain.setValueAtTime(0.0001, ctx.currentTime + at + 0.45);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + 0.5);
    });
  } catch { /* no sound on this browser */ }
}

const ALARM_AFTER_MS = 60000;   // ring when the internet has been gone for a minute

export default function Orders({ onLogout }) {
  const lang = useLang();
  const [orders, setOrders] = useState(null);
  const [shop, setShop] = useState(null);
  const [tab, setTab] = useState('new');
  const [find, setFind] = useState('');
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);
  const [settings, setSettings] = useState(() => load(SETTINGS, { paper: '80', autoPrint: false }));
  const [sound, setSound] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [page, setPage] = useState('orders');
  const [offlineSince, setOfflineSince] = useState(null);
  const [backOnline, setBackOnline] = useState(false);
  const seen = useRef(null);

  const change = (k, v) => setSettings((s) => { const n = { ...s, [k]: v }; keep(SETTINGS, n); return n; });

  const refresh = useCallback(async () => {
    try {
      const [o, s] = await Promise.all([api('/orders/vendor/'), api('/vendors/myshop/')]);
      const list = Array.isArray(o) ? o : o?.orders || [];
      setOrders(list); setShop(s); setOffline(false);
      setOfflineSince((was) => { if (was && Date.now() - was >= ALARM_AFTER_MS) setBackOnline(true); return null; });
      // A new order since the last look: ring and show it.
      const ids = new Set(list.filter((x) => x.status === 'placed').map((x) => x.id));
      if (seen.current && [...ids].some((id) => !seen.current.has(id))) {
        setTab('new');
        if ('Notification' in window && Notification.permission === 'granted') {
          try { new Notification('UNIVERIN: new order', { body: 'Open the orders page to accept it.' }); } catch { /* fine */ }
        }
      }
      seen.current = ids;
      return list;
    } catch (e) {
      if (e.status === 401) { onLogout(); return; }
      setOffline(true);
      setOfflineSince((was) => was || Date.now());
    }
  }, [onLogout]);

  // Every 3 seconds a tiny check asks whether anything changed; the full list loads only then
  // (and every 30 seconds anyway). If the server does not have the check yet, the full list loads every 10 seconds.
  const pulse = useRef({ last: null, missing: false, at: 0 });
  const check = useCallback(async () => {
    const p = pulse.current;
    if (p.missing) { if (Date.now() - p.at >= POLL_MS) { p.at = Date.now(); refresh(); } return; }
    try {
      const d = await api('/orders/vendor/pulse/');
      const key = `${d.count}|${d.placed}|${d.changed}`;
      // After a connection problem, load the full list once so the warning clears.
      if (p.bad || key !== p.last || Date.now() - p.at >= FULL_MS) { p.bad = false; p.last = key; p.at = Date.now(); refresh(); }
    } catch (e) {
      if (e.status === 404) { p.missing = true; return; }
      if (e.status === 401) { onLogout(); return; }
      p.bad = true; setOffline(true); setOfflineSince((was) => was || Date.now());
    }
  }, [refresh, onLogout]);

  useEffect(() => {
    refresh();
    pulse.current.at = Date.now();
    const poll = setInterval(check, PULSE_MS);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const back = () => { if (!document.hidden) refresh(); };
    document.addEventListener('visibilitychange', back);
    return () => { clearInterval(poll); clearInterval(tick); document.removeEventListener('visibilitychange', back); };
  }, [refresh, check]);

  const waiting = (orders || []).filter((o) => o.status === 'placed').length;
  const downFor = offlineSince ? now - offlineSince : 0;
  const down = downFor >= ALARM_AFTER_MS;

  // The browser also says when the computer drops off the network: check at once.
  useEffect(() => {
    const off = () => setOfflineSince((was) => was || Date.now());
    const on = () => refresh();
    window.addEventListener('offline', off); window.addEventListener('online', on);
    return () => { window.removeEventListener('offline', off); window.removeEventListener('online', on); };
  }, [refresh]);

  // No internet for a minute: ring a different alarm every 4 seconds until it is back.
  useEffect(() => {
    if (!sound || !down) return undefined;
    alarm();
    const id = setInterval(alarm, 4000);
    return () => clearInterval(id);
  }, [sound, down]);

  useEffect(() => {
    if (!backOnline) return undefined;
    const id = setTimeout(() => setBackOnline(false), 8000);
    return () => clearTimeout(id);
  }, [backOnline]);

  // Ring every 5 seconds while a new order waits, like the seller app.
  useEffect(() => {
    if (!sound || !waiting) return undefined;
    ding();
    const t = setInterval(ding, 5000);
    return () => clearInterval(t);
  }, [sound, waiting]);

  useEffect(() => {
    document.title = waiting ? `(${waiting}) New order – UNIVERIN Seller` : 'UNIVERIN Seller';
    return () => { document.title = 'UNIVERIN'; };
  }, [waiting]);

  function turnOnSound() {
    setSound(true); ding();
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
  }

  async function print(o, reprint) {
    const printed = load(PRINTED, []);
    await printSlip(o, { reprint: reprint ?? printed.includes(o.id), paper: settings.paper });
    if (!printed.includes(o.id)) keep(PRINTED, [o.id, ...printed].slice(0, 300));
  }

  async function toggleShop() {
    const open = shop?.is_open;
    if (open && !window.confirm(t('Close the shop? Buyers cannot order until you open it again.'))) return;
    try { const d = await api('/vendors/toggle/', { method: 'POST' }); setShop((s) => ({ ...s, is_open: d.is_open })); }
    catch (e) { setError(e.message); }
  }

  function signOut() {
    if (!window.confirm(t('Log out from this computer?'))) return;
    logout(); onLogout();
  }

  if (page === 'kitchen') {
    return <Kitchen orders={orders} now={now} onChanged={refresh} onExit={() => setPage('orders')} />;
  }

  const current = TABS.find((x) => x.key === tab);
  const q = find.trim().toLowerCase();
  const shown = (orders || []).filter((o) => current.statuses.includes(o.status))
    .filter((o) => !q || `${o.order_number} ${o.buyer_name || ''} ${(o.items || []).map((i) => i.product_name).join(' ')}`.toLowerCase().includes(q));

  return (
    <div className="sw">
      <header className="sw-top">
        <div>
          <div className="sw-logo">UNIVERIN <span>Seller</span></div>
          <div className="sw-shop">{shop?.shop_name || '…'}</div>
        </div>
        <div className="sw-top-actions">
          {shop && (
            <button className={`sw-pill ${shop.is_open ? 'on' : 'off'}`} onClick={toggleShop} aria-pressed={!!shop.is_open}>
              {shop.is_open ? `● ${t('Shop open')}` : `○ ${t('Shop closed')}`}
            </button>
          )}
          {!sound
            ? <button className="sw-btn sw-btn-warn" onClick={turnOnSound}>🔔 {t('Turn on order sound')}</button>
            : <span className="sw-pill on">🔔 {t('Sound on')}</span>}
          <button className="sw-btn" onClick={() => setPage('kitchen')} title={t('Full screen for a TV or tablet in the kitchen')}>🍳 {t('Kitchen screen')}</button>
          <button className="sw-btn" onClick={() => setShowSetup((x) => !x)}>🖨 {t('Printer')}</button>
          <button className="sw-btn" onClick={signOut}>{t('Log out')}</button>
        </div>
      </header>

      <nav className="sw-pages" aria-label="Pages">
        {PAGES.map(([k, l]) => (
          <button key={k} className={`sw-page-tab ${page === k ? 'on' : ''}`} aria-current={page === k} onClick={() => setPage(k)}>
            {t(l)}{k === 'orders' && waiting ? <span className="sw-count">{waiting}</span> : null}
          </button>
        ))}
      </nav>
      {page !== 'orders' && waiting > 0 && (
        <button className="sw-banner sw-banner-hot" onClick={() => { setPage('orders'); setTab('new'); }}>🔔 {t('{n} new order(s) waiting. Click to open.', { n: waiting })}</button>
      )}
      {!sound && <div className="sw-banner">{t('Click "Turn on order sound" once, so this page can ring for new orders. Keep this page open.')}</div>}
      {down ? <div className="sw-banner sw-banner-alarm" role="alert">⚠ {t('NO INTERNET for {n} minute(s). You may be missing orders. Check the internet or use the seller app on your phone.', { n: Math.floor(downFor / 60000) })}</div>
        : offline && <div className="sw-banner sw-banner-bad">{t('No connection to UNIVERIN. Trying again… New orders will appear when it connects.')}</div>}
      {backOnline && <div className="sw-banner sw-banner-good" role="status">✓ {t('Internet is back.')}</div>}
      {error && <div className="sw-banner sw-banner-bad" role="alert">{error} <button className="sw-link" onClick={() => setError('')}>OK</button></div>}

      {showSetup && (
        <section className="sw-setup">
          <h2>{t('Printer')}</h2>
          <p className="sw-muted">{t('Any printer connected to this computer works. Choose your paper, then try a test print.')}</p>
          <div className="sw-row">
            <label className="sw-label" htmlFor="sw-paper">{t('Paper')}</label>
            <select id="sw-paper" className="sw-input" value={settings.paper} onChange={(e) => change('paper', e.target.value)}>
              {Object.entries(PAPERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button className="sw-btn" onClick={() => printSlip(testOrder(), { paper: settings.paper })}>{t('Test print')}</button>
          </div>
          <div className="sw-row"><span className="sw-label" style={{ margin: 0 }}>{t('Language')}</span><LangSwitch lang={lang} /></div>
          <label className="sw-check">
            <input type="checkbox" checked={!!settings.autoPrint} onChange={(e) => change('autoPrint', e.target.checked)} />
            {t('Open the print window by itself when I accept an order')}
          </label>
          <details>
            <summary>{t('Print without the print window (Chrome)')}</summary>
            <ol className="sw-muted">
              <li>Set your thermal printer as the <b>default printer</b> on this computer.</li>
              <li>Make a new Chrome shortcut on the desktop. In its <b>Target</b> (Windows) add at the end: <code> --kiosk-printing</code></li>
              <li>Close Chrome fully, open it from that shortcut, and open this page. Slips now print straight away.</li>
            </ol>
          </details>
        </section>
      )}

      {page === 'orders' && (<>
      <nav className="sw-tabs" aria-label="Orders">
        {TABS.map((x) => {
          const n = (orders || []).filter((o) => x.statuses.includes(o.status)).length;
          return (
            <button key={x.key} className={`sw-tab ${tab === x.key ? 'on' : ''} ${x.key === 'new' && n ? 'hot' : ''}`}
              onClick={() => setTab(x.key)} aria-current={tab === x.key}>
              {t(x.label)} <span>{n}</span>
            </button>
          );
        })}
        <input className="sw-input sw-find" placeholder={t('Search order or item')} value={find} onChange={(e) => setFind(e.target.value)} aria-label="Search orders" />
      </nav>

      {orders === null ? <p className="sw-empty">{t('Loading orders…')}</p>
        : shown.length === 0 ? <p className="sw-empty">{tab === 'new' ? t('No new orders. This page rings when one comes.') : t('No orders here.')}</p>
          : (
            <div className="sw-grid">
              {shown.map((o) => (
                <OrderCard key={o.id} o={o} now={now} onChanged={refresh} onError={setError}
                  onPrint={(order, reprint) => print(order, reprint)} autoPrint={settings.autoPrint} />
              ))}
            </div>
          )}
      </>)}
      {page === 'menu' && <Menu shop={shop} />}
      {page === 'shop' && shop && <Shop key={shop.id} shop={shop} onSaved={refresh} />}
      {page === 'earnings' && <Earnings />}
      {page === 'reports' && <Reports orders={orders} shop={shop} />}
      {page === 'insights' && <Insights />}
      {page === 'offers' && <Coupons />}
      {page === 'agreement' && <Agreement />}
      {page === 'notifications' && <Notifications />}
      {page === 'help' && <Help />}
    </div>
  );
}

function OrderCard({ o, now, onChanged, onError, onPrint, autoPrint }) {
  const [busy, setBusy] = useState(false);
  const [prep, setPrep] = useState(o.suggested_prep_minutes || 10);
  const [rejecting, setRejecting] = useState(false);
  const isNew = o.status === 'placed';
  const inKitchen = o.status === 'accepted' || o.status === 'preparing';
  const items = o.items || [];
  const count = items.reduce((n, i) => n + (Number(i.quantity) || 0), 0);
  const timer = isNew ? acceptTimer(o, now) : null;
  const left = inKitchen ? minutesLeft(o, now) : null;
  const choices = PREP_CHOICES.includes(prep) ? PREP_CHOICES : [...PREP_CHOICES, prep].sort((a, b) => a - b);

  async function send(path, body, after) {
    setBusy(true);
    try { await api(`/orders/${o.id}/${path}/`, { method: 'POST', body }); const list = await onChanged(); after?.(list); }
    catch (e) { onError(e.message); }
    finally { setBusy(false); }
  }
  const accept = () => send('status', { status: 'accepted', prep_minutes: prep }, (list) => {
    // Print the accepted order as it is now, with its pickup code.
    if (autoPrint) onPrint((list || []).find((x) => x.id === o.id) || o, false);
  });
  const reject = (reason) => { setRejecting(false); send('status', { status: 'rejected', reason }); };

  return (
    <article className={`sw-card ${timer && (timer.late || timer.urgent) ? 'hot' : ''}`}>
      {timer && <div className={`sw-timer ${timer.late || timer.urgent ? 'hot' : ''}`}>
        ⏱ {timer.late ? t('Accept now, the buyer is waiting') : t('Accept within {n}', { n: timer.text })}</div>}
      <div className="sw-card-head">
        <div>
          <div className="sw-no">#{shortOrderNo(o)}</div>
          <div className="sw-muted">{[o.buyer_name, minutesAgo(o, now)].filter(Boolean).join(' · ')}</div>
        </div>
        <button className="sw-btn" onClick={() => onPrint(o)} title={t('Print the order slip')}>🖨 {t('Print')}</button>
      </div>

      <ul className="sw-items">
        {items.map((i, n) => (
          <li key={i.id || n}>
            <b>{i.quantity} ×</b>
            <div>
              <div className="sw-item">{i.product_name || i.name}</div>
              {comboOf(i).map((c, k) => <div key={`c${k}`} className="sw-extra">{comboLine(c)}</div>)}
              {customisationRows(i.customisation).map((r) => <div key={r} className="sw-extra sw-custom">{r}</div>)}
            </div>
          </li>
        ))}
      </ul>
      {o.instructions && <div className="sw-note">📝 {o.instructions}</div>}

      <div className="sw-total">
        <span>{t('{n} item(s)', { n: count })}</span>
        <span className={o.payment_mode === 'online' ? 'sw-paid' : 'sw-cod'}>{o.payment_mode === 'online' ? t('Paid online') : t('Cash on delivery')}</span>
        <b>{money(o.subtotal)}</b>
      </div>
      {o.status === 'delivered' && o.earning?.you_get != null && <div className="sw-earned">{t('You earned {n}', { n: money(o.earning.you_get) })}</div>}

      {inKitchen && o.pickup_code && <div className="sw-muted">{t('Pickup code for the delivery partner:')} <b>{o.pickup_code}</b></div>}
      {inKitchen && (o.food_ready_at
        ? <div className="sw-ready done">✓ {t('Food is ready. Waiting for pickup')}</div>
        : left !== null && (
          <div className="sw-ready">🔥 {left === 0 ? t('Food ready now') : t('Food ready in {n} min', { n: left })}
            <button className="sw-link" disabled={busy} onClick={() => send('prep-time', { add: 5 })}>{t('+5 min')}</button>
          </div>
        ))}
      {inKitchen && !o.delivery_partner && <div className="sw-muted">🛵 {t('Finding a delivery partner…')}</div>}
      {o.delivery_partner && (inKitchen || o.status === 'dispatched') && (
        <div className="sw-partner">🛵 {o.status === 'dispatched' ? t('On the way with') : t('Coming to pick up:')} <b>{o.partner_name || 'Delivery partner'}</b>
          {o.partner_phone && <> · <a href={`tel:${o.partner_phone}`}>{o.partner_phone}</a></>}</div>
      )}

      {isNew && (
        <div className="sw-actions">
          <div className="sw-prep" role="radiogroup" aria-label="Preparation time">
            <span className="sw-muted">{t('Ready in')}</span>
            {choices.map((m) => (
              <button key={m} className={`sw-chip ${prep === m ? 'on' : ''}`} role="radio" aria-checked={prep === m} onClick={() => setPrep(m)}>{t('{n} min', { n: m })}</button>
            ))}
          </div>
          <button className="sw-btn sw-btn-go" disabled={busy} onClick={accept}>{busy ? t('Please wait…') : t('Accept and start cooking')}</button>
          {!rejecting
            ? <button className="sw-btn sw-btn-bad" disabled={busy} onClick={() => setRejecting(true)}>{t('Reject')}</button>
            : (
              <div className="sw-reasons">
                <div className="sw-muted">{t('Why are you rejecting? The buyer sees this.')}</div>
                {REASONS.map((r) => <button key={r} className="sw-btn" disabled={busy} onClick={() => reject(r)}>{t(r)}</button>)}
                <button className="sw-link" onClick={() => setRejecting(false)}>{t('Keep the order')}</button>
              </div>
            )}
        </div>
      )}
      {inKitchen && !o.food_ready_at && (
        <button className="sw-btn sw-btn-main" disabled={busy} onClick={() => window.confirm(t('Is the food packed and ready for pickup?')) && send('food-ready', {})}>{t('Food ready')}</button>
      )}
    </article>
  );
}
