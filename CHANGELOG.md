# Changelog

All notable changes to `heme` are documented here.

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
