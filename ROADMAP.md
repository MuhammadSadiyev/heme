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

## Open / WIP (`OCHIQ / WIP`)

- **Linux cross-framework shootout (`oha`/`wrk`):** Apples-to-apples throughput/latency comparison vs FastAPI, Django, Laravel, Fastify, and Axum has not yet been executed on Linux.
- **External service integration tests:** Live PostgreSQL (`sql.pg`), Redis, and S3/R2 SigV4 endpoint tests (`s3.sigv4` requires caller-supplied `crypto.Crypto`, intentionally excluded from core zero-FFI packages).
- **Automated browser visual smoke tests:** Playwright checks across Admin Studio and `heme_live` dashboards.
- **Interactive full-stack CRUD wiring in showcase binaries:** `heme_saas` and `heme_uptime` binaries serve boot-time snapshots from real in-memory SQLite 3 (full DB mutations and auth flows are verified in their integration test suites).

## Non-Goals

- Duplicating Blood's first-party `http` OS socket/TLS runtime inside `packages/*`.
- Introducing C/C++/Rust FFI shortcuts in core packages.
