# `heme/paginate`

Pure Blood offset/limit, keyset, HMAC-signed opaque cursors, and RFC 8288 `Link` headers (`caps: []`, Wasm-ready: `paginate.wasm` = `13,369 B`).

- `OffsetPage.compute` enforces `max_per_page`.
- `encode_cursor` / `decode_cursor` verify integrity with `std.crypto.ct_eq`.
