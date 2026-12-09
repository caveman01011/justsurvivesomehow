# JSS: Just Survive Somehow

A MERN web app (MongoDB, Express, React, Node.js). You pick a region of the world, and the guide shows what you can eat, hunt, fish, grow and build there, with a safety label on every plant and animal. Logged-in survivors keep a journal of the shelters they built and the crops and livestock they look after, with reminders. Admins manage the data and review the resources that users suggest.

> Study project, not survival advice. Never eat a plant or animal you can't identify for sure.

## Requirements

- Node.js 20 or later (with npm)
- MongoDB running locally (`mongod`), or a MongoDB Atlas connection string
- Optional: MongoDB Compass to browse the data, Postman to test the API

## Install and run

The repository holds two separate npm projects, `backend/` and `frontend/`. Run each one in its own terminal.

### 1. Backend (API on http://localhost:3000)

```bash
cd backend
npm install
cp .env.example .env      # then set JWT_SECRET to a long random string
npm run seed              # fills the database with demo data
npm run dev               # starts the API with nodemon
```

You should see `MongoDB connected` and `API running on http://localhost:3000`.

`npm run seed` **deletes** every user, region, resource, shelter and journal entry, then reloads the demo data. Run it again whenever you want a clean demo.

The `.env` keys:

| Key | Meaning |
| --- | --- |
| `PORT` | Port of the API (default 3000) |
| `MONGO_URI` | MongoDB connection string, e.g. `mongodb://127.0.0.1:27017/jss` |
| `JWT_SECRET` | Secret used to sign the login tokens (required) |
| `JWT_EXPIRE` | How long a login lasts (default `1h`) |
| `CLIENT_URL` | Address of the frontend allowed by CORS (default `http://localhost:5173`) |

### 2. Frontend (app on http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

`frontend/.env` holds `VITE_API_URL=http://localhost:3000/api`. Change it if the API runs on another port, then restart `npm run dev`.

Open http://localhost:5173.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@jss.test | admin123 |
| Survivor (North Africa) | sam@jss.test | sam123 |
| Survivor (Northern America) | lea@jss.test | lea123 |

You can also create a survivor account on the Register page. Register always creates a `user`; only an admin can make someone an admin.

## What's inside

```
backend/
  server.js            connects to MongoDB, then starts Express
  seed.js              demo data (reads src/data/*.json)
  src/app.js           helmet, cors, JSON body, routers, 404 and error handler
  src/models/          User, Region, Resource, Shelter, Log (Mongoose)
  src/routes/          one router per collection, plus stats
  src/controllers/     the logic behind each route
  src/middleware/      ah (async wrapper), auth (JWT), admin (role check), error
frontend/
  src/api.js           apiFetch: API address + Bearer token + JSON
  src/hooks/           useFetch, useAuth, useJournal
  src/context/         AuthProvider: logged-in user and token
  src/store/           Redux Toolkit store and journalSlice
  src/components/      cards, badges, guards, navbar, loader
  src/pages/           public pages, user/ (survivor dashboard), admin/
```

The 5 collections are `users`, `regions`, `resources`, `shelters` and `logs`.

## API

All routes start with `/api`. **public** needs no token. **auth** needs `Authorization: Bearer <token>`, or the API answers 401. **admin** also needs the admin role, or it answers 403.

| Router | Main routes |
| --- | --- |
| `/users` | `POST /register`, `POST /login` (public) · `GET /me`, `PUT /me` (auth) · `GET /`, `PUT /:id/role`, `PUT /:id/active`, `DELETE /:id` (admin) |
| `/regions` | `GET /`, `GET /:id` (public) · `POST`, `PUT /:id`, `DELETE /:id` (admin) |
| `/resources` | `GET /?region=&type=&safety=` approved only, `GET /:id` (public) · `GET /mine`, `POST /suggestions` (auth) · `GET /pending`, `GET /?status=all`, `POST`, `PUT /:id`, `PUT /:id/status`, `DELETE /:id` (admin) |
| `/shelters` | `GET /?region=&difficulty=`, `GET /:id` (public) · `POST`, `PUT /:id`, `DELETE /:id` (admin) |
| `/logs` | `GET /mine?type=`, `GET /reminders`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` (auth, owner only) |
| `/stats` | `GET /` (admin) |

Errors come back as `{ "message": "..." }`. Validation errors, bad ids and duplicates answer 400; anything unexpected answers 500.

## Rules the API enforces

- At most 5 regions and 5 shelters.
- A suggestion is saved with safety `unknown` and status `pending`, whatever the body says. It stays out of the guide until an admin approves it.
- A journal entry takes its user and region from the token, never from the body. Only its owner can read, change or delete it, and each new stage is added to its history.
- A region can't be deleted while a user, resource or shelter uses it. A material can't be deleted while a shelter lists it.
- A deactivated account can't log in. An admin can't change their own role or delete their own account.

## Testing the demo

1. Run `npm run seed`, then start both parts.
2. **As a visitor:** open a region, switch tabs (Plants, Animals, Materials, Shelters), open a toxic plant (red badge and warning) and a shelter. `/dashboard` and `/admin` send you to the login page.
3. **As sam@jss.test:** on a shelter page, click "I built this"; the dashboard count goes up. Add a crop with a reminder for tomorrow; the navbar badge goes up by one. Move the crop through the stages and check the timeline. Mark the reminder done and the badge goes back down. Suggest a resource; it shows as Pending and does not appear in the guide. Change your region in the profile.
4. **As admin@jss.test:** the dashboard shows 1 suggestion to review. Set its safety, approve it, and check that it now appears in the guide. Try deleting a region that is in use (refused), and deactivate then reactivate a user.

To test the API in Postman, log in with `POST /api/users/login`. Copy the `token` from the answer into a collection variable `{{token}}`, and send it as `Authorization: Bearer {{token}}`.

## Troubleshooting

- **`JWT_SECRET missing from the .env file`**: create `backend/.env` from `.env.example`.
- **"Can't reach the server. Is the API running?"** in the app: start the backend, and check that `VITE_API_URL` matches its port.
- **CORS error in the browser console**: `CLIENT_URL` in `backend/.env` must match the address the frontend runs on.
- **"Please log in again"**: your login lasts `JWT_EXPIRE` (1 hour by default). Log in again.
- **MongoDB Compass shows no `jss` database (WSL)**: if MongoDB runs inside WSL and Compass runs on Windows, a MongoDB service installed on Windows may be answering on `localhost:27017` instead. Either stop that Windows service, or connect Compass to the WSL address (`hostname -I` in WSL, first address), e.g. `mongodb://172.x.x.x:27017`. Your WSL `mongod` must then listen on all interfaces (`--bind_ip_all`).
