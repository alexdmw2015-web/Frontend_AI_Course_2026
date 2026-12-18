# Travel Planner

A travel-planning application with an Angular frontend and an Express API.

## Project structure

```text
travel-planner/
├── travel-planner-fe/
│   ├── src/app/
│   │   ├── core/                 # API services, models, and shared constants
│   │   ├── features/
│   │   │   ├── trips/            # Trip list, details, and create/edit form
│   │   │   └── favorites/        # Favorites page
│   │   └── shared/components/    # Reusable UI components
│   ├── src/environments/         # Frontend API base URL
│   ├── public/
│   ├── angular.json
│   └── postcss.config.json      # Tailwind CSS v4 PostCSS plugin
└── travel-planner-be/
    ├── src/
    │   ├── controllers/         # HTTP request/response handling
    │   ├── data/                # Initial mock trips
    │   ├── middleware/
    │   ├── routes/              # Express API routes
    │   ├── services/            # Trip search, filtering, and operations
    │   └── store/               # In-memory trip store
    └── server.js
```

The frontend uses standalone Angular components and lazy-loaded routes. The backend separates routes, controllers, services, and storage.

## Business logic

- Trips have a title, destination, dates, status, budget, image URL, notes, activities, weather summary, and favorite state.
- Supported statuses are `planned`, `ongoing`, `completed`, and `cancelled`.
- The trip list supports text search and country, status, and budget filters. Search and selected filters are sent together to the API.
- Cancelled trips are hidden from the trip list. The API's total-result metadata can still include cancelled trips.
- Trip details provide status updates, favorites, weather, activities grouped into a day plan, and editable notes.
- Trips are seeded from mock data and stored in memory. Changes made through the API are not persisted across backend restarts.
- Sample cover images are external Unsplash URLs.

The API is mounted at `/api`. It provides trip listing and search, trip creation and updates, status changes, activities, weather, notes, and favorite operations.

## Run locally

Requires Node.js and npm. Start the backend and frontend in separate terminals.

```bash
cd travel-planner-be
npm install
npm start
```

The API listens on `http://localhost:3000`. In another terminal:

```bash
cd travel-planner-fe
npm install
npm start
```

The frontend runs at `http://localhost:4200`; its development proxy forwards `/api` requests to the backend.

## Build and tests

From `travel-planner-fe`:

```bash
npm test -- --watch=false
npm run build -- --configuration development
```

From `travel-planner-be`, run the API with `npm start` or `npm run dev`. The backend package currently does not define a test script.

## Recent refactoring

### Trip details

- [trip-detail.component.ts](./travel-planner-fe/src/app/features/trips/trip-detail/trip-detail.component.ts) now derives the displayed activity list and day groups with Angular computed signals. Existing helper methods remain available, preserving the component's public methods.
- [trip-detail.component.html](./travel-planner-fe/src/app/features/trips/trip-detail/trip-detail.component.html) reads the derived values directly, avoiding repeated activity grouping during template checks.
- [trip-detail.component.spec.ts](./travel-planner-fe/src/app/features/trips/trip-detail/trip-detail.component.spec.ts) covers activity-source fallback, grouping order, status updates, and note saving.

### Trip list and API queries

- [trip-list.component.ts](./travel-planner-fe/src/app/features/trips/trip-list/trip-list.component.ts) now sends search and active filters together, relies on the API for country filtering, and exposes a derived list that excludes cancelled trips.
- [trip-list.component.html](./travel-planner-fe/src/app/features/trips/trip-list/trip-list.component.html) uses that visible list for cards, the empty state, and the displayed result count.
- [trip-list.component.spec.ts](./travel-planner-fe/src/app/features/trips/trip-list/trip-list.component.spec.ts) covers search/filter requests and cancelled-trip visibility.
- [trip-api.service.ts](./travel-planner-fe/src/app/core/services/trip-api.service.ts) shares query-parameter serialization between listing and search requests. The existing backend search route already accepts these filters, so no backend API route changes were needed.
- [trip-api.service.spec.ts](./travel-planner-fe/src/app/core/services/trip-api.service.spec.ts) verifies that search and filter parameters are serialized together.

### Shared formatting and Tailwind

- [format-budget.ts](./travel-planner-fe/src/app/shared/utils/format-budget.ts) centralizes USD budget formatting used by [TripDetailComponent](./travel-planner-fe/src/app/features/trips/trip-detail/trip-detail.component.ts) and [TripCardComponent](./travel-planner-fe/src/app/shared/components/trip-card/trip-card.component.ts).
- [format-budget.spec.ts](./travel-planner-fe/src/app/shared/utils/format-budget.spec.ts) covers currency formatting and rounding.
- [postcss.config.json](./travel-planner-fe/postcss.config.json) enables the Tailwind CSS v4 PostCSS plugin.
