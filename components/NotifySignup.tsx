'use client';

import React, { useState } from 'react';

interface NotifySignupProps {
  auditId: string;
  companyName: string;
  teamSize: number;
}

export default function NotifySignup({ auditId, companyName, teamSize }: NotifySignupProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState(companyName);
  const [team, setTeam] = useState(teamSize);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setStatus('');

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          auditId,
          companyName: company.trim(),
          role: role.trim() || undefined,
          teamSize: team > 0 ? team : undefined,
          website: honeypot,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setStatus(data.message || 'Thanks! Your audit confirmation is on the way.');
        setEmail('');
        setRole('');
      } else {
        setStatus(data.error || 'Unable to capture your request right now.');
      }
    } catch (error) {
      console.error(error);
      setStatus('Unable to capture your request right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '12px' }}>Confirm Your Audit</h3>
      <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '18px' }}>
        Register your email and optional details so Credex can send a confirmation and follow up on high-savings opportunities.
      </p>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px' }}>
        <input
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Company name (optional)"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
        />
        <input
          type="text"
          placeholder="Role / function (optional)"
          value={role}
          onChange={(event) => setRole(event.target.value)}
        />
        <input
          type="number"
          min="1"
          placeholder="Team size (optional)"
          value={team}
          onChange={(event) => setTeam(Number(event.target.value))}
        />
        <input
          type="text"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
          style={{ display: 'none' }}
          tabIndex={-1}
          autoComplete="off"
        />
        <button type="submit" disabled={loading} className="btn-premium" style={{ width: '100%' }}>
          {loading ? 'Registering…' : 'Send Confirmation'}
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
