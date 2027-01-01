from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import unquote,urlsplit
from pathlib import Path
class Public(SimpleHTTPRequestHandler):
    def list_directory(self,path): self.send_error(404)
    def send_head(self):
        path=unquote(urlsplit(self.path).path)
        if '\\' in path or any(s.startswith('.') for s in path.split('/')) or (path not in ('/','/index.html') and path.split('/')[1] not in ('web','editors','library')):
            self.send_error(404)
            return
        return super().send_head()
if __name__=='__main__':
    assert Path('web/view.html').exists()
    ThreadingHTTPServer(('127.0.0.1',8769),Public).serve_forever()
