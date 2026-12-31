"""장비 강화: 재료 표, 등급·철방 한계, 실패 보정, 분해 반환, 장착 장비, 저장, 화면."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

RULES=r"""()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),B=bagOf(),gold=()=>+store.get('gh-gold')||0,fill=()=>{Object.assign(B.mat,{ore:5000,hy:500,jung:500});store.set('gh-gold','9999999');};
  S.ver=3;S.founded=1;S.b.arm=1;S.lv.arm=30;S.lv.main=30;D.list.length=0;const q=__t.rcNew(D,'gi');q.lv=30;q.tal=null;q.eq.cs=[...SETS.mh.slice(1),null,null];D.list.push(q);B.it.length=0;
  const put=(p,g,x)=>{const it={t:'eq',p,g,en:0,...x};bagPut(B,it);return B.it.at(-1);};
  // 표: 확률·재료, 실패하면 재료만 사라지고 10%p 오른다
  const it=put('w',2,{w:'sword',v:20});fill();ok([0,1,2,3,4,5,6,7,8,9].map(n=>Math.round(enhRate({...it,en:n})*100)).join()==='100,100,100,90,80,70,60,50,40,30','rates');
  for(let n=0;n<10;n++){const m={...B.mat},g=gold(),r=EN_T[n],o=enhDo(it.u,()=>0);ok(o.ok&&it.en===n+1&&m.ore-B.mat.ore===r[1]&&g-gold()===r[2]&&m.hy-B.mat.hy===r[3]&&m.jung-B.mat.jung===r[4],'step '+n);}
  ok(eqVal(it)===35&&enhDo(it.u,()=>0)===null&&enhBlock(it.u)==='명품 최대 강화','ten');
  const b=put('w',2,{w:'sword',v:20,en:9});fill();for(const want of [.4,.5,.6]){const h=B.mat.hy;ok(!enhDo(b.u,()=>.999).ok&&b.en===9&&Math.abs(enhRate(b)-want)<1e-9&&B.mat.hy===h-6,'pity '+want);}ok(enhDo(b.u,()=>.59).ok&&b.en===10&&b.ef===undefined,'reset');
  // 한계: 하급 3, 중급 6, 철방 레벨
  const lo=put('a',0,{v:5}),mid=put('c',1,{v:7,op:{k:'dmg'}});for(let i=0;i<9;i++){enhDo(lo.u,()=>0);enhDo(mid.u,()=>0);}ok(lo.en===3&&mid.en===6&&eqVal(lo)===6.5&&eqVal(mid)===10,'grade cap');
  const c=put('w',2,{w:'dagger',v:19});S.lv.arm=1;for(let i=0;i<5;i++)enhDo(c.u,()=>0);ok(c.en===3&&enhBlock(c.u)==='철방 Lv5 필요','forge cap');for(const n of [4,5,6,7,8,9,10]){ok(armCap(enhLv(n))===n&&armCap(enhLv(n)-1)===n-1,'lv '+n);}S.lv.arm=30;
  // 재료 부족이면 아무것도 쓰지 않는다
  B.mat.hy=0;const o0=B.mat.ore;ok(enhDo(c.u,()=>0)===null&&enhBlock(c.u)==='현철 부족'&&B.mat.ore===o0,'short');fill();
  // 분해: 들인 철광석 절반, 팔아서 이익이 나지 않는다
  ok(eqScrap(it).ore-eqScrap({...it,en:0}).ore===Math.floor(475/2)||eqScrap(it).ore===Math.floor(24+237.5),'scrap '+eqScrap(it).ore);ok(eqPrice(it)<EN_T.reduce((a,r)=>a+r[2],0),'price');
  ok(!eqLow().includes(lo),'keep enhanced');
  // 장착한 장비도 강화되고 전투에 반영된다
  eqpSet(q,b.u);b.en=0;const e=q.eqp.w,f0=eqpFx(q).atk;enhDo(e.u,()=>0);ok(e.en===1&&eqpFx(q).atk>f0,'worn');SECT.save();DISC.save();}"""

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]));page.set_default_timeout(15000);errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)));page.goto(url,timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
    assert page.evaluate("()=>DISC.load().list[0].eqp.w.en===1&&bagOf().it.some(i=>i.en===10)")
    page.evaluate("()=>{show('#start',false);show('#lobby',true);lobbyInfo();armGo(DISC.load().list[0].eqp.w.u);}")
    r=page.locator('.armRes');r.wait_for();t=r.inner_text();assert '+1 → +2' in t and '성공률 100%' in t and '철광석 15' in t,t
    page.locator('.armEnhGo').click();assert '+2 → +3' in r.inner_text()
    page.evaluate("()=>{const it=DISC.load().list[0].eqp.w;it.en=9;it.ef=2;sectRender();}");t=r.inner_text();assert '성공률 50%' in t and '실패 2번' in t and '신수의 정수 6' in t,t
    box=page.locator('.armEnhGo').bounding_box();assert box['x']>=0 and box['x']+box['width']<=size[0]+1
    page.screenshot(path=f'/tmp/enh{size[0]}.png');assert not errors,errors;page.close()

if __name__=="__main__":
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which("chromium"))
        for size in [(390,844),(844,390),(320,568)]:check(browser,f"http://127.0.0.1:{server.server_port}/dev/?test=1",size)
        browser.close()
    print("ok")
