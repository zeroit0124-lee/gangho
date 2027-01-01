"""문파 도·창·권장 무공 다섯: 등록, 문파 자리, 초식, 비전, 대련, 장경각 화면."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""async()=>{await prepareBattle();for(const k in SND)if(typeof SND[k]==='function')SND[k]=()=>{};const ok=(c,m)=>{if(!c)throw Error(m);},D=DISC.load(),q=D.list.find(q=>!q.deviation),A={cmd:['마교','blade','chop'],hwd:['하북팽가','blade','chop'],akc:['산동악가','spear','thrust'],bbj:['북해빙궁','fist','punch'],yyj:['태양궁','fist','punch']};
  for(const [k,[n,g,b]] of Object.entries(A)){const d=CS_DEF[k];ok(d.w===g&&d.gr===2&&d.basic===b&&ART_SECT[k]===n&&SECT_ART[n].includes(k)&&sideOf(n)&&DUEL_FORM[k]&&DUEL_BAL[k]&&wakeLine([k])===g&&!WAKE_OF[k],'def '+k);ok(groupSkills(k).length===3&&groupSkills(k).every(i=>MUG[i].d&&!/undefined/.test(MUG[i].d)&&SKI[icOf(i)]),'text '+k);}
  ok(new Set(Object.values(DUEL_FORM).map(f=>f.n)).size===Object.keys(DUEL_FORM).length,'form names');
  D.pos.head=q.id;q.lv=50;q.rlm=4;q.inj=q.injUntil=0;q.tal=null;q.personality=null;COMBAT_CFG.crit=0;const make=(cs,sec=[])=>{for(const i of [...cs,...sec])D.own[i]=1;q.pf={};q.tal2=[];q.eqp={w:null,a:null,c:null};q.eq=newEq(CS_DEF[cs[0]].w);q.eq.cs=[...cs,null,null,null,null].slice(0,5);q.eq.si='tn';q.eq.secrets=sec;newGame('t');G.fighter={k:'head',q};sect='hwasan';discApply(q);hpInit(G.fighter);ldBuild(G.fighter);for(const s of P.ld.cs)if(s)s.lv=1;ldRecalc();buildWorld('plain');state='play';G.enemies=[];G.waveT=1e9;G.spawnLeft=0;P.cd=1e9;P.dx=1;P.dy=0;},
   foe=(x,y=0)=>{const e=spawnEnemy('bandit');Object.assign(e,{x:P.x+x,y:P.y+y,hp:1e7,mhp:1e7,def:0,spd:0});buildGrid();return e;},tick=t=>{for(let i=0;i<t*30;i++){P.cd=1e9;P.inv=9;update(1/30,1/30);}};
  const third=k=>({blade:bladeThird,spear:spearThird,fist:fistThird})[CS_DEF[k].w]();
  for(const k in A){for(const id of groupSkills(k).slice(1)){make([k,id]);const t=foe(60);CSF[id](P.ld.cs[1]);tick(1.5);ok(t.hp<1e7,id);}
    const run=s=>{make([k],s);const L=[foe(50),foe(90,60),foe(-70,30)];third(k);tick(1.5);return 3e7-L.reduce((n,e)=>n+e.hp,0);};{const x=run(['s_'+k]),y=run([]);ok(x>y*1.05,'s_'+k+' '+[x,y]);}}
  // 쇠약, 끌어당김, 얼림, 기절
  make(['cmd','cmd2','cmd3']);let e=foe(60);CSF.cmd2(P.ld.cs[1]);ok(e.sapT>0,'sap');e=foe(150);CSF.cmd3(P.ld.cs[2]);ok(e.kx<0&&e.sapT>0,'pull');
  make(['bbj','bbj2','bbj3']);e=foe(60);CSF.bbj3(P.ld.cs[2]);ok(e.stun>=1.2&&e.slT>=3,'freeze');make(['akc','akc3']);e=foe(60);CSF.akc3(P.ld.cs[1]);ok(e.stun>=.7,'stun');
  make(['cmd','cmd2','cmd3']);const st=duelStat(q),B=duelNew({at:[st]},{at:[duelStat({...q,eq:{...q.eq,cs:['sj','sx','tsap',null,null]}})]},7);for(let i=0;i<5000&&!B.done;i++)duelStepB(B);ok(B.done,'duel');state='title';}"""
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390)):
        page=br.new_context(viewport=dict(width=s[0],height=s[1]),service_workers='block').new_page();page.set_default_timeout(9000);err=[];page.on('pageerror',lambda e:err.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/dev/?test=1',timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
        page.evaluate("()=>{const S=SECT.load();S.path=null;S.founded=true;S.lv.main=S.lv.lib=20;S.book={cmd:3};for(const i of groupSkills('cmd'))delete DISC.load().own[i];SECT.save();show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();studyFilter='blade';buildingView.lib='study';sectOpen();sectSel='lib';sectRender();}")
        r=page.locator('.studyRow[data-skill="cmd"]');r.scroll_into_view_if_needed();t=r.inner_text();assert '천마도법' in t and '마교' in t,t
        import os;os.makedirs('/tmp/w/ui',exist_ok=True);page.wait_for_timeout(300);page.screenshot(path=f'/tmp/w/ui/sects_{s[0]}.png')
        assert page.evaluate("()=>document.documentElement.scrollWidth<=innerWidth");assert not err,err[:2];page.close();print('sects',s,'PASS',flush=True)
    br.close()
