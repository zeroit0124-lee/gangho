"""권장: 무기 등록, 짧은 거리와 권기, 속성 효과, 초식·비전, 필살기, 장비·재능·대련, 화면."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""async()=>{await prepareBattle();for(const k in SND)if(typeof SND[k]==='function')SND[k]=()=>{};const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),q=D.list.find(q=>!q.deviation),A=MAIN_OF.fist;
  ok(A.join()==='tj,csj,my,gk,bm,pr,bbj,yyj'&&EQ_WN.fist&&EQ_NAME.fist.length===3&&TAL_LINES.fist.length===3&&studyTypes.fist&&RANK.fight.L.some(x=>x[0]==='fist')&&recruitTalents.includes('fist1')&&DISC.own('tj')&&WPNS.some(w=>w[0]==='fist'),'weapon');
  for(const g of [0,1,2])ok(SKI['mg_eqf'+g],'gear icon');for(const k of A)ok(DUEL_FORM[k]&&DUEL_BAL[k]&&Object.values(SECRET).some(s=>s[1]===k)&&groupSkills(k).every(i=>MUG[i].d&&!/undefined/.test(MUG[i].d)&&SKI[icOf(i)]),'def '+k);
  ok(ART_SECT.gk==='소림사'&&ART_SECT.bm==='공동파'&&ART_SECT.pr==='개방'&&wakeLine(['tj'])==='fist'&&WAKE_ART.fist[0]==='my'&&wakeTxt('my').includes('권장으로'),'place');ok(A.every(k=>basicReach(k)<basicReach('sj')),'shortest');ok(pathOk('fire',['fist','sword']),'path');
  D.pos.head=q.id;q.lv=50;q.rlm=4;q.inj=q.injUntil=0;q.tal=null;q.tal2=[];q.personality=null;COMBAT_CFG.crit=0;const make=(cs,si='tn',sec=[],o={})=>{for(const i of [...cs,...sec,si])if(i)D.own[i]=1;q.pf={};q.tal2=o.tal||[];q.eqp={w:o.w||null,a:null,c:null};q.eq=newEq('fist');q.eq.cs=[...cs,null,null,null,null].slice(0,5);q.eq.si=si;q.eq.secrets=sec;newGame('t');G.fighter={k:'head',q};sect='hwasan';discApply(q);hpInit(G.fighter);ldBuild(G.fighter);for(const s of P.ld.cs)if(s)s.lv=1;ldRecalc();buildWorld('plain');state='play';G.enemies=[];G.waveT=1e9;G.spawnLeft=0;P.cd=1e9;P.dx=1;P.dy=0;},
   foe=(x,y=0)=>{const e=spawnEnemy('bandit');Object.assign(e,{x:P.x+x,y:P.y+y,hp:1e7,mhp:1e7,def:0,spd:0});buildGrid();return e;},tick=t=>{for(let i=0;i<t*30;i++){P.cd=1e9;P.inv=9;update(1/30,1/30);}};
  // 주먹과 권기
  make(['tj']);let a=foe(40),b=foe(100),c=foe(-40);fistMain();const d1=1e7-a.hp,d2=1e7-b.hp;ok(d1>0&&Math.abs(d2/d1-FIST.waveK)<1e-6&&c.hp===1e7,'wave '+[d1,d2]);ok(PSPR.fist&&P.swing<.68*.75,'fast');
  // 속성의 효과를 1.4배로, 받는 피해 −10%
  make(['tj'],'sy');ok(Math.abs(P.yin-.06*FIST.sim)<1e-9,'yin '+P.yin);make(['tj'],null);const t1=P.dmgTake;q.eq.cs=['sj',null,null,null,null];ldBuild(G.fighter);ldRecalc();ok(Math.abs(t1/P.dmgTake-FIST.take)<1e-9,'take');
  // 3타: 장풍과 속성 폭발
  const third=(si,sec=[],k='tj')=>{make([k],si,sec);const e=foe(50);P.hp=P.maxHp*.5;const h=P.hp,n=G.np.length;fistThird();return{e,np:G.np.length-n,heal:P.hp-h};};ok(third('hb').e.slT>0&&third('sy').e.yinT>0&&third('cms').e.sapT>0&&third('ht').e.stun>=.5&&third('gg').e.vulT>0&&third('cm').heal>0,'elements');ok(third('tn').np===1&&third('tn',['s_tj']).np===3,'palms');
  // 2·3초식과 비전
  for(const k of A){for(const id of groupSkills(k).slice(1)){make([k,id]);const t=foe(60),v=t.hp;CSF[id](P.ld.cs[1]);tick(1.2);ok(t.hp<v,id);}
    const sec=Object.keys(SECRET).find(s=>SECRET[s][1]===k),run=s=>{make([k],'tn',s);const L=[foe(50),foe(90,60),foe(60,105)],h=L.reduce((n,e)=>n+e.hp,0);fistThird();const dr=P.drT;tick(1.5);return h-L.reduce((n,e)=>n+e.hp,0)+(dr>0?1e6:0);};const x=run([sec]),y=run([]);ok(x>y,sec+' '+x+' '+y);}
  // 필살기·재능·장비·대련
  make(['my']);P.ld.ultLock=0;const u=foe(60);G.ult=100;ultimate();ok(G.ultF&&ultBusy()&&!G.ultH&&!G.ultB,'ult');tick(2);ok(!G.ultF&&u.hp<1e7&&ultOf('fist').n==='진천권무'&&SKI[ultOf('fist').ic],'ult end');
  const it=w=>({t:'eq',p:'w',g:1,en:0,w,v:15});make(['tj'],'tn',[],{w:it('fist')});const e1=P.eqAtk;make(['tj'],'tn',[],{w:it('sword')});ok(e1>P.eqAtk,'gear');make(['tj'],'tn',[],{tal:['fist3']});ok(P.traits.weapon===.15,'talent');
  make(['tj','tj2','tj3']);const st=duelStat(q),B=duelNew({at:[st]},{at:[duelStat({...q,eq:{...q.eq,cs:['sj','sx','tsap',null,null]}})]},7);for(let i=0;i<5000&&!B.done;i++)duelStepB(B);ok(st.w==='fist'&&B.done,'duel');const rec=duelClean({name:'가',lv:50,at:[{...q,eqp:{w:it('fist')}}]}).at[0];ok(rec.eq.cs[0]==='tj'&&rec.eqp.w.w==='fist','net');
  make(['iyc'].length?['tj','iyc','ygs']:[]);ok(P.dbl&&P.fly,'common');const z=foe(40);P.cd=0;for(let i=0;i<12;i++)update(1/30,1/30);ok(z.hp<1e7,'double');state='title';}"""
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390)):
        page=br.new_context(viewport=dict(width=s[0],height=s[1]),service_workers='block').new_page();page.set_default_timeout(9000);err=[];page.on('pageerror',lambda e:err.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/dev/?test=1',timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
        page.evaluate("()=>{const S=SECT.load();S.path=null;S.founded=true;S.lv.main=S.lv.lib=S.lv.arm=20;show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();studyFilter='fist';buildingView.lib='study';sectOpen();sectSel='lib';sectRender();}")
        t=page.locator('#sectM').inner_text();assert '권장' in t and '태조장권' in t and '파룡장' in t,t
        f=page.evaluate("()=>{const e=document.querySelector('.studyFilters');return [e.scrollWidth,e.clientWidth,Math.min(...[...e.children].map(b=>b.clientWidth-b.scrollWidth))]}");assert f[2]>=0,f;page.screenshot(path=f'/tmp/w/ui/fist_lib_{s[0]}.png')
        page.evaluate("()=>{pathAsk();}");page.wait_for_timeout(200);assert '권장' in page.locator('.pathAsk').inner_text();page.screenshot(path=f'/tmp/w/ui/fist_path_{s[0]}.png')
        page.evaluate("()=>{document.querySelector('.pathAsk').remove();armW='fist';buildingView.arm='make';sectSel='arm';sectRender();}");page.screenshot(path=f'/tmp/w/ui/fist_arm_{s[0]}.png')
        assert not err,err;print(s,'ok');page.close()
    br.close()
print('fist PASS')
