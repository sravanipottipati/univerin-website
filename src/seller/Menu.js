import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { t } from './i18n';
import { money } from './orderText';

// The seller's menu, the same as "My Menu" in the seller app: search, In stock on/off, add, edit, delete.
const FOOD = [['veg', 'Veg'], ['non_veg', 'Non-Veg'], ['egg', 'Egg'], ['vegan', 'Vegan']];
const DOT = { veg: '#15803D', vegan: '#15803D', non_veg: '#DC2626', egg: '#D97706' };
const CUISINES = ['Andhra', 'Telangana', 'South Indian', 'North Indian', 'Chinese', 'Continental', 'Multi-cuisine'];
const PREP = [0, 5, 10, 15, 20, 30, 45, 60];
const GST = ['0', '5', '12', '18'];
const num = (v) => { const n = parseFloat(String(v ?? '').replace(/[^0-9.]/g, '')); return Number.isFinite(n) ? n : 0; };
const toRow = (v) => {
  const price = num(v.price), mrp = num(v.mrp);
  const offer = mrp > 0 && price > 0 && price < mrp;
  return { id: v.id, name: v.name || '', regular: offer ? String(mrp) : price > 0 ? String(price) : '', offer: offer ? String(price) : '', available: v.is_available ?? true };
};
const toServer = (r) => (num(r.offer) > 0 ? { price: num(r.offer), mrp: num(r.regular) } : { price: num(r.regular), mrp: null });
const priceOf = (p) => {
  const v = (p.variants || []).filter((x) => x.is_available !== false);
  if (v.length) return { from: true, price: Math.min(...v.map((x) => num(x.price))) };
  return { from: false, price: num(p.price), mrp: num(p.mrp) > num(p.price) ? num(p.mrp) : 0 };
};

export default function Menu({ shop }) {
  const [items, setItems] = useState(null);
  const [find, setFind] = useState('');
  const [cat, setCat] = useState('');
  const [stock, setStock] = useState('all');
  const [editing, setEditing] = useState(null);   // null, 'new' or a product
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!shop?.id) return;
    try {
      const d = await api(`/vendors/${shop.id}/products/`);
      setItems(Array.isArray(d) ? d : d?.products || []);
    } catch (e) { setError(e.message); setItems((x) => x || []); }
  }, [shop?.id]);
  useEffect(() => { load(); }, [load]);

  async function toggle(p) {
    setItems((all) => all.map((x) => (x.id === p.id ? { ...x, is_available: !p.is_available } : x)));
    try { await api(`/vendors/products/${p.id}/`, { method: 'PATCH', body: { is_available: !p.is_available } }); }
    catch (e) { setItems((all) => all.map((x) => (x.id === p.id ? { ...x, is_available: p.is_available } : x))); setError(e.message); }
  }
  async function remove(p) {
    if (!window.confirm(`Delete "${p.name}" from your menu? This cannot be undone.`)) return;
    try { await api(`/vendors/products/${p.id}/`, { method: 'DELETE' }); load(); } catch (e) { setError(e.message); }
  }

  const cats = useMemo(() => [...new Set((items || []).map((p) => p.category).filter(Boolean))], [items]);
  const q = find.trim().toLowerCase();
  const shown = (items || []).filter((p) => (!cat || p.category === cat)
    && (stock === 'all' || (stock === 'in' ? p.is_available : !p.is_available))
    && (!q || `${p.name} ${p.category} ${p.subcategory}`.toLowerCase().includes(q)));
  const inStock = (items || []).filter((p) => p.is_available).length;

  if (editing) return <ItemForm shop={shop} product={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />;

  return (
    <section className="sw-page">
      <div className="sw-page-head">
        <div><h2>{t('My Menu')}</h2><p className="sw-muted">{items ? t('{n} items · {m} in stock', { n: items.length, m: inStock }) : t('Loading…')}</p></div>
        <button className="sw-btn sw-btn-main" onClick={() => setEditing('new')}>{t('+ Add item')}</button>
      </div>
      {error && <div className="sw-banner sw-banner-bad" role="alert">{error} <button className="sw-link" onClick={() => setError('')}>OK</button></div>}
      <div className="sw-filters">
        <input className="sw-input" placeholder={t('Search your items')} value={find} onChange={(e) => setFind(e.target.value)} aria-label={t('Search items')} />
        <select className="sw-input" value={stock} onChange={(e) => setStock(e.target.value)} aria-label={t('Stock')}>
          <option value="all">{t('All')}</option><option value="in">{t('In stock')}</option><option value="out">{t('Out of stock')}</option>
        </select>
        <select className="sw-input" value={cat} onChange={(e) => setCat(e.target.value)} aria-label={t('Category')}>
          <option value="">{t('All categories')}</option>{cats.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      {items && shown.length === 0 && <p className="sw-empty">{t('No items here.')}</p>}
      <div className="sw-menu">
        {shown.map((p) => {
          const pr = priceOf(p);
          return (
            <article key={p.id} className={`sw-dish ${p.is_available ? '' : 'out'}`}>
              {p.image_url ? <img src={p.image_url} alt="" /> : <div className="sw-noimg">{t('No photo')}</div>}
              <div className="sw-dish-body">
                <div className="sw-item"><span className="sw-dot" style={{ background: DOT[p.food_type] || '#15803D' }} />{p.name}</div>
                <div className="sw-muted">{[p.category, p.subcategory].filter(Boolean).join(' › ')}</div>
                <div><b>{pr.from ? t('From {n}', { n: money(pr.price) }) : money(pr.price)}</b>{pr.mrp ? <s className="sw-muted"> {money(pr.mrp)}</s> : null}</div>
                <div className="sw-badges">
                  {(p.variants || []).length > 0 && <span>{t('{n} sizes', { n: p.variants.length })}: {p.variants.map((v) => v.name).join(' · ')}</span>}
                  <span className={p.prep_minutes == null ? 'warn' : 'ok'}>⏱ {p.prep_minutes == null ? t('Prep time not set') : p.prep_minutes === 0 ? t('Ready now') : t('{n} min', { n: p.prep_minutes })}</span>
                  {(p.combo_items || []).length > 0 && <span>{t('Combo')}</span>}
                  {(p.customisations || []).length > 0 && <span>{t('Customisable')}</span>}
                  {p.is_draft && <span>{t('Draft')}</span>}
                </div>
              </div>
              <div className="sw-dish-foot">
                <label className="sw-check"><input type="checkbox" checked={!!p.is_available} onChange={() => toggle(p)} />
                  <span className={p.is_available ? 'sw-paid' : 'sw-bad'}>{p.is_available ? t('In stock') : t('Out of stock')}</span></label>
                <span>
                  <button className="sw-btn" onClick={() => setEditing(p)}>{t('Edit')}</button>{' '}
                  <button className="sw-btn sw-btn-bad" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}>{t('Delete')}</button>
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ItemForm({ shop, product, onClose, onSaved }) {
  const p = product;
  const oldCat = p?.category && /^[a-z_]+$/.test(p.category);
  const [master, setMaster] = useState({});
  const [f, setF] = useState({
    name: p?.name || '', category: oldCat ? '' : p?.category || '', subcategory: oldCat ? '' : p?.subcategory || '',
    food_type: p?.food_type || (p ? (p.is_veg === false ? 'non_veg' : 'veg') : ''), cuisine: p?.cuisine || '',
    description: p?.description || '', gst: p?.gst_percentage ? String(parseInt(p.gst_percentage, 10)) : '0',
    available: p?.is_available ?? true, prep: p?.prep_minutes ?? '',
  });
  const [rows, setRows] = useState(() => (p?.variants?.length ? p.variants.map(toRow)
    : p ? [{ ...toRow({ price: p.price, mrp: p.mrp }), name: '' }] : [{ name: '', regular: '', offer: '', available: true }]));
  const [deleted, setDeleted] = useState([]);
  const [isCombo, setIsCombo] = useState(Boolean(p?.combo_items?.length));
  const [combo, setCombo] = useState(p?.combo_items?.length ? p.combo_items.map((c) => ({ qty: String(c.qty || 1), name: c.name }))
    : [{ qty: '1', name: '' }, { qty: '1', name: '' }]);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(p?.image_url || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const setRow = (i, k, v) => setRows((all) => all.map((r, n) => (n === i ? { ...r, [k]: v } : r)));
  const setLine = (i, k, v) => setCombo((all) => all.map((c, n) => (n === i ? { ...c, [k]: v } : c)));
  const types = [shop?.category, ...((shop?.extra_categories) || [])].filter(Boolean);
  const needsCuisine = !types.length || types.includes('restaurant');
  const gstRegistered = Boolean((shop?.gstin || '').trim());

  useEffect(() => {
    api('/vendors/food-categories/').then((d) => {
      const m = {};
      (types.length ? types : Object.keys(d?.types || {})).forEach((t) => (d?.types?.[t] || []).forEach((c) => {
        m[c.name] = [...new Set([...(m[c.name] || []), ...(c.subcategories || []).map((x) => x.name)])];
      }));
      setMaster(m);
    }).catch(() => {});
  }, [types.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  function pick(e) {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) { setError('The photo is too large. Please use one under 8 MB.'); return; }
    setPhoto(file); setPreview(URL.createObjectURL(file));
  }

  function problem() {
    if (!f.name.trim()) return 'Please enter the item name.';
    if (!f.category.trim()) return 'Please choose a main category.';
    if (!f.subcategory.trim()) return 'Please choose a subcategory.';
    if (!f.food_type) return 'Please choose veg or non-veg.';
    if (needsCuisine && !f.cuisine.trim()) return 'Please choose the cuisine.';
    for (const [i, r] of rows.entries()) {
      const label = rows.length > 1 ? `Size ${i + 1}` : 'Price';
      if (rows.length > 1 && !r.name.trim()) return `${label}: please enter a name (e.g. Half, Full).`;
      if (!(num(r.regular) > 0)) return `${label}: please enter the regular price.`;
      if (r.offer.trim() && !(num(r.offer) > 0 && num(r.offer) < num(r.regular))) return `${label}: offer price must be lower than the regular price.`;
    }
    if (isCombo && combo.filter((c) => c.name.trim()).length < 2) return 'A combo needs at least 2 items inside.';
    if (f.prep === '') return 'Please choose the preparation time.';
    return '';
  }

  async function save(e) {
    e.preventDefault();
    const err = problem();
    if (err) { setError(err); return; }
    setBusy(true); setError('');
    try {
      const single = rows.length === 1 && !rows[0].name.trim();
      const base = toServer([...rows].sort((a, b) => toServer(a).price - toServer(b).price)[0]);
      const fields = {
        name: f.name.trim(), description: f.description.trim(), category: f.category.trim(), subcategory: f.subcategory.trim(),
        food_type: f.food_type, cuisine: needsCuisine ? f.cuisine.trim() : '', price: base.price, mrp: base.mrp ?? '',
        gst_percentage: gstRegistered ? num(f.gst) : 0, is_available: f.available, prep_minutes: f.prep,
        // Extras (customisations) are kept as the seller set them in the app.
        customisations: JSON.stringify(p?.customisations || []),
        combo_items: JSON.stringify(isCombo ? combo.filter((c) => c.name.trim()).map((c) => ({ name: c.name.trim(), qty: parseInt(c.qty, 10) || 1 })) : []),
      };
      const form = new FormData();
      Object.entries(fields).forEach(([k, v]) => form.append(k, String(v)));
      if (photo) form.append('image', photo);
      const res = p ? await api(`/vendors/products/${p.id}/`, { method: 'PATCH', body: form })
        : await api('/vendors/products/add/', { method: 'POST', body: form });
      const id = p ? p.id : res?.product?.id;
      for (const v of deleted) await api(`/vendors/variants/${v}/`, { method: 'DELETE' });
      if (single) {
        if (rows[0].id) await api(`/vendors/variants/${rows[0].id}/`, { method: 'DELETE' });
      } else {
        for (const r of rows) {
          const body = { name: r.name.trim(), ...toServer(r), is_available: r.available, stock_quantity: r.available ? 100 : 0 };
          if (r.id) await api(`/vendors/variants/${r.id}/`, { method: 'PATCH', body });
          else await api(`/vendors/products/${id}/variants/`, { method: 'POST', body });
        }
      }
      onSaved();
    } catch (err2) { setError(err2.message); setBusy(false); }
  }

  const subs = master[f.category] || [];
  const preps = PREP.includes(f.prep) || f.prep === '' ? PREP : [...PREP, f.prep].sort((a, b) => a - b);
  const many = rows.length > 1 || Boolean(rows[0].name);
  return (
    <section className="sw-page">
      <div className="sw-page-head">
        <h2>{p ? `${t('Edit')}: ${p.name}` : t('Add an item')}</h2>
        <button className="sw-btn" onClick={() => window.confirm('Close without saving?') && onClose()}>{t('← Back to menu')}</button>
      </div>
      <form className="sw-form" onSubmit={save}>
        <div className="sw-photo">
          {preview ? <img src={preview} alt="" /> : <div className="sw-noimg">{t('No photo')}</div>}
          <label className="sw-btn">{preview ? t('Change photo') : t('Add photo')}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} hidden /></label>
        </div>
        <Field label={t('Item name *')}><input className="sw-input" maxLength={200} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder={t('e.g. Chicken Dum Biryani')} /></Field>
        <div className="sw-two">
          <Field label={t('Main category *')}>
            <input className="sw-input" list="sw-cats" value={f.category} onChange={(e) => setF((o) => ({ ...o, category: e.target.value, subcategory: '' }))} placeholder={t('Choose or type')} />
            <datalist id="sw-cats">{Object.keys(master).map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label={t('Subcategory *')}>
            <input className="sw-input" list="sw-subs" value={f.subcategory} disabled={!f.category} onChange={(e) => set('subcategory', e.target.value)} placeholder={t('Choose or type')} />
            <datalist id="sw-subs">{subs.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
        </div>
        <Field label={t('Single item or combo')}>
          <div className="sw-chips">
            <button type="button" className={`sw-chip ${!isCombo ? 'on' : ''}`} onClick={() => setIsCombo(false)}>{t('Single item')}</button>
            <button type="button" className={`sw-chip ${isCombo ? 'on' : ''}`} onClick={() => setIsCombo(true)}>{t('Combo')}</button>
          </div>
        </Field>
        {isCombo && (
          <div className="sw-box">
            <b>{t('Items inside the combo *')}</b><span className="sw-muted"> How many and what, e.g. 1 Chicken Biryani, 2 Coke.</span>
            {combo.map((c, i) => (
              <div key={i} className="sw-line">
                <input className="sw-input" style={{ width: 70 }} inputMode="numeric" aria-label={t('How many')} value={c.qty} onChange={(e) => setLine(i, 'qty', e.target.value.replace(/\D/g, ''))} />
                <input className="sw-input" maxLength={60} aria-label={t('Item')} value={c.name} onChange={(e) => setLine(i, 'name', e.target.value)} placeholder={i ? 'e.g. Coke' : 'e.g. Chicken Biryani'} />
                <button type="button" className="sw-link" onClick={() => setCombo((all) => (all.length > 1 ? all.filter((_, n) => n !== i) : all))} aria-label={t('Remove')}>✕</button>
              </div>
            ))}
            {combo.length < 20 && <button type="button" className="sw-link" onClick={() => setCombo((all) => [...all, { qty: '1', name: '' }])}>{t('+ Add an item')}</button>}
          </div>
        )}
        <div className="sw-two">
          <Field label={t('Food type *')}>
            <div className="sw-chips">{FOOD.map(([k, l]) => <button type="button" key={k} className={`sw-chip ${f.food_type === k ? 'on' : ''}`} onClick={() => set('food_type', k)}>{t(l)}</button>)}</div>
          </Field>
          {needsCuisine && <Field label={t('Cuisine *')}>
            <input className="sw-input" list="sw-cuis" value={f.cuisine} onChange={(e) => set('cuisine', e.target.value)} placeholder={t('Choose or type')} />
            <datalist id="sw-cuis">{CUISINES.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>}
        </div>
        <div className="sw-box">
          <b>{t('Price *')}</b><span className="sw-muted"> Offer price is optional. Add sizes like Half and Full if you need them.</span>
          {rows.map((r, i) => (
            <div key={r.id || i} className="sw-line">
              {many && <input className="sw-input" placeholder={t('Size, e.g. Half')} aria-label={t('Size name')} maxLength={100} value={r.name} onChange={(e) => setRow(i, 'name', e.target.value)} />}
              <input className="sw-input" inputMode="decimal" placeholder={t('Regular ₹')} aria-label={t('Regular price')} value={r.regular} onChange={(e) => setRow(i, 'regular', e.target.value.replace(/[^0-9.]/g, ''))} />
              <input className="sw-input" inputMode="decimal" placeholder={t('Offer ₹')} aria-label={t('Offer price')} value={r.offer} onChange={(e) => setRow(i, 'offer', e.target.value.replace(/[^0-9.]/g, ''))} />
              {many && <label className="sw-check"><input type="checkbox" checked={r.available} onChange={(e) => setRow(i, 'available', e.target.checked)} /> Available</label>}
              {rows.length > 1 && <button type="button" className="sw-link" aria-label={t('Remove this size')} onClick={() => { if (r.id) setDeleted((d) => [...d, r.id]); setRows((all) => all.filter((_, n) => n !== i)); }}>✕</button>}
            </div>
          ))}
          {rows.length < 10 && <button type="button" className="sw-link" onClick={() => setRows((all) => [...all, { name: '', regular: '', offer: '', available: true }])}>{t('+ Add a size (Half, Full…)')}</button>}
        </div>
        {(p?.customisations || []).length > 0 && <p className="sw-muted">{t('This item has extras (customisation). They stay as they are; change them in the seller app.')}</p>}
        <Field label={t('Description (optional)')}><textarea className="sw-input" rows={2} maxLength={500} value={f.description} onChange={(e) => set('description', e.target.value)} placeholder={t('e.g. Spicy Andhra style')} /></Field>
        {gstRegistered && <Field label="GST">
          <div className="sw-chips">{GST.map((g) => <button type="button" key={g} className={`sw-chip ${f.gst === g ? 'on' : ''}`} onClick={() => set('gst', g)}>{g}%</button>)}</div>
        </Field>}
        <Field label={t('Preparation time *')}>
          <div className="sw-chips">{preps.map((m) => <button type="button" key={m} className={`sw-chip ${f.prep === m ? 'on' : ''}`} onClick={() => set('prep', m)}>{m === 0 ? t('Readily available') : t('{n} min', { n: m })}</button>)}</div>
        </Field>
        <Field label={t('Availability *')}>
          <div className="sw-chips">
            <button type="button" className={`sw-chip ${f.available ? 'on' : ''}`} onClick={() => set('available', true)}>{t('Available')}</button>
            <button type="button" className={`sw-chip ${!f.available ? 'on' : ''}`} onClick={() => set('available', false)}>{t('Unavailable')}</button>
          </div>
        </Field>
        {error && <p className="sw-error" role="alert">{error}</p>}
        <div className="sw-form-foot">
          <button type="button" className="sw-btn" disabled={busy} onClick={() => window.confirm('Close without saving?') && onClose()}>{t('Cancel')}</button>
          <button className="sw-btn sw-btn-main" disabled={busy}>{busy ? t('Saving…') : p ? t('Save changes') : t('Add item')}</button>
        </div>
      </form>
    </section>
  );
}

export function Field({ label, children }) {
  return <div className="sw-field"><span className="sw-label">{label}</span>{children}</div>;
}
