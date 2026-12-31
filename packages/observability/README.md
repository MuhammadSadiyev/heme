# `heme/observability`

Pure Blood **structured JSON logging, secret redaction, latency histograms, and `/readyz`** (`caps: []`, Wasm-ready: `observability.wasm` = `211 B`).

- `redact_field` masks `Authorization`, `Cookie`, `Set-Cookie`, `X-API-Key`, `password`, `secret`, `token` as `[REDACTED]`.
- Fixed microsecond latency buckets (`<=1ms` .. `>500ms`) and `200`/`503` readiness JSON report.
