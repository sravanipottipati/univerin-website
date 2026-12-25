import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Home from './Home';
import DeleteAccount from './DeleteAccount';
import SellerAgreement from './SellerAgreement';
import PrivacyPolicy from './PrivacyPolicy';
import TermsAndConditions from './TermsAndConditions';
import RefundPolicy from './RefundPolicy';
import ContactUs from './ContactUs';
import About from './About';
import SellerApp from './seller/SellerApp';
import OrderApp from './order/OrderApp';
import SharedTrack from './order/SharedTrack';
import TownPage from './town/TownPage';

// A new page opens at its top; a link such as /#food opens the home page at that part.
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const part = hash && document.getElementById(hash.slice(1));
    if (part) part.scrollIntoView({ behavior: 'instant' }); else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact-us" element={<ContactUs />} />
        <Route path="/delete-account" element={<DeleteAccount />} />
        <Route path="/seller-agreement" element={<SellerAgreement />} />
        <Route path="/seller" element={<SellerApp />} />
        <Route path="/order/*" element={<OrderApp />} />
        <Route path="/t/:token" element={<SharedTrack />} />
        <Route path="/town/:slug" element={<TownPage />} />
      </Routes>
    </Router>
  );
}
