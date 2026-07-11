 Amrutam App

A production-ready Ayurvedic  App built with React Native, TypeScript, and Expo Router. The application is organized around three fully independent feature modules: Consultation, Shop, and Health Records. The primary focus of this implementation is engineering quality, covering architecture, scalability, performance, offline resilience, and developer experience, rather than pixel-perfect UI.

---

1)  Technology Stack

- React Native with Expo SDK 54
- TypeScript throughout the entire codebase
- Expo Router for file-based navigation
- TanStack Query for server-state caching and async data lifecycle
- Zustand for persistent user workflow state
- AsyncStorage for offline-safe local persistence
- NetInfo for network state detection
- Jest with React Native Testing Library for unit and integration tests

---

2) Getting Started

Install dependencies

```
npm install
```

Start the development server with cache cleared

```
npx expo start -c
```

Run lint checks

```
npm run lint
```

Run the test suite

```
npm test -- --runInBand
```

---

4)  Folder Structure

```
AmrutamApp/
  app/                         Entry points and route layouts for Expo Router
    _layout.tsx                Root layout: providers, error boundary, stack routes
    modal.tsx                  Global modal screen
    (tabs)/                    Tab navigator shell and primary module screens
      _layout.tsx              Tab bar configuration
      consultation.tsx         Consultation module tab entry
      shop.tsx                 Shop module tab entry
      records.tsx              Health Records module tab entry
      index.tsx                Home / landing tab
      explore.tsx              Explore tab
    consultation/
      [id].tsx                 Doctor detail and booking screen
      upcoming.tsx             Upcoming bookings list
    records/
      [id].tsx                 Individual health record detail
    shop/
      [id].tsx                 Product detail screen
      cart.tsx                 Cart screen
      wishlist.tsx             Wishlist screen
      checkout.tsx             Checkout summary screen

  src/
    modules/                   Feature modules, one per product domain
      consultation/
        domain/                Business types and booking validation logic
        data/                  Mock doctor generation and TanStack Query hooks
        state/                 Zustand booking store (persisted)
        __tests__/             Unit tests for booking business logic
      shop/
        domain/                Product types and business rules
        data/                  Large-scale product generation and filter hooks
        state/                 Zustand cart store and wishlist store (persisted)
        __tests__/             Unit tests for product filtering and sorting
      records/
        domain/                Health record types and tag definitions
        data/                  Timeline data generation and grouped query hooks
        state/                 Zustand store for reviewed/pinned record actions
        __tests__/             Unit tests for month/year grouping logic

    shared/                    Platform-level capabilities shared across modules
      api/
        http-client.ts         Centralized HTTP abstraction with timeout and error mapping
      config/
        env.ts                 Environment variable access and validation
        feature-flags.ts       Runtime feature flag resolution
        localization.ts        English and Hindi string maps and locale switching
      monitoring/
        logger.ts              Structured logging utility with severity levels
      providers/
        app-providers.tsx      Single provider tree: QueryClient, Toast, ErrorBoundary
      state/
        query-client.ts        TanStack QueryClient configuration with retry and stale time
      storage/
        app-storage.ts         AsyncStorage adapter with error-safe wrappers
        storage-keys.ts        Centralized key constants for all persisted data
      sync/
        offline-queue.ts       Write operation queue with retry tracking
        sync-handlers.ts       Flush logic triggered on network reconnect
      types/
        app-error.ts           Typed application error categories
        result.ts              Result type for safe error propagation without exceptions
      ui/
        error-boundary.tsx     React class-based global error boundary with fallback UI
        toast/
          toast-provider.tsx   Global toast system for recoverable user feedback

  assets/                      Static images and icon assets
  components/                  Shared primitive UI components
  constants/
    theme.ts                   Design tokens: colors, spacing, typography, dark mode
  hooks/                       Shared React hooks
```

---

5) Architectural Decisions

The application follows a feature-first modular monolith pattern. Each module owns its domain types, data access, and state. No module imports from another module's internals. Shared platform capabilities live in the shared folder and are available to all modules without creating circular dependencies.

This structure was chosen because it mirrors how real product teams are organized. A developer working on the Shop module does not need to understand Consultation internals to make changes safely. Each module can be extracted into its own package in the future if the team grows to a point where a monorepo split makes sense.

Expo Router is used instead of React Navigation configured manually. This gives file-based route ownership per screen, which aligns with the modular structure and reduces boilerplate navigation configuration.

The HTTP client is a single centralized abstraction that all data hooks go through. This means timeout policies, error mapping, JSON safety parsing, and logging are enforced in one place. Individual modules do not make raw fetch calls.

Error boundaries wrap the entire provider tree. Module level screens do not need to implement their own fallback UI. Unhandled render errors are caught at the top and surface a recovery prompt to the user.

---

6) State Management

There are three layers of state in this application and each serves a distinct purpose.

TanStack Query manages all data that originates from or would originate from a remote source. It handles cache lifecycle, stale time, background refresh, retry behavior, and loading and error state exposure to screens. Doctor listings, product catalogs, and health record timelines are all managed here.

Zustand manages user workflow state that persists across sessions. Cart contents, wishlist items, and confirmed bookings belong here. Zustand stores are hydrated from AsyncStorage on mount so state survives app restarts and is always available offline.

Local React component state manages ephemeral interaction state such as the active search string, the selected filter values on a listing screen, or a currently expanded accordion. This state does not need to survive navigation or restarts.

This three-layer split prevents over-centralizing state, avoids unnecessary re-renders from global stores tracking screen-level concerns, and keeps each layer easy to reason about in isolation.

---

7) Performance Optimizations

The application is designed and validated against the following data volumes: 5000 doctors, 20000 products, and 10000 health records. The following techniques are applied to keep the UI smooth at these scales.

Virtualized rendering: All large lists use FlatList or SectionList, which render only the visible window of items. Items outside the viewport are not in the React tree. Initial render time and memory pressure are both bounded regardless of dataset size.

Memoization: Filter, sort, and grouping computations are wrapped in useMemo with precise dependency arrays. Computations do not re-run on unrelated state changes. List item components are wrapped with React.memo to prevent re-renders when parent state changes but item data does not.

Incremental loading: The product list uses page-based incremental data growth. The initial screen renders a bounded first page, and additional pages are appended as the user scrolls, reducing the cost of the first render frame.

Stable references: Zustand selectors are written with shallow equality checks where relevant to prevent unnecessary subscriber notifications when object identity changes but values do not.

Query deduplication and caching: TanStack Query deduplicates in-flight requests and returns cached data immediately on revisit. Users navigating back to a previously loaded screen see data instantly without waiting for a network round trip.

---

8) Offline Strategy

The app is designed to keep core user workflows functional when there is no internet connection.

Local persistence of critical state: Cart contents, wishlist items, and confirmed bookings are stored in AsyncStorage via their Zustand stores. These are available immediately on load regardless of network status.

Cached query data: TanStack Query is configured with stale times appropriate for each dataset. Previously fetched listings are served from cache on subsequent visits and do not block the UI waiting for a network response.

Offline write queue: Any write operation that fails due to no connectivity is placed in the offline queue. The queue stores the operation type, payload, and a retry count with a defined maximum.

Automatic sync on reconnect: NetInfo monitors connectivity changes. When the network becomes available, the sync handler reads the queue and replays pending operations through the HTTP client. Successfully synced operations are removed from the queue. Operations that fail after exceeding the retry limit are logged and cleared to prevent the queue from growing unboundedly.

Graceful degradation: Screens that depend on remote data display appropriate empty states or cached data when offline, rather than crashing or showing unhandled errors.

---

9) Reliability

The application handles failure scenarios at multiple layers.

HTTP layer: All requests go through the centralized HTTP client which enforces a configurable timeout. Responses are parsed through a safe JSON wrapper that catches malformed payloads and returns a typed error instead of throwing. HTTP error codes are mapped to typed application error categories.

Typed error propagation: Domain functions and data hooks use a Result type for operations that can fail. Errors are explicit in the type signature rather than thrown as exceptions, making failure paths visible to callers at compile time.

Error boundary: A React class-based error boundary wraps the provider tree. Any unhandled error during rendering is caught, logged, and replaced with a recovery UI rather than crashing the app entirely.

Toast system: Recoverable errors and user feedback are surfaced through the global toast system. Screens trigger toasts for failed operations rather than leaving the user without feedback.

Session and partial response handling: The HTTP client validates response structure before passing data to callers. Partial or empty responses are treated as typed errors and surfaces in the same error handling flow as network failures.

---

10) Bonus Features Implemented

Feature flags: A feature flag module reads flag values from a configuration source and exposes them to the app at runtime. Feature-gated UI branches check the flag value rather than hardcoding behavior, making it possible to enable or disable features without a code change.

Localization: Two locales are implemented, English and Hindi. A locale switcher updates the active locale and all localized strings re-resolve. Navigation labels, module UI text, and selected screen copy all participate in the localization system.

---
11) Testing

Tests are written with Jest and React Native Testing Library. The following areas are covered.

Booking logic tests verify slot availability checks, conflict detection, double booking prevention, and expired slot handling. These cover the core correctness requirements of the consultation booking domain.

Booking flow tests verify the end-to-end sequence of selecting a doctor, choosing a slot, and confirming a booking through the state layer.

Product filter and sort tests verify that multi-filter combinations, sort orders, and edge cases such as empty results and single-item results produce correct output from the filtering utility.

Health record grouping tests verify that records are correctly bucketed by month and year, that the sort order within and across groups is correct, and that empty groups are not surfaced.

---

12) Trade-offs Made

Backend simulation: All data is generated in-process using seeded generators rather than calling a live backend. This was done to keep the assignment self-contained and to validate architecture and performance patterns without requiring external infrastructure. The HTTP client and query layer are fully wired and would work with real endpoints by replacing the data hooks data source.

Sync simulation: Offline sync handlers are wired to the HTTP client and queue, but the sync target endpoints are mock-compatible paths. The architecture and retry behavior are real. The endpoints are stand-ins.

Limited end-to-end test coverage: End-to-end tests covering full navigation flows were scoped down to one representative flow given the time constraint of the assignment. The architecture supports adding more with the existing testing setup.

No biometric authentication: Biometric auth was deprioritized in favor of implementing the core reliability, performance, and offline features which carry higher evaluation weight.

---

13) Future Improvements

Replace generated data with real backend repository connections per module, with environment-specific base URLs for staging and production.

Add more end-to-end tests covering route-level user journeys including navigation state, deep link resolution, and tab switching behavior.

Integrate remote config so that feature flags are fetched and updated from a server without requiring an app release.

Build out the attachment pipeline for health records to support actual image and PDF preview rendering rather than thumbnail placeholders.

Add crash reporting integration through the monitoring layer so production errors are captured with full context in an external observability tool.

Add performance monitoring instrumentation to identify slow render paths in production builds under real device conditions.

Expand localization beyond two languages and wire locale selection to device settings as a default.

Implement biometric authentication for securing access to health records and the checkout flow.
