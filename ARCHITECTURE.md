# Architecture & System Design 🏗️

This document describes the structural and mathematical architecture of the Credex AI Spend Audit application.

## 🔄 Core Data Flow

The application is split into three layers: UI (React client components), API (Next.js serverless route handlers), and Lib (Audit core calculations and persistence).

```mermaid
graph TD
    User[Web Client / SpendForm] -->|POST Input Parameters| ApiAudit[api/audit/route.ts]
    ApiAudit -->|Invokes runAudit| Engine[lib/auditEngine.ts]
    Engine -->|Loads prices & alternatives| Pricing[lib/pricingData.ts]
    Engine -->|Returns AuditResult| ApiAudit
    ApiAudit -->|Returns JSON| User
    User -->|Saves AuditResult| ApiSave[api/save/route.ts]
    ApiSave -->|Writes to file DB| Db[lib/db.ts]
    Db -->|Stores record| JsonDb[(db.json)]
```

## 📦 Core Modules

### 1. Pricing & Models Database (`lib/pricingData.ts`)
Houses exact, updated market pricing for standard AI models (inputs/outputs cost per 1M tokens) and maps high-tier models to recommended, cost-efficient alternatives (e.g. `gpt-4o` -> `gpt-4o-mini`).

### 2. Mathematics & Recommendations Engine (`lib/auditEngine.ts`)
The algorithmic core.
- **Token Volume Estimator**: Derives input/output token metrics based on financial spend and model distribution, assuming a default 4:1 conversational ratio.
- **Task-to-Model Classifier**: Identifies low-complexity task shares (e.g., classification, simple extraction) and calculates potential savings if they are offloaded from premium models (GPT-4o) to sub-dollar models (GPT-4o-mini).
- **Optimization Heuristics**: Applies rules for prompt caching, LLM observability proxies, and vector database hosting tiers.

### 3. Database Persistence (`lib/db.ts`)
A zero-config, highly-performant local file storage helper writing to `db.json`. Includes a synchronized in-memory cache fallback to guarantee uptime even under disk access restrictions.

## 🛰️ API Specifications

### `POST /api/audit`
- **Request**: `AuditInput` (JSON) specifying monthly spend, model allocation, and task complexity percentages.
- **Response**: `AuditResult` containing full itemized costs, token stats, and sorting priority recommendations.

### `POST /api/save`
- **Request**: `AuditResult` (JSON).
- **Response**: `{ success: boolean, id: string }`. Persists results to enable shareable bookmarks.

### `POST /api/email`
- **Request**: `{ email: string, auditId: string }`.
- **Response**: `{ success: boolean, message: string }`. Simulates automated email notifications with full audit digests.
