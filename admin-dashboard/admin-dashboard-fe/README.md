# Order Management Admin Dashboard

Angular frontend for a lesson about refactoring and optimization in a realistic growing admin application.

The app is intentionally not a perfect architecture. It is fully functional, but some code is shaped like a typical enterprise frontend that has grown over time: large components, duplicated mapping, repeated formatting, business logic in components, and duplicated RxJS loading flows.

## Tech Stack

- Angular 21
- TypeScript
- Angular Router
- RxJS
- Standalone components
- Angular services
- Tailwind CSS v4 with project-level CSS utilities

## Backend

Run the backend on:

```bash
http://localhost:3000
```

In development, API requests use the `/api` prefix (see `environment.development.ts`). The dev server proxies `/api/*` to `http://localhost:3000` via `proxy.conf.js`. This avoids clashing with Angular routes such as `/orders` and `/orders/:id`.

Expected API:

- `GET /orders`
- `GET /orders/:id`
- `PATCH /orders/:id/status`
- `PATCH /orders/:id/priority`
- `GET /orders/stats`

## Run Locally

Install dependencies:

```bash
npm install
```

Start the Angular dev server:

```bash
npm start
```

Open:

```bash
http://localhost:4200
```

## Features

- Orders table with customer name, order number, status, priority, total, created date and actions.
- Search by customer, company, email or order number.
- Client-side filtering by status and priority.
- Client-side sorting by customer, order number, status, priority, total and date.
- Statistics cards from `GET /orders/stats`.
- Order details page with customer info, order metadata, items, notes and totals.
- Status and priority updates from both list and detail pages.
- Loading states, retryable errors and disabled controls while saving.

## Refactoring Exercise Map

Good local refactoring candidates:

- `src/app/features/orders/orders-list/orders-list.component.ts` and `src/app/features/orders/order-detail/order-detail.component.ts` duplicate `getStatusClass`, `getPriorityClass`, `formatCurrency` and `formatDate`.
- `src/app/features/orders/orders-list/orders-list.component.html` contains repeated badge and select markup that could become small standalone components.
- `src/app/shared/helpers/order.helpers.ts` is only a partial extraction, leaving the codebase in a realistic half-refactored state.

Good Agent-mode refactoring candidates:

- Split the large `OrdersListComponent` into filters, stats and table components.
- Move search/filter/sort behavior out of the component into a focused service or computed state.
- Consolidate repeated status and priority update flows from list and detail pages.
- Separate HTTP concerns from UI display mapping in `OrderService`.

## Verification

Build:

```bash
npm run build
```

Unit tests:

```bash
npm test
```
