# SpaceX Explorer

A Next.js app for browsing SpaceX launches. You can filter by timeline, outcome, date range, and mission name, sort by date or name, and scroll infinitely through results. Clicking a launch opens a detail page with rocket and launchpad info. You can star launches and find them later under Favorites. Everything is backed by the public [SpaceX REST API v4](https://github.com/r-spacex/SpaceX-API) — no key needed.

## Running it

Node 20+ and npm. That's it.

```bash
npm install
npm run dev
```

Opens at `http://localhost:3000`, which redirects straight to `/launches`. For a production build it's the usual `npm run build && npm run start`.

The API URL is hardcoded to `https://api.spacexdata.com/v4` but you can override it:

```bash
# .env.local
NEXT_PUBLIC_SPACEX_API_URL=https://api.spacexdata.com/v4
```

## Why App Router

I used the Next.js App Router rather than Pages. The main reason was `generateMetadata` — each launch detail page (`/launches/[id]`) does a server-side fetch to pull the real mission name and description, so sharing a link gives you a meaningful `<title>` rather than just "SpaceX Explorer". The `<Suspense>` boundary on the list route also streams a skeleton immediately while the data loads client-side, which feels snappier than a blank page.

The routes are straightforward:

- `/` — server redirect to `/launches`
- `/launches` — server shell, client-fetched list behind `<Suspense>`
- `/launches/[id]` — server metadata, client-hydrated detail
- `/favorites` — client only, reads from localStorage

## Why React Query (and why a separate fetch layer)

I reached for React Query v5 rather than SWR or raw hooks. The thing that settled it was `useInfiniteQuery` — the launches list is infinite scroll, and React Query's built-in support for that is clean and well-tested. SWR's infinite story requires more wiring by hand.

Beyond that: per-resource stale times (rockets and launchpads barely change, so they cache for an hour; launch lists for 5 minutes), built-in deduplication so parallel components hitting the same query don't double-fetch, and the devtools panel during development.

The actual HTTP layer lives in `src/lib/api/client.ts` as a plain `apiFetch` function separate from React Query. React Query doesn't handle things like retry/backoff, typed errors, or abort-aware delays — so those live in the transport. The hooks just wire query keys and stale times. The separation means the fetch logic is testable without React involved.

```
components
  └─ hooks (useLaunches, useLaunch, useRocket, useLaunchpad)
       React Query — cache, dedupe, background refresh
       └─ src/lib/api/*
            apiFetch — URL building, JSON, ApiError, retry/backoff, AbortSignal
            └─ SpaceX API v4
```

## How state is managed

Filters, sort order, and search live in the URL via `useSearchParams`. This means any filtered view is shareable and can be saved as a bookmark, and the browser's back button just works. The React Query cache key is derived from the URL params, so changing a filter triggers a new (potentially cached) query automatically.

Favorites are stored in `localStorage` under `spacex:favorites`. No backend, no account — just a list of IDs that survives a page reload.

## SpaceX API — queries and pagination

Most of the interesting stuff goes through `POST /launches/query`, which accepts a Mongo-style filter body (the API uses mongoose-paginate-v2 under the hood). `buildLaunchQuery` in `src/lib/launchQuery.ts` translates the UI filters:

- Timeline → `upcoming: true | false`
- Outcome → `success: true | false` (only for past launches — upcoming ones have no outcome yet)
- Date range → `date_utc: { $gte, $lte }`, with the "to" date pushed to `23:59:59.999 UTC`
- Mission name → `{ $regex, $options: "i" }`, fired after a 300 ms debounce
- Sort → `{ date_utc: 1 | -1 }` or `{ name: 1 | -1 }`

Detail pages use plain `GET /launches/:id`, `/rockets/:id`, and `/launchpads/:id`. Favorites batch-load with `{ _id: { $in: [...] } }`.

Pages are 20 items. The response includes `hasNextPage` and `nextPage` which feed directly into `getNextPageParam` — no manual offset arithmetic.

## Retry and backoff

The fetch layer retries up to 3 times on `429` and `5xx` responses and on network failures. For `429` it reads the `Retry-After` header (accepting either a seconds value or an HTTP date) and waits accordingly. For server errors it backs off exponentially: 1s, 2s, 4s. `404` and other client errors aren't retried — they surface immediately.

All the delays are abort-aware, so if React Query cancels a request (because the user changed a filter before the retry fired), the wait is cut short and no stale request goes out.

There's also a lighter retry at the React Query level (`retry: 1` globally, disabled for 404s in `useLaunch`). The two compose naturally: transport handles transient failures, React Query handles the query lifecycle.

## Performance

A few things that would become problems at scale and were handled upfront:

**List virtualization.** Only the visible rows are in the DOM. Uses `@tanstack/react-virtual` (`useWindowVirtualizer`), so a list of 200+ launches renders the same as a list of 10.

**Infinite scroll prefetch.** An `IntersectionObserver` fires with a 400px `rootMargin`, so the next page starts fetching before the user reaches the bottom.

**Scroll restoration.** Scroll position is saved to `sessionStorage` when the page unloads and restored when returning to the list. Going to a detail page and hitting back drops you back where you were.

**Search debounce.** 300ms delay before the search term hits the API, so typing "Falcon" doesn't fire six requests.

**Request cancellation.** Every query passes an `AbortSignal` through to `fetch`, so stale in-flight requests get cancelled when the user changes filters.

## Accessibility

A few things worth calling out:

- The result count updates via `aria-live="polite"`, and the list has `aria-busy` while loading, so screen readers announce changes without being disruptive.
- `prefers-reduced-motion` is checked. If it's set, auto infinite-scroll is disabled and replaced with a manual "Load more" button — continuous motion on scroll can be uncomfortable for people with vestibular sensitivities.
- Errors render with `role="alert"` so they're announced immediately.
- The sort direction button is icon-only, so it has an explicit `aria-label`. Nav links get `aria-current="page"`.
- Form controls all have visible labels. Focus styles use `focus-visible` so they only show on keyboard navigation, not on click.

## Tradeoffs and what I'd do next

**The list isn't server-rendered.** The launches route uses `<Suspense>` with a client-fetched list, so the initial render is a skeleton rather than real content. The upside is simpler infinite scroll wiring with URL-driven filters. To fix this properly: prefetch page 1 server-side, `dehydrate` the React Query state, and `HydrationBoundary` it on the client so the first paint has real data.

**Search round-trips on every term.** The debounce helps, but each new search string is a network request. Worth adding `placeholderData: keepPreviousData` so the old results stay visible while the new ones load, instead of flashing a skeleton.

**Favorites are local only.** No account, no sync across devices. Fine for a demo, but if this were a real product you'd want server-side persistence.

**No tests.** The parts most worth covering: `apiFetch` (the retry logic, abort behavior, Retry-After parsing) and `buildLaunchQuery` (filter-to-query translation). Both are pure functions with no React dependency — straightforward to unit test.

**Single column on wide screens.** The virtual list is one column regardless of viewport width. A multi-column layout would make better use of space on desktop.

## Known issues

- `LaunchFilter.tsx` calls `setState` synchronously inside a `useEffect` (to sync the debounced search input back from URL params). It works but ESLint flags it under React 19's stricter rules.
- `LaunchList.tsx` reads `listRef.current` during render to initialize the virtualizer's `scrollMargin`. Also flagged by ESLint for the same reason — refs should only be read in effects or handlers.
- No server-side prefetch for the list (covered above).
- Favorites batch-load everything at once — no pagination. Fine up to maybe a few dozen favorites, gets unwieldy beyond that.
- Error messages are generic except for 404. A real app would have friendlier copy per error type.
- Mission patch images have no fallback if the API returns `null` for `links.patch.small`.

## Todo

### Charts and statistics

The first thing I'd add is a stats page showing launch history visually — bars for each year broken into successes and failures, with a line on top showing the success rate over time. I'd use Recharts for this because it works naturally with React rather than fighting it. The data already exists in the API, you just need to fetch it once and do some simple grouping math. I'd make it a separate page rather than cramming it into the existing launches view, since it's a fundamentally different way of looking at the data. One thing I'd also make sure to do is include a hidden table with the same numbers for screen readers, since charts are basically invisible to them.

### Offline support

The tricky part here is that the main API uses POST requests to fetch launch lists, and browsers can only natively cache GET requests. The cleanest solution is to add a thin server-side proxy endpoint that accepts a normal GET request and translates it into the POST the API expects behind the scenes. Once that exists, a service worker can cache responses the standard way. Individual launch detail pages are easier — those are already GET requests and can just be served from cache when offline. Saved favorites would also survive offline since the IDs are already stored locally.

### Faster initial page loads

Right now the detail pages fetch data twice — once on the server to build the page title, and then again on the client to actually display the content. That's wasteful and causes a loading flash that shouldn't exist. The fix is to do the fetch once on the server and hand the result directly to the client component, which then finds it already waiting and renders immediately. For the ~200 historical launches, you could go further and pre-build all the pages at deploy time so they're served instantly from a CDN with no server involved at all.

### Side-by-side launch comparison

I'd add a way to pick two launches from the list and compare them in a split view. The UX would be a small floating bar at the bottom of the screen where selected launches accumulate — once you have two, a button takes you to a dedicated comparison page. That page URL would contain both IDs, so comparisons are shareable links. The comparison itself would lay the two launches out in columns and subtly highlight any fields where the values differ, making the differences immediately obvious.
