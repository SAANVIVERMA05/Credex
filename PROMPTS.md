# Prompt Engineering Templates & Token Optimization 📝

High-yield prompt compression strategies and structured formatting to minimize context token bloat.

## 1. Prompt Compression Guidelines
Prompt tokens represent up to 80% of total LLM API costs. Follow these formatting guidelines:
- **XML Tag Trimming**: Avoid long, nested descriptive XML tags. Keep tags compact (e.g. `<ctx>` instead of `<background_context_document_info>`).
- **Whitespace Stripping**: Strip excess newlines, trailing spaces, and markdown headers from system instructions.
- **Compact JSON/YAML Structures**: Instead of listing complex nested JSON schemas in system prompts, use compact shorthand descriptions or TypeScript definitions.

## 2. Token-Optimized System Prompt Template

### Before (Bloated, Redundant) - 550 Tokens
```text
You are a highly advanced and helpful customer support classification system designed by Acme Corp. 
Your explicit task is to read the customer email text provided below very carefully, think step by step about what the customer wants, and then classify it into one of three categories:
- Technical Support: For issues relating to login, server errors, API keys, or bug reports.
- Billing Support: For issues relating to invoices, refund requests, subscription upgrades, or charge disputes.
- General Inquiry: For issues relating to business inquiries, partnerships, or general feedback.

Please output the result as a JSON object containing the exact classification category name and a 1-sentence rationale.
Here is the text:
{user_query}
```

### After (Optimized, Compact) - 130 Tokens (76% Savings)
```text
[Role] Support Classifier
[Task] Classify query into: "Technical" (login/error/bug), "Billing" (invoice/refund/upgrade), or "General".
[Format] JSON: { "cat": "Technical"|"Billing"|"General", "reason": "1-sentence" }
[Query] {user_query}
```

## 3. Few-Shot Example Pruning
Using dozens of few-shot examples inside a prompt quickly eats up context windows. Use a **dynamic few-shot router** (vector search) to only inject the top 2-3 most relevant historical examples into the system prompt rather than hardcoding 15 static ones.
