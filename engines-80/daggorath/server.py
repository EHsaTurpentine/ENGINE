import http.server, socketserver, sys, os, webbrowser, threading
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PORT = 8080
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".wasm": "application/wasm", ".js": "text/javascript"}
    def end_headers(self):
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
for p in range(PORT, PORT + 20):
    try:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", p), H); break
    except OSError: continue
url = "http://localhost:%d/index.html" % p
print("Dungeons of Daggorath is running at", url)
print("Leave this window open while you play. Close it to stop.")
if "--no-browser" not in sys.argv:
    threading.Timer(0.8, lambda: webbrowser.open(url)).start()
srv.serve_forever()
