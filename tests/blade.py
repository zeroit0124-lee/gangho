"""도(刀): 무공 데이터·장착·저장·장비·재능·모집·대련·전투 동작."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

RUN=r"""async()=>{const ok=(c,m)=>{if(!c)throw Error(m);};await prepareBattle();for(const k in SND)if(typeof SND[k]==='function')SND[k]=()=>{};
 const D=DISC.load(),S=SECT.load();
 ok(MAIN_OF.blade.filter(k=>!CS_DEF[k].sub).join()==='dm,gp,pd,hmd,cmd,hwd'&&MAIN_OF.blade.filter(k=>!CS_DEF[k].sub).map(k=>mugGr(MUG[k])).join()==='0,1,2,2,2,2','sets');
 for(const k of MAIN_OF.blade.filter(k=>!CS_DEF[k].sub))for(const id of SETS[k].slice(1)){ok(CS_DEF[id].w==='blade'&&CS_DEF[id].natures.length&&MUG[id].d&&!/undefined/.test(MUG[id].d),id);ok(SKI[icOf(id)]?.startsWith('data:')||(await fetch(SKI[icOf(id)])).ok,'icon '+id);}
 for(const k of ['mi_n_ultb','mi_n_eqb0','mi_n_eqb1','mi_n_eqb2'])ok((await fetch(SKI[k])).ok,k);ok(DISC.own('dm')&&!DISC.own('gp2'),'own');
 for(const k of Object.keys(WPN)){ok(EQ_WN[k]&&EQ_NAME[k].length===3&&TAL_LINES[k].length===3&&WPNS.some(w=>w[0]===k)&&studyTypes[k]&&RANK.fight.L.some(x=>x[0]===k),'weapon '+k);}
 ok(recruitTalents.includes('blade1')&&!recruitTalents.includes('blade2')&&combatTxt('blade1').startsWith('도 피해'),'talent');
 // 모집하면 네 무기가 모두 나온다
 const seen=new Set();for(let i=0;i<60;i++)seen.add(eqWeapon(rcNew(D,'gi').eq));ok(seen.size===5,'recruit '+[...seen]);
 D.own=Object.fromEntries(Object.keys(MUG).map(k=>[k,1]));D.study={};
 const make=(cs,o={})=>{const q={id:1,n:'시험',lv:50,rlm:4,apt:'gi',personality:'의협심',tal:null,tal2:o.tal||[],jl:{gn:5,ch:5,sb:5,ng:5,os:5,ss:5},gk:{},pf:{},look:{sex:'m',robe:'blue',hair:'blk'},exp:0,pt:0,post:null,qi:{years:1,at:SNOW()},eqp:{w:o.w||null,a:null,c:null},eq:{v:2,cs,ex:null,si:null,mv:'csb',aura:null,secrets:o.sec||[]}};
  D.list=[q];newGame('t');sect=sectOf(eqWeapon(q.eq));G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);buildWorld('plain');state='play';G.waveT=1e9;P.dx=1;P.dy=0;return q;};
 const foe=(x,y,hp=1e7)=>{const e=spawnEnemy('bandit');e.x=x;e.y=y;e.hp=e.mhp=hp;e.spd=0;buildGrid();return e;},run=n=>{for(let i=0;i<n;i++)update(1/30,1/30);};
 // 검보다 느리고 넓다. 옆 75도에 있는 적은 검으로는 못 벤다
 const side=cs=>{make([cs,null,null,null,null]);const a=75*Math.PI/180,e=foe(Math.cos(a)*70,Math.sin(a)*70),h=e.hp;swingHwasan(true);return e.hp<h;};ok(!side('sj')&&side('dm'),'arc');
 make(['sj',null,null,null,null]);const sw=P.swing,rg=P.range;make(['dm',null,null,null,null]);ok(P.swing>sw*1.05&&P.range>rg&&P.sect==='hwasan'&&P.ld.w==='blade','slow wide');
 // 3타 = 내려찍기와 기절, 공통 초식도 쓴다
 const e=foe(P.range*.6,0),h=e.hp;weaponHit();weaponHit();ok(!e.stun&&e.hp===h,'two');weaponHit();ok(e.hp<h&&e.stun>=.35,'slam');
 make(['dm','iyc','ygs','gt','md']);for(const s of P.ld.cs)if(s)s.lv=1;ldRecalc();ok(P.dbl&&P.fly&&P.ld.cs.every(s=>s.w==='blade'),'common');
 // 도는 검보다 멀리 밀쳐낸다
 const push=k=>{make([k,null,null,null,null]);P.cd=1e9;const t=foe(45,0);swingHwasan(true);for(let i=0;i<20;i++){P.cd=1e9;t.spd=0;update(1/30,1/30);}return t.x;};ok(push('dm')>push('sj')+15,'push');
 // 2·3초식과 비전
 for(const k of MAIN_OF.blade.filter(k=>!CS_DEF[k].sub))for(const id of SETS[k].slice(2)){make([k,id,null,null,null]);P.cd=1e9;const S_=P.ld.cs[1];S_.lv=3;ldRecalc();const t=foe(70,0),v=t.hp;for(let i=0;i<30;i++){P.cd=1e9;update(1/30,1/30);}ok(t.hp<v,id);}
 for(const [sec,k] of [['s_dm','dm'],['s_gp','gp'],['s_pd','pd']]){const hit=s=>{make([k,null,null,null,null],{sec:s});P.cd=1e9;const t=foe(P.range*.6+78*Math.sqrt(P.range/90)*1.2+14,0),t2=foe(40,0),v=t.hp+t2.hp;bladeThird();for(let i=0;i<45;i++){P.cd=1e9;update(1/30,1/30);}return v-t.hp-t2.hp;};ok(hit([sec])>hit([]),sec);}
 // 필살기
 make(['pd',null,null,null,null]);P.ld.ultLock=0;P.cd=1e9;const u=foe(60,0),uv=u.hp;G.ult=100;ultimate();ok(G.ultB&&!G.ultH&&!G.ultD,'ult');for(let i=0;i<70;i++){P.cd=1e9;update(1/30,1/30);}ok(!G.ultB&&u.hp<uv&&ultOf('blade').n==='단악참','ult end');
 // 장비와 재능은 도에 맞는 것만 온전히
 const it=w=>({t:'eq',p:'w',g:1,en:0,w,v:15});make(['dm',null,null,null,null],{w:it('blade')});const a1=P.eqAtk;make(['dm',null,null,null,null],{w:it('sword')});ok(a1>P.eqAtk,'equip');make(['dm',null,null,null,null],{tal:['blade3']});ok(P.traits.weapon===.15,'talent on');make(['dm',null,null,null,null],{tal:['sword3']});ok(!P.traits.weapon,'talent off');
 // 대련: 근접으로 싸우고, 서버 기록을 읽어도 도가 남는다
 const q=make(['dm','dm2','dm3',null,null]),d=duelStat(q);ok(d.w==='blade'&&d.dmg>0&&d.arts.length===2,'duel');const B=duelNew({at:[d]},{at:[duelStat(make(['sj','sx','tsap',null,null]))]},7);for(let i=0;i<4000&&!B.done;i++)duelStepB(B);ok(B.done,'duel ends');
 const rec=duelClean({name:'가',lv:50,at:[{...q,eqp:{w:it('blade')}}]}).at[0];ok(rec.eq.cs[0]==='dm'&&rec.eqp.w.w==='blade','net');
 state='title';D.list=[make(['gp','gp2',null,null,null],{w:it('blade')})];state='title';legacyMirror(D.list[0].eq);S.wpn='blade';SECT.save();DISC.save();return 1;}"""

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        page=b.new_page();page.add_init_script("window.requestAnimationFrame=()=>0");errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{sv.server_port}/dev/?test=1',timeout=90000);assert page.evaluate(RUN);page.reload(timeout=90000)
        got=page.evaluate("()=>{const q=DISC.load().list[0];return q.eq.cs.slice(0,2).join()+q.eqp.w.w+SECT.load().wpn}");assert got=='gp,gp2bladeblade',got
        assert not errors,errors[:3];print('blade PASS',flush=True);b.close()
