# `heme/queue`

Pure Blood deterministic **background job queue** (`caps: []`, Wasm-ready: `queue.wasm` = `2,211 B`).

- Priority ordering, delayed `run_at_secs`, lease/visibility timeout expiry reclaim.
- Exponential backoff retry (`backoff_delay_secs`), idempotency key dedup, dead-letter queue (`JobStatus.DeadLetter`).
