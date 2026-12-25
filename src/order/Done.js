// After a paid order: the order number and its status (live tracking comes in step 2).
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api, money } from './api';

const LABEL = { placed: 'Sent to the restaurant', accepted: 'Accepted by the restaurant', preparing: 'Being prepared', ready: 'Ready for pickup',
  dispatched: 'On the way to you', delivered: 'Delivered', cancelled: 'Cancelled', rejected: 'Not accepted by the restaurant' };

export default function Done() {
  const { id } = useParams(); const { state } = useLocation();
  const [order, setOrder] = useState(state?.order || null); const [err, setErr] = useState('');
  useEffect(() => {
    let live = true;
    const load = () => api(`/orders/${id}/`).then((d) => live && setOrder(d.order || d)).catch((e) => live && !order && setErr(e.message));
    load(); const t = setInterval(load, 20000);
    return () => { live = false; clearInterval(t); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return (
    <section className="ow-card ow-done">
      <div className="ow-tick" aria-hidden="true">✓</div>
      <h1>Order placed</h1>
      {order ? <>
        <p className="ow-big">{order.order_number ? `Order ${order.order_number}` : 'Your order'}{order.total_amount ? ` · ${money(order.total_amount)} paid` : ''}</p>
        <p className="ow-status">{LABEL[order.status] || order.status}</p>
        <p className="ow-muted">This page updates by itself. You can also follow the delivery partner on the map in the UNIVERIN app with the same number.</p>
      </> : err ? <p className="ow-err">{err}</p> : <p className="ow-muted">Loading…</p>}
      <Link className="ow-btn" to="/order">Order something else</Link>
    </section>
  );
}
