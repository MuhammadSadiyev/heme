// Reproducible pure-std Rust (rustc -O) benchmark matching heme/middleware, http_core, and adapter_http.
use std::collections::HashMap;
use std::hint::black_box;
use std::time::Instant;

struct TokenBucket {
    cap: u64,
    rate: u64,
    tokens_milli: u64,
    last_ms: u64,
}
impl TokenBucket {
    fn check(&mut self, now_ms: u64) -> bool {
        let max_milli = self.cap.saturating_mul(1000);
        if now_ms > self.last_ms {
            let added = (now_ms - self.last_ms).saturating_mul(self.rate);
            self.tokens_milli = self.tokens_milli.saturating_add(added).min(max_milli);
            self.last_ms = now_ms;
        }
        if self.tokens_milli >= 1000 {
            self.tokens_milli -= 1000;
            true
        } else {
            false
        }
    }
}

fn parse_http1_get(raw: &[u8]) -> usize {
    let s = std::str::from_utf8(raw).unwrap();
    let (head, _) = s.split_once("\r\n\r\n").unwrap();
    let mut lines = head.split("\r\n");
    let rl = lines.next().unwrap();
    let mut parts = rl.split(' ');
    let _m = parts.next().unwrap();
    let target = parts.next().unwrap();
    let _v = parts.next().unwrap();
    let path = target.split('?').next().unwrap();
    path.len() + lines.count()
}

fn encode_http1_resp(body: &[u8]) -> Vec<u8> {
    let head = format!(
        "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: keep-alive\r\n\r\n",
        body.len()
    );
    let mut out = Vec::with_capacity(head.len() + body.len());
    out.extend_from_slice(head.as_bytes());
    out.extend_from_slice(body);
    out
}

fn main() {
    let iters = 1_000_000u64;

    let mut tb = TokenBucket {
        cap: 1_000_000,
        rate: 100_000,
        tokens_milli: 1_000_000_000,
        last_ms: 0,
    };
    let t0 = Instant::now();
    let mut acc = 0u64;
    for i in 0..iters {
        if tb.check(black_box(i)) { acc += 1; }
    }
    println!("rust_token_bucket_check: {:.2} ns/iter", t0.elapsed().as_nanos() as f64 / iters as f64);
    black_box(acc);

    let raw = b"GET /api/v1/courses/blood-101?page=1 HTTP/1.1\r\nHost: api.heme.dev\r\nAccept: application/json\r\nConnection: keep-alive\r\n\r\n";
    let t1 = Instant::now();
    let mut acc1 = 0u64;
    for _ in 0..iters { acc1 += parse_http1_get(black_box(raw)) as u64; }
    println!("rust_parse_http1_get: {:.2} ns/iter", t1.elapsed().as_nanos() as f64 / iters as f64);
    black_box(acc1);

    let body = br#"{"ok":true,"data":[]}"#;
    let t2 = Instant::now();
    let mut acc2 = 0u64;
    for _ in 0..iters { acc2 += encode_http1_resp(black_box(body)).len() as u64; }
    println!("rust_encode_http1_response: {:.2} ns/iter", t2.elapsed().as_nanos() as f64 / iters as f64);
    black_box(acc2);

    let t3 = Instant::now();
    let mut acc3 = 0u64;
    for _ in 0..500_000u64 {
        let mut m: HashMap<String, String> = HashMap::new();
        m.insert("content-type".to_string(), "application/json".to_string());
        m.insert("x-request-id".to_string(), "01JABCDEF1234567890".to_string());
        if let Some(v) = m.get(black_box("content-type")) { acc3 += v.len() as u64; }
    }
    println!("rust_header_set_get: {:.2} ns/iter", t3.elapsed().as_nanos() as f64 / 500_000.0);
    black_box(acc3);
}
