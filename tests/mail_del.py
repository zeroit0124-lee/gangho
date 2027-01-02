"""우편 삭제: 받은 우편만 하나씩 또는 한꺼번에 지운다. 안 받은 우편은 남고, 지워도 받은 재화는 그대로다."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        for w,h in [(393,760),(844,390)]:
            g=b.new_context(bypass_csp=True,viewport=dict(width=w,height=h)).new_page();g.set_default_timeout(9000);er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(f'http://127.0.0.1:{sv.server_port}/dev/?test=1',timeout=90000);g.evaluate(SETUP)
            g.evaluate("()=>{show('#start',false);show('#lobby',true);SECT.load().mail=[];store.set('gh-geum','0');for(let i=0;i<5;i++)mailSend({src:'gift',title:'선물 '+i,r:{geum:10}});for(let i=0;i<3;i++)mailTake(mailList()[i].id);mailOpen();const S=SECT.load();S.mail=S.mail.filter(m=>m.title.startsWith('선물 '));store.set('gh-geum','30');mailRender();}")
            m=g.locator('#mlM');ids=lambda:g.evaluate("()=>mailList().map(m=>m.title+(m.got?'*':''))");assert m.locator('.mlRow .mlDel').count()==3 and m.locator('.mlClr').inner_text()=='받은 우편 3통 모두 삭제'
            g.screenshot(path=f'/tmp/w/ui/mail_{w}.png');c=m.locator('.mlClr').bounding_box();assert c['y']+c['height']<=h and c['x']+c['width']<=w
            m.locator('.mlRow',has_text='선물 1').locator('.mlDel').click();assert ids()==['선물 0*','선물 2*','선물 3','선물 4'],ids()
            m.locator('.mlClr').click();assert ids()==['선물 3','선물 4'] and m.locator('.mlClr').count()==0 and g.evaluate("()=>[ACC.geum,mailDel(null),mailDel(mailList()[0].id),mailList().length,JSON.parse(store.get('gh-sect2')).mail.length]")==[30,0,0,2,2]
            m.get_by_text('모두 받기').click();m.locator('.mlClr').click();assert ids()==[] and '우편이 없습니다' in m.inner_text() and g.evaluate('()=>ACC.geum')==50
            assert not er,er[:2];print('mail_del',w,'PASS');g.context.close()
        b.close()
