# Travel Planner API

Express REST API with in-memory mock data.

## Run

```bash
npm install
npm start
```

Server runs at `http://localhost:3000`.

Health check: `GET /api/health`

## Main endpoints

- `GET /api/trips` — list trips
- `POST /api/trips` — create trip
- `GET /api/trips/:id` — get trip
- `PUT /api/trips/:id` — update trip
- `PATCH /api/trips/:id/status` — update status
- `PUT /api/trips/:id/notes` — update notes
- `POST /api/trips/:id/favorite` — toggle favorite
