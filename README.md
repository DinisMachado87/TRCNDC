*This project has been created as part of the 42 curriculum by <login1>, <login2>, <login3>, <login4>.*

# Moments

A dynamic calendar. Instead of pinning work to fixed hours, it tracks that each area of the
day gets the time it was allotted: the user defines a routine of **blocks** (1h german, 6h
coding, 1h workout), presses play, and the app times the current block, warns before it ends,
and moves on — with pauses, snoozes, and time-bound appointments handled explicitly.

The server stores *moments* (pairs of timestamps); the client computes elapsed time from them.
Nothing accumulates drift, and a closed tab loses nothing.

Full concept: `docs/ProjectPlan.md` (not in this repository — ask).

## Status

Phase 0, manual 1.1 slice A complete. **Running today:** Django + DRF scaffold, env-driven
settings, containerized Postgres with a named volume and healthcheck, clone test passing.

**Not built yet:** Vault, application models, auth endpoints, frontend, nginx/HTTPS, gunicorn.
Checklist: `docs/tasks/auth-and-containers.md` (not in this repository).

Sections below marked *(planned)* describe the target design, not current behaviour.

## Quick start

### Prerequisites

- Docker Engine + the `compose` plugin (`docker compose version`)
- Python 3.13
- Port 5432 free — a natively installed Postgres must be stopped and disabled

### Environment

```bash
cp backend/.env.example backend/.env    # fill every <password> placeholder
cp .env.example .env                    # VAULT_TOKEN, for compose interpolation
```

`backend/.env` is bootstrap configuration only. Application secrets move to Vault (manual 1.1
slice B); until then `SECRET_KEY` must also be set in `backend/.env`.

Neither `.env` is ever committed. Verify before pushing:

```bash
git check-ignore -v backend/.env .env
```

### Run

```bash
docker compose up -d db

cd backend
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

`0.0.0.0` is required — binding to localhost does not cross the VM port-forward.

Once section 5 lands, this collapses to `docker compose up` and `https://localhost` *(planned)*.

### Verify

```bash
docker compose ps                                    # db: healthy
psql -h localhost -U transcendence -d transcendence  # -h forces TCP, proving the published port
curl -so /dev/null -w '%{http_code}\n' http://localhost:8000/admin/   # 302
```

### Clone test

Proves the stack rebuilds from nothing — no hand-written SQL, no `psql`:

```bash
docker compose down -v      # destroys containers AND the pgdata volume
docker compose up -d db
python manage.py migrate
```

### Known gotchas

| Symptom | Cause |
|---|---|
| `permission denied` on the docker socket | user not in the `docker` group; log out and back in |
| `port 5432 already allocated` | native Postgres still running |
| `password authentication failed` | `POSTGRES_*` edited after the volume was created — the role is baked at `initdb`. Run the clone test |
| `KeyError: 'SECRET_KEY'` | missing from `backend/.env` |

More: `docs/docker_commands.md` (not in this repository).

## Services and ports

| Service | Image | Host port | Notes |
|---|---|---|---|
| `db` | `postgres:17` | 5432 | named volume `pgdata`, `pg_isready` healthcheck |
| `vault` | `hashicorp/vault:1.18` | 8200 | dev mode + TLS, holds `SECRET_KEY` *(planned)* |
| `backend` | Django + gunicorn | — | reachable only through nginx *(planned)* |
| `frontend` | Vite dev server | — | reachable only through nginx *(planned)* |
| `nginx` | `owasp/modsecurity-crs:nginx` | 443, 80 | TLS termination, WAF, request buffering *(planned)* |

Everything the browser touches is `https://localhost`. One origin, so **there is no CORS in this
project** — absent, not permissively configured.

## Repository layout

```
docker-compose.yml
backend/
  config/          # settings, urls, wsgi
  accounts/        # user-adjacent app
  requirements.txt
  .env.example
SetUp_and_Development.md   # start here if you just joined
```

Planning documents — the architecture rationale, the full data model, the module budget and the
build manual — are kept outside this repository and are not committed.


## Technical stack

| Layer | Choice | Why |
|---|---|---|
| Backend | Django 5.2 + DRF | batteries-included auth, ORM and admin; DRF gives serializers, throttling and pluggable authentication classes the public-API module needs |
| Frontend | React + Vite + TypeScript + Tailwind *(planned)* | component model fits a screen driven by one live timer; types matter across a four-person team |
| Database | PostgreSQL 17, containerized from task 1 | dev/prod parity — sqlite differs on `icontains`, `JSONField` querying and constraint alteration, and those bugs only appear after deploy |
| Proxy | nginx + ModSecurity CRS *(planned)* | TLS, one origin, and buffering that keeps slow clients off gunicorn workers |
| Secrets | HashiCorp Vault *(planned)* | `.env` is bootstrap only; adopting Vault late would mean rewriting settings, compose and docs |
| App server | gunicorn, WSGI *(planned)* | no push needed, so no ASGI/Channels/Redis |

Rationale in full — including why buffering is load-bearing and why day boundaries are local
while instants are UTC: `docs/architecture.md` (not in this repository — ask).

## Database schema

Phase 0 *(not yet implemented)*:

| Table | Key fields | Relations |
|---|---|---|
| `User` | Django built-in | — |
| `Profile` | `display_name` | `OneToOne` → User, CASCADE |
| `Settings` | `timezone` | `OneToOne` → User, CASCADE |

Integer primary keys, real deletion via `on_delete=CASCADE`, no soft-delete flags. `USE_TZ = True`
and every instant stored UTC.

`Settings` ships with `timezone` alone. `workdays` and `end_of_day` are deferred to phase 2, where
the routine models give them a consumer and the end-of-day rollover question is settled — a zone
cannot be recovered retroactively, so it ships early; the other two can wait for the answer.

Full model through phase 5: `docs/ERD.md` (not in this repository — ask).

## Features

| Feature | What it does | Built by | Status |
|---|---|---|---|
| Containerized Postgres | database reproducible from the repo, one command | | Done |
| Env-driven settings | all configuration from `.env`, no committed secrets | | Done |
| Register / login / logout / refresh / `/me` | JWT auth; access token in memory, refresh in an httpOnly cookie | | Planned |
| Routines, blocks, task lists | user-defined daily structure | | Planned |
| Timer | server stores chunks, client computes elapsed | | Planned |
| Daily evaluation | end-of-day review and block-time adjustment | | Planned |

## Modules

Target **14**. Major = 2, Minor = 1. Bonus counts only past 14 and caps at 5, so 19 is the
ceiling. Only fully functional modules count — a part-built module scores zero.

Status: **Done** = complete and demonstrable · **Committed** = decided and scheduled ·
**Possible** = candidate, not decided.

| Module | Category | Pts | Status | Built by |
|---|---|---|---|---|
| Frameworks, frontend + backend | Web | 2 | Committed | |
| ORM | Web | 1 | Committed | |
| WAF/ModSecurity + HashiCorp Vault | Cybersecurity | 2 | Committed | |
| Prometheus + Grafana | DevOps | 2 | Committed | |
| Health check, status page, backups/DR | DevOps | 1 | Committed | |
| Advanced analytics dashboard | Data | 2 | Committed | |
| Notification system | Web | 1 | Committed | |
| Public API | Web | 2 | Committed | |
| 2FA (TOTP) | User Management | 1 | Committed | |
| OAuth 2.0 — log in with 42 | User Management | 1 | Committed | |
| **Committed total** | | **15** | | |
| Custom design system | Web | 1 | Possible | |
| Data export / import | Data | 1 | Possible | |
| GDPR compliance | Data | 1 | Possible | |
| Advanced search + filters | Web | 1 | Possible | |
| PWA + offline | Web | 1 | Possible | |
| User activity analytics | User Management | 1 | Possible | |

The product is a calendar, so the entire **Gaming** category is inapplicable — the subject's Pong
example draws 6 of its 14 from there. Infrastructure modules carry that weight here instead.

Two module-level constraints that shape the code:

- **The WAF must be hardened.** It runs `DetectionOnly` while the ruleset is tuned; left that way
  at evaluation the module scores 0.
- **The OAuth callback must route through 2FA's ticket flow.** Passing 42's check proves the user
  holds the *42* account, not the second factor on ours — a callback that sets the refresh cookie
  directly is a documented 2FA bypass.

Per-module reasoning, and why friends/chat/i18n/WebSockets were rejected: `docs/points.md` (not in this repository).

## Team

<!-- TODO: each member — name, 42 login, role, responsibilities. -->

## Project management

<!-- TODO: task distribution, meeting cadence, tools, communication channels. -->

## Individual contributions

<!-- TODO: per-member breakdown and challenges faced. -->

## Resources and AI use

Learning material by topic: `docs/resources.md` (not in this repository). Principal sources —
[DevOps with Docker](https://devopswithdocker.com/) (University of Helsinki),
the [Compose file reference](https://docs.docker.com/reference/compose-file/),
the [`postgres` image docs](https://hub.docker.com/_/postgres),
the [Vault dev-server tutorial](https://developer.hashicorp.com/vault/tutorials/get-started),
and [hvac](https://hvac.readthedocs.io/).

**How AI was used.** Claude (Anthropic) was used to draft and review the documentation in `docs/`
— the architecture rationale, the step-by-step build manual, the task checklists and the module
budget — and as a reviewer on infrastructure decisions (container layout, proxy configuration,
auth token placement). Application code is written by hand by the team.

<!-- TODO: each member records their own AI use here — which tasks, which parts. -->

## Documentation map

| Question | Where |
|---|---|
| I just joined — how do I run it and what can I change? | [`SetUp_and_Development.md`](SetUp_and_Development.md) |
| How do I add a model, an endpoint, a screen? | a walkthrough sent to you directly |
| Why is it built this way? | `docs/architecture.md`, outside this repository — ask |
| What is the product, and what are all the tables? | `docs/ProjectPlan.md`, `docs/ERD.md` — same |
| What is left to do? | `docs/tasks/auth-and-containers.md` — same |

## Legal

<!-- TODO: Privacy Policy and Terms of Service pages, linked from the app footer.
     Real content — placeholders are a rejection criterion. -->
