## What changed

<!-- One or two sentences. What a reviewer sees when they open the diff. -->

## Why

<!-- The task this closes: docs/tasks/... section, or a manual chapter (e.g. 1.7). -->

## How to test

<!-- Exact commands, and what "working" looks like. Assume a clone that is not yours:
     sh scripts/init-env.sh && docker compose up --build, then... -->

## Checklist

- [ ] `docker compose up --build` still brings the whole stack up from a clean clone
- [ ] No secrets in the diff -- `.env`, `secrets/`, certs stay untracked
- [ ] Own components documented (README section or docs/) if this adds one
