# Campusly — College Event Management

A beginner-friendly MERN stack project for discovering college events, managing registrations, and organizing campus activities.

## Features

- Browse upcoming and past events; search and filter by title, category, and date.
- Register for events as a student and manage your registrations.
- Create and manage events as an organizer or admin.
- Review event attendees and search by student name or email.
- Authenticate with JWT-backed accounts and role-protected features.

## Project structure

- [`frontend/`](./frontend/) — React, Vite, Tailwind CSS, and Axios application.
- [`server/`](./server/) — Express REST API, Mongoose models, and authentication.
- [`server/README.md`](./server/README.md) — API routes, request details, and backend guidance.

## Requirements

- Node.js 18 or newer
- MongoDB running locally or a MongoDB Atlas connection string

## Run locally

### 1. Configure and start the API

If `server/.env` does not already exist, copy the example configuration:

```bash
cp server/.env.example server/.env
```

Set `MONGODB_URI` to your MongoDB connection string and replace `JWT_SECRET` with a long random value. Keep `server/.env` private.

Install the server dependencies and start the API from the project root:

```bash
npm --prefix server install
npm --prefix server start
```

The API listens on `http://localhost:5000` by default.

To populate the event list with sample events, run `npm --prefix server run seed` from
the project root after configuring `server/.env`.

### 2. Start the frontend

In a second terminal, install dependencies and run Vite:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. The frontend's [`frontend/.env`](./frontend/.env) points to `http://localhost:5000/api`; Vite proxies local API requests during development.

## Accounts and roles

Public registration creates student accounts only. This is enforced by the API so users cannot assign themselves organizer or admin access. To enable the organizer dashboard, register the account first, then promote that trusted account through an administrative MongoDB process. For example:

```javascript
use college_event_management
db.users.updateOne(
  { email: "organizer@example.com" },
  { $set: { role: "organizer" } }
)
```

Use the database named in `MONGODB_URI` if it differs from `college_event_management`. See [`server/README.md`](./server/README.md) for additional API and role guidance.

## Build and lint the frontend

Run these commands from the project root:

```bash
npm --prefix frontend run build
npm --prefix frontend run lint
```
