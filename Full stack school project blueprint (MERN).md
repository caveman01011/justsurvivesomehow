# JSS (Just Survive Somehow): MERN project blueprint

Dec 7, 2026 · @sedik

## Course stack and conventions

The project uses the MERN stack exactly as taught: React (Vite) in the browser, Express on Node.js, MongoDB through Mongoose, all in JavaScript with ES modules. Everything below comes from chapters 1 to 4; anything not in the slides is marked *extension*.

| Layer | Tool or package | What the course shows | Chapter |
| --- | --- | --- | --- |
| Frontend build | Vite + React, `.jsx` files | `npm run dev`, app on `http://localhost:5173`, HMR | 1, 2 |
| Components | Function components, props, JSX | `function Profil({ nom, age, ville = "Tunis" })` | 1, 2 |
| Hooks | useState, useEffect, useRef, useContext, useReducer, useMemo, useCallback, custom hooks | `useToggle`, `useFetch(url)` | 2 |
| Data loading | `fetch` inside `useEffect` with loading and error states | `fetch("http://localhost:3000/api/taches")` | 2, 4 |
| Routing | `react-router` v7 (`npm install react-router`) | BrowserRouter, Routes, Route, Link, NavLink, useParams, Outlet, useNavigate, Navigate, `path="*"` 404, `RouteProtegee` layout | 3 |
| Global state | Context + useReducer, Redux Toolkit (`@reduxjs/toolkit` + `react-redux`), Zustand | `CartProvider` + `useCart()`, `cartSlice` + `configureStore` | 3 |
| Runtime | Node.js 20, npm | `npm init -y`, `"type": "module"`, scripts `start` and `dev` | 4 |
| Server | Express 4 | `express.Router()`, middlewares, `next()`, `res.status().json()` | 4 |
| Database | MongoDB (local `mongod` or Atlas) + Mongoose 8 | Schema, model, `find`, `findById`, `create`, `findByIdAndUpdate`, `findByIdAndDelete` | 4 |
| Config | dotenv, `.env` | `PORT`, `MONGO_URI`, `CORS_ORIGIN`, `JWT_SECRET` | 4 |
| Security | helmet, cors, bcrypt, jsonwebtoken | `bcrypt.hash` and `compare`, `jwt.sign({ id }, secret, { expiresIn: "1h" })`, `Authorization: Bearer` | 4 |
| Dev tools | nodemon, Postman, browser DevTools, Redux DevTools | `npm run dev` with nodemon, API tests in Postman | 3, 4 |

Conventions to copy from chapter 4:

- `server.js` connects to MongoDB, then calls `listen()`. `app.js` holds middlewares, routers and the error handlers. One file, one role.
- Every resource is an `express.Router()` mounted at `/api/<plural>`, with the five REST routes: `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`.
- Async handlers are wrapped in `ah()` so errors reach the central error middleware. Missing ids answer 404 with the ternary `t ? res.json(t) : res.sendStatus(404)`.
- Status codes: 200 read or update, 201 create, 204 delete, 400 validation or bad id, 401 no or bad token, 403 valid token but wrong role, 404 not found, 500 server error.
- Login is `POST /api/users/login` and returns `{ token }`. The password field uses `select: false`.
- `.env` and `node_modules` go in `.gitignore`.
- Code names follow the course's French style (`Accueil`, `RouteProtegee`, `motDePasse`). Either language is fine; just stay consistent.

## Naming: English everywhere

The app, its screens and all code names are in English. The course examples are in French, but the structure is identical, so nothing else changes. The sections below were written with French names; read them through this table. From the first file on, new code uses the English names.

| Area | French name in this doc | English name to use |
| --- | --- | --- |
| Fields | nom, motDePasse, actif, creeLe, climat | name, password, active, createdAt, climate |
| Fields | securite, statut, soumisPar, utilisation, methode | safety, status, submittedBy, usage, method |
| Fields | cultivable, elevable, categorieAliment, groupeAnimal | growable, raisable, foodCategory, animalGroup |
| Fields | difficulte, dureeHeures, capacite, materiaux, ressource, quantite, etapes | difficulty, buildHours, capacity, materials, resource, quantity, steps |
| Fields | titre, stade, historique, dateAction, rappelLe, rappelFait, abri | title, stage, history, actionDate, remindAt, reminderDone, shelter |
| Resource type | plante, animal, materiau | plant, animal, material |
| Safety | comestible, a\_preparer, toxique, inconnu | edible, needs\_preparation, toxic, unknown |
| Status | en\_attente, approuve, rejete | pending, approved, rejected |
| Hunting method | chasse, peche, piege | hunt, fish, trap |
| Food category | gibier, poisson, oiseau, reptile, insecte | game, fish, bird, reptile, insect |
| Food category | fruit, racine, feuille, graine, champignon | fruit, root, leaf, seed, mushroom |
| Animal group | dangereux, chassable, elevage | dangerous, huntable, livestock |
| Shelter type | temporaire, semi\_permanent, permanent | temporary, semi\_permanent, permanent |
| Difficulty | facile, moyen, difficile | easy, medium, hard |
| Log type | abri, culture, elevage, chasse\_peche, note | shelter, crop, livestock, hunt\_fish, note |
| Growth stage | debut, croissance, mature, recolte, termine | start, growth, mature, harvest, done |
| Climate | tropical, aride, tempere, continental, polaire, montagnard | tropical, arid, temperate, continental, polar, mountain |
| API paths | /en-attente, /rappels, /:id/statut, /:id/actif | /pending, /reminders, /:id/status, /:id/active |
| Page paths | /espace, /ressources, /abris, /rappels, /profil, /nouveau, /modifier, /utilisateurs | /dashboard, /resources, /shelters, /reminders, /profile, /new, /edit, /users |
| Components | Accueil, RouteProtegee, RouteAdmin, UserAccueil, AdminAccueil | Home, ProtectedRoute, AdminRoute, UserHome, AdminHome |
| Components | RessourceDetail, AbriDetail, Rappels, Profil | ResourceDetail, ShelterDetail, Reminders, Profile |
| Components | AdminRessources, RessourceForm, AdminAbris, AbriForm, AdminUtilisateurs | AdminResources, ResourceForm, AdminShelters, ShelterForm, AdminUsers |
| Slice actions | charger, ajouter, modifier, changerStade, supprimer | load, add, update, changeStage, remove |

## App idea and scope

The app is **JSS (Just Survive Somehow)**, a survival guide. A survivor picks their region from a list. The app then shows what they can build, hunt, fish, eat and must avoid there, using the materials and wildlife of that region. Each survivor keeps a personal log of shelters built, crops planted and livestock kept, with growth stages and reminders. The admin curates the dataset and keeps it safe.

| Role | Can do |
| --- | --- |
| Visitor | Browse regions and their guides (plants, animals, materials, shelters), read details, register, log in |
| Survivor (user) | Everything a visitor can, plus: set their region, keep a journal (shelter built, crop planted, livestock kept, hunt or catch), update growth stages, set and complete reminders, suggest a new resource for their region, edit profile |
| Admin | Everything a user can, plus: CRUD regions, resources and shelters, set the edible or toxic flag, approve or reject user suggestions, list users, change roles, deactivate accounts, see dashboard stats |

Why the admin matters: the guide is only as safe as its data. A plant wrongly marked edible can poison someone, so only an admin can publish a resource or change its safety flag. User suggestions stay hidden until an admin approves them.

Out of scope to keep it finishable: GPS location (the region is picked from a list), maps, image upload (resources store an image URL), push or email notifications (reminders show on the dashboard), real-world coverage (the five item rule below keeps the dataset small). Plant and animal pages carry a short disclaimer that the app is a study project, not survival advice.

**Five item rule.** To keep the database small, JSS stores five of each thing and no more:

| What | Limit | Example |
| --- | --- | --- |
| Regions | 5 | One per climate in the `climat` enum you want to show, for example tropical, aride, tempere, polaire, montagnard |
| Plants per region | 5 or fewer | Edible, toxic and crop plants mixed |
| Animals per region, per group | 5 or fewer | Per group: 5 dangerous, 5 huntable (hunt, fish, trap), 5 livestock |
| Food types (10 in total) | 5 | 5 meat types (gibier, poisson, oiseau, reptile, insecte) and 5 plant-based types (fruit, racine, feuille, graine, champignon), set in \`categorieAliment\` on each food resource |
| Shelter types | 5 | Five shelters in `shelters`, from quick to permanent |
| Amenity types | 5 | The nearby places: pharmacy, hospital, supermarket, drinking water, police |
| Materials | 5 | Shared by the 5 shelters |

So `resources` holds at most 100 plants and animals plus 5 materials (5 regions × (5 plants + 15 animals)), `regions` holds 5, `shelters` holds 5, and `users` and `logs` only need 1 admin, 2 demo users and a handful of demo entries. The mock data in phase 2 and `seed.js` in phase 10 follow the same limits, and the offline cache stores at most 5 places per amenity type and region.

## MongoDB collections

The app has exactly 5 collections: `users`, `regions`, `resources`, `shelters`, `logs`. Each is one Mongoose model in `backend/models/`, written like the course's `Tache.js` (`required`, `trim`, `default`, `enum`, `creeLe: { type: Date, default: Date.now }`). Links between collections use `type: mongoose.Schema.Types.ObjectId, ref: "Model"` and `.populate()` (*extension*: one line each, not in the slides).

### 1. users (model `User`)

| Field | Type | Rules |
| --- | --- | --- |
| nom | String | required, trim |
| email | String | required, unique, lowercase, trim |
| motDePasse | String | required, minlength 6, `select: false`, stored as a bcrypt hash |
| role | String | enum `user`, `admin`; default `user` |
| region | ObjectId | ref `Region`; picked from the list at register, changeable in the profile |
| actif | Boolean | default `true`; login refused when `false` |
| creeLe | Date | default `Date.now` |

### 2. regions (model `Region`)

| Field | Type | Rules |
| --- | --- | --- |
| nom | String | required, unique, trim (e.g. "Sahara", "Forêt boréale") |
| continent | String | required |
| climat | String | enum `tropical`, `aride`, `tempere`, `continental`, `polaire`, `montagnard` |
| terrain | String | e.g. forest, desert, coast, mountain, plain |
| description | String | short overview, dangers, seasons |
| latitude, longitude | Number | approximate centre, display only |
| image | String | URL, optional |
| creeLe | Date | default `Date.now` |
| biomes | \[String\] | Up to 5 biomes of the region, for example hot desert, oasis |

### 3. resources (model `Resource`)

Plants, animals and materials share one collection, told apart by `type`. Fields that do not apply to a type stay empty.

| Field | Type | Rules |
| --- | --- | --- |
| nom | String | required, trim |
| type | String | enum `plante`, `animal`, `materiau`; required |
| regions | \[ObjectId\] | ref `Region`, at least one |
| description | String | how to recognise it |
| securite | String | enum `comestible`, `a_preparer`, `toxique`, `inconnu`; default `inconnu`; set by admin only |
| methode | String | animals: enum `chasse`, `peche`, `piege` |
| utilisation | String | cooking steps for food, building or tool use for materials |
| cultivable | Boolean | plant can be grown as a crop; default `false` |
| elevable | Boolean | animal can be kept as livestock (only when groupeAnimal is elevage); default `false` |
| image | String | URL, optional |
| statut | String | enum `en_attente`, `approuve`, `rejete`; admin-created = `approuve`, user-suggested = `en_attente` |
| soumisPar | ObjectId | ref `User`, set on user suggestions |
| creeLe | Date | default `Date.now` |
| categorieAliment | String | Food only. Meat: enum gibier, poisson, oiseau, reptile, insecte. Plant-based: enum fruit, racine, feuille, graine, champignon. Empty for materials and non-food plants |
| groupeAnimal | String | Animals only. Enum dangereux (predators and venomous animals to avoid), chassable (hunt, fish or trap for food), elevage (can be raised as livestock). Empty for plants and materials |

### 4. shelters (model `Shelter`)

| Field | Type | Rules |
| --- | --- | --- |
| nom | String | required, trim (e.g. "Abri en appentis", "Igloo") |
| type | String | enum `temporaire`, `semi_permanent`, `permanent` |
| description | String | what it protects from |
| difficulte | String | enum `facile`, `moyen`, `difficile` |
| dureeHeures | Number | min 0, estimated build time |
| capacite | Number | people it holds, min 1 |
| materiaux | Array of `{ ressource, quantite }` | `ressource` ref `Resource` (type `materiau`); `quantite` String, e.g. "20 branches" |
| regions | \[ObjectId\] | ref `Region`, where it can be built |
| etapes | \[String\] | ordered build steps |
| image | String | URL, optional |
| creeLe | Date | default `Date.now` |

### 5. logs (model `Log`)

One document per action in a survivor's journal. Crops and livestock entries are updated over time to track growth.

| Field | Type | Rules |
| --- | --- | --- |
| user | ObjectId | ref `User`, required, set from the token |
| type | String | enum `abri`, `culture`, `elevage`, `chasse_peche`, `note`; required |
| abri | ObjectId | ref `Shelter`, when `type` is `abri` |
| ressource | ObjectId | ref `Resource`, when `type` is `culture`, `elevage` or `chasse_peche` |
| region | ObjectId | ref `Region`, copied from the user at creation |
| titre | String | required, trim |
| quantite | Number | min 0, e.g. 12 seedlings, 3 goats |
| stade | String | enum `debut`, `croissance`, `mature`, `recolte`, `termine`; default `debut` |
| historique | Array of `{ stade, date }` | pushed each time `stade` changes, drives the growth timeline |
| notes | String | optional |
| dateAction | Date | default `Date.now` |
| rappelLe | Date | optional reminder date |
| rappelFait | Boolean | default `false` |
| creeLe | Date | default `Date.now` |

Indexes worth adding: `logs` on `{ user: 1, rappelLe: 1 }` for the reminders query, `resources` on `{ regions: 1, type: 1 }` for the region guide.

## API routes

The API has 6 routers under `/api`, one per collection plus `stats` for the admin dashboard. Access levels: **public** (no token), **auth** (`auth` middleware, any logged-in user, else 401), **admin** (`auth` then `admin`, else 403). In each router, declare fixed paths like `/mine`, `/me` and `/rappels` before `/:id`, or Express will read "mine" as an id. Public lists of resources only return `statut: "approuve"`.

| Method | Route | Access | Does | Success |
| --- | --- | --- | --- | --- |
| POST | /api/users/register | public | Body `{ nom, email, motDePasse, region }`; hash with bcrypt; role forced to `user` | 201 |
| POST | /api/users/login | public | `bcrypt.compare`, refuse if `actif` is false; return `{ token, user }`; payload `{ id, role }`, `expiresIn: "1h"` | 200 / 401 |
| GET | /api/users/me | auth | Own profile, region populated | 200 |
| PUT | /api/users/me | auth | Update own `nom` and `region` | 200 |
| GET | /api/users | admin | List users, region populated | 200 |
| PUT | /api/users/:id/role | admin | Set `role` | 200 / 404 |
| PUT | /api/users/:id/actif | admin | Activate or deactivate | 200 / 404 |
| DELETE | /api/users/:id | admin | Delete user and their logs | 204 / 404 |
| GET | /api/regions | public | List; `?climat=` filter | 200 |
| GET | /api/regions/:id | public | One region | 200 / 404 |
| POST | /api/regions | admin | Create | 201 / 400 |
| PUT | /api/regions/:id | admin | Update (`runValidators: true`) | 200 / 404 |
| DELETE | /api/regions/:id | admin | Delete; 400 if users, resources or shelters still use it | 204 / 400 |
| GET | /api/resources | public | Approved only; `?region=<id>&type=plante&securite=comestible` from `req.query` | 200 |
| GET | /api/resources/mine | auth | Own suggestions with their status | 200 |
| GET | /api/resources/en-attente | admin | Pending suggestions, `soumisPar` populated | 200 |
| GET | /api/resources/:id | public | One resource, regions populated | 200 / 404 |
| POST | /api/resources | admin | Create, `statut: "approuve"` | 201 / 400 |
| POST | /api/resources/suggestions | auth | User suggestion; server forces `statut: "en_attente"`, `securite: "inconnu"`, `soumisPar: req.user.id` | 201 / 400 |
| PUT | /api/resources/:id | admin | Update, including `securite` | 200 / 404 |
| PUT | /api/resources/:id/statut | admin | Body `{ statut }`: approve or reject | 200 / 400 |
| DELETE | /api/resources/:id | admin | Delete | 204 / 404 |
| GET | /api/shelters | public | List; `?region=<id>&difficulte=` | 200 |
| GET | /api/shelters/:id | public | One shelter, `materiaux.ressource` and regions populated | 200 / 404 |
| POST | /api/shelters | admin | Create | 201 / 400 |
| PUT | /api/shelters/:id | admin | Update | 200 / 404 |
| DELETE | /api/shelters/:id | admin | Delete | 204 / 404 |
| GET | /api/logs/mine | auth | Own journal, newest first; `?type=` | 200 |
| GET | /api/logs/rappels | auth | Own reminders not done with `rappelLe` in the next 7 days or overdue | 200 |
| GET | /api/logs/:id | auth | One entry; owner only, else 403 | 200 / 403 / 404 |
| POST | /api/logs | auth | Create; `user` and `region` taken from the token, never the body | 201 / 400 |
| PUT | /api/logs/:id | auth | Owner updates `stade`, `quantite`, `notes`, `rappelLe`, `rappelFait`; a new `stade` is pushed to `historique` | 200 / 403 |
| DELETE | /api/logs/:id | auth | Owner deletes | 204 / 403 |
| GET | /api/stats | admin | `countDocuments()` per collection, resources per type, pending suggestions, users per region, most-built shelters (from logs of type `abri`) | 200 |

At the end of `app.js`, keep the course's two handlers: a 404 for unknown routes, then the error middleware that turns `ValidationError` and `CastError` into 400, a duplicate key (`err.code === 11000`) into 400, and the rest into 500. For the "most-picked" stats, `find()` then count in JS with `reduce` (course-level); `aggregate()` is a cleaner *extension* if you want it.

## Frontend pages and dashboards

The frontend has 3 route groups in `App.jsx`, each a layout route with an `<Outlet />` as in chapter 3: the public guide, the survivor dashboard under `/espace` guarded by `RouteProtegee`, and the admin dashboard under `/admin` guarded by `RouteAdmin`. The logged-in user and their region live in an `AuthContext` (Context + useReducer; chapter 3 says Context suits the logged-in user). The survivor's journal lives in a Redux Toolkit `journalSlice` (chapter 3: Redux for business data shared by many pages), so the dashboard counts, the journal list and the reminder badge in the navbar all stay in sync.

| Path | Component | Guard | Shows |
| --- | --- | --- | --- |
| / | Accueil | public | What the app does, region picker that leads to the guide |
| /regions | Regions | public | Region cards, filter by climate |
| /regions/:id | RegionGuide | public | `useParams`; tabs Plantes, Animaux, Matériaux, Abris via `?onglet=` (`useSearchParams`); edible and toxic filter |
| /ressources/:id | RessourceDetail | public | Safety badge (green, orange, red), how to recognise, cook or use; disclaimer |
| /abris/:id | AbriDetail | public | Materials list with links, numbered build steps, difficulty, time; "I built this" button for survivors |
| /login | Login | public | Controlled form, then `navigate("/espace")` or `/admin` by role |
| /register | Register | public | Controlled form with a region `<select>` filled from regions |
| /espace | UserLayout + UserAccueil | user | **Survivor dashboard**: my region card, shelters built, crops and livestock by stage, reminders due this week |
| /espace/journal | Journal | user | All entries, filter by type, mark reminder done |
| /espace/journal/nouveau | LogForm | user | Type select; shelter or resource select limited to my region; quantity, stage, reminder date |
| /espace/journal/:id | LogDetail | user | Growth timeline from `historique`, change stage, edit notes and reminder |
| /espace/rappels | Rappels | user | Overdue and upcoming reminders |
| /espace/suggestions | Suggestions | user | Suggest a resource for my region; list of my suggestions with status |
| /espace/profil | Profil | user | Edit name, change region |
| /admin | AdminLayout + AdminAccueil | admin | **Admin dashboard**: stat cards from GET /api/stats, pending suggestions count, users per region, most-built shelters |
| /admin/regions | AdminRegions | admin | Region table, inline add, edit, delete |
| /admin/ressources | AdminRessources | admin | Table with type and safety filters, edit, delete; `toxique` rows highlighted with `&&` |
| /admin/ressources/nouveau and /admin/ressources/:id/modifier | RessourceForm | admin | One form for create and edit; region multi-select; safety select |
| /admin/abris | AdminAbris | admin | Shelter table |
| /admin/abris/nouveau and /admin/abris/:id/modifier | AbriForm | admin | Materials picker, regions, steps list you add and remove |
| /admin/suggestions | AdminSuggestions | admin | Pending suggestions; set safety, then approve or reject |
| /admin/utilisateurs | AdminUtilisateurs | admin | Users table, change role, activate or deactivate, delete |
| \* | NotFound | public | 404 page |

Guards, both layout routes like the course's `RouteProtegee`:

- `RouteProtegee`: no user, then `<Navigate to="/login" replace />`; otherwise `<Outlet />`.
- `RouteAdmin`: no user goes to `/login`; a user whose `role` is not `admin` goes to `/`; otherwise `<Outlet />`. The backend still checks the role, because the frontend guard only hides pages.

The token is kept in `localStorage` (chapter 4, "le parcours d'un token") and sent as `Authorization: Bearer <token>` on every protected call.

## Offline mode and nearby places

JSS is meant for situations with no signal, so the rule is: online to prepare, offline to use. Everything below is an *extension* beyond the course. Build the app online first, then add this layer. Nothing here adds a collection: offline data lives in the browser (IndexedDB), so MongoDB still has exactly 5 collections.

### Offline workaround per feature

| Feature | Needs the network today | Offline workaround | Effort |
| --- | --- | --- | --- |
| App itself (JS, CSS, pages) | Loading from the server | Make the frontend a PWA: a service worker precaches the build (`vite-plugin-pwa`). Needs HTTPS or localhost. | Low |
| Region guide, resources, shelters | `GET /api/regions`, `/resources`, `/shelters` | When the user picks their region online, download that region's data once and store it in IndexedDB. `useFetch` reads IndexedDB first and calls the API only when online. | Medium |
| Login and session | `POST /api/users/login` | The token stays in `localStorage`, so the session keeps working offline. The server only checks expiry when a request arrives; after reconnecting, an expired 1 h token means one re-login. Use a longer `expiresIn` for the demo if that is annoying. | Low |
| Journal: create, change stage | `POST` and `PUT /api/logs` | Save to a pending queue in IndexedDB, show it immediately, and send the queue when the browser fires the `online` event. Last write wins, and stage dates are set on the client so the growth timeline stays correct. | Medium |
| Reminders | `GET /api/logs/rappels` | Compute them from the cached journal on the client. Showing them while the app is open works offline; background alerts when the app is closed need push notifications, which need a server and a connection. | Low |
| Suggest a resource | `POST /api/resources/suggestions` | Same pending queue as the journal. | Low |
| Nearby places | Overpass API (below) | Download the region's places once and cache them. Your phone's GPS works without internet, and distances are computed on the client. | Medium |
| Map tiles | OpenStreetMap tile server | Cache only the tiles the user has already viewed. If no map is available, show the same places as a list sorted by distance. | High |
| Admin dashboard, user management, safety review | All of it | No offline mode. Admin work happens online by nature. | None |

### Nearby pharmacies, supermarkets and hospitals

The data comes from OpenStreetMap through the Overpass API, so JSS needs no new collection.

- **Backend:** `routes/nearby.js` with `GET /api/nearby?lat=&lng=&type=pharmacy|hospital|supermarket|drinking_water|police&rayon=5000`, access auth. It calls Overpass with the built-in `fetch` (Node 18+, no new package), using the tags `amenity=pharmacy`, `shop=supermarket` and `amenity=hospital`, plus amenity=drinking\_water and amenity=police for the two other types, and returns `[{ nom, type, lat, lng }]`. Cache each answer in memory for an hour, because the public Overpass servers expect light use. Validate `lat`, `lng` and `type`, and answer 400 when they are wrong.
- **Frontend:** a page `/proches` (user guard) with `react-leaflet` for the map. The position comes from `navigator.geolocation.getCurrentPosition`; if the user refuses or it fails, fall back to the centre of their region (`latitude` and `longitude` in `regions`). Keep the "© OpenStreetMap contributors" credit visible, as the license requires.
- **Offline:** when the user picks or changes their region online, fetch the three types around the region centre and store them in IndexedDB. Offline, `/proches` reads that cache, gets the GPS position, and sorts places by distance with a small haversine function. The cache is only as useful as it is complete, so show "last updated" and a refresh button.
- **Tile policy:** the public OpenStreetMap tile servers forbid bulk downloading for offline use. Do not prefetch whole areas. Caching what the user has actually viewed is normal browser behaviour. A real offline map would need your own tile or vector extract of the region, which is out of scope here.

### Files and build phase

- Backend: `routes/nearby.js` (mounted in `app.js` like the other routers).
- Frontend: `pages/user/Proches.jsx`, `offline/db.js` (open IndexedDB, save and read by key), `offline/queue.js` (pending writes and the `online` sync), `vite.config.js` gets the PWA plugin.
- Build it as the last phase, after the app works online. Test it by ticking "Offline" in the DevTools Network tab and reloading, then turn the network back on and check that the queue syncs.

## Folder tree

The repository holds two separate npm projects side by side, `backend/` and `frontend/`, each with its own `package.json`. The backend follows the chapter 4 layout (`server.js`, `app.js`, `.env`, `models/`, `routes/`, `middleware/`) with route logic written inside the routers, as in the course, so there is no `controllers/` folder.

```
jss/
  .gitignore              node_modules, .env
  README.md               how to install and run both parts
  frontend/               built first
    package.json          react, react-dom, react-router, @reduxjs/toolkit, react-redux
    .env                  VITE_API_URL=http://localhost:3000/api (phase 12)
    index.html
    vite.config.js
    src/
      main.jsx            BrowserRouter + Redux Provider + AuthProvider around App
      App.jsx             all Routes
      index.css
      api.js              apiFetch(path, options): base URL + Bearer token + JSON (phase 12)
      data/               mock arrays, deleted in phase 12
        users.js  regions.js  resources.js  shelters.js  logs.js
      context/
        AuthContext.jsx   AuthProvider, reducer (login, logout, changerRegion), useAuth()
      store/
        store.js          configureStore
        journalSlice.js   charger, ajouter, modifier, changerStade, supprimer
      hooks/
        useFetch.js       data, loading, erreur (chapter 2)
        useToggle.js
      components/
        Navbar.jsx        NavLink menu, reminder badge with useSelector
        Layout.jsx        Navbar + Outlet + footer
        RouteProtegee.jsx
        RouteAdmin.jsx
        RegionCard.jsx
        ResourceCard.jsx
        ShelterCard.jsx
        SafetyBadge.jsx   comestible / a_preparer / toxique / inconnu
        GrowthTimeline.jsx
        StatCard.jsx
        Loader.jsx
      pages/
        Accueil.jsx  Regions.jsx  RegionGuide.jsx  RessourceDetail.jsx
        AbriDetail.jsx  Login.jsx  Register.jsx  NotFound.jsx
        user/
          UserLayout.jsx  UserAccueil.jsx  Journal.jsx  LogForm.jsx
          LogDetail.jsx  Rappels.jsx  Suggestions.jsx  Profil.jsx
        admin/
          AdminLayout.jsx  AdminAccueil.jsx  AdminRegions.jsx
          AdminRessources.jsx  RessourceForm.jsx  AdminAbris.jsx
          AbriForm.jsx  AdminSuggestions.jsx  AdminUtilisateurs.jsx
  backend/                built second
    package.json          "type": "module", scripts start + dev (nodemon)
    .env                  PORT, MONGO_URI, CORS_ORIGIN, JWT_SECRET
    server.js             connect MongoDB, then app.listen(PORT)
    app.js                helmet, cors, express.json, routers, 404 + error handler
    seed.js               first admin + demo regions, resources, shelters
    models/
      User.js
      Region.js
      Resource.js
      Shelter.js
      Log.js
    middleware/
      ah.js               async wrapper from the course
      auth.js             verifies the JWT, sets req.user
      admin.js            403 unless req.user.role === "admin"
    routes/
      users.js
      regions.js
      resources.js
      shelters.js
      logs.js
      stats.js
```

`src/data/`, `api.js` and `seed.js` are small *extensions*. The mock arrays let you build the frontend first; `api.js` avoids repeating the Bearer header in every `fetch`; `seed.js` is the simplest way to get a first admin, since register always creates a `user`, and it can reuse the mock arrays as seed data.

## Course concept coverage

Every concept from the four chapters has a planned home in the app, so you can point the examiner to a file for each one. Tick them as you build.

| Concept | Chapter | Where it lives |
| --- | --- | --- |
| Props, default props, composition | 1, 2 | `RegionCard`, `ResourceCard`, `SafetyBadge`, `StatCard`, `Layout` |
| useState, controlled forms, `[name]: value` | 2 | `Register`, `LogForm`, `RessourceForm`, `AbriForm` |
| onClick, onChange, onSubmit, `preventDefault` | 2 | All forms, stage buttons, "I built this" |
| Conditional rendering (if return, ternary, `&&`) | 2 | Loading and error states, safety badge colour, toxic warning, admin badge, empty journal |
| map, filter, reduce, `key` | 2 | Region guide tabs, journal filter, dashboard counts, admin stats |
| useEffect with cleanup and dependencies | 2 | Data loading in every page, reload when `:id` or region changes |
| useRef | 2 | Focus the email field on `Login`, the first step input in `AbriForm` |
| useContext + useReducer | 2, 3 | `AuthContext`, `useAuth()` |
| useMemo | 2 | Filtered resources in `RegionGuide`, crops grouped by stage on the dashboard |
| useCallback + memo | 2 | Handlers passed to `ResourceCard` |
| Custom hooks | 2 | `useFetch`, `useToggle` (mobile menu, show steps) |
| BrowserRouter, Routes, Route, Link, NavLink | 3 | `main.jsx`, `App.jsx`, `Navbar` |
| useParams, useSearchParams | 3 | `RegionGuide` (`:id` + `?onglet=`), `LogDetail`, `RessourceDetail` |
| Nested routes + Outlet | 3 | `Layout`, `UserLayout`, `AdminLayout` |
| useNavigate, Navigate, protected route, 404 | 3 | `Login`, `LogForm`, `RouteProtegee`, `RouteAdmin`, `NotFound` |
| Redux Toolkit (slice, store, useSelector, useDispatch) | 3 | `journalSlice`, `Navbar` badge, `Journal`, `UserAccueil` |
| npm scripts, ES modules, nodemon | 4 | `backend/package.json` |
| Express Router, middlewares, `next()` | 4 | `routes/*`, `middleware/*` |
| `req.params`, `req.query`, `req.body` | 4 | `/:id` routes, `?region=&type=` filters, POST bodies |
| Mongoose schemas, enum, validation, CRUD methods | 4 | `models/*` and every router |
| dotenv, helmet, cors | 4 | `.env`, `app.js` |
| bcrypt, JWT, `auth` middleware, 401 vs 403 | 4 | `routes/users.js`, `middleware/auth.js`, `middleware/admin.js`, owner checks in `logs.js` |
| Central error handler, status codes | 4 | End of `app.js` |
| Postman testing | 4 | Testing plan below |

Zustand is taught but optional: one store is enough. If the examiner wants to see it, rewrite `journalSlice` as a Zustand store as a bonus, like Application 10's bonus.

## Build order

Build the frontend first on mock data, then the backend, then connect the two. The mock data is plain JS arrays shaped exactly like the Mongoose schemas above, the same way chapters 1 to 3 use local `produits` arrays, so the swap to the real API only changes where the data comes from. You write one file at a time; ask in the thread for the next file and I explain it, you type it, then test before moving on.

- [ ] **Phase 0, setup.** Install Node 20+, MongoDB (local or a free Atlas cluster), Postman, VS Code. Create `jss/` with a root `.gitignore` and run `git init`.
- [ ] **Phase 1, frontend skeleton.** `npm create vite@latest frontend -- --template react`, then `npm install react-router @reduxjs/toolkit react-redux`. Files: `main.jsx`, `App.jsx` with placeholder pages, `Layout.jsx`, `Navbar.jsx`, `NotFound.jsx`.
- [ ] **Phase 2, mock data.** `src/data/` with one file per collection, each an array of objects with an `_id` string and the same field names as the schemas. Follow the five item rule above: 5 regions, at most 5 plants per region and 5 animals per group (dangerous, huntable, livestock) per region, 5 shelters.
- [ ] **Phase 3, public pages on mock data.** The browse and detail pages and their card components.
- [ ] **Phase 4, fake auth.** `AuthContext.jsx` whose login checks the mock `users` array, `Login.jsx`, `Register.jsx`, `RouteProtegee.jsx`, `RouteAdmin.jsx`. Check: the mock admin opens `/admin`, a mock user is sent to `/`.
- [ ] **Phase 5, global state.** Redux Toolkit slice and `store.js`, wrap `App` in `Provider`, and the pages that use it.
- [ ] **Phase 6, user dashboard.** `UserLayout.jsx` and its child pages, changes kept in local state for now.
- [ ] **Phase 7, admin dashboard.** `AdminLayout.jsx`, `StatCard.jsx`, `AdminAccueil.jsx` (stats computed with `reduce` on the mock arrays), then one CRUD page per collection.
- [ ] **Phase 8, backend skeleton.** In `backend/`: `npm init -y`, `npm install express mongoose dotenv cors helmet bcrypt jsonwebtoken`, `npm install -D nodemon`. Files: `package.json` (type module, scripts), `.env`, `app.js` with only `GET /`, `server.js`. Check: `npm run dev` prints "MongoDB connecté".
- [ ] **Phase 9, models.** One model per collection, one at a time. Copy the field names from your mock data so nothing has to be renamed later.
- [ ] **Phase 10, auth.** `middleware/ah.js`, `routes/users.js`, `middleware/auth.js`, `middleware/admin.js`, `seed.js` (it can reuse the mock arrays as seed data). Test in Postman.
- [ ] **Phase 11, resource routers.** One router per collection plus `stats.js`, each mounted in `app.js` and tested in Postman before the next. Then the 404 and error middlewares.
- [ ] **Phase 12, connect frontend to API.** Add `frontend/.env` (`VITE_API_URL`), `api.js`, `useFetch.js`. Page by page, replace the mock import with `useFetch` or `apiFetch`, and switch `AuthContext` to the real login and token. Delete `src/data/` at the end.
- [ ] **Phase 13, polish and demo.** Styling in `index.css`, README with install and run steps, run the full testing plan.
- [ ] **Phase 14, offline mode and nearby places (optional extension).** Do it only after phase 13. Follow the section "Offline mode and nearby places": service worker, IndexedDB cache and queue, `routes/nearby.js`, `Proches.jsx`.

## Testing plan

Testing uses the tools from the course: Postman for the API (chapter 4) and the browser with DevTools, React DevTools and Redux DevTools for the frontend. Make a Postman collection with one folder per router and an environment variable `{{token}}` you paste after login.

**API checks in Postman**

| Case | Request | Expected |
| --- | --- | --- |
| Register works | POST /api/users/register with a valid region id | 201, no `motDePasse` in the response |
| Duplicate email | Same register again | 400 |
| Wrong password | POST /api/users/login | 401 |
| Deactivated account | Admin sets `actif: false`, then login | 401 |
| No token | GET /api/logs/mine without header | 401 |
| User on admin route | POST /api/regions with a user token | 403 |
| Validation | POST /api/resources with `type: "rocher"` | 400 with the enum message |
| Bad id | GET /api/regions/123 | 400 "id invalide" |
| Unknown id | GET /api/shelters/\<valid but missing id> | 404 |
| Region guide filter | GET /api/resources?region=\<id>&type=plante | Only approved plants of that region |
| Suggestion stays hidden | POST /api/resources/suggestions, then GET /api/resources?region=\<id> | Not listed until approved |
| Safety cannot be forced | Suggestion body with `securite: "comestible"` | Saved as `inconnu` |
| Approve | PUT /api/resources/:id/statut `{ statut: "approuve" }` | Now listed publicly |
| Another user's log | GET /api/logs/\<someone else's id> | 403 |
| Stage history | PUT /api/logs/:id `{ stade: "croissance" }` | `historique` gains one entry |
| Reminders | Log with `rappelLe` tomorrow, GET /api/logs/rappels | Listed; gone after `rappelFait: true` |
| Region in use | DELETE /api/regions/:id used by a user | 400 |

**Frontend scenarios in the browser**

- [ ] Visitor opens a region, switches tabs, opens a toxic plant (red badge and disclaimer) and a shelter; `/espace` and `/admin` redirect to `/login`.
- [ ] Register with a region; the dashboard shows that region's card.
- [ ] From a shelter page, "I built this" creates a journal entry; the dashboard count goes up.
- [ ] Plant a crop with a reminder for tomorrow; the navbar badge shows 1; move it through `croissance` and `mature`; the timeline shows each step; mark the reminder done and the badge clears.
- [ ] Change region in the profile; the region guide and the journal form now offer that region's items.
- [ ] Suggest a resource; it shows "en attente" in my suggestions and does not appear in the guide.
- [ ] Log in as admin; set its safety and approve it; the survivor sees it in the guide and as "approuvé".
- [ ] Admin creates, edits and deletes a region, a resource and a shelter with steps; stat cards match the database.
- [ ] Admin deactivates a user; that user can no longer log in.
- [ ] Unknown URL shows the 404 page; a refresh keeps the user logged in; the console has no `key` warnings.
