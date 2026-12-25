// Is website ordering open for everyone? (server switch WEB_ORDERING_ENABLED). Until then the home page shows no link.
import { useEffect, useState } from 'react';

const BASE = process.env.REACT_APP_API_URL || 'https://api.univerin.in/api';
let cached = null;
export default function useOrderingOpen() {
  const [open, setOpen] = useState(cached === true);
  useEffect(() => {
    if (cached !== null) { setOpen(cached); return undefined; }
    let live = true;
    fetch(`${BASE}/orders/web/status/`).then((r) => r.json()).then((d) => { cached = !!d.ordering; if (live) setOpen(cached); }).catch(() => {});
    return () => { live = false; };
  }, []);
  return open;
}
