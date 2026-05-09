'use client';

import React, { useState } from 'react';

interface NotifySignupProps {
  auditId: string;
}

export default function NotifySignup({ auditId }: NotifySignupProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setStatus('');

    try {
      const response = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, auditId }),
      });

      const data = await response.json();
      if (data.success) {
        setStatus(`Thanks! We'll notify you when new optimizations apply to your stack.`);
        setEmail('');
      } else {
        setStatus(data.error || 'Unable to register your interest right now.');
      }
    } catch (error) {
      console.error(error);
      setStatus('Unable to register your interest right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '12px' }}>Notify Me</h3>
      <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '18px' }}>
        Capture the lead by registering your email and get alerted when new AI spend optimizations apply to your stack.
      </p>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px' }}>
        <input
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit" disabled={loading} className="btn-premium" style={{ width: '100%' }}>
          {loading ? 'Registering…' : 'Notify Me'}
        </button>
      </form>
      {status && (
        <div style={{ marginTop: '14px', color: 'var(--success)', fontSize: '0.9rem', lineHeight: 1.5 }}>
          {status}
        </div>
      )}
    </div>
  );
}
