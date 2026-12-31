# `heme/xlsx`

Pure Blood **Excel OOXML (`.xlsx` / SpreadsheetML)** core engine (inspired by `calamine` & `rust_xlsxwriter`).
Zero external deps, `caps: []`, zero lint findings, **28.6 KiB Wasm binary** (uses Blood's official `zip` package as `test_deps` only for the real `.xlsx` archive integration test).

> Pair with Blood's official `zip` package (`blood pkg add zip`) to read/write `.xlsx` archives on disk.

## Features

- **A1 cell addressing:** `col_to_letters` (`0`→`"A"`, `16383`→`"XFD"`), `letters_to_col`, `CellRef.parse("B12")`, `CellRef.to_a1()`.
- **Excel 1900 serial dates:** `date_to_serial` / `serial_to_date` including the historical Lotus 1-2-3 leap-year offset (serial `60` = `1900-02-29`).
- **Typed `Workbook` / `Sheet` / `CellValue`:** `Empty`, `Text`, `Int`, `Float`, `Bool`, `Formula { expr, cached }`, sparse cell map, `dimensions()`.
- **OOXML package XML generation:** `build_content_types_xml`, `build_rels_xml` (`_rels/.rels`), `build_workbook_rels_xml` (`xl/_rels/workbook.xml.rels`), `build_workbook_xml`, `build_sheet_xml` (XML-escaped).
- **SpreadsheetML XML parsing:** `parse_shared_strings_xml`, `parse_sheet_xml` (supports `inlineStr`, shared string `t="s"`, bool `t="b"`, numeric `<v>`, formulas `<f>`, self-closing empty cells).

## Benchmark (native Windows x86-64, `BLOOD_CPU=native`, `blood 0.0.29`, `--samples 5 --min-ms 150`)

| Benchmark | Blood `0.0.29` (`-O3`, median) | p95 | Peak RSS |
| :--- | :---: | :---: | :---: |
| `bench_cell_ref_parse` (`B12` / `XFD1048576`) | **7.06 ns** | 8.57 ns | 4.3 MiB |
| `bench_sheet_xml_roundtrip` (40 cells gen + parse) | **8,292.0 ns** | 9,008.8 ns | 4.4 MiB |

## Verification (`blood 0.0.29`)

- `blood check packages/xlsx` → **`ok: check`**
- `blood lint packages/xlsx` → **`ok: 0 lint findings`**
- `blood test packages/xlsx` (native LLVM 23) → **`6/6 passed`** *(includes real DEFLATE `.xlsx` ZIP archive round-trip via Blood `zip`)*
- `blood build --target wasm32-unknown-unknown --release` → **`29,287 bytes` (28.6 KiB) `xlsx.wasm`** *(full `.rels` + `Workbook` + `Sheet`)*
