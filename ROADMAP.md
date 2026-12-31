# `heme` — Production-Grade Full-Stack Web & API Framework (`v0.1.0` → `v1.0.0`+)

## Vision

**`heme`** — 100% sof Blood'da qurilgan, **FastAPI** (typed schema, avto-OpenAPI 3.1, validation, tezlik) va **Django / Laravel** (routing, middleware, session, CSRF, auth/RBAC, migrations, queue, admin, i18n, storage, excel) sinfidagi **modular flagman Full-Stack Web & API Framework**.

> **Qoidalar:** 100% sof Blood (`caps: []` yadro) · yupqa Blood adapterlar (pre-alpha himoya) · har bir faza RFC/spec + xavfsizlik + benchmark + Wasm + xolis Devil's Advocate · aldash va aylanib o'tish taqiqlanadi (tugamagan band = `OCHIQ / WIP`).

---

## `v0.1.0` — Poydevor (Bajarilgan: 9 paket · 68/68 native test ✅)
- **Faza 1:** `heme/hash` — `xxh3_64`/`128` (20.74 GiB/s), `murmur3_32`/`128`, `adler32`, table-driven `crc64`
- **Faza 2:** `heme/id` — RFC 9562 `Uuid`, `Ulid` + `UlidGen`, `Ksuid`, `NanoId`
- **Faza 3:** `heme/glob` — ReDoS-safe zero-alloc stack DP, nested braces, `GlobSet`
- **Faza 4:** `heme/validate` — All-error `Report` (`to_json`), UTF-8 `char_len`, 20+ validator
- **Faza 5:** `heme/template` — HTML auto-escape, quote-aware splitter, `if`/`elif`/`for`/`loop.*`
- **Faza 6:** `heme/oauth` — RFC 7636 PKCE, constant-time CSRF, RFC 6749/8628, OIDC Discovery
- **Faza 7:** `heme/storage` — `ObjectStore`, S3/R2/MinIO/GCS/Azure URL, sorted `MemStore`, `LocalStore`
- **Faza 8:** `heme/xlsx` — A1, Lotus 1900 dates, OOXML + `.rels`, real DEFLATE `.xlsx` ZIP round-trip
- **Faza 9:** `heme/i18n` — BCP 47, CLDR plurals, `i64.MIN`-safe currency, fallback `Catalog`

---

## `v0.2.0` — Xavfsizlik va Ishonch Yadrosi (`caps: []`)
- **Faza 10:** `heme/totp` — RFC 4226 HOTP, RFC 6238 TOTP (SHA-1/256/512, skew window, replay guard), `otpauth://` URI, single-use hashed recovery codes, constant-time verify
- **Faza 11:** `heme/password` — Entropiya/pattern baholash, NIST SP 800-63B policy validator, passphrase generator, HIBP k-anonymity SHA-1 prefix builder/parser
- **Faza 12:** `heme/kdf` — **Audit bajarildi (`blood v0.0.29`):** `std.crypto.argon2id`, `std.crypto.scrypt`, `std.crypto.pbkdf2` va `std.crypto.ct_eq` **tayyor bor**! Shuning uchun 0 dan KDF yozmaymiz — faqat **PHC string format** (`$argon2id$v=19$...`), OWASP param presetlari va constant-time verify wrapper yozamiz.
- **Faza 13:** `heme/webhook` — HMAC-SHA256 signing & replay-safe verify (GitHub, Stripe multi-v1, Slack, Shopify), raw-body invariant, constant-time compare

---

## `v0.3.0` — Vertical Slice: Birinchi Real HTTP Server!
*(Devil's Advocate tuzatishi: `adapter_http` erta ko'tarildi — real localhost API shu yerda ishga tushadi.)*
- **Faza 14:** `heme/http_core` (`caps: []`) — `Method`, `StatusCode`, `Version`, CRLF-safe `HeaderMap`, RFC 3986 `Url`/`QueryParams`/`PathParams`, RFC 6265 `Cookie`/`SetCookie`, RFC 7578 `multipart/form-data` streaming boundary parser, content negotiation (`Accept`, `Accept-Language`, `ETag`/`304`, `Range`/`206`)
- **Faza 15:** `heme/router` (`caps: []`) — Siqilgan **radix tree**, typed params (`:id:u64`, `:id:uuid`), boot-time conflict detection, trailing-slash policy, `405` + `Allow`, nested groups, reverse `url_for`, static asset policy (`heme/glob`)
- **Faza 16:** `heme/middleware` (`caps: []`) — Onion pipeline, Security Headers (HSTS/CSP/XFO/nosniff), strict CORS, CSRF (synchronizer + double-submit), rate limiter (token bucket / sliding window, `429`), Request ID (`heme/id`), body/URI/header limits (`413`/`414`/`431`), RFC 9457 `application/problem+json`, compression policy
- **Faza 17:** `heme/adapter_http` (minimal v1) — Blood `http` uchun yupqa adapter; birinchi real localhost end-to-end API (`healthz`, JSON, validation, ETag) + graceful shutdown asoslari

---

## `v0.4.0` — Auth State, API Contract, DI & TestKit (FastAPI Qatlami)
- **Faza 18:** `heme/session` & `heme/authz` (`caps: []`) — `SessionStore` trait (`MemStore` + DB contract), signed cookies, login session rotation (fixation himoyasi), TTL, flash, RBAC + ABAC policy hooks, ownership check, deny-by-default guard
- **Faza 19:** `heme/di_schema` (`caps: []`) — Explicit typed builder/registry API (Blood'da Python reflection yo'q), typed extractors (`Path`, `Query`, `Header`, `Cookie`, `Json`, `Form`, `Multipart`, `State`, `AuthUser`) → `heme/validate` → RFC 9457 `422`, `Singleton` vs `RequestScoped` DI + cycle detection
- **Faza 20:** `heme/openapi` (`caps: []`) — OpenAPI 3.1.0 + JSON Schema Draft 2020-12, `$ref` dedup, security schemes (`bearer`/`oauth2`/`apiKey`/`cookie`), deterministic JSON, offline Swagger UI / Scalar HTML
- **Faza 21:** `heme/config_ext` (`caps: []`) — Blood `config` ustida typed settings, `dev`/`staging`/`prod` profil, fail-fast boot validation, secret redaction (`***`)
- **Faza 22:** `heme/testkit` (`caps: []`) — Socketless in-process `TestClient` (cookie jar, CSRF, auth impersonation, multipart builder, JSON/HTML snapshot), parser fuzz harnesses

---

## `v0.5.0` — Ma'lumotlar, Queue va Workflow (Django/Backend Qatlami)
- **Faza 23:** `heme/paginate` (`caps: []`) — Offset, keyset/seek (`O(1)`), HMAC-signed opaque cursor, RFC 8288 `Link` headers
- **Faza 24:** `heme/db` — 100% parameterized SQL query builder (zero string interpolation SQLi!), yupqa adapter trait (**avval `bsqlite` + explicit SQL/AST migrations**, keyin `pg`), transactions/savepoints, checksum drift (`heme/hash`), dry-run SQL dump
- **Faza 25:** `heme/queue` (`caps: []` yadro + Broker trait) — Priority/delayed jobs, exponential backoff + jitter, lease timeout, heartbeat, idempotency key, DLQ, transactional outbox hook, `MemoryBroker` + SQL broker contract (cron = Blood `schedule`)
- **Faza 26:** `heme/fsm` (`caps: []`) — Typed state machine, guards, outbox events, immutable audit log, dead-state validator, Mermaid `stateDiagram-v2` export

---

## `v0.6.0` — Observability, Admin Panel & Full Transport
- **Faza 27:** `heme/observability` — Structured JSON log + PII/secret redaction, metrics hook (Blood `log`/`metrics`/`otel`), `/healthz` & `/readyz`
- **Faza 28:** `heme/admin` — Explicit `ModelAdmin` descriptor (reflection'siz!), auto-CRUD (`template` + `validate` + `paginate` + `csrf` + `authz` + `i18n` + `xlsx` export), field allowlist (mass-assignment himoyasi), bulk actions + audit log
- **Faza 29:** `heme/adapter_http` (production hardening) & `heme/sse_ws` — Trusted-proxy `X-Forwarded-For` parser, slowloris/timeout guards, full graceful drain, SSE (`text/event-stream`) streaming (WebSocket: Blood `http` qo'llab-quvvatlasa, aks holda `DEPENDS ON BLOOD`)

---

## `v0.7.0` — CLI, Real Loyihalar & Hardening
- **Faza 30:** `heme/cli` — `heme new` (API / Full-stack scaffold), `heme routes`, `heme openapi export`, `heme migrate {up,down,status,diff}`, `heme secret generate`, `heme doctor`
- **Faza 31:** `examples/` — 4 ta halol, real loyiha (`Ta'lim/LMS`, `Halol SaaS API`, `Klinika/Bron`, `Ombor + Excel hisobot`)
- **Faza 32:** CI / Load Benchmark / OWASP Top 10 Audit — GitHub Actions matrix, `wasm32` matrix, load test vs Rust `axum` & Python `fastapi` (req/s, p50/p95/p99, RSS)

---

## `v1.0.0` — Barqaror Flagman Release
- **Faza 33:** `heme v1.0.0` — Public API freeze, SemVer barqarorligi, zero known critical/high security defects, hujjatlar sayti, GitHub Release

---

## `v1.x` Rasmiy Add-on Modullar (Core'ni shishirmaslik uchun `v1.0.0` dan keyin)
- `heme/mime_mail` (RFC 5322 + MIME multipart + Base64/QP + inline CID)
- `heme/smtp` (RFC 5321 transport-agnostic client state machine)
- `heme/ical` (RFC 5545 `.ics`, `RRULE`)
- `heme/vcard` (RFC 6350 `.vcf`)
- `heme/qr` (ISO/IEC 18004, Reed-Solomon ECC L/M/Q/H, SVG/ASCII/bitmap)

---

## Kelajakdagi Katta Alohida Loyihalar (Sibling Repos)
1. **DataFrame & Lazy Query Engine** (Polars sinfida — `heme/hash`, `heme/storage`, `heme/xlsx` + Blood `arrow`/`parquet`/`csv`)
2. **Embedded Hybrid Search Engine** (BM25 + fuzzy + vector/HNSW, native + Wasm offline)
3. **Scientific / Symbolic Math / Tensor Engine** (NumPy / SymPy / CPU-inference)
4. **Local-First CRDT / Physics & ECS**
