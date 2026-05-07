import { PRICING_DATA, ALTERNATIVE_RECOMMENDATIONS, ModelPricing } from './pricingData';

export interface ModelUsage {
  modelId: string;
  percentage: number; // 0 to 100
}

export interface TaskTypeUsage {
  type: 'classification' | 'extraction' | 'summarization' | 'coding' | 'reasoning' | 'chat';
  percentage: number; // 0 to 100
}

export interface AuditInput {
  companyName: string;
  monthlySpend: number;
  modelsUsed: ModelUsage[];
  taskTypes: TaskTypeUsage[];
  promptCachingAdopted: boolean;
  hasObservability: boolean;
  vectorDbSpend: number;
}

export interface AuditRecommendation {
  id: string;
  category: 'model_swap' | 'prompt_caching' | 'llmops' | 'vector_db' | 'context_reduction';
  title: string;
  description: string;
  monthlySavings: number;
  savingsPercentage: number;
  effort: 'Low' | 'Medium' | 'High';
  impact: 'Low' | 'Medium' | 'High';
  implementationSnippet?: string;
}

export interface AuditResult {
  id: string;
  companyName: string;
  createdAt: string;
  currentSpend: number;
  optimizedSpend: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
  modelBreakdown: {
    modelId: string;
    name: string;
    currentCost: number;
    optimizedCost: number;
  }[];
  recommendations: AuditRecommendation[];
  stats: {
    estimatedInputTokensM: number;
    estimatedOutputTokensM: number;
    averageCostPerMillionTokens: number;
  };
}

export function runAudit(input: AuditInput): AuditResult {
  const {
    companyName,
    monthlySpend,
    modelsUsed,
    taskTypes,
    promptCachingAdopted,
    hasObservability,
    vectorDbSpend,
  } = input;

  const uniqueId = Math.random().toString(36).substring(2, 11);
  const createdAt = new Date().toISOString();

  // 1. Calculate current cost per model
  // We assume monthlySpend is divided among models according to their percentages
  const modelCosts = modelsUsed.map((mu) => {
    const cost = (monthlySpend * mu.percentage) / 100;
    return {
      modelId: mu.modelId,
      cost,
    };
  });

  // Estimate tokens based on spend and model pricing
  // We assume a 4:1 input to output token ratio on average
  let totalInputTokensM = 0;
  let totalOutputTokensM = 0;

  modelCosts.forEach((mc) => {
    const pricing = PRICING_DATA[mc.modelId];
    if (!pricing) return;

    // cost = (inputTokensM * inputCost) + (outputTokensM * outputCost)
    // inputTokensM = 4 * outputTokensM => cost = (4 * outputTokensM * inputCost) + (outputTokensM * outputCost)
    // => cost = outputTokensM * (4 * inputCost + outputCost)
    // => outputTokensM = cost / (4 * inputCost + outputCost)
    const factor = 4 * pricing.inputCostPer1M + pricing.outputCostPer1M;
    const outputTokensM = factor > 0 ? mc.cost / factor : 0;
    const inputTokensM = outputTokensM * 4;

    totalInputTokensM += inputTokensM;
    totalOutputTokensM += outputTokensM;
  });

  const totalTokensM = totalInputTokensM + totalOutputTokensM;
  const averageCostPerMillionTokens = totalTokensM > 0 ? monthlySpend / totalTokensM : 0;

  const recommendations: AuditRecommendation[] = [];
  const modelOptimizedCosts: Record<string, number> = {};

  // Initialize optimized costs as current costs
  modelCosts.forEach((mc) => {
    modelOptimizedCosts[mc.modelId] = mc.cost;
  });

  // TASK TYPE MAPS (to classify task complexity)
  const taskMap = taskTypes.reduce((acc, curr) => {
    acc[curr.type] = curr.percentage;
    return acc;
  }, {} as Record<string, number>);

  const simpleTaskPercentage = (taskMap['classification'] || 0) + (taskMap['extraction'] || 0);
  const mediumTaskPercentage = (taskMap['summarization'] || 0) + (taskMap['chat'] || 0);
  const complexTaskPercentage = (taskMap['coding'] || 0) + (taskMap['reasoning'] || 0);

  // Recommendation 1: Model Swaps
  modelCosts.forEach((mc) => {
    const pricing = PRICING_DATA[mc.modelId];
    if (!pricing || mc.cost === 0) return;

    const alternatives = ALTERNATIVE_RECOMMENDATIONS[mc.modelId];
    if (!alternatives || alternatives.length === 0) return;

    // Let's recommend a specific swap based on tasks
    if (pricing.tier === 'high') {
      if (simpleTaskPercentage > 0) {
        // Recommend cheap option for simple tasks
        const cheapAlt = alternatives.find((alt) => {
          const rPricing = PRICING_DATA[alt.recommendedModelId];
          return rPricing && rPricing.tier === 'low';
        }) || alternatives[0];

        const taskShareOfThisModel = (simpleTaskPercentage / 100) * mc.cost;
        const potentialSavingsForSimpleTasks = taskShareOfThisModel * (cheapAlt.savingsPercentage / 100);

        if (potentialSavingsForSimpleTasks > 10) {
          recommendations.push({
            id: `swap-${mc.modelId}-simple`,
            category: 'model_swap',
            title: `Route simple tasks from ${pricing.name} to ${PRICING_DATA[cheapAlt.recommendedModelId]?.name || cheapAlt.recommendedModelId}`,
            description: `You are spending significant budget using ${pricing.name} for simple tasks like classification or extraction (${simpleTaskPercentage}% of total tasks). Offloading these to ${PRICING_DATA[cheapAlt.recommendedModelId]?.name} will yield massive cost savings with near-identical accuracy.`,
            monthlySavings: Math.round(potentialSavingsForSimpleTasks),
            savingsPercentage: cheapAlt.savingsPercentage,
            effort: 'Low',
            impact: 'High',
            implementationSnippet: `// BEFORE: Route all requests to high-cost model
const response = await openai.chat.completions.create({
  model: "${mc.modelId}",
  messages: [{ role: "user", content: "Classify this text: " + text }]
});

// AFTER: Multi-router architecture based on task complexity
const model = task.isComplex ? "${mc.modelId}" : "${cheapAlt.recommendedModelId}";
const response = await openai.chat.completions.create({
  model: model,
  messages: [{ role: "user", content: "Classify this text: " + text }]
});`,
          });

          modelOptimizedCosts[mc.modelId] -= potentialSavingsForSimpleTasks;
        }
      }

      // Recommend mid-range swap if complex tasks are lower than 50%
      if (complexTaskPercentage < 50) {
        const midAlt = alternatives.find((alt) => {
          const rPricing = PRICING_DATA[alt.recommendedModelId];
          return rPricing && rPricing.tier === 'mid';
        });

        if (midAlt) {
          const nonComplexShareOfThisModel = ((100 - complexTaskPercentage) / 100) * mc.cost;
          const potentialSavingsForMidTasks = nonComplexShareOfThisModel * (midAlt.savingsPercentage / 100);

          if (potentialSavingsForMidTasks > 10 && !recommendations.some(r => r.id === `swap-${mc.modelId}-simple`)) {
            recommendations.push({
              id: `swap-${mc.modelId}-mid`,
              category: 'model_swap',
              title: `Use ${PRICING_DATA[midAlt.recommendedModelId].name} for non-critical reasoning`,
              description: `Switching from ${pricing.name} to ${PRICING_DATA[midAlt.recommendedModelId].name} for standard conversational or summarization tasks will reduce costs by ${midAlt.savingsPercentage}% while maintaining high response quality.`,
              monthlySavings: Math.round(potentialSavingsForMidTasks),
              savingsPercentage: midAlt.savingsPercentage,
              effort: 'Medium',
              impact: 'High',
            });

            modelOptimizedCosts[mc.modelId] -= potentialSavingsForMidTasks;
          }
        }
      }
    }
  });

  // Recommendation 2: Prompt Caching
  if (!promptCachingAdopted) {
    let cachingEligibleSpend = 0;
    modelsUsed.forEach((mu) => {
      // Models supporting prompt caching (Anthropic Claude 3.5 Sonnet, Gemini, or newer OpenAI models)
      if (['claude-3-5-sonnet', 'claude-3-opus', 'gemini-1-5-pro', 'gemini-1-5-flash', 'gpt-4o'].includes(mu.modelId)) {
        cachingEligibleSpend += (monthlySpend * mu.percentage) / 100;
      }
    });

    // Caching typically saves ~30-50% of input token costs, representing ~20-30% of overall model spend if prompts are long (RAG or System Prompts)
    const cachingSavings = cachingEligibleSpend * 0.25;
    if (cachingSavings > 15) {
      recommendations.push({
        id: 'prompt-caching',
        category: 'prompt_caching',
        title: 'Implement Prompt Caching on High-Frequency System Prompts',
        description: 'Your API calls utilize models that support prompt caching (e.g. Anthropic/Gemini/OpenAI). By caching large system instructions, context documents, or history, you can save up to 50% on input token costs.',
        monthlySavings: Math.round(cachingSavings),
        savingsPercentage: 25,
        effort: 'Low',
        impact: 'High',
        implementationSnippet: `// Example: Anthropic Prompt Caching
const response = await anthropic.beta.promptCaching.messages.create({
  model: "claude-3-5-sonnet-20241022",
  max_tokens: 1024,
  system: [
    {
      type: "text",
      text: "This is a super long background document or knowledge base...",
      cache_control: { type: "ephemeral" } // Instructs Anthropic to cache this block
    }
  ],
  messages: [{ role: "user", content: "Extract insights from the document" }]
});`,
      });

      // Distribute caching savings across eligible models in optimized cost calculation
      modelsUsed.forEach((mu) => {
        if (['claude-3-5-sonnet', 'claude-3-opus', 'gemini-1-5-pro', 'gemini-1-5-flash', 'gpt-4o'].includes(mu.modelId)) {
          modelOptimizedCosts[mu.modelId] -= ((monthlySpend * mu.percentage) / 100) * 0.25;
        }
      });
    }
  }

  // Recommendation 3: LLM Observability / LLMOps Spend
  if (!hasObservability && monthlySpend > 500) {
    recommendations.push({
      id: 'llmops-observability',
      category: 'llmops',
      title: 'Integrate LLM Observability (e.g., Helicone or LangSmith)',
      description: 'You currently operate without a structured LLM observability layer. Implementing a proxy-based tracker will immediately flag duplicate queries, failed runs, slow pipelines, and help pinpoint exact prompt-bloat areas. The tool costs are negligible (often free tier) compared to the 15-20% leakage they identify.',
      monthlySavings: Math.round(monthlySpend * 0.15),
      savingsPercentage: 15,
      effort: 'Low',
      impact: 'Medium',
      implementationSnippet: `// Example: Helicone Proxy Integration (Just change baseURL!)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://oai.helicone.ai/v1",
  defaultHeaders: {
    "Helicone-Auth": \`Bearer \${process.env.HELICONE_API_KEY}\`,
    "Helicone-Cache-Enabled": "true" // Enables Helicone-level caching!
  }
});`,
    });
  }

  // Recommendation 4: Vector Database Spend
  if (vectorDbSpend > 200) {
    const vectorDbSavings = vectorDbSpend * 0.4; // Can save 40% by switching indexing, metadata-filtering or switching to Qdrant/Pgvector
    recommendations.push({
      id: 'vector-db-opt',
      category: 'vector_db',
      title: 'Optimize Vector DB Indexing and Consider Serverless',
      description: 'Your vector database spend is substantial. Switching to pod-based starter tiers or enabling modern serverless indexing (such as Pinecone Serverless or pgvector on Supabase) can slash database hosting bills by up to 40% without latency penalties for standard workloads.',
      monthlySavings: Math.round(vectorDbSavings),
      savingsPercentage: 40,
      effort: 'Medium',
      impact: 'Medium',
    });
  }

  // Recommendation 5: Context Reduction
  if (mediumTaskPercentage > 40 || complexTaskPercentage > 40) {
    const contextSavings = monthlySpend * 0.1; // Save 10% by trimming prompts
    recommendations.push({
      id: 'context-reduction',
      category: 'context_reduction',
      title: 'Prompt Compression and Token Trimming',
      description: 'Trimming white space, reducing duplicate few-shot examples, and replacing XML/JSON structures in system prompts with compact notations can reduce average prompt sizes by 15-20%, directly resulting in a ~10% lower token bill.',
      monthlySavings: Math.round(contextSavings),
      savingsPercentage: 10,
      effort: 'Low',
      impact: 'Medium',
    });
  }

  // Ensure optimized model costs aren't negative or unreasonably low
  const finalModelBreakdown = modelCosts.map((mc) => {
    const minCost = mc.cost * 0.1; // Minimum 10% of current cost (i.e. maximum 90% savings)
    const optCost = Math.max(minCost, modelOptimizedCosts[mc.modelId] ?? mc.cost);
    return {
      modelId: mc.modelId,
      name: PRICING_DATA[mc.modelId]?.name || mc.modelId,
      currentCost: Math.round(mc.cost),
      optimizedCost: Math.round(optCost),
    };
  });

  const optimizedApiSpend = finalModelBreakdown.reduce((sum, item) => sum + item.optimizedCost, 0);
  const optimizedVectorSpend = vectorDbSpend > 0 ? Math.max(vectorDbSpend * 0.6, vectorDbSpend - (vectorDbSpend * 0.4)) : 0;
  const optimizedSpend = Math.round(optimizedApiSpend + optimizedVectorSpend);

  const finalCurrentSpend = Math.round(monthlySpend + vectorDbSpend);
  const monthlySavings = Math.max(0, finalCurrentSpend - optimizedSpend);
  const annualSavings = monthlySavings * 12;
  const savingsPercentage = finalCurrentSpend > 0 ? Math.round((monthlySavings / finalCurrentSpend) * 100) : 0;

  // Sort recommendations by savings DESC
  recommendations.sort((a, b) => b.monthlySavings - a.monthlySavings);

  return {
    id: uniqueId,
    companyName,
    createdAt,
    currentSpend: finalCurrentSpend,
    optimizedSpend,
    monthlySavings,
    annualSavings,
    savingsPercentage,
    modelBreakdown: finalModelBreakdown,
    recommendations,
    stats: {
      estimatedInputTokensM: Math.round(totalInputTokensM * 100) / 100,
      estimatedOutputTokensM: Math.round(totalOutputTokensM * 100) / 100,
      averageCostPerMillionTokens: Math.round(averageCostPerMillionTokens * 100) / 100,
    },
  };
}
