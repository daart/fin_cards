# Financial Cards refactoring plan

## Scope and baseline

This plan reviews the local working tree at `619b2b7`. The supplied review describes responsive cards, progressive loading, premium access gating, stable card order, code splitting, tests and setup documentation. The working order is Ratings Summary, Factor Grades, Quant Ranking. The original assignment and authoritative API schema were unavailable locally. Confirm the meaning of optional or empty API fields and the expected granularity of code splitting before changing those behaviors. [Project guidelines](AGENTS.md) · [Review](FIN_CARDS_REVIEW.md) · [README](README.md) · [API fixtures](src/testing-utils/mock-data.ts)

- `npm test -- --runInBand` passed all 23 tests in six suites. The free-user test expects two overlays and logs undefined query results from unstubbed premium requests. The shared renderer uses a module-level QueryClient with retries disabled. The performance suite inserts its own preload hints and checks an unused WebSocket mock. [Container tests](src/components/fin-card-container/__tests__/fin-card-container.test.tsx#L38) · [Test provider](src/testing-utils/test-wrapper-provider.tsx#L5) · [Performance tests](src/__tests__/performance.test.tsx)
- `npm run build -- --outDir /tmp/fin-cards-review.UcgTJn/dist` passed TypeScript and the Vite production build. It emitted two eagerly loaded JS files, an entry at 10.50 kB and a vendor chunk at 218.34 kB, plus CSS and gzip/Brotli copies. [Build script](package.json#L6) · [Build configuration](vite.config.ts)
- `npm run lint` exited with code 2 because ESLint 9 rejects the nested flat-config `overrides`. An in-memory flattening of the same config let lint run and exposed one error, an explicit `any` in the WebSocket test. As a small verification step after approval, move the test override to a top-level config entry and remove that vacuous assertion. Acceptance is a successful `npm run lint` with the existing rule enabled. [ESLint configuration](eslint.config.js#L22) · [WebSocket test](src/__tests__/performance.test.tsx#L47)
- A temporary jsdom harness ran the production bundle with fixture responses at the fetch boundary. It reproduced the access and request timing issues, row remounts, acceptance of a success-shaped HTTP 500 and a wrong-period payload, and the loss of content after both initial and background failures. Real-browser geometry remains unverified because headless Chrome and Firefox could not start in the sandbox. The live API contract was not exercised.

## Implementation order

1. **P0 access and requests.** Add HTTP status handling and validate the entitlement response, then gate premium mounting and start Quant Ranking independently. Remove the user Context once its consumers have moved. Cover the combined behavior in container tests. This is the recommended first approval.
2. **P0 row identity.** Add stable IDs and verify row preservation during progressive loading. This is a separate, small change.
3. **P1 reliability and layout.** Validate the remaining API payloads and configure bounded retry before building the failure UI. Repair responsive loading geometry, then verify per-period recovery and stale-data behavior at narrow and desktop widths. Keep card boundary recovery local.
4. **P2 simplification and build.** Make table and hook changes when they simplify the affected code. Review build settings separately and resolve the code-splitting requirement before changing chunks.

## P0 · Access and request correctness

### 1. Premium card mounting and fetching

Confirmed in the production bundle. After a free response, the app requested `/ratings-summary` and `/factor-grades/now` and put both results in the DOM under overlays. The 3m and 6m queries were already disabled for a confirmed free user. The user selector also coerces values with `Boolean()`, so a string such as `"false"` would grant premium. [FinCardContainer](src/components/fin-card-container/fin-card-container.tsx#L25) · [PremiumOverlay](src/components/premium-overlay/premium-overlay.tsx#L14) · [Ratings Summary state](src/components/ratings-summary/use-ratings-summary.tsx#L5) · [Factor Grades state](src/components/factor-grades/use-factor-grades-state.tsx#L14) · [User selector](src/api/user/selectors.ts#L4)

- Require an explicit boolean in a successful `/user` response. Keep the access decision in `FinCardContainer`, mount both premium cards only for confirmed premium users, and remove their overlay wiring. Treat a paused initial query as pending. Show a compact permission error with local retry when `/user` fails.
- Test pending, free, premium, HTTP error and malformed entitlement states at the fetch boundary. Pending, free and failed entitlement states must produce zero calls to Ratings Summary and all three Factor Grades endpoints, and no premium card headings or content. Successful premium access must show all three headings in the working order.
- Removing the overlay removes the free-user upgrade affordance. A terminal permission refresh error should hide restricted content while public content stays visible. On a premium-to-free response, verify that cached data stays hidden and in-flight premium requests cancel. Server-side enforcement belongs to the API. This repository has a single user endpoint, so a separate session store would add complexity without a current caller.

### 2. Quant Ranking starts independently

Confirmed. With the user response held pending, the only application request was `/user`. `FinCardContainer` also returns early on a user error, so the public card is unavailable in both cases. This belongs in P0 because it changes the same access branch. [FinCardContainer](src/components/fin-card-container/fin-card-container.tsx#L13) · [QuantRanking](src/components/quant-ranking/quant-ranking.tsx#L9)

- Mount Quant Ranking from the first render in a stable position in the component tree. Put permission feedback and the conditional premium sections above it. Let the existing query hooks start work when their owners mount.
- Hold `/user` pending and resolve Quant Ranking first. Its data must render before permission resolves and remain mounted through user success or failure. Delayed premium responses must leave the cards in the same order.
- Placing newly authorized cards above an already visible public card can move it vertically. Keep the permission feedback compact and check that focus and card identity survive. A requirement for zero movement during permission resolution would need an explicit decision about reserving space for free users.

### 3. HTTP errors and cancellation

Confirmed. All four request modules parse JSON without checking `response.ok`. The built app displayed a ranking from an HTTP 500 carrying a normal ranking body. Ratings Summary and Factor Grades pass an abort signal. User and Quant Ranking omit it. [User request](src/api/user/requests.ts#L5) · [Ratings request](src/api/ratings-summary/requests.ts#L5) · [Factor Grades request](src/api/factor-grades/requests.ts#L5) · [Quant Ranking request](src/api/quant-ranking/requests.ts#L5)

- Add a small shared GET helper that forwards the signal, checks status before body parsing and throws an `HttpError` with status for non-2xx. Keep JSON decoding and domain validation at the request boundary. Pass the TanStack Query signal through the user and ranking hooks as well.
- Cover 2xx, 403 and 500 with JSON bodies, invalid JSON, a rejected network request and abort through a query. An error status must reject even if its body matches a valid success payload. Aborting must cancel the underlying request and leave query cancellation semantics intact.
- Forwarding signals changes unmount behavior. An abandoned fetch stops warming the cache and may restart on remount. Verify remount and permission loss paths, and let fetch and TanStack Query handle cancellation directly.

### 4. Stable table row identity

Confirmed. `CardTableBody` calls `uuidv4()` during render. In the production probe, the Growth DOM row was detached and replaced when the 3m response arrived. [CardTableBody](src/components/card-table/card-table-body.tsx#L22) · [Ratings selector](src/api/ratings-summary/selectors.ts#L11) · [Factor Grades state](src/components/factor-grades/use-factor-grades-state.tsx#L41)

- Give each row a required `id`. Use the source analyst key for ratings and the factor key for grades. Key rows by that ID and remove the `uuid` dependency and its lockfile entry once its sole application use is gone.
- Retain a reference to a Growth row while a second period loads and assert it is the same DOM node after the update. Verify all ratings rows render with distinct keys even when display labels change.
- A display label or array index can collide or change when data is reordered. An explicit row ID covers both callers and avoids adding a generic row ID callback in this slice.

## P1 · Reliability and responsive behavior

### 5. Endpoint types and period strings

Confirmed. `ApiResponse` accepts arbitrary fields, rankings and ratings selectors assert nested shapes, and the Factor Grades hook, request and key factory each accept a plain `string` period. Quant Ranking also casts a list containing rank objects to a string-valued record. [API types](src/api/interfaces.ts#L1) · [Factor Grades key factory](src/api/factor-grades/keys.ts#L3) · [Ratings selector](src/api/ratings-summary/selectors.ts#L11) · [Rankings selector](src/api/quant-ranking/selectors.ts#L15) · [QuantRanking](src/components/quant-ranking/quant-ranking.tsx#L24)

- Use one `FactorPeriod` union for `now`, `3m` and `6m` across the hook, request and keys. Read JSON as `unknown`, validate each endpoint's known fields at its request boundary, and return domain data that selectors and components can consume directly. Preserve the existing query key values.
- Fixtures must yield the existing labels, grades, scores and ranks, including a zero score when supported. A wrong type for a known field must reach the query error path. Type checking must reject unsupported periods and infer the real value type for rankings.
- Tightening a contract can reject legitimate optional fields or future additions. Use the supported payloads to decide what is required, validate fields the app consumes, and use small endpoint-specific types. A shared response framework would duplicate the shape information already known by each endpoint.

### 6. Factor Grades normalization

Confirmed. `getCurrentFactorGrades` guesses the period from the shape and returns a raw payload whenever neither guard matches. The built app accepted `{ Growth: "D" }` as a 6m response even though the fixture uses a `data` array of tuples. [Factor Grades selector](src/api/factor-grades/selectors.ts#L5) · [Current guards](src/types/guards.ts#L6) · [Period fixtures](src/testing-utils/mock-data.ts#L9)

- Parse by the requested period. Read `{ current: grade }` values for Now, a string map for 3m, and `{ data: [[factor, grade], …] }` for 6m. Normalize these to one typed grade map and raise a payload error on invalid shapes before the data enters the query cache.
- Verify all three fixture formats, a wrong-period response, non-string grades, a malformed tuple and a missing optional factor. A permitted omission renders an unavailable value and a malformed field produces a period error.
- Confirm which omissions and empty results are valid using the API contract or observed fixtures. Focused parsers suit three small formats. A dependency such as Zod would need a separate reason and approval.

### 7. Automatic retry policy

Confirmed. The app creates a default QueryClient and provides no failure classification. The production probe saw one request and three automatic retries for invalid JSON. A parseable non-2xx may currently appear successful under finding 3. [App QueryClient](src/main.tsx#L8) · [Test QueryClient](src/testing-utils/test-wrapper-provider.tsx#L5)

- After status and payload errors are distinguishable, set one bounded policy for the current GET queries. Allow up to two retries for transient network and 5xx failures. End automatic retries for cancellation, malformed JSON or payloads and permanent 4xx. Treat 429 as a terminal attempt for now and revisit automatic retry if the API documents rate limits and provides a useful `Retry-After` contract.
- Check exact attempt counts with the app policy enabled and deterministic timing. A transient failure can recover under the cap, permanent errors end after the initial attempt, and a canceled request remains canceled.
- An overly broad policy delays the error UI and increases traffic. An overly narrow one surfaces temporary outages sooner. A single predicate and TanStack Query's existing backoff cover this app.

### 8. Local query recovery and empty states

Confirmed. `ErrorMessage` renders only the error text. Ratings Summary and Quant Ranking replace their normal content on error and can render empty table or list shells for valid empty data. [ErrorMessage](src/components/error-message/error-message.tsx#L3) · [RatingsSummary](src/components/ratings-summary/ratings-summary.tsx#L13) · [QuantRanking](src/components/quant-ranking/quant-ranking.tsx#L9) · [FinCardContainer](src/components/fin-card-container/fin-card-container.tsx#L13)

- Keep the relevant heading visible and use the owning query to distinguish initial loading, initial failure, a permitted empty result and populated data. Give recoverable errors one accessible retry action tied to that query's `refetch()`. Disable repeat activation while it runs.
- Test the supported empty and initial-error states and recover one card through its button. Only that endpoint should be called again, other cards should remain visible, and the page should stay mounted.
- Use a small shared message primitive that accepts an action when needed. A shared query-state component would obscure the different semantics of a single query, entitlement and the three-period card.

### 9. Independent Factor Grades failures

Confirmed. The state hook collapses three errors into one and the component replaces the entire card. In the production probe, an initial 6m failure removed already displayed Now and 3m grades while the other cards survived. [Factor Grades state](src/components/factor-grades/use-factor-grades-state.tsx#L65) · [FactorGrades](src/components/factor-grades/factor-grades.tsx#L14)

- Retain the three query results and model loading, data and initial failure per period in the existing state hook. Keep the table and period order. Use unavailable cells plus one labeled status and retry action per failed period, with room for those controls on mobile.
- Resolve Now and 3m in either order, fail 6m, and retry 6m. The earlier grades and their rows must survive and only the 6m endpoint should rerun. Cover the inverse case where Now fails and the historical data succeeds, and an all-failure state with usable recovery.
- Per-cell error messages would repeat the same failure five times. A single period-labeled action near the table keeps the shared table independent of query state and reduces visual clutter.

### 10. Background refresh failures

Confirmed. The feature components branch on any error ahead of data. After a successful rank render, a failed focus-triggered refresh replaced the ranking in the production probe. Ratings Summary and Factor Grades use the same error-first behavior. [QuantRanking](src/components/quant-ranking/quant-ranking.tsx#L9) · [RatingsSummary](src/components/ratings-summary/ratings-summary.tsx#L13) · [FactorGrades](src/components/factor-grades/factor-grades.tsx#L14)

- Use the query's distinction between an initial error and a refetch error with data. For transient refresh failures, keep the last values and add a compact stale-status message with local retry. Handle explicit access-denied responses and failed user authorization as access errors that suppress restricted data.
- After successful data, fail a background refetch. The last public or still-authorized values must stay visible with a refresh message and without an initial skeleton. A succeeding refresh clears the message. An access denial must hide the affected restricted values.
- Stale financial values need visible status. Derive the presentation from the existing query result to avoid synchronizing a second store.

### 11. Render boundary recovery

Confirmed. The fallback runs a callback that calls `invalidateQueries` and `resetQueries`, then reloads the tab. `CardSection` supplies this callback via a static fallback, so the Retry button never invokes the boundary's own reset function. [CardSection](src/components/card-section/card-section.tsx#L18) · [ErrorFallback](src/components/error-fallback/error-fallback.tsx#L15) · [Container state](src/components/fin-card-container/use-fin-card-container.ts#L4)

- Switch the section to a fallback render function and wire the library-provided `resetErrorBoundary` directly. Keep each card boundary and drop the container query reset wiring when it has no caller. Transport failures should use finding 8's local query path.
- Inject a transient render throw in one card. Other cards must survive, and retry must remount the failed card without navigating or clearing sibling caches. A persistent exception must show the fallback again.
- A local reset can retry a recoverable render failure, while malformed data needs protection at the API boundary. Adding cache invalidation to every exception would make unrelated network activity harder to predict.

### 12. Skeleton geometry and mobile clipping

Confirmed in source and emitted CSS. The shared table skeleton sets a 500px minimum width and larger row gaps than loaded content. Card sections set a 320px minimum width inside two padded wrappers and the app hides horizontal overflow. Ratings Summary loads in a flex skeleton before switching to a table, and Quant Ranking switches to a list plus a link. Factor Grades already uses cells as loading placeholders. The size of any layout shift remains unmeasured. [TableSkeleton](src/components/loaders/table-skeleton.tsx#L15) · [CardSection](src/components/card-section/card-section.tsx#L28) · [App](src/App.tsx#L7) · [RatingsSummary](src/components/ratings-summary/ratings-summary.tsx#L23) · [QuantRanking](src/components/quant-ranking/quant-ranking.tsx#L19)

- Remove the fixed minimums that exceed the content area. Match Ratings Summary placeholders to its table and Quant Ranking placeholders to its list spacing. Let labels wrap where practical and give a wide table a local horizontal scroll container if it still needs one.
- Use controlled response timing to compare loading and loaded layout at 320px, 375px and a desktop width. Placeholders and loaded content must fit the same card width, long industry names must wrap, and any local horizontal scrolling must expose every column. Record changes in card heights and the position of subsequent cards for each fixture resolution.
- A common fixed skeleton height would fit one fixture and become excess space for shorter or wrapping results. Match the structure and spacing for each feature. Treat responsive clipping as an acceptance issue and address it ahead of optional architecture cleanup.

### 13. Dynamic Tailwind columns

Confirmed. The production CSS has no rules for the runtime-generated `columns-3` and `columns-4` on rows, or for the literal `columns-2sm` on ranking list items. The table already gets columns from cells and the ranking item uses flex. [CardTableRow](src/components/card-table/card-table-row.tsx#L21) · [QuantRankingListItem](src/components/quant-ranking/quant-ranking-list-item.tsx#L31)

- Remove the unused column utilities during the layout change. Verify the production build and check that table column counts and ranking alignment are correct at narrow and desktop widths.
- A static mapping or Tailwind safelist would generate multi-column CSS for elements whose layout is already defined by table markup or flex. Add static sizing only if the viewport checks identify a concrete need.

## P2 · Targeted simplification and build tooling

### 14. Table contract

Confirmed. `ColumnDefinition.accessorKey` accepts any string, `TableItem` is an open index signature, and the row renderer asserts that the indexed value is present. The Factor Grades hook also casts its row array. [Table types](src/interfaces/Table.ts#L1) · [CardTableRow](src/components/card-table/card-table-row.tsx#L22) · [Factor Grades state](src/components/factor-grades/use-factor-grades-state.tsx#L65)

- When editing the table, introduce `CardTable<T extends { id: string }>` with small typed columns. A typed accessor for scalar fields covers both current tables. Use a typed render callback only if a feature needs custom cell content. Handle missing values explicitly and make rating and factor rows concrete types.
- Type checking must reject an invalid column accessor. Verify zeros, missing values, stable row IDs and existing labels and order in both cards.
- A flexible renderer could become a second UI framework. Keep one column model chosen against the two existing uses, with per-period query controls owned by Factor Grades.

### 15. Table component wrappers

Confirmed as a maintainability issue. Header and Body primarily forward data into markup. Row traverses columns and Cell owns label alignment and skeleton rendering. The table barrel exports internals that have no outside callers in this tree. [CardTable](src/components/card-table/card-table.tsx#L17) · [CardTableHeader](src/components/card-table/card-table-header.tsx#L8) · [CardTableBody](src/components/card-table/card-table-body.tsx#L16) · [CardTableRow](src/components/card-table/card-table-row.tsx#L16) · [CardTableCell](src/components/card-table/card-table-cell.tsx#L13) · [Exports](src/components/card-table/index.tsx)

- Fold Header and Body into the table when changing its type contract and keep the cell behavior co-located if it improves readability. Remove unused exports. Preserve semantic table sections, accessible column labels, row labels and loading placeholders in both cards.
- Check screen-reader semantics with queries for the table, row headers and column headers, plus progressive loading and visual alignment. Consolidation can accidentally change empty-header spacing or label alignment, so compare both tables and keep any component that makes their shared cell behavior clearer.

### 16. Financial constants in shared UI

Confirmed. `FACTOR_GRADES_COLUMNS`, `RATINGS_SUMMARY_COLUMNS` and `FACTORS` live in the shared table directory, although their consumers are the respective features. [Shared constants](src/components/card-table/constants.ts#L3) · [Factor Grades state](src/components/factor-grades/use-factor-grades-state.tsx#L1) · [Ratings Summary state](src/components/ratings-summary/use-ratings-summary.tsx#L1)

- Move column definitions and display order to their feature owners. If request validation needs factor identifiers as well, keep those identifiers in the Factor Grades domain with the types. Verify that shared table code has no financial constants and both cards keep their headings, labels and order.
- Define period identifiers once so API and UI stay aligned. A directory move beyond these constants would add churn with little benefit.

### 17. Forwarding feature hooks

Confirmed. `useQuantRankingState` renames fields and defaults the payload to an empty object. `useRatingsSummary` adds a static column list and an empty array default. Neither currently derives a substantial view model. [Quant Ranking state](src/components/quant-ranking/use-quant-ranking-state.tsx) · [Ratings Summary state](src/components/ratings-summary/use-ratings-summary.tsx)

- During local recovery changes, let each card call its API hook directly if the wrapper still just forwards fields. Keep query configuration in the API hooks and keep `useFactorGradesState` for three-query composition. Verify initial versus empty rendering, formatting and targeted retry through component tests.
- Removing wrappers changes import and mock points. If rating recovery develops real coordination, retaining its feature hook may keep the component clearer. A generic wrapper for renamed query fields adds little value.

### 18. AppContext and user data

Confirmed as redundant access. Context republishes the user query's selected data, loading flag and error. TanStack Query remains the underlying cache. The production consumers are the card container hook and Factor Grades state. [App](src/App.tsx#L9) · [AppContext state](src/context/app/use-app-state.tsx#L4) · [Container state](src/components/fin-card-container/use-fin-card-container.ts#L4) · [Factor Grades state](src/components/factor-grades/use-factor-grades-state.tsx#L14)

- Call the user query at the composition boundary in the access slice. Remove the provider and companion hooks once the authorization branch owns both premium cards. Update the test renderer and README to reflect the resulting data flow.
- Verify pending, free and premium tests using the QueryClient provider alone, with one user query key and no duplicate request path. Check tests that currently mock Context directly.
- The provider currently offers a convenient test seam, but it also turns missing data into a free-user default. A direct query result keeps unknown permissions distinguishable. Reintroduce Context only if shared client session behavior develops a concrete owner.

### 19. Trivial memoization

Confirmed. `useFactorGradesState` memoizes a five-row map and a three-flag object. No current consumer depends on those references for an effect or a memoized child. [Factor Grades state](src/components/factor-grades/use-factor-grades-state.tsx#L41) · [CardTable](src/components/card-table/card-table.tsx#L17)

- Compute the rows and flags directly while editing period state. Verify unchanged row DOM identity and progressive loading. The stable IDs from finding 4 are the relevant identity guarantee.
- A later consumer may benefit from reference stability, so reconsider if an effect, memoized child or profile demonstrates that need. Treat this as readability work.

### 20. Broad transitions

Partially confirmed. The only `transition-all` in the production sources is on `CardSection`. Loaders and the overlay use property-specific transitions. [CardSection](src/components/card-section/card-section.tsx#L28) · [TableSkeleton](src/components/loaders/table-skeleton.tsx#L15) · [PremiumOverlay](src/components/premium-overlay/premium-overlay.tsx#L16)

- Remove the broad transition while adjusting layout. Keep a specific transition only where a visible state actually changes that property. Verify loading, error and success at both viewport sizes and check reduced motion if an animation is introduced.
- Removing the class can change the feel of an existing animated property. Compare the UI before and after. Achieve layout stability through geometry.

### 21. Manual chunk matching

Confirmed. The broad `react` substring returns `vendor` before the `@tanstack/react-query` branch can run. The production build emitted `index-*.js` and `vendor-*.js` with no query or async feature chunk. [Vite chunk configuration](vite.config.ts#L24) · [Card imports](src/components/fin-card-container/fin-card-container.tsx#L1)

- Resolve the assignment's splitting requirement first. Keep a simple vendor split if that satisfies it. If a distinct query chunk is required, use package-aware matching. If deferred feature JavaScript is required, choose one justified lazy boundary and verify it preserves independent public fetching.
- Inspect emitted chunks and HTML preload links, then verify a production load with free and premium fixtures. The result must satisfy the agreed splitting requirement without delaying the public request behind premium work.
- Reordering two substring checks would create a new eagerly loaded chunk without demonstrating a benefit. Lazy-loading a card can add a code-to-data waterfall, so exercise its request timing before choosing that boundary.

### 22. Aggressive build settings and precompression

Confirmed that Vite uses Terser, global tree-shaking assumptions and compression plugins. The setting is a choice of minifier, with no custom Terser tuning. The build emitted gzip and Brotli files, and the manual `src/main.tsx` preload became a data URL with untransformed source. Delivery and performance gains remain unverified. [Build configuration](vite.config.ts#L8) · [Manual preload](index.html#L15) · [README build description](README.md#L64)

- In a tooling-only slice, restore safe tree-shaking and minification defaults, remove the source-entry preload, and retain compression only if the intended host serves those variants. Remove any build dependency made unused and update the README to match the verified deployment path.
- Build and inspect the generated HTML, chunk names and raw and compressed sizes before and after. Verify a production smoke load and the agreed split. If precompression is retained, verify `Content-Encoding` and negotiation on the intended host.
- Safer tree-shaking can retain initialization code and change bundle size. Changing minifiers or compression affects output and build time, and deployment configuration determines delivery. Keep settings whose purpose can be verified.

## Verification after approval

- Use a fresh QueryClient per test and controlled fetch fixtures keyed by URL, with deferred responses for sequencing. Exercise the real request and hook pipeline for permissions, status errors, parsing and recovery. Keep existing focused component tests where useful. A small fetch fixture is sufficient for these cases, and MSW can be reconsidered if HTTP fixture maintenance grows.
- After each slice run the relevant Jest tests. Before handoff run `npm test -- --runInBand`, `npm run lint` and `npm run build` on Node supported by the locked Vite version. The build includes TypeScript checking. Recheck the production output and browser behavior with delayed, denied and failed fixture responses at narrow and desktop widths.
- Record any contract clarification, browser limitation or remaining deployment question with the observed results. Implementation starts after approval of the first slice.
