# Changelog

All notable changes to `heme` are documented here.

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
