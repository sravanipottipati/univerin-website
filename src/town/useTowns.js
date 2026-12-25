// Live towns from the server (shops and how many are open now). Public; kept for this visit.
import { useEffect, useState } from 'react';

const BASE = process.env.REACT_APP_API_URL || 'https://api.univerin.in/api';
let cached = null;
export default function useTowns() {
  const [towns, setTowns] = useState(cached);
  useEffect(() => {
    if (cached) return undefined;
    let live = true;
    fetch(`${BASE}/vendors/towns/`).then((r) => r.json()).then((d) => { cached = (d.towns || []).filter((t) => t.shops > 0 || t.status === 'launching'); if (live) setTowns(cached); }).catch(() => live && setTowns([]));
    return () => { live = false; };
  }, []);
  return towns;
}
