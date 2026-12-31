// Zero-dependency pure-std Rust HTTP/1.1 keep-alive baseline serving the same 3 routes as Blood & Node.
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::thread;

const PAGE: &str = "<!doctype html><html><head><meta charset='utf-8'><title>Uptime Kuma (Rust)</title></head><body style='font-family:sans-serif;background:#09090b;color:#fafafa;padding:48px'><h1>Uptime Kuma — Rust Baseline</h1><p>Status: <strong style='color:#22c55e'>All Systems Operational</strong></p><p><a style='color:#e11d48' href='/api/status'>/api/status</a> &middot; <a style='color:#e11d48' href='/healthz'>/healthz</a></p></body></html>";
const JSON_BODY: &str = r#"{"status":"ok","runtime":"rust-std","monitors":[{"id":1,"name":"API Gateway","state":"up","uptime_pct":100.0},{"id":2,"name":"Auth Service","state":"up","uptime_pct":100.0}]}"#;

fn write_resp(stream: &mut TcpStream, status: &str, ctype: &str, body: &[u8]) -> std::io::Result<()> {
    let hdr = format!(
        "HTTP/1.1 {status}\r\nContent-Type: {ctype}\r\nContent-Length: {}\r\nConnection: keep-alive\r\n\r\n",
        body.len()
    );
    stream.write_all(hdr.as_bytes())?;
    stream.write_all(body)?;
    Ok(())
}

fn handle(mut stream: TcpStream) {
    let _ = stream.set_nodelay(true);
    let mut buf = [0u8; 4096];
    let mut filled = 0usize;
    loop {
        match stream.read(&mut buf[filled..]) {
            Ok(0) | Err(_) => return,
            Ok(n) => filled += n,
        }
        while let Some(end) = buf[..filled].windows(4).position(|w| w == b"\r\n\r\n") {
            let line = std::str::from_utf8(&buf[..end]).unwrap_or("").lines().next().unwrap_or("");
            let mut parts = line.split_whitespace();
            let method = parts.next().unwrap_or("");
            let path = parts.next().unwrap_or("");
            let res = if method != "GET" {
                write_resp(&mut stream, "405 Method Not Allowed", "text/plain; charset=utf-8", b"method not allowed")
            } else if path == "/healthz" {
                write_resp(&mut stream, "200 OK", "text/plain; charset=utf-8", b"ok")
            } else if path == "/api/status" {
                write_resp(&mut stream, "200 OK", "application/json", JSON_BODY.as_bytes())
            } else if path == "/" {
                write_resp(&mut stream, "200 OK", "text/html; charset=utf-8", PAGE.as_bytes())
            } else {
                write_resp(&mut stream, "404 Not Found", "text/plain; charset=utf-8", b"not found")
            };
            if res.is_err() {
                return;
            }
            let consume = end + 4;
            buf.copy_within(consume..filled, 0);
            filled -= consume;
        }
        if filled == buf.len() {
            return;
        }
    }
}

fn main() {
    let listener = TcpListener::bind("127.0.0.1:18082").expect("bind failed");
    for conn in listener.incoming().flatten() {
        thread::spawn(move || handle(conn));
    }
}
