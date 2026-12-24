import React, { useMemo, useState } from 'react';
import { printHtml } from './print';
import { shortOrderNo, money } from './orderText';
import { t } from './i18n';

// Day closing report and order history (founder, 24 Dec 2026). Worked out from the same
// orders the Orders page shows, so the numbers match the app.
const day = (d) => d.toLocaleDateString('en-CA');                 // 2026-12-24, in the shop's own time
const shift = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return day(d); };
const nice = (s) => new Date(`${s}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n2 = (v) => Number(v || 0);
const earned = (o) => (o.earning?.you_get != null ? n2(o.earning.you_get) : n2(o.restaurant_settlement));
const STATUS = { placed: 'New', accepted: 'Accepted', preparing: 'Preparing', dispatched: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled', rejected: 'Rejected' };

function sum(list) {
  const delivered = list.filter((o) => o.status === 'delivered');
  const items = {};
  delivered.forEach((o) => (o.items || []).forEach((i) => {
    const k = i.product_name || i.name || 'Item';
    items[k] = (items[k] || 0) + (Number(i.quantity) || 0);
  }));
  const pay = (mode) => delivered.filter((o) => (o.payment_mode === 'cod') === (mode === 'cod'));
  return {
    delivered: delivered.length,
    lost: list.filter((o) => o.status === 'cancelled' || o.status === 'rejected').length,
    food: delivered.reduce((a, o) => a + n2(o.subtotal), 0),
    youGet: delivered.reduce((a, o) => a + earned(o), 0),
    online: pay('online').reduce((a, o) => a + n2(o.subtotal), 0), onlineCount: pay('online').length,
    cash: pay('cod').reduce((a, o) => a + n2(o.subtotal), 0), cashCount: pay('cod').length,
    top: Object.entries(items).sort((a, b) => b[1] - a[1]).slice(0, 10),
  };
}

function reportHtml(shop, from, to, s, paper) {
  const width = paper === '58' ? '48mm' : paper === '80' ? '72mm' : '120mm';
  const row = (l, r, b) => `<div class="row${b ? ' b' : ''}"><span>${esc(l)}</span><span>${esc(r)}</span></div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Day report</title><style>
    @page { size: ${paper === 'a4' ? 'A4' : `${paper}mm auto`}; margin: ${paper === 'a4' ? '14mm' : '2mm'}; }
    body { margin: 0; font-family: Arial, 'Noto Sans Telugu', sans-serif; color: #000; }
    .r { width: ${width}; font-size: ${paper === '58' ? '11px' : '13px'}; line-height: 1.4; }
    .c { text-align: center; } .h { font-size: 1.4em; font-weight: 700; text-align: center; }
    .line { border-top: 1px dashed #000; margin: 6px 0; }
    .row { display: flex; justify-content: space-between; gap: 8px; } .b { font-weight: 700; }
  </style></head><body><div class="r">
    <div class="h">UNIVERIN</div><div class="c b">${esc(shop?.shop_name)}</div>
    <div class="c b">${esc(t('Day report and order history'))}</div>
    <div class="c">${esc(from === to ? nice(from) : `${nice(from)} – ${nice(to)}`)}</div>
    <div class="line"></div>
    ${row(t('Delivered orders'), s.delivered, true)}
    ${row(t('Food sales'), money(s.food), true)}
    ${row(`${t('Online')} (${s.onlineCount})`, money(s.online))}
    ${row(`${t('Cash')} (${s.cashCount})`, money(s.cash))}
    ${row(t('You earn'), money(s.youGet), true)}
    ${row(t('Rejected or cancelled'), s.lost)}
    <div class="line"></div>
    <div class="b">${esc(t('Top items'))}</div>
    ${s.top.map(([k, q]) => row(k, q)).join('') || '<div>-</div>'}
    <div class="line"></div>
    <div class="c">Printed ${esc(new Date().toLocaleString('en-IN'))}</div>
  </div></body></html>`;
}

// A CSV file opens in Excel. The BOM at the start keeps Telugu item names readable.
function downloadCsv(name, rows) {
  const cell = (v) => { const x = String(v ?? ''); return /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; };
  const text = '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
}

function paperSetting() {
  try { return JSON.parse(localStorage.getItem('univerin_seller_settings'))?.paper || '80'; } catch { return '80'; }
}

export default function Reports({ orders, shop }) {
  const [from, setFrom] = useState(shift(0));
  const [to, setTo] = useState(shift(0));
  const list = useMemo(() => (orders || []).filter((o) => { const d = day(new Date(o.created_at)); return d >= from && d <= to; }), [orders, from, to]);
  const s = useMemo(() => sum(list), [list]);
  const pickRange = (a, b) => { setFrom(a); setTo(b); };

  function excel() {
    const rows = [['Date', 'Time', 'Order', 'Full order number', 'Status', 'Items', 'Item count', 'Food total', 'Order total', 'Payment', 'You earn']];
    [...list].reverse().forEach((o) => {
      const d = new Date(o.created_at);
      const items = (o.items || []).map((i) => `${i.quantity} x ${i.product_name || i.name}`).join('; ');
      rows.push([day(d), d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), shortOrderNo(o), o.order_number,
        STATUS[o.status] || o.status, items, (o.items || []).reduce((a, i) => a + (Number(i.quantity) || 0), 0),
        n2(o.subtotal).toFixed(2), n2(o.total_amount).toFixed(2), o.payment_mode === 'cod' ? 'Cash' : 'Online',
        o.status === 'delivered' ? earned(o).toFixed(2) : '']);
    });
    rows.push([]);
    rows.push(['Delivered orders', s.delivered], ['Food sales', s.food.toFixed(2)], ['Online', s.online.toFixed(2)], ['Cash', s.cash.toFixed(2)],
      ['You earn', s.youGet.toFixed(2)], ['Rejected or cancelled', s.lost]);
    downloadCsv(`UNIVERIN orders ${from}${from === to ? '' : ` to ${to}`}.csv`, rows);
  }

  return (
    <section className="sw-page">
      <div className="sw-page-head"><h2>{t('Day report and order history')}</h2></div>
      <div className="sw-row">
        <button className={`sw-chip ${from === shift(0) && to === shift(0) ? 'on' : ''}`} onClick={() => pickRange(shift(0), shift(0))}>{t('Today')}</button>
        <button className={`sw-chip ${from === shift(-1) && to === shift(-1) ? 'on' : ''}`} onClick={() => pickRange(shift(-1), shift(-1))}>{t('Yesterday')}</button>
        <button className={`sw-chip ${from === shift(-6) && to === shift(0) ? 'on' : ''}`} onClick={() => pickRange(shift(-6), shift(0))}>{t('Last 7 days')}</button>
        <label className="sw-row">{t('From')} <input type="date" className="sw-input" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="sw-row">{t('To')} <input type="date" className="sw-input" value={to} min={from} max={shift(0)} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      {orders === null ? <p className="sw-empty">{t('Loading orders…')}</p> : (
        <>
          <div className="sw-stats">
            <div className="sw-stat"><span className="sw-muted">{t('Delivered orders')}</span><b>{s.delivered}</b></div>
            <div className="sw-stat"><span className="sw-muted">{t('Food sales')}</span><b>{money(s.food)}</b></div>
            <div className="sw-stat"><span className="sw-muted">{t('Online')} / {t('Cash')}</span><b>{money(s.online)} / {money(s.cash)}</b><span className="sw-muted">{s.onlineCount} / {s.cashCount}</span></div>
            <div className="sw-stat"><span className="sw-muted">{t('You earn')}</span><b className="sw-paid">{money(s.youGet)}</b></div>
            <div className="sw-stat"><span className="sw-muted">{t('Rejected or cancelled')}</span><b>{s.lost}</b></div>
          </div>
          <div className="sw-row">
            <button className="sw-btn sw-btn-main" onClick={() => printHtml(reportHtml(shop, from, to, s, paperSetting()))}>🖨 {t('Print day report')}</button>
            <button className="sw-btn" disabled={!list.length} onClick={excel}>⬇ {t('Download Excel')}</button>
          </div>
          <div className="sw-two">
            <div className="sw-panel"><h3>{t('Top items')}</h3>
              {s.top.length ? <ol className="sw-list">{s.top.map(([k, q]) => <li key={k}><span>{k}</span><b>{q}</b></li>)}</ol> : <p className="sw-muted">{t('No orders in these dates.')}</p>}
            </div>
          </div>
          <h3>{t('All orders in these dates')} ({list.length})</h3>
          {list.length === 0 ? <p className="sw-muted">{t('No orders in these dates.')}</p> : (
            <div className="sw-table-wrap"><table className="sw-table">
              <thead><tr><th>{t('Time')}</th><th>{t('Order')}</th><th>{t('Status')}</th><th>{t('Items')}</th><th>{t('Food')}</th><th>{t('Payment')}</th><th>{t('You earn')}</th></tr></thead>
              <tbody>{list.map((o) => (
                <tr key={o.id}>
                  <td>{new Date(o.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</td>
                  <td><b>#{shortOrderNo(o)}</b></td><td>{t(STATUS[o.status] || o.status)}</td>
                  <td style={{ whiteSpace: 'normal' }}>{(o.items || []).map((i) => `${i.quantity} × ${i.product_name || i.name}`).join(', ')}</td>
                  <td>{money(o.subtotal)}</td><td>{o.payment_mode === 'cod' ? t('Cash') : t('Online')}</td>
                  <td>{o.status === 'delivered' ? money(earned(o)) : ''}</td>
                </tr>
              ))}</tbody>
            </table></div>
          )}
        </>
      )}
    </section>
  );
}
