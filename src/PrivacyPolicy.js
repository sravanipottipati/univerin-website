import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function PrivacyPolicy() {
  const navigate = useNavigate();
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate('/')}>← Back to Home</button>
        <h1 style={styles.title}>Privacy Policy</h1>
        <p style={styles.updated}>Last updated: November 21, 2026</p>
      </div>
      <div style={styles.content}>

        <section style={styles.section}>
          <h2 style={styles.h2}>1. Introduction</h2>
          <p style={styles.p}>Univerin Private Limited ("Univerin", "we", "us", or "our") operates the Univerin mobile application and website (www.univerin.in). This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform.</p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>2. Information We Collect</h2>
          <p style={styles.p}>We collect the following types of information:</p>
          <ul style={styles.ul}>
            <li style={styles.li}><strong>Personal Information:</strong> Name, phone number, email address</li>
            <li style={styles.li}><strong>Location Data:</strong> Precise location to show nearby shops</li>
            <li style={styles.li}><strong>Order History:</strong> Items ordered, delivery addresses, order status</li>
            <li style={styles.li}><strong>Device Information:</strong> Device identifiers and push notification tokens used to deliver notifications.</li>
            <li style={styles.li}><strong>Location Information:</strong> Buyers and vendors may provide location information to find nearby shops, select delivery addresses, or register shop locations. Delivery partners may provide precise location while Online, including when the app is closed or not in use, to support nearby order matching and delivery tracking.</li>
            <li style={styles.li}><strong>Uploaded Images and Documents:</strong> Profile photographs, product images, return-related photos, vendor business documents, and delivery partner identity and verification documents, where applicable.</li>
            <li style={styles.li}><strong>Business and Verification Information:</strong> Vendor shop details, applicable banking and tax information, and delivery partner vehicle, licence, and identity verification information.</li>
            <li style={styles.li}><strong>Payment and Transaction Information:</strong> Order totals, payment status, payment references, refund requests, and settlement-related records.</li>
          </ul>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>3. How We Use Your Information</h2>
          <ul style={styles.ul}>
            <li style={styles.li}>To create and manage your account</li>
            <li style={styles.li}>To process and deliver your orders</li>
            <li style={styles.li}>To send order status notifications</li>
            <li style={styles.li}>To show nearby local shops based on your location</li>
            <li style={styles.li}>To improve our services and user experience</li>
            <li style={styles.li}>To process payments securely</li>
          </ul>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>3A. Background Location for Delivery Partners</h2>
          <p style={styles.p}>
            UNIVERIN collects precise location data from delivery partners
            when they choose to go Online, including when the application
            is closed or not in use. This supports matching delivery partners
            with nearby orders and tracking deliveries.
          </p>
          <p style={styles.p}>
            Background location access requires the delivery partner's
            permission. Delivery partners can switch Offline to stop
            location tracking. Location permissions can also be managed
            through Android device settings.
          </p>
          <p style={styles.p}>
            Location information may be processed by UNIVERIN's servers
            and disclosed to relevant parties when necessary to coordinate
            deliveries. Location collection is not used for advertising.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>4. Data Sharing</h2>
          <p style={styles.p}>We do not sell your personal data. We may share your information with:</p>
          <ul style={styles.ul}>
            <li style={styles.li}><strong>Local Vendors:</strong> Your name, delivery address and phone for order fulfillment</li>
            <li style={styles.li}><strong>Payment Gateway:</strong> Razorpay handles all payment data securely</li>
            <li style={styles.li}><strong>SMS Provider:</strong> Phone numbers used to deliver OTP verification messages.</li>
            <li style={styles.li}><strong>Delivery Partners:</strong> Information needed to complete assigned deliveries, such as delivery addresses and order contact details.</li>
            <li style={styles.li}><strong>Firebase and Google Services:</strong> Authentication, push notification delivery, and related application services, as applicable.</li>
            <li style={styles.li}><strong>Cloudinary:</strong> Storage and processing of uploaded images and documents.</li>
            <li style={styles.li}><strong>Hosting and Infrastructure Providers:</strong> Authorized service providers supporting application hosting, database operations, and related infrastructure.</li>
          </ul>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>5. Data Security</h2>
          <p style={styles.p}>We use security measures designed to protect personal information, including HTTPS for communication with our services. No method of electronic storage or transmission is completely secure.</p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>6. Account and Data Deletion</h2>
          <p style={styles.p}>
            Eligible buyer accounts can be deactivated through the UNIVERIN
            mobile app by opening Profile, selecting Delete Account, and
            confirming the action.
          </p>
          <p style={styles.p}>
            Buyers, sellers, and delivery partners can also request account
            and associated personal data deletion by emailing
            contact@univerin.in. We may verify account ownership before
            processing a request.
          </p>
          <p style={styles.p}>
            Account deactivation does not necessarily erase all associated
            personal information immediately. To request deletion of
            remaining personal information, contact us by email.
          </p>
          <p style={styles.p}>
            For instructions, visit{' '}
            <a href="https://www.univerin.in/delete-account">
              www.univerin.in/delete-account
            </a>.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>7. Data Retention</h2>
          <p style={styles.p}>
            We retain information as needed to provide our services,
            manage accounts and orders, resolve disputes, and meet
            applicable legal and regulatory obligations.
          </p>
          <p style={styles.p}>
            Certain order, transaction, financial, and legally required
            records may be retained after account deactivation or a
            deletion request. Retention depends on the purpose for
            which the information was collected and applicable
            requirements.
          </p>
          <p style={styles.p}>
            You can contact us to ask about the information associated
            with your account and request deletion of eligible data.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>8. Contact Us</h2>
          <p style={styles.p}>For privacy concerns, contact us at:</p>
          <p style={styles.p}><strong>Email:</strong> contact@univerin.in</p>
          <p style={styles.p}><strong>Address:</strong> Univerin Private Limited, 4/11, Sankarapuram, Govindampalli, Obulavaripalle - 516105, Andhra Pradesh, India</p>
        </section>

      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: 800, margin: '0 auto', padding: '20px 24px', fontFamily: 'sans-serif', color: '#111' },
  header: { borderBottom: '2px solid #1669ef', paddingBottom: 20, marginBottom: 30 },
  backBtn: { background: 'none', border: '1px solid #1669ef', color: '#1669ef', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', marginBottom: 16, fontSize: 14 },
  title: { fontSize: 32, fontWeight: 800, color: '#111', margin: '0 0 8px 0' },
  updated: { color: '#888', fontSize: 14, margin: 0 },
  content: { lineHeight: 1.8 },
  section: { marginBottom: 32 },
  h2: { fontSize: 20, fontWeight: 700, color: '#1669ef', marginBottom: 12 },
  p: { fontSize: 15, color: '#444', marginBottom: 12 },
  ul: { paddingLeft: 20 },
  li: { fontSize: 15, color: '#444', marginBottom: 8 },
};
