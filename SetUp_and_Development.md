# Working on this project

Read this before your first commit. It is short on purpose.

The environment is built and running. Your job is features. This page says which parts you can
change freely, which parts other people depend on, and where new code goes.

---

## Getting it running

You need Docker and the `compose` plugin. Nothing else — no Python, no Node, no Postgres on your
machine. Everything runs in containers.

```bash
git clone <repo> && cd transcendence

cp backend/.env.example backend/.env    # fill every <password> placeholder
cp .env.example .env                    # VAULT_TOKEN, one line

mkdir -p nginx/certs                    # generate your own TLS certificate, once
openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
    -keyout nginx/certs/localhost.key \
    -out nginx/certs/localhost.crt \
    -subj "/CN=localhost"

docker compose up                       # builds and starts everything
bash scripts/seed-vault.sh              # in a second terminal, once the stack is up
```

Then open **https://localhost**. Chrome shows a certificate warning — click through it. The
certificate is self-signed, which is expected; the encryption is real, only the "who vouches for
this site" part is missing.

**`docker compose down` erases Vault's contents.** Re-run the seed script after every one, or the
backend will not start. That is dev-mode Vault working as designed, not a bug.

Neither `.env` is ever committed. Check before you push:

```bash
git check-ignore -v backend/.env .env nginx/certs/localhost.key
```

### When it does not start

| Symptom | Cause |
|---|---|
| `permission denied` on the docker socket | you are not in the `docker` group — add yourself, then log out and back in |
| `port 5432 already allocated` | a Postgres installed on your machine is running. Stop and disable it |
| backend restarts in a loop, `hvac ... InvalidPath` | Vault is empty. Run the seed script |
| `password authentication failed` | you edited `POSTGRES_*` after the volume existed. `docker compose down -v` and up again |
| `ERR_SSL_PROTOCOL_ERROR` | you typed `http://localhost:443`. Use `https://localhost` |

Ask before spending more than twenty minutes on any of these. They are environment problems, not
your problems, and they are faster to fix over a screen share.

---

## Frozen — other people's code depends on this

Changing anything here breaks work that is already written. If you need one of these changed,
say so and we change it together.

**The `/me` response.** Every screen reads it.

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

It may **gain** keys — `settings` grows fields in phase 2. It will not lose or rename them. So
never write code that assumes this list is complete: read the keys you need and ignore the rest.

**`AuthContext`**, from `src/context/AuthContext.tsx`:

```ts
const { user, login, logout, loading } = useAuth();
```

`user` is `null` when logged out. `loading` is `true` while the app is still working out which of
the two you are — **always** handle it, or you will redirect a logged-in user to the login page on
every page load.

**The route wrappers.** `<ProtectedRoute>` bounces anyone without a `user` to `/login`.
`<PublicRoute>` bounces anyone *with* one away from `/login` and `/register`. New screens go
inside `<ProtectedRoute>` unless they are meant to be public.

**`baseURL: "/api"`, and one origin.** The app and the API are both served from
`https://localhost`. There is no CORS in this project and there is no API URL to configure. If you
ever find yourself reading about `Access-Control-Allow-Origin`, something is talking to Django
directly instead of going through nginx — come and ask.

**Always call the API through the shared client:**

```ts
import { client } from "../api/client";     // yes
import axios from "axios";                  // no -- bypasses auth entirely
```

`client` attaches your access token, sends cookies, and silently refreshes an expired token and
retries. Bare `axios` does none of that, and it will appear to work right up until a token
expires.

---

## Yours — change freely, no discussion needed

- new Django apps, and everything inside them: models, serializers, views, urls, migrations
- new pages in `src/pages/` and new components in `src/components/`
- new modules in `src/api/` for your own endpoints
- anything under your own router registration

**Where a new thing goes.** A **page** is something the router mounts and that roughly matches a
URL — it lives in `src/pages/`. A **component** is mounted by other components and lives in
`src/components/`. If two pages need it, it is a component.

---

## Ask first

Not because they are precious, but because a change here breaks everyone at once and is hard to
notice locally:

- `docker-compose.yml`, `nginx/`
- `backend/config/settings.py`
- `backend/accounts/` — the auth app
- `src/api/client.ts`, `src/context/AuthContext.tsx`

---

## Two people, one database

**Migrations collide.** If we both run `makemigrations` on the same day, we get two files both
claiming to follow `0003`, and Django refuses to apply them.

- only generate migrations for **your own app**
- commit the migration file together with the model change, never separately
- `git pull` before `makemigrations`, always
- if you get `Conflicting migrations detected`, stop and ask — do not delete migration files

**Branches.** One branch per feature, named `feature/<what>`. Never commit to `main` directly.
Open a pull request and have it looked at before merging; on a four-person project the review is
also how everyone learns what changed.

**Never commit:** `.env`, `nginx/certs/`, `.venv/`, `node_modules/`, `secrets/`. They are
gitignored — check with `git check-ignore -v <path>` if unsure. A key committed once stays in the
history even after you delete it in a later commit.

---

## What is still coming from me

I keep working on auth while you build features. These will land and **none of them requires you
to change anything**:

- **Two-factor authentication.** Logging in gains a second step for users who enable it, so
  `/api/auth/login` starts sometimes answering `{"status": "2fa_required", ...}` instead of
  `{"status": "authenticated", ...}`. This is why `login()` returns the outcome object and why
  `Login.tsx` uses a `switch` — the new case is added there, and nowhere else. If you see that
  response, nothing is broken.
- **"Log in with 42".** A new button and two new routes. Nothing existing moves.
- **API keys and rate limiting.** A second way to authenticate, for scripts. The browser path is
  untouched. You may start seeing `429 Too Many Requests` if you hammer an endpoint in a loop —
  that is the throttle, and it is meant to be there.

The rule behind all three: the response *grows*, it never *reshapes*. Read the keys you need, tolerate
the ones you do not recognise, and your code survives all of it.

---

## Where the rest is written down

There is no `docs/` folder in this repository. The design notes, the data model and the build
manual are working documents that live outside it.

What you get instead:

- **A walkthrough for your own half**, sent to you directly — how to add a model and an endpoint if
  you are on the backend, how to add a screen that calls one if you are on the frontend. Read it
  once end to end before writing anything; it explains why each piece exists, not just what to type.
- **This file**, for the rules that apply to both of you.
- **Me**, for everything else. If you are wondering why something is built the way it is, ask
  rather than guess — the reasoning usually exists, it is just not in the repository.
