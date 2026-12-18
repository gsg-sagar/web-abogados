# -*- coding: utf-8 -*-
"""Servidor local para ver la web tal como se verá publicada.
Uso: doble clic en 1-VER-WEB-LOCAL.bat, o bien:  python _HERRAMIENTAS/servidor_local.py
Se cierra con Ctrl+C o cerrando la ventana. No se sube a internet."""
import http.server, json, os, sys, threading, webbrowser
from urllib.parse import unquote, urlsplit

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # carpeta de la web (una por encima de _HERRAMIENTAS)
PUERTO = int(sys.argv[1]) if len(sys.argv) > 1 else 8010

# Aplica las mismas redirecciones que vercel.json
REDIR = {}
try:
    with open(os.path.join(RAIZ, "vercel.json"), encoding="utf-8") as f:
        for r in json.load(f).get("redirects", []):
            if ":" not in r["source"]:
                REDIR[unquote(r["source"])] = r["destination"]
except (OSError, ValueError) as e:
    print("Aviso: no se pudo leer vercel.json:", e)


class Web(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".webp": "image/webp",
                      ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8"}

    def __init__(self, *a, **k):
        super().__init__(*a, directory=RAIZ, **k)

    def _redirige(self):
        ruta = unquote(urlsplit(self.path).path)
        destino = REDIR.get(ruta)
        if destino and destino != ruta:
            self.send_response(308)
            self.send_header("Location", destino)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return True
        return False

    def do_GET(self):
        if not self._redirige():
            super().do_GET()

    def do_HEAD(self):
        if not self._redirige():
            super().do_HEAD()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_error(self, code, message=None, explain=None):
        pagina = os.path.join(RAIZ, "404.html")
        if code == 404 and os.path.exists(pagina):
            with open(pagina, "rb") as f:
                cuerpo = f.read()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(cuerpo)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(cuerpo)
            return
        super().send_error(code, message, explain)


if __name__ == "__main__":
    servidor = None
    for p in range(PUERTO, PUERTO + 10):
        try:
            servidor = http.server.ThreadingHTTPServer(("127.0.0.1", p), Web)
            break
        except OSError:
            print("Puerto", p, "ocupado, probando el siguiente...")
    if servidor is None:
        sys.exit("No hay puertos libres.")
    url = "http://localhost:%d/" % servidor.server_address[1]
    print("\n  Web en marcha:", url, "\n  Para pararla, cierre esta ventana o pulse Ctrl+C.\n")
    if os.environ.get("SIN_NAVEGADOR") is None:
        threading.Timer(0.8, webbrowser.open, [url]).start()
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        print("Servidor parado.")
