import React from 'react';
import Policy, { Mail } from './Policy';

export default function DeleteAccount() {
  return (
    <Policy title="Delete your UNIVERIN account" lead="Request deletion of your UNIVERIN account and associated personal data.">
      <section>
        <h2>Option 1: Delete Through the App (Buyers)</h2>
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

      <section>
        <h2>Option 2: Request Deletion by Email (All Users)</h2>
        <p>
          Buyers, sellers, and delivery partners can request
          account and associated data deletion by emailing:
        </p>
        <p>
          <a href="mailto:support@univerin.in?subject=Account%20and%20Data%20Deletion%20Request">
            support@univerin.in
          </a>
        </p>
        <p>
          Include your registered phone number and account
          type (buyer, seller, or delivery partner).
          Our team may contact you to verify account ownership
          before processing your request.
        </p>
      </section>

      <section>
        <h2>What Happens to Your Data?</h2>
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
          contact <Mail />.
        </p>
      </section>
    </Policy>
  );
}
