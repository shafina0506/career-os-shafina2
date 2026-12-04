# PathPilot

![CI](https://img.shields.io/badge/CI-GitHub%20Actions-blue)
![Tests](https://img.shields.io/badge/tests-33%20passing-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6)

PathPilot is a full-stack career discovery, skill-gap analysis, milestone roadmap, daily habit streak, and opportunities navigator built for students.

## Architecture Overview

PathPilot separates UI presentation, reusable domain logic, API communication, and server-side Gemini integration into distinct layers:

1. **Express + Vite Server (`server.ts`, `server/geminiHandler.ts`)**:
   - Serves the React SPA via Vite middleware in development and `dist/` in production on port `3000`.
   - Exposes `/api/gemini/recommend` and `/api/gemini/mentor`, keeping `GEMINI_API_KEY` strictly on the server and validating incoming payloads with Zod.
2. **Client Services & Validation (`src/services/geminiService.ts`, `src/utils/schemas.ts`, `src/utils/jsonParser.ts`)**:
   - Calls backend Gemini endpoints with automatic retries on malformed JSON, empty responses, or transient network errors.
   - Strips Markdown fences and validates every AI JSON payload against Zod schemas before updating UI state, falling back cleanly when offline.
3. **Domain Utilities & Hooks (`src/utils/*`, `src/hooks/*`)**:
   - Pure, unit-tested functions handle progress calculation, daily streak transitions, skill-gap matching, opportunity filtering, input sanitization, and versioned `localStorage` persistence.
   - `usePathPilotState` and `useGeminiMentor` encapsulate state mutations with `useMemo` and `useCallback`.
4. **Modular UI & Resilience (`src/components/*`)**:
   - Wrapped in a global React `ErrorBoundary`.
   - Heavy secondary tabs (`CareerExplorerView`, `RoadmapView`, `OpportunitiesView`, `MentorChatView`) are lazy-loaded with `React.lazy` and `Suspense`.

## Project Structure

```text
.
├── .github/workflows/ci.yml
├── server.ts
├── server/
│   └── geminiHandler.ts
├── src/
│   ├── components/
│   │   ├── AssessmentView.tsx
│   │   ├── CareerExplorerView.tsx
│   │   ├── DailyTasksCard.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── Header.tsx
│   │   ├── MentorChatView.tsx
│   │   ├── OpportunitiesView.tsx
│   │   ├── RoadmapView.tsx
│   │   └── StudentStatusBar.tsx
│   ├── constants/
│   │   ├── assessment.ts
│   │   ├── careers.ts
│   │   ├── demoStudent.ts
│   │   └── opportunities.ts
│   ├── hooks/
│   │   ├── useGeminiMentor.ts
│   │   └── usePathPilotState.ts
│   ├── services/
│   │   └── geminiService.ts
│   ├── test/
│   │   └── setup.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── jsonParser.ts
│   │   ├── opportunities.ts
│   │   ├── progress.ts
│   │   ├── schemas.ts
│   │   ├── skillGap.ts
│   │   ├── storage.ts
│   │   ├── streak.ts
│   │   └── validation.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── tests/
│   ├── components.test.tsx
│   ├── edgeCasesAndA11y.test.tsx
│   ├── geminiHandler.test.ts
│   ├── geminiService.test.ts
│   └── utils.test.ts
├── eslint.config.js
├── tsconfig.json
└── vitest.config.ts
```

## Getting Started

1. Copy `.env.example` to `.env` and configure `GEMINI_API_KEY`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Testing

PathPilot uses **Vitest**, **React Testing Library**, **@testing-library/jest-dom**, **@testing-library/user-event**, and **jsdom**.

### Commands

```bash
# Run the full test suite once
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with V8 coverage reporting
npm run test:coverage

# Run ESLint, TypeScript strict check, and formatting verification
npm run lint
npm run type-check
npm run format:check
```

### What Is Covered

- **Unit Tests (`tests/utils.test.ts`)**: Progress calculations, daily habit streak increments/resets, Markdown-fenced JSON parsing & Zod fallback, `localStorage` hydration/recovery/reset, opportunity filtering, skill-gap matching, and input sanitization/validation.
- **Gemini Service & Server Handler Tests (`tests/geminiService.test.ts`, `tests/geminiHandler.test.ts`)**: All API calls are mocked (`vi.fn()`), verifying valid JSON responses, malformed JSON retries and fallbacks, network error handling, empty responses, and missing API key guards without calling the real Gemini API.
- **Component Integration Tests (`tests/components.test.tsx`)**: Assessment question progress updates, career selection and skill-gap rendering, roadmap milestone completion, daily task streak increments, opportunity filtering, demo student loading, state reset, and mocked mentor chat replies.
- **Edge Cases & Accessibility (`tests/edgeCasesAndA11y.test.tsx`)**: Empty states, invalid form inputs, API failure banners, `ErrorBoundary` crash recovery, accessible button names, form labels, and ARIA roles.

### Coverage Summary

Latest `npm run test:coverage` run (**35 tests passing across 5 test files**):

| Scope                     | Statements |  Branches  | Functions  |   Lines    |
| :------------------------ | :--------: | :--------: | :--------: | :--------: |
| **All files**             | **84.89%** | **76.19%** | **82.06%** | **84.97%** |
| `src/utils/`              |   96.83%   |   87.91%   |  100.00%   |   96.77%   |
| `src/services/`           |   91.66%   |   71.87%   |  100.00%   |   91.17%   |
| `src/components/`         |   86.27%   |   87.50%   |   82.97%   |   86.00%   |
| `src/constants/`          |  100.00%   |  100.00%   |  100.00%   |  100.00%   |
| `server/geminiHandler.ts` |   80.76%   |   51.51%   |  100.00%   |   80.76%   |
