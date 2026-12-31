# `heme` Security Policy & OWASP Top 10 Audit Notes

## Built-in Defenses Across `heme` (`caps: []` pure Blood core)

| Risk | Mitigation | Package(s) |
|---|---|---|
| **Timing Attacks** | Constant-time equality via Blood `std.crypto.ct_eq` | `totp`, `password`, `kdf`, `webhook`, `session`, `middleware`, `paginate` |
| **Password Storage** | No custom/weak hashing — PHC wrapper over `std.crypto.{argon2id, scrypt, pbkdf2}` + `owasp_19m` preset | `kdf` |
| **Weak Passwords & Bias** | NIST SP 800-63B policy, 120 common/leetspeak checks, rejection sampling (zero modulo bias), HIBP k-anonymity | `password` |
| **OTP Replay** | RFC 6238 §5.2 `last_used_step` replay guard & single-use SHA-256 recovery codes | `totp` |
| **Webhook Forgery / Replay** | Raw-body HMAC-SHA256, timestamp skew window, multi-`v1` rotation, `NonceWindow` | `webhook` |
| **CRLF / Header Injection** | Strict `\r`/`\n`/`\0` rejection in headers, cookies, SSE fields, and HTTP/1.1 encoder | `http_core`, `adapter_http`, `sse_ws` |
| **HTTP Request Smuggling** | Rejects duplicate `Content-Length` and ambiguous `Transfer-Encoding` + `Content-Length` | `adapter_http` |
| **Path Traversal** | Rejects `..`, `\`, `\0` in request paths; sanitizes multipart upload filenames | `http_core`, `storage` |
| **SQL Injection** | 100% bound placeholders (`?` / `$N`) and strict `[A-Za-z_][A-Za-z0-9_]*` identifier validation | `db` |
| **XSS / Mass Assignment** | HTML auto-escaping (`template`, `admin`), explicit `ModelAdmin` editable field allowlist | `template`, `admin` |
| **CORS / CSRF / Fixation** | Rejects `*` + `credentials: true` at boot; CSRF double-submit `ct_eq`; `SessionStore.rotate()` | `middleware`, `session` |
| **Log Secret Leaks** | Automatic `[REDACTED]` for `Authorization`, `Cookie`, `Set-Cookie`, `password`, `token`, `secret` | `observability`, `config_ext` |
| **IP Spoofing** | Right-to-left `X-Forwarded-For` walk skipping only explicitly trusted proxies | `adapter_http` |

## Reporting Vulnerabilities
Please do not open public issues for security vulnerabilities in `heme` or `anomalyco/blood`. Use private GitHub Security Advisories.
