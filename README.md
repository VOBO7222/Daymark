# Daymark

A personal task workspace for keeping project work, priorities and due dates in one place. Built with React, Express, Node.js and MongoDB.

## Run locally

Requirements: Node.js 22.12 or newer, pnpm 11 and a running MongoDB instance.

1. Start MongoDB (`docker compose up -d` starts a local container).
2. Copy `.env.example` to `.env`. Set `MONGODB_URI` if your database is elsewhere.
3. `pnpm install`
4. `pnpm dev`, then open http://127.0.0.1:5173

The API listens on port 5050. If you change `PORT`, update the proxy target in `client/vite.config.js`. Restart `pnpm dev` after changing backend files.

Production: `pnpm build`, then `pnpm start`, and open http://localhost:5050.

An empty database receives seven example tasks on first connection. Set `SEED_DEMO=false` to skip them. `pnpm seed` initializes the demo explicitly.

## API

| Method | Path           | Result                      |
| ------ | -------------- | --------------------------- |
| GET    | /api/health    | API availability            |
| GET    | /api/tasks     | List tasks                  |
| POST   | /api/tasks     | Create a task, 201          |
| PATCH  | /api/tasks/:id | Update selected fields, 200 |
| DELETE | /api/tasks/:id | Delete a task, 204          |

Fields: `title`, `description`, `project`, `status`, `priority`, `dueDate`. Title and project are required. Status: To do, In progress, Done. Priority: Low, Medium, High. Dates: YYYY-MM-DD or empty. Errors return 400, 404 or 500 with `{ "error": "..." }`.

## Tests

`pnpm test` (uses mongodb-memory-server; first run downloads a MongoDB binary). Set `MONGODB_TEST_URI` to use an existing server instead.

## Structure

- `client/src`: React UI, API client, styles
- `server/src/models`: Mongoose schemas
- `server/src/services`: validation, data operations, demo seed
- `server/src/routes`: task endpoints
- `server/test`: integration tests

## Limitations

Single-user demo: fixed projects, no accounts, permissions, pagination or collaboration. Deletion is permanent. Due dates are calendar dates in the browser's local timezone.
