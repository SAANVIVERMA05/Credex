'use client';

import React, { useState } from 'react';
import { AuditResult } from '../lib/auditEngine';

interface ResultCardProps {
  result: AuditResult;
  isSharePage?: boolean;
}

export default function ResultCard({ result, isSharePage = false }: ResultCardProps) {
  const [saving, setSaving] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [email, setEmail] = useState('');
  const [emailSending, setEmailSending] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  const title = isSharePage ? 'Shared AI Spend Audit' : `${result.companyName} Cost Audit`;

  const handleSaveAndShare = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result),
      });
      const data = await res.json() as { success: boolean; id: string };
      if (data.success) {
        const url = `${window.location.origin}/result/${data.id}`;
        setShareUrl(url);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setEmailSending(true);
    setEmailSuccess('');
    try {
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, auditId: result.id }),
      });
      const data = await res.json() as { success: boolean; message: string };
      if (data.success) {
        setEmailSuccess(data.message);
        setEmail('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setEmailSending(false);
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '32px', position: 'relative', overflow: 'hidden' }}>
      <div className="glow-spotlight" style={{ bottom: '-40px', left: '-40px' }}></div>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.1em' }}>
            Audit Result Generated
          </span>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '4px', letterSpacing: '-0.02em' }}>
            {title} <span className="text-gradient-primary">Cost Audit</span>
          </h2>
        </div>
        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success)', color: 'var(--success)', padding: '6px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>
          {result.savingsPercentage}% Budget Optimized
        </div>
      </div>

      {/* Hero Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        {/* Monthly Savings */}
        <div style={{ padding: '20px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '14px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Monthly Savings
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--success)', textShadow: '0 0 20px var(--success-glow)' }}>
            ${result.monthlySavings.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            per month saved
          </div>
        </div>

        {/* Annual Savings */}
        <div style={{ padding: '20px', background: 'rgba(139, 92, 246, 0.02)', border: '1px solid var(--primary-glow)', borderRadius: '14px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Annualized Runway
          </div>
          <div className="text-gradient-glow" style={{ fontSize: '2.2rem', fontWeight: 800 }}>
            ${result.annualSavings.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            reclaimed cash flow
          </div>
        </div>

        {/* Cost Comparison */}
        <div style={{ padding: '20px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '14px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Current Spend:</span>
            <span style={{ fontWeight: 600, color: 'var(--danger)' }}>${result.currentSpend.toLocaleString()}/mo</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Optimized Spend:</span>
            <span style={{ fontWeight: 600, color: 'var(--success)' }}>${result.optimizedSpend.toLocaleString()}/mo</span>
          </div>
          {/* Progress Bar */}
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', marginTop: '6px', overflow: 'hidden', display: 'flex' }}>
            <div style={{ width: `${result.savingsPercentage}%`, background: 'var(--success)' }}></div>
            <div style={{ width: `${100 - result.savingsPercentage}%`, background: 'rgba(239, 68, 68, 0.6)' }}></div>
          </div>
        </div>

        {/* Benchmark Comparison */}
        <div style={{ padding: '20px', background: 'rgba(59, 130, 246, 0.02)', border: '1px solid rgba(59, 130, 246, 0.15)', borderRadius: '14px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Industry Benchmark
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '4px' }}>
            ${result.benchmark.spendPerDeveloper}/dev
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
            Your AI spend per developer
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Companies your size average ${result.benchmark.industryAverage}/dev ({result.benchmark.comparison})
          </div>
        </div>
      </div>

      {/* Model Breakdown Chart & List */}
      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '14px' }}>Model Optimization Impact</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {result.modelBreakdown.map((item) => {
            const savingsPercent = item.currentCost > 0 ? Math.round(((item.currentCost - item.optimizedCost) / item.currentCost) * 100) : 0;
            return (
              <div key={item.modelId} style={{ padding: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.name}</span>
                  {savingsPercent > 0 && (
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--success)' }}>
                      Save {savingsPercent}%
                    </span>
                  )}
                </div>
                {/* Cost bars comparison */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '60px', color: 'var(--text-muted)' }}>Current:</span>
                    <div style={{ flex: 1, background: 'rgba(255,255,255,0.04)', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>
                      <div style={{ background: 'var(--danger)', height: '100%', width: '100%' }}></div>
                    </div>
                    <span style={{ width: '60px', textAlign: 'right', fontWeight: 500 }}>${item.currentCost}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '60px', color: 'var(--text-muted)' }}>Optimized:</span>
                    <div style={{ flex: 1, background: 'rgba(255,255,255,0.04)', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>
                      <div style={{ background: 'var(--success)', height: '100%', width: `${item.currentCost > 0 ? (item.optimizedCost / item.currentCost) * 100 : 0}%` }}></div>
                    </div>
                    <span style={{ width: '60px', textAlign: 'right', fontWeight: 500 }}>${item.optimizedCost}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '14px' }}>Tool Plan Audit</h3>
        {result.toolAssessments.length === 0 ? (
          <div style={{ padding: '20px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '14px', color: 'var(--text-muted)' }}>
            No active tool profiles were provided. Add your active tools to see plan-fit recommendations.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {result.toolAssessments.map((assessment) => (
              <div key={assessment.toolId} style={{ padding: '18px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '10px' }}>
                  <div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>{assessment.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{assessment.plan} • {assessment.seats} seat{assessment.seats === 1 ? '' : 's'}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: assessment.isRightSized ? 'var(--success)' : 'var(--warning)' }}>
                      {assessment.isRightSized ? 'Right-sized' : 'Review Plan'}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>${assessment.monthlySpend.toLocaleString()} / mo</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    <span>Current spend</span>
                    <span>${assessment.monthlySpend.toLocaleString()} / mo</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: assessment.estimatedSavings > 0 ? 'var(--success)' : 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 600 }}>
                    <span>Potential savings</span>
                    <span>{assessment.estimatedSavings > 0 ? `+ $${assessment.estimatedSavings.toLocaleString()} / mo` : 'Aligned'}</span>
                  </div>
                </div>

                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6', margin: 0 }}>{assessment.recommendation}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Share Actions */}
      {!isSharePage && (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '24px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '14px' }}>Save & Collaborate</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {!shareUrl ? (
              <button 
                onClick={handleSaveAndShare} 
                disabled={saving} 
                className="btn-premium"
                style={{ width: '100%' }}
              >
                {saving ? 'Creating Shareable Page...' : 'Generate Permanent Share Link'}
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  value={shareUrl} 
                  readOnly 
                  style={{ flex: 1, background: 'rgba(255,255,255,0.05)' }}
                />
                <button onClick={handleCopyLink} className="btn-secondary">
                  {copySuccess ? 'Copied!' : 'Copy'}
                </button>
              </div>
            )}

            {/* Email Form */}
            <form onSubmit={handleSendEmail} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  placeholder="Enter colleague's email to send report" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button type="submit" disabled={emailSending} className="btn-secondary">
                  {emailSending ? 'Sending...' : 'Email Report'}
                </button>
              </div>
              {emailSuccess && (
                <div style={{ color: 'var(--success)', fontSize: '0.8rem', fontWeight: 500 }}>
                  {emailSuccess}
                </div>
              )}
            </form>

            {/* Referral Program */}
            <div style={{ padding: '16px', background: 'rgba(16, 185, 129, 0.02)', border: '1px solid rgba(16, 185, 129, 0.15)', borderRadius: '12px' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px', color: 'var(--success)' }}>
                Share & Earn Perks 🎁
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Share your audit with colleagues. When they run their own audit, both parties get priority support access.
              </p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="text" 
                  value={`https://credex.example?ref=${result.id}`} 
                  readOnly 
                  style={{ flex: 1, fontSize: '0.8rem', background: 'rgba(255,255,255,0.05)' }}
                />
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(`https://credex.example?ref=${result.id}`);
                    setCopySuccess(true);
                    setTimeout(() => setCopySuccess(false), 2000);
                  }} 
                  className="btn-secondary"
                  style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                >
                  {copySuccess ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
