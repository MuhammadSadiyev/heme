# `heme` — Blood Ekotizimi Uchun 100% Sof Kutubxonalar Roadmap'i

> **Yangilangan (Blood `v0.0.28` real audit'dan keyin).**
> Polars porti **`heme` dan tashqarida, alohida nom va repozitoriy** ostida qilinadi.
> `heme` faqat Blood'ning `std` va rasmiy `.Blood` katalogida **yo'q** bo'lgan, va core team ustuvor qilmasligi ehtimoli yuqori bo'lgan **100% sof Blood** kutubxonalarga bag'ishlanadi.

## Asosiy qoidalar
1. **100% sof Blood:** Hech qanday C/C++/Rust FFI shortcut ishlatilmaydi.
2. **Vazifa emas — Faza:** Har bir faza mustaqil, production-darajadagi Blood paketi.
3. **Vaqt bo'yicha emas, ketma-ketlik bo'yicha:** Keyingi fazaga faqat bog'liq fazalar Exit Gate'dan o'tgach o'tiladi.
4. **Takrorlamaslik:** Har bir fazani boshlashdan oldin `blood pkg search` va `blood map --sig 'std.*'` bilan tekshiriladi.
5. **Yuzaki Faza taqiqlanadi (100% kuchli):** Har bir Faza to'liq spec qamrovi, optimized hot path (lookup table / chunked / zero-alloc), streaming API, to'liq edge-case + property testlar va haqiqiy Rust/C benchmark bilan chiqariladi. Biror Exit Gate bandi bajarilmasa, Faza ochiq **WIP** sifatida qoladi.

## `heme` ga KIRITILMAYDIGANLAR (Blood `0.0.28` da allaqachon bor)
- **Formatlar:** `arrow`, `parquet`, `csv`, `toml`, `yaml`, `xml`, `md`, `proto`, `msgpack`, `cbor`, `semver`, `config`, `pdf`, `html`, `std.json`
- **Arxiv/compression:** `std.compress.{gzip,deflate,zstd}`, `brotli`, `lz4`, `snappy`, `tar`, `zip`, `xz`
- **Bazalar/tarmoq/obs:** `pg`, `redis`, `kv`, `bsqlite`, `sql`, `http`, `grpc`, `quic`, `tls`, `jwt`, `mcp`, `log`, `metrics`, `otel`, `std.url`, `std.mime`
- **Matn/son/tizim:** `regex`, `fuzzy`, `syntax`, `ansi`, `bitmap`, `decimal`, `rational`, `uint`, `schedule`, `cache`, `pool`, `ratelimit`, `time`, `cli.Command`, `image`, `svg`, `audio`, `ui`, `tui`

## Fazalar Ketma-ketligi

- **Faza 0:** `workspace.blood` — `toolchain: "0.0.28"` pin, linker/build verifikatsiyasi, umumiy test/bench/doc qoidalari.
- **Faza 1:** `heme/hash` — Tez non-crypto hash'lar: `xxHash3` (64/128-bit), `rapidhash`/`ahash`, `murmur3`, `fnv1a`, `crc32`/`crc32c`. *(analog: `xxhash`, `ahash`, `crc32fast`)*
- **Faza 2:** `heme/id` — `UUID` (v4, v5, v7), `ULID` (monotonic sort), `NanoID`, `KSUID`/`Snowflake`. *(analog: `uuid`, `ulid`, `nanoid`)*
- **Faza 3:** `heme/glob` — 100% sof Blood glob matcher va pattern expander (`**/*.blood`, gitignore-style qoidalar). *(analog: `globset`)*
- **Faza 4:** `heme/validate` — `@derive` asosidagi schema/struct validation (min/max/range/email/url/regex/custom). *(analog: `zod`, `pydantic`, `validator`)*
- **Faza 5:** `heme/template` — Xavfsiz HTML/text template engine (auto-escape, inheritance, macro, filter, loop). *(analog: `minijinja`, `tera`, `jinja2`)*
- **Faza 6:** `heme/oauth` — Umumiy OAuth2 / OIDC client (`PKCE`, device flow, token refresh, JWKS caching; Blood `jwt` + `http` ustida). *(analog: `oauth2`, `openidconnect`)*
- **Faza 7:** `heme/storage` — Yagona `ObjectStore`: S3 (SigV4), R2, MinIO, GCS, Azure Blob, local FS (Blood `http`/`http.tls` ustida). *(analog: `object_store`, `aws-sdk-s3`)* *(bog'liq: Faza 1)*
- **Faza 8:** `heme/xlsx` — `.xlsx` (Excel) reader/writer: styles, formulas metadata, dates, decimals, streaming (Blood `zip` + `xml` + `decimal` + `time` ustida). *(analog: `calamine`, `rust_xlsxwriter`)*
- **Faza 9:** `heme/i18n` — Locale/plural rules, sana/raqam/valyuta formatlash va message catalog (`time` + `decimal` ustida). *(analog: `fluent`, `icu`)*
- **Faza 10:** `heme v1.0` — Cross-package API tekislash, uzluksiz fuzzing, Rust/C benchmark jadvali va to'liq `wasm32` build matrix. *(bog'liq: Faza 0–9)*

## Umumiy Exit Gate (Har Bir Faza Uchun)
1. `blood check` va `blood test` yashil.
2. Property-based testlar (shrinking bilan) edge-case'larni qamrab olgan.
3. **Sifatli benchmark va RFC mosligi:** Shunchaki "yozdim" emas — rasmiy RFC test vector'lar (bit-for-bit) va **Rust/C analogi** bilan solishtirilgan `blood bench` natijalari README/release'da ko'rsatilgan.
4. Public API hujjatlashtirilgan va tegishli paketlar `wasm32` da kompilyatsiya bo'ladi.
5. **Erta release:** Faza 10 ni kutib o'tirmasdan, har bir Faza tugagach alohida release tayyorlanadi.

## Upstream bilan Aloqa (`anomalyco/blood`)
- Faza 0–10 davomida topilgan har bir Blood kompilyator bug'i yoki cheklovi kichik, mustaqil **reproducer** bilan `anomalyco/blood` ga issue (yoki kichik PR) sifatida yuboriladi.
- Vaqtinchalik workaround ishlatilsa, kodda `// WORKAROUND(blood#<issue>): ...` izohi bilan qayd etiladi.
