# `heme` Roadmap

All core packages stay strictly **`caps: []`**, zero-FFI, and `wasm32-unknown-unknown` ready.

## Shipped — `v1.0.0`

- **Foundation (9):** `hash`, `id`, `glob`, `validate`, `template`, `oauth`, `storage`, `xlsx`, `i18n`
- **Security (4):** `totp`, `password`, `kdf` (PHC wrapper over `std.crypto`), `webhook`
- **HTTP Core (4):** `http_core`, `router`, `middleware`, `adapter_http`
- **API Layer (5):** `session`, `di_schema`, `openapi`, `config_ext`, `testkit`
- **Backend (4):** `paginate`, `db`, `queue`, `fsm`
- **Ops & DX (4):** `observability`, `admin`, `sse_ws`, `cli`
- **Live Showcases:**
  - `examples/uptime_kuma_wasm` — `48.3 KiB` zero-import `kuma.wasm` ([live demo](https://muhammadsadiyev.github.io/heme/kuma.html))
  - `demos/uptime_kuma_server` — standalone HTTP daemon on Blood's `http` package (`461.5 KiB` binary, `5.58 MiB` RSS)
  - `benchmarks/showdown` — reproducible Blood vs Rust vs Node.js benchmarks ([dashboard](https://muhammadsadiyev.github.io/heme/))

## Planned — `v1.x`

- **Zero-copy `adapter_http` parser:** Span-based variant to close the gap with Rust zero-copy `&str` parsing (without breaking the owned `WireRequest` API).
- **Wasm & lint CI expansion:** Run `wasm32-unknown-unknown --release` builds in GitHub Actions alongside `blood check`, `blood lint`, and `blood test`.
- **Add-on `caps: []` modules:** `mime_mail`, `ical`, `vcard`, `qr`.
- **Live runtime demos:** End-to-end examples pairing `heme` with Blood's first-party `http` and SQLite/PostgreSQL packages once workspace/registry UX matures.
- **Security hardening:** Differential fuzzing for `adapter_http`, `http_core`, `sse_ws`, `xlsx`, and `template`.

## Non-Goals

- Duplicating Blood's first-party `http` OS socket/TLS runtime inside `packages/*`.
- Introducing C/C++/Rust FFI shortcuts in core packages.
