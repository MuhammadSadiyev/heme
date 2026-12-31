# Contributing to `heme`

Thank you for contributing to `heme`! Every package in `heme` follows strict quality, security, and honesty standards.

## Principles

1. **100% pure Blood (`caps: []` core):** No C/C++/Rust FFI shortcuts in core packages.
2. **Reuse Blood stdlib first:** Check `blood map --sig 'std.*'` and `blood pkg search` before writing new primitives.
3. **Zero fake completion:** Report unverified or partial items honestly as `OCHIQ / WIP`.
4. **No duplicate helpers:** Keep workspace-wide symbol names clean and conflict-free.

## Required Checks Before Opening a PR

```powershell
blood check
blood lint packages/<name>
blood test
```

For `caps: []` packages, verify WebAssembly compilation with:

```powershell
blood build --target wasm32-unknown-unknown --release <entry> -o <out>.wasm
```

## Benchmarks & RFCs

- Include official RFC / spec test vectors where applicable.
- Document measured `blood bench` (`-O3`) numbers honestly alongside any baseline notes.
- Report Blood compiler bugs upstream to `anomalyco/blood` following their `CONTRIBUTING.md` (issues only, minimal reproducer, no patches/diffs).

## Security Vulnerabilities

Do not file security bugs as public issues. Use private GitHub Security Advisories — see [SECURITY.md](SECURITY.md).
