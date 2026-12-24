import React, { useEffect, useState } from 'react';
import { session } from './api';
import Login from './Login';
import Orders from './Orders';
import './seller.css';

// univerin.in/seller: the seller's orders on a computer, with printing (founder, 24 Dec 2026).
export default function SellerApp() {
  const [signedIn, setSignedIn] = useState(() => Boolean(session()?.access));
  useEffect(() => {
    const out = () => setSignedIn(false);
    window.addEventListener('seller-logout', out);
    return () => window.removeEventListener('seller-logout', out);
  }, []);
  return signedIn
    ? <Orders onLogout={() => setSignedIn(false)} />
    : <Login onDone={() => setSignedIn(true)} />;
}
