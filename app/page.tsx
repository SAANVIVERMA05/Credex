'use client';

import React, { useState } from 'react';
import SpendForm from '../components/SpendForm';
import ResultCard from '../components/ResultCard';
import SummaryBox from '../components/SummaryBox';
import AuditSummary from '../components/AuditSummary';
import { AuditResult } from '../lib/auditEngine';

export default function Home() {
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);

  const handleAuditComplete = (result: AuditResult) => {
    setAuditResult(result);
  };

  const handleReset = () => {
    setAuditResult(null);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Banner / Navigation */}
      <header style={{ 
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)', 
        backdropFilter: 'blur(10px)', 
        position: 'sticky', 
        top: 0, 
        zIndex: 100, 
        background: 'rgba(3, 2, 9, 0.7)' 
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto', 
          padding: '16px 24px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ 
              width: '32px', 
              height: '32px', 
              borderRadius: '8px', 
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1rem',
              color: 'white'
            }}>
              Φ
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>
              Credex <span className="text-gradient-primary">Audit</span>
            </span>
          </div>
          <div>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-secondary" 
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              Enterprise Integration
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '48px 24px' }}>
        
        {/* Hero Section */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <h1 className="text-gradient-glow" style={{ fontSize: '3rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '16px', lineHeight: '1.15' }}>
            AI Spend & Token Audits
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.15rem', maxWidth: '640px', margin: '0 auto', lineHeight: '1.6' }}>
            Stop overpaying for high-end LLM models. Analyze your model routing, system prompt structures, and vector pipeline databases to slash monthly token bills by up to 80%.
          </p>
        </div>

        {/* Dashboard Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: auditResult ? '1fr' : 'repeat(auto-fit, minmax(340px, 1fr))', gap: '32px', alignItems: 'start' }}>
          
          {!auditResult ? (
            <>
              {/* Left Column: Input Form */}
              <SpendForm onAuditComplete={handleAuditComplete} />

              {/* Right Column: Visual Preview */}
              <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', minHeight: '400px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '20px' }}>
                <div style={{ 
                  width: '80px', 
                  height: '80px', 
                  borderRadius: '50%', 
                  background: 'rgba(139, 92, 246, 0.05)', 
                  border: '1px dashed var(--primary)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  marginBottom: '10px'
                }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="1.5">
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                  </svg>
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Awaiting Configurations</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '300px', lineHeight: '1.5' }}>
                  Fill out your LLM model breakdown and workload complexity in the configuration editor to compute cost optimizations.
                </p>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', width: '100%' }}>
              {/* Back / Reset Action */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button onClick={handleReset} className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                  Reconfigure Profile
                </button>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Audit computed successfully
                </span>
              </div>

              {/* Results Presentation Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '32px', alignItems: 'start' }}>
                <ResultCard result={auditResult} />
                <SummaryBox recommendations={auditResult.recommendations} />
              </div>
              <div style={{ marginTop: '32px' }}>
                <AuditSummary auditResult={auditResult} />
              </div>
            </div>
          )}

        </div>

      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', padding: '32px 24px', background: 'rgba(2,1,5,0.9)', marginTop: '64px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            © 2026 Credex AI Inc. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '24px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Use</a>
            <a href="#">Support Portal</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
