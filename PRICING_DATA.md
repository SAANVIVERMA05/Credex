# Model Pricing Catalog 💰

This document lists the market-rate API pricing (per 1 Million tokens) used by the Credex Audit calculations engine.

| Model ID | Name | Provider | Input Cost (per 1M) | Output Cost (per 1M) | Context Window |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `gpt-4o` | GPT-4o | OpenAI | $5.00 | $15.00 | 128,000 |
| `gpt-4-turbo`| GPT-4 Turbo | OpenAI | $10.00 | $30.00 | 128,000 |
| `gpt-4` | GPT-4 (legacy) | OpenAI | $30.00 | $60.00 | 8,192 |
| `gpt-4o-mini`| GPT-4o-mini | OpenAI | $0.15 | $0.60 | 128,000 |
| `claude-3-5-sonnet` | Claude 3.5 Sonnet | Anthropic | $3.00 | $15.00 | 200,000 |
| `claude-3-opus` | Claude 3 Opus | Anthropic | $15.00 | $75.00 | 200,000 |
| `claude-3-haiku` | Claude 3 Haiku | Anthropic | $0.25 | $1.25 | 200,000 |
| `gemini-1-5-pro` | Gemini 1.5 Pro | Google | $1.25 | $5.00 | 2,000,000 |
| `gemini-1-5-flash` | Gemini 1.5 Flash | Google | $0.075 | $0.30 | 1,000,000 |
| `llama-3-70b`| Llama 3 70B | TogetherAI | $0.70 | $0.90 | 8,192 |
| `llama-3-8b` | Llama 3 8B | TogetherAI | $0.10 | $0.10 | 8,192 |

## 🔄 Recommended Cost-Savings Swaps

Our optimization engine utilizes these predefined alternative model pathways when calculating potential budget reclaims:

- **Legacy GPT-4 (`gpt-4`)** -> Recommend **GPT-4o** (Saves **80%**) or **GPT-4o-mini** (Saves **99%**).
- **GPT-4 Turbo (`gpt-4-turbo`)** -> Recommend **GPT-4o** (Saves **50%**) or **GPT-4o-mini** (Saves **98%**).
- **GPT-4o (`gpt-4o`)** -> Recommend **GPT-4o-mini** (Saves **96%**) or **Gemini 1.5 Flash** (Saves **98%**).
- **Claude 3 Opus (`claude-3-opus`)** -> Recommend **Claude 3.5 Sonnet** (Saves **80%**) or **Claude 3 Haiku** (Saves **98%**).
- **Claude 3.5 Sonnet (`claude-3-5-sonnet`)** -> Recommend **Claude 3 Haiku** (Saves **91%**).
- **Gemini 1.5 Pro (`gemini-1-5-pro`)** -> Recommend **Gemini 1.5 Flash** (Saves **94%**).
