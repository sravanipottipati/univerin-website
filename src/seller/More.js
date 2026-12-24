import React, { useCallback, useEffect, useState } from 'react';
import { api, downloadFile } from './api';
import { t } from './i18n';
import { money } from './orderText';

const date = (v) => (v ? new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const when = (v) => (v ? new Date(v).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');

function useLoad(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => api(path).then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message)), [path]);
  useEffect(() => { load(); }, [load]);
  return [data, error, load];
}

function Page({ title, sub, error, children, right }) {
  return (
    <section className="sw-page">
      <div className="sw-page-head"><div><h2>{title}</h2>{sub && <p className="sw-muted">{sub}</p>}</div>{right}</div>
      {error && <div className="sw-banner sw-banner-bad" role="alert">{error}</div>}
      {children}
    </section>
  );
}

const Stat = ({ label, value, note }) => (
  <div className="sw-stat"><span className="sw-muted">{label}</span><b>{value}</b>{note && <span className="sw-muted">{note}</span>}</div>
);

// ---------- Earnings (wallet) ----------
export function Earnings() {
  const [msg, setMsg] = useState('');
  const [s, e1] = useLoad('/wallet/summary/');
  const [tx, e2] = useLoad('/wallet/transactions/');
  const p = s?.periods || {};
  return (
    <Page title={t('Earnings')} sub={t('Money from delivered orders. UNIVERIN pays it to your bank account.')} error={e1 || e2 || msg}>
      {!s ? <p className="sw-empty">{t('Loading…')}</p> : (
        <>
          <div className="sw-stats">
            <Stat label={t('To be paid to you')} value={money(s.pending_settlement)} />
            <Stat label={t('Already paid')} value={money(s.settled_amount)} />
            <Stat label={t('Total earned')} value={money(s.total_earnings)} note={`${s.total_orders} delivered orders`} />
          </div>
          <div className="sw-stats">
            {[['today', 'Today'], ['week', 'Last 7 days'], ['month', 'Last 30 days']].map(([k, l]) => p[k] && (
              <Stat key={k} label={l} value={money(p[k].you_get)} note={`${p[k].orders} orders · food ${money(p[k].food)}`} />
            ))}
          </div>
        </>
      )}
      <h3>{t('Payments to your bank')}</h3>
      {tx && !(tx.transactions || []).length && <p className="sw-muted">{t('No payments yet.')}</p>}
      {(tx?.transactions || []).length > 0 && (
        <div className="sw-table-wrap"><table className="sw-table">
          <thead><tr><th>{t('Orders from')}</th><th>{t('to')}</th><th>{t('Orders')}</th><th>{t('Amount')}</th><th>{t('Status')}</th><th>{t('Paid on')}</th><th>{t('Reference')}</th><th /></tr></thead>
          <tbody>{tx.transactions.map((x) => (
            <tr key={x.id}><td>{date(x.from)}</td><td>{date(x.to)}</td><td>{x.orders}</td><td><b>{money(x.amount)}</b></td>
              <td><span className={x.status === 'settled' ? 'sw-paid' : 'sw-cod'}>{x.status === 'settled' ? t('Paid') : t('Pending')}</span></td>
              <td>{date(x.paid_at)}</td><td>{x.reference || ''}</td>
              <td><button className="sw-link" onClick={() => downloadFile(`/wallet/statement/${x.id}/`, `UNIVERIN statement ${x.from}.pdf`).catch((e) => setMsg(e.message))}>⬇ {t('Statement')}</button></td></tr>
          ))}</tbody>
        </table></div>
      )}
      <p className="sw-muted">{t('To change your bank account, use the seller app → Earnings.')}</p>
    </Page>
  );
}

// ---------- Insights ----------
const change = (v) => (v == null ? '' : `${v > 0 ? '▲' : v < 0 ? '▼' : ''} ${Math.abs(v)}% vs before`);
const hourName = (h) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;

export function Insights() {
  const [days, setDays] = useState(30);
  const [d, error] = useLoad(`/vendors/insights/?days=${days}`);
  const maxHour = Math.max(1, ...(d?.hours || [0]));
  const maxDay = Math.max(1, ...(d?.weekdays || []).map((w) => w.orders));
  return (
    <Page title={t('Insights')} sub={t('How your shop is doing.')} error={error}
      right={<select className="sw-input" value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label={t('Period')}>
        <option value={7}>{t('Last 7 days')}</option><option value={30}>{t('Last 30 days')}</option><option value={90}>{t('Last 90 days')}</option></select>}>
      {!d ? <p className="sw-empty">{t('Loading…')}</p> : (
        <>
          <div className="sw-stats">
            <Stat label={t('Orders')} value={d.orders} note={change(d.orders_change)} />
            <Stat label={t('Sales')} value={money(d.sales)} note={change(d.sales_change)} />
            <Stat label={t('Average order')} value={money(d.average_order)} />
            <Stat label={t('Missed orders')} value={d.missed ?? 0} note="Rejected or not answered" />
            <Stat label={t('Rating')} value={d.rating?.average ? `★ ${d.rating.average}` : t('No ratings')} note={d.rating?.count ? `${d.rating.count} ratings` : ''} />
            <Stat label={t('Customers')} value={d.customers?.total ?? 0} note={`${d.customers?.new ?? 0} new · ${d.customers?.returning ?? 0} came back`} />
          </div>
          <div className="sw-two">
            <div className="sw-panel"><h3>{t('Best sellers')}</h3>
              {(d.best_sellers || []).length === 0 ? <p className="sw-muted">{t('No orders yet.')}</p> : (
                <ol className="sw-list">{d.best_sellers.map((b) => <li key={b.name}><span>{b.name}</span><span className="sw-muted">{b.qty} sold · {money(b.sales)}</span></li>)}</ol>)}
            </div>
            <div className="sw-panel"><h3>{t('Busy hours')}</h3>
              {d.busiest_hour != null && <p className="sw-muted">Busiest at {hourName(d.busiest_hour)}</p>}
              <div className="sw-bars" aria-label={t('Orders by hour')}>{(d.hours || []).map((n, h) => (
                <div key={h} title={`${hourName(h)}: ${n} orders`}><i style={{ height: `${(n / maxHour) * 100}%` }} /><span>{h % 3 === 0 ? h : ''}</span></div>))}</div>
            </div>
            <div className="sw-panel"><h3>{t('Orders by day')}</h3>
              <ol className="sw-list">{(d.weekdays || []).map((w) => (
                <li key={w.day}><span style={{ width: 40 }}>{w.day}</span><span className="sw-meter"><i style={{ width: `${(w.orders / maxDay) * 100}%` }} /></span><span>{w.orders}</span></li>))}</ol>
            </div>
            <div className="sw-panel"><h3>{t('Ratings')}</h3>
              {(d.rating?.liked || []).length > 0 && <p>Buyers liked: {d.rating.liked.map((x) => `${x.tag} (${x.count})`).join(', ')}</p>}
              {(d.rating?.low || []).length === 0 ? <p className="sw-muted">{t('No low ratings. Well done.')}</p>
                : <ul className="sw-list">{d.rating.low.map((r, i) => <li key={i}><span>{'★'.repeat(r.stars)} {r.comment}</span><span className="sw-muted">{date(r.at)}</span></li>)}</ul>}
            </div>
          </div>
          {(d.coupons || []).length > 0 && (
            <><h3>{t('Your offers')}</h3><div className="sw-table-wrap"><table className="sw-table">
              <thead><tr><th>{t('Offer')}</th><th>{t('Code')}</th><th>{t('Used')}</th><th>{t('Bills')}</th><th>{t('Discount given')}</th><th>{t('You paid')}</th></tr></thead>
              <tbody>{d.coupons.map((c) => <tr key={c.code}><td>{c.name}</td><td>{c.code}</td><td>{c.uses}</td><td>{money(c.bills)}</td><td>{money(c.discount)}</td><td>{money(c.you_paid)}</td></tr>)}</tbody>
            </table></div></>
          )}
        </>
      )}
    </Page>
  );
}

// ---------- Coupons (the restaurant's own offers) ----------
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const iso = (d) => d.toLocaleDateString('en-CA');
const plus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const STATUS = { active: ['Running', 'sw-paid'], paused: ['Paused', 'sw-cod'], pending: ['Waiting for UNIVERIN approval', 'sw-cod'], ended: ['Ended', 'sw-muted'], suspended: ['Stopped by UNIVERIN', 'sw-bad'], rejected: ['Not approved', 'sw-bad'] };

export function Coupons() {
  const [d, error, load] = useLoad('/offers/seller/coupons/');
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const list = Array.isArray(d) ? d : d?.coupons || [];

  async function act(c, action) {
    if (action === 'end' && !window.confirm(`End the offer "${c.name}"? Buyers cannot use it after this.`)) return;
    try { await api(`/offers/seller/coupons/${c.id}/${action}/`, { method: 'POST' }); load(); } catch (e) { setMsg(e.message); }
  }
  if (editing) return <CouponForm c={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />;
  return (
    <Page title={t('Offers and coupons')} sub={t('Your own offers. You pay the discount; UNIVERIN checks each new offer.')} error={error || msg}
      right={<button className="sw-btn sw-btn-main" onClick={() => setEditing('new')}>{t('+ New offer')}</button>}>
      {d && !list.length && <p className="sw-empty">{t('No offers yet.')}</p>}
      <div className="sw-grid sw-grid-tight">{list.map((c) => {
        const [label0, cls] = STATUS[c.status] || [c.status, 'sw-muted']; const label = t(label0);
        return (
          <article key={c.id} className="sw-card">
            <div className="sw-card-head"><div><div className="sw-item">{c.name}</div><div className="sw-muted">Code {c.code}</div></div><span className={cls}>{label}</span></div>
            {c.headline && <div><b>{c.headline}</b></div>}
            <div className="sw-muted">{c.lifetime ? 'No end date' : `Until ${date(c.ends_at)}`} · used {c.used || 0}{c.remaining != null ? ` · ${c.remaining} left` : ''}{c.discount_given ? ` · discount given ${money(c.discount_given)}` : ''}</div>
            {c.review_note && <div className="sw-bad">{c.review_note}</div>}
            <div className="sw-row">
              {c.status !== 'ended' && c.status !== 'suspended' && <button className="sw-btn" onClick={() => setEditing(c)}>{t('Edit')}</button>}
              {c.status === 'active' && <button className="sw-btn" onClick={() => act(c, 'pause')}>{t('Pause')}</button>}
              {c.status === 'paused' && <button className="sw-btn" onClick={() => act(c, 'resume')}>{t('Resume')}</button>}
              {['active', 'paused', 'pending'].includes(c.status) && <button className="sw-btn sw-btn-bad" onClick={() => act(c, 'end')}>{t('End')}</button>}
            </div>
          </article>
        );
      })}</div>
      <p className="sw-muted">{t("To check a dine-in customer's coupon with the camera, use the seller app → Offers → Scan.")}</p>
    </Page>
  );
}

function CouponForm({ c, onClose, onSaved }) {
  const used = (c?.used || 0) > 0;
  const [f, setF] = useState({
    name: c?.name || '', code: c?.code || '', type: c?.discount_type || 'percent', value: c ? String(Number(c.discount_value)) : '10',
    max: c?.max_discount ? String(Number(c.max_discount)) : '', min: c ? String(Number(c.min_bill)) : '',
    lifetime: !!c?.lifetime, until: c && !c.lifetime ? iso(new Date(new Date(c.ends_at).getTime() - 1000)) : plus(30),
    days: c?.days || [], hours: !!c?.start_time, start: c?.start_time?.slice(0, 5) || '12:00', end: c?.end_time?.slice(0, 5) || '15:00',
    qty: c?.total_quantity ? String(c.total_quantity) : '', per: String(c?.per_customer_limit || 1), first: !!c?.first_time_only,
    channel: c?.channel || 'dine_in', description: c?.description || '', terms: c?.terms || '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  let preview = f.type === 'percent' ? `${Number(f.value) || 0}% off` : `₹${Number(f.value) || 0} off`;
  if (f.type === 'percent' && Number(f.max)) preview += ` up to ₹${Number(f.max)}`;
  if (Number(f.min)) preview += ` on bills above ₹${Number(f.min)}`;

  async function save(e) {
    e.preventDefault();
    setBusy(true); setError('');
    const body = {
      name: f.name, code: f.code, discount_type: f.type, discount_value: f.value, max_discount: f.type === 'percent' ? f.max : '',
      min_bill: f.min || 0, ends_at: f.until, lifetime: f.lifetime, days: f.days, start_time: f.hours ? f.start : null, end_time: f.hours ? f.end : null,
      total_quantity: f.qty, per_customer_limit: f.per, first_time_only: f.first, description: f.description, terms: f.terms, channel: f.channel,
    };
    try {
      if (c) await api(`/offers/seller/coupons/${c.id}/`, { method: 'PATCH', body });
      else await api('/offers/seller/coupons/', { method: 'POST', body });
      onSaved();
    } catch (err) { setError(err.message); setBusy(false); }
  }
  const Chip = ({ on, onClick, children }) => <button type="button" className={`sw-chip ${on ? 'on' : ''}`} disabled={used} onClick={onClick}>{children}</button>;
  return (
    <Page title={c ? t('Edit offer') : t('New offer')} right={<button className="sw-btn" onClick={onClose}>{t('← Back')}</button>}>
      <form className="sw-form" onSubmit={save}>
        <div className="sw-note">{preview}</div>
        {used && <p className="sw-muted">{t('This offer was already used, so only the end date, quantity and text can change.')}</p>}
        <div className="sw-two">
          <label className="sw-field"><span className="sw-label">{t('Offer name')}</span><input className="sw-input" maxLength={80} disabled={used} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder={t('e.g. Weekend special')} /></label>
          <label className="sw-field"><span className="sw-label">{t('Code')}</span><input className="sw-input" maxLength={20} disabled={used} value={f.code} onChange={(e) => set('code', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="WEEKEND20" /></label>
        </div>
        <div className="sw-field"><span className="sw-label">{t('Where it works')}</span><div className="sw-chips">
          <Chip on={f.channel === 'dine_in'} onClick={() => set('channel', 'dine_in')}>{t('Dine-in')}</Chip>
          <Chip on={f.channel === 'online'} onClick={() => set('channel', 'online')}>{t('Online orders')}</Chip>
          <Chip on={f.channel === 'both'} onClick={() => set('channel', 'both')}>{t('Both')}</Chip></div></div>
        <div className="sw-field"><span className="sw-label">{t('Discount')}</span><div className="sw-chips">
          <Chip on={f.type === 'percent'} onClick={() => set('type', 'percent')}>% off</Chip>
          <Chip on={f.type === 'flat'} onClick={() => set('type', 'flat')}>₹ off</Chip></div></div>
        <div className="sw-two">
          <label className="sw-field"><span className="sw-label">{f.type === 'percent' ? 'Percent' : 'Amount ₹'}</span><input className="sw-input" inputMode="decimal" disabled={used} value={f.value} onChange={(e) => set('value', e.target.value.replace(/[^0-9.]/g, ''))} /></label>
          {f.type === 'percent' && <label className="sw-field"><span className="sw-label">{t('Maximum discount ₹ (optional)')}</span><input className="sw-input" inputMode="decimal" disabled={used} value={f.max} onChange={(e) => set('max', e.target.value.replace(/[^0-9.]/g, ''))} /></label>}
          <label className="sw-field"><span className="sw-label">{t('Minimum bill ₹ (optional)')}</span><input className="sw-input" inputMode="decimal" disabled={used} value={f.min} onChange={(e) => set('min', e.target.value.replace(/[^0-9.]/g, ''))} /></label>
          <label className="sw-field"><span className="sw-label">{t('Ends on')}</span><input type="date" className="sw-input" disabled={f.lifetime} value={f.until} onChange={(e) => set('until', e.target.value)} /></label>
        </div>
        <label className="sw-check"><input type="checkbox" checked={f.lifetime} onChange={(e) => set('lifetime', e.target.checked)} /> No end date</label>
        <div className="sw-field"><span className="sw-label">{t('Only on these days (none chosen = every day)')}</span><div className="sw-chips">
          {DAYS.map((d, i) => <Chip key={d} on={f.days.includes(i)} onClick={() => set('days', f.days.includes(i) ? f.days.filter((x) => x !== i) : [...f.days, i])}>{d}</Chip>)}</div></div>
        <label className="sw-check"><input type="checkbox" disabled={used} checked={f.hours} onChange={(e) => set('hours', e.target.checked)} /> Only at certain hours</label>
        {f.hours && <div className="sw-line"><input type="time" className="sw-input" disabled={used} value={f.start} onChange={(e) => set('start', e.target.value)} aria-label={t('From')} /><span>{t('to')}</span><input type="time" className="sw-input" disabled={used} value={f.end} onChange={(e) => set('end', e.target.value)} aria-label={t('To')} /></div>}
        <div className="sw-two">
          <label className="sw-field"><span className="sw-label">{t('How many times in total (optional)')}</span><input className="sw-input" inputMode="numeric" value={f.qty} onChange={(e) => set('qty', e.target.value.replace(/\D/g, ''))} /></label>
          <label className="sw-field"><span className="sw-label">{t('Times per customer')}</span><input className="sw-input" inputMode="numeric" disabled={used} value={f.per} onChange={(e) => set('per', e.target.value.replace(/\D/g, ''))} /></label>
        </div>
        <label className="sw-check"><input type="checkbox" disabled={used} checked={f.first} onChange={(e) => set('first', e.target.checked)} /> Only for first-time customers</label>
        <label className="sw-field"><span className="sw-label">{t('Description (optional)')}</span><textarea className="sw-input" rows={2} value={f.description} onChange={(e) => set('description', e.target.value)} /></label>
        <label className="sw-field"><span className="sw-label">{t('Terms (optional)')}</span><textarea className="sw-input" rows={2} value={f.terms} onChange={(e) => set('terms', e.target.value)} /></label>
        {error && <p className="sw-error" role="alert">{error}</p>}
        <div className="sw-form-foot"><button type="button" className="sw-btn" onClick={onClose}>{t('Cancel')}</button><button className="sw-btn sw-btn-main" disabled={busy}>{busy ? t('Saving…') : t('Save offer')}</button></div>
      </form>
    </Page>
  );
}

// ---------- My agreement ----------
const TERM_LABELS = {
  commission: 'Commission on food value', commission_gst: 'GST on commission', tcs: 'TCS (tax collected at source)', tds: 'TDS',
  delivery_share: 'Your share of delivery cost', free_delivery_above: 'Free delivery for customers above', food_gst: 'GST on food', platform_fee: 'Platform fee',
};
const SPECIAL = { commission_rate: 'commission', contribution_rate: 'delivery share', platform_fee: 'platform fee', mov: 'free delivery above' };
const nice = (k) => TERM_LABELS[k] || k.replace(/_/g, ' ').replace(/^./, (x) => x.toUpperCase());

export function Agreement() {
  const [d, error, load] = useLoad('/billing/my-agreement/');
  const [msg, setMsg] = useState('');
  async function choose(m) {
    const text = m === 'A' ? 'Model A: you get your full menu price. UNIVERIN adds its margin to the price customers see.'
      : 'Model B: customers see your menu price. UNIVERIN keeps a commission and your share of delivery.';
    if (!window.confirm(`Choose Model ${m}?\n\n${text}\n\nBy choosing, you accept the terms of Model ${m}. UNIVERIN approves the change and it starts the next day.`)) return;
    try { await api('/billing/my-agreement/model/', { method: 'POST', body: { model: m, accept: true } }); setMsg('Sent. UNIVERIN will approve it, and it starts the next day.'); load(); }
    catch (e) { setMsg(e.message); }
  }
  const Terms = ({ title, terms, sub }) => (
    <div className="sw-panel"><h3>{title}</h3>{sub && <p className="sw-muted">{sub}</p>}
      <ul className="sw-list">{Object.entries(terms || {}).filter(([, v]) => v != null && typeof v !== 'object').map(([k, v]) => <li key={k}><span>{nice(k)}</span><b>{String(v)}</b></li>)}</ul></div>
  );
  const model = d?.model;
  return (
    <Page title={t('My agreement')} error={error || msg} sub={<a href="/seller-agreement" target="_blank" rel="noreferrer">{t('Read the full seller agreement')}</a>}>
      {!d ? <p className="sw-empty">{t('Loading…')}</p> : (
        <>
          {model && (
            <>
              <h3>{t('Your billing model')}</h3>
              <p className="sw-muted">{t('Choose how UNIVERIN earns from your orders. Orders already placed keep their model.')}</p>
              <div className="sw-two">{['A', 'B'].map((m) => {
                const info = model.models?.[m];
                if (!info) return null;
                const now = model.current === m && !model.next; const next = model.next === m; const pending = model.pending?.to === m;
                return (
                  <div key={m} className={`sw-panel ${now || next ? 'sw-chosen' : ''}`}>
                    <h3>{m === 'A' ? 'Model A · UNIVERIN margin' : 'Model B · Commission'}
                      {now && <span className="sw-tag">{t('Your model')}</span>}{next && <span className="sw-tag">Starts {model.next_from}</span>}{pending && <span className="sw-tag">{t('Waiting for approval')}</span>}</h3>
                    <ul className="sw-list">{Object.entries(info.rates || {}).map(([k, v]) => <li key={k}><span>{nice(k)}</span><b>{String(v)}</b></li>)}</ul>
                    {info.example && <p>Example: the buyer sees <b>₹{Number(info.example.buyer_sees).toFixed(2)}</b>, you get <b className="sw-paid">₹{Number(info.example.you_get).toFixed(2)}</b></p>}
                    {!now && !next && !pending && <button className="sw-btn sw-btn-main" onClick={() => choose(m)}>Choose Model {m}</button>}
                  </div>
                );
              })}</div>
            </>
          )}
          <div className="sw-two">
            {d.current_terms && <Terms title={t('Terms in use now')} terms={d.current_terms} />}
            {d.new_terms && <Terms title={d.in_use === 'new' ? t('Terms in use now') : t('Terms with the new billing')} terms={d.new_terms}
              sub={d.in_use === 'new' ? null : 'These start when UNIVERIN switches on the new billing. You will be told before.'} />}
          </div>
          {(d.special || []).length > 0 && <div className="sw-panel"><h3>{t('Special terms for your restaurant')}</h3>
            <ul className="sw-list">{d.special.map((x, i) => <li key={i}><span>{x.name}: {SPECIAL[x.type] || nice(x.type || '')}</span>
              <b>{String(x.type || '').includes('rate') ? `${x.value}%` : `₹${x.value}`}{x.until ? ` until ${x.until}` : ''}</b></li>)}</ul></div>}
          {(d.rules || []).length > 0 && <div className="sw-panel"><h3>{t('Working rules')}</h3><ul className="sw-faq">{d.rules.map((r, i) => <li key={i}>✓ {r}</li>)}</ul></div>}
          {d.note && <p className="sw-muted">{d.note}</p>}
        </>
      )}
    </Page>
  );
}

// ---------- Notifications ----------
export function Notifications() {
  const [d, error, load] = useLoad('/orders/notifications/');
  const list = d?.notifications || [];
  async function readAll() { try { await api('/orders/notifications/read/', { method: 'POST' }); load(); } catch { /* keep */ } }
  return (
    <Page title={t('Notifications')} error={error} right={d?.unread ? <button className="sw-btn" onClick={readAll}>{t('Mark all as read')}</button> : null}>
      {d && !list.length && <p className="sw-empty">{t('No notifications.')}</p>}
      <ul className="sw-notes">{list.map((n) => (
        <li key={n.id} className={n.is_read ? '' : 'new'}><b>{n.title}</b><span>{n.message}</span><span className="sw-muted">{when(n.created_at)}</span></li>
      ))}</ul>
    </Page>
  );
}

// ---------- Help ----------
export function Help() {
  return (
    <Page title={t('Help')} sub={t('We are here to help your shop.')}>
      <div className="sw-two">
        <div className="sw-panel"><h3>{t('Call us')}</h3><p><a href="tel:+919000869619">+91 90008 69619</a></p><p className="sw-muted">{t('Monday to Saturday, 9 AM to 6 PM')}</p></div>
        <div className="sw-panel"><h3>{t('Write to us')}</h3><p><a href="mailto:support@univerin.in">support@univerin.in</a></p></div>
        <div className="sw-panel"><h3>{t('Grievance officer')}</h3><p>Amudala Subramanyam</p><p><a href="tel:+919000869619">9000869619</a> · <a href="mailto:grievance@univerin.in">grievance@univerin.in</a></p></div>
        <div className="sw-panel"><h3>{t('Policies')}</h3><ul className="sw-list">
          <li><a href="/seller-agreement" target="_blank" rel="noreferrer">{t('Seller agreement')}</a></li>
          <li><a href="/terms-and-conditions" target="_blank" rel="noreferrer">{t('Terms and conditions')}</a></li>
          <li><a href="/refund-policy" target="_blank" rel="noreferrer">{t('Refunds and cancellation')}</a></li>
          <li><a href="/privacy-policy" target="_blank" rel="noreferrer">{t('Privacy policy')}</a></li></ul></div>
      </div>
      <div className="sw-panel"><h3>{t('Common questions')}</h3><ul className="sw-faq">
        <li><b>{t('The page does not ring.')}</b> Click "Turn on order sound" once after opening the page, and keep the page open. Check the computer's volume.</li>
        <li><b>{t('The slip is too small or cut.')}</b> Open Printer and choose your paper size (58 mm or 80 mm), then do a test print. In the print window, set Margins to None and Scale to 100%.</li>
        <li><b>{t('Printing asks every time.')}</b> See "Print without the print window" under Printer.</li>
        <li><b>{t('Can I use the app and this page together?')}</b> Yes. Both show the same orders. Accept an order in either one.</li>
      </ul></div>
    </Page>
  );
}
