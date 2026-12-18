# Order Management Backend

Express + TypeScript backend for an Admin Dashboard course focused on refactoring and optimization.

The project intentionally looks like a small production-like codebase that has grown over time: the architecture is normal and the API is stable, but some services and helpers are a little overloaded on purpose.

## Quick Start

```bash
npm install
npm run dev
```

The API runs on `http://localhost:3000` by default. Set `PORT` in `.env` to change it.

## Scripts

```bash
npm run dev
npm run build
npm start
```

## API

Base URL: `http://localhost:3000`

| Method | Path | Description |
| --- | --- | --- |
| GET | `/orders` | List orders with filters and sorting |
| GET | `/orders/stats` | Get order statistics |
| GET | `/orders/:id` | Get one order |
| PATCH | `/orders/:id/status` | Update order status |
| PATCH | `/orders/:id/priority` | Update order priority |

## Query Params

`GET /orders` supports:

- `search`: searches by order number and customer name.
- `status`: one of `pending`, `processing`, `shipped`, `delivered`, `cancelled`.
- `priority`: one of `low`, `medium`, `high`.
- `sortBy`: one of `createdAt`, `total`, `priority`, `status`.
- `order`: `asc` or `desc`.

## Examples

```bash
curl "http://localhost:3000/orders"
curl "http://localhost:3000/orders?search=smith&status=delivered&sortBy=total&order=desc"
curl "http://localhost:3000/orders/stats"
curl "http://localhost:3000/orders/ord_001"
curl -X PATCH "http://localhost:3000/orders/ord_001/status" \
  -H "Content-Type: application/json" \
  -d '{"status":"processing"}'
curl -X PATCH "http://localhost:3000/orders/ord_001/priority" \
  -H "Content-Type: application/json" \
  -d '{"priority":"high"}'
```

## Business Rules

- Revenue is calculated only from delivered orders.
- Updating status or priority refreshes `updatedAt`.
- Data is stored in memory, so changes are reset when the server restarts.

## Project Structure

```text
src/
├── main.ts
├── app.ts
├── shared/
└── features/
    └── orders/
```
