# Development Log 🪵

Chronological record of the build process, design sprints, and engineering milestones for the AI Spend Audit system.

## Sprint 1: Foundation & Installation
- Initiated Next.js 16 + TypeScript project under the `ai-spend-audit` directory.
- Avoided TailwindCSS based on UX requirements, implementing a robust Vanilla CSS global token design system in `app/globals.css`.
- Configured beautiful Plus Jakarta Sans typography and custom glowing range sliders.

## Sprint 2: Core Engineering
- Built the `lib/pricingData.ts` representing market averages for OpenAI, Anthropic, Gemini, and hosted Llama models.
- Developed `lib/auditEngine.ts` utilizing token-volume back-estimations. Enabled task complexity-based model routing algorithms.
- Programmed localized persistence in `lib/db.ts` utilizing `fs` file streams writing to `db.json` for high-speed offline capabilities.

## Sprint 3: UI & Components
- Programmed `SpendForm.tsx` complete with interactive ranges and auto-balancing utilities (to ensure model and task splits always equal 100%).
- Coded `ResultCard.tsx` featuring visual cost comparison charts (Current vs Optimized), link copier, and mock email transmitters.
- Coded `SummaryBox.tsx` which maps priority recommendations and shows developer-friendly copiable code integration snippets.

## Sprint 4: API Routing & Deployment Ready
- Configured API route handlers (`api/audit`, `api/save`, and `api/email`).
- Hooked client actions to API routes.
- Wrote unit tests under `tests/audit.test.ts` to guarantee core math coverage.
