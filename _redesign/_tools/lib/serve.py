# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Shows a built site on this computer, packed the way GitHub Pages packs it. Nothing is sent to Google Analytics from here."""
import functools
import gzip
import http.server
import mimetypes
import os
import re
import socket
import threading

PACK = (".html", ".js", ".mjs", ".css", ".json", ".svg", ".txt", ".xml")
ANALYTICS = re.compile(rb"https://www\.googletagmanager\.com/[^\"' <]+")
mimetypes.add_type("text/javascript", ".mjs")
mimetypes.add_type("font/woff2", ".woff2")


@functools.lru_cache(maxsize=4000)
def body(path, stamp):
    """A file as it goes over the wire: (bytes, are they packed)."""
    with open(path, "rb") as f:
        data = f.read()
    if path.endswith(".html"):
        data = ANALYTICS.sub(b"data:text/javascript,", data)
    return (gzip.compress(data, 6), True) if path.endswith(PACK) else (data, False)


class Handler(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    site = ""

    def find(self, path):
        """The file for an address, or None."""
        at = os.path.normpath(self.site + path.split("?")[0].split("#")[0])
        if not (at + "/").startswith(self.site + "/"):
            return None
        for file in (at, at + "/index.html", at + ".html"):
            if os.path.isfile(file):
                return file
        return None

    def do_GET(self):
        file = self.find(self.path)
        if file is None:
            return self.answer(404, *body(self.site + "/404.html", 0), "text/html")
        kind = mimetypes.guess_type(file)[0] or "application/octet-stream"
        self.answer(200, *self.wrap(file, *body(file, os.stat(file).st_mtime_ns)), kind)

    def wrap(self, file, data, packed):
        """A place for others to add something to a page (see timing.py)."""
        return data, packed

    def answer(self, status, data, packed=False, kind="application/json"):
        self.send_response(status)
        self.send_header("Content-Type", kind + ("; charset=utf-8" if kind.startswith("text/") else ""))
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        if packed:
            self.send_header("Content-Encoding", "gzip")
        self.end_headers()
        try:
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError):  # the page was closed while it was still loading
            pass

    def log_message(self, *_):
        pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True

    def handle_error(self, *_):  # a browser that hangs up is no news
        pass


def start(site, handler=Handler, wifi=False, port=0):
    """Serves a folder in the background and gives back the server; its address is server.url."""
    mine = type("Site", (handler,), {"site": os.path.abspath(site)})
    host = "0.0.0.0" if wifi else "127.0.0.1"
    try:
        server = Server((host, port), mine)
    except OSError:  # that port is taken: any free one will do
        server = Server((host, 0), mine)
    server.url = f"http://localhost:{server.server_port}"
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def wifi_address(server):
    """The address a phone on the same wifi can open, or None when this computer is on no network."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("10.255.255.255", 1))  # sends nothing; it only makes the system pick its own address
            return f"http://{s.getsockname()[0]}:{server.server_port}"
        except OSError:
            return None
