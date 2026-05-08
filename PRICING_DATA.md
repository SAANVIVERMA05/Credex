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
## Tool Plan Pricing & Sources

| Tool | Plan | Monthly Cost | Notes | Source |
| --- | --- | --- | --- | --- |
| Cursor | Hobby | $0 | Free single-user tier. | https://cursor.com/pricing |
| Cursor | Pro | $29/user | Typical single-user premium plan. | https://cursor.com/pricing |
| Cursor | Business | $69/user | Team tier for engineering groups. | https://cursor.com/pricing |
| GitHub Copilot | Individual | $10/user | Personal coding license. | https://github.com/features/copilot |
| GitHub Copilot | Business | $19/user | Seat-based team billing. | https://github.com/features/copilot |
| Claude | Free | $0 | No-cost access. | https://claude.com/pricing |
| Claude | Pro | $20/user | Paid access for advanced usage. | https://claude.com/pricing |
| Claude | Max | $30/user | Higher-capacity plan for long-form and reasoning. | https://claude.com/pricing |
| Claude | Team | $24/user | Team licensing for collaboration. | https://claude.com/pricing |
| ChatGPT | Plus | $20/user | Single-user chat access. | https://openai.com/chatgpt |
| ChatGPT | Team | $30/user | Team seats for shared access. | https://openai.com/chatgpt |
| Gemini | Pro | $20/user | Standard Gemini subscription. | https://developers.generativeai.google/products/model-pricing |
| Gemini | Ultra | $40/user | Advanced Gemini capability. | https://developers.generativeai.google/products/model-pricing |
| Windsurf | Free | $0 | Open-source or free self-hosted tier. | https://windsurf.ai |
| Windsurf | Pro | $15/user | Paid turn-key support tier. | https://windsurf.ai |
| Anthropic API | API direct | Usage-based | Token-based Anthropic API billing. | https://www.anthropic.com/pricing |
| OpenAI API | API direct | Usage-based | Token-based OpenAI API billing. | https://openai.com/pricing |
