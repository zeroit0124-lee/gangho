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
  assert page.locator('.formRow').count()==17
  assert page.locator('.formRows').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  assert page.locator('.commonStrip button').count()==7
  page.locator('.commonStrip button[data-form=iyc]').click()
  page.locator('.eqAct').click()
  page.locator('.eqSlot').first.click()
  page.locator('.eqChip',has_text='암기').click()
  assert page.locator('.firstStrip button').count()==10
  page.locator('.eqChip',has_text='전체').click()
  assert page.locator('.firstStrip button').count()==56
  page.locator('button[data-form=mh]').click()
  page.locator('.eqAct').click()
  assert page.evaluate('__t.DISC.load().list.at(-1).eq.cs.join()')=='mh,iyc,,,'
  page.reload()
  assert page.evaluate('__t.DISC.load().list.at(-1).eq.cs.join()')=='mh,iyc,,,'
  # 오른쪽 위 ✕: 다른 무공을 골라 놓아도 장착은 바뀌지 않고 상태창으로 돌아간다
  page.evaluate("()=>{show('#mwM',true);mwSel={k:'q',id:DISC.load().list.at(-1).id};mwOpen('st');}")
  # 칸을 골라도 위 칸이 작아지지 않고, 고른 칸이 늘 보인다
  if h>w:
   wide=page.evaluate("()=>document.querySelector('#mwBody .eqGrid').clientWidth")
   size=set()
   for i in range(12):
    page.evaluate("n=>{eqSlot=n;eqSel=undefined;mwRender();}",i)
    r=page.evaluate("""n=>{const g=document.querySelector('#mwBody .eqGrid'),s=g.children[n],b=s.getBoundingClientRect(),p=document.querySelector('#mwBody').getBoundingClientRect(),c=document.querySelector('#mwBody .dual').getBoundingClientRect(),m=document.querySelector('#mwBody .mwCard').getBoundingClientRect();return{w:Math.round(b.width),sel:s.classList.contains('sel'),top:b.top>=p.top,bot:document.querySelector('.eqInfo').getBoundingClientRect().bottom<=p.bottom+1,full:Math.abs(m.width-c.width)<2};}""",i)
    assert r['sel'] and r['top'] and r['bot'] and r['full'],(i,r);size.add(r['w'])
   assert len(size)==1 and size.pop()*5>wide*.9,(size,wide)
   page.evaluate("()=>{eqSlot=null;mwRender();}")
  for i in [0,1,6,8]:
   page.locator('.eqSlot').nth(i).click()
   x=page.locator('.pickX');assert x.count()==1
   if i<8:page.locator('.eqCand:not(.on):not(.no)').last.click()
   a,c=x.bounding_box(),page.locator('.eqList').bounding_box();assert a['width']>=44 and a['height']>=44 and abs(a['x']+a['width']-c['x']-c['width'])<6 and abs(a['y']-c['y'])<6,(a,c)
   x.click();assert page.locator('.eqList').count()==0 and page.locator('.eqSlot').count()==12
   assert page.evaluate('__t.DISC.load().list.at(-1).eq.cs.join()')=='mh,iyc,,,'
  assert not errors,errors
  print(w,'PASS',flush=True)
 b.close()
s.shutdown()
