import React from 'react';
import Policy, { Mail } from './Policy';

export default function TermsAndConditions() {
  return (
    <Policy title="Terms and conditions" updated="December 17, 2026">


        <section>
          <h2>1. Acceptance of Terms</h2>
          <p>By using the Univerin app or website, you agree to these Terms and Conditions. If you do not agree, please do not use our services.</p>
        </section>

        <section>
          <h2>2. About Univerin</h2>
          <p>UNIVERIN is a product of Univerin Private Limited. It is a hyperlocal marketplace that connects buyers with local shops in their neighborhood. We facilitate orders between buyers and vendors but are not responsible for the products sold by vendors.</p>
        </section>

        <section>
          <h2>3. User Accounts</h2>
          <ul>
            <li>You must provide accurate information when creating an account</li>
            <li>You are responsible for maintaining the security of your account</li>
            <li>You must be at least 18 years old to use our services</li>
            <li>One person may only have one account</li>
          </ul>
        </section>

        <section>
          <h2>4. Orders and Payments</h2>
          <ul>
            <li>Orders are subject to vendor availability and acceptance</li>
            <li>Prices are set by vendors and may vary</li>
            <li>Payment can be made via Cash on Delivery or Online Payment</li>
            <li>Platform fee and delivery charges apply as shown at checkout</li>
            <li>Applicable taxes on platform and delivery fees are calculated according to relevant tax requirements and displayed where applicable</li>
          </ul>
        </section>

        <section>
          <h2>5. Delivery</h2>
          <ul>
            <li>Delivery time is estimated and may vary based on vendor and distance</li>
            <li>Delivery is available within the vendor's delivery radius</li>
            <li>You must provide accurate delivery address</li>
          </ul>
        </section>

        <section>
          <h2>6. Vendor Terms</h2>
          <ul>
            <li>Vendors must provide accurate product information and pricing</li>
            <li>Vendors are responsible for the quality of their products</li>
            <li>What UNIVERIN earns from each order is explained in the <a href="/seller-agreement">Seller agreement</a></li>
            <li>Vendor settlements are processed according to applicable settlement arrangements, transaction verification, and outstanding adjustments</li>
          </ul>
        </section>

        <section>
          <h2>6A. Delivery Partner Terms</h2>
          <ul>
            <li>Delivery partners must provide accurate identity, vehicle, and contact information where required.</li>
            <li>Delivery partners are responsible for handling assigned orders carefully and following applicable delivery instructions.</li>
            <li>Delivery partners must comply with applicable traffic, licensing, and safety requirements.</li>
            <li>When a delivery partner chooses to go Online, location information may be collected, including in the background, for nearby order matching and delivery tracking.</li>
            <li>Delivery partners can switch Offline to stop location tracking and may manage location permissions through their device settings.</li>
          </ul>
        </section>

        <section>
          <h2>6B. Refunds, Cancellations and Returns</h2>
          <p>
            Order cancellations, returns, and refunds are subject to
            eligibility requirements and applicable consumer rights.
            Please review our{' '}
            <a href="/refund-policy">Refund & Cancellation Policy</a>
            {' '}for details.
          </p>
        </section>

        <section>
          <h2>6C. Account Deletion and Privacy</h2>
          <p>
            Users may request account deletion, subject to verification
            and applicable data retention requirements.
            Instructions are available on our{' '}
            <a href="/delete-account">Account Deletion page</a>.
            Information about personal data is provided in our{' '}
            <a href="/privacy-policy">Privacy Policy</a>.
          </p>
        </section>

        <section>
          <h2>7. Prohibited Activities</h2>
          <ul>
            <li>Fraudulent orders or payments</li>
            <li>Misuse of the platform</li>
            <li>Selling prohibited or illegal items</li>
            <li>Creating fake reviews or ratings</li>
          </ul>
        </section>

        <section>
          <h2>8. Contact Us</h2>
          <p><strong>Email:</strong> <Mail /></p>
          <p><strong>Address:</strong> Univerin Private Limited, 4/11, Sankarapuram, Govindampalli, Obulavaripalle - 516105, Andhra Pradesh, India</p>
          <p><strong>GSTIN:</strong> 37AADCU8846J1ZP</p>
        </section>

    </Policy>
  );
}
