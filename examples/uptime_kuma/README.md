# Uptime Kuma Clone — 100% Pure Blood + `heme`

A pure-Blood, zero-FFI, `caps: []`, Wasm-ready reimplementation of the core **Uptime Kuma** monitoring engine, wiring **12 `heme` packages** together:

`router` · `session` · `kdf` · `totp` · `webhook` · `fsm` · `queue` · `db` · `sse_ws` (SSE + RFC 6455 WS) · `openapi` · `observability` · `middleware`

## Features
- Monitor probes (`Http`, `Tcp`, `Ping`, `Keyword`) with rolling heartbeats & exact basis-point uptime (`10000` = `100.00%`)
- Outage/recovery state machine (`up → pending → down → up`) via `heme/fsm`
- Exponential backoff alert retry queue via `heme/queue` with HMAC-SHA256 signed webhooks (`heme/webhook`)
- Live SSE + RFC 6455 WebSocket status push (`heme/sse_ws`)
- Admin auth via `Argon2id` PHC (`heme/kdf`) + RFC 6238 `TOTP` (`heme/totp`)
- XSS-safe HTML status page + OpenAPI 3.1.0 spec + parameterized SQL migration

## Run

```powershell
blood check examples/uptime_kuma
blood lint examples/uptime_kuma
blood test examples/uptime_kuma
blood bench examples/uptime_kuma
```
