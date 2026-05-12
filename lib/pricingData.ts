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

export type ToolUseCase = 'coding' | 'writing' | 'data' | 'research' | 'mixed';

export interface ToolPlanDefinition {
  name: string;
  provider: string;
  description: string;
  plans: Record<string, {
    label: string;
    monthlyBase: number;
    perSeat: number;
    seatsIncluded: number;
    description: string;
    source: string;
  }>;
  bestFor: Record<ToolUseCase, string>;
}

export interface ToolProfile {
  id: string;
  plan: string;
  monthlySpend: number;
  seats: number;
  useCase: ToolUseCase;
  active: boolean;
}

export const TOOL_PLAN_DATA: Record<string, ToolPlanDefinition> = {
  cursor: {
    name: 'Cursor',
    provider: 'Cursor',
    description: 'AI-driven coding assistant for individual and team workflows.',
    plans: {
      hobby: {
        label: 'Hobby',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 1,
        description: 'Free tier for a single contributor.',
        source: 'https://cursor.com/pricing',
      },
      pro: {
        label: 'Pro',
        monthlyBase: 0,
        perSeat: 29,
        seatsIncluded: 1,
        description: 'Single-user paid tier with premium AI features.',
        source: 'https://cursor.com/pricing',
      },
      business: {
        label: 'Business',
        monthlyBase: 0,
        perSeat: 69,
        seatsIncluded: 1,
        description: 'Team collaboration tier designed for small engineering groups.',
        source: 'https://cursor.com/pricing',
      },
      enterprise: {
        label: 'Enterprise',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 0,
        description: 'Custom pricing for large organizations.',
        source: 'https://cursor.com/pricing',
      },
    },
    bestFor: {
      coding: 'Collaborative engineering workflows, code review, and agent orchestration.',
      writing: 'Developer documentation and README generation.',
      data: 'Data engineering and query generation integrations.',
      research: 'Rapid prototyping and experimentation for AI-infused applications.',
      mixed: 'Cross-functional product teams that mix code and documentation creation.',
    },
  },
  'github-copilot': {
    name: 'GitHub Copilot',
    provider: 'GitHub',
    description: 'AI coding partner for developers with seat-based licensing.',
    plans: {
      individual: {
        label: 'Individual',
        monthlyBase: 0,
        perSeat: 10,
        seatsIncluded: 1,
        description: 'Personal Copilot license at $10/user per month.',
        source: 'https://github.com/features/copilot',
      },
      business: {
        label: 'Business',
        monthlyBase: 0,
        perSeat: 19,
        seatsIncluded: 1,
        description: 'Team seats for organizations with centralized billing.',
        source: 'https://github.com/features/copilot',
      },
      enterprise: {
        label: 'Enterprise',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 0,
        description: 'Custom enterprise licensing and compliance options.',
        source: 'https://github.com/features/copilot',
      },
    },
    bestFor: {
      coding: 'Deep editor integration and pair programming assistance.',
      writing: 'Documentation snippets and comment generation support.',
      data: 'Query generation for SQL and code-based ETL tasks.',
      research: 'Prototype code exploration and sample generation.',
      mixed: 'Teams that need AI assistance across software and documentation.',
    },
  },
  claude: {
    name: 'Claude',
    provider: 'Anthropic',
    description: 'Claude business and API pricing for chat, code, and enterprise workflows.',
    plans: {
      free: {
        label: 'Free',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 1,
        description: 'No-cost access for personal or exploratory use.',
        source: 'https://claude.com/pricing',
      },
      pro: {
        label: 'Pro',
        monthlyBase: 0,
        perSeat: 20,
        seatsIncluded: 1,
        description: 'Paid personal tier with higher limits and priority access.',
        source: 'https://claude.com/pricing',
      },
      max: {
        label: 'Max',
        monthlyBase: 0,
        perSeat: 30,
        seatsIncluded: 1,
        description: 'Enhanced experience for high-volume knowledge and reasoning workflows.',
        source: 'https://claude.com/pricing',
      },
      team: {
        label: 'Team',
        monthlyBase: 0,
        perSeat: 24,
        seatsIncluded: 1,
        description: 'Seats for collaborative business usage.',
        source: 'https://claude.com/pricing',
      },
      enterprise: {
        label: 'Enterprise',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 0,
        description: 'Custom enterprise contract with SLAs and compliance.',
        source: 'https://claude.com/pricing',
      },
      'api-direct': {
        label: 'API direct',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 0,
        description: 'Usage-priced Anthropic API access based on token volume.',
        source: 'https://www.anthropic.com/pricing',
      },
    },
    bestFor: {
      coding: 'High-quality code generation and reasoning with Anthropic models.',
      writing: 'Long-form drafting and content workflows with context-rich chat.',
      data: 'Large-context retrieval and extraction across enterprise data.',
      research: 'Iterative model experiments with performance guarantees.',
      mixed: 'Cross-functional teams that need both chat and API access.',
    },
  },
  chatgpt: {
    name: 'ChatGPT',
    provider: 'OpenAI',
    description: 'ChatGPT subscription licensing and API direct use cases.',
    plans: {
      plus: {
        label: 'Plus',
        monthlyBase: 20,
        perSeat: 0,
        seatsIncluded: 1,
        description: 'Single-user ChatGPT Plus at $20/month.',
        source: 'https://openai.com/chatgpt',
      },
      team: {
        label: 'Team',
        monthlyBase: 0,
        perSeat: 30,
        seatsIncluded: 1,
        description: 'Per-seat Team plan for small groups sharing access.',
        source: 'https://openai.com/chatgpt',
      },
      enterprise: {
        label: 'Enterprise',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 0,
        description: 'Custom enterprise terms with compliance and controls.',
        source: 'https://openai.com/chatgpt',
      },
      'api-direct': {
        label: 'API direct',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 0,
        description: 'Usage-based OpenAI API access billed per token.',
        source: 'https://openai.com/pricing',
      },
    },
    bestFor: {
      coding: 'Conversational code assistance and prototyping.',
      writing: 'Drafting, editing, and marketing content workflows.',
      data: 'Exploratory analysis and text-to-data conversions.',
      research: 'Idea synthesis, notes, and hypothesis testing.',
      mixed: 'Teams that switch between chat and code consistently.',
    },
  },
  'anthropic-api': {
    name: 'Anthropic API',
    provider: 'Anthropic',
    description: 'Direct API access for Anthropic models and token billing.',
    plans: {
      'api-direct': {
        label: 'API direct',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 0,
        description: 'Token-based Anthropic API usage.',
        source: 'https://www.anthropic.com/pricing',
      },
    },
    bestFor: {
      coding: 'Embedding Claude into custom code pipelines.',
      writing: 'Custom long-form generation and scaling.',
      data: 'Large-context document retrieval and extraction.',
      research: 'Benchmarks and custom LLM applications.',
      mixed: 'API-first teams combining chat and production code.',
    },
  },
  'openai-api': {
    name: 'OpenAI API',
    provider: 'OpenAI',
    description: 'Direct OpenAI API access for prompt-based model usage.',
    plans: {
      'api-direct': {
        label: 'API direct',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 0,
        description: 'Usage-based OpenAI API billing.',
        source: 'https://openai.com/pricing',
      },
    },
    bestFor: {
      coding: 'Programmatic model access and fine-tuned pipelines.',
      writing: 'High-volume generation with token-optimized prompts.',
      data: 'Vector retrieval, embeddings, and structured outputs.',
      research: 'Model experiments and token-level efficiency analysis.',
      mixed: 'Mixed workloads that need direct API routing.',
    },
  },
  gemini: {
    name: 'Gemini',
    provider: 'Google',
    description: 'Gemini Pro, Ultra, and API plan options for multimodal workloads.',
    plans: {
      pro: {
        label: 'Pro',
        monthlyBase: 20,
        perSeat: 0,
        seatsIncluded: 1,
        description: 'Gemini Pro monthly subscription.',
        source: 'https://developers.generativeai.google/products/model-pricing',
      },
      ultra: {
        label: 'Ultra',
        monthlyBase: 40,
        perSeat: 0,
        seatsIncluded: 1,
        description: 'Gemini Ultra monthly subscription for advanced reasoning.',
        source: 'https://developers.generativeai.google/products/model-pricing',
      },
      'api-direct': {
        label: 'API direct',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 0,
        description: 'Token-based Gemini API access.',
        source: 'https://developers.generativeai.google/products/model-pricing',
      },
    },
    bestFor: {
      coding: 'Multimodal agent and autonomous workflow execution.',
      writing: 'Large-context content creation and summarization.',
      data: 'Massive token contexts for retrieval-augmented workflows.',
      research: 'High-capacity experiments with long-context reasoning.',
      mixed: 'Large teams using both API and chat interactions.',
    },
  },
  windsurf: {
    name: 'Windsurf',
    provider: 'Windsurf',
    description: 'Open-source or lightweight inference provider for cost-conscious teams.',
    plans: {
      free: {
        label: 'Free',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 1,
        description: 'Free open-source access with self-managed deployment.',
        source: 'https://windsurf.ai',
      },
      pro: {
        label: 'Pro',
        monthlyBase: 15,
        perSeat: 0,
        seatsIncluded: 1,
        description: 'Paid Windsurf tier for teams that need turnkey support.',
        source: 'https://windsurf.ai',
      },
      enterprise: {
        label: 'Enterprise',
        monthlyBase: 0,
        perSeat: 0,
        seatsIncluded: 0,
        description: 'Custom pricing for large deployments.',
        source: 'https://windsurf.ai',
      },
    },
    bestFor: {
      coding: 'Self-hosted or lightweight AI inference pipelines.',
      writing: 'Cost-conscious draft generation and automation.',
      data: 'Open-source vector and retrieval stacks.',
      research: 'Proof-of-concept and low-cost experimentation.',
      mixed: 'Small teams focused on efficient tooling and budgets.',
    },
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

export interface BenchmarkData {
  teamSizeRange: string;
  averageSpendPerDeveloper: number;
  percentile25: number;
  percentile75: number;
  percentile90: number;
}

export const BENCHMARK_DATA: BenchmarkData[] = [
  {
    teamSizeRange: '1-5',
    averageSpendPerDeveloper: 45,
    percentile25: 20,
    percentile75: 70,
    percentile90: 120,
  },
  {
    teamSizeRange: '6-20',
    averageSpendPerDeveloper: 85,
    percentile25: 40,
    percentile75: 130,
    percentile90: 200,
  },
  {
    teamSizeRange: '21-50',
    averageSpendPerDeveloper: 120,
    percentile25: 60,
    percentile75: 180,
    percentile90: 280,
  },
  {
    teamSizeRange: '51-100',
    averageSpendPerDeveloper: 160,
    percentile25: 80,
    percentile75: 240,
    percentile90: 350,
  },
  {
    teamSizeRange: '100+',
    averageSpendPerDeveloper: 220,
    percentile25: 120,
    percentile75: 320,
    percentile90: 450,
  },
];
