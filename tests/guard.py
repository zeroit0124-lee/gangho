"""문파 자리와 보호: 차 있는 자리 보기, 겹치면 무료로 다시 고르기, 미접속·보호패, 습격·침공 막기, 이동패, 상점의 묶음과 주간 재고. 실제 서버에는 접속하지 않는다."""
import json
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load();S.lv.main=20;S.lv.gate=5;S.lv.bank=20;store.set('gh-geum','1000');
  // 상점: 보호패 둘은 합쳐 하루 1개, 이동패는 한 주에 1개
  ok(shopBuy('gold','guard24')&&shopBlock('gold','guard8')==='품절'&&shopBlock('gold','guard24')==='품절'&&shopBuy('gold','move')&&ACC.geum===620&&shopBuy('gold','hy'),'buy');shopData().day='2000-01-01';ok(shopLeft('gold','guard8')===1&&shopLeft('gold','move')===0&&shopLeft('gold','hy')===3,'daily');S.shop.wk='2000-01-03';ok(shopLeft('gold','move')===1,'weekly');
  // 보호 중에 닿은 습격과 침공은 막힌다. 끝난 뒤에는 그대로
  const now=SNOW();S.map={lot:gwFree()[6],at:qbWin(now),seq:9,sites:[{id:'z1',k:'band',g:0,spot:[3,3],born:qbWin(now)}],runs:[]};S.guard={from:now-36e5,until:now-60e3};S.cash=5000;const raid=t=>{S.gate.raid={id:'z1',k:'band',g:0,spot:[3,3],at:t-1000,until:t};return gateTick(S,now,()=>.999);};gateData(S);
  ok(raid(now-120e3)&&S.cash===5000&&S.gate.news.st==='guard'&&gateText(S.gate.news).includes('보호패'),'raid');raid(now-1000);ok(S.cash<5000&&S.gate.news.st==='lose','after');
  S.cash=5000;siegeData(S).cur={i:1,name:'소림사',n:5,lv:50,seed:3,at:now-36e5,until:now-120e3};const f=S.fame|0;ok(siegeTick(S,now)&&S.cash===5000&&!S.siege.cur&&S.siege.next>now&&(S.fame|0)===f&&gateText(S.gate.news).includes('침공을 막았습니다'),'siege');
  S.gate.news=null;S.gate.raid=null;S.guard=null;S.lv.main=20;S.siege=null;S.map.sites=[];bagOf().it=bagOf().it.filter(i=>i.t!=='cs');for(const k of ['guard8','movepass'])bagAdd({t:'cs',k,x:0,n:1});SECT.save();DISC.save();}"""
def check(b,url,size):
    page=b.new_context(bypass_csp=True,viewport=dict(width=size[0],height=size[1]),service_workers='block').new_page();page.set_default_timeout(9000);errors=[];calls=[];T=dict(lot=None,users=[],taken=False,on=None);page.on('pageerror',lambda e:errors.append(str(e)))
    def api(route):
        H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Content-Type':'application/json'};r=route.request
        if r.method=='OPTIONS':return route.fulfill(status=200,headers=H)
        fn=r.url.split('/rpc/')[1];a=json.loads(r.post_data);j=dict(status='ok',rows=[],prizes=[]);calls.append((fn,a))
        if fn=='dev_loot_put':
            if T['lot'] is None:T['lot']=next(l for l in a['p_lots'] if l not in [u['lot'] for u in T['users']])
            j['lot']=T['lot']
        if fn=='dev_loot_map':j.update(rows=T['users'],**{'pass':T['on']})
        if fn=='dev_loot_lots':j['rows']=[dict(lot=u['lot'],name=u['name'],lv=u['lv']) for u in T['users']]
        if fn=='dev_loot_guard':j['until']=T['on']='2999-01-01T00:00:00Z'
        if fn=='dev_loot_move':
            if T['taken']:j=dict(status='taken')
            else:T['lot']=j['lot']=a['p_lot']
        route.fulfill(status=200,headers=H,body=json.dumps(j))
    page.route('**/*.supabase.co/**',api);page.goto(url,timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES)
    go=lambda:(page.goto(url+'&duelnet=1',timeout=90000),page.evaluate("()=>{show('#start',false);show('#lobby',true);msReady=true;}"))
    L=page.evaluate("()=>{const r=gwRegOf(gwHome());return [gwHome(),...gwFree().filter(l=>gwRegOf(l)===r&&l!==gwHome()).slice(0,4)];}");m=page.locator('#mapM')
    U=lambda lot,n,lv,**k:dict(user=n,name=n+'문',lot=lot,lv=lv,gate=3,def_n=1,def_lv=20,shield=None,**{'away':False,**k})
    # 내 자리에 다른 문파가 먼저 있다 → 가까운 빈자리, 무료로 다시 고르기. 레벨이 낮은 유저와 오래 비운 유저도 지도에 보이지만 칠 수 없다
    T['users']=[U(L[0],'먼저',21),U(L[1],'초보',7),U(L[2],'휴면',22,away=True)];go();page.evaluate("()=>gMapOpen()");page.wait_for_function("LNET.st==='ok'")
    assert page.evaluate("()=>[gwHome(),gMapData().free]")==[T['lot'],1] and T['lot'] not in L[:3];m.locator('.gwReg.home').click();assert m.locator('.mapSect.user').count()==3
    assert page.evaluate("()=>LNET.rows.map(r=>lootBlock(lootRows().find(x=>x.key===r.key),[DISC.load().list[0]]))")[1:]==['장문전 레벨 차이가 5 안인 문파만 칠 수 있습니다','보호 중인 문파입니다']
    assert '한 번 무료' in m.locator('.guardC').inner_text();m.locator('.guardC .svBtn').click();page.wait_for_timeout(200);assert '옮길' in m.locator('.mapHead').inner_text()
    page.evaluate("l=>gwEnter(gwRegOf(l))",L[3]);assert m.locator(f'.mapLot[data-lot="{L[0]}"]').count()==0 and m.locator('.mapSect.user').count()==3
    page.screenshot(path=f'/tmp/w/ui/move_{size[0]}.png')
    # 그 사이 찬 자리면 옮기지 않고 무료도 남는다
    T['taken']=True;page.evaluate("l=>{gMapPick.lot=l;gMapRender();}",L[3]);m.locator('.gwPickGo').click();page.wait_for_timeout(300);assert page.evaluate("()=>[gwHome(),gMapData().free]")==[T['lot'],1]
    T['taken']=False;page.evaluate("()=>{moveOpen(true)}");page.evaluate("l=>{gwEnter(gwRegOf(l));gMapPick.lot=l;gMapRender();}",L[3]);m.locator('.gwPickGo').click();page.wait_for_function("l=>gwHome()===l",arg=L[3]);page.wait_for_timeout(200);assert not page.evaluate("()=>gMapData().free||0") and page.evaluate("()=>bagCount('movepass')")==1
    # 행낭의 보호패. 쓰는 중에는 더 못 쓰고, 다른 유저를 약탈하면 풀린다
    page.evaluate("()=>{gMapList=true;gMapRender();}");assert m.locator('.guardC').count()==2;page.screenshot(path=f'/tmp/w/ui/guard_{size[0]}.png');m.locator('.guardC').nth(0).get_by_text('사용').click();page.wait_for_function("guardOn()");assert page.evaluate("()=>[bagCount('guard8'),guardUse('guard8')]")==[0,'이미 보호 중입니다'] and [a['p_hours'] for f,a in calls if f=='dev_loot_guard']==[8]
    page.wait_for_timeout(200);assert '보호 중' in m.locator('.guardC').first.inner_text();page.evaluate("()=>{const r=LNET.rows[0];gMapSel=r.key;gMapRender();}");assert '보호가 풀립니다' in m.locator('.mapPane').inner_text()
    T['on']=None;page.evaluate("()=>lootSync(true)");page.wait_for_function("!guardOn()")
    # 이동패
    page.evaluate("()=>{moveOpen(false)}");page.evaluate("l=>{gwEnter(gwRegOf(l));gMapPick.lot=l;gMapRender();}",L[4]);m.locator('.gwPickGo').click();page.wait_for_function("l=>gwHome()===l",arg=L[4]);page.wait_for_timeout(200);assert page.evaluate("()=>[bagCount('movepass'),moveGo.length]")==[0,3]
    # 나가 있는 팀이 있으면 못 옮긴다
    assert '돌아온 뒤' in page.evaluate("()=>{const M=gMapData();M.runs.push({id:1});const r=moveOpen(true);M.runs.length=0;return r;}")
    # 문파를 세우기 전에도 다른 문파의 자리가 보인다
    page.evaluate("()=>{SECT.load().founded=0;SECT.load().ver=3;LNET.st='off';LNET.rows=[];gMapPick=null;show('#mapM',false);gMapChoose({name:'새문파',done:()=>{}});}");page.wait_for_function("LNET.rows.length===3");page.evaluate("l=>gwEnter(gwRegOf(l))",L[0]);assert m.locator('.mapSect.user').count()==3 and m.locator(f'.mapLot[data-lot="{L[0]}"]').count()==0
    assert not errors,errors[:3];print('guard',size,'PASS',flush=True);page.context.close()
if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        for s in [(393,760),(844,390)]:check(b,f'http://127.0.0.1:{sv.server_port}/dev/?test=1',s)
        b.close()
