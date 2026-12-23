# College Event Management API

A beginner-friendly Express and MongoDB REST API for managing college events, student registrations, and organizer dashboards.

## Requirements

- Node.js 20.19.0 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Install and run

1. Open a terminal in the project root or in the `server` directory.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Set `MONGODB_URI` to your MongoDB connection string and replace `JWT_SECRET` with a long random value. Keep `.env` private.
5. Start the server:

   ```bash
   # From the server directory:
   npm start

   # Or from the project root:
   npm --prefix server start
   ```

   The API listens on `http://localhost:5000` by default. Change `PORT` in `.env` to use another port.

   For browser clients hosted on another origin, set `CORS_ORIGIN` to the frontend's origin
   (for example, `https://college-event-system-coral.vercel.app`). Multiple origins can be
   comma-separated. The current and previous deployed frontend origins are allowed by default.

## Sample events

To add five upcoming demo events to the database configured by `MONGODB_URI`, run:

```bash
npm --prefix server run seed
```

The seed command creates a demo organizer with a random password and adds events only
when they are not already present. Run it from a trusted environment configured with
the production `MONGODB_URI` to populate the deployed site; it does not run automatically
when the server starts.

## Roles

Public registration always creates a `student` account. This prevents a caller from granting themselves organizer or admin access. Assign those roles through a trusted administrative process in MongoDB. For the example database, after registering the organizer's account, you can run:

```javascript
use college_event_management
db.users.updateOne(
  { email: "organizer@example.com" },
  { $set: { role: "organizer" } }
)
```

Use the database named in your own `MONGODB_URI` if you changed the example value.

## Authentication

Register or log in to receive a token and user object. For protected routes, send:

```http
Authorization: Bearer <token>
```

### Authentication endpoints

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |

Register and login request bodies use JSON:

```json
{ "name": "Alex Student", "email": "alex@example.com", "password": "password123" }
```

## Event endpoints

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/events` | Public |
| GET | `/api/events/:id` | Public |
| POST | `/api/events` | Organizer or admin |
| PUT | `/api/events/:id` | Event creator or admin |
| POST | `/api/events/:id/register` | Student |
| GET | `/api/events/:id/registrations` | Event creator or admin |

Create an event by sending `title`, `description`, `category`, `venue`, `date`, `registrationDeadline`, and positive integer `maximumCapacity`. Dates should be ISO strings, such as `2026-12-20T10:00:00.000Z`. The event date must be in the future and the registration deadline cannot be after it. Use `"status": "cancelled"` in an update to cancel an event.

List events supports these query parameters:

- `period=upcoming` or `period=past` (based on event date)
- `title` (case-insensitive partial match)
- `category` (case-insensitive exact match)
- `date` (events on that calendar date)
- `status=upcoming` or `status=cancelled`

The organizer dashboard accepts `search` to match either student name or email, or separate `name` and `email` query parameters.

## Student registration endpoints

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/registrations/my` | Student |
| DELETE | `/api/registrations/:id` | Owning student |

Students can register only before the deadline for a non-cancelled event that has not started and still has seats. A registration can be cancelled only before both the event and its registration deadline.

## Responses and errors

Successful responses are JSON. Errors include a `message` field with a useful description. Common status codes are `400` for invalid input, `401` for missing/invalid authentication, `403` for insufficient permissions, `404` for missing resources, and `409` for duplicate registrations or full events.

## Project layout

- `models/` - Mongoose schemas and password hashing
- `routes/` - API route definitions
- `controllers/` - Request handling and application rules
- `middleware/` - Authentication, role checks, and error responses
- `app.js` - Express application and route mounting
- `server.js` - Environment loading, database connection, and server startup
