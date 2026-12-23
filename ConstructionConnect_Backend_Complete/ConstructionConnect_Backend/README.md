# ConstructionConnect Backend

## Requirements
- Node.js and npm
- MySQL Server

## Setup
1. Open this folder in VS Code.
2. In the terminal, run: `npm install`
3. In MySQL Workbench, open `schema.sql` and execute the whole script.
4. Copy `.env.example` to a new file named `.env`.
5. Set the MySQL password and a long random `JWT_SECRET` in `.env`.
6. Run: `npm run dev`
7. Visit: http://localhost:5000

## API endpoints
All request/response bodies use JSON.

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | / | API health check | No |
| POST | /api/auth/register | Register | No |
| POST | /api/auth/login | Login and receive JWT | No |
| GET | /api/profiles | Search profiles | Yes |
| GET | /api/profiles/me | Get own profile | Yes |
| PUT | /api/profiles/me | Create/update own profile | Yes |
| PUT | /api/profiles/me/skills | Replace own skills | Yes |
| GET | /api/projects | List/search projects | Yes |
| POST | /api/projects | Create project | Yes |
| PUT | /api/projects/:id | Update own project | Yes |
| GET | /api/requirements | List/search workforce requirements | Yes |
| POST | /api/requirements | Post workforce requirement | Yes |
| POST | /api/requests | Send work request | Yes |
| GET | /api/requests/mine | View sent/received requests | Yes |
| PATCH | /api/requests/:id/status | Accept/decline received request | Yes |
| GET | /api/requests/:id/contact | Get contact after acceptance | Yes |
| GET | /api/notifications | List own notifications | Yes |
| PATCH | /api/notifications/:id/read | Mark own notification read | Yes |

For protected endpoints, send this header:
`Authorization: Bearer YOUR_TOKEN`

## Example registration body
```json
{
  "name": "Sample Engineer",
  "email": "engineer@example.com",
  "password": "StrongPass123",
  "phone": "9876543210",
  "role": "engineer"
}
```

## Important
This is a functional starter backend, not a production-hardened service. Before deployment, add rate limiting, stricter validation, secure CORS configuration, HTTPS, audit logging, pagination, and tests. Never commit `.env` or expose password hashes.
