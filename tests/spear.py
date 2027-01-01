"""창(槍)과 강적 방어력: 무공 데이터·장착·저장·장비·재능·대련·관통·전투 동작."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

RUN=r"""async()=>{const ok=(c,m)=>{if(!c)throw Error(m);};await prepareBattle();for(const k in SND)if(typeof SND[k]==='function')SND[k]=()=>{};
 const D=DISC.load(),S=SECT.load();
 ok(MAIN_OF.spear.filter(k=>!CS_DEF[k].sub).join()==='yk,yr,bs,nhc,akc'&&MAIN_OF.spear.filter(k=>!CS_DEF[k].sub).map(k=>mugGr(MUG[k])).join()==='0,1,2,2,2','sets');
 for(const k of MAIN_OF.spear.filter(k=>!CS_DEF[k].sub))for(const id of SETS[k].slice(1)){ok(CS_DEF[id].w==='spear'&&CS_DEF[id].natures.length&&MUG[id].d&&!/undefined/.test(MUG[id].d),id);ok(SKI[icOf(id)]?.startsWith('data:')||(await fetch(SKI[icOf(id)])).ok,'icon '+id);}
 for(const k of ['mi_n_ults','mi_n_eqs0','mi_n_eqs1','mi_n_eqs2'])ok((await fetch(SKI[k])).ok,k);ok(DISC.own('yk')&&!DISC.own('yr2'),'own');
 for(const k of Object.keys(WPN)){ok(EQ_WN[k]&&EQ_NAME[k].length===3&&TAL_LINES[k].length===3&&WPNS.some(w=>w[0]===k)&&studyTypes[k]&&RANK.fight.L.some(x=>x[0]===k),'weapon '+k);}
 ok(recruitTalents.includes('spear1')&&!recruitTalents.includes('spear2')&&combatTxt('spear1').startsWith('창 피해'),'talent');
 // 모집하면 네 무기가 모두 나온다
 const seen=new Set();for(let i=0;i<60;i++)seen.add(eqWeapon(rcNew(D,'gi').eq));ok(seen.size===5,'recruit '+[...seen]);
 D.own=Object.fromEntries(Object.keys(MUG).map(k=>[k,1]));D.study={};
 const make=(cs,o={})=>{const q={id:1,n:'시험',lv:50,rlm:4,apt:'gi',personality:'의협심',tal:null,tal2:o.tal||[],jl:{gn:5,ch:5,sb:5,ng:5,os:5,ss:5},gk:{},pf:{},look:{sex:'m',robe:'blue',hair:'blk'},exp:0,pt:0,post:null,qi:{years:1,at:SNOW()},eqp:{w:o.w||null,a:null,c:null},eq:{v:2,cs,ex:null,si:null,mv:'csb',aura:null,secrets:o.sec||[]}};
  D.list=[q];newGame('t');sect=sectOf(eqWeapon(q.eq));G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);buildWorld('plain');state='play';G.waveT=1e9;P.dx=1;P.dy=0;return q;};
 const foe=(x,y,hp=1e7)=>{const e=spawnEnemy('bandit');e.x=x;e.y=y;e.hp=e.mhp=hp;e.spd=0;buildGrid();return e;},run=n=>{for(let i=0;i<n;i++)update(1/30,1/30);};
 const raw=(e,o)=>{const c=COMBAT_CFG.crit;COMBAT_CFG.crit=0;const h=e.hp;damage(e,1000,1,0,0,false,true,false,o||P.ld.baseS);COMBAT_CFG.crit=c;return h-e.hp;},big=t=>{const e=spawnEnemy(t);e.hp=e.mhp=1e9;e.x=40;e.y=0;buildGrid();return e;};
 // 방어력은 정예·우두머리만. 창은 절반을 꿰뚫고 다른 무기는 못 뚫는다. 생명력을 낮춰 싸움 길이는 같다
 make(['sj',null,null,null,null]);const base=raw(foe(40,0));ok(Math.abs(raw(big('elite'))/base-.8)<.001&&Math.abs(raw(big('boss'))/base-.7)<.001,'def');
 {const e=spawnEnemy('boss');ok(e.def===.3&&Math.abs(e.mhp-ET.boss.hp*.7*(1+G.t/60*.35)*gMul('hp'))<1,'boss hp');}
 // 검은 치명타가 잘 나고, 치명타는 방어력을 무시한다. 다른 무기의 치명타는 그대로 막힌다
 {make(['sj',null,null,null,null]);const s=P.critK;make(['mh',null,null,null,null]);ok(s===4&&P.critK===6,'critK');ok(P.pen===.2&&P.pen<SPEAR_PEN&&MOT.slash.kb<MOT.chop.kb&&MOT.slash.kb>MOT.thrust.kb,'sword split');make(['sj',null,null,null,null]);ok(!P.pen,'slash pen');make(['dm',null,null,null,null]);ok(P.critK===1,'others');ok(MUG.mh.d.includes('치명타')&&!MUG.yk.d.includes('치명타'),'text');
  const c=COMBAT_CFG.crit,hitC=(k,t)=>{make([k,null,null,null,null]);const e=t?big(t):foe(40,0),h=e.hp;COMBAT_CFG.crit=1;damage(e,1000,1,0,0,false,true,false,P.ld.baseS);COMBAT_CFG.crit=c;return h-e.hp;};
  ok(Math.abs(hitC('mh','boss')/hitC('mh')-1)<.001,'vital');ok(Math.abs(hitC('dm','boss')/hitC('dm')-.7)<.001,'blocked');const d=duelStat(make(['mh',null,null,null,null]));ok(d.vital===1&&d.crit>=.3,'duel vital');G.rings.push();render();}
 make(['yk',null,null,null,null]);const sb=raw(foe(40,0));ok(Math.abs(raw(big('elite'))/sb-.9)<.001&&Math.abs(raw(big('boss'))/sb-.85)<.001,'pierce');ok(P.pen===.5&&P.sect==='hwasan','pen');
 P.ld.cs[0].lv=5;ldRecalc();ok(Math.abs(P.pen-.6)<1e-9,'lv5');make(['dm',null,null,null,null]);ok(!P.pen,'no pen');
 // 검의 찌르기보다 멀리 닿고, 옆은 못 맞힌다
 const reach=(k,x,y)=>{make([k,null,null,null,null]);const e=foe(x,y),h=e.hp;thrustMain(P.ld.baseS);return e.hp<h;};
 ok(!reach('mh',155,0)&&reach('yk',155,0)&&reach('bs',180,0)&&!reach('yk',0,70),'reach');
 // 3타 = 관통 창기, 공통 초식도 쓴다
 make(['yk','iyc','ygs','gt','md']);for(const s of P.ld.cs)if(s)s.lv=1;ldRecalc();ok(P.dbl&&P.fly&&P.ld.cs.every(s=>s.w==='spear'),'common');
 make(['yk',null,null,null,null]);const far=foe(270,0),h=far.hp;weaponHit();weaponHit();ok(far.hp===h,'two');weaponHit();ok(far.hp<h,'third');
 // 2·3초식과 비전
 for(const k of MAIN_OF.spear.filter(k=>!CS_DEF[k].sub))for(const id of SETS[k].slice(2)){make([k,id,null,null,null]);P.cd=1e9;P.ld.cs[1].lv=3;ldRecalc();const t=foe(70,0),back=foe(-70,0),v=t.hp,w=back.hp;for(let i=0;i<50;i++){P.cd=1e9;update(1/30,1/30);}ok(t.hp<v,id);if(id==='yk3')ok(back.hp<w,'turn');}
 {const c=COMBAT_CFG.crit;COMBAT_CFG.crit=0;for(const [sec,k] of [['s_yk','yk'],['s_yr','yr'],['s_bs','bs']]){const hit=s=>{make([k,null,null,null,null],{sec:s});P.cd=1e9;const t=big('boss');t.x=120;t.spd=0;t.patT=99;buildGrid();const v=t.hp;spearThird();for(let i=0;i<50;i++){P.cd=1e9;P.inv=9;t.x=120;t.y=0;update(1/30,1/30);}return v-t.hp;};ok(hit([sec])>hit([])*1.1,sec);}COMBAT_CFG.crit=c;}
 // 필살기
 make(['bs',null,null,null,null]);P.ld.ultLock=0;P.cd=1e9;const u=foe(90,0),uv=u.hp;G.ult=100;ultimate();ok(G.ultS&&!G.ultB&&!G.ultH,'ult');for(let i=0;i<90;i++){P.cd=1e9;update(1/30,1/30);if(i%9===0)render();}ok(!G.ultS&&u.hp<uv&&ultOf('spear').n==='창룡출해','ult end');
 // 장비·재능·대련
 const it=w=>({t:'eq',p:'w',g:1,en:0,w,v:15});make(['yk',null,null,null,null],{w:it('spear')});const a1=P.eqAtk;make(['yk',null,null,null,null],{w:it('sword')});ok(a1>P.eqAtk,'equip');make(['yk',null,null,null,null],{tal:['spear3']});ok(P.traits.weapon===.15,'talent');
 const q=make(['yk','yk2','yk3',null,null]),d=duelStat(q);ok(d.w==='spear'&&d.pen===.5&&d.arts.length===2,'duel');const B=duelNew({at:[d]},{at:[duelStat(make(['sj','sx','tsap',null,null]))]},7);for(let i=0;i<4000&&!B.done;i++)duelStepB(B);ok(B.done,'duel ends');
 ok(duelClean({name:'가',lv:50,at:[{...q,eqp:{w:it('spear')}}]}).at[0].eqp.w.w==='spear','net');
 state='title';D.list=[make(['yr','yr2',null,null,null],{w:it('spear')})];state='title';legacyMirror(D.list[0].eq);S.wpn='spear';SECT.save();DISC.save();return 1;}"""

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        page=b.new_page();page.add_init_script("window.requestAnimationFrame=()=>0");errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{sv.server_port}/dev/?test=1',timeout=90000);assert page.evaluate(RUN);page.reload(timeout=90000)
        got=page.evaluate("()=>{const q=DISC.load().list[0];return q.eq.cs.slice(0,2).join()+q.eqp.w.w+SECT.load().wpn}");assert got=='yr,yr2spearspear',got
        assert not errors,errors[:3];print('spear PASS',flush=True);b.close()
