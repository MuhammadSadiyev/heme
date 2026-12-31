<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/banner-light.svg">
  <img alt="heme — 100% Pure Blood Modular Full-Stack Web & API Framework" src="assets/banner-dark.svg" width="100%">
</picture>

<p>
  <a href="https://github.com/MuhammadSadiyev/heme/releases/tag/v1.0.0"><img src="https://img.shields.io/badge/release-v1.0.0-e11d48?style=flat-square" alt="Release v1.0.0"></a>
  <a href="https://github.com/anomalyco/blood"><img src="https://img.shields.io/badge/Blood-0.0.29-be123c?style=flat-square" alt="Blood 0.0.29"></a>
  <a href="https://github.com/MuhammadSadiyev/heme/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/MuhammadSadiyev/heme/ci.yml?branch=main&style=flat-square&label=CI" alt="CI"></a>
  <img src="https://img.shields.io/badge/packages-30-0f172a?style=flat-square" alt="30 Packages">
  <img src="https://img.shields.io/badge/tests-142%2F142%20passed-16a34a?style=flat-square" alt="142/142 Tests">
  <img src="https://img.shields.io/badge/wasm32-30%2F30%20ok-2563eb?style=flat-square" alt="30/30 Wasm">
  <img src="https://img.shields.io/badge/caps-%5B%5D-7c3aed?style=flat-square" alt="caps: []">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569?style=flat-square" alt="MIT License"></a>
</p>

<p>
  <a href="#highlights">Highlights</a> ·
  <a href="#install">Install</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#benchmarks">Benchmarks</a> ·
  <a href="#packages">Packages</a> ·
  <a href="#examples">Examples</a> ·
  <a href="SECURITY.md">Security</a> ·
  <a href="ROADMAP.md">Roadmap</a>
</p>

</div>

---

## Highlights

<table width="100%">
  <tr>
    <td width="33%" valign="top">
      <h3>Pure Blood &amp; <code>caps: []</code></h3>
      Zero C, C++, or Rust FFI. Every core package runs with zero OS capabilities — safe for sandboxes, edge runtimes, and deterministic testing.
    </td>
    <td width="33%" valign="top">
      <h3>Native LLVM 23 Speed</h3>
      <code>xxh3_128</code> at <strong>20.74 GiB/s</strong>, <code>TokenBucket</code> at <strong>1.24 ns</strong>, <code>HeaderMap</code> at <strong>97.85 ns</strong>, HTTP/1.1 encode at <strong>158.7 ns</strong>, and OWASP Argon2id (<code>19 MiB</code>) at <strong>17.8 ms</strong>.
    </td>
    <td width="33%" valign="top">
      <h3>Wasm-Ready Everywhere</h3>
      All <strong>30/30</strong> packages compile cleanly to <code>wasm32-unknown-unknown --release</code>. Compact binaries ranging from <code>211 B</code> to <code>145 KiB</code>.
    </td>
  </tr>
</table>

> **Design scope:** Blood `v0.0.29` ships a first-party `http` package (`1,800` signatures: HTTP/1.1 + HTTP/2 sockets, routing, OpenAPI, SSE, WebSockets, `caps: [Clock, Fs, Net, Process, Random, Scheduler]`). `heme` focuses strictly on the **100% `caps: []`, zero-OS-dependency, Wasm-ready** core layers that compose with Blood's runtime packages whenever live I/O is needed.

---

## Install

```bash
git clone https://github.com/MuhammadSadiyev/heme.git
cd heme
blood check
blood test
```

Declare only the packages you need in your `package.blood`:

```blood
Package {
    name: "my_app"
    version: "0.1.0"
    caps: []
    test_deps: [
        Dep { name: "router" },
        Dep { name: "session" },
        Dep { name: "kdf" },
        Dep { name: "totp" },
        Dep { name: "openapi" },
    ]
}
```

---

## Quick Start

```blood
test "heme quick start" {
    // 1. Segment-trie routing with typed params
    let r = Router.new(.Strip)
    r.add_grouped("/api/v1", "GET", "/courses/:slug:slug", 10, "course.show")?
    match r.dispatch("GET", "/api/v1/courses/blood-101/") {
        .Found { handler_id, .. } => assert(handler_id == 10)
        _ => assert(false)
    }

    // 2. Deny-by-default RBAC with wildcard scopes
    let rbac = RbacPolicy.new()
    rbac.grant("teacher", "courses:*")
    assert(rbac.is_allowed(["teacher"], "courses:edit"))

    // 3. Argon2id PHC hashing (use Argon2idConfig.owasp_19m() in production)
    let salt: [u8] = "0123456789abcdef"
    let phc = hash_argon2id("Cedar-Harbor-84!", salt, Argon2idConfig.insecure_test_only())?
    assert(verify_phc("Cedar-Harbor-84!", phc)?)

    // 4. RFC 6238 TOTP with replay protection
    let totp_secret: [u8] = "12345678901234567890"
    let code = totp_str(totp_secret, 1234567890, 30, .Sha1, 6)?
    let step = totp_verify_no_replay(totp_secret, 1234567890, 30, .Sha1, 6, code, 1, .None)?
    assert(step is .Some(_))

    // 5. OpenAPI 3.1.0 spec generation
    let spec = OpenApiSpec.new("My API", "1.0.0", "https://api.example.com")
    let _parsed = std.json.decode<std.json.Value>(spec.to_json())?
}
```

---

## Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/architecture.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/architecture-light.svg">
    <img src="assets/architecture.svg" alt="heme Layered Architecture" width="100%">
  </picture>
</p>

---

## Benchmarks

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/benchmarks.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/benchmarks-light.svg">
    <img src="assets/benchmarks.svg" alt="heme vs rustc -O pure-std benchmarks" width="100%">
  </picture>
</p>

| Package / Hot Path | Blood (`-O3`) | `rustc -O` baseline | Notes |
|---|---:|---:|---|
| `hash / xxh3_128_64k` | **20.74 GiB/s** (`2,943 ns`) | — | SIMD 64 KiB buffer |
| `middleware / token_bucket` | **1.24 ns** | `5.77 ns` | Deterministic refill |
| `http_core / header_set_get` | **97.85 ns** | `810.4 ns` | Rust baseline uses `HashMap` |
| `password / hibp_query` | **112.5 ns** | `1,753.1 ns` | Naive `Vec`-allocating Rust SHA-1 |
| `adapter_http / encode_http1` | **158.7 ns** | `313.2 ns` | With CRLF injection check |
| `adapter_http / parse_http1_get` | **329.0 ns** | `450.7 ns` | Rust baseline is slice-only |
| `router / dispatch_static` (50) | **574.2 ns** | `594.4 ns` | Rust baseline is linear scan |
| `kdf / owasp_19m` (19 MiB, t=2) | **17.8 ms** | — | `23.3 MiB` peak RSS |

<sub>Methodology: zero-dependency pure-<code>std</code> Rust scripts serve as lower-bound baselines (no external crates). Full numbers and workload details live in each package <code>README.md</code>.</sub>

---

## Packages

<details open>
<summary><strong>Click to expand/collapse all 30 packages</strong> (100% <code>caps: []</code> · 30/30 <code>wasm32</code> OK)</summary>

| Layer | Package | Wasm (`--release`) | Highlights |
|---|---|---:|---|
| **Foundation** | [`hash`](packages/hash) | `8.1 KiB` | `xxh3_64`/`128`, `murmur3_32`/`128`, `adler32`, table-driven `crc64` |
| **Foundation** | [`id`](packages/id) | `33.1 KiB` | RFC 9562 `Uuid`, `Ulid` + `UlidGen`, `Ksuid`, `NanoId` |
| **Foundation** | [`glob`](packages/glob) | `18.0 KiB` | ReDoS-safe zero-alloc stack DP, nested braces, `GlobSet` |
| **Foundation** | [`validate`](packages/validate) | `39.3 KiB` | All-error `Report` (`to_json`), UTF-8 `char_len`, 20+ validators |
| **Foundation** | [`template`](packages/template) | `141.7 KiB` | HTML auto-escape, filters, `if`/`elif`/`for`/`loop.*` |
| **Foundation** | [`oauth`](packages/oauth) | `19.0 KiB` | RFC 7636 PKCE, CSRF verify, RFC 6749/8628, OIDC Discovery |
| **Foundation** | [`storage`](packages/storage) | `99.4 KiB` | `ObjectStore`, S3/R2/MinIO/GCS/Azure URLs, `MemStore`, `LocalStore` |
| **Foundation** | [`xlsx`](packages/xlsx) | `28.6 KiB` | A1, Lotus 1900 dates, OOXML + real DEFLATE `.xlsx` ZIP round-trip |
| **Foundation** | [`i18n`](packages/i18n) | `51.8 KiB` | BCP 47, CLDR plurals, `i64.MIN`-safe currency, fallback `Catalog` |
| **Security** | [`totp`](packages/totp) | `35.0 KiB` | RFC 4226/6238 HOTP/TOTP, `otpauth://`, replay guard, recovery codes |
| **Security** | [`password`](packages/password) | `37.6 KiB` | NIST SP 800-63B, 120 common/leet, unbiased rejection sampling, HIBP |
| **Security** | [`kdf`](packages/kdf) | `145.0 KiB` | PHC format wrapper over `std.crypto.{argon2id, scrypt, pbkdf2}` |
| **Security** | [`webhook`](packages/webhook) | `22.2 KiB` | Generic, GitHub, Stripe multi-`v1`, Slack, Shopify + `NonceWindow` |
| **HTTP Core** | [`http_core`](packages/http_core) | `36.1 KiB` | RFC 9110/6265/3986/7578 headers, cookies, multipart, ETag, Range |
| **HTTP Core** | [`router`](packages/router) | `28.4 KiB` | Segment-trie router, typed params, conflicts, `405`, reverse `url_for` |
| **HTTP Core** | [`middleware`](packages/middleware) | `24.4 KiB` | Security headers, strict CORS, CSRF, `TokenBucket`, RFC 9457 JSON |
| **HTTP Core** | [`adapter_http`](packages/adapter_http) | `20.8 KiB` | HTTP/1.1 wire codec, smuggling defense, trusted-proxy `X-Forwarded-For` |
| **API Layer** | [`session`](packages/session) | `7.4 KiB` | TTL, fixation rotation, flash, signed cookies, wildcard RBAC |
| **API Layer** | [`di_schema`](packages/di_schema) | `2.2 KiB` | Explicit DI registry & DFS circular-dependency detector |
| **API Layer** | [`openapi`](packages/openapi) | `42.6 KiB` | OpenAPI 3.1.0 + JSON Schema Draft 2020-12 (`std.json.decode` verified) |
| **API Layer** | [`config_ext`](packages/config_ext) | `2.2 KiB` | Fail-fast prod boot validator & automatic secret redaction |
| **API Layer** | [`testkit`](packages/testkit) | `2.2 KiB` | Socketless in-process `TestClient`, cookie jar, JSON assertions |
| **Backend** | [`paginate`](packages/paginate) | `13.1 KiB` | Offset, keyset, HMAC-signed opaque cursors, RFC 8288 `Link` |
| **Backend** | [`db`](packages/db) | `2.4 KiB` | Parameterized SQL query builder & SHA-256 migration drift planner |
| **Backend** | [`queue`](packages/queue) | `2.2 KiB` | Priority/delayed jobs, backoff, lease reclaim, idempotency, DLQ |
| **Backend** | [`fsm`](packages/fsm) | `2.4 KiB` | State machine, guards, audit log, Mermaid `stateDiagram-v2` export |
| **Ops & DX** | [`observability`](packages/observability) | `211 B` | Secret-redacting JSON access logs, latency histograms, `/readyz` |
| **Ops & DX** | [`admin`](packages/admin) | `2.3 KiB` | Explicit `ModelAdmin`, mass-assignment allowlist, XSS-safe HTML |
| **Ops & DX** | [`sse_ws`](packages/sse_ws) | `33.6 KiB` | WHATWG SSE + RFC 6455 WebSocket handshake & framing (§1.3/§5.7) |
| **Ops & DX** | [`cli`](packages/cli) | `14.6 KiB` | CLI arg parser & `heme new` API/Full-Stack project scaffold |

</details>

---

## Examples

Four real, `blood check` + `blood test` verified integration workspace members in [`examples/`](examples/README.md):

- **[`examples/lms`](examples/lms/lms_tests.blood)** — `router` + `session` (rotation & RBAC) + `paginate` + `db` + `admin`
- **[`examples/saas_api`](examples/saas_api/saas_api_tests.blood)** — `config_ext` + `kdf` + `totp` + `webhook` + `middleware` + `openapi`
- **[`examples/clinic_booking`](examples/clinic_booking/clinic_booking_tests.blood)** — `fsm` + `queue` + `sse_ws` (SSE & RFC 6455 WebSocket)
- **[`examples/inventory_xlsx`](examples/inventory_xlsx/inventory_xlsx_tests.blood)** — `db` migrations + `observability` + `testkit` + `cli`

---

<div align="center">
  <p>
    <a href="CONTRIBUTING.md">Contributing</a> ·
    <a href="SECURITY.md">Security</a> ·
    <a href="CHANGELOG.md">Changelog</a> ·
    <a href="ROADMAP.md">Roadmap</a> ·
    <a href="LICENSE">MIT License</a>
  </p>
  <p><sub>Built in pure Blood by <a href="https://github.com/MuhammadSadiyev">Muhammad Sadiyev</a></sub></p>
</div>
