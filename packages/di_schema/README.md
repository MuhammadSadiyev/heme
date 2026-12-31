# `heme/di_schema`

Pure Blood explicit dependency-injection registry & DFS circular-dependency detector (`caps: []`, Wasm-ready: `di_schema.wasm` = `2,238 B`).

- Explicit `Singleton` vs `RequestScoped` registration (no Python-style runtime reflection magic).
- Boot-time topological ordering (`resolve_boot_order`) with cycle & missing dependency errors.
