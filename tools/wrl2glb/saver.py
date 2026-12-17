import http.server, sys
OUT = sys.argv[1]
class H(http.server.BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header('Access-Control-Allow-Origin','*')
        self.send_header('Access-Control-Allow-Headers','*')
    def do_OPTIONS(self):
        self.send_response(200); self._cors(); self.end_headers()
    def do_POST(self):
        n = int(self.headers.get('Content-Length', 0))
        open(OUT,'wb').write(self.rfile.read(n))
        self.send_response(200); self._cors(); self.end_headers()
        print("SAVED", n, flush=True)
    def log_message(self, *a): pass
http.server.HTTPServer(('127.0.0.1', 8907), H).serve_forever()
