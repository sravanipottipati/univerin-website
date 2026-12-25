// Where the buyer is: the phone's location (needed to pay), or a town name to look around.
import React, { useState } from 'react';
import { setPlace } from './store';
import { t } from './i18n';

export function locate() {
  return new Promise((ok, fail) => {
    if (!navigator.geolocation) { fail(new Error('This browser cannot share location. Please type your town.')); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => ok({ lat: Math.round(p.coords.latitude * 1e6) / 1e6, lng: Math.round(p.coords.longitude * 1e6) / 1e6, accuracy: Math.round(p.coords.accuracy || 0), label: 'Your current location' }),
      (e) => fail(new Error(e.code === 1 ? t('Location is blocked. Allow location for univerin.in in the browser settings, or type your town.') : t('Could not find your location. Please try again or type your town.'))),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  });
}

export default function Place({ place, compact }) {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [town, setTown] = useState('');
  const useGps = async () => {
    setBusy(true); setErr('');
    try { setPlace(await locate()); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <div className={`ow-place${compact ? ' compact' : ''}`}>
      {place ? <p className="ow-here"><span aria-hidden="true">📍</span> {place.town ? t('Shops in {town}', { town: place.town }) : t(place.label)}</p> : null}
      <div className="ow-place-row">
        <button type="button" className="ow-btn" onClick={useGps} disabled={busy}>{busy ? t('Finding you…') : t('Use my location')}</button>
        <form onSubmit={(e) => { e.preventDefault(); const t = town.trim(); if (t) { setPlace({ town: t }); setTown(''); } }}>
          <input value={town} onChange={(e) => setTown(e.target.value)} placeholder={t('Or type your town')} aria-label={t('Town')} maxLength={40} />
          <button type="submit" className="ow-btn line" disabled={!town.trim()}>{t('Show')}</button>
        </form>
      </div>
      {err ? <p className="ow-err" role="alert">{err}</p> : null}
    </div>
  );
}
