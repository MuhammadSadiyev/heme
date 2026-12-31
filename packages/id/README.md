# `heme/id`

RFC 9562 **UUID** (v4, v5, v7), **ULID** (Crockford Base32 + monotonic `UlidGen`), **KSUID** (Segment 160-bit Base62), and **NanoID** (default + ASCII rejection-sampling custom alphabet).
100% pure Blood, `caps: []` (host `Random`/`Clock` passed via explicit `needs` only on convenience constructors), zero lint findings, **33.1 KiB Wasm binary**.

## Provided APIs

- **`Uuid`** (`@derive(Copy, Eq, Ord)`):
  - Constants: `UUID_NIL`, `UUID_MAX`, `UUID_NAMESPACE_DNS`, `UUID_NAMESPACE_URL`, `UUID_NAMESPACE_OID`, `UUID_NAMESPACE_X500`
  - Constructors: `new_v4()`, `new_v4_from_bytes([u8; 16])`, `new_v5(ns, name)` (reuses `std.crypto.Sha1`), `new_v7()`, `new_v7_at(unix_ms, rand)`, `from_bytes`, `from_slice`, `from_u128_parts`
  - Inspect: `version()`, `variant()`, `is_nil()`, `is_max()`, `timestamp_ms() -> Option<u64>`, `as_bytes()`, `to_u128_parts()`
  - Format/Parse: `to_hyphenated()`, `to_simple()`, `to_urn()`, `Uuid.parse(str)` (hyphenated lower/upper, simple 32-hex, braced `{...}`, `urn:uuid:...`)
- **`Ulid`** (`@derive(Copy, Eq, Ord)`) & **`UlidGen`** (`@derive(Copy)`):
  - `new()`, `from_parts(unix_ms, rand)`, `from_bytes`, `timestamp_ms()`, `to_str()` (26-char Crockford Base32), `Ulid.parse(str)` (case-insensitive, `I`/`L`→`1`, `O`→`0`, overflow rejection)
  - `UlidGen.generate(unix_ms, rand)` — strictly monotonic within the same millisecond
- **`Ksuid`** (`@derive(Copy, Eq, Ord)` — Segment spec, epoch `1400000000`, 27-char Base62):
  - Constants: `KSUID_EPOCH`, `KSUID_NIL`, `KSUID_MAX`
  - APIs: `new()`, `from_parts(unix_secs, payload)`, `from_bytes`, `as_bytes()`, `timestamp_secs()`, `to_str()`, `Ksuid.parse(str)` (rejects wrong length, non-Base62 chars, and 160-bit overflow)
- **`NanoId`**:
  - `nanoid(len)`, `nanoid21()`, `nanoid_from_bytes(rand, len)`, `nanoid_custom(alphabet, len, rand)` (rejects non-ASCII `>= 128` bytes with `IdError.InvalidAlphabet`; bitmask rejection sampling, zero modulo bias)

## Benchmark (native Windows x86-64, `BLOOD_CPU=native`, `--samples 5 --min-ms 150`)

| Benchmark | Blood `0.0.28` (`-O3`, median) | p95 | Rust (`rustc --edition=2021 -O -C target-cpu=native`) |
| :--- | :---: | :---: | :---: |
| **`bench_uuid_parse`** | **52.63 ns** | 64.19 ns | 60.07 ns (**Blood 1.14× faster**) |
| **`bench_ulid_parse`** | **98.40 ns** | 121.7 ns | 103.76 ns (**Blood 1.05× faster**) |
| **`bench_ksuid_parse`** | **176.5 ns** | 226.6 ns | 201.13 ns (**Blood 1.14× faster**) |
| `bench_ulid_to_str` | **96.99 ns** | 105.5 ns | — |
| `bench_uuid_v5` | **108.4 ns** | 121.0 ns | — |
| `bench_uuid_to_hyphenated` | **122.1 ns** | 149.1 ns | — |
| `bench_ksuid_to_str` | **361.0 ns** | 442.6 ns | — |

Peak RSS: `4.3 MiB`.

## Verification

- `blood check packages/id` → **`ok: check`**
- `blood lint packages/id` → **`ok: 0 lint findings`**
- `blood test packages/id` (native LLVM 23) → **`9/9 passed`**
- `blood build --target wasm32-unknown-unknown --release` → **`33,874 bytes` (33.1 KiB) `id.wasm`** *(full `Uuid` + `Ulid` + `Ksuid` + `NanoId`)*
