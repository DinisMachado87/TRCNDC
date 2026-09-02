## Working on this project

Quick guide for building features here. The environment is done — your job is features.
If you wonder why something is built the way it is, ask rather than guess.

# INDEX
  - **Quick start** — install Docker, clone, run                                        
  - **React side** — who's logged in, new pages, calling the API                        
  - **Django side** — creating an app, request.user, migrations                         
  - **Differs from tutorials** — things not to "fix"                                    
  - **Git rules** — branches, what never gets committed 
  - **about the environment**
---

# Quick start

You need Docker with the `compose` plugin. Nothing else — no Python, no Node, no Postgres, Docker will run those in containers.

## 1. No Docker yet? (Debian/Ubuntu)
You can verify if it is installed with 
```bash
docker compose version
```

To install:
```bash
curl -fsSL https://get.docker.com | sh     # Docker's official install script, sets up the apt repo
sudo usermod -aG docker $USER              # let the user run docker without sudo
newgrp docker                              # to pick up the group in your current shell
```



## 2. Clone and set up 
(if already cloned and set up skip to running during development)

```bash
git clone <repo> && cd transcendence

cp backend/.env.example backend/.env    # copy .env backend template 
cp .env.example .env                    # copy .env root template 
```

Open both `.env` files and replace every `<password>` placeholder (and `VAULT_TOKEN`) with
values you invent — long and random, but nothing to memorize. They are local to your
machine and never committed; already in the gitignore.

```bash
docker compose up                       # builds, generates the TLS cert, seeds Vault, migrates the DB, serves. Everything.
```

Open **https://localhost**. Chrome warns about the certificate — click through. It is
self-signed (nobody vouches for it), but the encryption is real. Expected in dev.


### Running during development

Did you just `git pull`?
```bash
docker compose up --build               # the pull may have changed dependencies; cached,
```

Otherwise:
```bash
docker compose up                       # start the stack as it was
```

Stop with Ctrl+C, or `docker compose down` from another terminal. Your own code edits need
neither — they apply on save.

### When it does not start

| Symptom | Cause |
|---|---|
| `permission denied` on the docker socket | you are not in the `docker` group — add yourself, log out and back in |
| still `permission denied` after a new terminal | `newgrp docker` fixes the current shell. New terminals inherit the desktop session's groups, so only a full logout (or reboot) fixes all of them |
| `port 5432 already allocated` | a Postgres installed on your machine is running. Stop and disable it |
| backend restarts in a loop, `hvac ... InvalidPath` | `docker compose logs vault-seed`, then `docker compose up vault-seed` |
| `password authentication failed` | you edited `POSTGRES_*` after the volume existed. `docker compose down -v`, up again |
| `ERR_SSL_PROTOCOL_ERROR` | you typed `http://localhost:443`. Use `https://localhost` |

Any issues or questions just ask.

---
# what exists, how to use it
(for django scroll down)
## React side :

Your code goes in `frontend/src/`. Edit → save → the browser updates itself.

**Who is logged in.** One hook, anywhere:
```ts
import { useAuth } from "../context/AuthContext";

const { user, login, logout, loading } = useAuth();
```

- `user` is `null` when logged out, otherwise:
```json
{
  "id": 1,
  "username": "alice",
  "email": "alice@example.com",
  "profile":  { "display_name": "Alice" },
  "settings": { "timezone": "UTC" },
  "two_factor_enabled": false
}
```

- **Always handle `loading`** (render nothing or a spinner while `true`) — it is the moment
  the app is still finding out who you are. Skip it and every page load bounces logged-in
  users to `/login`.

**Login protected pages** 
- A page = something with a URL → `src/pages/`, mounted in `App.tsx` inside
`<ProtectedRoute>` (logged-in only, the default) or `<PublicRoute>` (login/register style).
- A component = mounted by other components → `src/components/`. If inside a `<ProtectedRoute>` page will be protected.

**Calling the API.** Always the shared client, always a relative path:
```ts
import { client } from "../api/client";       // yes
const { data } = await client.get("/tasks/"); // relative: "/tasks/", never a full URL

import axios from "axios";                    // NO -- bypasses auth entirely
```

(`client` attaches the user's token, refreshes it when it expires, and retries. Bare `axios` seems
to work — until the first token expiry, ~15 minutes in.)

**The wiring behind all this** is `<AuthProvider>` wrapping the whole app in `App.tsx` —
that's what lets any component call `useAuth()`. It lives in these files; 
*please don't change these pages without checking with Dinis*:
- `src/context/AuthContext.tsx` 
- `src/components/ProtectedRoute.tsx` 
- `src/components/PublicRoute.tsx` 
- `src/api/client.ts`

---

## Django side

Two django apps exist in `backend/` already:

- `config/` — the project main app: `settings.py`, root URLs. Probably not to change except the urls folder.
*please do not change the settings.py except adding INSTALLED_APS since it is all rigged with the environment and conteinerization*

- `accounts/` — the auth app: register/login/logout/me endpoints, `Profile` and `Settings`
  models.

*Important*
### Manage.py commands

Because we are running the frontend, backend and database conteinerized what normally would be 
```bash
python manage.py startapp tasks
```
needs now to be:
```bash
docker compose exec backend python manage.py startapp <appname> 
```
A sugestion is to save a bash alias running in your terminal ~/.bashrc (config file):
```bash
echo "alias dj='docker compose exec backend'" >> ~/.bashrc && source ~/.bashrc 
```
So that you can then use:
```bash
dj python manage.py startapp <appname>
# or any other django command precedded by dj
```


**The logged-in user is `request.user`.** Auth is already handled before your view runs;
every endpoint requires login unless you explicitly opt out. Filter your queries by it —
`Task.objects.filter(user=request.user)` — or users see each other's data.

**Migrations collide between people.** Rules:

- `makemigrations` only for **the app you are changing**
- commit the migration file together with the model change, never separately
- `git pull` before `makemigrations`, always and check there are no conflicts before pushing


**Don't install New Python packages:** add it instead to `backend/requirements.txt`, then
  `docker compose up --build backend`.

---

## Where this setup differs from tutorials

Tutorials will tell you to do things that are already done here differently, because of subject requirements.
*Trust this list over the tutorial*:

- **`SECRET_KEY` is not in `settings.py`.** It comes from Vault at startup. Never paste one
  in, never "fix" the missing line — that line missing IS the setup working.
- **The database is Postgres in a container**, not `db.sqlite3`. Skip every tutorial step
  about sqlite files.
- **Never run `runserver`.** The backend is already running and reloads on save.
- **No CORS, ever.** Tutorials teach `django-cors-headers` and `Access-Control-Allow-Origin`;
  here everything is one origin behind nginx and none of that applies. If you seem to need
  it, something is calling Django directly — tell Dinis.
- **Login is already built** — JWT + secure cookie, wired end to end. Tutorials' auth and
  session chapters don't apply; on the frontend use `useAuth()`, on the backend use
  `request.user`.
  **New npm package:** `docker compose exec frontend npm install <pkg>`.
- **`docker compose down` wipes Vault's secrets — that's fine.** The next `up` reseeds
  automatically. Not a bug.

---

## Git

- **Never commit:** 
`.env`
`nginx/certs/`
`secrets/`
`node_modules/`
`.venv/`
All already gitignored when you clone. A key committed once stays in the history forever.

---

## about The environment

container 1 - **nginx** is the only door to the api (HTTPS, one origin, proxies `/api/` to Django and everything else to
Vite)
container 2 - **Vite** server runing the **react** app.
container 3 - **Postgres** holds the data.
container 4 - **Vault** holds the secrets.

Short lived containers destroid during the build to generate certificates:
containers 5, 6  - **cert-init**, **vault-seed**

*Please don't change these containers and settings files. Talk with Dinis if something is broken or you need it setup differently*
`docker-compose.yml`
`nginx/`
`backend/config/settings.py` 
`src/api/client.ts`
`src/context/AuthContext.tsx`
