# TournamentRT — Real-Time Tournament Dashboard

A production-quality real-time tournament management dashboard built with React 18, TypeScript strict mode, and a full mock backend layer.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript (strict) |
| Routing | React Router v6 |
| Server State | TanStack Query v5 |
| Client State | Zustand v5 |
| Styling | Tailwind CSS v3 |
| Mock API | MSW v2 (Service Worker) |
| Real-Time | Mock Socket.io emitter |
| Build Tool | Vite |
| Date Utils | date-fns v4 |
| Virtualization | @tanstack/react-virtual v3 |

---

## Quick Start

```bash
# 1. Install all dependencies
npm install

# 2. Initialize MSW Service Worker (places mockServiceWorker.js in /public)
npx msw init public/ --save

# 3. Start the development server
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

> **Important:** Step 2 is required once after cloning. MSW intercepts all `/api/*` requests in the browser using a Service Worker. Without this file in `/public`, the mock API won't function.

---

## Folder Structure

```
src/
├── mocks/
│   ├── types.ts          # All shared TypeScript interfaces
│   ├── data.ts           # In-memory mutable seed data (15 tournaments)
│   ├── handlers.ts       # MSW request handlers (3 endpoints)
│   ├── browser.ts        # MSW browser worker setup
│   └── socket.ts         # MockSocketEmitter (real-time simulation)
├── components/
│   ├── ui/               # Badge, Spinner, Toast, EmptyState, Pagination, OfflineBanner
│   ├── layout/           # AppShell, TopNav, PageHeader
│   └── tournaments/      # TournamentRow, LeaderboardRow, StatusBadge, CreateTournamentModal
├── pages/
│   ├── TournamentsPage.tsx
│   └── TournamentDetailPage.tsx
├── hooks/
│   ├── useTournaments.ts
│   ├── useTournamentDetail.ts
│   ├── useRealtime.ts
│   ├── useCreateTournament.ts
│   ├── useToast.ts
│   └── useOnlineStatus.ts
├── store/
│   ├── tournamentStore.ts    # Filter/sort/pagination state
│   └── leaderboardStore.ts  # Real-time leaderboard state
└── utils/
    └── formatters.ts         # date-fns helpers
```

---

## MSW Setup Explained

MSW (Mock Service Worker) intercepts fetch requests at the network layer using a browser Service Worker, making it transparent to the application code. The app fetches `/api/tournaments` normally — MSW catches it before it reaches the network.

**Why this is needed:**
- Run `npx msw init public/ --save` once to copy `mockServiceWorker.js` to `/public`
- This file must be served at the root of your domain for Service Worker registration to succeed
- MSW is only activated in `DEV` mode (`import.meta.env.DEV`), so production builds make real network requests

**Mock endpoints:**
- `GET /api/tournaments` — paginated + filtered + sorted tournament list
- `GET /api/tournaments/:id` — single tournament with sorted leaderboard
- `POST /api/tournaments` — create tournament with validation

---

## Mock Socket Explained

`src/mocks/socket.ts` exports a `MockSocketEmitter` singleton that mimics the `socket.io-client` EventEmitter interface. No real WebSocket server is needed.

**Three simulation loops run on startup:**

| Loop | Interval | Event | Effect |
|---|---|---|---|
| Score updates | 2s | `score:update` | Updates 2–4 random LIVE players' scores |
| Player joins | 8s | `player:joined` | Adds a new player to a random UPCOMING tournament |
| Status changes | 30s | `tournament:status` | Transitions UPCOMING → LIVE → COMPLETED based on `startTime` |

The `useRealtime(tournamentId)` hook subscribes to these events and updates both the Zustand `leaderboardStore` and the TanStack Query cache.

---

## Performance Decisions

- **Code splitting** — `React.lazy` + `Suspense` on both page components reduces initial JS bundle
- **Memoization** — `React.memo` on `TournamentRow`, `LeaderboardRow`, `StatusBadge`, `AvatarCircle` prevents re-renders when only unrelated state changes
- **Debounced search** — 300ms debounce prevents a new API query on every keystroke
- **Virtual scrolling** — `@tanstack/react-virtual` kicks in for leaderboards > 100 entries, rendering only visible DOM nodes
- **Stable callbacks** — `useCallback` on all event handlers passed as props to memoized children
- **Ref-tracked flash** — Score flash animation uses `useRef` to compare previous vs current score, avoiding extra state
- **TanStack Query cache** — `staleTime: 30_000` avoids redundant refetches; real-time updates via `setQueryData` bypass the network entirely
