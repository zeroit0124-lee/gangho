"""육합검법·독침술·칠독표·오독장, 오독문, 가로 로비의 네모 메뉴."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""async()=>{await prepareBattle();const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),q=D.list.find(q=>!q.deviation);
  for(const [k,w,g] of [['lh','sword',0],['dch','dagger',0],['cdp','dagger',1],['odj','dagger',2]])ok(CS_DEF[k].w===w&&CS_DEF[k].gr===g&&MAIN_OF[w].includes(k)&&groupSkills(k).length===3&&Object.values(SECRET).some(s=>s[1]===k)&&DUEL_FORM[k]&&DUEL_BAL[k],'def '+k);
  ok(DISC.own('lh')&&DISC.own('dch')&&!ART_SECT.cdp&&ART_SECT.odj==='오독문'&&sideOf('오독문')==='rogue'&&wakeLine(['dch'])==='poison'&&wakeLine(['cdp'])==='poison'&&wakeLine(['lh'])==='thrust','place');
  // 계열마다 입문·상승·절세
  const line=k=>wakeLine([k]);for(const l of Object.keys(WAKE_ART)){const g=new Set(Object.keys(SETS).filter(k=>!ART_SECT[k]&&line(k)===l).map(k=>CS_DEF[k].gr));ok([0,1,2].every(x=>g.has(x)),'ladder '+l+' '+[...g]);}
  D.pos.head=q.id;q.lv=50;q.rlm=4;q.inj=q.injUntil=0;COMBAT_CFG.crit=0;const make=(k,sec=[])=>{const cs=SETS[k].slice(1);for(const i of [...cs,...sec])D.own[i]=1;q.pf={};for(const i of cs)q.pf[i]=99;q.eq=newEq(CS_DEF[k].w);q.eq.cs=[...cs,null,null];q.eq.secrets=sec;newGame('t');G.fighter={k:'head',q};sect=sectOf(CS_DEF[k].w);discApply(q);hpInit(G.fighter);ldBuild(G.fighter);ldRecalc();state='play';G.enemies=[];G.waveT=1e9;G.spawnLeft=0;P.cd=1e9;P.dx=1;P.dy=0;},
   foe=(x,y=0)=>{const e=spawnEnemy('bandit');Object.assign(e,{x:P.x+x,y:P.y+y,hp:1e6,mhp:1e6});return e;},tick=t=>{for(let i=0;i<t*30;i++){P.cd=1e9;P.inv=9;update(1/30,1/30);}};
  make('dch');ok(P.poison===1,'passive');let e=foe(70);buildGrid();P.cd=0;for(let i=0;i<20;i++){update(1/30,1/30);}ok(e.pT>0,'needle poisons');make('bd');ok(!P.poison,'plain darts');
  make('odj');e=foe(90);buildGrid();CSF.odj2(P.ld.cs[1]);tick(.5);ok(e.hp<1e6&&e.pT>0,'palm');G.sz=[];e=foe(120);buildGrid();CSF.odj3(P.ld.cs[2]);ok(G.sz.length===5&&G.sz.every(z=>z.k==='fog'),'five pools');
  make('odj',['s_odj']);G.sz=[];secThird();ok(G.sz.length===1,'s_odj');make('dch',['s_dch']);const n=G.np.length;secThird();ok(G.np.length===n+10,'s_dch');make('cdp',['s_cdp']);e=foe(60);buildGrid();secThird();ok(e.pT>0&&e.hp<1e6,'s_cdp');make('lh',['s_lh']);const a=foe(60),b=foe(-60);buildGrid();secThird();ok(a.hp<1e6&&b.hp<1e6,'s_lh');}"""
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390),(740,360),(1280,720)):
        page=br.new_context(viewport=dict(width=s[0],height=s[1]),service_workers='block').new_page();page.set_default_timeout(9000);err=[];page.on('pageerror',lambda e:err.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/dev/?test=1',timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000)
        page.evaluate("()=>{const S=SECT.load();S.lv.main=20;S.lv.quest=S.lv.gate=S.lv.lib=S.lv.arm=20;SECT.save();show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();}");page.wait_for_timeout(200)
        if s[0]>s[1]:
            r=page.evaluate("()=>{const f=s=>[...document.querySelectorAll('#lobby .lz>'+s)].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect()),B=f('button.gB'),A=f('button.gA'),o=f('button.lbItem')[0];return {n:B.length,row:B.every(b=>Math.abs(b.y-B[0].y)<1),min:Math.min(...B.map(b=>b.width)),right:Math.max(...B.map(b=>b.right)),left:Math.min(...B.map(b=>b.x)),a:Math.max(...A.map(b=>b.right)),item:o.x,bottom:Math.max(...B.map(b=>b.bottom)),h:innerHeight}}")
            assert r['n']>=3 and r['row'] and r['min']>=43.9 and r['left']>=r['a'] and r['right']<r['item'] and r['bottom']<=r['h'],(s,r)
        else: page.evaluate(RULES)
        assert not err,err;print(s,'ok');page.close()
    br.close()
print('poison PASS')
