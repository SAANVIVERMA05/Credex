import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const script = `
(function() {
  // Credex Embeddable Widget
  const widgetContainer = document.createElement('div');
  widgetContainer.id = 'credex-widget';
  widgetContainer.style.cssText = \`
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    max-width: 600px;
    margin: 20px auto;
    padding: 20px;
    border: 1px solid #e1e5e9;
    border-radius: 8px;
    background: #ffffff;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  \`;

  widgetContainer.innerHTML = \`
    <div style="text-align: center; margin-bottom: 20px;">
      <h3 style="margin: 0; color: #1a202c; font-size: 18px;">AI Spend Audit Widget</h3>
      <p style="margin: 8px 0 0 0; color: #718096; font-size: 14px;">Powered by Credex</p>
    </div>
    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
      <input
        type="number"
        id="monthly-spend"
        placeholder="Monthly AI spend ($)"
        style="flex: 1; min-width: 150px; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 14px;"
      />
      <input
        type="number"
        id="team-size"
        placeholder="Team size"
        style="flex: 1; min-width: 100px; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 14px;"
      />
      <button
        id="audit-btn"
        style="padding: 8px 16px; background: #3b82f6; color: white; border: none; border-radius: 4px; font-size: 14px; cursor: pointer; transition: background 0.2s;"
        onmouseover="this.style.background='#2563eb'"
        onmouseout="this.style.background='#3b82f6'"
      >
        Get Audit
      </button>
    </div>
    <div id="results" style="margin-top: 20px; display: none;">
      <div style="padding: 12px; background: #f0f9ff; border: 1px solid #0ea5e9; border-radius: 4px;">
        <p id="savings-text" style="margin: 0; color: #0c4a6e; font-weight: 500;"></p>
      </div>
      <a
        id="full-report-link"
        href="#"
        target="_blank"
        style="display: inline-block; margin-top: 12px; color: #3b82f6; text-decoration: none; font-size: 14px;"
      >
        View Full Report →
      </a>
    </div>
  \`;

  // Insert widget into page
  const scriptTag = document.currentScript;
  if (scriptTag && scriptTag.parentNode) {
    scriptTag.parentNode.insertBefore(widgetContainer, scriptTag.nextSibling);
  } else {
    document.body.appendChild(widgetContainer);
  }

  // Widget functionality
  const auditBtn = widgetContainer.querySelector('#audit-btn');
  const monthlySpendInput = widgetContainer.querySelector('#monthly-spend') as HTMLInputElement;
  const teamSizeInput = widgetContainer.querySelector('#team-size') as HTMLInputElement;
  const resultsDiv = widgetContainer.querySelector('#results') as HTMLElement;
  const savingsText = widgetContainer.querySelector('#savings-text') as HTMLElement;
  const fullReportLink = widgetContainer.querySelector('#full-report-link') as HTMLAnchorElement;

  auditBtn?.addEventListener('click', async () => {
    const monthlySpend = parseFloat(monthlySpendInput.value);
    const teamSize = parseInt(teamSizeInput.value);

    if (!monthlySpend || !teamSize) {
      alert('Please enter both monthly spend and team size');
      return;
    }

    try {
      const response = await fetch('https://credex.example/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: 'Embedded Widget User',
          monthlySpend,
          vectorDbSpend: 0,
          promptCachingAdopted: false,
          hasObservability: false,
          modelsUsed: [{ modelId: 'gpt-4o', percentage: 100 }],
          taskTypes: [{ type: 'coding', percentage: 100 }],
          teamSize,
          primaryUseCase: 'coding',
          tools: []
        })
      });

      const result = await response.json();
      const savings = Math.round(result.monthlySavings * 0.8); // Conservative estimate

      savingsText.textContent = \`Estimated monthly savings: $\${savings.toLocaleString()}\`;
      fullReportLink.href = \`https://credex.example/result/\${result.id}\`;
      resultsDiv.style.display = 'block';
    } catch (error) {
      alert('Error generating audit. Please try again.');
    }
  });
})();
`;

  return new NextResponse(script, {
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}