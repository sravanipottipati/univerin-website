// Maps on the website (25 Dec 2026): Leaflet with OpenStreetMap, loaded only when a map is shown.
import React, { useEffect, useRef } from 'react';

const V = '1.9.4';
let loading = null;
export function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!loading) {
    loading = new Promise((ok, fail) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = `https://cdn.jsdelivr.net/npm/leaflet@${V}/dist/leaflet.css`; document.head.appendChild(css);
      const js = document.createElement('script'); js.src = `https://cdn.jsdelivr.net/npm/leaflet@${V}/dist/leaflet.js`;
      js.onload = () => ok(window.L); js.onerror = () => { loading = null; fail(new Error('map')); };
      document.body.appendChild(js);
    });
  }
  return loading;
}

const pinIcon = (L, cls, text) => L.divIcon({ className: `ow-mk ${cls}`, html: `<span><b>${text}</b></span>`, iconSize: [36, 36], iconAnchor: [18, 34] });
const tiles = (L, map) => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);

// A pin the buyer drags to their door. `at` is where it starts; onMove({lat, lng}) after each drag or tap.
export function PinMap({ at, onMove }) {
  const box = useRef(null); const st = useRef({}); const move = useRef(onMove); move.current = onMove;
  useEffect(() => {
    let gone = false;
    loadLeaflet().then((L) => {
      if (gone || !box.current || st.current.map) return;
      const map = L.map(box.current, { zoomControl: true }).setView([at.lat, at.lng], 17); tiles(L, map);
      const pin = L.marker([at.lat, at.lng], { draggable: true, icon: pinIcon(L, 'home', '📍'), autoPan: true }).addTo(map);
      const send = (ll) => move.current({ lat: Math.round(ll.lat * 1e6) / 1e6, lng: Math.round(ll.lng * 1e6) / 1e6 });
      pin.on('dragend', () => send(pin.getLatLng()));
      map.on('click', (e) => { pin.setLatLng(e.latlng); send(e.latlng); });
      st.current = { map, pin };
    }).catch(() => box.current && (box.current.textContent = 'The map could not load. Your shared location will be used.'));
    return () => { gone = true; if (st.current.map) st.current.map.remove(); st.current = {}; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {          // "Use my location" moves the pin
    const { map, pin } = st.current; if (!map) return;
    const now = pin.getLatLng();
    if (Math.abs(now.lat - at.lat) > 1e-6 || Math.abs(now.lng - at.lng) > 1e-6) { pin.setLatLng([at.lat, at.lng]); map.setView([at.lat, at.lng], 17); }
  }, [at.lat, at.lng]);
  return <div ref={box} className="ow-map" role="application" aria-label="Map: drag the pin to your door" />;
}

// Shop, home and the delivery partner on one map.
export function TrackMap({ shop, home, rider }) {
  const box = useRef(null); const st = useRef({}); const now = useRef({}); now.current = { shop, home, rider };
  useEffect(() => {
    let gone = false;
    loadLeaflet().then((L) => {
      if (gone || !box.current || st.current.map) return;
      const map = L.map(box.current, { zoomControl: false, attributionControl: true }); tiles(L, map);
      st.current = { L, map, marks: {} }; draw();
    }).catch(() => {});
    return () => { gone = true; if (st.current.map) st.current.map.remove(); st.current = {}; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const draw = () => {
    const { L, map, marks } = st.current; if (!map) return;
    const pts = []; const { shop: s, home: h, rider: r } = now.current;
    [['shop', s, '🍳'], ['home', h, '🏠'], ['rider', r, '🛵']].forEach(([k, p, t]) => {
      if (!p || p.lat == null || !Number.isFinite(p.lat)) { if (marks[k]) { marks[k].remove(); delete marks[k]; } return; }
      pts.push([p.lat, p.lng]);
      if (marks[k]) marks[k].setLatLng([p.lat, p.lng]); else marks[k] = L.marker([p.lat, p.lng], { icon: pinIcon(L, k, t), interactive: false }).addTo(map);
    });
    if (pts.length > 1) map.fitBounds(pts, { padding: [40, 40], maxZoom: 17 }); else if (pts.length) map.setView(pts[0], 16);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(draw, [shop?.lat, shop?.lng, home?.lat, home?.lng, rider?.lat, rider?.lng]);
  return <div ref={box} className="ow-map track" aria-label="Map of your delivery" />;
}
