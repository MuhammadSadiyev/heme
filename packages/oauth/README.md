# `heme/oauth`

Pure Blood **OAuth 2.0** (RFC 6749), **PKCE** (RFC 7636), **Device Flow** (RFC 8628), and **OpenID Connect Discovery** (RFC 8414) protocol core.
Transport-agnostic (`caps: []`, zero external deps, **19.0 KiB Wasm binary**).

## Features

- **PKCE (RFC 7636):** `S256` (`std.crypto.sha256` + `std.enc.Base64.UrlNoPad`) and `plain`, `PkceChallenge.generate()`, `from_random_bytes()`, constant-time `pkce_verify()`.
- **Authorization URL & Callback:** `AuthRequest.build_url()` (RFC 3986 percent-encoding), `parse_callback(query, expected_state)` with constant-time CSRF `state` verification and provider error parsing.
- **Token Form Bodies & Basic Auth:** `build_auth_code_body`, `build_refresh_body`, `build_client_credentials_body`, `build_device_code_body`, `build_device_token_body`, `basic_auth_header`.
- **Token & Discovery JSON parsing (reuses `std.json.Cursor`):** `parse_token_response`, `TokenResponse.is_expired(obtained, now, skew)`, `parse_discovery`.

## Benchmark (native Windows x86-64, `BLOOD_CPU=native`, `blood 0.0.29`, `--samples 5 --min-ms 150`)

| Benchmark | Blood `0.0.29` (`-O3`, median) | p95 | Throughput |
| :--- | :---: | :---: | :---: |
| `bench_pkce_s256` (SHA-256 + Base64URL) | **169.6 ns** | 184.3 ns | ~5.9M ops/s |
| `bench_parse_callback` (query + constant-time CSRF) | **386.6 ns** | 408.5 ns | ~2.6M ops/s |
| `bench_parse_token_response` (JSON Cursor) | **914.1 ns** | 996.3 ns | ~1.1M ops/s |

Peak RSS: `4.3 MiB`.

## Verification

- `blood check packages/oauth` → **`ok: check`**
- `blood test packages/oauth` (native LLVM 23, `blood 0.0.29`) → **`6/6 passed`**
- `blood build --target wasm32-unknown-unknown --release` → **`19,410 bytes` (19.0 KiB) `oauth.wasm`**
