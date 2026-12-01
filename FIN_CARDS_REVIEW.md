# fin_cards — Engineering Review & Refactoring Plan

Repository: https://github.com/daart/fin_cards

## 1. Review context

Seeking Alpha frontend take-home assignment: build responsive financial cards with asynchronous API fetching, premium-user permission gating, progressive rendering, stable card ordering, loading states, TypeScript, modular code, code splitting, tests, and setup documentation. SSR, pixel-perfect styling, and advanced bundler optimizations were explicitly outside the evaluation criteria.

This document summarizes a previous static review of the repository. The findings refer to the reviewed version, not necessarily the current working tree. Build, tests, browser behavior, and performance were not independently measured. Scores are subjective engineering assessments, not Seeking Alpha's actual scorecard. Verify each finding against the current code before making changes.

## 2. Assessment

| Category | Score / 10 |
| --- | ---: |
| Code organization | 9 |
| Separation of concerns | 9 |
| Component architecture | 8 |
| State management | 8 |
| TypeScript | 7 |
| Testing | 7 |
| Requirements compliance | 7 |
| Performance implementation | 6 |
| Error handling | 5 |
| Unweighted average | 7.3 |

Overall: strong architectural foundation. Prefer targeted improvements over a rewrite. The main weaknesses are inconsistent abstraction boundaries, incomplete failure handling, and prioritizing build optimizations over basic rendering and network correctness.

## 3. Preserve these strengths

- API modules organized by domain: `requests.ts`, `keys.ts`, `hooks.ts`, and `selectors.ts` where justified.
- TanStack Query for server state, query key factories, and `AbortSignal` propagation.
- Feature-level component colocation, named exports, kebab-case filenames, and focused public entry points.
- Separate state hooks when they coordinate multiple queries, implement business rules, or construct nontrivial view models (e.g. `useFactorGradesState`).
- Progressive rendering and independent loading states, particularly per-period Factor Grades data.
- Error isolation between independent cards.
- Custom test renderer, realistic fixtures, colocated behavioral tests, and provider setup.

## 4. Prioritized findings and recommendations

### P0 — Correctness and critical fixes

| Finding | Required improvement | Acceptance criteria |
| --- | --- | --- |
| `FinCardContainer` / `PremiumOverlay`: premium cards are rendered behind an overlay for free users, contrary to the assignment. Premium queries also run. | Gate premium card mounting and fetching on confirmed permissions. Keep Quant Ranking available to all users. | Free users see only Quant Ranking; premium endpoints are not requested for free users or while authorization is unknown; premium users see all cards in the required order. Backend authorization remains necessary in a real system. |
| `CardTableBody`: `uuidv4()` is used as a React key during rendering. | Use stable, unique domain identifiers or a typed `getRowId` function. | Unchanged rows preserve their identity when another query completes or the table rerenders. |
| Request functions parse JSON without checking `response.ok`. | Introduce a minimal shared HTTP client and typed `HttpError`; preserve `AbortSignal`. | HTTP 4xx/5xx responses reject rather than resolve as successful data; network errors and cancellation behave correctly. |

### P1 — Architecture, typing, and reliability

| Finding | Recommended improvement |
| --- | --- |
| `CardTable` is split into Header, Body, Row, and Cell despite limited independent responsibilities. | Consolidate thin rendering wrappers. Keep separate components only where they own meaningful reusable behavior. Preserve semantic table markup. |
| `ColumnDefinition.accessorKey: string`, broad `TableItem` index signatures, and type assertions weaken the table contract. | Use `CardTable<T>`, typed columns (`render: (item: T) => ReactNode` or `keyof T` where appropriate), and `getRowId`. |
| Domain-specific `FACTOR_GRADES_COLUMNS`, `RATINGS_SUMMARY_COLUMNS`, and `FACTORS` live inside shared table code. | Move domain definitions to their respective features. Shared UI must not depend on financial domain logic. |
| Broad API response types and loosely typed period strings. | Define endpoint-specific response contracts and domain unions such as `"now" \| "3m" \| "6m"`. Avoid unchecked assertions. |
| Factor Grades normalization falls back to returning unrecognized data. | Validate and normalize endpoint-specific payloads into a common domain model. Reject malformed responses; distinguish missing optional values from invalid data. Use Zod or focused type guards according to project needs. |
| `ErrorMessage` handles query failures but does not offer a useful local retry. | Display loading, initial error, empty, and success states explicitly; provide `refetch()` for recoverable query failures. |
| Error boundary recovery combines query invalidation/reset with `window.location.reload()`. | Separate transport/query failures from unexpected rendering exceptions. Retry queries locally; reset rendering boundaries locally. Avoid full-page reloads. |
| One failed Factor Grades query replaces the entire table with an error. | Preserve successful periods and provide independent error and retry states for the failed period. |
| Default retry policy does not distinguish transient and permanent failures. | Retry transient GET failures a bounded number of times. Avoid automatic retries for permanent 4xx or malformed payloads; handle 429 appropriately if needed. Do not retry non-idempotent mutations automatically without a safe server contract. |
| Background refetch failures are not explicitly handled. | Where appropriate, retain last successful data, communicate refresh failure, and avoid replacing populated content with initial-load skeletons. |

### P2 — Simplification and performance

| Finding | Recommended improvement |
| --- | --- |
| `useQuantRankingState` and parts of `useRatingsSummary` mainly rename or forward query fields. | Remove intermediary hooks that add no meaningful behavior. Keep substantial composition hooks. |
| `AppContext` duplicates access to TanStack Query user data. | Use the query cache directly, preferably with permission decisions at the relevant container. Retain Context only if it owns meaningful session or shared client-state behavior. |
| Quant Ranking waits for `/user`, despite being available to all users. | Start independent authorized queries in parallel. Preserve card order and stable layout while permissions resolve; never prefetch premium data without confirmed access. |
| `useMemo` wraps trivial transformations and loading-status objects. | Remove memoization that has no measurable or structural benefit. Retain it where expensive computation or necessary reference stability justifies it. |
| Table skeleton geometry differs from content; fixed minimum widths and hidden overflow may clip mobile content. | Match loading and loaded geometry; prefer shared table layout or stable placeholders. Verify narrow and desktop viewports in a browser. |
| Dynamic Tailwind class construction (e.g. `columns-${columns.length}`) may not be detected by the compiler. | Use explicit class mappings or another supported styling mechanism. Verify generated CSS in the production build. |
| `transition-all` is used broadly. | Transition only relevant properties; do not treat animation as a substitute for preventing layout shifts. |
| `manualChunks` checks a broad `react` substring before `@tanstack/react-query`. | Correct the matching order or use explicit package-based chunk definitions. Verify actual output chunks. |
| Aggressive tree shaking, Terser tuning, and precompression add complexity without measured benefit. | Prefer safe defaults and simple code splitting required by the assignment. Do not assume gzip/Brotli artifacts improve delivery without server support. |

## 5. Error handling design

Keep responsibilities distinct:

| Layer | Responsibility |
| --- | --- |
| Shared HTTP client | Fetch, HTTP status checks, response parsing, typed HTTP errors, cancellation propagation. |
| Domain request / normalization | Validate external data and convert it into typed domain models. |
| TanStack Query | Server-state lifecycle, caching, request cancellation, bounded retry, refetch. |
| Feature component / view model | Loading, empty, error, partial success, stale-data feedback, local recovery. |
| React ErrorBoundary | Unexpected rendering exceptions and local boundary reset. |

A minimal HTTP client is sufficient; do not build a custom networking framework. Error boundaries are not a replacement for query error handling.

For Factor Grades, model each period independently, including initial loading, success, failure, and background refresh where relevant. A failed historical query must not discard successfully loaded current grades.

## 6. Testing and verification

- Prefer MSW at the HTTP boundary for integration tests over mocking request functions; use targeted unit mocks where isolation is useful.
- Create a fresh QueryClient per test and configure retries deliberately for deterministic tests.
- Derive tests from original assignment requirements, not just existing implementation behavior.
- Test free/premium permission gating and verify that unauthorized API requests never occur.
- Verify exact card order, independent rendering under different response delays, partial failures, and retry without reload.
- Cover HTTP 500, permanent 4xx, malformed payloads, and background refetch errors with existing data.
- Verify stable row identity during progressive loading where practical.
- Run the existing test suite, type check, lint, and production build. Inspect actual output chunks and manually verify responsive layouts and layout stability. Use profiling before making claims about performance improvements.

## 7. Refactoring sequence

- [ ] Inspect the current repository and reconcile these findings with the current working tree.
- [ ] Establish a baseline: run existing tests, type check, lint, and build using the project's actual scripts.
- [ ] Fix permission gating and update acceptance tests.
- [ ] Replace unstable React keys.
- [ ] Add shared HTTP error handling and validate error paths with tests.
- [ ] Implement typed API contracts and reliable normalization.
- [ ] Add local retry and independent Factor Grades failure handling.
- [ ] Simplify and strongly type CardTable; relocate domain-specific constants.
- [ ] Remove redundant state hooks and Context only where justified.
- [ ] Improve request scheduling, skeleton geometry, and responsive layout.
- [ ] Simplify and verify bundler configuration.
- [ ] Run all checks again and document trade-offs and remaining limitations.

## 8. Transferable rules for future take-home assignments

1. Treat the assignment text as the source of truth. Turn each requirement into acceptance criteria before implementation.
2. Prioritize correctness, authorization, error handling, and meaningful tests over architectural sophistication and speculative optimization.
3. An abstraction must hide complexity, centralize repeated behavior, or enforce a meaningful contract. A forwarding wrapper or a separate file is not automatically an improvement.
4. Keep domain knowledge inside the feature; shared UI and infrastructure should be domain-agnostic.
5. Keep server state in TanStack Query, form state in React Hook Form when used, and local UI state in React. Do not duplicate state across stores.
6. Use strict domain types, explicit API boundaries, stable React keys, independent authorized fetching, and local recovery from failures.
7. Design tests around observable behavior, edge cases, and product guarantees. Avoid testing implementation details unnecessarily.
8. Keep build tooling and dependencies proportional to the task. Measure before optimizing.
9. Be able to explain every architectural decision and trade-off independently. Follow the hiring company's AI-use rules for any actual assessment.

## 9. Instructions for Codex

Use this document as a review baseline, not an instruction to rewrite the repository automatically. First inspect the current code, verify which issues still exist, identify the affected files and propose an incremental plan. Distinguish confirmed defects from potential improvements. Preserve existing strengths and working behavior, except where that behavior contradicts the assignment. Ask for approval before implementation, keep changes scoped to the agreed phase, and report checks actually executed and any remaining blockers.

For a new take-home project, use this review as a source of lessons rather than as mandatory project-specific requirements. Follow the new assignment and its own `AGENTS.md` first.
