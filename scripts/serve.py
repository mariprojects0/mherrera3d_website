"""Shows the built site (the "out" folder) on this computer only.
Python's own server drops connections when many small files load at once and cannot
send parts of a video, which Safari needs, so this adds both."""
import os, re, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4190


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".webp": "image/webp", ".glb": "model/gltf-binary", ".woff2": "font/woff2"}

    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        fresh = "max-age=31536000, immutable" if "/_next/static/" in self.path else "no-cache"
        self.send_header("Cache-Control", fresh)
        super().end_headers()

    def do_GET(self):
        path = self.translate_path(self.path)
        want = re.match(r"bytes=(\d+)-(\d*)$", self.headers.get("Range", ""))
        if not want or not os.path.isfile(path):
            return super().do_GET()
        size = os.path.getsize(path)
        start, end = int(want[1]), min(int(want[2] or size - 1), size - 1)
        if start > end:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.send_header("Content-Length", "0")
            return self.end_headers()
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Accept-Ranges", "bytes")
        self.end_headers()
        with open(path, "rb") as f:
            f.seek(start)
            left = end - start + 1
            while left > 0 and (chunk := f.read(min(left, 1 << 18))):
                self.wfile.write(chunk)
                left -= len(chunk)

    def handle_one_request(self):
        try:
            super().handle_one_request()
        except (BrokenPipeError, ConnectionResetError):  # the visitor moved on
            self.close_connection = True

    def log_message(self, *a):
        pass


class Server(ThreadingHTTPServer):
    request_queue_size = 256


print(f"http://localhost:{PORT}", flush=True)
Server(("127.0.0.1", PORT), Handler).serve_forever()
