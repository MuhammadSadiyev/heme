# `heme/admin`

Pure Blood **explicit `ModelAdmin` descriptor** & mass-assignment-safe CRUD table renderer (`caps: []`, Wasm-ready: `admin.wasm` = `2,306 B`).

- No reflection magic — every `in_list`, `editable`, and `searchable` field is explicitly allowlisted via `FieldFlags`.
- `assert_editable` rejects readonly/unknown submitted fields; `render_list_html` HTML-escapes all output.
