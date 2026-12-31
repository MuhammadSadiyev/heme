// Apples-to-apples Node.js baseline serving the exact same 3 routes as `main.blood`.
import http from "node:http";

const PORT = 18081;
const PAGE = "<!doctype html><html><head><meta charset='utf-8'><title>Uptime Kuma (Node.js)</title></head><body style='font-family:sans-serif;background:#09090b;color:#fafafa;padding:48px'><h1>Uptime Kuma — Node.js Baseline</h1><p>Status: <strong style='color:#22c55e'>All Systems Operational</strong></p><p><a style='color:#e11d48' href='/api/status'>/api/status</a> &middot; <a style='color:#e11d48' href='/healthz'>/healthz</a></p></body></html>";
const JSON_BODY = '{"status":"ok","runtime":"node-v24","monitors":[{"id":1,"name":"API Gateway","state":"up","uptime_pct":100.0},{"id":2,"name":"Auth Service","state":"up","uptime_pct":100.0}]}';

const server = http.createServer((req, res) => {
  if (req.method !== "GET") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("method not allowed");
    return;
  }
  if (req.url === "/healthz") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("ok");
  } else if (req.url === "/api/status") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON_BODY);
  } else if (req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(PAGE);
  } else {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("not found");
  }
});

server.listen(PORT, "127.0.0.1");
