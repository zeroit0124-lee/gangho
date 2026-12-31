"""Run from repository root with Playwright and Chromium."""
import threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from shutil import which
s=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 for w,h in [(390,844),(1280,720)]:
  page=b.new_page(viewport={'width':w,'height':h})
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route("**/*",lambda r:r.continue_() if "127.0.0.1" in r.request.url else r.abort())
  page.goto(f'http://127.0.0.1:{s.server_port}/dev/?test=1')
  page.set_default_timeout(5000)
  page.evaluate("""async()=>{const t=__t,D=t.DISC.load(),q=t.rcNew(D,'cheon');q.lv=50;q.eq=t.newEq('sword');q.pf={};D.list.push(q);for(const id of ['sj','mh','iyc','gt','tsap','sx'])D.own[id]=1;t.uiTest('member')}""")
  page.locator('.mwTab',has_text='제자목록').click()
  page.locator('.mwRow').first.click()
  page.locator('.eqSlot').nth(1).click()
  assert page.locator('.formRow').count()==9
  assert page.locator('.formRows').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  assert page.locator('.commonStrip button').count()==7
  page.locator('.commonStrip button[data-form=iyc]').click()
  page.locator('.eqAct').click()
  page.locator('.eqSlot').first.click()
  page.locator('.eqChip',has_text='암기').click()
  assert page.locator('.firstStrip button').count()==6
  page.locator('.eqChip',has_text='전체').click()
  assert page.locator('.firstStrip button').count()==15
  page.locator('button[data-form=mh]').click()
  page.locator('.eqAct').click()
  assert page.evaluate('__t.DISC.load().list.at(-1).eq.cs.join()')=='mh,iyc,,,'
  page.reload()
  assert page.evaluate('__t.DISC.load().list.at(-1).eq.cs.join()')=='mh,iyc,,,'
  # 오른쪽 위 ✕: 다른 무공을 골라 놓아도 장착은 바뀌지 않고 상태창으로 돌아간다
  page.evaluate("()=>{show('#mwM',true);mwSel={k:'q',id:DISC.load().list.at(-1).id};mwOpen('st');}")
  for i in [0,1,6,8]:
   page.locator('.eqSlot').nth(i).click()
   x=page.locator('.pickX');assert x.count()==1
   if i<8:page.locator('.eqCand:not(.on):not(.no)').last.click()
   a,c=x.bounding_box(),page.locator('.eqList').bounding_box();assert a['width']>=44 and a['height']>=44 and abs(a['x']+a['width']-c['x']-c['width'])<6 and abs(a['y']-c['y'])<6,(a,c)
   x.click();assert page.locator('.eqList').count()==0 and page.locator('.eqSlot').count()==15
   assert page.evaluate('__t.DISC.load().list.at(-1).eq.cs.join()')=='mh,iyc,,,'
  assert not errors,errors
  print(w,'PASS',flush=True)
 b.close()
s.shutdown()
