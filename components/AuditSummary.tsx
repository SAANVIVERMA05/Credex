'use client';

import React, { useEffect, useState } from 'react';
import { AuditResult } from '../lib/auditEngine';
import NotifySignup from './NotifySignup';

interface AuditSummaryProps {
  auditResult: AuditResult;
  initialSummary?: string;
  isSharePage?: boolean;
}

export default function AuditSummary({ auditResult, initialSummary, isSharePage = false }: AuditSummaryProps) {
  const [summary, setSummary] = useState(initialSummary || 'Generating your personalized summary...');
  const [isLoading, setIsLoading] = useState(!initialSummary);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialSummary) return;

    async function fetchSummary() {
      setIsLoading(true);
      setError('');
      try {
        const response = await fetch('/api/summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(auditResult),
        });
        const data = await response.json();
        if (data.summary) {
          setSummary(data.summary);
        } else {
          setSummary('This audit report is ready, but we could not generate a personalized summary just now.');
          setError('Unable to generate summary at the moment.');
        }
      } catch (err) {
        console.error(err);
        setSummary('This audit report is ready, but we could not generate a personalized summary just now.');
        setError('Unable to generate summary at the moment.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchSummary();
  }, [auditResult, initialSummary]);

  const highlightClass = auditResult.monthlySavings > 500 ? 'var(--primary)' : auditResult.monthlySavings < 100 ? 'var(--success)' : 'var(--secondary)';

  return (
    <div className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px' }}>
          AI-generated Summary
        </div>
        <h2 style={{ fontSize: '1.55rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
          Your audit’s executive narrative
        </h2>
      </div>

      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ padding: '8px 14px', borderRadius: '999px', background: 'rgba(255,255,255,0.05)', border: `1px solid ${highlightClass}`, color: highlightClass, fontWeight: 700, fontSize: '0.83rem' }}>
          {auditResult.monthlySavings > 500 ? 'High-impact savings' : auditResult.monthlySavings < 100 ? 'Efficient spend profile' : 'Solid optimization potential'}
        </span>
      </div>

      <div style={{ minHeight: '120px', color: 'var(--foreground)', fontSize: '0.98rem', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
        {isLoading ? 'Preparing your AI-powered summary…' : summary}
      </div>

      {!isSharePage && (
        <NotifySignup auditId={auditResult.id} companyName={auditResult.companyName} teamSize={auditResult.teamSize} />
      )}

      {auditResult.monthlySavings > 500 ? (
        <div className="glass-panel" style={{ padding: '20px', border: '1px solid rgba(139,92,246,0.25)' }}>
          <div style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '10px' }}>Capture more value with Credex</div>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '16px' }}>
            This audit surfaces strong savings potential. Credex is the fastest way to prioritize and operationalize those opportunities, so you can convert estimates into recurring spend reductions.
          </p>
          <a href="/" className="btn-premium">Explore Credex</a>
        </div>
      ) : null}

      {error && (
        <div style={{ color: 'var(--warning)', fontSize: '0.9rem' }}>{error}</div>
      )}
    </div>
  );
}
