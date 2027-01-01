# Changelog

All notable changes to `heme` are documented here.

## `v2.1.0` — 2027-01-01

Closes all 4 open items from `v2.0.0`: interactive persistent SQLite 3 showcases, automated Playwright browser smoke CI, live PostgreSQL 16 / Redis 7 / RustFS S3 SigV4 CI, and reproducible Linux `oha` cross-framework shootout.

### Added
- **Interactive `examples/heme_saas` (`7.87 MiB` Windows `--release`) & `examples/heme_uptime` (`7.32 MiB` Windows `--release`):**
  - `heme_saas`: `SAAS_DB` SQLite persistence, `SAAS_COOKIE_SECRET` session survival across restarts, Argon2id `owasp_19m` register/login/logout/me, atomic first-user `admin` promotion on `heme_memberships` (`TxMode.Immediate`), RBAC (`admin:items:read`, `admin:items:write`, `admin:items:export`, `admin:queues:read`, `admin:mail:read`, `jobs:write`), CSRF protection, HTML form (`application/x-www-form-urlencoded`) + JSON atomic bulk updates (`dedup`, cap `100`, `303`), `%20`/`+` query decoding, `LIKE` wildcard escaping (`ESCAPE '\\'`), combined search+sort, `?page=` bounds guard (`1..=10_000`), exact `heme_mail_outbox` count, atomic item+job insert, `20 req/s` (`burst 60`) rate limit, `/favicon.ico -> 204`, `autocomplete` attributes.
  - `heme_uptime`: `UPTIME_DB` SQLite persistence, `uptime_csrf` double-submit + `Content-Type: application/json` (`415`), atomic 100-monitor cap (`429`), SSRF guard, empty `UPTIME_WEBHOOK_URL` disabling webhooks, `max_retries: 2` UI default, trimmed unused runtime deps (`kdf`/`password`/`totp` moved to `test_deps`).
- **UI shell CSS (`v2/live/live.blood`):** High-contrast links (`10.71:1`), dark form/table styling, and `#heme-toast:empty{display:none}`.
- **Playwright Browser Smoke (`tests/e2e/smoke.mjs`, `.github/workflows/browser-smoke.yml`):** Real browser E2E verifying 0 console/page/CSP3 errors, authz `401`/`403`, CSRF `403`, `415`, SSRF `422`, HTML bulk form, search+sort, `?page=` overflow guard, XLSX `PK` header, DB + session persistence across restart, 2-fail alert transition, and capturing `assets/screenshots/heme_{saas,uptime}.png`.
- **Live PostgreSQL 16, Redis 7 & RustFS S3 SigV4 (`integration/services/`, `.github/workflows/services-ci.yml`):** Isolated outside root `workspace.blood` so core `packages/*` and `v2/*` stay zero-FFI. Tested `heme_data` + `heme_auth` + `heme_ops` live on PostgreSQL 16, `redis.Client.connect_url` live on Redis 7, and `s3.sigv4.presign_url` (`crypto.awslc.Live` + `host` header) PUT/GET round-trip live on RustFS.
- **Linux `oha` Cross-Framework Shootout (`.github/workflows/bench-linux.yml`, `benchmarks/linux-oha/`):** Measured on Ubuntu Linux `4` vCPUs (`oha -z 10s -c 64 --json`): `heme` (1 thread, security headers + metrics) **`144,569.7 req/s`** (`2.67 MiB` RSS, `0.66 MiB` binary) vs Axum `current_thread` (`119,779.5`, `4.33 MiB`), Axum `multi_thread` 5t (`153,556.1`, `4.94 MiB`), Fastify (`44,868.2`, `94.25 MiB`), PHP `php -S` CLI (`15,016.6`, `64.48 MiB`), Django 4w (`6,843.3`, `181.97 MiB`), FastAPI (`2,627.9`, `50.69 MiB`).

### Fixed (Devil's Advocate Rounds 1–3 → `yaxshi`)
- Round 1: atomic first-user admin race, unauthenticated admin/export/queue/mail routes, `heme_uptime` CSRF + `415` + 100-monitor cap, HTML bulk form vs JSON mismatch, `query_param` percent/`+` decoding, search+sort + `LIKE` escaping, `SAAS_COOKIE_SECRET` persistence, rate limiting (`20/60`), atomic bulk/item+job transactions, OpenAPI `bearer_auth`, `rustfs/rustfs:latest`, `stderr` pipe deadlock, Blood `0.0.30` SHA-256 pinning, `Dep { name: "template" }`.
- Round 2: `heme_outbox` → `heme_mail_outbox` SQL table typo, `member` access on `/admin/queues` and `/__heme/mail` (`admin:queues:read`, `admin:mail:read`), `?page=` `integer_overflow` crash guard, `browser-smoke.yml` `paths:`, RustFS `/minio/health/ready`.
- Round 3: **`yaxshi`** (0 genuine bugs remaining).

### Verification (All Green)
- `heme CI`: [run `53157120806`](https://github.com/MuhammadSadiyev/heme/actions/runs/53157120806) — `0 lint findings`, **`165/165` tests passed**.
- `Browser Smoke (Playwright)`: [run `53155225351`](https://github.com/MuhammadSadiyev/heme/actions/runs/53155225351) — **PASS** on Ubuntu Chromium (and locally on Windows Edge).
- `Live Services Integration`: [run `53157120791`](https://github.com/MuhammadSadiyev/heme/actions/runs/53157120791) — **PASS** (PG16 + Redis 7 + RustFS S3 SigV4).
- `Linux Cross-Framework Benchmark (oha)`: [run `53156487046`](https://github.com/MuhammadSadiyev/heme/actions/runs/53156487046) — **PASS**.

## `v2.0.0` — 2027-01-01

Final **`v2.0.0`** flagship release uniting `heme`'s **30 pure-Blood `caps: []` Wasm-ready packages** with **8 `v2/*` full-stack modules/binaries** and **2 single-binary flagship showcases** built directly on **Blood `v0.0.30`** first-party bricks (`http`, `sql`, `sql.sqlite`, `jwt`, `ratelimit`, `metrics`, `cache`, `config`, `otel`, `schedule`, `html`, `zip`, `image`) — **zero C/C++/Rust FFI**.

### Release Summary (`v1.0.0` → `v2.0.0`)
- **`v1.1.0`:** `v2/core` (`heme_core`) + `v2/core_live` (`621.0 KiB` `--release`, `5.75 MiB` WS / `6.41 MiB` priv RAM re-measured at `v2.0.0`).
- **`v1.2.0`:** `v2/data` (`heme_data`) — reversible migrations, atomic checksum-verified seeds, `TenantScope`, soft delete/restore, optimistic CAS, bound keyset pagination.
- **`v1.3.0`:** `v2/auth` (`heme_auth`) — orgs/users/memberships, Argon2id, DB sessions, email verify & reset, invites, AES-256-GCM TOTP 2FA, RBAC, PATs, pure HS256 JWT, OAuth 2.1 PKCE, audit log.
- **`v1.4.0`:** `v2/admin` (`heme_admin`, `caps: []`) + `v2/live` (`heme_live`, `caps: []`) — Admin Studio w/ real DEFLATE `.xlsx` & typed `html.Html` SSE patch engine.
- **`v1.5.0`:** `v2/ops` (`heme_ops`) — persistent SQL job queue + DLQ, Blood `schedule` 5-field cron, safe storage keys, CSP dev mailbox, SSRF-guarded signed webhooks.
- **`v1.6.0`:** `v2/cli` (`heme_cli`, `5.26 MiB` w/ embedded SQLite 3) — `new`, `generate`/`g`, live SQLite `migrate`, `doctor`, `routes`, `openapi export`.
- **`v1.7.0`:** Ops `/admin/queues` monitoring UI, pure-Blood `image` PNG thumbnails, authenticated O(1)-ring `RealtimeHub` SSE channels.
- **`v1.8.0`:** Blood `cache`/`config`/`otel` integrations in `heme_core` + streaming pure-Blood polling file watcher (`heme dev`).
- **`v1.9.0`:** Flagship showcases `examples/heme_saas` (`5.69 MiB`, `9.60 MiB` WS / `7.19 MiB` priv RAM) & `examples/heme_uptime` (`5.46 MiB`, `9.62 MiB` WS / `7.43 MiB` priv RAM), dual-nonce CSP3 fix in `packages/middleware`.

### Verification
- Full workspace (`blood 0.0.30`, LLVM 23): **`165/165` tests passed** (`0 failed`, `0 skipped`, `0 refused`), **`0 lint findings`** across all linted core, Wasm, `v2/*`, and flagship showcase packages.
- Every phase (`v1.1.0` → `v1.9.0`) passed independent Devil's Advocate audits (**`yaxshi`**) and green Ubuntu Linux CI before tagging.

### Honest Open / WIP (`OCHIQ / WIP`)
- Linux `oha`/`wrk` cross-framework shootout vs FastAPI, Django, Laravel, Fastify, and Axum.
- Live PostgreSQL (`sql.pg`), Redis, and S3/R2 SigV4 endpoint tests (`s3.sigv4` requires caller-supplied `crypto.Crypto`).
- Automated Playwright browser visual checks across Admin Studio & `heme_live` dashboards.
- Interactive write/auth HTTP endpoints in `heme_saas` and `heme_uptime` binaries (currently boot-time snapshots from real in-memory SQLite 3; full DB/auth/TOTP/webhook mutations are verified in their test suites).

## `v1.9.0` — 2027-01-01

Release candidate for **`v2.0.0`**: adds flagship single-binary showcase apps **`examples/heme_saas`** and **`examples/heme_uptime`**, fixes dual-directive CSP3 nonce headers in **`packages/middleware`**, updates `ROADMAP.md` & `README.md`, and publishes live measured Windows loopback binary/RAM numbers.

### Added
- **`examples/heme_saas` (`5.69 MiB` `--release`, `9.60 MiB` WS / `7.19 MiB` priv RAM):** Wires all 6 `v2` modules (`heme_core`, `heme_data`, `heme_auth`, `heme_admin`, `heme_live`, `heme_ops`) over Blood `http` + `sql.sqlite`. Serves boot-time snapshots rendered from real in-memory SQLite 3 across `/`, `/events`, `/admin/items`, `/admin/items.xlsx`, `/admin/items/export.xlsx`, `/admin/items/export.csv`, `/admin/queues`, `/__heme/mail`, `/healthz`, `/readyz`, `/metrics`, `/openapi.json`, `/docs`, and honest `501` JSON on `POST /admin/items/bulk`. Integration test exercises the full stack end-to-end including RBAC, CSV, DEFLATE `.xlsx` round-trip, queue, mail outbox, outbound webhook signature verification, and org-scoped `RealtimeHub`.
- **`examples/heme_uptime` (`5.46 MiB` `--release`, `9.62 MiB` WS / `7.43 MiB` priv RAM):** Self-hosted Uptime Monitor showcase with atomic `sql.tx_write` CAS probes, monotonic `state_seq` idempotency keys (preventing same-second `down -> recovered -> down` alert drops), upfront SSRF/timestamp validation, RFC 8259 control-byte JSON escaping, control/bidi name checks, CSPRNG CSP nonces & webhook secrets, and full TOTP 2FA (`enroll` + `enable` + `verify_totp_step` + `consume_recovery_code`) integration test coverage.

### Fixed
- **`packages/middleware/middleware.blood`:** `SecurityHeaders.default(csp_nonce)` now emits both `script-src 'self' 'nonce-...'` and `style-src 'self' 'nonce-...'` so inline CSP3-nonced `<style>` tags in `heme_live`, `heme_admin`, and `heme_ops` render without being blocked by `default-src 'self'`.
- Removed duplicate `b.add(...)` calls in `SaasHttp.routes` and `UptimeHttp.routes` caught during live binary boot (`http.RouteConflict`).

### Verification
- **2 independent Devil's Advocate rounds**, final verdict: **`yaxshi`** (0 genuine bugs remaining).
- Local (`blood 0.0.30`, LLVM 23): `blood pkg lock` (`20 verified dependencies`), `blood check` / `blood lint` (`0 lint findings`) / `blood test` (`7/7 passed` across `middleware`, `heme_saas`, `heme_uptime`), plus live Windows `curl.exe` verification on ports `18100` & `18101`.

## `v1.8.0` — 2027-01-01

Eighth milestone on the flagship full-stack path (`v1.1` → `v2.0`): integrates Blood `0.0.30`'s **`cache` (`[pure]`)**, **`config` (`[Env, Fs]`)**, and **`otel` (`[Clock, Env, Random]`)** bricks into **`v2/core` (`heme_core`)**, and adds **`heme dev`** pure-Blood polling file watcher + `blood pkg lock` scaffold README fix to **`v2/cli` (`heme_cli`)**.

### Added
- **`v2/core` (`heme_core` `1.8.0`):**
  - **`ResponseCache` (over Blood `cache` `[pure]`):** bounded TTL/max-entries/max-weight LRU fragment cache with `priv` fields, strict key validation (`0x21..=0x7E`, `<= 256` B), value byte cap (`<= 256 KiB`), invalidation, and `CacheSnapshot` stats (`evicted_capacity + evicted_expired`).
  - **Typed env settings (`decode_env_settings`, `load_heme_env_settings` over Blood `config`):** parses `.env` + overlays OS `std.sys.Env`, wraps `SECRET_KEY` in `std.Redacted<str>`, exposes `strict_tls: bool` (enforcing `STRICT_TLS=true` in prod), blocks whitespace-only/placeholder (`REPLACE_WITH`/`CHANGE_ME`/`CHANGEME`) secrets in prod, validates `HOST`/`SERVICE_NAME`/`APP_VERSION` against blank values, delimiters, C1 controls, and bidi/invisible UTF-8 marks.
  - **W3C tracing (`extract_incoming_trace`, `start_server_span` over Blood `otel`):** extracts `traceparent`/`tracestate` (capped at 512 B) and starts server spans linked to the parent trace context.
- **`v2/cli` (`heme_cli` `1.8.0`):**
  - **`heme dev [--dir <root>] [--interval-ms <ms>] [--max-cycles <n>]`:** pure-Blood symlink-safe polling watcher (zero FFI, skips `target`/`.git`/`node_modules`/`.blood` and bare `.blood`, verifies `root_dir` is an existing directory, bounds `<= 2048` files / depth `12`), streams banners, change notices, and direct `blood check` output (`std.sys.command`, zero shell eval) to `std.sys.Stdio`.
  - Generated `heme new` `README.md` now lists `blood pkg lock` before `blood check` / `blood run`.

### Verification
- **2 independent Devil's Advocate rounds**, final verdict: **`yaxshi`** (0 genuine bugs or regressions remaining).
- Local (`blood 0.0.30`, LLVM 23): `blood pkg lock` (`20 verified dependencies`), `blood check v2/core v2/core_live v2/cli` (`ok: check`), `blood lint` (`0 lint findings`), `blood test v2/core v2/cli` (`8/8 passed`).

## `v1.7.0` — 2027-01-01

Seventh milestone on the flagship full-stack path (`v1.1` → `v2.0`): adds queue/webhook monitoring UI & pure-Blood image thumbnailing to **`v2/ops` (`heme_ops`)**, and authenticated realtime SSE channels & bounded O(1)-ring fan-out hub to **`v2/live` (`heme_live`, `caps: []` Wasm-ready)**.

### Added
- **`v2/ops` (`heme_ops` `1.7.0`):**
  - **Queue & webhook monitoring UI:** tenant-scoped `list_jobs(queue_name, status_filter, limit)` (strict status allowlist `pending`/`leased`/`done`/`dlq`, `limit` `1..=100`), `list_webhook_deliveries(limit)`, and XSS-safe `render_queues_html(stats, jobs, deliveries, csp_nonce)` built on Blood `html.Buffer` with CSP3 `default-src 'none'; style-src 'nonce-...'` and UTF-8-safe `std.text.floor_char_boundary` preview truncation.
  - **Pure-Blood image thumbnail pipeline (`create_thumbnail_png`):** wraps Blood `0.0.30`'s `[pure]` **`image`** package (zero FFI) with `safe_storage_key`, `<= 8 MiB` input cap, `image.inspect` pre-decode header check (`<= 16,384` px side, `<= 16 MP` decode cap), aspect-ratio-preserving `image.resize_with_cap` (`max_dim` `1..=2048`), and PNG re-encoding (`image.png_encode`).
- **`v2/live` (`heme_live` `1.7.0`, `caps: []`):**
  - **Authenticated realtime channels:** strict `parse_channel` grammar (`user.{id}`, `org.{tenant_id}`, `public.{slug}`), fail-closed `authorize_channel` and `require_channel_access` enforcing cross-user and cross-tenant isolation.
  - **Bounded O(1)-ring `RealtimeHub`:** all 7 internal fields `priv` with read-only getters, `64 KiB` per-event SSE frame cap, `8 MiB` total byte cap, `1..=4096` event-count cap, eager slot clearing on eviction, `events_since`, and auth-before-read `events_for_authorized`.

### Verification
- **2 independent Devil's Advocate rounds**, final verdict: **`yaxshi`** (0 genuine bugs remaining).
- Local (`blood 0.0.30`, LLVM 23): `blood pkg lock` (`14 verified dependencies`), `blood check v2/ops v2/live` (`ok: check`), `blood lint v2/ops v2/live` (`0 lint findings`), `blood test v2/ops v2/live` (`4/4 passed`).

## `v1.6.0` — 2027-01-01

Sixth milestone on the flagship full-stack path (`v1.1` → `v2.0`): adds **`v2/cli` (`heme_cli`)** — a real runnable pure-Blood CLI binary (`entry: "heme_cli.main"`, zero C/C++/Rust FFI) for project scaffolding, code generation, live file-backed SQLite migrations & seeds, toolchain diagnostics, canonical route listing, and OpenAPI `3.1.0` export.

### Added
- **`v2/cli` (`heme_cli`):**
  - **Project scaffolding (`heme new <name> [--template api|saas|admin] [--dir <parent>] [--force]`):** generates 8 files (`package.blood`, `workspace.blood` with Blood `0.0.30` `http` transitive grants `schedule`/`tls`/`tls.io`, `.env.example`, `.gitignore`, reversible `migrations/0001_init.{up,down}.sql`, `main.blood` with `http.unmatched_response` + proper `with_content_type("application/json")`, and honest `README.md`). Uses `OpenHow.CreateNew` exclusive writes and error-preserving best-effort rollback when `!force`.
  - **Code generators (`heme generate|g <model|migration|resource|job> <name> [--dir <root>] [--force]`):** sequential zero-padded migration numbering (`0002_...`, `0003_...`), tenant-scoped model structs, reversible SQL migrations, REST handler skeletons, and `heme_ops` job stubs.
  - **Live SQLite migrations (`heme migrate <status|up|down|seed> [--db <path>]`):** runs real `heme_auth` (`1001..=1003`) + `heme_ops` (`2001..=2002`) reversible migrations and deterministic `0001_default_org` seed over Blood `sql.sqlite.Open`. Refuses non-SQLite dialects, non-regular-file DB targets, and avoids creating empty DB files on missing DB for `status`/`down`/`seed`.
  - **Toolchain diagnostics (`heme doctor [--dir <root>]`):** verifies `blood`, `clang` / `BLOOD_CC` (via `Fs.stat` checking `kind == .File`), `wasm-ld` / `BLOOD_WASM_LD`, `git`, `workspace.blood`, and `package.lock` using `std.sys.which(..., .BinaryOnly)`.
  - **Routes & OpenAPI (`heme routes [--format table|json]`, `heme openapi export`):** matches `heme_core`'s canonical `SYS_*` IDs (`90001..=90005`), `HealthStatus` (`status`/`service`/`version`), `ReadyStatus` (`ready`), `/metrics`, `/openapi.json`, and `/docs`.
  - **Hardened CLI validation:** strict arg parser (rejects unknown/duplicate flags and `--`-prefixed flag values), Blood + SQL/SQLite reserved keyword checks across `model`/`migration`/`resource`, Windows path validation blocking UNC/device prefixes, NTFS ADS / drive-relative `:`, `..`, trailing `.`/` `/separator, and all DOS device names (`CON`, `PRN`, `AUX`, `NUL`, `CONIN$`, `CONOUT$`, `COM0–COM9`, `LPT0–LPT9`), plus full RFC 4291 IPv6 and RFC 1123 DNS validation for `--server`.
  - Removed unused `cli` dep from `v2/cli/package.blood`.

### Verification
- **3 independent Devil's Advocate rounds**, final verdict: **`yaxshi`** (0 genuine bugs or regressions remaining).
- Local (`blood 0.0.30`, LLVM 23): `blood pkg lock` (`13 verified dependencies`), `blood check v2/cli` (`ok: check`), `blood lint v2/cli` (`0 lint findings`), `blood test v2/cli` (`2/2 passed`).

## `v1.5.0` — 2027-01-01

Fifth milestone on the flagship full-stack path (`v1.1` → `v2.0`): adds **`v2/ops` (`heme_ops`)** — persistent SQL job queue, Blood `schedule` 5-field cron, safe storage key validator, transactional dev mailbox, and signed outbound/inbound webhooks (`caps: [Clock]`, `sql.sqlite` isolated to `test_deps`, zero C/C++/Rust FFI).

### Added
- **`v2/ops` (`heme_ops`):**
  - **Persistent SQL job queue (migrations `2001..=2002`, SQLite + PostgreSQL):** tenant-scoped `enqueue_job` with race-safe `idempotency_key` deduplication, optimistic-lock `claim_next_job` (`status = $old_status AND attempts = $old_attempts` + `i64.MAX` overflow guard + poison-pill expired lease → DLQ), `ack_job`, `nack_job` (`std.text.floor_char_boundary` multi-byte UTF-8 truncation at 512 B, exponential backoff via `heme/queue.backoff_delay_secs`), and `queue_stats`.
  - **Cron scheduling:** `next_cron_run_utc` delegating directly to Blood `0.0.30`'s first-party `schedule` (`CronSchedule.parse`, `next_after_utc`).
  - **Safe storage keys (`safe_storage_key`):** rejects traversal (`..`), leading/trailing slashes, backslashes, drive colons, `%2e%2e`, wildcards, control/bidi bytes, trailing dots, and Windows reserved device names (`CON`, `PRN`, `AUX`, `NUL`, `CONIN$`, `CONOUT$`, `COM0–COM9`, `LPT0–LPT9`, with or without extensions). S3/R2/MinIO SigV4 presigning stays delegated to Blood `s3.sigv4` when callers supply a `crypto.Crypto` layer.
  - **Transactional dev mailbox (`enqueue_mail`, `render_mailbox_html`):** strict DNS-label email validation, control/bidi guards, Blood `html.Buffer` rendering with `<meta http-equiv="Content-Security-Policy" content="default-src 'none'">` and XSS escaping.
  - **Signed outbound & inbound webhooks:** `is_safe_webhook_url` (strict HTTPS public host guard blocking private/loopback/link-local/IMDS IPv4, alternate IPv4 encodings, full `[u16; 8]` RFC 4291 IPv6 expansion outside `2000::/3` + special-use prefixes `2001::/32`, `2001:2::/48`, `2001:10::/28`, `2001:20::/28`, `2001:db8::/32`, `2002::/16`, `3fff::/20`, trailing-dot/malformed DNS labels, userinfo/`%XX`, and optional loopback HTTP), race-safe `enqueue_outbound_webhook` (`heme/webhook.build_outbound_signature` bare 64-char hex matching `verify_generic`), optimistic-lock `record_webhook_attempt` (`attempts = $old_a` + `i64.MAX` guard), and `verify_inbound_webhook` (`GitHub`, `Stripe`, `Slack`, `Shopify`).

### Verification
- **3 independent Devil's Advocate rounds**, final verdict: **`yaxshi`** (0 genuine bugs or regressions remaining).
- Local (`blood 0.0.30`, LLVM 23): `blood check v2/ops` (`ok: check`), `blood lint v2/ops` (`0 lint findings`), `blood test v2/ops` (`1/1 passed`).

## `v1.4.0` — 2027-01-01

Fourth milestone on the flagship full-stack path (`v1.1` → `v2.0`): adds **`v2/admin` (`heme_admin`)** and **`v2/live` (`heme_live`)** — both strictly `caps: []` pure Blood (zero Node.js, zero React, zero CDN, Wasm-ready), built directly on Blood `0.0.30`'s `html` and `zip` (`Method.Deflated`).

### Added
- **`v2/admin` (`heme_admin`):** Django-class Admin Studio over `heme/admin`, `heme/xlsx`, `heme/session`, Blood `html.Buffer` (`b.style`, `b.element_with("select", ...)`), and Blood `zip.Archive` (real binary DEFLATE `.xlsx` exports). Includes RBAC `guard_action`, constant-time `guard_csrf`, mass-assignment guard, bulk-action allowlist + row-selection checkboxes, RFC 4180 CSV with formula-injection neutralization (incl. `\n` and leading whitespace), XML 1.0 illegal control-char stripping, UTF-16 code-unit Excel sheet-name validation (rejecting leading/trailing `'`, `History`, `> 31` units incl. astral emoji), strict CSP3 `nonce-value` grammar, and `q`/`sort`-preserving pagination with `page == 0`/`u64.MAX` guards.
- **`v2/live` (`heme_live`):** Server-rendered reactive HTML + SSE DOM patch engine over Blood `html` and `heme` `sse_ws` + `validate`. Enforces Blood's `html.Html` trust boundary at compile time (`LivePatch.html_body` is `priv`), protects reserved `#heme-toast` from non-`.Toast` ops, validates DOM IDs (`form_id <= 57` for `-errors`), escapes JSON strings cleanly for single-line SSE, validates strict CSP3 nonces & SSE endpoints (blocking `//`, `\`, `%ZZ`), renders real-time `validate.Report` errors, reactive table rows, status badges, and a zero-CDN CSP3-nonced SSE client shell preserving `0`/`false`.

### Verification
- **3 independent Devil's Advocate rounds**, final verdict: **`yaxshi`** (0 genuine bugs remaining in either package).
- Local (`blood 0.0.30`, LLVM 23): `blood check v2/admin v2/live` ✅, `blood lint v2/admin v2/live` (`0 lint findings`) ✅, `blood test v2/admin v2/live` (`2/2 passed`, real DEFLATE `.xlsx` round-tripped via Blood `zip.Archive.from_bytes`) ✅.

## `v1.3.0` — 2027-01-01

Third milestone on the flagship full-stack path (`v1.1` → `v2.0`): adds **`v2/auth` (`heme_auth`)** built directly on top of Blood `0.0.30`'s `sql`, `jwt` (pure), and `std.crypto.aes_gcm_*`, plus `heme` `kdf`, `password`, `totp`, `oauth`, `session`, and `heme_data` — zero C/C++/Rust FFI (`caps: [Clock, Random]`, `sql.sqlite` isolated to `test_deps`).

### Added
- **`v2/auth` (`heme_auth`):**
  - **Reversible migrations (`1001..=1003`, SQLite + PostgreSQL):** composite tenant foreign keys `(tenant_id, user_id)` referencing `heme_users(tenant_id, id)` across all child tables, `CHECK (kind IN ('email_verify','password_reset','org_invite'))`, and FK/expiry cleanup indexes.
  - **Orgs & password auth:** `create_org`, `register_user` (strict DNS-label email normalization, `PasswordPolicy` with real `org_slug` + email + local part, Argon2id PHC, atomic membership + audit), `authenticate_password` (`1024 B` cap, timing-equalized unknown-email Argon2id, denies disabled accounts and deleted memberships without oracle, `needs_rehash`, `totp_required`).
  - **DB-backed signed sessions:** `create_session`, `verify_session` (HMAC cookie, overflow/skew-safe idle+abs TTL, all-device wipe on disabled user, orphan cleanup on missing membership), atomic `rotate_session` (`RotateOutcome` commits DELETE on disabled/expired/orphaned rows), `revoke_session` (`RETURNING user_id` audit), `revoke_all_sessions`, `list_sessions` (idle-filtered).
  - **Single-use hashed tokens & org invites:** `issue_email_verify_token`/`consume_email_verify_token`, `issue_password_reset_token`/`consume_password_reset_token` (token-before-Argon2id DoS guard, `context_words`, revokes ALL sessions & API tokens, `target_email` binding), `create_org_invite` (`ensure_active_member_tx`), `accept_org_invite_register`, and `accept_org_invite` (blocks unverified pre-takeover, wipes pre-removal sessions & API tokens).
  - **TOTP 2FA (AES-256-GCM at rest):** `enroll_totp` (AAD bound to `(tenant_id, user_id)`, 8 hashed recovery codes, `DELETE ... WHERE enabled = 0`), `enable_totp` (`secret_enc` CAS + active-user check), `verify_totp_step` (`last_step < $step` CAS + active-user check), `consume_recovery_code` (requires `enabled = 1` + active user).
  - **RBAC, PATs, JWT & OAuth 2.1 PKCE:** `require_member_permission`, scoped PATs (`heme_<16hex>.<64hex>`, 64-bit prefix collision retry, strict comma-only scope parsing, fail-closed `required_scope`, monotonic `last_used_at` CAS), pure-Blood HS256 JWTs verified via Blood `jwt.verify_with`, strict OAuth 2.1 PKCE presets (`GitHub`/`Google`/`Oidc`, RFC 3986 IPv4/IPv6 + loopback host validation, percent-decoded reserved query blocking, strict `state`-before-`error` CSRF + `%XX` callback validation), and tenant-scoped `list_audit_events`.

### Security Verification
- **4 independent Devil's Advocate rounds**, final verdict: **`yaxshi`** (0 genuine bugs remaining).
- Local (`blood 0.0.30`, LLVM 23): `blood check v2/auth` ✅, `blood lint v2/auth` (`0 lint findings`) ✅, `blood test v2/auth` (`2/2 passed`) ✅.

## `v1.2.0` — 2027-01-01

Second milestone on the flagship full-stack path (`v1.1` → `v2.0`): adds **`v2/data` (`heme_data`)** directly on top of Blood `0.0.30`'s first-party `sql` (plus `sql.sqlite` in `test_deps` only) and `heme/paginate` — zero reinvention of pooling, parameter binding, or `sql.load_many_with_key`.

### Added
- **`v2/data` (`heme_data`):**
  - Minimal runtime capability footprint: `caps: [Clock]` (`sql.sqlite` isolated to `test_deps` + `test_caps: [Fs, Random, Stdio]`).
  - **Reversible migrations:** `migrate_up` (delegates directly to `sql.migrate`), read-only `migration_status` inside a single `TxMode.ReadOnly` transaction (catalog existence check via `sqlite_master` / PG `pg_catalog.pg_class` + `pg_table_is_visible` / DuckDB `information_schema.tables`, reports `Applied`/`Pending`/`ChecksumMismatch`/`UnknownApplied`), and atomic `rollback_last` (multi-statement splitter, SHA-256 `ct_eq`, `DELETE == 1`, `ConcurrentMigration` TOCTOU guard, SQLite `PRAGMA [main.]foreign_keys` via `sql.Db.begin_with_foreign_keys` + `PRAGMA foreign_key_check` rollback on orphan rows).
  - **Idempotent checksum-verified seeds (`run_seeds`):** atomic single `sql.tx_write`, empty-slice no-op without creating `heme_seeds`, duplicate/BOM-blank name rejection, comment-only/empty/txn-control/SQLite-FK-pragma rejection, preflight checksum check before any write.
  - **Multi-tenant scoping & lifecycle:** `TenantScope` service + `FixedTenant` layer, `soft_delete` / `restore` (with `version < i64.MAX` overflow guard and linearizable `InvalidVersion` vs `NotFound`), `hard_delete`, and optimistic-locking `cas_update_str` (blocks reserved framework columns `id`, `tenant_id`, `version`, `deleted_at`, `updated_at`, distinguishes `NotFound` vs `StaleVersion`).
  - **Bound keyset cursor pagination (`paginate_ids`):** upfront `secret.len() >= 16`, length-prefixed scope binding `"id:${table.len()}:${table}:${tenant_id}"` blocking cross-table/cross-tenant replay, RFC 8288 `Link` header with strict URL/authority/IPv6/IPv4/port/`%XX`/query-param validation, plus real `sql.load_many_with_key` (`SipKey.random()`) eager-loading integration test.

### Security & Spec Hardening (6 independent Devil's Advocate rounds, final verdict: `"yaxshi"`)
- Dialect-aware SQL splitter matching Blood `sql.migrate`: accepts Windows CRLF `--` comments, rejects bare `\r`, includes `\x0B`/`\x0C` in `is_ascii_ws` (closing txn-control bypasses), handles UTF-8 BOMs (`is_ascii_blank` and mid-statement rejection), non-ASCII identifier bytes, PG/DuckDB `E'...'` newline continuations, `$tag$...$tag$`, nested block comments, `RULE ... DO [ALSO|INSTEAD] (...)`, `BEGIN ATOMIC ... END`, and SQLite `TEMP TRIGGER` / `WHEN CASE ... END` / backticks / `[...]` / `:ident` bind-param prefixes.
- Strict `is_safe_base_url` validation: blocks `#fragment`, `//host`, `/\host`, non-`http(s)` schemes, userinfo `@`, port `0` / `> 65535` / non-digits, malformed IPv6/IPv4-mapped literals, trailing junk after `]`, forbidden host bytes (raw and percent-decoded), trailing `?`/`&`, valueless or `%XX`-encoded duplicate `cursor`/`limit` params, and malformed `%XX` across authority/path/query keys/query values.
- `rollback_last` TOCTOU parity: both FK and non-FK write paths consistently return `.None` when `schema_migrations` disappears, `ConcurrentMigration` on version drift, and `ChecksumMismatch { version }` only on matching-version checksum drift.

### Verification Summary
- Local (`blood 0.0.30`, LLVM 23): `blood check v2/data` (`ok: check`), `blood lint v2/data` (`ok: 0 lint findings`), `blood test v2/data` (`3/3 passed`, `0 failed`, `0 skipped`, `0 refused`).

## `v1.1.0` — 2027-01-01

First milestone on the flagship full-stack path (`v1.1` → `v2.0`): built directly on top of **`blood 0.0.30`**'s first-party `http`, `ratelimit`, and `metrics` packages without duplicating runtime bricks, while keeping all 30 `packages/*` strictly `caps: []`.

### Added
- **`v2/core` (`heme_core`):** Unified `HemeApp`, `HemeConfig`, `HemeRuntime`, `LiveHemeRuntime`, declarative `route()` / `route_spec()` / `schema()`, typed `param_u64`, `require_bearer` (`401`), `require_permission` (`403`), `validation_problem` (`422` RFC 9457), `ProblemArgs` (transposed-arg guard), built-in `/healthz`, `/readyz`, `/metrics` (Blood Prometheus), `/openapi.json` (`3.1.0`), and offline `/docs`.
- **`v2/core_live` (`heme_core_live`):** Runnable native HTTP/1.1 demo binary (`604.5 KiB` `--release`, `5.21 MiB` WS / `6.38 MiB` private memory in live `curl` checks).
- **Blood `v0.0.30` upgrade:** Workspace pin, `package.lock`, and Ubuntu Linux CI bumped to `0.0.30`.

### Security & Spec Hardening (4 independent Devil's Advocate rounds, final verdict: `"yaxshi"`)
- `405 Method Not Allowed` preserves RFC 9110 §15.5.6 `Allow` header and sets `instance` to the request path.
- `finalize_response_at` uses `std.u64.saturating_sub` (no clock-skew underflow trap).
- Matched `/healthz`, `/readyz`, and `/metrics` bypass global rate limit (protecting liveness/readiness/scrapes), while unmatched `404`/`405` remain rate-limited (`429` + `Retry-After`).
- `rate_per_sec > 0 && rate_burst == 0` rejected at boot (`InvalidRateLimit`); `csp_nonce` strictly validated (`[A-Za-z0-9+/=_-]`); `cors_origin` OWS-trimmed, rejects all control bytes `< 0x20` (except `\t`) and `0x7F`, rejects `*` in prod; multi-line `Vary: Origin` exact token merge; HSTS emitted in prod.
- `packages/openapi`: full RFC 8259 `oa_esc`, HTML-escaped `render_docs_html` blocking `javascript:`, `data:`, `//host`, `/\host`, and control-byte redirects, path & case-folded method deduplication, custom `ProblemDetails` override without duplicate keys, `OpenApiParam.description` emission, and strict RFC 6901 §6 / RFC 3986 `pchar` percent-encoding (`~0`/`~1`, `[` `]`, UTF-8 `%XX`).
- `packages/adapter_http`: fixed invalid UTF-8 panic, response `reason` CRLF guard, header-name NUL/CRLF guard, and comma-separated `Transfer-Encoding` smuggling check.

### Verification Summary
- Ubuntu Linux CI (`blood 0.0.30`): `blood check` ✅, `blood lint` (`0 lint findings` on core HTTP, Wasm showcase, `v2/core`, `v2/core_live`) ✅, `blood test` ✅.
- Live `curl` verification on `127.0.0.1:18090` (`200`/`400`/`404`/`405` + `Allow: GET, HEAD` + Prometheus `/metrics`).

## `v1.0.0` — 2027-01-01

100% pure Blood (`caps: []`, zero C/C++/Rust FFI, Wasm-ready) modular Full-Stack Web & API Framework built on **`blood 0.0.29`** (native LLVM 23).

### Verification Summary
- **34 workspace members:** 30 core packages + 4 verified integration example apps (`examples/lms`, `examples/saas_api`, `examples/clinic_booking`, `examples/inventory_xlsx`)
- `blood check` → `ok: check`
- `blood test` → `142/142 passed` (`0 failed`, `0 skipped`, `0 refused`)
- `wasm32-unknown-unknown --release` → `30/30` packages compiled cleanly
- `blood lint` → `0 lint findings` on all 21 packages added in `v0.2.0–v0.7.0`

### Added since `v0.1.0`
- **`v0.2.0` — Security & Trust Core:** `totp` (RFC 4226/6238), `password` (NIST SP 800-63B, unbiased rejection sampling, HIBP k-anonymity), `kdf` (PHC wrapper over `std.crypto.{argon2id, scrypt, pbkdf2}` + `owasp_19m` 17.8 ms), `webhook` (Generic, GitHub, Stripe multi-`v1`, Slack, Shopify + `NonceWindow`).
- **`v0.3.0` — Transport-Agnostic HTTP Core:** `http_core` (RFC 9110/6265/3986/7578), `router` (segment-trie, typed params, `405` + `Allow`, reverse `url_for`), `middleware` (security headers, strict CORS, CSRF, `TokenBucket` 1.24 ns, RFC 9457), `adapter_http` (HTTP/1.1 wire codec 329 ns/159 ns, smuggling defense, trusted-proxy XFF).
- **`v0.4.0` — API Contract & Auth State:** `session` (TTL, fixation rotation, flash, signed cookies, wildcard RBAC), `di_schema` (explicit DI + cycle detector), `openapi` (OpenAPI 3.1.0 + Draft 2020-12), `config_ext` (fail-fast prod settings), `testkit` (socketless `TestClient`).
- **`v0.5.0` — Data, Jobs & Workflows:** `paginate` (offset, signed cursors, RFC 8288 `Link`), `db` (100% parameterized SQL builder + SHA-256 migration drift planner), `queue` (priority/delayed, backoff, lease expiry, DLQ), `fsm` (guards, audit log, Mermaid export).
- **`v0.6.0` & `v0.7.0` — Ops, Admin, Realtime & CLI:** `observability` (secret redaction, JSON logs, latency histograms, `/readyz`), `admin` (explicit `ModelAdmin`, mass-assignment guard), `sse_ws` (WHATWG SSE + RFC 6455 WebSocket handshake & framing), `cli` (arg parser + project scaffold).
- **Examples, Security & CI:** 4 verified integration example apps in `examples/`, [SECURITY.md](SECURITY.md), [.github/workflows/ci.yml](.github/workflows/ci.yml), and `rustc -O` reference benchmarks for `v0.1.0–v0.3.0`.

### Honest Boundary Note
- Blood `v0.0.29` ships a first-party `http` package (`1,800` signatures: HTTP/1.1+HTTP/2 sockets, routing, OpenAPI, SSE, WebSockets). `heme` intentionally stays strictly `caps: []` and Wasm-ready rather than duplicating Blood's OS socket runtime.
- `v1.x` add-on modules (`mime_mail`, `smtp`, `ical`, `vcard`, `qr`) and live `bsqlite`/`pg`/`http` integration demos are planned post-`v1.0.0`.

## `v0.1.0` — Foundation
- 9 packages: `hash`, `id`, `glob`, `validate`, `template`, `oauth`, `storage`, `xlsx`, `i18n` (68/68 native tests).
