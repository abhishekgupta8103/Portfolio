# Architecture & API Reference

## Active application

- `client/`: React/Vite single-page portfolio with a responsive portrait-led hero; Framer Motion honors the user's reduced-motion preference.
- `api/`: Express API with Mongoose models for projects, contact messages, and anonymous visit counts.
- `server/`: Original Spring Boot API retained from the existing project; it is not used by the current client.

The client sends requests to `VITE_API_BASE_URL` (default `http://localhost:8080/api`). The Node API loads its configuration from `api/.env`.

## Public endpoints

- `GET /api/health` — API readiness.
- `GET /api/projects` — Visible project case studies, newest first.
- `POST /api/contact` — Validates and stores a contact message; optionally sends an SMTP notification. Response includes `notificationStatus` (`sent`, `failed`, or `not_configured`) so the client never claims an email was sent when it was not.
- `POST /api/analytics/visit` — Deduplicates an anonymous session visit; does not store raw IP addresses.
- `GET /api/analytics/stats` — Aggregated visit count.

## Authentication and admin endpoints

`POST /api/auth/login` authenticates the environment-configured administrator and returns a 24-hour HS256 JWT. All `/api/admin/**` routes require that token in the `Authorization: Bearer <token>` header.

- `GET /api/admin/dashboard` — Visit, message, and project counts.
- `GET /api/admin/messages` — Contact messages, newest first.
- `PUT /api/admin/messages/{id}/read` — Mark a message read.
- `DELETE /api/admin/messages/{id}` — Delete a message.
- `POST /api/admin/projects` — Create a validated project.
- `PUT /api/admin/projects/{id}` — Update a validated project.
- `DELETE /api/admin/projects/{id}` — Delete a project.

Contact submissions and administrator login are rate limited. CORS is restricted to the configured origins. Production secrets and SMTP credentials must be provided through the deployment platform's secret manager.
