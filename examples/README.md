# `heme` Real Integration Example Apps

Four real, `blood check` + `blood test` verified integration workspace members demonstrating how `heme`'s 30 pure-Blood `caps: []` packages compose end-to-end:

1. [`examples/lms`](lms/lms_tests.blood) — **Ta'lim / LMS:** `router` + `session` (fixation rotation & RBAC) + `paginate` + `db` (parameterized Postgres SQL) + `admin` (mass-assignment guard & HTML table).
2. [`examples/saas_api`](saas_api/saas_api_tests.blood) — **Halol SaaS API:** `config_ext` (fail-fast prod) + `kdf` (Argon2id PHC + `needs_rehash`) + `totp` (RFC 6238 + replay guard) + `webhook` (Stripe + `NonceWindow`) + `middleware` (`TokenBucket`) + `openapi` (3.1.0 + `std.json.decode`).
3. [`examples/clinic_booking`](clinic_booking/clinic_booking_tests.blood) — **Klinika / Bron:** `fsm` (lifecycle + audit log) + `queue` (delayed reminder lease/ack) + `sse_ws` (SSE + RFC 6455 WebSocket framing).
4. [`examples/inventory_xlsx`](inventory_xlsx/inventory_xlsx_tests.blood) — **Ombor & Hisobot:** `db` (migration planner) + `observability` (redaction + histogram + `/readyz`) + `testkit` (`TestClient`) + `cli` (`generate_scaffold`).
