# `heme/openapi`

Pure Blood **OpenAPI 3.1.0 & JSON Schema Draft 2020-12** generator (`caps: []`, Wasm-ready).

- Deterministic JSON output verified directly by `std.json.parse`.
- `$ref` component deduplication, default RFC 9457 `ProblemDetails` error schema, security schemes (`bearerAuth`, `cookieAuth`, `apiKey`).
