# `heme/template`

Auto-escaping HTML & plain-text template engine (inspired by **MiniJinja**, **Tera**, and **Jinja2**).
100% pure Blood, zero dependencies, `caps: []` (zero host capabilities), **141.7 KiB Wasm binary**.

## Features

- **Compile once, render many:** `Template.compile_html(src)` (auto-escapes `&`, `<`, `>`, `"`, `'`) and `Template.compile_text(src)`.
- **Dynamic `Value` & `Context`:** `Null`, `Bool`, `Int`, `Float`, `Str`, `List`, `Obj` with dotted path lookup (`user.address.city`, `items.0`).
- **Filters (chained with `|`):** `safe`, `escape`/`e`, `upper`, `lower`, `trim`, `len`/`length`, `default("fallback")`, `capitalize`, `truncate(n)`, `replace("a", "b")`.
- **Control flow:** `{% if %}`, `{% elif %}`, `{% else %}`, `{% endif %}` (truthiness, `not`/`!`, `==`, `!=`, `<`, `<=`, `>`, `>=`), `{% for x in items %}` with `loop.index`, `loop.index0`, `loop.len`, `loop.first`, `loop.last` and empty `{% else %}` branch.
- **Comments & whitespace control:** `{# comment #}`, `{{- ... -}}`, `{%- ... -%}`, `{#- ... -#}`.
- **Safety:** `MAX_RENDER_DEPTH = 32`, structured `TemplateError`.

## Benchmark (native Windows x86-64, `BLOOD_CPU=native`, `--samples 5 --min-ms 150`)

| Benchmark | Blood `0.0.28` (`-O3`, median) | p95 | Throughput |
| :--- | :---: | :---: | :---: |
| `bench_render_greeting` (`Hello, {{ name \| capitalize }}!`) | **216.5 ns** | 236.3 ns | ~4.6M ops/s |
| `bench_render_html_card` (HTML + `for` + `loop.index` + `trim \| escape`) | **2,139.9 ns** | 2,189.2 ns | ~467K ops/s |

Peak RSS: `4.4 MiB`.

## Verification

- `blood check packages/template` → **`ok: check`**
- `blood test packages/template` (native LLVM 23) → **`6/6 passed`**
- `blood build --target wasm32-unknown-unknown --release` → **`145,121 bytes` (141.7 KiB) `template.wasm`**

## Upstream note (`anomalyco/blood`)

- `template.blood:140`: `blood lint` emits `needless_clone` on `trim_trailing_ws(text.clone())`, but removing `.clone()` causes `blood check` to reject with `[access] rejected view_escapes` — reported as [`anomalyco/blood#13999`](https://github.com/anomalyco/blood/issues/13999).
