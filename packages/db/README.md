# `heme/db`

Pure Blood dialect-agnostic **parameterized SQL query builder** (`Sqlite` / `Postgres`) and SHA-256 **migration drift planner** (`caps: []`, Wasm-ready: `db.wasm` = `2,455 B`).

- 100% bound placeholders (`?` / `$N`) — zero value string interpolation SQL injection.
- Strict ASCII identifier validation (`[A-Za-z_][A-Za-z0-9_]*`, max 63 bytes).
- Duplicate migration version & checksum drift detection (`plan_pending_migrations`).
