// Reproducible live HTTP/1.1 keep-alive race:
// Blood (`18080`) vs Node.js (`18081`) vs pure-std Rust (`18082`).
import http from "node:http";
import { performance } from "node:perf_hooks";

async function benchServer(label, port, path = "/api/status", total = 20_000, concurrency = 32) {
  const agent = new http.Agent({ keepAlive: true, maxSockets: concurrency });
  const lats = [];

  function one() {
    return new Promise((resolve, reject) => {
      const s = performance.now();
      const req = http.request({ host: "127.0.0.1", port, path, agent }, (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`${label}: unexpected status ${res.statusCode}`));
          return;
        }
        let bodyBytes = 0;
        res.on("data", (chunk) => { bodyBytes += chunk.length; });
        res.on("end", () => {
          if (bodyBytes === 0) {
            reject(new Error(`${label}: empty response body`));
            return;
          }
          lats.push(performance.now() - s);
          resolve();
        });
      });
      req.on("error", reject);
      req.end();
    });
  }

  for (let i = 0; i < 500; i++) await one();
  lats.length = 0;

  let done = 0;
  const t0 = performance.now();
  async function worker() {
    while (done < total) {
      done++;
      await one();
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  const elapsedSec = (performance.now() - t0) / 1000;
  agent.destroy();

  lats.sort((a, b) => a - b);
  const p50 = lats[Math.floor(lats.length * 0.5)];
  const p95 = lats[Math.floor(lats.length * 0.95)];
  const rps = Math.round(total / elapsedSec);
  console.log(`${label}: ${rps.toLocaleString()} req/s | p50=${p50.toFixed(2)} ms | p95=${p95.toFixed(2)} ms | (${total} ok 200s in ${elapsedSec.toFixed(2)}s)`);
}

const target = process.argv[2];
if (target === "blood") await benchServer("Blood (18080)", 18080);
else if (target === "node") await benchServer("Node  (18081)", 18081);
else if (target === "rust") await benchServer("Rust  (18082)", 18082);
else {
  await benchServer("Blood (18080)", 18080);
  await benchServer("Node  (18081)", 18081);
  await benchServer("Rust  (18082)", 18082);
}
