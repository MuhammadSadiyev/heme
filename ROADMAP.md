# `heme` Roadmap

Core `packages/*` remain strictly **`caps: []`**, zero-FFI, and `wasm32-unknown-unknown` ready.
Full-stack `v2/*` modules build directly on top of Blood **`v0.0.30`** first-party bricks (`http`, `sql`, `sql.sqlite`, `jwt`, `ratelimit`, `metrics`, `cache`, `config`, `otel`, `schedule`, `html`, `zip`, `image`) with zero C/C++/Rust FFI.

## Shipped — `v1.0.0` (30 Pure-Blood `caps: []` Packages)

- **Foundation (9):** `hash`, `id`, `glob`, `validate`, `template`, `oauth`, `storage`, `xlsx`, `i18n`
- **Security (4):** `totp`, `password`, `kdf` (PHC wrapper over `std.crypto`), `webhook`
- **HTTP Core (4):** `http_core`, `router`, `middleware`, `adapter_http`
- **API Layer (5):** `session`, `di_schema`, `openapi`, `config_ext`, `testkit`
- **Backend (4):** `paginate`, `db`, `queue`, `fsm`
- **Ops & DX (4):** `observability`, `admin`, `sse_ws`, `cli`

## Shipped — `v1.1.0` → `v2.0.0` (Full-Stack Framework on Blood `0.0.30`)

- **`v1.1.0` — `v2/core` (`heme_core`) + `v2/core_live`:** Unified `HemeApp`, `/healthz`, `/readyz`, `/metrics`, `/openapi.json`, `/docs`, rate limiting, strict CORS, CSP3 nonces, RFC 9457 problems (`621.0 KiB` binary at `v2.0.0`).
- **`v1.2.0` — `v2/data` (`heme_data`):** Reversible migrations (`migrate_up`, `migration_status`, `rollback_last`), atomic checksum-verified seeds, `TenantScope`, soft delete/restore, optimistic CAS, bound keyset pagination, `sql.load_many_with_key`.
- **`v1.3.0` — `v2/auth` (`heme_auth`):** Orgs/users/memberships, Argon2id, signed DB sessions, email verify & password reset, org invites, AES-256-GCM TOTP 2FA + recovery codes, RBAC, scoped PATs, pure-Blood HS256 JWT (`jwt.verify_with`), strict OAuth 2.1 PKCE presets, audit log.
- **`v1.4.0` — `v2/admin` (`heme_admin`) + `v2/live` (`heme_live`):** Both `caps: []` Wasm-ready — Admin Studio with real DEFLATE `.xlsx`, formula-safe RFC 4180 CSV, RBAC/CSRF, CSP3 nonces; typed `html.Html` SSE DOM patch engine + zero-CDN client shell.
- **`v1.5.0` — `v2/ops` (`heme_ops`):** Persistent SQL job queue + DLQ, Blood `schedule` 5-field cron, Windows-safe storage key validator, CSP dev mailbox, SSRF-guarded signed outbound/inbound webhooks.
- **`v1.6.0` — `v2/cli` (`heme_cli`):** Runnable pure-Blood CLI (`5.26 MiB` with embedded SQLite 3) — `new`, `generate`/`g`, live SQLite `migrate`, `doctor`, `routes`, `openapi export`.
- **`v1.7.0` — Ops Monitor UI + Image Pipeline + Realtime Channels:** `/admin/queues` dashboard HTML, pure-Blood `image` PNG thumbnailing, authenticated O(1)-ring `RealtimeHub` (`user.{id}`, `org.{tid}`, `public.{slug}`).
- **`v1.8.0` — Blood `cache`/`config`/`otel` + `heme dev`:** `ResponseCache`, `.env`+OS env loader (`std.Redacted<str>`, `strict_tls`, placeholder guard), W3C `traceparent` tracing, streaming pure-Blood polling file watcher (`heme dev`).
- **`v1.9.0` — Flagship Showcases RC:** `examples/heme_saas` (`5.69 MiB`, `9.60 MiB` WS / `7.19 MiB` priv RAM) and `examples/heme_uptime` (`5.46 MiB`, `9.62 MiB` WS / `7.43 MiB` priv RAM), dual-directive CSP3 fix in `packages/middleware`.

## Shipped — `v2.1.0` (Live Showcases, Playwright, PG/Redis/S3, Linux `oha` Shootout)

- **Interactive Showcase Binaries:** Upgraded `examples/heme_saas` (`7.87 MiB`) and `examples/heme_uptime` (`7.32 MiB`) from boot-time snapshots to persistent SQLite 3 interactive HTTP servers with Argon2id auth, atomic first-user admin, RBAC, double-submit CSRF, `Content-Type: application/json` (`415`), HTML form + JSON atomic bulk updates, percent/`+` search+sort, `LIKE` wildcard escaping, `SAAS_COOKIE_SECRET` persistence, `?page=` overflow guard, and 2-fail alert transitions.
- **Playwright Browser Smoke CI:** [`tests/e2e/smoke.mjs`](tests/e2e/smoke.mjs) + [`.github/workflows/browser-smoke.yml`](.github/workflows/browser-smoke.yml) (green on Ubuntu Chromium [run `53155225351`](https://github.com/MuhammadSadiyev/heme/actions/runs/53155225351) and Windows Edge) — `0` console/page/CSP3 errors, real screenshots in `assets/screenshots/`.
- **Live PostgreSQL 16, Redis 7 & RustFS S3 SigV4 CI:** [`integration/services/`](integration/services) (outside root `workspace.blood`, preserving zero-FFI core) + [`.github/workflows/services-ci.yml`](.github/workflows/services-ci.yml) (green [run `53157120791`](https://github.com/MuhammadSadiyev/heme/actions/runs/53157120791)).
- **Linux `oha` Cross-Framework Shootout:** [`.github/workflows/bench-linux.yml`](.github/workflows/bench-linux.yml) + [`benchmarks/linux-oha/`](benchmarks/linux-oha) ([run `53156487046`](https://github.com/MuhammadSadiyev/heme/actions/runs/53156487046)): 1-thread `heme` **`144,569.7 req/s`** (`2.67 MiB` RSS, `0.66 MiB` bin) vs 1-thread Axum (`119,779.5`), 5-thread Axum (`153,556.1`), Fastify (`44,868.2`), PHP CLI (`15,016.6`), Django 4-worker (`6,843.3`), FastAPI (`2,627.9`).

## Honest Caveats

- Showcase `Set-Cookie` omits `Secure` on local `http://127.0.0.1` dev (enable behind HTTPS in production); `heme_uptime` is a local single-operator demo intended behind reverse-proxy auth.
- Linux shootout benchmarks minimal `php -S` CLI dev server, not PHP-FPM/Laravel/Octane.

## Non-Goals

- Duplicating Blood's first-party `http` OS socket/TLS runtime inside `packages/*`.
- Introducing C/C++/Rust FFI shortcuts in core packages.
