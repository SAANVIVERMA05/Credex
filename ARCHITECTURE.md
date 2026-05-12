# Architecture & System Design 🏗️

This document describes the structural and mathematical architecture of the Credex AI Spend Audit application.

## �️ Technology Stack Justification

**Framework Choice: Next.js (App Router) with React and TypeScript**

- **Next.js over alternatives**: Chosen for its hybrid rendering capabilities (SSR/SSG for SEO and performance), built-in API routes for serverless backend functionality, and excellent developer experience. Compared to vanilla React (requires additional tooling for routing and SSR), Vue/Nuxt (less mature TypeScript support), Svelte/SolidJS (smaller ecosystem for complex apps), Next.js provides the best balance of performance, scalability, and productivity for a data-heavy application like Credex.
- **TypeScript**: Strongly preferred over plain JavaScript for type safety in complex audit calculations, better IDE support, and reduced runtime errors in production.
- **Styling**: Vanilla CSS with design system approach for minimal bundle size and maximum performance, avoiding heavy UI libraries.

## �🔄 Core Data Flow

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
