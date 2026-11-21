import React from 'react';

export default function DeleteAccount() {
  const container = {
    fontFamily: 'Arial, sans-serif',
    maxWidth: 620,
    margin: '40px auto',
    padding: 24,
    color: '#1e293b',
    lineHeight: 1.7,
  };

  const section = {
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    padding: 22,
    marginTop: 24,
  };

  return (
    <main style={container}>
      <div style={{ textAlign: 'center', marginBottom: 30 }}>
        <h1 style={{ color: '#1669ef' }}>UNIVERIN</h1>
        <h2>Account and Data Deletion</h2>
        <p>
          Request deletion of your UNIVERIN account and
          associated personal data.
        </p>
      </div>

      <section style={section}>
        <h3>Option 1: Delete Through the App (Buyers)</h3>
        <ol>
          <li>Open the UNIVERIN mobile app.</li>
          <li>Log in to your buyer account.</li>
          <li>Open the Profile screen.</li>
          <li>Select Delete Account.</li>
          <li>Confirm your decision.</li>
        </ol>
        <p>
          For eligible buyer accounts, confirming deletion
          deactivates the account. The app then attempts to
          log you out automatically.
        </p>
      </section>

      <section style={section}>
        <h3>Option 2: Request Deletion by Email (All Users)</h3>
        <p>
          Buyers, sellers, and delivery partners can request
          account and associated data deletion by emailing:
        </p>
        <p>
          <a href="mailto:contact@univerin.in?subject=Account%20and%20Data%20Deletion%20Request">
            contact@univerin.in
          </a>
        </p>
        <p>
          Include your registered phone number and account
          type (buyer, seller, or delivery partner).
          Our team may contact you to verify account ownership
          before processing your request.
        </p>
      </section>

      <section style={section}>
        <h3>What Happens to Your Data?</h3>
        <p>
          Account deactivation may remove access to your
          account without immediately erasing all associated
          personal information.
        </p>
        <p>
          You may request deletion of remaining associated
          personal information by contacting us at the email
          address above.
        </p>
        <p>
          Depending on your account type and applicable retention
          requirements, information eligible for deletion may include
          your name, contact information, saved addresses, profile
          information, notification tokens, uploaded photographs,
          and identity or business verification documents.
        </p>
        <p>
          Certain order, transaction, financial, refund, settlement,
          and legally required records may be retained where
          necessary to comply with applicable obligations,
          resolve disputes, or prevent fraud.
        </p>
        <p>
          Requests involving outstanding orders, refunds, payments,
          deliveries, or other obligations may require additional
          review before deletion can be completed.
        </p>
        <p>
          For questions about the status of your deletion request
          or information retained after account deactivation,
          contact contact@univerin.in.
        </p>
      </section>

      <div style={{
        marginTop: 36,
        paddingTop: 22,
        borderTop: '1px solid #e2e8f0',
        textAlign: 'center',
      }}>
        <p>
          Questions about account or data deletion?
          Contact <a href="mailto:contact@univerin.in">
            contact@univerin.in
          </a>.
        </p>
        <p style={{ fontSize: 13, color: '#94a3b8' }}>
          © 2026 UNIVERIN Private Limited
        </p>
      </div>
    </main>
  );
}
