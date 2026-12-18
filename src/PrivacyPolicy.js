import React from 'react';
import Policy, { Mail } from './Policy';

export default function PrivacyPolicy() {
  return (
    <Policy title="Privacy policy" updated="December 17, 2026">


        <section>
          <h2>1. Introduction</h2>
          <p>Univerin Private Limited ("Univerin", "we", "us", or "our") operates the Univerin mobile application and website (www.univerin.in). This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform.</p>
        </section>

        <section>
          <h2>2. Information We Collect</h2>
          <p>We collect the following types of information:</p>
          <ul>
            <li><strong>Personal Information:</strong> Name, phone number, email address</li>
            <li><strong>Location Data:</strong> Precise location to show nearby shops</li>
            <li><strong>Order History:</strong> Items ordered, delivery addresses, order status</li>
            <li><strong>Device Information:</strong> Device identifiers and push notification tokens used to deliver notifications.</li>
            <li><strong>Location Information:</strong> Buyers and vendors may provide location information to find nearby shops, select delivery addresses, or register shop locations. Delivery partners may provide precise location while Online, including when the app is closed or not in use, to support nearby order matching and delivery tracking.</li>
            <li><strong>Uploaded Images and Documents:</strong> Profile photographs, product images, return-related photos, vendor business documents, and delivery partner identity and verification documents, where applicable.</li>
            <li><strong>Business and Verification Information:</strong> Vendor shop details, applicable banking and tax information, and delivery partner vehicle, licence, and identity verification information.</li>
            <li><strong>Payment and Transaction Information:</strong> Order totals, payment status, payment references, refund requests, and settlement-related records.</li>
          </ul>
        </section>

        <section>
          <h2>3. How We Use Your Information</h2>
          <ul>
            <li>To create and manage your account</li>
            <li>To process and deliver your orders</li>
            <li>To send order status notifications</li>
            <li>To show nearby local shops based on your location</li>
            <li>To improve our services and user experience</li>
            <li>To process payments securely</li>
          </ul>
        </section>

        <section>
          <h2>3A. Background Location for Delivery Partners</h2>
          <p>
            UNIVERIN collects precise location data from delivery partners
            when they choose to go Online, including when the application
            is closed or not in use. This supports matching delivery partners
            with nearby orders and tracking deliveries.
          </p>
          <p>
            Background location access requires the delivery partner's
            permission. Delivery partners can switch Offline to stop
            location tracking. Location permissions can also be managed
            through Android device settings.
          </p>
          <p>
            Location information may be processed by UNIVERIN's servers
            and disclosed to relevant parties when necessary to coordinate
            deliveries. Location collection is not used for advertising.
          </p>
        </section>

        <section>
          <h2>4. Data Sharing</h2>
          <p>We do not sell your personal data. We may share your information with:</p>
          <ul>
            <li><strong>Local Vendors:</strong> Your name, delivery address and phone for order fulfillment</li>
            <li><strong>Payment Gateway:</strong> Razorpay handles all payment data securely</li>
            <li><strong>SMS Provider:</strong> Phone numbers used to deliver OTP verification messages.</li>
            <li><strong>Delivery Partners:</strong> Information needed to complete assigned deliveries, such as delivery addresses and order contact details.</li>
            <li><strong>Firebase and Google Services:</strong> Authentication, push notification delivery, and related application services, as applicable.</li>
            <li><strong>Cloudinary:</strong> Storage and processing of uploaded images and documents.</li>
            <li><strong>Hosting and Infrastructure Providers:</strong> Authorized service providers supporting application hosting, database operations, and related infrastructure.</li>
          </ul>
        </section>

        <section>
          <h2>5. Data Security</h2>
          <p>We use security measures designed to protect personal information, including HTTPS for communication with our services. No method of electronic storage or transmission is completely secure.</p>
        </section>

        <section>
          <h2>6. Account and Data Deletion</h2>
          <p>
            Eligible buyer accounts can be deactivated through the UNIVERIN
            mobile app by opening Profile, selecting Delete Account, and
            confirming the action.
          </p>
          <p>
            Buyers, sellers, and delivery partners can also request account
            and associated personal data deletion by emailing
            <Mail />. We may verify account ownership before
            processing a request.
          </p>
          <p>
            Account deactivation does not necessarily erase all associated
            personal information immediately. To request deletion of
            remaining personal information, contact us by email.
          </p>
          <p>
            For instructions, visit{' '}
            <a href="https://www.univerin.in/delete-account">
              www.univerin.in/delete-account
            </a>.
          </p>
        </section>

        <section>
          <h2>7. Data Retention</h2>
          <p>
            We retain information as needed to provide our services,
            manage accounts and orders, resolve disputes, and meet
            applicable legal and regulatory obligations.
          </p>
          <p>
            Certain order, transaction, financial, and legally required
            records may be retained after account deactivation or a
            deletion request. Retention depends on the purpose for
            which the information was collected and applicable
            requirements.
          </p>
          <p>
            You can contact us to ask about the information associated
            with your account and request deletion of eligible data.
          </p>
        </section>

        <section>
          <h2>8. Contact Us</h2>
          <p>For privacy concerns, contact us at:</p>
          <p><strong>Email:</strong> <Mail /></p>
          <p><strong>Address:</strong> Univerin Private Limited, 4/11, Sankarapuram, Govindampalli, Obulavaripalle - 516105, Andhra Pradesh, India</p>
        </section>

    </Policy>
  );
}
