import { runAudit, AuditInput } from '../lib/auditEngine.ts';

function runTests() {
  console.log('🧪 Starting Audit Engine Unit Tests...\n');

  const mockInput: AuditInput = {
    companyName: 'Test Corp',
    monthlySpend: 10000,
    vectorDbSpend: 500,
    promptCachingAdopted: false,
    hasObservability: false,
    modelsUsed: [
      { modelId: 'gpt-4o', percentage: 70 },
      { modelId: 'claude-3-5-sonnet', percentage: 30 }
    ],
    taskTypes: [
      { type: 'classification', percentage: 40 },
      { type: 'extraction', percentage: 20 },
      { type: 'coding', percentage: 20 },
      { type: 'reasoning', percentage: 20 }
    ],
    teamSize: 10,
    primaryUseCase: 'coding',
    tools: [
      {
        id: 'cursor',
        plan: 'pro',
        monthlySpend: 29,
        seats: 1,
        useCase: 'coding',
        active: true
      }
    ]
  };

  const result = runAudit(mockInput);

  // Assertions
  console.log(`Company Name: ${result.companyName} (Expected: Test Corp)`);
  if (result.companyName !== 'Test Corp') {
    throw new Error('❌ Test Failed: Company name mismatch.');
  }

  console.log(`Current Total Spend: $${result.currentSpend} (Expected: $10,500)`);
  if (result.currentSpend !== 10500) {
    throw new Error('❌ Test Failed: Current spend mismatch.');
  }

  console.log(`Savings calculated: $${result.monthlySavings}/mo (${result.savingsPercentage}%)`);
  if (result.monthlySavings <= 0) {
    throw new Error('❌ Test Failed: Savings should be positive.');
  }

  console.log(`Recommendations count: ${result.recommendations.length}`);
  if (result.recommendations.length === 0) {
    throw new Error('❌ Test Failed: No recommendations generated.');
  }

  const modelSwapRec = result.recommendations.find(r => r.category === 'model_swap');
  console.log(`Has Model Swap Recommendation: ${modelSwapRec ? 'Yes' : 'No'}`);
  if (!modelSwapRec) {
    throw new Error('❌ Test Failed: Model swap recommendation is missing.');
  }

  const cachingRec = result.recommendations.find(r => r.category === 'prompt_caching');
  console.log(`Has Caching Recommendation: ${cachingRec ? 'Yes' : 'No'}`);
  if (!cachingRec) {
    throw new Error('❌ Test Failed: Caching recommendation is missing.');
  }

  console.log('\n✅ All Audit Engine tests passed successfully!');
}

try {
  runTests();
} catch (error) {
  console.error('\n❌ Test execution failed:', error);
  process.exit(1);
}
