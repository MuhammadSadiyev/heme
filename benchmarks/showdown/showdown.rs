// Reproducible pure-std Rust (rustc -O) benchmark — apples-to-apples with Blood (heme).
// Includes Host requirement, CRLF/NUL validation, and Content-Length / Transfer-Encoding smuggling checks.
use std::collections::HashMap;
use std::hint::black_box;
use std::time::Instant;

#[inline(always)]
fn has_bad_ctrl(s: &[u8]) -> bool {
    s.iter().any(|&b| b == 0 || b == b'\r' || b == b'\n')
}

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
        if self.tokens_milli >= 1000 { self.tokens_milli -= 1000; true } else { false }
    }
}

fn parse_http1_get_checked(raw: &[u8]) -> usize {
    let s = std::str::from_utf8(raw).unwrap();
    let (head, _) = s.split_once("\r\n\r\n").unwrap();
    if head.len() > 32768 { return 0; }
    let mut lines = head.split("\r\n");
    let rl = lines.next().unwrap();
    let mut parts = rl.split(' ');
    let _m = parts.next().unwrap();
    let target = parts.next().unwrap();
    let ver = parts.next().unwrap();
    if ver != "HTTP/1.1" && ver != "HTTP/1.0" { return 0; }
    if has_bad_ctrl(target.as_bytes()) || target.len() > 8192 { return 0; }
    let (mut has_host, mut has_cl, mut is_chunked) = (false, false, false);
    for line in lines {
        let (k, v) = line.split_once(':').unwrap();
        let vt = v.trim();
        if has_bad_ctrl(vt.as_bytes()) { return 0; }
        if k.eq_ignore_ascii_case("host") { has_host = true; }
        else if k.eq_ignore_ascii_case("content-length") { if has_cl { return 0; } has_cl = true; }
        else if k.eq_ignore_ascii_case("transfer-encoding") && vt.eq_ignore_ascii_case("chunked") { is_chunked = true; }
    }
    if ver == "HTTP/1.1" && !has_host { return 0; }
    if has_cl && is_chunked { return 0; }
    target.split('?').next().unwrap().len()
}

fn encode_http1_resp_checked(body: &[u8]) -> Vec<u8> {
    let hdrs = [("Content-Type", "application/json")];
    let mut head = String::from("HTTP/1.1 200 OK\r\n");
    for (k, v) in hdrs {
        if has_bad_ctrl(k.as_bytes()) || has_bad_ctrl(v.as_bytes()) { return Vec::new(); }
        head.push_str(k); head.push_str(": "); head.push_str(v); head.push_str("\r\n");
    }
    head.push_str(&format!("Content-Length: {}\r\nConnection: keep-alive\r\n\r\n", body.len()));
    let mut out = Vec::with_capacity(head.len() + body.len());
    out.extend_from_slice(head.as_bytes());
    out.extend_from_slice(body);
    out
}

fn main() {
    let iters = 1_000_000u64;

    let mut tb = TokenBucket { cap: 1_000_000, rate: 100_000, tokens_milli: 1_000_000_000, last_ms: 0 };
    let t0 = Instant::now();
    let mut acc = 0u64;
    for i in 0..iters { if tb.check(black_box(i)) { acc += 1; } }
    println!("rust_token_bucket_check: {:.2} ns/iter", t0.elapsed().as_nanos() as f64 / iters as f64);
    black_box(acc);

    let raw = b"GET /api/v1/courses/blood-101?page=1 HTTP/1.1\r\nHost: api.heme.dev\r\nAccept: application/json\r\nConnection: keep-alive\r\n\r\n";
    let t1 = Instant::now();
    let mut acc1 = 0u64;
    for _ in 0..iters { acc1 += parse_http1_get_checked(black_box(raw)) as u64; }
    println!("rust_parse_http1_get_checked: {:.2} ns/iter", t1.elapsed().as_nanos() as f64 / iters as f64);
    black_box(acc1);

    let body = br#"{"ok":true,"data":[]}"#;
    let t2 = Instant::now();
    let mut acc2 = 0u64;
    for _ in 0..iters { acc2 += encode_http1_resp_checked(black_box(body)).len() as u64; }
    println!("rust_encode_http1_response_checked: {:.2} ns/iter", t2.elapsed().as_nanos() as f64 / iters as f64);
    black_box(acc2);

    let t3 = Instant::now();
    let mut acc3 = 0u64;
    for _ in 0..500_000u64 {
        let (k1, v1) = ("Content-Type", "application/json");
        let (k2, v2) = ("X-Request-Id", "01JABCDEF1234567890");
        if has_bad_ctrl(v1.as_bytes()) || has_bad_ctrl(v2.as_bytes()) { continue; }
        let mut m: HashMap<String, String> = HashMap::new();
        m.insert(k1.to_ascii_lowercase(), v1.to_string());
        m.insert(k2.to_ascii_lowercase(), v2.to_string());
        if let Some(v) = m.get(black_box("content-type")) { acc3 += v.len() as u64; }
    }
    println!("rust_header_set_get_checked: {:.2} ns/iter", t3.elapsed().as_nanos() as f64 / 500_000.0);
    black_box(acc3);
}
