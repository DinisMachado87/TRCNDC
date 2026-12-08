## Working on this project

# INDEX
  - **Quick start** — install Docker, clone, run                                        
  - **React side** — who's logged in, new pages, calling the API                        
  - **Django side** — creating an app, request.user, migrations                         
  - **Differs from tutorials** — things not to "fix"                                    
  - **Git and pull requests** — branches, the checks that gate `main`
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

sh scripts/init-env.sh                  # writes .env, secrets invented for you
```

One `.env` at the repo root, local to your machine and never committed; already in the
gitignore. Safe to run again — it skips when the file exists and never overwrites, because
Postgres bakes the password into its volume the first time it boots.

```bash
docker compose up                       # builds, generates the TLS cert, seeds Vault, migrates the DB, serves. Everything.
```

Open **https://localhost**. Chrome warns about the certificate — click through. It is
self-signed (nobody vouches for it), but the encryption is real. Expected in dev.

nginx is the only published port, and it binds loopback only. Running in a VM is the one
exception: its port-forward hits the guest's NAT interface, not guest loopback, so add
`BIND=0.0.0.0` to `.env` and keep the forward's Host IP at `127.0.0.1`.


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
| `port 443 already allocated` | something else holds 443. Nothing but nginx publishes a port now, so it is not one of ours |
| backend restarts in a loop, `hvac ... InvalidPath` | `docker compose logs vault-seed`, then `docker compose up vault-seed` |
| `password authentication failed` | the `POSTGRES_*` in `.env` no longer match the volume — you edited them, or regenerated `.env`. `docker compose down -v`, up again (wipes the dev database) |
| `vault` exits, `panic: runtime error: invalid memory address` | `vault/certs/` is not writable by Vault's user. `sh scripts/init-env.sh` fixes the mode; it is safe to run with an `.env` already present |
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
- `src/context/AuthContext.ts` — the context object and the `useAuth` hook
- `src/context/AuthProvider.tsx` — the provider component
- `src/components/ProtectedRoute.tsx` 
- `src/components/PublicRoute.tsx` 
- `src/api/client.ts`

(Two files, not one, because eslint's fast-refresh rule wants a file to export components
*or* plain values, not both. `useAuth` still imports from `"../context/AuthContext"` exactly
as before.)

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

## Git and pull requests

**`main` only accepts code that passes the tests.** Nobody pushes to `main` directly, and nobody reviews: we work in different languages, so the tests are the review. You push a branch, open a pull request, and GitHub merges it by itself once both checks are green.

```bash
git switch main && git pull                    # always start from what is on the remote
git switch -c feature/<feature>                # one branch per unit of work
# ...work and commit
git push -u origin feature/<feature>           # -u links it; later pushes are a bare "git push"
gh pr create --fill                            # --fill: title and body from your commits
gh pr merge --auto --squash --delete-branch    # --auto: merges once checks pass; --squash: one commit on main; --delete-branch: removes the branch after
```

Without `gh`: on GitHub, **Compare & pull request**, then **Create pull request**, then **Enable auto-merge**, then **Confirm**.

**Two checks run on every pull request.** The merge waits until both are green:

| Check | What it runs | Fails when |
|---|---|---|
| `frontend` | `npm ci`, `npm run lint`, `npm test`, `npm run build` | lint error, failing test, TypeScript error, or `package-lock.json` out of sync with `package.json` |
| `backend` | the real stack: `docker compose up backend`, then `manage.py test` | migrations break, the container will not start, Vault seeding fails, or a test fails |

They run on a machine with none of your local state — no `.env`, no `node_modules`, no database volume. That is the point: they do what a colleague's first clone does.

**When a check is red**, nothing merges. Click **Details** next to it. The failing step is already expanded; read the last lines before the error. For `backend`, the `docker compose logs` step just below holds the stack's own output. Push a fix to the same branch: the pull request updates in place, the checks re-run, and auto-merge stays on. Never open a second PR for a fix.

**Run the tests before pushing** to avoid the round trip:
```bash
docker compose exec frontend npm test
docker compose exec backend python manage.py test
```

- **Never commit:** 
`.env`
`nginx/certs/`
`secrets/`
`node_modules/`
`.venv/`
All already gitignored when you clone. A key committed once stays in the history forever.

---

## about The environment

Seven services in `docker-compose.yml`: five run all the time, two run once at startup and exit.

**Long-running**
1. **nginx** (`owasp/modsecurity-crs:nginx`) — the only door in. Port 80 only redirects to HTTPS. Port 443 terminates TLS, proxies `/api/` to `backend:8000` and everything else to `frontend:5173` (WebSocket upgrade included, for Vite hot reload). ModSecurity WAF with the OWASP CRS rules, in `DetectionOnly`: logs attacks, blocks nothing yet.
2. **frontend** (`node:22-alpine`) — Vite dev server running the React app on 5173. Source bind-mounted from the host, so edits hot-reload. `node_modules` lives in an anonymous volume, so the host's copy never mixes in.
3. **backend** (`python:3.13-slim`) — Django + DRF under gunicorn on 8000, `--reload`. `entrypoint.sh` runs `migrate` before gunicorn starts. Source bind-mounted. Reads `SECRET_KEY` from Vault, DB credentials from `.env`. Healthcheck: `/api/health/`.
4. **db** (`postgres:17`) — holds the data, in the named volume `pgdata`: survives restarts, not `docker compose down -v`.
5. **vault** (`hashicorp/vault:1.18`) — holds the secrets. Dev mode over TLS on 8200: in-memory, so `down` wipes it and the next `up` reseeds it. Writes its own CA into `vault/certs/`, which backend trusts.

**One-shot** (run once, exit 0)
6. **vault-seed** — runs `scripts/seed-vault.sh`: puts `SECRET_KEY` into Vault.
7. **cert-init** — runs `scripts/generate-certificates.sh`: creates nginx's TLS certificate.

**Startup order** — each waits for the one before:
vault healthy, then vault-seed done; db healthy; then backend (migrate, gunicorn, healthy); cert-init done and frontend started; then nginx.

**Ports**
- On your machine: only nginx, `443` (HTTPS) and `80` (redirect), on `127.0.0.1`. `BIND=0.0.0.0` in `.env` opens them on all interfaces, for a VM whose port forward cannot reach the guest's loopback.
- Inside the compose network only, by service name: backend `8000`, frontend `5173`, db `5432`, vault `8200`. Reach them with `docker compose exec`, never by publishing them.

**Scripts** (`scripts/`)
- `init-env.sh [dev|ci]` — you run it once, after cloning. Writes `.env` from `.env.example` with a fresh `VAULT_TOKEN` and `POSTGRES_PASSWORD`. Never overwrites an existing `.env`: the DB volume keeps the password it was created with. `ci` turns `DEBUG` off.
- `seed-vault.sh` — inside vault-seed. Mints `SECRET_KEY` once into `secrets/vault-seed.env`, writes it to Vault on every `up`.
- `generate-certificates.sh` — inside cert-init. Self-signed `localhost` certificate into `nginx/certs/`, valid 365 days. Skips if one is already there.
- `run-tests.sh` — what CI runs, against your own stack. Backend tests inside the container; the frontend part runs `npm` on the host, so it needs Node.
- `backend/entrypoint.sh` — `migrate`, then `exec` gunicorn so gunicorn becomes PID 1.

*Please don't change these containers and settings files. Talk with Dinis if something is broken or you need it setup differently*
`docker-compose.yml`
`nginx/`
`scripts/`
`.github/workflows/ci.yml`
`backend/config/settings.py` 
`src/api/client.ts`
`src/context/AuthContext.ts`
`src/context/AuthProvider.tsx`
