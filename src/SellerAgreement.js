// The two billing models follow billing/engine.py in the backend (standard rates, 13 Dec 2026).
// TODO when BILLING_V2_ENABLED is switched on: remove the "Until the new billing starts" note.
import React from 'react';
import Policy, { Mail } from './Policy';

const Row = ({ name, value, total }) => <div className={total ? 'sum' : undefined}><dt>{name}</dt><dd>{value}</dd></div>;

export default function SellerAgreement() {
  return (
    <Policy title="Seller agreement" lead="Please read this before you register as a seller." updated="December 19, 2026">
      <section>
        <h2>1. How UNIVERIN earns: choose one of two models</h2>
        <p>The example uses one dish with a menu price of ₹100.</p>
        <div className="models">
          <article>
            <h3>Model A: your price + UNIVERIN margin</h3>
            <p>You get your full menu price. UNIVERIN adds its margin of 25% on top, and the customer pays it.</p>
            <dl><Row name="Your menu price" value="₹100" /><Row name="UNIVERIN margin (25%)" value="+ ₹25" /><Row name="Customer sees" value="₹125" /><Row total name="You get" value="₹100" /></dl>
            <p className="small">New restaurants start on Model A. UNIVERIN pays the delivery share from its own margin.</p>
          </article>
          <article>
            <h3>Model B: your price − commission</h3>
            <p>Customers see your own menu price. UNIVERIN takes a commission and your share of delivery from it.</p>
            <dl><Row name="Customer sees" value="₹100" /><Row name="Commission (10%)" value="− ₹10" /><Row name="GST on commission (18%)" value="− ₹1.80" /><Row name="Your share of delivery (10%)" value="− ₹10" /><Row total name="You get" value="₹78.20" /></dl>
            <p className="small">Restaurants that joined before December 19, 2026 stay on Model B until they choose Model A.</p>
          </article>
        </div>
        <ul>
          <li>You can ask to change your model in the app under My agreement. After UNIVERIN approves it, the new model starts the next day. Orders already placed keep their old model.</li>
          <li>If you give an offer from your side, you pay for that discount. In Model B the commission is counted after your discount.</li>
          <li>GST on food, the platform fee and delivery charges are shown to the customer separately.</li>
          <li>These are the standard rates, before any tax that the law asks us to deduct, such as TDS. If UNIVERIN agrees different rates with you, the app shows them under My agreement.</li>
        </ul>
        <p className="note"><b>Until the new billing starts,</b> the commission is 20% of the food value, plus 18% GST on the commission, with no share of delivery. We will tell you before the two models start. My agreement in the app always shows the terms in use now.</p>
      </section>
      <section>
        <h2>2. Payments to you</h2>
        <ul><li>Your money is settled every week to the bank account you registered.</li><li>The app shows what you get for each order and every deduction.</li></ul>
      </section>
      <section>
        <h2>3. FSSAI licence</h2>
        <ul>
          <li>You must hold a valid FSSAI licence or registration when you join, and upload the certificate.</li>
          <li>UNIVERIN checks your FSSAI number before your account becomes active.</li>
          <li>Tell us immediately if your licence expires or is cancelled.</li>
          <li>Selling food without a valid FSSAI licence is an offence under the Food Safety and Standards Act, 2006.</li>
        </ul>
      </section>
      <section>
        <h2>4. Your menu</h2>
        <ul>
          <li>Give the correct name, price and description of every item, and the ingredients, net weight and expiry date where they apply.</li>
          <li>Do not make false or misleading claims.</li>
          <li>Update your menu as soon as something changes.</li>
          <li>Packed items must follow the FSSAI labelling rules.</li>
        </ul>
      </section>
      <section>
        <h2>5. Food safety</h2>
        <ul>
          <li>Follow the Food Safety and Standards Act, 2006 and the FSSAI regulations.</li>
          <li>Keep your kitchen and storage clean.</li>
          <li>Do not sell adulterated, misbranded or expired food.</li>
          <li>Use only food-grade packing.</li>
        </ul>
      </section>
      <section>
        <h2>6. Responsibility</h2>
        <ul>
          <li>You are solely responsible for the quality and safety of your products.</li>
          <li>You agree to indemnify UNIVERIN for any claims arising from your products.</li>
          <li>False FSSAI information may lead to closing your account and legal action.</li>
        </ul>
        <p>By registering on UNIVERIN, you confirm that you have read, understood and agree to this agreement. Questions: <Mail /></p>
      </section>
    </Policy>
  );
}
