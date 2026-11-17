import http.server
import socketserver
import os
import sys

PORT = int(os.environ.get("PORT", 4173))
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))

class PortfolioHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def guess_type(self, path):
        ext = os.path.splitext(path)[1].lower()
        custom_types = {
            '.glb': 'model/gltf-binary',
            '.stl': 'model/stl',
            '.step': 'application/step',
            '.stp': 'application/step',
            '.x_t': 'application/octet-stream',
            '.mjs': 'text/javascript; charset=utf-8',
            '.js': 'text/javascript; charset=utf-8',
            '.css': 'text/css; charset=utf-8',
            '.html': 'text/html; charset=utf-8',
            '.svg': 'image/svg+xml',
            '.png': 'image/png',
            '.webp': 'image/webp',
            '.pdf': 'application/pdf',
            '.mp4': 'video/mp4',
            '.zip': 'application/zip',
        }
        if ext in custom_types:
            return custom_types[ext]
        return super().guess_type(path)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

if __name__ == '__main__':
    os.chdir(ROOT)
    with socketserver.TCPServer(('127.0.0.1', PORT), PortfolioHandler) as httpd:
        print(f"Portfolio preview: http://127.0.0.1:{PORT}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
            sys.exit(0)
