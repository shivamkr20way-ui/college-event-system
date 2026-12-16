# Campusly frontend

A React and Vite frontend for the College Event Management API.

## Run locally

1. Start the API from the project root:

   ```bash
   npm --prefix server start
   ```

2. In another terminal, install and start the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. Open the local URL printed by Vite (usually `http://localhost:5173`).

The frontend reads `VITE_API_URL` from `.env`. It is set to
`http://localhost:5000/api` for the supplied backend. Vite proxies that local API
path during development, so no additional CORS setup is needed.

For deployment, set `VITE_API_URL` in Vercel to the backend API URL, including
`/api` (for example, `https://your-backend.onrender.com/api`). A backend root URL
without `/api` is also normalized automatically.

## Accounts and roles

Public registration creates a student account, matching the API's
`POST /api/auth/register` behavior. To enable the organizer dashboard, an
administrator must promote a trusted account in MongoDB; the server README
contains an example. The frontend does not submit a role during public signup.

## Build and lint

```bash
npm run build
npm run lint
```
