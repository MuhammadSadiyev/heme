# `heme/sse_ws`

Pure Blood **WHATWG SSE (`text/event-stream`)** & **RFC 6455 WebSocket handshake/framing** (`caps: []`, Wasm-ready: `sse_ws.wasm` = `34,448 B`).

- Multi-line `data:` framing & CRLF/LF field injection rejection.
- Official RFC 6455 §1.3 `Sec-WebSocket-Accept` vector & §5.7 masked client frame verified (`4/4` tests, `0 lint`).
