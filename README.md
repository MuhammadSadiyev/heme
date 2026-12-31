# `heme` — 100% Pure Blood Modular Full-Stack Web & API Framework

Zero C/C++/Rust FFI shortcuts · `caps: []` Wasm-ready core · built on **`blood 0.0.29`** (native LLVM 23).

- **`blood check`:** `ok: check` (all 34 workspace members: 30 packages + 4 real integration examples)
- **`blood test`:** `142/142 passed` (`0 failed`, `0 skipped`, `0 refused`)
- **`wasm32-unknown-unknown --release`:** **30/30 packages compiled cleanly!**

> **Blood `v0.0.29` catalog boundary (honest note):** `blood pkg show http` confirms Blood already ships a first-party `http` package (`1,800` signatures, `caps: [Clock, Fs, Net, Process, Random, Scheduler]`) with live HTTP/1.1+HTTP/2 sockets, routing, OpenAPI, SSE, and WebSockets. **`heme`** intentionally provides the **100% `caps: []`, zero-OS-dependency, Wasm-ready** core libraries and security/workflow layers that plug into Blood's runtime packages when live I/O is needed.

## Packages (30 total)

### `v0.1.0` — Foundation (9 packages)
- `hash` (`8.1 KiB` wasm) — `xxh3_64`/`128` (20.74 GiB/s), `murmur3_32`/`128`, `adler32`, table-driven `crc64`
- `id` (`33.1 KiB` wasm) — RFC 9562 `Uuid`, `Ulid` + `UlidGen`, `Ksuid`, `NanoId`
- `glob` (`18.0 KiB` wasm) — ReDoS-safe zero-alloc stack DP, nested braces, `GlobSet`
- `validate` (`39.3 KiB` wasm) — All-error `Report` (`to_json`), UTF-8 `char_len`, 20+ validators
- `template` (`141.7 KiB` wasm) — HTML auto-escape, quote-aware splitter, `if`/`elif`/`for`/`loop.*`
- `oauth` (`19.0 KiB` wasm) — RFC 7636 PKCE, CSRF verify, RFC 6749/8628, OIDC Discovery
- `storage` (`99.4 KiB` wasm) — `ObjectStore`, S3/R2/MinIO/GCS/Azure URLs, sorted `MemStore`, `LocalStore`
- `xlsx` (`28.6 KiB` wasm) — A1, Lotus 1900 dates, OOXML + `.rels`, real DEFLATE `.xlsx` ZIP round-trip
- `i18n` (`51.8 KiB` wasm) — BCP 47, CLDR plurals, `i64.MIN`-safe currency, fallback `Catalog`

### `v0.2.0` — Security & Trust Core (4 packages · `0 lint` · `rustc -O` baselines)
- `totp` (`35,863 B` wasm) — RFC 4226/6238 HOTP/TOTP, `otpauth://` URI, replay guard, recovery codes (`std.crypto.ct_eq`)
- `password` (`38,474 B` wasm) — NIST SP 800-63B policy, 120 common/leet checks, unbiased rejection sampling, `WORDLIST_256`, HIBP k-anonymity
- `kdf` (`148,439 B` wasm) — Strict PHC string format wrapper over `std.crypto.{argon2id, scrypt, pbkdf2}` + `owasp_19m` (**`17.8 ms/iter`**)
- `webhook` (`22,715 B` wasm) — Generic, GitHub, Stripe multi-`v1`, Slack, Shopify HMAC-SHA256 + `NonceWindow`

### `v0.3.0` — Transport-Agnostic HTTP Core (4 packages · `0 lint` · `rustc -O` baselines)
- `http_core` (`37,016 B` wasm) — RFC 9110/6265/3986/7578 headers, cookies, query, multipart, ETag `304`, Range `206`
- `router` (`29,119 B` wasm) — Segment-trie router, typed params (`:id:u64`, `:slug:slug`), conflicts, `405` + `Allow`, reverse `url_for`
- `middleware` (`24,968 B` wasm) — Security headers, strict CORS, CSRF, `TokenBucket` (**`1.24 ns`**), limits, RFC 9457 JSON
- `adapter_http` (`21,295 B` wasm) — HTTP/1.1 wire parser/encoder (**`329 ns`** / **`159 ns`**), smuggling defense, trusted-proxy `X-Forwarded-For`

### `v0.4.0` — API Contract, Auth State & TestKit (5 packages · `0 lint`)
- `session` (`7,593 B` wasm) — TTL/rotation/flash `MemSessionStore`, signed cookies, wildcard RBAC & ownership
- `di_schema` (`2,238 B` wasm) — Explicit DI registry & DFS circular-dependency detector
- `openapi` (`43,590 B` wasm) — OpenAPI 3.1.0 + JSON Schema Draft 2020-12 generator (`std.json.decode` verified)
- `config_ext` (`2,247 B` wasm) — Fail-fast prod config validator & secret redaction
- `testkit` (`2,268 B` wasm) — Socketless in-process `TestClient`, cookie jar, JSON assertions

### `v0.5.0` — Data, Jobs & Workflows (4 packages · `0 lint`)
- `paginate` (`13,369 B` wasm) — Offset, keyset, HMAC-signed opaque cursors, RFC 8288 `Link` headers
- `db` (`2,455 B` wasm) — 100% parameterized SQL query builder (`Sqlite`/`Postgres`) & SHA-256 migration drift planner
- `queue` (`2,211 B` wasm) — Priority/delayed jobs, exponential backoff, lease expiry, idempotency dedup, DLQ
- `fsm` (`2,454 B` wasm) — Workflow state machine, guards, audit log, Mermaid `stateDiagram-v2` export

### `v0.6.0` & `v0.7.0` — Ops, Admin, SSE/WebSocket & CLI (4 packages · `0 lint`)
- `observability` (`211 B` wasm) — Secret-redacting JSON access logs, latency histogram buckets, `/readyz`
- `admin` (`2,306 B` wasm) — Explicit `ModelAdmin` descriptor, mass-assignment allowlist, XSS-safe table HTML
- `sse_ws` (`34,448 B` wasm) — WHATWG SSE (`text/event-stream`) + **RFC 6455 WebSocket handshake & framing** (official §1.3 & §5.7 vectors verified)
- `cli` (`14,920 B` wasm) — CLI arg parser & `heme new` API/Full-Stack project scaffold generator

## Security & CI
- Security checklist: [SECURITY.md](SECURITY.md)
- GitHub Actions workflow: [.github/workflows/ci.yml](.github/workflows/ci.yml)
- Architecture recipe outlines (`examples/`): [examples/README.md](examples/README.md)

## Honest Future Integration Work (`OCHIQ / WIP` beyond pure `caps: []` core)
- Live socket/driver integration examples bridging `heme` into Blood's first-party `http`, `bsqlite`, and `pg` packages (requires OS caps beyond `caps: []`).
- Full multi-file runnable apps in `examples/` (currently architecture recipe outlines).
- Per-package `rustc -O` comparison benchmarks for the `v0.4.0–v0.7.0` packages (completed for `v0.1.0–v0.3.0`).
