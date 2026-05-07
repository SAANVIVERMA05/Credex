export interface ModelPricing {
  name: string;
  provider: string;
  inputCostPer1M: number;
  outputCostPer1M: number;
  contextWindow: number;
  description: string;
  tier: 'high' | 'mid' | 'low';
}

export const PRICING_DATA: Record<string, ModelPricing> = {
  'gpt-4o': {
    name: 'GPT-4o',
    provider: 'OpenAI',
    inputCostPer1M: 5.0,
    outputCostPer1M: 15.0,
    contextWindow: 128000,
    description: 'High-intelligence flagship model for complex tasks',
    tier: 'high',
  },
  'gpt-4-turbo': {
    name: 'GPT-4 Turbo',
    provider: 'OpenAI',
    inputCostPer1M: 10.0,
    outputCostPer1M: 30.0,
    contextWindow: 128000,
    description: 'Previous generation OpenAI flagship model',
    tier: 'high',
  },
  'gpt-4': {
    name: 'GPT-4 (legacy)',
    provider: 'OpenAI',
    inputCostPer1M: 30.0,
    outputCostPer1M: 60.0,
    contextWindow: 8192,
    description: 'Legacy GPT-4 model, highly expensive',
    tier: 'high',
  },
  'gpt-4o-mini': {
    name: 'GPT-4o-mini',
    provider: 'OpenAI',
    inputCostPer1M: 0.15,
    outputCostPer1M: 0.6,
    contextWindow: 128000,
    description: 'Fast, lightweight model for high-frequency, low-complexity tasks',
    tier: 'low',
  },
  'claude-3-5-sonnet': {
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    inputCostPer1M: 3.0,
    outputCostPer1M: 15.0,
    contextWindow: 200000,
    description: 'State-of-the-art model for coding, reasoning, and agents',
    tier: 'high',
  },
  'claude-3-opus': {
    name: 'Claude 3 Opus',
    provider: 'Anthropic',
    inputCostPer1M: 15.0,
    outputCostPer1M: 75.0,
    contextWindow: 200000,
    description: 'Ultra-high-end reasoning for complex scientific/financial analysis',
    tier: 'high',
  },
  'claude-3-haiku': {
    name: 'Claude 3 Haiku',
    provider: 'Anthropic',
    inputCostPer1M: 0.25,
    outputCostPer1M: 1.25,
    contextWindow: 200000,
    description: 'Extremely fast and cost-effective model for high volume',
    tier: 'low',
  },
  'gemini-1-5-pro': {
    name: 'Gemini 1.5 Pro',
    provider: 'Google',
    inputCostPer1M: 1.25, // Up to 128k, goes to 2.50 above 128k
    outputCostPer1M: 5.0,  // Up to 128k, goes to 10.00 above 128k
    contextWindow: 2000000,
    description: 'Highly intelligent multimodal model with 2M token context',
    tier: 'mid',
  },
  'gemini-1-5-flash': {
    name: 'Gemini 1.5 Flash',
    provider: 'Google',
    inputCostPer1M: 0.075, // Up to 128k, goes to 0.15 above 128k
    outputCostPer1M: 0.3,   // Up to 128k, goes to 0.6 above 128k
    contextWindow: 1000000,
    description: 'Lightning-fast, highly affordable multimodal model',
    tier: 'low',
  },
  'llama-3-70b': {
    name: 'Llama 3 70B (hosted)',
    provider: 'TogetherAI/Anyscale',
    inputCostPer1M: 0.7,
    outputCostPer1M: 0.9,
    contextWindow: 8192,
    description: 'High-performance open-source model hosted on API services',
    tier: 'mid',
  },
  'llama-3-8b': {
    name: 'Llama 3 8B (hosted)',
    provider: 'TogetherAI/Anyscale',
    inputCostPer1M: 0.1,
    outputCostPer1M: 0.1,
    contextWindow: 8192,
    description: 'Fast, highly-efficient open-source model hosted on API services',
    tier: 'low',
  },
};

export interface AlternativeRecommendation {
  originalModelId: string;
  recommendedModelId: string;
  savingsPercentage: number;
  rationale: string;
}

export const ALTERNATIVE_RECOMMENDATIONS: Record<string, AlternativeRecommendation[]> = {
  'gpt-4': [
    {
      originalModelId: 'gpt-4',
      recommendedModelId: 'gpt-4o',
      savingsPercentage: 80,
      rationale: 'GPT-4o is significantly faster and 83% cheaper than the legacy GPT-4, with better intelligence.',
    },
    {
      originalModelId: 'gpt-4',
      recommendedModelId: 'gpt-4o-mini',
      savingsPercentage: 99,
      rationale: 'For high-volume non-reasoning tasks, GPT-4o-mini provides similar performance at 1/100th of the cost.',
    }
  ],
  'gpt-4-turbo': [
    {
      originalModelId: 'gpt-4-turbo',
      recommendedModelId: 'gpt-4o',
      savingsPercentage: 50,
      rationale: 'GPT-4o is twice as fast and 50% cheaper than GPT-4 Turbo with identical or superior capabilities.',
    },
    {
      originalModelId: 'gpt-4-turbo',
      recommendedModelId: 'gpt-4o-mini',
      savingsPercentage: 98,
      rationale: 'If your workflows are largely classification, extraction, or simple summarization, GPT-4o-mini offers massive savings.',
    }
  ],
  'gpt-4o': [
    {
      originalModelId: 'gpt-4o',
      recommendedModelId: 'gpt-4o-mini',
      savingsPercentage: 96,
      rationale: 'For simple operations, switching to GPT-4o-mini can cut your costs by 96%. Keep GPT-4o only for complex reasoning and coding.',
    },
    {
      originalModelId: 'gpt-4o',
      recommendedModelId: 'gemini-1-5-flash',
      savingsPercentage: 98,
      rationale: 'Gemini 1.5 Flash offers extremely low costs, 1M context window, and is perfect for massive processing and high-volume retrieval.',
    }
  ],
  'claude-3-opus': [
    {
      originalModelId: 'claude-3-opus',
      recommendedModelId: 'claude-3-5-sonnet',
      savingsPercentage: 80,
      rationale: 'Claude 3.5 Sonnet beats Opus in coding, reasoning, and speed while being 80% cheaper.',
    },
    {
      originalModelId: 'claude-3-opus',
      recommendedModelId: 'claude-3-haiku',
      savingsPercentage: 98,
      rationale: 'For simpler pipeline tasks (e.g. classifications), Claude 3 Haiku performs beautifully at 2% of the Opus price.',
    }
  ],
  'claude-3-5-sonnet': [
    {
      originalModelId: 'claude-3-5-sonnet',
      recommendedModelId: 'claude-3-haiku',
      savingsPercentage: 91,
      rationale: 'Haiku is excellent for high-volume text tasks. Offload non-complex requests from Sonnet to save 91% on those calls.',
    }
  ],
  'gemini-1-5-pro': [
    {
      originalModelId: 'gemini-1-5-pro',
      recommendedModelId: 'gemini-1-5-flash',
      savingsPercentage: 94,
      rationale: 'Gemini 1.5 Flash is 94% cheaper and executes extremely fast. Highly recommended for standard pipelines, agent tasks, and multimodal QA.',
    }
  ]
};
