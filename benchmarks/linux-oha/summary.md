## Linux `oha` Cross-Framework `/healthz` Shootout

- Runner: `Linux 7.0.0-1024-azure #25-Ubuntu SMP PREEMPT Wed Dec  2 14:21:04 UTC 2026 x86_64` (`4` vCPUs)
- Load: `oha -z 10s -c 64 --no-tui --json` (after 2s warmup)
- Endpoint: `GET /healthz` returning `{"status":"ok","service":"heme v1.1 Live API","version":"1.1.0"}`
- Note: `heme` includes `HemeRuntime.finalize` security headers + request duration metrics; Axum/Fastify/FastAPI/Django are minimal baseline apps.

| Framework | Concurrency model | req/s | p50 (ms) | p95 (ms) | p99 (ms) | OK % | RSS (MiB) | Binary (MiB) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| heme (v2/core_live, Blood 0.0.30) | native, security headers + metrics middleware | 144,569.7 | 0.41 | 0.68 | 0.77 | 100.00% | 2.67 | 0.66 |
| Axum (Rust, current_thread) | native, 1 tokio thread, no extra middleware | 119,779.5 | 0.47 | 0.87 | 1.07 | 100.00% | 4.33 | 1.82 |
| Axum (Rust, multi_thread) | native, all cores tokio, no extra middleware | 153,556.1 | 0.39 | 0.66 | 0.90 | 100.00% | 4.94 | 1.82 |
| Fastify (Node.js 22) | 1 event loop, default headers | 44,868.2 | 1.50 | 1.85 | 2.06 | 100.00% | 94.25 | runtime |
| FastAPI (Uvicorn, 1 worker) | 1 async worker, Python 3.12 | 2,627.9 | 23.65 | 30.28 | 40.14 | 100.00% | 50.69 | runtime |
| Django (Gunicorn sync, 4 workers) | 4 sync WSGI workers, MIDDLEWARE=[] | 6,843.3 | 9.21 | 10.20 | 13.16 | 100.00% | 181.97 | runtime |
| PHP built-in CLI (NOT Laravel/FPM) | single-process php -S dev server | 15,016.6 | 3.85 | 5.54 | 5.67 | 100.00% | 64.48 | runtime |
