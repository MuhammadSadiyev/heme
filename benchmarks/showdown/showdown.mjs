// Reproducible Node.js v24 benchmark — apples-to-apples with Blood (heme).
// Includes Host requirement, CRLF/NUL validation, and Content-Length / Transfer-Encoding smuggling checks.
import { performance } from "node:perf_hooks";

const ITERS = 1_000_000;

function bench(name, fn, iters = ITERS) {
  for (let i = 0; i < 10_000; i++) fn(i);
  const t0 = performance.now();
  let acc = 0;
  for (let i = 0; i < iters; i++) acc = (acc + fn(i)) | 0;
  const elapsedNs = (performance.now() - t0) * 1e6;
  console.log(`${name}: ${(elapsedNs / iters).toFixed(2)} ns/iter (acc=${acc})`);
}

function hasBadControl(s) {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 0 || c === 10 || c === 13) return true;
  }
  return false;
}

// 1. TokenBucket
const tb = { cap: 1_000_000, rate: 100_000, tokensMilli: 1_000_000_000, lastMs: 0 };
bench("node_token_bucket_check", (i) => {
  const maxMilli = tb.cap * 1000;
  if (i > tb.lastMs) {
    const next = tb.tokensMilli + (i - tb.lastMs) * tb.rate;
    tb.tokensMilli = next > maxMilli ? maxMilli : next;
    tb.lastMs = i;
  }
  if (tb.tokensMilli >= 1000) { tb.tokensMilli -= 1000; return 1; }
  return 0;
});

// 2. HTTP/1.1 GET parse (WITH Host + CRLF + smuggling checks)
const rawGet = "GET /api/v1/courses/blood-101?page=1 HTTP/1.1\r\nHost: api.heme.dev\r\nAccept: application/json\r\nConnection: keep-alive\r\n\r\n";
bench("node_parse_http1_get_checked", () => {
  const idx = rawGet.indexOf("\r\n\r\n");
  if (idx < 0 || idx > 32768) return 0;
  const lines = rawGet.slice(0, idx).split("\r\n");
  const parts = lines[0].split(" ");
  if (parts.length !== 3 || (parts[2] !== "HTTP/1.1" && parts[2] !== "HTTP/1.0")) return 0;
  const target = parts[1];
  if (hasBadControl(target) || target.length > 8192) return 0;
  let hasHost = false, hasCL = false, isChunked = false;
  for (let i = 1; i < lines.length; i++) {
    const c = lines[i].indexOf(":");
    if (c <= 0) return 0;
    const k = lines[i].slice(0, c).toLowerCase();
    const v = lines[i].slice(c + 1).trim();
    if (hasBadControl(v)) return 0;
    if (k === "host") hasHost = true;
    else if (k === "content-length") { if (hasCL) return 0; hasCL = true; }
    else if (k === "transfer-encoding" && v.toLowerCase() === "chunked") isChunked = true;
  }
  if (parts[2] === "HTTP/1.1" && !hasHost) return 0;
  if (hasCL && isChunked) return 0;
  const q = target.indexOf("?");
  return (q >= 0 ? target.slice(0, q) : target).length;
});

// 3. HTTP/1.1 response encode (materialized UTF-8 Buffer + CRLF check)
const body = Buffer.from('{"ok":true,"data":[]}');
bench("node_encode_http1_response_buf", () => {
  const hdrs = [["Content-Type", "application/json"]];
  let head = "HTTP/1.1 200 OK\r\n";
  for (const [k, v] of hdrs) {
    if (hasBadControl(k) || hasBadControl(v)) return 0;
    head += `${k}: ${v}\r\n`;
  }
  head += `Content-Length: ${body.length}\r\nConnection: keep-alive\r\n\r\n`;
  const hbuf = Buffer.from(head);
  return Buffer.concat([hbuf, body]).length;
});

// 4. Case-insensitive HeaderMap set/get (with CRLF check)
bench("node_header_set_get_checked", () => {
  const m = new Map();
  const k1 = "Content-Type", v1 = "application/json";
  const k2 = "X-Request-Id", v2 = "01JABCDEF1234567890";
  if (hasBadControl(v1) || hasBadControl(v2)) return 0;
  m.set(k1.toLowerCase(), v1);
  m.set(k2.toLowerCase(), v2);
  const v = m.get("content-type");
  return v ? v.length : 0;
}, 500_000);

console.log(`node_rss_mib: ${(process.memoryUsage().rss / (1024 * 1024)).toFixed(1)} MiB`);
