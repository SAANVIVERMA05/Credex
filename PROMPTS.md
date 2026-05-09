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

## 4. Audit Summary Generation
Generate a personalized audit summary paragraph for Credex audit results using the structured audit payload. The summary should be client-friendly, honest, and about 100 words.

Prompt structure:

```text
You are an expert AI cost optimization analyst. Write one client-ready paragraph of about 100 words summarizing this audit.

Use the audit facts below. Mention total monthly savings and annual savings clearly. If savings are below $100/month, say "You’re spending well." If savings exceed $500/month, note that Credex is the recommended way to capture more of that savings. Do not manufacture additional savings or overstate results. Keep tone honest, professional, and concise.

Audit data:
Company: {companyName}
Current spend: ${currentSpend}/mo
Optimized spend: ${optimizedSpend}/mo
Monthly savings: ${monthlySavings}/mo
Annual savings: ${annualSavings}/yr
Savings percentage: {savingsPercentage}%
Top recommendations:
- {top recommendation title}: saves ${amount}/mo
- {top recommendation title}: saves ${amount}/mo

Write only the final paragraph.
```
