'use client';

import React, { useEffect, useState } from 'react';
import { AuditInput, AuditResult } from '../lib/auditEngine';
import { PRICING_DATA, TOOL_PLAN_DATA, ToolProfile } from '../lib/pricingData';

interface SpendFormProps {
  onAuditComplete: (result: AuditResult) => void;
}

const TOOL_IDS: ToolProfile[] = [
  { id: 'cursor', plan: 'hobby', monthlySpend: 0, seats: 1, useCase: 'mixed', active: false },
  { id: 'github-copilot', plan: 'individual', monthlySpend: 0, seats: 1, useCase: 'coding', active: false },
  { id: 'claude', plan: 'free', monthlySpend: 0, seats: 1, useCase: 'mixed', active: false },
  { id: 'chatgpt', plan: 'plus', monthlySpend: 0, seats: 1, useCase: 'mixed', active: false },
  { id: 'anthropic-api', plan: 'api-direct', monthlySpend: 0, seats: 0, useCase: 'mixed', active: false },
  { id: 'openai-api', plan: 'api-direct', monthlySpend: 0, seats: 0, useCase: 'mixed', active: false },
  { id: 'gemini', plan: 'pro', monthlySpend: 0, seats: 1, useCase: 'mixed', active: false },
  { id: 'windsurf', plan: 'free', monthlySpend: 0, seats: 1, useCase: 'mixed', active: false },
];

const STORAGE_KEY = 'credex-audit-form-state';

export default function SpendForm({ onAuditComplete }: SpendFormProps) {
  const [companyName, setCompanyName] = useState('');
  const [monthlySpend, setMonthlySpend] = useState<number>(1200);
  const [vectorDbSpend, setVectorDbSpend] = useState<number>(150);
  const [promptCachingAdopted, setPromptCachingAdopted] = useState(false);
  const [hasObservability, setHasObservability] = useState(false);
  const [teamSize, setTeamSize] = useState<number>(3);
  const [primaryUseCase, setPrimaryUseCase] = useState<'coding' | 'writing' | 'data' | 'research' | 'mixed'>('mixed');
  const [tools, setTools] = useState<ToolProfile[]>(TOOL_IDS);
  const [models, setModels] = useState<Record<string, number>>({
    'gpt-4o': 60,
    'claude-3-5-sonnet': 40,
    'gpt-4': 0,
    'gemini-1-5-pro': 0,
    'claude-3-opus': 0,
  });

  const [tasks, setTasks] = useState<Record<string, number>>({
    classification: 25,
    extraction: 25,
    summarization: 20,
    coding: 15,
    reasoning: 10,
    chat: 5,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (parsed.companyName) setCompanyName(parsed.companyName);
      if (parsed.monthlySpend !== undefined) setMonthlySpend(parsed.monthlySpend);
      if (parsed.vectorDbSpend !== undefined) setVectorDbSpend(parsed.vectorDbSpend);
      if (parsed.promptCachingAdopted !== undefined) setPromptCachingAdopted(parsed.promptCachingAdopted);
      if (parsed.hasObservability !== undefined) setHasObservability(parsed.hasObservability);
      if (parsed.teamSize !== undefined) setTeamSize(parsed.teamSize);
      if (parsed.primaryUseCase) setPrimaryUseCase(parsed.primaryUseCase);
      if (parsed.tools) setTools(parsed.tools);
      if (parsed.models) setModels(parsed.models);
      if (parsed.tasks) setTasks(parsed.tasks);
    } catch (error) {
      console.warn('Failed to restore spend form state', error);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      companyName,
      monthlySpend,
      vectorDbSpend,
      promptCachingAdopted,
      hasObservability,
      teamSize,
      primaryUseCase,
      tools,
      models,
      tasks,
    }));
  }, [companyName, monthlySpend, vectorDbSpend, promptCachingAdopted, hasObservability, teamSize, primaryUseCase, tools, models, tasks]);

  const handleModelChange = (modelId: string, val: number) => {
    setModels((prev) => ({ ...prev, [modelId]: val }));
  };

  const handleTaskChange = (taskType: string, val: number) => {
    setTasks((prev) => ({ ...prev, [taskType]: val }));
  };

  const handleToolChange = <K extends keyof ToolProfile>(toolId: string, field: K, value: ToolProfile[K]) => {
    setTools((prev) => prev.map((tool) => tool.id === toolId ? { ...tool, [field]: value } : tool));
  };

  const toolSpendTotal = tools.filter((tool) => tool.active).reduce((sum, tool) => sum + tool.monthlySpend, 0);

  // Helper to auto-balance models to sum to 100%
  const autoBalanceModels = () => {
    const activeModels = Object.entries(models).filter(([_, v]) => v > 0);
    if (activeModels.length === 0) {
      setModels({ 'gpt-4o': 100 });
      return;
    }
    const equalShare = Math.round(100 / activeModels.length);
    const newModels = { ...models };
    Object.keys(newModels).forEach((k) => {
      newModels[k] = models[k] > 0 ? equalShare : 0;
    });
    // Adjust remainder
    const sum = Object.values(newModels).reduce((s, x) => s + x, 0);
    if (sum !== 100 && activeModels.length > 0) {
      newModels[activeModels[0][0]] += 100 - sum;
    }
    setModels(newModels);
  };

  // Helper to auto-balance tasks to sum to 100%
  const autoBalanceTasks = () => {
    const activeTasks = Object.entries(tasks).filter(([_, v]) => v > 0);
    if (activeTasks.length === 0) {
      setTasks({ classification: 100 });
      return;
    }
    const equalShare = Math.round(100 / activeTasks.length);
    const newTasks = { ...tasks };
    Object.keys(newTasks).forEach((k) => {
      newTasks[k] = tasks[k] > 0 ? equalShare : 0;
    });
    const sum = Object.values(newTasks).reduce((s, x) => s + x, 0);
    if (sum !== 100 && activeTasks.length > 0) {
      newTasks[activeTasks[0][0]] += 100 - sum;
    }
    setTasks(newTasks);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!companyName.trim()) {
      setError('Please enter your company or project name.');
      return;
    }

    const modelSum = Object.values(models).reduce((s, x) => s + x, 0);
    if (modelSum !== 100) {
      setError(`Model distribution sums to ${modelSum}%. It must equal 100%. Click "Balance" to auto-distribute.`);
      return;
    }

    const taskSum = Object.values(tasks).reduce((s, x) => s + x, 0);
    if (taskSum !== 100) {
      setError(`Task distribution sums to ${taskSum}%. It must equal 100%. Click "Balance" to auto-distribute.`);
      return;
    }

    setLoading(true);

    const payload: AuditInput = {
      companyName,
      monthlySpend,
      vectorDbSpend,
      promptCachingAdopted,
      hasObservability,
      teamSize,
      primaryUseCase,
      tools: tools.filter(tool => tool.active),
      modelsUsed: Object.entries(models)
        .filter(([_, percentage]) => percentage > 0)
        .map(([modelId, percentage]) => ({ modelId, percentage })),
      taskTypes: Object.entries(tasks)
        .filter(([_, percentage]) => percentage > 0)
        .map(([type, percentage]) => ({ type: type as any, percentage })),
    };

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error('Audit engine failure');
      }

      const data = await res.json() as AuditResult;

      // Persist audit result so leads and share URLs can reference it immediately.
      await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      onAuditComplete(data);
    } catch (err) {
      setError('Failed to compute AI audit. Please check your inputs and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '32px', position: 'relative', overflow: 'hidden' }}>
      <div className="glow-spotlight" style={{ top: '-40px', right: '-40px' }}></div>
      
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px', letterSpacing: '-0.02em' }}>
        Configure Your <span className="text-gradient-primary">AI Spend Profiles</span>
      </h2>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', color: '#fca5a5', padding: '12px 16px', borderRadius: '10px', marginBottom: '20px', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Company & Core Spend */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
              Company / Project Name
            </label>
            <input 
              type="text" 
              placeholder="e.g. Acme SaaS" 
              value={companyName} 
              onChange={e => setCompanyName(e.target.value)} 
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
              Monthly LLM API Spend ($)
            </label>
            <input 
              type="number" 
              min="0" 
              value={monthlySpend} 
              onChange={e => setMonthlySpend(Number(e.target.value))} 
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
              Monthly Vector DB Spend ($)
            </label>
            <input 
              type="number" 
              min="0" 
              value={vectorDbSpend} 
              onChange={e => setVectorDbSpend(Number(e.target.value))} 
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
              Total Team Size
            </label>
            <input 
              type="number" 
              min="1" 
              value={teamSize} 
              onChange={e => setTeamSize(Number(e.target.value))} 
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
              Primary Use Case
            </label>
            <select 
              value={primaryUseCase} 
              onChange={e => setPrimaryUseCase(e.target.value as any)}
            >
              <option value="coding">Coding</option>
              <option value="writing">Writing</option>
              <option value="data">Data</option>
              <option value="research">Research</option>
              <option value="mixed">Mixed</option>
            </select>
          </div>
        </div>

        <div style={{ padding: '24px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Current Tool Inventory</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '6px 0 0' }}>
                Capture each connected tool, plan, seats, and spend for a defensible audit.
              </p>
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
              Active tool spend: ${toolSpendTotal.toLocaleString()}
            </div>
          </div>

          <div style={{ display: 'grid', gap: '16px' }}>
            {tools.map((tool) => {
              const toolMeta = TOOL_PLAN_DATA[tool.id];
              return (
                <div key={tool.id} style={{ display: 'grid', gap: '12px', gridTemplateColumns: '1fr', padding: '18px', borderRadius: '14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>{toolMeta?.name || tool.id}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{toolMeta?.provider}</div>
                    </div>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                      <input
                        type="checkbox"
                        checked={tool.active}
                        onChange={(e) => handleToolChange(tool.id, 'active', e.target.checked)}
                      />
                      Active
                    </label>
                  </div>

                  <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                        Plan
                      </label>
                      <select
                        value={tool.plan}
                        onChange={(e) => handleToolChange(tool.id, 'plan', e.target.value as string)}
                      >
                        {Object.entries(toolMeta?.plans || {}).map(([planId, plan]) => (
                          <option key={planId} value={planId}>{plan.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                        Monthly Spend ($)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={tool.monthlySpend}
                        onChange={(e) => handleToolChange(tool.id, 'monthlySpend', Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                        Seats
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={tool.seats}
                        onChange={(e) => handleToolChange(tool.id, 'seats', Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                        Use Case
                      </label>
                      <select
                        value={tool.useCase}
                        onChange={(e) => handleToolChange(tool.id, 'useCase', e.target.value as any)}
                      >
                        <option value="coding">Coding</option>
                        <option value="writing">Writing</option>
                        <option value="data">Data</option>
                        <option value="research">Research</option>
                        <option value="mixed">Mixed</option>
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Model Usage Breakdown */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Model Allocation (%)</h3>
            <button type="button" onClick={autoBalanceModels} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}>
              Balance to 100%
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(255,255,255,0.01)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
            {Object.keys(models).map((modelId) => {
              const info = PRICING_DATA[modelId];
              return (
                <div key={modelId} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ fontWeight: 500 }}>{info?.name || modelId} <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({info?.provider})</span></span>
                    <span style={{ fontWeight: 600, color: models[modelId] > 0 ? 'var(--primary)' : 'var(--text-muted)' }}>{models[modelId]}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    step="5" 
                    value={models[modelId]} 
                    onChange={e => handleModelChange(modelId, Number(e.target.value))}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Task Complexity Breakdown */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Workload Task Complexity (%)</h3>
            <button type="button" onClick={autoBalanceTasks} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}>
              Balance to 100%
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(255,255,255,0.01)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
            {Object.keys(tasks).map((taskType) => {
              const displayName = taskType.charAt(0).toUpperCase() + taskType.slice(1);
              return (
                <div key={taskType} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ fontWeight: 500 }}>{displayName} <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{taskType === 'classification' || taskType === 'extraction' ? '(Low Complexity)' : taskType === 'summarization' || taskType === 'chat' ? '(Medium)' : '(High Complexity)'}</span></span>
                    <span style={{ fontWeight: 600, color: tasks[taskType] > 0 ? 'var(--secondary)' : 'var(--text-muted)' }}>{tasks[taskType]}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    step="5" 
                    value={tasks[taskType]} 
                    onChange={e => handleTaskChange(taskType, Number(e.target.value))}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Optimization Settings (Toggles) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Prompt Caching</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Already caching prompt contexts</div>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={promptCachingAdopted} 
                onChange={e => setPromptCachingAdopted(e.target.checked)}
              />
              <span className="slider"></span>
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>LLM Observability</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active cost/error tracking proxies</div>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={hasObservability} 
                onChange={e => setHasObservability(e.target.checked)}
              />
              <span className="slider"></span>
            </label>
          </div>
        </div>

        {/* Submit */}
        <button 
          type="submit" 
          disabled={loading} 
          className="btn-premium"
          style={{ width: '100%', marginTop: '8px' }}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg className="animate-spin" style={{ width: '18px', height: '18px', animation: 'spin 1s linear infinite' }} viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.2)" strokeWidth="4" fill="none" />
                <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" fill="currentColor" />
              </svg>
              Analyzing Cost Structures...
            </span>
          ) : (
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              Run Audit & Generate Report
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </span>
          )}
        </button>
      </form>
      
      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
