"""유저 간 대련: 배치 기록이 같은 전투 값을 내는지, 이상한 기록을 막는지, 서버 흐름과 끊김. 실제 서버에는 접속하지 않는다."""
import json
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

SETUP=r"""()=>{const t=__t,D=t.DISC.load(),S=t.SECT.load(),ok=(c,m)=>{if(!c)throw Error(m);};
  t.store.set('gh-name','검운');S.ver=3;S.founded=1;S.name='청운문';S.lv.main=10;S.b.train=1;S.lv.train=1;S.lv.elder=20;D.list.length=0;for(const k in MUG)D.own[k]=1;D.study={mh:7,sj:3};
  for(let i=0;i<9;i++){const q=t.rcNew(D,'gi');q.lv=24+i*3;q.eq.cs=[...SETS[i<4?'mh':['yb','tjh','mist','sj','tlm'][i-4]].slice(1),null,null];q.eq.cs[3]=CS_DEF[q.eq.cs[0]].w==='sword'?'iyc':'md';q.rlm=t.rlmOf(q);q.st={hp:1,ng:0,wu:2};q.gk={gn:2};q.tal=Object.keys(TAL_DEF)[i];q.jl=Object.fromEntries(Object.keys(JLN).map(k=>[k,5+i%4]));q.eq.ex='ycg';q.eq.si='jy';q.pf={[q.eq.cs[0]]:3,jy:2};
    q.eqp={w:{t:'eq',u:i+1,p:'w',g:1,w:'sword',v:14,en:0},a:{t:'eq',u:i+50,p:'a',g:0,v:6,en:0},c:null};D.list.push(q);}
  S.elder=[D.list[8].id,null,null];t.DISC.save();t.SECT.save();t.duelAuto('solo');t.duelLine('mh');
  // 기록으로 잰 값 = 이 기기에서 잰 값
  const snap=JSON.parse(JSON.stringify(t.duelSnap('team'))),R=t.duelClean({name:'x',lv:1,at:snap}).at,pick=u=>JSON.stringify([u.w,u.base,u.lv,...['hp','dmg','iv','take','crit','critM','dodge','regen'].map(k=>+u[k].toFixed(6)),u.arts.map(a=>[a.id,a.kind,+a.dmg.toFixed(6),+a.cd.toFixed(6)])]);
  t.duelAt('team').forEach((q,i)=>{if(q)ok(pick(t.duelStat(q))===pick(t.duelStat(R[i],true)),'same '+i);});ok(JSON.stringify(snap).length<12000,'size');
  // 이상한 기록: 오류 없이 게임의 범위 안으로
  const evil=t.duelClean({name:'가'.repeat(99),lv:1e9,at:[{n:'<img src=x onerror=alert(1)>',lv:999,rlm:9,apt:'constructor',jl:{gn:1e9,ch:-5},pf:{mh:1e9,__proto__:1},tal:'toString',tal2:'x',per:'__proto__',eq:{cs:['hasOwnProperty','zz','sj',{},7],ex:'x',si:'y',mv:'z',secrets:['q']},eqp:{w:{g:9,v:1e9},c:{g:1,v:50,op:{k:'hp'}}},look:{robe:'x'},b:{study:{mh:999},el:99,hs:'x',wpn:'x'}},5,'x']});
  const e=evil.at[0];ok(evil.at.length===9&&evil.name.length===12&&e.lv===50&&e.rlm===4&&e.jl.gn===18&&e.jl.ch===1&&e.eq.cs[0]==='sj'&&!e.eq.cs[2]&&e.tal===null&&e.personality===null&&e.eqp.w.g===2&&e.eqp.w.v===24&&!e.eqp.c&&e.b.study.mh===10&&e.b.el===.25&&e.b.hs===null,'clean '+JSON.stringify(e));
  const u=t.duelTeam(evil,true);ok(Number.isFinite(u.power)&&u.power>0,'finite');t.duelClean(null??{});}"""

def check(browser,url,size):
    page=browser.new_context(bypass_csp=True,viewport=dict(width=size[0],height=size[1]),service_workers="block").new_page();page.set_default_timeout(9000);errors=[];calls=[];S=dict(rank=100,off=False,prizes=[dict(wk='2026-12-21',mode='team',rank=2,n=6)],end_fail=False,foe=None)
    page.on("pageerror",lambda e:errors.append(str(e)))
    def api(route):
        H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Content-Type':'application/json'};r=route.request
        if S['off']:return route.abort()
        if r.method=='OPTIONS':return route.fulfill(status=200,headers=H)
        if 'dev_duel_' not in r.url:return route.fulfill(status=200,headers=H,body='{"status":"ok"}')   # 명인록 등 다른 함수
        fn=r.url.split('dev_duel_')[1];a=json.loads(r.post_data);calls.append((fn,a));j=dict(status='ok')
        assert r.headers['apikey'].startswith('sb_publishable_')
        if fn=='put':
            if a['p_name']=='검운':j=dict(status='badkey')
            else:j['rank']=S['rank'];S[a['p_mode']]=a['p_at']
        if fn=='board':j=dict(rank=S['rank'] if S.get(a['p_mode']) else None,total=100,rows=[dict(rank=1,bot=1),dict(rank=2,user='다른이',name='<b>방</b>',lv=40,who='무백' if a['p_mode']=='solo' else None),dict(rank=S['rank'],user=a['p_name'],name='청운문',lv=30)])
        if fn=='start':j.update(id='00000000-0000-0000-0000-000000000001',seed=11,rank=S['rank'],left=40,mine=S[a['p_mode']],foe=dict(rank=95,user='다른이',name='백운방',lv=30,at=S[a['p_mode']]))
        if fn=='end':
            if S['end_fail']:return route.abort()
            j.update(win=a['p_win'],was=S['rank'],rank=95 if a['p_win'] else S['rank']);S['rank']=j['rank']
        if fn=='claim':j['prizes']=S['prizes'];S['prizes']=[]
        if fn=='log':j['rows']=[dict(mode='team',attacker='다른이',lost=False,my_rank=100,attacker_rank=101,seed=5,attacker_at=S['team'],my_at=S['team'],ended_at='2026-12-31T10:00:00Z')]
        route.fulfill(status=200,headers=H,body=json.dumps(j))
    page.route('**/*.supabase.co/**',api);page.goto(url+'&duelnet=1',timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);__t.duelOpen();}");page.wait_for_function("__t.NET.st==='ok'")
    # 쓰이고 있는 이름이면 숫자를 붙여 등록하고, 주간 보상은 한 번만 우편으로
    name=page.evaluate("__t.store.get('gh-duelname')");assert name.startswith('검운') and len(name)==5,name
    assert page.evaluate("()=>__t.SECT.load().mail.filter(m=>m.src==='duel').map(m=>m.r.gold+m.title)")==['30000대련 주간 보상 · 단체전 2위']
    host=page.locator('#duelM');host.locator('.mbTabs button').nth(1).click();assert '100위' in host.locator('.duelVs').inner_text()
    host.get_by_text('순위표').click();assert '<b>방</b>' in host.locator('.duelRanks .user').inner_text();host.get_by_text('닫기').click()
    host.get_by_text('방어 기록').click();assert '방어 성공' in host.locator('.duelBook').inner_text();host.get_by_text('다시 보기').click();page.wait_for_timeout(400);host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for();assert '방어 성공' in host.locator('.duelRes').inner_text()
    host.locator('.duelRes').get_by_text('닫기').click();host.locator('.asgSheet').get_by_text('닫기').click();assert page.evaluate("()=>__t.duelLeft()")==5
    host.locator('.duelGo').click();host.locator('.duelBar').first.wait_for();assert '상대 유저' in host.locator('.duelBar').nth(1).inner_text();host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for()
    win=[a for f,a in calls if f=='end'][0]['p_win'];txt=host.locator('.duelRes').inner_text();assert ('100위 → 95위' in txt) if win else '순위 유지 · 100위' in txt,txt
    # 개인전은 문파 이름 옆에 제자 이름
    host.get_by_text('배치로').click();host.locator('.mbTabs button').nth(0).click();mine=page.evaluate("()=>__t.duelAt('solo')[0].n");assert '청운문'+mine in host.locator('.duelVs').inner_text();host.get_by_text('순위표').click();assert '<b>방</b>무백' in host.locator('.duelRanks .user').inner_text() and '청운문'+mine in host.locator('.duelRanks .me').inner_text();host.get_by_text('닫기').click()
    host.locator('.duelGo').click();host.locator('.duelBar').first.wait_for();t=host.locator('.duelBar b').all_inner_texts();assert t[0]=='청운문'+mine and t[1].startswith('백운방') and len(t[1])>3,t;host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for();assert '상대 · 백운방 ' in host.locator('.duelRes').inner_text()
    host.get_by_text('배치로').click();host.locator('.mbTabs button').nth(1).click();host.locator('.duelGo').click();host.locator('.duelBar').first.wait_for();host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for()
    # 결과를 못 보내면 남겨 두었다가 다음에 보낸다
    host.get_by_text('배치로').click();S['end_fail']=True;host.locator('.duelGo').click();host.locator('.duelBar').first.wait_for();host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for();assert '다시 연결되면' in host.locator('.duelRes').inner_text() and page.evaluate("()=>!!__t.duelData().pend")
    S['end_fail']=False;n=len(calls);host.get_by_text('배치로').click();page.evaluate("()=>__t.netSync()");page.wait_for_function("__t.NET.st==='ok'");assert any(f=='end' for f,_ in calls[n:]) and page.evaluate("()=>!__t.duelData().pend")
    # 끊기면 이 기기 순위로. 횟수는 쓰지 않는다
    S['off']=True;left=page.evaluate("()=>__t.duelLeft()");host.locator('.duelGo').click();host.locator('.duelOff').wait_for();assert page.evaluate("()=>__t.duelLeft()")==left
    host.locator('.duelGo').click();host.locator('.duelBar').first.wait_for();assert page.evaluate("()=>__t.duelLeft()")==left-1
    assert not errors,errors;page.context.close()

if __name__=="__main__":
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which("chromium"))
        for size in [(390,844),(844,390)]:check(browser,f"http://127.0.0.1:{server.server_port}/dev/?test=1",size)
        browser.close()
    print("ok")
