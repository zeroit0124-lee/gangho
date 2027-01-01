"""이웃 문파 약탈(강호 지도 3단계): 임의 문파, 출발 조건, 보상, 당한 기록과 복수, 서버 흐름과 끊김. 실제 서버에는 접속하지 않는다."""
import json
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP

RULES=r"""async()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load();S.lv.quest=20;S.lv.bank=20;S.lv.gate=10;for(const q of D.list){q.inj=0;q.injUntil=0;q.deviation=false;}
  S.lv.main=9;ok(!lootOn()&&lootBlock(lootRows()[0],[]).includes('10'),'lock');S.lv.main=20;S.map={lot:gwFree()[6],at:qbWin(SNOW()),seq:9,sites:[],runs:[]};S.loot=null;
  // 지도 위 임의 문파 100곳: 자리가 겹치지 않고 늘 같다. 레벨 차이 5 안만 칠 수 있다
  const all=lootRows(),near=all.filter(r=>Math.abs(r.lv-20)<=5),R=near.slice(0,3).map(r=>({...lootBot(r.bot),...r}));ok(all.length===100&&new Set(all.map(r=>r.lot)).size===100&&!all.some(r=>r.lot===gwHome())&&JSON.stringify(all)===JSON.stringify(lootRows())&&near.length>20&&R.every(r=>r.at.filter(Boolean).length===3&&r.gain.gold>0),'rows '+near.length);ok(lootBlock(all.find(r=>r.lv>26),[D.list[0]]).includes('레벨 차이'),'far level');
  const F=D.list.filter(q=>!qbCan(q)),ids=F.slice(-3).map(q=>q.id);ok(ids.length===3,'free');
  // 조건: 빈 팀, 횟수, 팀 수
  ok(await lootStart(R[0],[]),'empty');lootData().n=3;ok((await lootStart(R[0],ids)).includes('횟수'),'limit');lootData().n=0;
  // 승률이 한쪽으로 쏠리지 않는다(같은 레벨의 제자 셋이면 이길 때도 질 때도 있다)
  let w=0;const lv=F.slice(-3).reduce((a,q)=>a+q.lv,0)/3,T=all.slice().sort((a,b)=>Math.abs(duelBotLv(a.bot)-lv)-Math.abs(duelBotLv(b.bot)-lv)).slice(0,3).map(r=>({...lootBot(r.bot),...r}));const at=JSON.parse(JSON.stringify(duelSnap('team',lootLay(F.slice(-3)))));for(let i=0;i<40;i++)w+=lootFight(at,T[i%3].at,T[i%3].gate,i*977+1,true)?1:0;
  ok(lootFight(at,Array(9).fill(null),5,1)===true,'empty gate');
  // 출발 → 되돌릴 수 없음 → 보상
  const go=await lootStart(R[0],ids,()=>.3);ok(go===''&&lootLeft()===2&&qbCan(F.at(-1))==='출정 중','go '+go);const r=S.map.runs[0];ok(!gMapRecall(r)&&(await lootStart(R[0],[F[0].id])),'no recall');r.ok=1;r.leave=r.until=1;
  const g=ACC.gold,h=bagOf(S).mat.herb,o=(S.mail=[],gMapClaim(r));mailTakeAll();ok(o.ok&&ACC.gold-g===R[0].gain.gold&&bagOf(S).mat.herb===h+R[0].gain.herb&&mailList().some(m=>m.title.includes('약탈 성공')),'pay '+JSON.stringify(o));
  // 당하면 쌓인 것만 줄고, 복수 거리가 생긴다. 쌓인 것보다 많이 잃지 않는다
  S.cash=100;const A=ACC.gold;lootHit(S,{id:'i1',user:'다른이',name:'<b>방</b>',win:true,gain:{gold:5000,ore:9999},at:new Date().toISOString()});ok(S.cash===0&&ACC.gold===A&&lootData().revs.length===1&&S.gate.news.st==='lose'&&S.gate.news.gold===100,'hit');
  const f=S.fame|0;lootHit(S,{id:'i2',user:'다른이',name:'방',win:false,at:new Date().toISOString()});ok(S.fame===f+3&&lootData().revs.length===1&&gateText(S.gate.news).includes('막았습니다'),'held');lootData().revs[0].until=1;ok(!lootData().revs.length,'expire');
  S.gate.news=null;S.loot=null;S.map.runs=[];SECT.save();DISC.save();return w;}"""

def check(b,url,size):
    page=b.new_context(bypass_csp=True,viewport=dict(width=size[0],height=size[1]),service_workers='block').new_page();page.set_default_timeout(9000);errors=[];calls=[];T=dict(off=False,log=[],end_fail=False);page.on('pageerror',lambda e:errors.append(str(e)))
    def api(route):
        H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Content-Type':'application/json'};r=route.request
        if T['off']:return route.abort()
        if r.method=='OPTIONS':return route.fulfill(status=200,headers=H)
        fn=r.url.split('/rpc/')[1];a=json.loads(r.post_data);j=dict(status='ok',rows=[],prizes=[])
        if 'loot' in fn:calls.append((fn,a))
        if fn=='dev_loot_log':j['rows']=T['log'];T['log']=[]
        if fn=='dev_loot_map':j['rows']=[dict(user='다른이',name='<b>방</b>',lot=T['near'],lv=18,gate=8,def_n=2,def_lv=30)]
        if fn=='dev_loot_put':j['lot']=T['home']
        if fn=='dev_loot_start':j.update(id='00000000-0000-0000-0000-000000000001',seed=7,mine=a['p_at'],gate=8,gain=dict(gold=1234,herb=3,ore=0,hy=0));j['def']=[None]*9
        if fn=='dev_loot_end':
            if T['end_fail']:return route.abort()
            j['win']=a['p_win']
        route.fulfill(status=200,headers=H,body=json.dumps(j))
    page.route('**/*.supabase.co/**',api);page.goto(url,timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);print('win',page.evaluate(RULES),'/40')
    # 서버 없이: 임의 문파 셋
    page.evaluate("()=>{show('#start',false);show('#lobby',true);msReady=true;gMapOpen();}");m=page.locator('#mapM');m.locator('.gwReg.home').click();assert m.locator('.mapSect').count()==page.evaluate('gwBots().slice(1).filter(l=>gwRegOf(l)===gwV.reg).length')>3
    T['home'],T['near']=page.evaluate("()=>{const L=gwFree().filter(l=>gwRegOf(l)===gwRegOf(gwHome()));return [L[3],L[4]];}")
    # 서버 연결: 다른 유저가 먼저 보이고, 당한 기록과 복수가 나온다
    T['log']=[dict(id='00000000-0000-0000-0000-000000000009',user='다른이',name='백운방',win=True,gain=dict(gold=10),at='2999-01-01T00:00:00Z')]
    page.goto(url+'&duelnet=1',timeout=90000);page.evaluate("()=>{show('#start',false);show('#lobby',true);msReady=true;SECT.load().cash=50;gMapOpen();}");page.wait_for_function("__t.LNET.st==='ok'")
    put=[a for f,a in calls if f=='dev_loot_put'][-1];assert put['p_lv']==20 and len(put['p_lots'])>200 and page.evaluate('gwHome()')==T['home'] and len(put['p_def'])==9 and put['p_rate']['gold']>0
    assert page.evaluate('gwGo(...gwLot(gwHome()))') is None and m.locator('.mapSect.user').count()==1 and '<b>방</b>' in m.locator('.mapSect.user').inner_text() and '백운방' in m.locator('.gateNews').inner_text()
    m.locator('.lootRev').get_by_text('복수하러 가기').click();assert '복수' in m.locator('.mapPane').inner_text();page.evaluate('()=>{gMapData().runs.length=0;teamAuto();gMapRender();}');T['end_fail']=True;m.locator('.mapGoB').first.click();page.wait_for_function("gMapData().runs.length===1")
    st=[a for f,a in calls if f=='dev_loot_start'][-1];assert st['p_rev'].endswith('9') and st['p_foe']=='다른이';assert page.evaluate("()=>[lootLeft(),lootData().revs.length,lootData().pend.win]")==[3,0,True]
    # 못 보낸 결과는 다시 연결되면 보낸다
    T['end_fail']=False;page.evaluate("()=>lootSync(true)");page.wait_for_function("!lootData().pend");assert sum(f=='dev_loot_end' for f,_ in calls)==2
    page.evaluate("()=>{const r=gMapData().runs[0];r.leave=r.until=1;gMapRender();}");page.evaluate('()=>{SECT.load().mail=[];}');g=page.evaluate('ACC.gold');page.evaluate('()=>{sectTick();mailTakeAll();}');assert page.evaluate('ACC.gold')==g+1234
    # 끊기면 임의 문파로
    T['off']=True;page.evaluate("()=>lootSync(true)");page.wait_for_function("LNET.st==='err'");m.locator('.mapInfo').get_attribute('aria-expanded')=='true' or m.locator('.mapInfo').click();assert m.locator('.mapSect.user').count()==0 and m.locator('.mapSect').count()>3 and '연결되지 않아' in m.locator('.mapPane').inner_text()
    assert not errors,errors[:3];print(size,'PASS',flush=True);page.context.close()

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        for s in [(390,844),(844,390)]:check(b,f'http://127.0.0.1:{sv.server_port}/dev/?test=1',s)
        b.close()
