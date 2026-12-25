// One shop's menu. Add to cart with sizes and options, like the app. No login needed.
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { pub, money } from './api';
import { addLine, cartCount, changeQty, lineKey, setVegMode, useCart, useVegMode } from './store';
import { closedText } from './shopState';
import { t } from './i18n';

const veg = (p) => (p.food_type ? ['veg', 'vegan'].includes(p.food_type) : p.is_veg);
const Dot = ({ p }) => (veg(p) == null ? null : <i className={`ow-dot ${veg(p) ? 'veg' : 'nonveg'}`} title={veg(p) ? 'Veg' : 'Non-veg'} />);

function Options({ p, onClose, onAdd }) {
  const variants = (p.variants || []).filter((v) => v.is_available !== false);
  const groups = p.customisations || [];
  const [variant, setVariant] = useState(variants[0]?.id || null);
  const [pick, setPick] = useState({});   // group name -> [choices] or text
  const [err, setErr] = useState('');
  const base = Number(variants.find((v) => v.id === variant)?.price ?? p.price);
  const extra = groups.reduce((s, g) => s + (g.options || []).filter((o) => (pick[g.name] || []).includes?.(o.name)).reduce((a, o) => a + Number(o.price || 0), 0), 0);
  const toggle = (g, name) => setPick((x) => {
    const now = Array.isArray(x[g.name]) ? x[g.name] : [];
    return { ...x, [g.name]: g.type === 'single' ? [name] : now.includes(name) ? now.filter((n) => n !== name) : [...now, name] };
  });
  const add = () => {
    const selection = []; const labels = [];
    for (const g of groups) {
      const v = pick[g.name];
      if (g.type === 'single' || g.type === 'multi') {
        const list = Array.isArray(v) ? v : [];
        if (g.required && !list.length) { setErr(t('Please choose {name}.', { name: g.name })); return; }
        if (list.length) { selection.push({ group: g.name, choices: list }); labels.push(`${g.name}: ${list.join(', ')}`); }
      } else {
        const text = String(v || '').trim();
        if (g.required && !text) { setErr(t('Please fill {name}.', { name: g.name })); return; }
        if (text) { selection.push({ group: g.name, text }); labels.push(`${g.name}: ${text}`); }
      }
    }
    const vName = variants.find((v) => v.id === variant)?.name;
    onAdd({ variant_id: variant, unit: base + extra, selection, labels: [vName, ...labels].filter(Boolean) });
  };
  return (
    <div className="ow-sheet-back" onClick={onClose} role="presentation">
      <div className="ow-sheet" role="dialog" aria-modal="true" aria-label={p.name} onClick={(e) => e.stopPropagation()}>
        <h3><Dot p={p} />{p.name}</h3>
        {variants.length ? <fieldset><legend>{t('Size')}</legend>{variants.map((v) => (
          <label key={v.id} className="ow-opt"><input type="radio" name="size" checked={variant === v.id} onChange={() => setVariant(v.id)} /><span>{v.name}</span><b>{money(v.price)}</b></label>))}</fieldset> : null}
        {groups.map((g) => (
          <fieldset key={g.name}><legend>{g.name}{g.required ? <em> {t('· required')}</em> : null}</legend>
            {g.type === 'single' || g.type === 'multi' ? g.options.map((o) => (
              <label key={o.name} className="ow-opt"><input type={g.type === 'single' ? 'radio' : 'checkbox'} name={g.name} checked={(pick[g.name] || []).includes?.(o.name) || false} onChange={() => toggle(g, o.name)} />
                <span>{o.name}</span><b>{Number(o.price) ? `+${money(o.price)}` : ''}</b></label>))
              : g.type === 'schedule'
                ? <input type="datetime-local" className="ow-in" onChange={(e) => setPick((x) => ({ ...x, [g.name]: e.target.value.replace('T', ' ') }))} />
                : <input className="ow-in" maxLength={g.max_length || 100} placeholder={t('Type here')} onChange={(e) => setPick((x) => ({ ...x, [g.name]: e.target.value }))} />}
          </fieldset>))}
        {err ? <p className="ow-err" role="alert">{err}</p> : null}
        <div className="ow-sheet-act"><button type="button" className="ow-btn line" onClick={onClose}>{t('Cancel')}</button><button type="button" className="ow-btn" onClick={add}>{t('Add · {amount}', { amount: money(base + extra) })}</button></div>
      </div>
    </div>
  );
}

export default function Shop() {
  const { id } = useParams(); const go = useNavigate(); const cart = useCart();
  const [shop, setShop] = useState(null); const [err, setErr] = useState(''); const [choose, setChoose] = useState(null);
  const vegOnly = useVegMode(); const setVegOnly = setVegMode;

  useEffect(() => {
    let live = true;
    pub(`/vendors/${id}/`).then((d) => { if (live) { setShop(d); document.title = `${d.shop_name} | Order on UNIVERIN`; } }).catch((e) => live && setErr(e.message));
    return () => { live = false; };
  }, [id]);

  const sections = useMemo(() => {
    const out = new Map();
    (shop?.products || []).filter((p) => !p.is_draft && (!vegOnly || veg(p))).forEach((p) => {
      const k = p.category || 'Menu'; if (!out.has(k)) out.set(k, []); out.get(k).push(p);
    });
    return [...out.entries()];
  }, [shop, vegOnly]);

  if (err) return <p className="ow-err ow-center">{err} <Link to="/order">{t('Back to shops')}</Link></p>;
  if (!shop) return <p className="ow-muted ow-center">{t('Loading menu…')}</p>;

  const shopInfo = { id: shop.id, name: shop.shop_name, lat: Number(shop.latitude), lng: Number(shop.longitude), min_order_value: shop.min_order_value, gstin: shop.gstin ? 'yes' : '' };
  const put = (p, extra) => {
    const line = { key: lineKey(p.id, extra.variant_id, extra.selection), product_id: p.id, variant_id: extra.variant_id || null, name: p.name, labels: extra.labels || [],
      unit: extra.unit, gst: Number(p.gst_percentage) || 0, mode: p.gst_pricing_mode || 'exclusive', qty: 1, selection: extra.selection || [] };
    if (!addLine(shopInfo, line)) {
      if (!window.confirm(t('Your cart has food from {a}. Start a new cart with {b}?', { a: cart.shop.name, b: shop.shop_name }))) return;
      addLine(shopInfo, line, { replace: true });
    }
    setChoose(null);
  };
  const tap = (p) => ((p.variants || []).length || (p.customisations || []).length ? setChoose(p) : put(p, { unit: Number(p.price) }));
  const plain = (p) => cart.shop?.id === shop.id && cart.lines.find((l) => l.key === lineKey(p.id, null, []));
  const mine = cart.shop?.id === shop.id ? cartCount(cart) : 0;

  return (
    <>
      <section className="ow-shophead">
        {shop.banner_image ? <img src={shop.banner_image} alt="" /> : null}
        <div>
          <Link to="/order" className="ow-back">{t('← All shops')}</Link>
          <h1>{shop.shop_name}</h1>
          <p>{[shop.town, shop.rating && Number(shop.rating) > 0 ? `★ ${Number(shop.rating).toFixed(1)} (${shop.total_reviews || 0})` : null, shop.estimated_delivery_time ? `${shop.estimated_delivery_time} min` : null].filter(Boolean).join(' · ')}</p>
          {shop.is_open === false ? <p className="ow-shut">{closedText(shop)}. {t('You can look at the menu, and order when it opens.')}</p> : null}
          {Number(shop.min_order_value) > 0 ? <p className="ow-muted">{t('Free delivery on orders above {amount}', { amount: money(shop.min_order_value) })}</p> : null}
        </div>
      </section>
      <label className="ow-vegonly"><input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} /> {t('Veg only')}</label>
      {vegOnly && (shop.products || []).some((p) => !p.is_draft && !veg(p)) ? <p className="ow-small">{t('Veg mode is on: non-veg items are hidden.')}</p> : null}
      {sections.length > 1 ? <nav className="ow-chips ow-sections" aria-label="Menu sections">{sections.map(([k]) => <a key={k} href={`#sec-${encodeURIComponent(k)}`}>{k}</a>)}</nav> : null}
      {sections.map(([k, list]) => (
        <section key={k} id={`sec-${encodeURIComponent(k)}`} className="ow-sec"><h2 className="ow-h2">{k === 'Menu' ? t('Menu') : k}</h2>
          <ul className={`ow-menu${shop.is_open === false ? ' closed' : ''}`}>{list.map((p) => {
            const line = plain(p); const off = p.is_available === false;
            const mrp = Number(p.mrp) > Number(p.price) ? Number(p.mrp) : 0;
            return (
              <li key={p.id} className={off ? 'off' : ''}>
                <div className="ow-item">
                  <h3><Dot p={p} />{p.name}</h3>
                  <p className="ow-price">{money(p.price)}{mrp ? <s>{money(mrp)}</s> : null}</p>
                  {p.combo_items?.length ? <p className="ow-muted">{t('Combo:')} {p.combo_items.map((c) => (typeof c === 'string' ? c : `${c.qty || c.quantity || 1} × ${c.name}`)).join(', ')}</p> : null}
                  {p.description ? <p className="ow-desc">{p.description}</p> : null}
                  {p.prep_minutes ? <small className="ow-muted">{t('Ready in about {n} min', { n: p.prep_minutes })}</small> : null}
                </div>
                <div className="ow-pic">
                  {p.image_url ? <img src={p.image_url} alt="" loading="lazy" /> : null}
                  {off ? <span className="ow-soldout">{t('Not available')}</span>
                    : shop.is_open === false && !line ? <span className="ow-add shut">{t('Closed')}</span>
                    : line ? <span className="ow-qty"><button type="button" onClick={() => changeQty(line.key, -1)} aria-label={t('One less')}>−</button><b>{line.qty}</b><button type="button" onClick={() => changeQty(line.key, 1)} aria-label={t('One more')}>+</button></span>
                      : <button type="button" className="ow-add" onClick={() => tap(p)}>{t('ADD')}{(p.variants || []).length || (p.customisations || []).length ? <small>{t('options')}</small> : null}</button>}
                </div>
              </li>);
          })}</ul>
        </section>))}
      {!sections.length ? <p className="ow-muted ow-center">{t('This shop has no items yet.')}</p> : null}
      {mine ? <button type="button" className="ow-gocart" onClick={() => go('/order/checkout')}><span>{mine > 1 ? t('{n} items added', { n: mine }) : t('1 item added')}</span><b>{t('View cart →')}</b></button> : null}
      {choose ? <Options p={choose} onClose={() => setChoose(null)} onAdd={(x) => put(choose, x)} /> : null}
    </>
  );
}
