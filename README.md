<div align="center">

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/wordmark-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/wordmark-light.svg">
  <img alt="heme" src="assets/wordmark-dark.svg" width="300">
</picture>

<br><br>

<p><strong>Full-stack web framework &amp; sandboxed web primitives for <a href="https://github.com/anomalyco/blood">Blood</a>.</strong></p>

<p>Zero FFI. Built on Blood <code>v0.0.30</code> first-party bricks &mdash; 30 <code>caps: []</code> Wasm-ready packages + 7 full-stack <code>v2</code> pillars + single-binary showcases.</p>

<p>
  <a href="https://github.com/MuhammadSadiyev/heme/releases/tag/v2.0.0"><img src="https://img.shields.io/badge/release-v2.0.0-e11d48?style=flat-square" alt="Release v2.0.0"></a>
  <a href="https://github.com/MuhammadSadiyev/heme/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/MuhammadSadiyev/heme/ci.yml?branch=main&style=flat-square&label=CI" alt="CI"></a>
  <img src="https://img.shields.io/badge/Blood-0.0.30-18181b?style=flat-square" alt="Blood 0.0.30">
  <img src="https://img.shields.io/badge/tests-165%2F165-16a34a?style=flat-square" alt="165/165 Tests">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569?style=flat-square" alt="MIT"></a>
</p>

<p>
  <a href="https://muhammadsadiyev.github.io/heme/kuma.html"><strong>Live 48.3 KiB Wasm Demo (0 imports) &rarr;</strong></a> &nbsp;&middot;&nbsp;
  <a href="https://muhammadsadiyev.github.io/heme/"><strong>Benchmarks &rarr;</strong></a>
</p>

</div>

---

**`heme`** is a suite of **30 pure-Blood packages** for APIs, backends, and edge services — with zero C/C++/Rust dependencies and full `wasm32-unknown-unknown` support.

- **HTTP & API:** `router`, `http_core`, `middleware`, `adapter_http`, `openapi` (3.1), `sse_ws`
- **Auth & Security:** `kdf` (Argon2id/scrypt/PBKDF2), `totp`, `password`, `oauth` (PKCE), `webhook`, `session` / RBAC
- **Data, Files & Ops:** `db`, `queue`, `fsm`, `paginate`, `storage`, `xlsx` (DEFLATE), `template`, `i18n`, `validate`, `hash`, `id`, `glob`, `config_ext`, `di_schema`, `observability`, `admin`, `testkit`, `cli`

```bash
git clone https://github.com/MuhammadSadiyev/heme.git
cd heme
blood check
blood test
```

```blood
test "heme quick start" {
    let r = Router.new(.Strip)
    r.add_grouped("/api/v1", "GET", "/courses/:slug:slug", 10, "course.show")?
    match r.dispatch("GET", "/api/v1/courses/blood-101/") {
        .Found { handler_id, .. } => assert(handler_id == 10)
        _ => assert(false)
    }

    let rbac = RbacPolicy.new()
    rbac.grant("teacher", "courses:*")
    assert(rbac.is_allowed(["teacher"], "courses:edit"))

    let salt: [u8] = "0123456789abcdef"
    let phc = hash_argon2id("Cedar-Harbor-84!", salt, Argon2idConfig.insecure_test_only())?
    assert(verify_phc("Cedar-Harbor-84!", phc)?)

    let totp_secret: [u8] = "12345678901234567890"
    let code = totp_str(totp_secret, 1234567890, 30, .Sha1, 6)?
    let step = totp_verify_no_replay(totp_secret, 1234567890, 30, .Sha1, 6, code, 1, .None)?
    assert(step is .Some(_))

    let spec = OpenApiSpec.new("My API", "1.0.0", "https://api.example.com")
    let _parsed = std.json.decode<std.json.Value>(spec.to_json())?
}
```

<sub>In production, use <code>Argon2idConfig.owasp_19m()</code>. All 30 core <code>packages/*</code> stay strictly <code>caps: []</code> and Wasm-ready; full-stack <code>v2/*</code> modules compose directly on top of Blood <code>v0.0.30</code> bricks (<code>http</code>, <code>sql</code>, <code>jwt</code>, <code>ratelimit</code>, <code>metrics</code>, <code>cache</code>, <code>config</code>, <code>otel</code>, <code>schedule</code>, <code>html</code>, <code>zip</code>, <code>image</code>) with zero C/C++/Rust FFI.</sub>

---

## Full-Stack `v2` Pillars (Blood `0.0.30`)

| Pillar | Path | Caps | Summary |
|---|---|---|---|
| **Core Spine** | [`v2/core`](v2/core) | `Clock, Env, Fs, Net, Process, Random, Scheduler` | `HemeApp`, `/healthz`, `/readyz`, `/metrics`, `/openapi.json`, `/docs`, Blood `cache`/`config`/`otel`, dual-nonce CSP3, RFC 9457 |
| **Data Layer** | [`v2/data`](v2/data) | `Clock` | Reversible migrations (`migrate_up`, `migration_status`, `rollback_last`), atomic seeds, `TenantScope`, soft delete, CAS, bound keyset pagination |
| **Auth Kit** | [`v2/auth`](v2/auth) | `Clock, Random` | Orgs/users/memberships, Argon2id, signed DB sessions, email verify & reset, invites, AES-256-GCM TOTP 2FA, RBAC, PATs, pure HS256 JWT, OAuth 2.1 PKCE, audit log |
| **Admin Studio** | [`v2/admin`](v2/admin) | `[]` (Wasm) | Explicit `ModelAdmin` studio, RBAC/CSRF, mass-assign guard, formula-safe CSV, real binary DEFLATE `.xlsx`, CSP3 nonces |
| **Live Engine** | [`v2/live`](v2/live) | `[]` (Wasm) | Typed `html.Html` SSE DOM patches, zero-CDN shell, authenticated `user.{id}`/`org.{tid}`/`public.{slug}` channels & O(1)-ring `RealtimeHub` |
| **Ops & Media** | [`v2/ops`](v2/ops) | `Clock` | Persistent SQL job queue + DLQ, Blood `schedule` cron, `/admin/queues` UI, safe storage keys, CSP dev mailbox, SSRF-guarded webhooks, pure-Blood `image` PNG thumbnails |
| **CLI & DX** | [`v2/cli`](v2/cli) | `Clock, Env, Fs, Process, Random, Stdio` | Runnable `heme.exe` (`5.26 MiB` w/ SQLite 3): `new`, `generate`/`g`, live SQLite `migrate`, streaming `dev`, `doctor`, `routes`, `openapi export` |

### Measured Single-Binary Footprint (Windows x64, `--release`, LLVM 23)

| Binary | Size | Working Set (RAM) | Private RAM | Notes |
|---|---:|---:|---:|---|
| [`v2/core_live`](v2/core_live) | `621.0 KiB` | `5.75 MiB` | `6.41 MiB` | Live HTTP/1.1 API spine |
| [`v2/cli`](v2/cli) (`heme.exe`) | `5.26 MiB` | — | — | CLI + embedded SQLite 3 (`bsqlite`) |
| [`examples/heme_uptime`](examples/heme_uptime) | `5.46 MiB` | `9.62 MiB` | `7.43 MiB` | Boot-time SQLite snapshot + SSE + monitor UI |
| [`examples/heme_saas`](examples/heme_saas) | `5.69 MiB` | `9.60 MiB` | `7.19 MiB` | Boot-time SQLite snapshot + Admin + XLSX/CSV + Queues + Mail |

<sub><strong>Honest status (`OCHIQ / WIP`):</strong> Linux cross-framework <code>oha</code>/<code>wrk</code> shootout (vs FastAPI/Django/Laravel/Fastify/Axum), live PostgreSQL/Redis/S3 integration tests, Playwright browser visual smoke tests, and interactive write/auth HTTP endpoints in the two showcase binaries are not yet wired. <code>heme_saas</code> and <code>heme_uptime</code> binaries serve boot-time snapshots from real in-memory SQLite 3; full DB/auth/TOTP/webhook mutations are verified in their test suites.</sub>

---

## Benchmarks

Apples-to-apples measurements (`blood bench -O3`, LLVM 23) against zero-dependency pure-`std` Rust (`rustc 1.98.1 -O`) and Node.js (`v24.19.0`) on the same Windows x64 machine — identical `Host`, CRLF/NUL, and smuggling checks plus materialized UTF-8 buffers.

**[Live interactive showdown →](https://muhammadsadiyev.github.io/heme/)** · [Reproducible source](benchmarks/showdown/)

| Workload | `heme` (`-O3`) | `rustc -O` | Node.js (`v24.19.0`) | Notes |
|---|---:|---:|---:|---|
| `Peak RSS (RAM)` | **4.3 MiB** | `4.85 MiB` | `42.9 MiB` | **10.0× less RAM** than Node.js |
| `middleware / token_bucket` | `2.49 ns` | **`0.87 ns`** | `9.70 ns` | Deterministic refill |
| `http_core / header_set_get` | **`98.68 ns`** | `211.33 ns` | `409.46 ns` | CRLF/NUL in all 3 (Rust `HashMap` uses SipHash-1-3) |
| `adapter_http / parse_http1_get` | `1,084.5 ns` | **`203.94 ns`** | `2,248.60 ns` | Owned `WireHeader` allocs vs Rust zero-copy `&str` |
| `adapter_http / encode_http1` | `606.2 ns` | **`466.86 ns`** | `1,545.90 ns` | Materialized UTF-8 bytes + CRLF check |
| `hash / xxh3_128_64k` | **20.74 GiB/s** | — | — | 64 KiB SIMD buffer |
| `kdf / owasp_19m` | **17.8 ms** | — | — | 19 MiB, `t=2`, `23.3 MiB` RSS |

---

## Architecture

```mermaid
flowchart BT
    F["Foundation (9): hash · id · glob · validate · template · oauth · storage · xlsx · i18n"]
    S["Security (4): totp · password · kdf · webhook"]
    H["HTTP Core (4): http_core · router · middleware · adapter_http"]
    A["API Layer (5): session · di_schema · openapi · config_ext · testkit"]
    B["Backend (4): paginate · db · queue · fsm"]
    O["Ops & DX (4): observability · admin · sse_ws · cli"]
    V2["Full-Stack v2 (8): core · core_live · data · auth · admin · live · ops · cli"]
    E["Examples (8): heme_saas · heme_uptime · uptime_kuma · uptime_kuma_wasm · lms · saas_api · clinic_booking · inventory_xlsx"]
    F --> S & H
    S & H --> A
    A --> B --> O --> V2 --> E
```

---

## Packages

30 packages · 100% `caps: []` · 30/30 `wasm32-unknown-unknown --release`.

<details>
<summary><strong>Browse all 30 packages</strong></summary>

| Layer | Package | Wasm | Summary |
|---|---|---:|---|
| Foundation | [`hash`](packages/hash) | `8.1 KiB` | `xxh3_64`/`128`, `murmur3_32`/`128`, `adler32`, table-driven `crc64` |
| Foundation | [`id`](packages/id) | `33.1 KiB` | RFC 9562 `Uuid`, `Ulid` + `UlidGen`, `Ksuid`, `NanoId` |
| Foundation | [`glob`](packages/glob) | `18.0 KiB` | ReDoS-safe zero-alloc stack DP, nested braces, `GlobSet` |
| Foundation | [`validate`](packages/validate) | `39.3 KiB` | All-error `Report` (`to_json`), UTF-8 `char_len`, 20+ validators |
| Foundation | [`template`](packages/template) | `141.7 KiB` | HTML auto-escape, filters, `if`/`elif`/`for`/`loop.*` |
| Foundation | [`oauth`](packages/oauth) | `19.0 KiB` | RFC 7636 PKCE, CSRF verify, RFC 6749/8628, OIDC Discovery |
| Foundation | [`storage`](packages/storage) | `99.4 KiB` | `ObjectStore`, S3/R2/MinIO/GCS/Azure URLs, `MemStore`, `LocalStore` |
| Foundation | [`xlsx`](packages/xlsx) | `28.6 KiB` | A1, Lotus 1900 dates, OOXML + real DEFLATE `.xlsx` ZIP round-trip |
| Foundation | [`i18n`](packages/i18n) | `51.8 KiB` | BCP 47, CLDR plurals, `i64.MIN`-safe currency, fallback `Catalog` |
| Security | [`totp`](packages/totp) | `35.0 KiB` | RFC 4226/6238 HOTP/TOTP, `otpauth://`, replay guard, recovery codes |
| Security | [`password`](packages/password) | `37.6 KiB` | NIST SP 800-63B, 120 common/leet, rejection sampling, HIBP |
| Security | [`kdf`](packages/kdf) | `145.0 KiB` | PHC wrapper over `std.crypto.{argon2id, scrypt, pbkdf2}` |
| Security | [`webhook`](packages/webhook) | `22.2 KiB` | Generic, GitHub, Stripe multi-`v1`, Slack, Shopify + `NonceWindow` |
| HTTP Core | [`http_core`](packages/http_core) | `36.1 KiB` | RFC 9110/6265/3986/7578 headers, cookies, multipart, ETag, Range |
| HTTP Core | [`router`](packages/router) | `28.4 KiB` | Segment-trie router, typed params, conflicts, `405`, reverse `url_for` |
| HTTP Core | [`middleware`](packages/middleware) | `24.4 KiB` | Security headers, strict CORS, CSRF, `TokenBucket`, RFC 9457 JSON |
| HTTP Core | [`adapter_http`](packages/adapter_http) | `20.8 KiB` | HTTP/1.1 wire codec, smuggling defense, trusted-proxy XFF |
| API Layer | [`session`](packages/session) | `7.4 KiB` | TTL, fixation rotation, flash, signed cookies, wildcard RBAC |
| API Layer | [`di_schema`](packages/di_schema) | `2.2 KiB` | Explicit DI registry & DFS circular-dependency detector |
| API Layer | [`openapi`](packages/openapi) | `42.6 KiB` | OpenAPI 3.1.0 + Draft 2020-12 (`std.json.decode` verified) |
| API Layer | [`config_ext`](packages/config_ext) | `2.2 KiB` | Fail-fast prod config validator & secret redaction |
| API Layer | [`testkit`](packages/testkit) | `2.2 KiB` | Socketless in-process `TestClient`, cookie jar, JSON assertions |
| Backend | [`paginate`](packages/paginate) | `13.1 KiB` | Offset, keyset, HMAC-signed opaque cursors, RFC 8288 `Link` |
| Backend | [`db`](packages/db) | `2.4 KiB` | Parameterized SQL query builder & SHA-256 migration drift planner |
| Backend | [`queue`](packages/queue) | `2.2 KiB` | Priority/delayed jobs, backoff, lease reclaim, idempotency, DLQ |
| Backend | [`fsm`](packages/fsm) | `2.4 KiB` | State machine, guards, audit log, Mermaid `stateDiagram-v2` export |
| Ops & DX | [`observability`](packages/observability) | `211 B` | Secret-redacting JSON access logs, latency histograms, `/readyz` |
| Ops & DX | [`admin`](packages/admin) | `2.3 KiB` | Explicit `ModelAdmin`, mass-assignment allowlist, XSS-safe HTML |
| Ops & DX | [`sse_ws`](packages/sse_ws) | `33.6 KiB` | WHATWG SSE + RFC 6455 WebSocket handshake & framing (§1.3/§5.7) |
| Ops & DX | [`cli`](packages/cli) | `14.6 KiB` | CLI arg parser & `heme new` API/Full-Stack scaffold |

</details>

---

## Examples

- **[`examples/heme_saas`](examples/heme_saas)** — **Multi-tenant SaaS starter** wiring all 6 `v2` library modules (`heme_core`, `heme_data`, `heme_auth`, `heme_admin`, `heme_live`, `heme_ops` — `5.69 MiB` single binary, boot-time SQLite snapshot + Admin Studio + CSV + real DEFLATE `.xlsx` + Queue Monitor + Dev Mailbox)
- **[`examples/heme_uptime`](examples/heme_uptime)** — **Self-hosted Uptime Monitor showcase** (`5.46 MiB` single binary, atomic CAS SQLite probes + monotonic `state_seq` alerts + TOTP 2FA suite + SSRF-safe signed webhooks + SSE snapshot)
- **[`examples/uptime_kuma`](examples/uptime_kuma)** — **Uptime Kuma clone** wiring 12 `heme` packages (`363.1 ns` dispatch · `3.81 ns` O(1) ring buffer · `4.3 MiB` RSS)
- **[`examples/uptime_kuma_wasm`](examples/uptime_kuma_wasm)** — **Real `wasm32` cdylib** (`48.3 KiB`, `0 imports` — **[Try live in browser →](https://muhammadsadiyev.github.io/heme/kuma.html)**)
- **[`demos/uptime_kuma_server`](demos/uptime_kuma_server)** — **Live HTTP daemon** using Blood's first-party `http.serve` (`461.5 KiB` binary · `23,986 req/s` at `5.64 MiB` WS / `6.43 MiB` priv vs Rust `10.20 MiB` WS / `0.92 MiB` priv vs Node.js `56.27 MiB` WS / `30.63 MiB` priv)
- [`examples/lms`](examples/lms/lms_tests.blood) — `router` + `session` + `paginate` + `db` + `admin`
- [`examples/saas_api`](examples/saas_api/saas_api_tests.blood) — `config_ext` + `kdf` + `totp` + `webhook` + `middleware` + `openapi`
- [`examples/clinic_booking`](examples/clinic_booking/clinic_booking_tests.blood) — `fsm` + `queue` + `sse_ws`
- [`examples/inventory_xlsx`](examples/inventory_xlsx/inventory_xlsx_tests.blood) — `db` + `observability` + `testkit` + `cli`

---

<div align="center">
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="SECURITY.md">Security</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="ROADMAP.md">Roadmap</a> ·
  <a href="LICENSE">MIT</a>
<p>
  <a href="https://muhammadsadiyev.github.io/heme/kuma.html"><strong>Live 48.3 KiB Wasm Demo (0 imports) &rarr;</strong></a> &nbsp;&middot;&nbsp;
  <a href="https://muhammadsadiyev.github.io/heme/"><strong>Benchmarks &rarr;</strong></a>
</p>

</div>
