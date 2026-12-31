// Reproducible Node.js v24 benchmark matching heme/middleware, http_core, and adapter_http.
import { performance } from "node:perf_hooks";

const ITERS = 1_000_000;

function bench(name, fn, iters = ITERS) {
  // Warmup
  for (let i = 0; i < 10_000; i++) fn(i);
  const t0 = performance.now();
  let acc = 0;
  for (let i = 0; i < iters; i++) acc = (acc + fn(i)) | 0;
  const elapsedNs = (performance.now() - t0) * 1e6;
  const nsPerIter = elapsedNs / iters;
  console.log(`${name}: ${nsPerIter.toFixed(2)} ns/iter (acc=${acc})`);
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
  if (tb.tokensMilli >= 1000) {
    tb.tokensMilli -= 1000;
    return 1;
  }
  return 0;
});

// 2. HTTP/1.1 GET parse
const rawGet = "GET /api/v1/courses/blood-101?page=1 HTTP/1.1\r\nHost: api.heme.dev\r\nAccept: application/json\r\nConnection: keep-alive\r\n\r\n";
bench("node_parse_http1_get", () => {
  const idx = rawGet.indexOf("\r\n\r\n");
  const head = rawGet.slice(0, idx);
  const lines = head.split("\r\n");
  const parts = lines[0].split(" ");
  const target = parts[1];
  const q = target.indexOf("?");
  const path = q >= 0 ? target.slice(0, q) : target;
  return path.length + lines.length;
});

// 3. HTTP/1.1 response encode
const body = '{"ok":true,"data":[]}';
bench("node_encode_http1_response", () => {
  const head = `HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: ${body.length}\r\nConnection: keep-alive\r\n\r\n`;
  return (head + body).length;
});

// 4. Case-insensitive HeaderMap set/get
bench("node_header_set_get", () => {
  const m = new Map();
  m.set("content-type", "application/json");
  m.set("x-request-id", "01JABCDEF1234567890");
  const v = m.get("content-type");
  return v ? v.length : 0;
}, 500_000);

const rssMiB = process.memoryUsage().rss / (1024 * 1024);
console.log(`node_rss_mib: ${rssMiB.toFixed(1)} MiB`);
