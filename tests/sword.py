"""문파 검법 다섯: 등록, 문파 자리, 초식, 비전, 대련, 장경각 화면."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""async()=>{await prepareBattle();for(const k in SND)if(typeof SND[k]==='function')SND[k]=()=>{};const ok=(c,m)=>{if(!c)throw Error(m);},D=DISC.load(),q=D.list.find(q=>!q.deviation),A={jwg:['남궁세가',2,'slash'],bng:['점창파',2,'thrust'],sil:['점창파',1,'slash'],yug:['종남파',1,'slash'],cpg:['청성파',1,'thrust']};
  for(const [k,[n,g,b]] of Object.entries(A)){const d=CS_DEF[k];ok(d.w==='sword'&&d.gr===g&&d.basic===b&&ART_SECT[k]===n&&SECT_ART[n].length===2&&sideOf(n)&&DUEL_FORM[k]&&DUEL_BAL[k]&&wakeLine([k])===b&&!WAKE_OF[k],'def '+k);ok(groupSkills(k).length===3&&groupSkills(k).every(i=>MUG[i].d&&!/undefined/.test(MUG[i].d)&&SKI[icOf(i)]),'text '+k);}
  ok(new Set(Object.values(DUEL_FORM).map(f=>f.n)).size===Object.keys(DUEL_FORM).length,'form names');
  D.pos.head=q.id;q.lv=50;q.rlm=4;q.inj=q.injUntil=0;q.tal=null;q.personality=null;COMBAT_CFG.crit=0;const make=(cs,sec=[])=>{for(const i of [...cs,...sec])D.own[i]=1;q.pf={};q.tal2=[];q.eqp={w:null,a:null,c:null};q.eq=newEq('sword');q.eq.cs=[...cs,null,null,null,null].slice(0,5);q.eq.si='tn';q.eq.secrets=sec;newGame('t');G.fighter={k:'head',q};sect='hwasan';discApply(q);hpInit(G.fighter);ldBuild(G.fighter);for(const s of P.ld.cs)if(s)s.lv=1;ldRecalc();buildWorld('plain');state='play';G.enemies=[];G.waveT=1e9;G.spawnLeft=0;P.cd=1e9;P.dx=1;P.dy=0;},
   foe=(x,y=0)=>{const e=spawnEnemy('bandit');Object.assign(e,{x:P.x+x,y:P.y+y,hp:1e7,mhp:1e7,def:0,spd:0});buildGrid();return e;},tick=t=>{for(let i=0;i<t*30;i++){P.cd=1e9;P.inv=9;update(1/30,1/30);}};
  for(const k in A){for(const id of groupSkills(k).slice(1)){make([k,id]);const t=foe(60);CSF[id](P.ld.cs[1]);tick(1.5);ok(t.hp<1e7,id);}
    const run=s=>{make([k],s);const L=[foe(50),foe(90,60),foe(-70,30)];secThird();tick(1.5);return 3e7-L.reduce((n,e)=>n+e.hp,0);};ok(run(['s_'+k])>0&&run([])===0,'s_'+k);}
  // 둔화, 먼 적, 적이 많을수록 강한 검압
  make(['jwg','jwg2']);let e=foe(60);CSF.jwg2(P.ld.cs[1]);ok(e.slT>=2,'reign slow');make(['yug'],['s_yug']);e=foe(60);secThird();ok(e.slT>=2,'cloud slow');
  make(['sil'],['s_sil']);const n=foe(40),f=foe(260);secThird();tick(.4);ok(f.hp<1e7&&n.hp===1e7,'farthest');
  const press=c=>{make(['jwg'],['s_jwg']);const a=foe(60);for(let i=1;i<c;i++)foe(-60,i*6);secThird();return 1e7-a.hp;};ok(press(6)>press(1)*1.5,'press');
  make(['bng','bng2','bng3']);const st=duelStat(q),B=duelNew({at:[st]},{at:[duelStat({...q,eq:{...q.eq,cs:['sj','sx','tsap',null,null]}})]},7);for(let i=0;i<5000&&!B.done;i++)duelStepB(B);ok(B.done,'duel');state='title';}"""
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390)):
        page=br.new_context(viewport=dict(width=s[0],height=s[1]),service_workers='block').new_page();page.set_default_timeout(9000);err=[];page.on('pageerror',lambda e:err.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/dev/?test=1',timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
        page.evaluate("()=>{const S=SECT.load();S.path=null;S.founded=true;S.lv.main=S.lv.lib=20;S.book={jwg:3};for(const i of groupSkills('jwg'))delete DISC.load().own[i];SECT.save();show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();studyFilter='sword';buildingView.lib='study';sectOpen();sectSel='lib';sectRender();}")
        r=page.locator('.studyRow[data-skill="jwg"]');r.scroll_into_view_if_needed();t=r.inner_text();assert '제왕검법' in t and '남궁세가' in t,t
        import os;os.makedirs('/tmp/w/ui',exist_ok=True);page.wait_for_timeout(300);page.screenshot(path=f'/tmp/w/ui/sword_{s[0]}.png')
        assert page.evaluate("()=>document.documentElement.scrollWidth<=innerWidth");assert not err,err[:2];page.close();print('sword',s,'PASS',flush=True)
    br.close()
