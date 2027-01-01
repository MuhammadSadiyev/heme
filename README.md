<div align="center">

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/wordmark-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/wordmark-light.svg">
  <img alt="heme" src="assets/wordmark-dark.svg" width="280">
</picture>

<br><br>

<p><strong>Full-stack framework for <a href="https://github.com/anomalyco/blood">Blood</a> &mdash; ship useful software as a single binary.</strong></p>

<p>
  <a href="https://github.com/MuhammadSadiyev/heme/releases/tag/v2.1.0"><img src="https://img.shields.io/badge/release-v2.1.0-e11d48?style=flat-square" alt="Release v2.1.0"></a>
  <a href="https://github.com/MuhammadSadiyev/heme/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/MuhammadSadiyev/heme/ci.yml?branch=main&style=flat-square&label=CI" alt="CI"></a>
  <img src="https://img.shields.io/badge/Blood-0.0.30-18181b?style=flat-square" alt="Blood 0.0.30">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569?style=flat-square" alt="MIT"></a>
</p>

<p>
  <strong>144.6K req/s</strong> &nbsp;&middot;&nbsp;
  <strong>2.67 MiB RAM</strong> &nbsp;&middot;&nbsp;
  <strong>0.66 MiB binary</strong>
  <br>
  <sub><code>v2/core_live</code> <code>GET /healthz</code> on Linux (4 vCPU, c=64)</sub>
  <br>
  <a href="https://muhammadsadiyev.github.io/heme/kuma.html"><strong>Live Wasm Demo &rarr;</strong></a> &nbsp;&middot;&nbsp;
  <a href="https://muhammadsadiyev.github.io/heme/"><strong>Benchmarks &rarr;</strong></a>
</p>

</div>

<table>
<tr>
<td width="50%"><img src="assets/screenshots/heme_saas.png" alt="heme SaaS Starter running live"><br><sub><a href="examples/heme_saas"><code>heme_saas</code></a> &mdash; auth, admin, XLSX/CSV, jobs &amp; mailbox (7.87 MiB Win)</sub></td>
<td width="50%"><img src="assets/screenshots/heme_uptime.png" alt="heme Uptime Monitor running live"><br><sub><a href="examples/heme_uptime"><code>heme_uptime</code></a> &mdash; monitors, alerts, webhooks &amp; SSE (7.32 MiB Win)</sub></td>
</tr>
</table>

---

## What you can build

- **SaaS & web apps** — multi-tenant accounts, Argon2id auth, sessions, 2FA, RBAC, invites, and audit logs.
- **Fast APIs & microservices** — routing, rate limiting, CORS, CSP3 headers, OpenAPI 3.1, `/healthz`, and `/metrics`.
- **Admin & back-office tools** — searchable/sortable tables, bulk actions, CSV, and real `.xlsx` exports.
- **Real-time dashboards & background work** — server-sent events (SSE), SQL job queues, cron schedules, email outbox, signed webhooks, and PNG thumbnails.
- **Browser & edge modules** — all 30 core packages compile to `wasm32` with zero external runtime dependencies (e.g., [`kuma.wasm`](https://muhammadsadiyev.github.io/heme/kuma.html): `48.3 KiB`, 0 imports).

## Quick start

```bash
git clone https://github.com/MuhammadSadiyev/heme.git
cd heme
blood check
blood test
blood build --release v2/core_live -o target/heme_core_live
```

Spin up a live API server with built-in `/healthz`, `/readyz`, `/metrics`, `/openapi.json`, and `/docs` (full runnable source in [`v2/core_live/main.blood`](v2/core_live/main.blood)):

```blood
let cfg = heme_core.HemeConfig.default("My API", "1.0.0")
cfg.port = 18090u16
let app = heme_core.HemeApp.new(move cfg)?
app.route(http.Method.Get, "/api/v1/items/{id}", ROUTE_ITEM_GET, "item.get", "Get item by ID", "items", false)
let _order = app.boot_check() catch {
    err => {
        heme_core.close_heme_app(move app)
        fail err
    }
}
provide { heme_core.LiveHemeRuntime(move app), LiveApi } {
    http.serve(18090u16)?
}
```

Use the CLI (`target/heme`, `5.26 MiB` Windows binary with embedded SQLite) to scaffold a project, lock deps, run built-in `heme_auth`/`heme_ops` SQLite migrations, or watch files with `blood check`:

```bash
blood build --release v2/cli -o target/heme
./target/heme new myapp
cd myapp && blood pkg lock && ../target/heme dev
# Separate helper: applies built-in heme_auth + heme_ops tables (not myapp/migrations/*.sql)
../target/heme migrate up --db app.db
```

## Benchmarks

Ubuntu Linux (`4` vCPUs), `oha -z 10s -c 64 --json`, `GET /healthz` ([workflow](.github/workflows/bench-linux.yml), [run `53156487046`](https://github.com/MuhammadSadiyev/heme/actions/runs/53156487046)). `heme` runs security headers + duration metrics on every request; other targets are minimal baseline apps.

| Framework | Model | req/s | p50 (ms) | p99 (ms) | RSS (MiB) | Binary (MiB) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| **`heme` (`v2/core_live`, Blood `0.0.30`)** | 1 thread, security headers + metrics | **`144,569.7`** | `0.41` | **`0.77`** | **`2.67`** | **`0.66`** |
| `Axum` (Rust, `current_thread`) | 1 tokio thread | `119,779.5` | `0.47` | `1.07` | `4.33` | `1.82` |
| `Axum` (Rust, `multi_thread`) | 5 threads | **`153,556.1`** | **`0.39`** | `0.90` | `4.94` | `1.82` |
| `Fastify` (Node.js 22) | 1 event loop | `44,868.2` | `1.50` | `2.06` | `94.25` | runtime |
| `PHP` built-in CLI (NOT Laravel/FPM) | single-process `php -S` | `15,016.6` | `3.85` | `5.67` | `64.48` | runtime |
| `Django` (Gunicorn sync, 4 workers) | 4 WSGI workers | `6,843.3` | `9.21` | `13.16` | `181.97` | runtime |
| `FastAPI` (Uvicorn, 1 worker) | 1 async worker | `2,627.9` | `23.65` | `40.14` | `50.69` | runtime |

<sub>1-thread <code>heme</code> beats 1-thread Axum (<code>144.6K</code> vs <code>119.8K</code>), Fastify (<code>3.2×</code>, <code>35.3×</code> less RAM), Django (<code>21.1×</code>, <code>68.2×</code> less RAM), and FastAPI (<code>55.0×</code>, <code>19.0×</code> less RAM), while trailing 5-thread Axum by <code>~6%</code>. Microbenchmarks and historical <code>0.0.29</code> numbers: <a href="https://muhammadsadiyev.github.io/heme/">interactive report &rarr;</a></sub>

## What's inside

6 full-stack modules + CLI + 30 standalone zero-FFI packages — all written in pure Blood.

| Module | Path | What it gives you |
|---|---|---|
| **Core** | [`v2/core`](v2/core) | HTTP spine, `/healthz`, `/readyz`, `/metrics`, OpenAPI 3.1, cache, `.env` config, W3C tracing, CSP3 |
| **Data** | [`v2/data`](v2/data) | Reversible migrations, seeds, multi-tenant scoping, soft delete, optimistic locking, keyset pagination |
| **Auth** | [`v2/auth`](v2/auth) | Orgs, Argon2id, sessions, email verify/reset, invites, TOTP 2FA, RBAC, PATs, JWT, OAuth 2.1 PKCE |
| **Admin** | [`v2/admin`](v2/admin) | `ModelAdmin` UI, RBAC/CSRF, CSV, and DEFLATE `.xlsx` exports (pure, no OS access, Wasm-ready) |
| **Live** | [`v2/live`](v2/live) | Typed HTML SSE patches, zero-CDN shell, and authenticated channels (pure, no OS access, Wasm-ready) |
| **Ops** | [`v2/ops`](v2/ops) | SQL job queue + DLQ, cron schedules, queue UI, dev mailbox, SSRF-guarded webhooks, PNG thumbnails |
| **CLI** | [`v2/cli`](v2/cli) | `heme new`, `generate`, SQLite `migrate` (auth/ops tables), `dev` watcher, `doctor`, `routes`, `openapi export` |

<details>
<summary><strong>Browse all 30 standalone packages (100% pure Blood, <code>caps: []</code> = no OS access, Wasm-ready)</strong></summary>

- **Foundation (9):** [`hash`](packages/hash), [`id`](packages/id), [`glob`](packages/glob), [`validate`](packages/validate), [`template`](packages/template), [`oauth`](packages/oauth), [`storage`](packages/storage), [`xlsx`](packages/xlsx), [`i18n`](packages/i18n)
- **Security (4):** [`totp`](packages/totp), [`password`](packages/password), [`kdf`](packages/kdf), [`webhook`](packages/webhook)
- **HTTP (4):** [`http_core`](packages/http_core), [`router`](packages/router), [`middleware`](packages/middleware), [`adapter_http`](packages/adapter_http)
- **API (5):** [`session`](packages/session), [`di_schema`](packages/di_schema), [`openapi`](packages/openapi), [`config_ext`](packages/config_ext), [`testkit`](packages/testkit)
- **Backend (4):** [`paginate`](packages/paginate), [`db`](packages/db), [`queue`](packages/queue), [`fsm`](packages/fsm)
- **Ops & DX (4):** [`observability`](packages/observability), [`admin`](packages/admin), [`sse_ws`](packages/sse_ws), [`cli`](packages/cli)

</details>

## Examples

- [`examples/heme_saas`](examples/heme_saas) — Interactive multi-tenant SaaS starter (`7.87 MiB` Win, persistent SQLite)
- [`examples/heme_uptime`](examples/heme_uptime) — Interactive self-hosted Uptime Monitor (`7.32 MiB` Win, persistent SQLite)
- [`examples/uptime_kuma_wasm`](examples/uptime_kuma_wasm) — `48.3 KiB` zero-import Wasm demo ([try live](https://muhammadsadiyev.github.io/heme/kuma.html))
- [`examples/lms`](examples/lms), [`examples/saas_api`](examples/saas_api), [`examples/clinic_booking`](examples/clinic_booking), [`examples/inventory_xlsx`](examples/inventory_xlsx) — domain examples

## Verification & notes

- **Tests:** `165/165` passing on Blood `0.0.30` ([CI](https://github.com/MuhammadSadiyev/heme/actions/workflows/ci.yml)), `0` lint findings.
- **Browser E2E:** Playwright smoke suite green on Ubuntu Chromium & Windows Edge ([run `53155225351`](https://github.com/MuhammadSadiyev/heme/actions/runs/53155225351)).
- **External services:** Live PostgreSQL 16, Redis 7, and RustFS S3 SigV4 tests run in isolated [`integration/services/`](integration/services) ([run `53157120791`](https://github.com/MuhammadSadiyev/heme/actions/runs/53157120791)) so core `packages/*` and `v2/*` stay pure Blood with zero FFI.
- **Caveats:** Showcase cookies omit `Secure` on local `http://127.0.0.1` dev (enable behind HTTPS in production); `heme_uptime` is intended behind reverse-proxy auth; the Linux benchmark tests `php -S` CLI, not PHP-FPM/Laravel. Blood (`0.0.30`) is an early-stage language.

---

<div align="center">
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="SECURITY.md">Security</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="ROADMAP.md">Roadmap</a> ·
  <a href="LICENSE">MIT</a>
</div>
