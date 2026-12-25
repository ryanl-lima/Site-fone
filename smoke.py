import http.server,threading,functools,wave,struct,math
from playwright.sync_api import sync_playwright
w=wave.open('/tmp/t.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(8000)
w.writeframes(b''.join(struct.pack('<h',int(8000*math.sin(i/3))) for i in range(40000)));w.close()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(Q,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':360,'height':740});errs=[]
    g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:m.type=='error' and errs.append(m.text))
    g.goto('http://127.0.0.1:8765/')
    for h in ['painel','eq','player','device','diag','config']:
        g.click(f'nav a[href="#{h}"]');g.wait_for_timeout(250);print(h,g.is_visible('#'+h),'overflow',g.evaluate('document.documentElement.scrollWidth>innerWidth'))
        g.screenshot(path=f'/tmp/{h}.png')
    g.goto('http://127.0.0.1:8765/#player');g.set_input_files('#file','/tmp/t.wav');g.click('#play');g.wait_for_timeout(900)
    print('tocou',g.evaluate('audio.currentTime>0'),g.inner_text('#play'))
    print('volume do elemento',g.evaluate('audio.volume'));g.eval_on_selector('#bal','e=>{e.value=-100;e.dispatchEvent(new Event("input"))}')
    g.click('#play');print('pausou',g.evaluate('audio.paused'))
    g.click('#fwd');g.click('#back');g.click('#next');g.click('#prev');g.click('#repeat');print(g.inner_text('#repeat'))
    g.goto('http://127.0.0.1:8765/#eq')
    for n in ['Normal','Bass Boost','Deep Bass','Música','Voz','Treble Boost','Personalizado']:g.select_option('#preset',n)
    g.select_option('#preset','Bass Boost');g.click('#on');g.click('#on');g.click('#reset');print('reset',g.input_value('#preset'))
    g.goto('http://127.0.0.1:8765/#diag');g.click('#run');g.click('#tone');g.click('#toneL');g.click('#toneR');print(g.inner_text('#checks'))
    print('erros',errs);b.close()
