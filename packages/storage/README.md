# `heme/storage`

Unified `ObjectStore` abstraction (inspired by Rust `object_store`) for **S3**, **Cloudflare R2**, **MinIO**, **GCS**, **Azure Blob**, **Local FS (`LocalStore`)**, and deterministic in-memory **`MemStore`**.
100% pure Blood, `caps: []`, zero lint findings, **99.4 KiB Wasm binary** (includes `std.hash.blake3` ETag computation).

> For AWS SigV4 request signing, pair with Blood's first-party `s3.sigv4` package (`blood pkg add s3.sigv4`).

## Features

- **`ObjectKey`**: strict validation blocking empty keys, leading `/`, `..`/`.`/`//` path traversal, backslashes `\`, and ASCII control bytes.
- **`StoreUri.parse`**: supports `s3://`, `s3a://`, `r2://`, `minio://`, `gs://`/`gcs://`, `az://`/`abfs://`/`abfss://`, `mem://`, and `file://`.
- **`EndpointConfig.object_url`**: provider-specific HTTPS URL builder (S3 virtual-hosted & path-style, R2, MinIO, GCS, Azure Blob) with RFC 3986 path encoding.
- **`ByteRange`**: HTTP `Range: bytes=start-end` header formatting and bounds resolution.
- **`ObjectStore` trait**: `put`, `get`, `get_range`, `head`, `delete`, `copy_object`, `list` (with `prefix` + `delimiter`, **lexicographically sorted** per AWS S3 spec).
- **`MemStore`**: full pure-Blood in-memory `ObjectStore` with `blake3` ETags, `if_match` / `if_none_match_any` conditional writes, `rename`, `get_range`, and sorted directory-style `delimiter` listing.
- **`LocalStore`** (`local.blood`): filesystem adapter over `std.sys.Fs` (explicit `needs` effects, traversal-safe `ObjectKey` validation, tested deterministically via `std.sys.MemFs`).

## Benchmark (native Windows x86-64, `BLOOD_CPU=native`, `blood 0.0.29`, `--samples 5 --min-ms 150`)

| Benchmark | Blood `0.0.29` (`-O3`, median) | p95 | Peak RSS |
| :--- | :---: | :---: | :---: |
| `bench_object_key_parse` | **111.0 ns** | 119.9 ns | 4.3 MiB |
| `bench_memstore_put_get` (with BLAKE3 ETag) | **588.3 ns** | 695.1 ns | 4.3 MiB |
| `bench_memstore_list_100` (sorted + delimiter) | **15,865 ns** | 16,591 ns | 4.5 MiB |

## Verification (`blood 0.0.29`)

- `blood check packages/storage` → **`ok: check`**
- `blood lint packages/storage` → **`ok: 0 lint findings`**
- `blood test packages/storage` (native LLVM 23) → **`6/6 passed`**
- `blood build --target wasm32-unknown-unknown --release` → **`101,816 bytes` (99.4 KiB) `storage.wasm`** *(pre-`LocalStore` MemStore Wasm)*
