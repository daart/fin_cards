# Frontend engineering guidelines

## Scope and working agreement

- Treat the actual assignment, API contract, and acceptance criteria as the source of truth. This file defines engineering preferences, not extra product requirements.
- Follow the assignment's AI-use and confidentiality rules. If AI use is prohibited or unclear, stop before working on the actual submission and ask for clarification. Never conceal AI assistance or fabricate authorship, test results, or performance metrics.
- Before implementation, summarize requirements, identify ambiguities and risky edge cases, propose a small implementation plan and explain material architecture decisions. Wait for approval of the initial plan and major scope or dependency changes.
- Deliver the simplest complete solution. Prioritize correctness, user experience, maintainability, and reproducibility. Do not invent requirements or build a generic framework for a small feature.

## Stack

- Use React, TypeScript (strict), and Tailwind CSS. Prefer the existing stack and package manager.
- For a new client-side application, prefer Vite. Use Next.js App Router if the assignment requires it; keep interactive features in appropriately scoped Client Components and do not add SSR solely for its own sake.
- Use TanStack Query for asynchronous server state and React Hook Form for nontrivial forms. Use Zod for schema validation when justified.
- For Vite, prefer Vitest and React Testing Library; retain Jest if already configured or required. Use MSW for HTTP-level mocks when appropriate. Do not replace a provided API with mocks in the delivered app unless permitted.
- Ask before introducing new production dependencies or global state libraries.

## Organization and naming

Use this as a reference, not a mandatory directory scaffold. Organize by domain within each layer, similar to the Financial Cards project. Create files only when they have a real responsibility.

```text
src/
  api/
    client.ts
    <domain>/
      requests.ts
      keys.ts
      hooks.ts
      selectors.ts       # only if transformation is needed
      types.ts
  components/
    ui/                  # shared presentational primitives
    form/                # reusable RHF adapters, if needed
    <feature>/
      index.ts
      <feature>.tsx
      use-<feature>-state.ts  # only for meaningful orchestration
      constants.ts       # when useful
      __tests__/
  context/               # shared providers only when necessary
  interfaces/            # genuinely cross-domain types, if any
  testing-utils/
    custom-renderer.tsx
  mocks/                 # HTTP handlers and fixtures, if needed
  App.tsx
  main.tsx
```

- Prefer kebab-case file and folder names, PascalCase component/type names, camelCase functions and variables, and named exports. Use small explicit `index.ts` public entry points where helpful; avoid circular imports and large barrel files.
- Colocate feature-specific hooks, types, constants, and tests. Put reusable primitives in shared folders only when they have a genuine reusable responsibility.
- Keep components focused on rendering and interaction. Extract a feature state hook when it meaningfully composes queries, derives a view model, or coordinates actions. Do not wrap every simple component in a custom hook or split trivial JSX into many files.
- Prefer composition and explicit props to deep configuration objects, inheritance, or speculative abstractions. Use stable domain IDs for React keys; never generate random keys during render.

## API and server state

- `requests.ts`: typed HTTP functions; check `response.ok`, handle status codes and malformed responses, forward `AbortSignal` for cancellable queries, and expose actionable errors. Centralize shared transport behavior in a small client where useful.
- `keys.ts`: domain-specific query key factories with `as const`; include every parameter that affects the response or access scope.
- `hooks.ts`: own TanStack Query configuration, conditional `enabled`, query functions, select functions, and relevant mutation/invalidation behavior. Keep endpoints and query mechanics out of presentational components.
- `selectors.ts`: pure, independently testable transformations. Normalize inconsistent API DTOs into clear domain/view types. Keep transforms stable and avoid hiding invalid payloads behind type assertions.
- Validate untrusted API data at boundaries proportionately to the task. Avoid `any`, broad catch-all response types and unsafe casts; types alone do not validate JSON.
- Keep server state in the query cache. Use Context for genuinely shared session/UI concerns, not as a second query cache. Keep local UI state local; calculate derived state instead of storing copies.
- Fetch independent resources concurrently when allowed; dependent queries must wait for prerequisites. Handle late responses and changing query parameters correctly. Preserve available data during unrelated loading or failure when the requirements allow.
- Choose stale times, retries, and refetch behavior intentionally. Use one targeted recovery action instead of blindly combining invalidation, reset, and page reload. Do not use optimistic updates for sensitive financial mutations without explicit justification and rollback/reconciliation.
- Permission rules are functional requirements: do not mount restricted features or request restricted data for unauthorized users. A CSS overlay is not access control; real authorization belongs on the server.

## Forms and multi-step flows (when applicable)

- For one logical application wizard, prefer one `useForm` instance and `FormProvider` that remain mounted across steps. Use `shouldUnregister: false` for fields that must retain values when unmounted; explicitly clear or omit fields that become inapplicable.
- Use `Controller`/`useController` for custom controlled controls and `register` for simple native controls unless controlled behavior is required. Do not duplicate values in component state. Provide explicit defaults and accessible labels/errors.
- Keep navigation state local. Map steps to field paths and validate the active step before moving forward. Verify conditional and cross-field validation works even when later required fields are empty; use step-specific schemas or an explicit validation strategy if necessary. Revalidate the whole payload on final submission and direct the user to the first invalid step.
- Preserve values on Back/Edit navigation. Do not add browser persistence for sensitive personal/business data unless required. Reset invalid dependent selections on changes to their parent field.
- Use query hooks for remotely sourced dropdown options, including loading/error/empty states. Use mutations for submission, retain input on failure, map field errors, and guard against duplicate submission. Do not automatically retry non-idempotent operations unless the API guarantees safety.
- For financial amounts, use integer minor units or explicit decimal representations with documented currency precision. Format through `Intl.NumberFormat`; distinguish missing values from zero.

## UX, accessibility and performance

- Follow the supplied design and specified card/step order. Render independent content as soon as possible. Reserve appropriate skeleton dimensions, preserve stable layout, and distinguish initial loading from background refetching.
- Handle loading, empty, partial-success, denied and error states as relevant. Retry failed requests locally; avoid full-page reloads and losing user input. Use error boundaries for unexpected render failures, not as a substitute for normal query error UI.
- Prefer semantic HTML, native or proven accessible controls, visible keyboard focus, associated error messages, and sensible focus management. Validate mobile layouts and long text. Do not create a custom select or modal from scratch without need.
- Avoid premature memoization, random render keys, unnecessary effects, broad Context updates and excessive code splitting. Use lazy loading or vendor chunks when required or justified. Do not override bundler side-effect assumptions globally or add compression plugins without a concrete reason and verification.

## Testing and verification

- Test user-observable behavior using React Testing Library; prefer accessible roles/labels and `user-event` for interactions. Use test IDs only when semantic queries are insufficient.
- Colocate tests; use a shared custom renderer with a fresh QueryClient per test and predictable retry settings. Avoid real network requests and cache leakage between tests. Use MSW to test the real request and query pipeline; mock pure dependencies only when helpful.
- Cover acceptance criteria first: happy path, permissions, partial/loading/error states, validation, navigation/state retention, dependent data, retry, and duplicate submission where applicable. Add focused unit tests for nontrivial selectors, schemas and money utilities. Test actual absence of restricted content and requests when required.
- Use controlled/deterministic asynchronous responses. Do not rely on arbitrary sleeps, request ordering unless specified, brittle implementation snapshots, or test assertions that contradict the assignment.
- Run relevant tests after a coherent change. Before handoff, run the full test suite, type check/build and lint using the repository scripts. If possible, smoke-test the UI at desktop and mobile widths. Report commands and actual outcomes; do not claim unrun checks passed.
- README: setup and run instructions, architecture and state ownership, API/mock configuration, important trade-offs and limitations. Keep documentation consistent with the code and do not claim unmeasured performance improvements.

## Efficient collaboration

- Work on one approved, coherent slice at a time. Inspect relevant files first; avoid repeatedly scanning the full repository, dependency trees, generated output, or lockfiles without reason.
- Keep progress summaries short: changed files, decisions, checks, remaining risks. Ask when requirements conflict or an architectural change is material; do not ask for approval for every routine edit.
- Do not silently rewrite unrelated modules, run repeated broad review loops, or spawn multiple agents by default. If blocked after a reasonable targeted attempt, explain the blocker and propose the next step.
- Keep a small task-specific plan or checkpoint separately from this file if the work spans several sessions. Record decisions and open issues there; do not duplicate large prompts or source code in the plan.
- The developer must be able to explain every important design choice and submitted change. Support learning with concise trade-offs and examples, not just code generation.

## Change Control

- Analysis and implementation are separate phases.
- Never modify files during an analysis task.
- Present the proposed changes before implementation.
- Wait for explicit approval.
- List affected files before making changes.
- Do not modify unrelated files.
- Do not delete files without explicit approval.
- Do not perform opportunistic refactoring.
- Preserve existing behavior unless explicitly requested.
- Do not call external APIs during automated testing.
- Use deterministic local mocks.
- Implement one approved change at a time.
- Stop after completing the approved scope.