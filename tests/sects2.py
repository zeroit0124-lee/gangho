"""해남·모용·제갈 무공, 비전 연구 조건, 설정으로 옮긴 테스트 도구."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""async()=>{await prepareBattle();for(const k in SND)if(typeof SND[k]==='function')SND[k]=()=>{};const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),q=D.list.find(q=>!q.deviation),A={hpg:['해남파','sword',1],nhc:['해남파','spear',2]};
  for(const [k,[n,w,g]] of Object.entries(A)){const d=CS_DEF[k];ok(d.w===w&&d.gr===g&&ART_SECT[k]===n&&DUEL_FORM[k]&&DUEL_BAL[k]&&groupSkills(k).every(i=>MUG[i].d&&!/undefined/.test(MUG[i].d)&&SKI[icOf(i)]),'def '+k);}
  for(const [k,n] of [['ppb','모용세가'],['pjb','제갈세가']])ok(MV_DEF[k].gr===1&&MUG[k].k==='mv'&&ART_SECT[k]===n&&libGroups().includes(k)&&SKI[icOf(k)],'mv '+k);
  // 비전: 초식을 모두 익히고 숙련 S 라야 한다
  S.path=null;S.lv.lib=S.lv.main=20;S.studies=[];store.set('gh-scroll','999');const own=(ids,v)=>{for(const i of ids)v?D.own[i]=1:delete D.own[i];};
  delete D.own.s_cmd;own(groupSkills('cmd'),0);q.pf={};for(const k in MUG)q.pf[k]=99999;ok(secretBlock('s_cmd').includes('0/3')&&!studyOptions('s_cmd').length&&study('s_cmd')===null,'no art');
  own(['cmd','cmd2'],1);ok(secretBlock('s_cmd').includes('2/3')&&study('s_cmd')===null,'partial');own(['cmd3'],1);ok(!secretBlock('s_cmd')&&studyOptions('s_cmd').length===1,'ready');
  for(const x of D.list)x.pf={};ok(secretBlock('s_cmd').includes('숙련 S'),'rank');q.pf.cmd=99999;S.path={el:'none',w:['sword','spear'],at:SNOW(),n:0};ok(pathOpen('s_cmd',S)&&study('s_cmd')==='s_cmd','off path but learned');S.studies=[];delete D.own.gj;ok(secretBlock('shield').includes('부터 익혀야'),'plain');S.path=null;
  D.pos.head=q.id;q.lv=50;q.rlm=4;q.inj=q.injUntil=0;q.tal=null;q.personality=null;COMBAT_CFG.crit=0;const make=(cs,sec=[],mv='csb')=>{for(const i of [...cs,...sec,mv])D.own[i]=1;q.pf={};q.tal2=[];q.eqp={w:null,a:null,c:null};q.eq=newEq(CS_DEF[cs[0]].w);q.eq.cs=[...cs,null,null,null,null].slice(0,5);q.eq.si='tn';q.eq.mv=mv;q.eq.secrets=sec;newGame('t');G.fighter={k:'head',q};sect='hwasan';discApply(q);hpInit(G.fighter);ldBuild(G.fighter);for(const s of P.ld.cs)if(s)s.lv=1;ldRecalc();buildWorld('plain');state='play';G.enemies=[];G.waveT=1e9;G.spawnLeft=0;P.cd=1e9;P.dx=1;P.dy=0;},
   foe=(x,y=0)=>{const e=spawnEnemy('bandit');Object.assign(e,{x:P.x+x,y:P.y+y,hp:1e7,mhp:1e7,def:0,spd:0});buildGrid();return e;},tick=t=>{for(let i=0;i<t*30;i++){P.cd=1e9;P.inv=9;update(1/30,1/30);}};
  for(const k in A){for(const id of groupSkills(k).slice(1)){make([k,id]);const t=foe(60);CSF[id](P.ld.cs[1]);tick(1.5);ok(t.hp<1e7,id);}
    const run=s=>{make([k],s);const L=[foe(50),foe(90,60),foe(95)];(k==='nhc'?spearThird:secThird)();tick(1.5);return 3e7-L.reduce((n,e)=>n+e.hp,0);};const x=run(['s_'+k]),y=run([]);ok(x>y*1.05,'s_'+k+' '+[x,y]);}
  make(['hpg','hpg3']);let e=foe(60);CSF.hpg3(P.ld.cs[1]);ok(e.kx>300,'push');
  // 표풍신법: 끝나면 빨라졌다가 돌아온다. 팔진보: 떠난 자리의 적이 느려지고 다친다
  make(['sj'],[],'ppb');const c0=cdMul();ok(P.ppb>0&&!galeOn(),'wind off');dash();tick(.5);ok(galeOn()&&cdMul()<c0*.95,'wind on');tick(3);ok(!galeOn()&&Math.abs(cdMul()-c0)<1e-9,'wind over');
  make(['sj'],[],'pjb');e=foe(-30);const x0=P.x;dash();tick(.7);ok(P.x>x0&&e.hp<1e7&&e.slT>0&&G.sz.some(z=>z.k==='jin'),'jin');const h=e.hp;tick(4);const h2=e.hp;ok(h2<h&&!G.sz.some(z=>z.k==='jin'),'jin runs');tick(1);ok(e.hp===h2,'jin ends');state='title';
  for(const k in DEV_TOOLS)devTool(k);ok(CM.order.every(k=>cmData().op[k]===CM.st.length)&&raidData().n===0,'tools');}"""
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390)):
        page=br.new_context(viewport=dict(width=s[0],height=s[1]),service_workers='block').new_page();page.set_default_timeout(9000);err=[];page.on('pageerror',lambda e:err.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/dev/?test=1',timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
        page.evaluate("()=>{const S=SECT.load(),D=DISC.load();S.path=null;S.founded=true;S.studies=[];S.lv.main=S.lv.lib=S.lv.arm=20;for(const k in MUG)if(MUG[k].g!==0)delete D.own[k];D.own.mh=D.own.bud=1;show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();studyFilter='secret';buildingView.lib='study';sectOpen();sectSel='lib';sectRender();}")
        b=page.locator('#svBody');t=b.inner_text();assert '매화검법 초식 2/3 · 모두 익혀야 합니다' in t and '테스트 ·' not in t and not page.locator('.studyRow .svBtn.red:enabled').count(),t[:600]
        page.wait_for_timeout(300);page.screenshot(path=f'/tmp/w/ui/sects2_{s[0]}.png')
        for o in ('duelOpen()','raidOpen()','cmOpen()',"shopOpen('honor')","huntOpen()"):page.evaluate('()=>{'+o+'}');assert not page.get_by_text('테스트 ·').count(),o;page.evaluate("()=>document.querySelectorAll('.screen.modal.on').forEach(e=>e.classList.remove('on'))")
        page.evaluate("()=>{devSettings();}");m=page.locator('#setM');m.get_by_text('강화 재료·은자').click();page.wait_for_timeout(200);page.screenshot(path=f'/tmp/w/ui/set_{s[0]}.png');x=m.get_by_text('닫기');x.scroll_into_view_if_needed();x.click();assert not m.is_visible()
        assert page.evaluate("()=>document.documentElement.scrollWidth<=innerWidth");assert not err,err[:2];page.close();print('sects2',s,'PASS',flush=True)
    br.close()
