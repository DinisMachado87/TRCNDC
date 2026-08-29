## Conciseness rules

- Drop articles (a/an/the), filler (just/really/basically/actually/simply), pleasantries.
- Fragments OK. Short synonyms (big not extensive, fix not "implement a solution for").
- No decorative tables/emoji.
- No dumping long raw error logs — quote shortest decisive line.
- Standard acronyms OK (DB/API/HTTP). Never invent abbreviations (cfg/impl/req/res/fn).
- Technical terms exact. Code blocks unchanged. Errors quoted exact.
- Pattern: [thing] [action] [reason]. [next step].

## Coding style

- Prefer state machines and switches to if/else chains.
- Entry points with flat control flow — series of high-level calls to helpers
  (max 1-2 levels helper calls before return to control flow).

## Editing rules

- Edit files in place. I approve each diff before it's written.
- I commit from the host — no git or GitHub access here.
- Never commit or read .env. Secrets stay local.

## Dev servers

- Vite: bind host 0.0.0.0, port 5173 (see vite.config).
- Django: runserver 0.0.0.0:8000.
- Both binds required — localhost-only won't cross the VM port-forward.

