# Credex AI Spend Audit 📊🔍

An enterprise-grade, high-fidelity **Next.js + TypeScript** application to audit LLM API budgets, model routing strategies, prompt context structures, and vector pipeline databases. Reclaim up to 80% of your AI operational costs.

## 🚀 Features

- **Dynamic Spend Profile Editor**: High-precision input sliders to map model token percentages and workload task complexity.
- **Advanced Audit Calculation Engine**: Mathematical model mapping that calculates current vs optimized run rates, token volume estimations, and annualized runway reclamation.
- **Priority Recommendations Feed**: Categorized action items (Model Swaps, Prompt Caching, LLM Observability, Vector DB tuning) with effort, impact, and copiable code implementation snippets.
- **Collaborative Sharing Features**: Saves audit profiles to a local file database, creating unique shareable URLs and mocking automated report emails.
- **Premium Dark Mode Glassmorphism UI**: High-fidelity visual charts, responsive grids, and subtle glowing animations.

## 🛠️ Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Vanilla CSS (Global Design System)
- **Persistence**: File-based JSON Database (Zero Config)

## 📦 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to explore the interactive dashboard.

### 3. Run the Unit Tests

Execute the standalone unit tests to verify the audit engine mathematics:

```bash
npx ts-node tests/audit.test.ts
```

## 📂 Project Structure

- `app/`: Routing pages & API routes
  - `page.tsx`: Interactive core landing dashboard
  - `result/[id]/`: Shared results page
  - `api/audit/`: Running calculations endpoint
  - `api/save/`: DB persistence endpoint
  - `api/email/`: Audit report email endpoint
  - `api/leads/`: Lead capture + confirmation endpoint with honeypot and rate limiting
- `components/`: Modular React components
  - `SpendForm.tsx`: Input configuration form
  - `ResultCard.tsx`: Metric outputs & share controls
  - `NotifySignup.tsx`: Lead capture form with optional company, role, and team size fields
  - `SummaryBox.tsx`: Recommendation cards & implementation snippets
- `lib/`: Business logic and database
  - `auditEngine.ts`: Core audit math
  - `pricingData.ts`: Standard pricing lists & alternatives
  - `db.ts`: File-system database persistence
- `tests/`: Unit testing suite
