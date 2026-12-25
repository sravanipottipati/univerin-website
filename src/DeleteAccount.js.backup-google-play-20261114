import React, { useState } from 'react';

const API = 'https://api.univerin.in/api/users';

export default function DeleteAccount() {
  const [step, setStep] = useState('email-only');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [deletionRequestId, setDeletionRequestId] = useState('');

  const request = async (endpoint, body, accessToken = '') => {
    const response = await fetch(`${API}/${endpoint}/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || data.detail || 'Request failed. Please try again.');
    }

    return data;
  };

  const sendOTP = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^[0-9]{10}$/.test(phone)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    setLoading(true);

    try {
      await request('send-login-otp', { phone_number: phone });
      setStep('otp');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^[0-9]{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    setLoading(true);

    try {
      const data = await request('verify-login-otp', {
        phone_number: phone,
        otp,
      });

      const accessToken = data.tokens?.access;

      if (!accessToken) {
        throw new Error('Authentication token was not received.');
      }

      setToken(accessToken);
      setOtp('');
      setStep('confirm');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const submitDeletionRequest = async () => {
    setError('');

    if (!confirmed || !token) return;

    setLoading(true);

    try {
      const data = await request('delete-account-request', {}, token);
      setDeletionRequestId(data.request_id || '');
      setToken('');
      setOtp('');
      setStep('success');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '14px',
    borderRadius: 10,
    border: '1px solid #cbd5e1',
    fontSize: 16,
    boxSizing: 'border-box',
    marginTop: 8,
  };

  const buttonStyle = {
    width: '100%',
    padding: '15px',
    border: 'none',
    borderRadius: 10,
    background: '#1669ef',
    color: '#fff',
    fontSize: 16,
    fontWeight: 700,
    cursor: loading ? 'wait' : 'pointer',
    marginTop: 20,
  };

  return (
    <main style={{
      fontFamily: 'Arial, sans-serif',
      maxWidth: 560,
      margin: '40px auto',
      padding: '24px',
      color: '#1e293b',
    }}>
      <div style={{ textAlign: 'center', marginBottom: 30 }}>
        <h1 style={{ color: '#1669ef' }}>UNIVERIN</h1>
        <h2>Account Deletion</h2>
        <p style={{ color: '#64748b' }}>
          Request deletion of your UNIVERIN account and associated personal data.
        </p>
      </div>

      {error && (
        <div role="alert" style={{
          background: '#fef2f2',
          color: '#b91c1c',
          padding: 14,
          borderRadius: 10,
          marginBottom: 20,
        }}>
          {error}
        </div>
      )}

      {step === 'phone' && (
        <form onSubmit={sendOTP}>
          <h3>Verify your phone number</h3>
          <p>Enter the mobile number registered with your UNIVERIN account.</p>

          <label htmlFor="phone">Registered Phone Number</label>
          <input
            id="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            placeholder="10-digit mobile number"
            style={inputStyle}
            required
          />

          <button type="submit" disabled={loading} style={buttonStyle}>
            {loading ? 'Sending OTP...' : 'Send Verification OTP'}
          </button>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={verifyOTP}>
          <h3>Verify OTP</h3>
          <p>Enter the 6-digit OTP sent to your registered mobile number.</p>

          <label htmlFor="otp">Verification Code</label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="Enter 6-digit OTP"
            style={inputStyle}
            required
          />

          <button type="submit" disabled={loading} style={buttonStyle}>
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>

          <button
            type="button"
            onClick={() => {
              setOtp('');
              setError('');
              setStep('phone');
            }}
            style={{
              ...buttonStyle,
              background: '#e2e8f0',
              color: '#334155',
            }}
          >
            Change Phone Number
          </button>
        </form>
      )}

      {step === 'confirm' && (
        <div>
          <h3>Confirm Account Deletion Request</h3>

          <div style={{
            background: '#fff7ed',
            padding: 20,
            borderRadius: 12,
            marginTop: 20,
          }}>
            <p><strong>Important information</strong></p>
            <p>
              Your account deletion request will be submitted for review.
              Your account will remain active while the request is pending.
            </p>
            <p>
              Account and associated personal data will be reviewed for deletion.
              Certain transaction, financial, or legally required records
              may need to be retained in accordance with applicable requirements.
            </p>
          </div>

          <label style={{
            display: 'flex',
            gap: 10,
            marginTop: 24,
            alignItems: 'flex-start',
          }}>
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            I understand and confirm that I want to request deletion of my account and associated data.
          </label>

          <button
            type="button"
            onClick={submitDeletionRequest}
            disabled={!confirmed || loading}
            style={{
              ...buttonStyle,
              background: '#dc2626',
              opacity: !confirmed || loading ? 0.5 : 1,
            }}
          >
            {loading ? 'Submitting...' : 'Submit Deletion Request'}
          </button>
        </div>
      )}

      {step === 'success' && (
        <div style={{ textAlign: 'center', padding: 24 }}>
          <div style={{ fontSize: 52 }}>✓</div>
          <h2 style={{ color: '#16a34a' }}>Deletion Request Submitted</h2>
          <p>
            Your account deletion request has been submitted successfully.
          </p>
          {deletionRequestId && (
            <p style={{
              padding: 12,
              background: '#f1f5f9',
              borderRadius: 8,
              overflowWrap: 'anywhere',
            }}>
              <strong>Request ID:</strong> {deletionRequestId}
            </p>
          )}
          <p>
            Your account remains active while your request is reviewed.
            Eligible personal data will be processed for deletion,
            subject to applicable retention requirements.
          </p>
        </div>
      )}

      <div style={{
        marginTop: 36,
        paddingTop: 22,
        borderTop: '1px solid #e2e8f0',
        textAlign: 'center',
      }}>
        <p>
          To request deletion of your UNIVERIN account and associated
          personal data, email us using the address below. Include your
          registered phone number and whether your account is a buyer,
          seller, or delivery partner. Our team will contact you to
          verify account ownership and review your request. Certain
          transaction, financial, or legally required records may be retained.
        </p>
        <a href="mailto:contact@univerin.in?subject=Account%20and%20Data%20Deletion%20Request">
          contact@univerin.in
        </a>
        <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 24 }}>
          © 2026 UNIVERIN Private Limited
        </p>
      </div>
    </main>
  );
}
