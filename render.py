from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess,base64,threading
from http.server import BaseHTTPRequestHandler,HTTPServer
class Frames(BaseHTTPRequestHandler):
 protocol_version='HTTP/1.1'
 def log_message(self,*args):pass
 def do_GET(self):
  name=self.path[1:]
  if name not in ['film.html','style.css','blue.png','500.woff2','700.woff2','film-italic.woff2']:
   return self.send_error(404)
  self.send_response(200)
  self.send_header('Content-Length',str(Path(name).stat().st_size))
  self.send_header('Content-Type',{'html':'text/html','css':'text/css','png':'image/png','woff2':'font/woff2'}[name.split('.')[-1]])
  self.end_headers()
  self.wfile.write(Path(name).read_bytes())
 def do_POST(self):
  if self.headers.get('Origin')!=origin:return self.send_error(403)
  proc.stdin.write(self.rfile.read(int(self.headers['Content-Length'])))
  self.send_response(200)
  self.send_header('Content-Length','2')
  self.end_headers()
  self.wfile.write(b'ok')
server=HTTPServer(('127.0.0.1',0),Frames)
origin='http://127.0.0.1:'+str(server.server_port)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 page=b.new_page()
 page.on("requestfailed",lambda r: print(r.failure,flush=True))
 page.goto(origin+'/film.html')
 page.evaluate("""async()=>{await document.fonts.load('italic 400 80px "Orbit Newsreader"');await document.fonts.load('700 40px Satoshi');await document.fonts.load('500 40px Satoshi');await logo.decode()}""")
 page.evaluate('el.width=3840;el.height=2160')
 Path('Vega-Poster.jpg').write_bytes(base64.b64decode(page.evaluate("()=>{frame(3.52);return el.toDataURL('image/jpeg',.97).split(',')[1]}")))
 proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','60','-i','-','-pix_fmt','yuv420p','-c:v','h264_nvenc','-preset','p4','-cq','16','-b:v','0','-movflags','+faststart','Vega-Silent-4K.mp4'],stdin=subprocess.PIPE)
 for j in range(0,2406,120):
  page.evaluate("""async start=>{
   for(let i=start;i<Math.min(2406,start+120);i++){
    frame(i/60)
    const image=await new Promise(done=>el.toBlob(done,'image/jpeg',.965))
    const res=await fetch('/frame',{method:'POST',body:image});await res.text()
   }
  }""",j)
  print(j,flush=True)
 proc.stdin.close()
 assert proc.wait()==0
 b.close()
server.shutdown()
