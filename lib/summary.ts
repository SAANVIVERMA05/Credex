import { AuditResult } from './auditEngine';

// The full AI prompt is documented in PROMPTS.md under "Audit Summary Generation".
// This function uses Anthropic Claude to generate a client-ready 100-word summary.
export async function generateAuditSummary(audit: AuditResult): Promise<string> {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('Missing Anthropic API key');
    }

    const prompt = buildAnthropicPrompt(audit);
    const response = await fetch('https://api.anthropic.com/v1/complete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'claude-3.5-sonnet',
        prompt: `\n\nHuman: ${prompt}\n\nAssistant:`,
        max_tokens_to_sample: 220,
        temperature: 0.25,
        stop_sequences: ['\n\nHuman:'],
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Anthropic request failed: ${response.status} ${body}`);
    }

    const data = await response.json();
    const completion = (data?.completion ?? data?.response ?? '').toString().trim();
    if (!completion) {
      throw new Error('Anthropic returned empty completion');
    }

    return completion;
  } catch (error) {
    console.error('AI summary generation failed:', error);
    return buildFallbackSummary(audit);
  }
}

function buildAnthropicPrompt(audit: AuditResult): string {
  const summaryRecommendations = audit.recommendations
    .slice(0, 4)
    .map((rec) => `- ${rec.title}: saves $${rec.monthlySavings}/mo`) 
    .join('\n');

  return `You are an expert AI cost optimization analyst. Write one client-ready paragraph of about 100 words summarizing this audit.

Use the audit facts below. Mention total monthly savings and annual savings clearly. If savings are below $100/month, say "You’re spending well." If savings exceed $500/month, note that Credex is the recommended way to capture more of that savings. Do not manufacture additional savings or overstate results. Keep tone honest, professional, and concise.

Audit data:
Company: ${audit.companyName}
Current spend: $${audit.currentSpend}/mo
Optimized spend: $${audit.optimizedSpend}/mo
Monthly savings: $${audit.monthlySavings}/mo
Annual savings: $${audit.annualSavings}/yr
Savings percentage: ${audit.savingsPercentage}%
Top recommendations:
${summaryRecommendations}
`; 
}

function buildFallbackSummary(audit: AuditResult): string {
  const savings = audit.monthlySavings;
  const annual = audit.annualSavings;

  if (savings <= 0) {
    return `This audit indicates your current AI stack is already well optimized. With ${audit.currentSpend} per month in total spend, the analysis found no significant new savings today. Keep monitoring your tool plans and prompt patterns, and revisit the audit when usage or pricing changes.`;
  }

  if (savings < 100) {
    return `You’re spending well. This audit only found $${savings} per month in additional savings, so your current stack is already close to optimal. Keep tracking your AI spend, and Credex can notify you when new, stack-specific optimization opportunities appear.`;
  }

  const topAreas = audit.recommendations
    .filter((rec) => rec.monthlySavings > 0)
    .slice(0, 3)
    .map((rec) => rec.title.replace(/\.$/, ''))
    .join(', ');

  return `This audit found $${savings} per month in savings, which adds up to $${annual} per year. The biggest opportunities center on ${topAreas || 'model routing, prompt caching, and plan-fit efficiency'}. These changes keep your AI quality intact while lowering your spend, and Credex is the easiest way to capture more of that savings quickly.`;
}
