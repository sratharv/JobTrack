# Job Application Tracker

FSD Mini Project (Project #23) - Node.js + Express + MongoDB + JWT + React.

Track every job / internship application: company, role, status (Wishlist -> Applied -> Interview -> Offer / Rejected),
interview dates, notes and a dashboard with live stats.

## Quick start (3 commands)

Requirements: **Node.js 18+** and **MongoDB** (local) - or use Docker / MongoDB Atlas (see below).

```bash
npm install
npm run seed     
npm start
```

Open **http://localhost:5000**

> The frontend is React loaded from a CDN (no build step), so the browser needs internet access the first time.

### Option B - Docker (no local MongoDB needed)
```bash
docker compose up --build
docker compose exec app npm run seed     
```

### Option C - MongoDB Atlas
Copy `.env.example` to `.env` and put your Atlas connection string in `MONGO_URI`.

## Features
- Register / Login with JWT, passwords hashed with bcrypt
- Each user sees only their own applications (protected routes)
- Add, edit, delete applications; quick status change from the table
- Search (company / role / location), filter by status, sort, pagination
- Status history timeline stored for every application
- Dashboard: totals, interview rate, offer rate, applications per month, pipeline, upcoming interviews (MongoDB aggregation)

## API
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login, returns JWT |
| GET | /api/auth/me | Current user |
| GET | /api/applications | List (query: q, status, sort, page, limit) |
| GET | /api/applications/stats | Dashboard statistics |
| GET | /api/applications/:id | Single application |
| POST | /api/applications | Create |
| PUT | /api/applications/:id | Update |
| PATCH | /api/applications/:id/status | Change status only |
| DELETE | /api/applications/:id | Delete |

Send the token as `Authorization: Bearer <token>` on every /api/applications request.

## Folder structure
```
server/   index.js, config/db.js, models/, middleware/, routes/, seed.js
client/   index.html, css/style.css, js/api.js, js/app.jsx
Dockerfile, docker-compose.yml, .env.example
```
