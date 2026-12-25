// My orders on the website.
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, logout, money } from './api';
import { orderAgain, useCart } from './again';
import { useBuyer } from './OrderApp';
import Login from './Login';
import { t } from './i18n';

const LABEL = { placed: 'Waiting for restaurant', accepted: 'Accepted', preparing: 'Preparing', dispatched: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled', rejected: 'Not accepted' };

export default function Orders() {
  const buyer = useBuyer(); const go = useNavigate(); const cart = useCart();
  const [list, setList] = useState(null); const [err, setErr] = useState('');
  useEffect(() => {
    if (!buyer) return undefined;
    let live = true;
    api('/orders/mine/').then((d) => live && setList(d.orders || [])).catch((e) => live && setErr(e.message));
    return () => { live = false; };
  }, [buyer]);
  if (!buyer) return <div className="ow-narrow"><Login title={t('Log in to see your orders')} /></div>;
  return (
    <section className="ow-narrow">
      <h1 className="ow-title">{t('My orders')}</h1>
      {err ? <p className="ow-err">{err}</p> : null}
      {list === null && !err ? <p className="ow-muted">{t('Loading…')}</p> : null}
      {list && !list.length ? <p className="ow-muted">{t('No orders yet.')} <Link to="/order">{t('Find food near you')}</Link></p> : null}
      <ul className="ow-orders">{(list || []).map((o) => (
        <li key={o.id} className="ow-card">
          <Link to={`/order/done/${o.id}`} className="ow-orderhead"><b>{o.shop_name}</b><span className={`ow-tag ${o.status}`}>{t(LABEL[o.status] || o.status)}</span></Link>
          <p className="ow-muted">{(o.items || []).map((i) => `${i.quantity} × ${i.product_name}`).join(', ')}</p>
          <div className="ow-row"><span>{new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {money(o.total_amount)}</span>
            {o.status === 'delivered' ? <button type="button" className="ow-btn line" onClick={() => orderAgain(o.id, cart, go).catch((e) => window.alert(e.message))}>{t('Order again')}</button>
              : !['cancelled', 'rejected'].includes(o.status) ? <Link className="ow-btn" to={`/order/done/${o.id}`}>{t('Track')}</Link> : null}</div>
        </li>))}</ul>
      <p className="ow-center"><button type="button" className="ow-link red" onClick={() => { if (window.confirm('Log out from this browser?')) logout(); }}>{t('Log out of this browser')}</button></p>
    </section>
  );
}
