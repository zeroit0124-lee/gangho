"""전투 깨달음, 기본 절세 여섯, 무극검법."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),clear=k=>{for(const id of groupSkills(k)){delete D.own[id];const r=MUG[id].ref;if(r)delete MG.load().unl[r];}};S.path=null;S.wake={};S.studies=[];store.set('gh-scroll','999');S.lv.lib=20;
  const A=Object.values(WAKE_ART).map(([k])=>k);ok(A.join()==='mk,nj,tlm,mist,pd,bs,hm,gc,my'&&A.every(k=>CS_DEF[k].gr===2&&!ART_SECT[k]),'six');for(const k of A)clear(k);
  ok(wakeLine(['sj'])==='slash'&&wakeLine(['yus'])==='thrust'&&wakeLine(['bd','yb2'])==='throw'&&wakeLine(['bd','chh'])==='poison'&&wakeLine(['dm'])==='blade'&&wakeLine(['yk'])==='spear'&&!wakeLine([]),'line');
  ok(wakeGain(4)===0&&wakeGain(50,1)===5&&wakeGain(100,5)===14&&wakeGain(200,1)===10,'gain');
  for(const [l,[k]] of Object.entries(WAKE_ART)){ok(!wakeOk(k)&&!study(k),'locked '+k);let o=wakeAdd(l,60);ok(!o.done&&o.now===60&&!wakeOk(k),'sixty');o=wakeAdd(l,60);ok(o.done&&o.now===100&&DISC.own(k)&&!DISC.own(groupSkills(k)[1])&&wakeOk(k)&&!wakeAdd(l,5),'awake '+k);
    const s=ACC.scroll;ok(study(k)&&ACC.scroll===s-studyCost(k),'study '+k);S.studies=[];}
  ok(wakeOk('moon')&&wakeOk('sj'),'others');clear('mk');D.own.mk2=1;ok(wakeOk('mk'),'had one');clear('mk');S.wake={slash:42.5};SECT.save();DISC.save();MG.save();}"""
FIGHT=r"""async()=>{await prepareBattle();const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),q=D.list.find(q=>!q.deviation);D.pos.head=q.id;q.lv=50;q.rlm=4;q.inj=q.injUntil=0;q.eq=newEq('sword');const make=(cs,sec=[])=>{for(const k of [...cs,...sec])D.own[k]=1;q.pf={};for(const k of cs)q.pf[setOf(k)]=99;q.eq.cs=[...cs,null,null].slice(0,5);q.eq.secrets=sec;newGame('t');G.fighter={k:'head',q};sect=sectOf('sword');discApply(q);hpInit(G.fighter);ldBuild(G.fighter);ldRecalc();state='play';G.enemies=[];G.grade=1;P.dx=1;P.dy=0;};
  const foe=(x,y)=>{const e=spawnEnemy('bandit');Object.assign(e,{x:P.x+x,y:P.y+y,hp:1e6,mhp:1e6,kx:0,ky:0});return e;};
  make(['mk','mk2','mk3']);const S2=P.ld.cs[1],S3=P.ld.cs[2];let f=foe(70,0),b=foe(-70,0);buildGrid();CSF.mk2(S2);ok(f.hp<1e6&&f.kx>300&&b.hp===1e6,'push front');const n0=f.hp;for(let i=0;i<20;i++)update(1/30,1/30),P.cd=1e9;
  G.enemies=[];f=foe(70,0);b=foe(-70,0);buildGrid();const k=P.critK;CSF.mk3(S3);ok(f.hp<1e6&&b.hp<1e6&&P.critK===k&&k>1,'round');
  make(['mk','mk2','mk3'],['s_mk']);G.enemies=[];foe(60,0);buildGrid();const c=G.np.length;secThird();ok(G.np.length===c+6,'secret six');
  // 판이 끝나면 오른다
  for(const id of groupSkills('mk'))delete D.own[id];S.wake={slash:42.5};make(['sj','sx','tsap']);for(const id of groupSkills('mk'))delete D.own[id];G.grade=1;G.wave=51;showOver();return[wakeOf('slash'),document.querySelector('#oreward').innerText];}"""
def check(b,url,size):
    page=b.new_context(viewport=dict(width=size[0],height=size[1]),service_workers='block').new_page();page.set_default_timeout(9000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();sectOpen();sectSel='lib';sectRender();}");r=page.locator('.studyRow[data-skill="mk"]');r.scroll_into_view_if_needed();t=r.inner_text();assert '전투 깨달음 42%' in t and '검 베기' in t and r.locator('.svBtn.red').is_disabled(),t
    page.screenshot(path=f'/tmp/w/ui/wake_lib_{size[0]}.png')
    page.evaluate("()=>document.querySelector('#sectM').classList.remove('on')");w,t=page.evaluate(FIGHT);assert w==47.5 and '깨달음' in t and '47%' in t,(w,t);page.wait_for_timeout(300);page.screenshot(path=f'/tmp/w/ui/wake_over_{size[0]}.png')
    o=page.evaluate("()=>{const q=G.fighter.q;SECT.load().wake={slash:99};G.wave=101;return wakeRun(100).join('|')+DISC.own('mk')}");assert '무극검법 습득' in o,o
    assert not errors,errors;print(size,'ok')
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390)):check(b,f'http://127.0.0.1:{server.server_port}/dev/?test=1',s)
    b.close()
print('wake PASS')
