import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api, logout } from './api';
import { printSlip, PAPERS, testOrder } from './print';
import Menu from './Menu';
import Shop from './Shop';
import { Earnings, Insights, Coupons, Agreement, Notifications, Help } from './More';

import {
  TABS, PREP_CHOICES, REASONS, shortOrderNo, comboOf, comboLine, customisationRows, money,
  acceptTimer, minutesAgo, minutesLeft,
} from './orderText';

// Every page of the seller app. Orders keep running (and ringing) on every page.
const PAGES = [['orders', 'Orders'], ['menu', 'Menu'], ['shop', 'Shop & timings'], ['earnings', 'Earnings'], ['insights', 'Insights'],
  ['offers', 'Offers'], ['agreement', 'Agreement'], ['notifications', 'Notifications'], ['help', 'Help']];

const POLL_MS = 10000;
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

export default function Orders({ onLogout }) {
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
  const seen = useRef(null);

  const change = (k, v) => setSettings((s) => { const n = { ...s, [k]: v }; keep(SETTINGS, n); return n; });

  const refresh = useCallback(async () => {
    try {
      const [o, s] = await Promise.all([api('/orders/vendor/'), api('/vendors/myshop/')]);
      const list = Array.isArray(o) ? o : o?.orders || [];
      setOrders(list); setShop(s); setOffline(false);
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
    }
  }, [onLogout]);

  useEffect(() => {
    refresh();
    const poll = setInterval(refresh, POLL_MS);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const back = () => { if (!document.hidden) refresh(); };
    document.addEventListener('visibilitychange', back);
    return () => { clearInterval(poll); clearInterval(tick); document.removeEventListener('visibilitychange', back); };
  }, [refresh]);

  const waiting = (orders || []).filter((o) => o.status === 'placed').length;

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
    if (open && !window.confirm('Close the shop? Buyers cannot order until you open it again.')) return;
    try { const d = await api('/vendors/toggle/', { method: 'POST' }); setShop((s) => ({ ...s, is_open: d.is_open })); }
    catch (e) { setError(e.message); }
  }

  function signOut() {
    if (!window.confirm('Log out from this computer?')) return;
    logout(); onLogout();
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
              {shop.is_open ? '● Shop open' : '○ Shop closed'}
            </button>
          )}
          {!sound
            ? <button className="sw-btn sw-btn-warn" onClick={turnOnSound}>🔔 Turn on order sound</button>
            : <span className="sw-pill on">🔔 Sound on</span>}
          <button className="sw-btn" onClick={() => setShowSetup((x) => !x)}>🖨 Printer</button>
          <button className="sw-btn" onClick={signOut}>Log out</button>
        </div>
      </header>

      <nav className="sw-pages" aria-label="Pages">
        {PAGES.map(([k, l]) => (
          <button key={k} className={`sw-page-tab ${page === k ? 'on' : ''}`} aria-current={page === k} onClick={() => setPage(k)}>
            {l}{k === 'orders' && waiting ? <span className="sw-count">{waiting}</span> : null}
          </button>
        ))}
      </nav>
      {page !== 'orders' && waiting > 0 && (
        <button className="sw-banner sw-banner-hot" onClick={() => { setPage('orders'); setTab('new'); }}>🔔 {waiting} new order{waiting > 1 ? 's' : ''} waiting. Click to open.</button>
      )}
      {!sound && <div className="sw-banner">Click <b>Turn on order sound</b> once, so this page can ring for new orders. Keep this page open.</div>}
      {offline && <div className="sw-banner sw-banner-bad">No connection to UNIVERIN. Trying again… New orders will appear when it connects.</div>}
      {error && <div className="sw-banner sw-banner-bad" role="alert">{error} <button className="sw-link" onClick={() => setError('')}>OK</button></div>}

      {showSetup && (
        <section className="sw-setup">
          <h2>Printer</h2>
          <p className="sw-muted">Any printer connected to this computer works. Choose your paper, then try a test print.</p>
          <div className="sw-row">
            <label className="sw-label" htmlFor="sw-paper">Paper</label>
            <select id="sw-paper" className="sw-input" value={settings.paper} onChange={(e) => change('paper', e.target.value)}>
              {Object.entries(PAPERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button className="sw-btn" onClick={() => printSlip(testOrder(), { paper: settings.paper })}>Test print</button>
          </div>
          <label className="sw-check">
            <input type="checkbox" checked={!!settings.autoPrint} onChange={(e) => change('autoPrint', e.target.checked)} />
            Open the print window by itself when I accept an order
          </label>
          <details>
            <summary>Print without the print window (Chrome)</summary>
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
              {x.label} <span>{n}</span>
            </button>
          );
        })}
        <input className="sw-input sw-find" placeholder="Search order or item" value={find} onChange={(e) => setFind(e.target.value)} aria-label="Search orders" />
      </nav>

      {orders === null ? <p className="sw-empty">Loading orders…</p>
        : shown.length === 0 ? <p className="sw-empty">{tab === 'new' ? 'No new orders. This page rings when one comes.' : 'No orders here.'}</p>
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
        ⏱ {timer.late ? 'Accept now, the buyer is waiting' : `Accept within ${timer.text}`}</div>}
      <div className="sw-card-head">
        <div>
          <div className="sw-no">#{shortOrderNo(o)}</div>
          <div className="sw-muted">{[o.buyer_name, minutesAgo(o, now)].filter(Boolean).join(' · ')}</div>
        </div>
        <button className="sw-btn" onClick={() => onPrint(o)} title="Print the order slip">🖨 Print</button>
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
        <span>{count} item{count === 1 ? '' : 's'}</span>
        <span className={o.payment_mode === 'online' ? 'sw-paid' : 'sw-cod'}>{o.payment_mode === 'online' ? 'Paid online' : 'Cash on delivery'}</span>
        <b>{money(o.subtotal)}</b>
      </div>
      {o.status === 'delivered' && o.earning?.you_get != null && <div className="sw-earned">You earned {money(o.earning.you_get)}</div>}

      {inKitchen && o.pickup_code && <div className="sw-muted">Pickup code for the delivery partner: <b>{o.pickup_code}</b></div>}
      {inKitchen && (o.food_ready_at
        ? <div className="sw-ready done">✓ Food is ready. Waiting for pickup</div>
        : left !== null && (
          <div className="sw-ready">🔥 {left === 0 ? 'Food ready now' : `Food ready in ${left} min`}
            <button className="sw-link" disabled={busy} onClick={() => send('prep-time', { add: 5 })}>+5 min</button>
          </div>
        ))}
      {inKitchen && !o.delivery_partner && <div className="sw-muted">🛵 Finding a delivery partner…</div>}
      {o.delivery_partner && (inKitchen || o.status === 'dispatched') && (
        <div className="sw-partner">🛵 {o.status === 'dispatched' ? 'On the way with' : 'Coming to pick up:'} <b>{o.partner_name || 'Delivery partner'}</b>
          {o.partner_phone && <> · <a href={`tel:${o.partner_phone}`}>{o.partner_phone}</a></>}</div>
      )}

      {isNew && (
        <div className="sw-actions">
          <div className="sw-prep" role="radiogroup" aria-label="Preparation time">
            <span className="sw-muted">Ready in</span>
            {choices.map((m) => (
              <button key={m} className={`sw-chip ${prep === m ? 'on' : ''}`} role="radio" aria-checked={prep === m} onClick={() => setPrep(m)}>{m} min</button>
            ))}
          </div>
          <button className="sw-btn sw-btn-go" disabled={busy} onClick={accept}>{busy ? 'Please wait…' : 'Accept and start cooking'}</button>
          {!rejecting
            ? <button className="sw-btn sw-btn-bad" disabled={busy} onClick={() => setRejecting(true)}>Reject</button>
            : (
              <div className="sw-reasons">
                <div className="sw-muted">Why are you rejecting? The buyer sees this.</div>
                {REASONS.map((r) => <button key={r} className="sw-btn" disabled={busy} onClick={() => reject(r)}>{r}</button>)}
                <button className="sw-link" onClick={() => setRejecting(false)}>Keep the order</button>
              </div>
            )}
        </div>
      )}
      {inKitchen && !o.food_ready_at && (
        <button className="sw-btn sw-btn-main" disabled={busy} onClick={() => window.confirm('Is the food packed and ready for pickup?') && send('food-ready', {})}>Food ready</button>
      )}
    </article>
  );
}
