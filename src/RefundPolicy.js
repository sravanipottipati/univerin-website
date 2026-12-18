// Same rules as the app: orders/buyer_cancel.py and auto_cancel.py in the backend.
import React from 'react';
import Policy, { Mail } from './Policy';

export default function RefundPolicy() {
  return (
    <Policy title="Refund and cancellation policy" updated="December 17, 2026">
      <section>
        <h2>1. Cancelling your order</h2>
        <dl className="steps">
          <div><dt>Before the restaurant accepts</dt><dd>Cancel at any time. You get a full refund.</dd></div>
          <div><dt>Accepted, but cooking has not started</dt><dd>Cancel with the OTP we send to your phone. You get a full refund.</dd></div>
          <div><dt>Cooking has started, or the food is due to be ready</dt><dd>The app can no longer cancel the order. Please contact UNIVERIN support.</dd></div>
        </dl>
        <p>To cancel, open the order in the app under Orders and choose Cancel Order.</p>
        <p>If the restaurant rejects your order, or does not accept it within 10 minutes, the order is cancelled automatically and you get a full refund.</p>
      </section>
      <section>
        <h2>2. What a full refund includes</h2>
        <p>A full refund is the whole amount you paid online for the order, including the platform fee and the delivery charge.</p>
      </section>
      <section>
        <h2>3. When something is wrong with your order</h2>
        <p>You can ask for a refund when:</p>
        <ul>
          <li>you received a wrong item</li>
          <li>the food was damaged or spoiled</li>
          <li>the order is marked as delivered but did not reach you</li>
        </ul>
        <p>Report it within 24 hours of delivery, in the app or to support, with a photo if you can. Our team reviews each request and may ask for more details.</p>
      </section>
      <section>
        <h2>4. When we cannot refund</h2>
        <ul>
          <li>Orders cancelled after cooking has started, unless support approves a refund</li>
          <li>Delivered food, unless it was wrong, damaged or spoiled and was reported within 24 hours</li>
        </ul>
        <p>Food cannot be returned after delivery.</p>
      </section>
      <section>
        <h2>5. How and when you get the money</h2>
        <p>Refunds go back to the payment method you used. They usually reach you in 5 to 7 working days. Your bank may need more time.</p>
        <p>With Cash on Delivery nothing is paid in advance, so a cancelled order needs no refund. If there is a problem with a Cash on Delivery order you have paid for, contact support. Never share your card number, PIN or bank password with anyone.</p>
      </section>
      <section>
        <h2>6. Contact for refunds</h2>
        <p>Email: <Mail /><br />Phone: <a href="tel:+919000869619">+91 90008 69619</a>, Monday to Saturday, 9 AM to 6 PM</p>
        <p>Univerin Private Limited, 4/11, Sankarapuram, Govindampalli, Obulavaripalle 516105, Andhra Pradesh, India</p>
        <p>This policy does not reduce the rights you have under consumer law.</p>
      </section>
    </Policy>
  );
}
