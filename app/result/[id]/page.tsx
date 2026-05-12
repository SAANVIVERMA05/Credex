import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getAudit } from '../../../lib/db';
import ResultCard from '../../../components/ResultCard';
import SummaryBox from '../../../components/SummaryBox';
import AuditSummary from '../../../components/AuditSummary';
import PDFExportButton from '../../../components/PDFExportButton';
import { generateAuditSummary } from '../../../lib/summary';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const auditResult = await getAudit(id);

  if (!auditResult) {
    return {
      title: 'Credex Audit Report Not Found',
      description: 'This shared Credex audit link could not be found.',
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://credex.example';
  const pageUrl = `${siteUrl.replace(/\/$/, '')}/result/${auditResult.id}`;
  const title = `Credex AI Spend Audit — $${auditResult.monthlySavings.toLocaleString()}/mo savings`;

  return {
    title,
    description: `Shared Credex audit report estimating $${auditResult.annualSavings.toLocaleString()} in annual AI spend savings. Public audit version omits company details.`,
    openGraph: {
      title,
      description: `Shared Credex audit report estimating $${auditResult.annualSavings.toLocaleString()} in annual AI spend savings. Public audit version omits company details.`,
      type: 'article',
      url: pageUrl,
      siteName: 'Credex Audit',
      images: [
        {
          url: `${siteUrl.replace(/\/$/, '')}/og-image.png`,
          width: 1200,
          height: 630,
          alt: 'Credex AI Spend Audit',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: `Shared Credex audit report estimating $${auditResult.annualSavings.toLocaleString()} in annual AI spend savings.`,
    },
  };
}

export default async function ResultPage({ params }: PageProps) {
  const { id } = await params;
  const auditResult = await getAudit(id);
  const summaryText = auditResult ? await generateAuditSummary(auditResult) : '';

  if (!auditResult) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '20px', padding: '24px' }}>
        <div className="glass-panel animate-fade-in" style={{ padding: '40px', maxWidth: '450px', textAlign: 'center' }}>
          <div style={{ 
            width: '64px', 
            height: '64px', 
            borderRadius: '50%', 
            background: 'rgba(239, 68, 68, 0.1)', 
            border: '1px solid var(--danger)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            margin: '0 auto 20px auto'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2">
              <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '10px' }}>Audit Report Not Found</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '24px' }}>
            The audit URL is invalid, or the report has expired. Create a new audit to generate a fresh optimization report.
          </p>
          <Link href="/" className="btn-premium" style={{ display: 'inline-flex', width: '100%' }}>
            Create New Audit
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navigation */}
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
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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
          </Link>
          <div>
            <Link href="/" className="btn-premium" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
              Run Your Own Audit
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '48px 24px' }}>
        
        {/* Share Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Shared Audit Report • Created {new Date(auditResult.createdAt).toLocaleDateString()}
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em', marginTop: '4px' }}>
              Optimization Report for <span className="text-gradient-primary">Your AI stack</span>
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <PDFExportButton auditId={auditResult.id} />
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              ID: <code style={{ fontFamily: 'var(--font-mono)', color: 'white', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px' }}>{auditResult.id}</code>
            </div>
          </div>
        </div>

        {/* Savings Hero */}
        <div className="glass-panel" style={{ padding: '36px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '20px' }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: '10px' }}>
                  Total Expected Savings
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', alignItems: 'baseline' }}>
                  <div>
                    <div style={{ fontSize: '3rem', fontWeight: 900, lineHeight: 1, color: 'var(--success)' }}>${auditResult.monthlySavings.toLocaleString()}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '6px' }}>/ month</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '2.2rem', fontWeight: 900, lineHeight: 1, color: 'var(--primary)' }}>${auditResult.annualSavings.toLocaleString()}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '6px' }}>/ year</div>
                  </div>
                </div>
              </div>
              <div style={{ flex: '1 1 320px', minWidth: '280px' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.7, marginBottom: '16px' }}>
                  This audit estimates your current AI stack can save ${auditResult.monthlySavings.toLocaleString()} per month by tightening model routing, plan-fit, and prompt architecture.
                </p>
                {auditResult.monthlySavings > 500 ? (
                  <div className="glass-panel" style={{ padding: '18px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
                    <div style={{ fontWeight: 700, marginBottom: '8px' }}>Credex is the way to capture more of that savings.</div>
                    <p style={{ margin: 0, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                      Your savings opportunity is substantial. Credex surfaces the execution plan, so you can convert estimated optimizations into real AI spend reductions faster.
                    </p>
                  </div>
                ) : auditResult.monthlySavings < 100 ? (
                  <div className="glass-panel" style={{ padding: '18px', background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.15)' }}>
                    <div style={{ fontWeight: 700, marginBottom: '8px' }}>You’re spending well.</div>
                    <p style={{ margin: 0, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                      This report found only modest headroom today. We’ll still make sure you are first to know when new optimizations become available for your stack.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* AI Summary */}
        <AuditSummary auditResult={auditResult} initialSummary={summaryText} isSharePage />

        {/* Audit Results Dashboard Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '32px', alignItems: 'start', marginTop: '32px' }}>
          <ResultCard result={auditResult} isSharePage={true} />
          <SummaryBox recommendations={auditResult.recommendations} />
        </div>

      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', padding: '32px 24px', background: 'rgba(2,1,5,0.9)', marginTop: '64px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            © 2026 Credex AI Inc. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '24px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <Link href="/">Back to Landing</Link>
            <a href="#">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
