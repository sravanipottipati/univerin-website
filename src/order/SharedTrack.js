// univerin.in/t/<link> — the page a family member opens from WhatsApp (25 Dec 2026). No app, no login.
// Shows the steps, time left, why it is late, the rider on the map and the delivery code once it is on the way.
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { TrackMap } from './map';
import { STEPS, stepOf, whyText } from './Track';
import { setLang, t, useLang } from './i18n';
import logo from '../app-logo-full.png';
import './order.css';

const BASE = process.env.REACT_APP_API_URL || 'https://api.univerin.in/api';

export default function SharedTrack() {
  const { token } = useParams(); const lang = useLang();
  const [o, setO] = useState(null); const [err, setErr] = useState('');
  useEffect(() => {
    let live = true;
    const load = () => fetch(`${BASE}/orders/track/${encodeURIComponent(token)}/`).then(async (r) => {
      const d = await r.json().catch(() => ({}));
      if (!live) return;
      if (r.ok) { setO(d); setErr(''); } else setErr(r.status === 410 ? t('This order has finished. Thank you!') : t('This link is not valid.'));
    }).catch(() => live && setErr(t('No internet. Please check the connection.')));
    load(); const id = setInterval(() => { if (!document.hidden) load(); }, 10000);
    return () => { live = false; clearInterval(id); };
  }, [token, lang]);
  useEffect(() => { document.title = 'Track your food | UNIVERIN'; }, []);

  const step = o ? stepOf(o) : 0;
  const stopped = o && ['cancelled', 'rejected'].includes(o.status);
  const eta = o?.eta?.eta_minutes;
  return (
    <div className="ow">
      <header className="ow-bar"><Link to="/" className="ow-logo"><img src={logo} alt="UNIVERIN" width="130" height="39" /></Link>
        <div className="ow-bar-r"><button type="button" className="ow-lang" onClick={() => setLang(lang === 'te' ? 'en' : 'te')}>{lang === 'te' ? 'English' : 'తెలుగు'}</button></div></header>
      <main className="ow-main ow-narrow">
        {err ? <section className="ow-card ow-center"><p className="ow-big">{err}</p><Link className="ow-btn" to="/">univerin.in</Link></section>
          : !o ? <p className="ow-muted ow-center">{t('Loading…')}</p> : (
            <>
              <section className="ow-card ow-track">
                {o.receiver_name ? <p className="ow-muted">{t('Hello {name}, food is coming for you', { name: o.receiver_name })} 🎉</p> : null}
                <h1>{stopped ? t('Order cancelled') : step === 4 ? t('Delivered. Enjoy your food!') : step === 3 ? (eta != null ? t('Arriving in about {n} min', { n: Math.max(1, eta) }) : t('On the way to you'))
                  : o.schedule?.scheduled_for ? t('Scheduled for {day} at {time}', { day: o.schedule.day === 'today' ? t('today') : o.schedule.day, time: o.schedule.time }) : t('The restaurant is preparing your food')}</h1>
                <p className="ow-muted">{o.shop_name} · {(o.items || []).map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p>
                {!stopped ? <ol className="ow-steps">{STEPS.map(([k, label], i) => <li key={k} className={i < step ? 'done' : i === step ? 'now' : ''}><i />{t(label)}</li>)}</ol> : null}
                {o.delay && whyText(o.delay) ? <div className="ow-why" role="status"><b>{t('Why the wait?')}</b> {whyText(o.delay)}</div> : null}
                {o.delivery_code ? <div className="ow-otpbox"><span>{t('Share this code with the delivery partner when you get your food')}</span><b>{o.delivery_code}</b></div> : null}
              </section>
              {!stopped && step < 4 ? <section className="ow-card ow-mapcard"><TrackMap shop={o.shop_point} home={o.home_point} rider={o.rider} />
                <p className="ow-small">{o.rider ? t('🛵 Your delivery partner, updated every few seconds') : t('The map shows the restaurant and your home.')}</p></section> : null}
              <p className="ow-small ow-center">{t('Order food from your town on UNIVERIN')} · <Link to="/">univerin.in</Link></p>
            </>)}
      </main>
    </div>
  );
}
