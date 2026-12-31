# `heme/config_ext`

Pure Blood typed application settings with fail-fast production boot validation & secret redaction (`caps: []`, Wasm-ready: `config_ext.wasm` = `2,247 B`).

- Enforces `secret_key.len() >= 32`, `cookie_secure == true`, `debug == false`, and forbids wildcard CORS in `AppEnv.Prod`.
- `redacted_summary()` always masks secrets and database URLs as `***`.
