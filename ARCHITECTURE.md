# Architecture — Senior Engineer Notes

## 1. Scaling Leaderboard for 50,000 Concurrent Users

**The Problem:** A naive approach of broadcasting every score update to every connected client creates an O(n) fanout problem — 50K clients all receiving 10 updates/second = 500K messages/sec on a single server.

**Solution — Tiered architecture:**

```
Clients ──► CDN Edge (Cloudflare) ──► WebSocket Cluster (per-tournament rooms)
                                            │
                                     Redis Pub/Sub (fan-out)
                                            │
                                     Leaderboard Service (sorted sets)
                                            │
                                     PostgreSQL (durable writes)
```

**Key decisions:**

- **Redis Sorted Sets** — `ZADD leaderboard:{tournamentId} {score} {playerId}` gives O(log N) updates and O(log N + K) range queries. `ZREVRANGE` with `WITHSCORES` returns the top-K in microseconds.
- **Horizontal WebSocket scaling** — Each server handles ~5K connections; a Redis Pub/Sub channel per tournament room allows any server to publish and all servers to relay to subscribed clients. Use Socket.io cluster adapter or a dedicated fanout service (Ably, Pusher).
- **Delta compression** — Instead of sending the full leaderboard on every update, send only `{ playerId, newScore, newRank }` deltas. Clients apply patches to their local state. This reduces message payload from ~10KB to ~50 bytes.
- **Leaderboard snapshots** — Serve initial leaderboard data via REST (cache in CDN with short TTL), then subscribe to WebSocket for incremental updates. This eliminates initial WebSocket load on page mount.
- **Throttled fan-out** — Batch score updates into 1-second windows per tournament, then emit one aggregated event. This converts O(players_scoring × clients) to O(clients) per second.
- **Presence counters** — Track viewer count with Redis HLL (`PFADD`) instead of a hash to reduce memory.

---

## 2. Preventing Unnecessary React Re-Renders

**Strategy applied in this codebase:**

| Technique | Where Used | Why |
|---|---|---|
| `React.memo` | `TournamentRow`, `LeaderboardRow`, `StatusBadge`, `AvatarCircle` | Prevents sibling re-renders during leaderboard score updates |
| `useCallback` | All event handlers passed as props | Stable reference prevents memoized children from re-rendering |
| `useMemo` | Sorted leaderboard array, total score computation | Avoids re-sorting on every render |
| Zustand selectors | `useLeaderboardStore(s => s.leaderboards[id])` | Only subscribes to the specific tournament's data, not entire store |
| `useRef` for prev score | `LeaderboardRow` | Tracks previous score without triggering re-render |
| Key stability | `playerId` as React key | Prevents list reconciliation from unmounting/remounting rows |
| TanStack Query `staleTime` | 30s for list, 60s for detail | Avoids redundant fetches that would cause query state updates |

**What to watch for at scale:**

- Context overuse — one `React.createContext` for global auth, separate Zustand slices for domain state
- Virtualization — mandatory for lists > 200 items (implemented via `@tanstack/react-virtual`)
- Concurrent Mode — wrap expensive trees in `startTransition` to keep input responsive during large leaderboard rerenders

---

## 3. WebSocket Reconnection Strategy

**Exponential backoff with jitter (production standard):**

```typescript
class ReconnectingSocket {
  private attempt = 0;
  private readonly MAX_DELAY = 30_000; // 30s cap
  private readonly BASE_DELAY = 1_000; // 1s base

  private getDelay(): number {
    // Full jitter: random(0, min(cap, base * 2^attempt))
    const exponential = this.BASE_DELAY * Math.pow(2, this.attempt);
    const capped = Math.min(this.MAX_DELAY, exponential);
    return Math.random() * capped;
  }

  reconnect() {
    const delay = this.getDelay();
    this.attempt++;
    setTimeout(() => this.connect(), delay);
  }

  onConnected() {
    this.attempt = 0; // reset on success
    this.resubscribeRooms(); // rejoin tournament rooms
    this.requestMissedEvents(); // fetch delta since last event ID
  }
}
```

**Additional production considerations:**

- **Heartbeat / ping-pong** — detect silent disconnects (NAT timeout, zombie connections) with a 25s ping interval and 5s pong timeout
- **Missed events recovery** — each event carries a monotonic `eventId`; on reconnect, client sends `SYNC { lastEventId }` and server replays missed deltas from a ring buffer or Redis stream
- **Visibility API** — pause reconnection attempts when `document.visibilityState === 'hidden'`; reconnect immediately when tab becomes active
- **Graceful degradation** — if WebSocket fails after 5 attempts, fall back to polling (`/api/tournaments/:id`) at 5s intervals with a banner notifying the user
- **Connection state UI** — the offline banner in this app is the first step; production apps should also show "reconnecting…" state

---

## 4. Frontend Architecture for 20+ Pages

**Recommended structure at scale:**

```
src/
├── app/                    # App shell, routing, providers
│   ├── router.tsx          # Central route definitions
│   └── providers.tsx       # QueryClient, AuthProvider, etc.
├── features/               # Feature-sliced design
│   ├── tournaments/
│   │   ├── api/            # Query hooks, mutations
│   │   ├── components/     # Feature-specific UI
│   │   ├── store/          # Zustand slices (scoped)
│   │   └── pages/          # Route-level components
│   ├── auth/
│   ├── analytics/
│   └── settings/
├── shared/
│   ├── ui/                 # Generic design system components
│   ├── lib/                # Third-party wrappers (axios, date-fns)
│   └── utils/              # Pure functions, formatters
└── types/                  # Global interfaces, enums
```

**Key architectural decisions:**

- **Feature-Sliced Design (FSD)** — co-locates all code for a feature (API, UI, state, pages) preventing cross-feature spaghetti. The rule: features can import from `shared/`, but never from each other directly (use a `public API` barrel export `features/tournaments/index.ts`).
- **Route-based code splitting** — every page in `features/*/pages/` is `React.lazy`-loaded. With 20+ pages, this keeps the initial bundle under 200KB gzipped.
- **Typed API layer** — generate TypeScript types from OpenAPI spec (e.g. `openapi-typescript`) instead of hand-writing interfaces. A single `npm run generate:api` keeps types in sync.
- **Centralized error boundary** — one `<ErrorBoundary>` per route segment with a `resetKeys={[location.key]}` so navigating away resets errors automatically.
- **Permission-based routing** — a `<ProtectedRoute>` HOC checks auth/role before rendering; unauthorized routes render a `<ForbiddenPage>` rather than redirecting to avoid UX confusion.
- **Shared query client** — single `QueryClient` instance at app root; features invalidate queries by tag (`queryKey: ['tournaments']`) rather than by specific key to allow coarse-grained cache busting.
- **State co-location** — server cache in TanStack Query, ephemeral UI state in component `useState`, cross-page shared state in Zustand (filter preferences, user settings). Avoid putting server data into Zustand.
- **Design token enforcement** — define colors, spacing, and typography in `tailwind.config.ts` only; no raw hex values in components. This enables theming by swapping the config.
