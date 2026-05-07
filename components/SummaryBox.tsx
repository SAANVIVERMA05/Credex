'use client';

import React, { useState } from 'react';
import { AuditRecommendation } from '../lib/auditEngine';

interface SummaryBoxProps {
  recommendations: AuditRecommendation[];
}

export default function SummaryBox({ recommendations }: SummaryBoxProps) {
  const [activeSnippetId, setActiveSnippetId] = useState<string | null>(null);

  const toggleSnippet = (id: string) => {
    setActiveSnippetId(activeSnippetId === id ? null : id);
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'model_swap': return '#8b5cf6';
      case 'prompt_caching': return '#10b981';
      case 'llmops': return '#3b82f6';
      case 'vector_db': return '#d946ef';
      default: return '#94a3b8';
    }
  };

  if (recommendations.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
        No recommendations computed. Adjust your AI spend profile to analyze optimizations.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.01em' }}>
        Priority <span className="text-gradient-primary">Audit Recommendations</span>
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {recommendations.map((rec) => {
          const isSnippetActive = activeSnippetId === rec.id;
          const catColor = getCategoryColor(rec.category);

          return (
            <div 
              key={rec.id} 
              className="glass-panel" 
              style={{ 
                padding: '24px', 
                borderLeft: `4px solid ${catColor}`,
                transition: 'all 0.2s ease',
              }}
            >
              {/* Header Info */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span 
                      style={{ 
                        fontSize: '0.7rem', 
                        fontWeight: 700, 
                        textTransform: 'uppercase', 
                        padding: '2px 8px', 
                        borderRadius: '4px', 
                        background: `${catColor}22`, 
                        color: catColor,
                        border: `1px solid ${catColor}44`,
                      }}
                    >
                      {rec.category.replace('_', ' ')}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Effort: <strong style={{ color: rec.effort === 'Low' ? 'var(--success)' : rec.effort === 'Medium' ? 'var(--warning)' : 'var(--danger)' }}>{rec.effort}</strong>
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      • Impact: <strong style={{ color: 'var(--foreground)' }}>{rec.impact}</strong>
                    </span>
                  </div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>{rec.title}</h4>
                </div>
                
                {/* Savings amount */}
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--success)' }}>
                    +${rec.monthlySavings.toLocaleString()}/mo
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Save {rec.savingsPercentage}% on this
                  </div>
                </div>
              </div>

              {/* Description */}
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: rec.implementationSnippet ? '16px' : '0' }}>
                {rec.description}
              </p>

              {/* Implementation Code Toggle */}
              {rec.implementationSnippet && (
                <div>
                  <button 
                    onClick={() => toggleSnippet(rec.id)}
                    className="btn-secondary"
                    style={{ 
                      padding: '6px 12px', 
                      fontSize: '0.8rem', 
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <span>{isSnippetActive ? 'Hide Code Implementation' : 'View Code Implementation'}</span>
                    <svg 
                      width="12" 
                      height="12" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      style={{ 
                        transform: isSnippetActive ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease'
                      }}
                    >
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </button>

                  {isSnippetActive && (
                    <div 
                      style={{ 
                        marginTop: '12px', 
                        padding: '16px', 
                        background: '#010103', 
                        border: '1px solid rgba(255,255,255,0.05)', 
                        borderRadius: '8px',
                        overflowX: 'auto',
                      }}
                    >
                      <pre style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#a78bfa', lineHeight: '1.5' }}>
                        <code>{rec.implementationSnippet}</code>
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
