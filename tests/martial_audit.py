"""Local isolated combat probes. Run from the repository root."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='dev')) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=which('chromium'))
    page=b.new_page()
    page.add_init_script("window.requestAnimationFrame=()=>0")
    def route(r):
        if '127.0.0.1' not in r.request.url:
            return r.abort()
        if '/js/99_test.js' in r.request.url:
            body=Path('dev/js/99_test.js').read_text()+"""
window.audit=async()=>{
 await startGame();await formsReady;
 if(new Set(Object.keys(CS_DEF).map(id=>SKI[icOf(id)])).size!==127)throw Error('form icons');
 let hits=[];
 const original=damage;
 damage=(e,...args)=>{
   const hp=e.hp;
   original(e,...args);
   if(e.hp<hp)hits.push(args[7]?.id||'-');
 };
 const baseP=structuredClone(P),baseG=structuredClone(G);
 const results={};
 for(const [id,d] of Object.entries({...CS_DEF,ultH:{w:'sword',role:'ult'},ultD:{w:'dagger',role:'ult'},ultB:{w:'blade',role:'ult'},ultS:{w:'spear',role:'ult'}})){
   P=structuredClone(baseP); Object.assign(G,structuredClone(baseG));
   const L=P.ld;
   L.w=d.w;
   P.sect=sectOf(d.w);
   L.cs=[mkSlot('cs',0,d.role==='main'?id:WPN[d.w]?.basic||'bd',0)];
   if(d.role!=='main'&&d.role!=='ult')L.cs.push(mkSlot('cs',1,id,0));
   for(const s of L.cs)s.lv=1;
   ldRecalc();
   if(id==='iyc')P.dblB=1;
   const independent=d.role==='atk'||d.role==='ult';
   const snapshot=()=>[P.cdK,P.plife,P.natureArea,L.baseS.out].join(',');
   const initial=snapshot();ldRecalc();
   if(snapshot()!==initial)throw Error('stack drift '+id);
   G.spawnLeft=0;G.waveT=30;G.enemies=[];
   const enemy=spawnEnemy('wolf');
   Object.assign(enemy,{hp:1e7,r:18});
   Object.assign(P,{cd:independent?99:0,atkT:0,dx:1,dy:0,inv:99});
   const second=['gt','yb2'].includes(id)?spawnEnemy('wolf'):null;
   if(second)Object.assign(second,{hp:1e7,r:18});
   if(d.role==='ult'){L.ultLock=0;G.ult=100;ultimate();}
   hits=[];
   let motion=false,poison=false;
   for(let j=0;j<620;j++){
     enemy.x=P.x+50;enemy.y=P.y;
     if(second){second.x=P.x+105;second.y=P.y+(id==='yb2'?60:0);}
     update(1/60,1/60);
     if([0,5,12,30,100,240,420].includes(j))render();
     motion ||= P.atkT>0;
     poison ||= enemy.pT>0;
   }
   const ok=second?second.hp<1e7:id==='md'?poison&&hits.includes('dot'):hits.includes(d.role==='ult'?'ultw':id);
   if(id==='yb2'&&enemy.hp>=1e7)throw Error('bounce source');
   if(!ok||independent&&motion&&!['ultB','ultS'].includes(id)||d.role==='main'&&!motion)throw Error(id+' '+hits.join(',')+' motion '+motion);
   results[id]=[...new Set(hits)].join(',')+' '+(motion?'atk':'-')+(poison?' poison':'');
 }
 for(const ids of [['sj'],['bd']]){
   P=structuredClone(baseP);Object.assign(G,structuredClone(baseG));
   const sword=ids[0]==='sj';
   const q=rcNew(DISC.load(),'su');rollDisc(q,false);q.personality='의협심';q.lv=30;
   q.eq=newEq(sword?'sword':'dagger');q.eq.cs=[...ids,null,null];
   for(const id of ids)DISC.load().own[id]=1;
   ldBuild({k:'head',q});
   if(P.ld.art||mainArtSlot(q,q.eq).classList.contains('active'))throw Error('main art');
   Object.assign(P,{dx:1,dy:0,cd:99,inv:99,cnt:3});
   G.enemies=[];G.spawnLeft=0;G.waveT=30;buildGrid();
   if(sword)swingHwasan();else fireDang();
   if(P.ld.artHits)throw Error('miss');
   G.proj=[];
   const front=spawnEnemy('wolf'),rear=spawnEnemy('wolf');
   const place=()=>{for(const e of [front,rear])Object.assign(e,{x:P.x+(e===front?45:-45),y:P.y,hp:1e6,r:15});buildGrid();};
   for(let n=1;n<=3;n++){
     place();
     if(sword)swingHwasan();else fireDang();
     if(!sword)for(let j=0;j<5;j++)update(1/60,1/60);
     if(P.ld.artHits!==n%3)throw Error('count '+n);
     if(n===3){
       if(sword&&rear.hp>=1e6)throw Error('rear slash');
       if(!sword&&G.proj.filter(p=>!p.volley).length!==8)throw Error('eight darts');
       render();
     }
     ldRecalc();
   }
   if(!sword){
     for(let j=0;j<10;j++)update(1/60,1/60);
     if(rear.hp>=1e6||P.ld.artHits)throw Error('rear dart or recursion');
   }
   q.eq.cs[2]=null;ldBuild({k:'head',q});
   if(P.ld.art||mainArtSlot(q,q.eq).classList.contains('active'))throw Error('deactivate');
   results[ids[0]+'Combo']='PASS';
 }
 for(const [label,[name,...ids]] of Object.entries(SETS)){
   const key=ids[0];
   P=structuredClone(baseP);Object.assign(G,structuredClone(baseG));
   const d=CS_DEF[key],blade=d.w==='blade',staff=d.sub==='staff',fist=d.w==='fist',spear=d.w==='spear'&&!staff,sword=d.w!=='dagger';
   const q=rcNew(DISC.load(),'su');rollDisc(q,false);q.personality='의협심';q.lv=50;q.eq=newEq(d.w);
   const slots=d.role==='main'?ids:[q.eq.cs[0],...ids];
   q.eq.cs=slots.concat(Array(5-slots.length).fill(null));
   for(const id of slots)DISC.load().own[id]=1;
   ldBuild({k:'head',q});
   const L=P.ld,B=L.baseS;
   if(key==='sj'&&(Math.abs(P.bonusLd-.25)>.0001||P.formCrit!==.03))throw Error('attack + nature');
   if(key==='bd'&&P.cnt!==L.base.cnt+1)throw Error('dagger bonus');
   if(key==='mh'&&Math.abs(P.natureArea-1.35)>.0001)throw Error('plum area');
   if(L.art!==key||!mainArtSlot(q,q.eq).textContent.includes(name))throw Error('activate '+key);
   Object.assign(P,{dx:1,dy:0,inv:99,cd:99});
   G.enemies=[];G.spawnLeft=0;G.waveT=30;G.proj=[];G.np=[];G.rings=[];G.sfx=[];
   const enemy=spawnEnemy('wolf');
   for(let n=1;n<=3;n++){
     Object.assign(enemy,{hp:1e7,x:P.x+42,y:P.y,r:15});buildGrid();
     if(B.def.basic==='slash'||blade||staff)swingHwasan();
     else if(fist)fistMain();
     else if(B.def.basic==='throw')fireDang();
     else thrustMain(B);
     if(!sword)for(let j=0;j<5;j++)update(1/60,1/60);
     if(L.artHits!==n%3)throw Error('count '+key+' '+n);
     const fx=fist?G.np.some(p=>p.form==='wave'&&p.artKey===key):staff?G.sfx.some(f=>f.k==='h_swirl'&&f.fam===key):G.rings.some(f=>spear?f.shape?.tri&&f.max===.42:f.fx===(blade?'slam:'+key:sword?'weaponSword':'weaponDarts'));
     if(fx!==(n===3))throw Error('effect '+key+' '+n);
   }
   render();results[label+'Triple']='PASS';
 }
 // 1초식은 모두 기본 공격이고 특수 효과는 2·3초식에만 있다
 for(const [base,[,one,two,three]] of Object.entries(SETS)){
   const d=CS_DEF[one],k=[1,1.15,1.3][d.gr];
   if(!d.basic||d.role!=='main'||d.pf||d.impl!=='base'||CSF[one])throw Error('plain first '+one);
   if(Math.abs(d.dmg/BASIC_DMG[d.basic]/(CHOP[one]?.dmg||1)-k)>.005)throw Error('grade damage '+one);
   if([two,three].some(id=>CS_DEF[id].basic||CS_DEF[id].role==='main'))throw Error('second forms '+base);
 }
 if(Object.keys(MOVED).length!==11||Object.entries(MOVED).some(([id,[from]])=>setOf(id)!==from))throw Error('moved effects');
 {const D=DISC.load(),q=rcNew(D,'su');q.lv=50;q.eq=newEq('sword');q.eq.cs=['sj','mh','iyc','tjh','tjh3'];D.list.push(q);discMigrate(D);
  if(q.eq.cs.join()!=='sj,,iyc,,tjh3')throw Error('first form in support slot '+q.eq.cs);
  for(const [cs,want] of [[['ygs','ygs2','ygs3',null,null],'sj,ygs,,,'],[['sj','ygs3','iyc',null,null],'sj,ygs,iyc,,'],[['ygs','iyc','sx',null,null],'sj,iyc,sx,ygs,']]){
   q.eq.cs=cs;q.pf={ygs:1,ygs3:7};delete D.own.ygs;D.own.ygs2=1;discMigrate(D);if(q.eq.cs.join()!==want||q.pf.ygs!==7||!D.own.ygs)throw Error('common flying sword '+q.eq.cs);}
  D.list.pop();}
 {const src=await Promise.all([...document.scripts].filter(x=>x.src.includes('/js/')).map(x=>fetch(x.src).then(r=>r.text())));const miss=src.join(' ').split("sfx({k:'").slice(1).map(x=>x.split("'")[0]).filter(k=>/^[a-z_0-9]+$/.test(k)&&!FXS[k]);if(miss.length)throw Error('missing effect sprite '+[...new Set(miss)]);}
 // 찌르기: 베기보다 길고, 끝이 뾰족한 삼각형 판정이며, 여러 번 찔러도 무기 3타는 한 번만 센다
 {const setup=k=>{P=structuredClone(baseP);Object.assign(G,structuredClone(baseG));const q=rcNew(DISC.load(),'su');rollDisc(q,false);q.personality='의협심';q.tal2=[];q.tal=null;q.lv=10;q.eq=newEq('sword');q.eq.cs=[k,null,null,null,null];ldBuild({k:'head',q});Object.assign(P,{dx:1,dy:0,inv:99,cd:99});COMBAT_CFG.crit=0;P.formCrit=0;G.enemies=[];G.rings=[];G.spawnLeft=0;};
  const crit0=COMBAT_CFG.crit,put=(x,y)=>{const e=spawnEnemy('wolf');Object.assign(e,{x:P.x+x,y:P.y+y,r:4,hp:1e7});return e;},lost=e=>1e7-e.hp;
  const slash=75;   // 실제 판의 베기 길이(시험용 기본 상태의 P.range는 더 길다)

  for(const [k,n,sum] of [['yus',1,1],['nj',2,1.1],['mh',3,.45]]){setup(k);const L=THRUST[k].len*RS*P.ld.baseS.m.area,x0=P.x;if(L<=slash*1.35)throw Error('thrust reach '+k+' '+L+' '+slash);
   const far=put(L*.9,0);far.r=16;const side=put(L*.85,20),back=put(-40,0);buildGrid();thrustMain(P.ld.baseS);const first=P.x;P.x=x0;thrustTick(.2);P.x=first;
   const probe=put(-300,0);damage(probe,mainHit(),-1,0,0,false,true,false,P.ld.baseS);const one=lost(probe);if(Math.abs(lost(far)/one-sum)>.02)throw Error('thrust damage '+k+' '+lost(far)/one);
   if(lost(back)||(k==='yus'&&lost(side)))throw Error('thrust shape '+k);if(P.ld.artHits!==1||P.thr?.length)throw Error('thrust count '+k+P.ld.artHits);
   if(G.rings.filter(f=>f.fx==='thrust').length!==n)throw Error('thrust effect '+k);if((P.x!==x0)!==(k==='yus'))throw Error('lunge '+k);}
  COMBAT_CFG.crit=crit0;}
 // 소요검 3초식: 적이 있을 때만 켜져 3초 돌고 5초 쉰다
 {P=structuredClone(baseP);Object.assign(G,structuredClone(baseG));const q=rcNew(DISC.load(),'su');rollDisc(q,false);q.personality='의협심';q.lv=30;q.eq=newEq('sword');q.eq.cs=['syg','syg2','syg3',null,null];for(const i of q.eq.cs)if(i)DISC.load().own[i]=1;ldBuild({k:'head',q});P.ld.cs[2].lv=1;ldRecalc();P.cd=99;const S=P.ld.cs[2];P.ld.cs[1].lv=0;
  let n=0;const f=CSF.syg3;CSF.syg3=s=>{n++;f(s);};G.enemies=[];buildGrid();const run=t=>{n=0;for(let i=0;i<Math.round(t*60);i++){P.cd=99;csUpdate(1/60);}return n;};
  if(run(2))throw Error('pulse without enemy');const e=spawnEnemy('wolf');Object.assign(e,{x:P.x+30,y:P.y,hp:1e9});buildGrid();const on=run(3.05),off=run(PULSE.syg3.cd*S.m.cd*cdMul()-.2),again=run(.5);CSF.syg3=f;
  if(on!==12&&on!==13||off||!again)throw Error('pulse '+[on,off,again]);}
 // 어검술은 공통 초식이라 검·암기 기본 공격 모두에서 비검이 나간다
 for(const w of ['sj','yus','bd']){P=structuredClone(baseP);Object.assign(G,structuredClone(baseG));const q=rcNew(DISC.load(),'su');q.lv=50;q.eq=newEq(CS_DEF[w].w);q.eq.cs=[w,'ygs',null,null,null];DISC.load().own.ygs=1;ldBuild({k:'head',q});P.ld.cs[1].lv=2;ldRecalc();
  Object.assign(P,{dx:1,dy:0,inv:99,cd:0});G.enemies=[];G.proj=[];G.spawnLeft=0;buildGrid();csUpdate(.01);if(G.proj.filter(p=>p.fs).length!==P.fly||P.fly<2)throw Error('flying sword '+w);}
 // 베기 반경 안 120도는 맞고 뒤와 밖은 안 맞는다. 원형 베기 반경도 같다
 {P=structuredClone(baseP);Object.assign(G,structuredClone(baseG));const q=rcNew(DISC.load(),'su');rollDisc(q,false);q.personality='의협심';q.tal2=[];q.lv=1;q.eq=newEq('sword');ldBuild({k:'head',q});
  Object.assign(P,{dx:1,dy:0,inv:99,cd:99,targets:9});const hit=(deg,d)=>{G.enemies=[];G.rings=[];P.ld.artHits=0;const e=spawnEnemy('wolf');Object.assign(e,{hp:1e7,r:1,x:P.x+Math.cos(deg*Math.PI/180)*d,y:P.y+Math.sin(deg*Math.PI/180)*d});buildGrid();swingHwasan();return e.hp<1e7;};
  const r=P.range;if(!hit(0,r-2)||!hit(57,r-2)||!hit(-57,r-2)||hit(66,r-2)||hit(180,20)||hit(0,r+4))throw Error('slash area');
  G.enemies=[];P.ld.artHits=2;weaponHit();if(Math.abs(G.rings.at(-1).r1-r)>.01)throw Error('spin radius');}
 for(const key of Object.keys(SETS)){
   P=structuredClone(baseP);Object.assign(G,structuredClone(baseG));
   const q=rcNew(DISC.load(),'su');rollDisc(q,false);q.personality='의협심';q.lv=50;
   q.eq=newEq(CS_DEF[key].w);q.eq.cs[0]=key;
   DISC.load().own[key]=1;
   ldBuild({k:'head',q});
   if(P.ld.baseS?.id!==key)throw Error('first '+key);
   Object.assign(P,{dx:1,dy:0,inv:99,cd:99});
   G.enemies=[];G.spawnLeft=0;G.waveT=30;G.proj=[];G.np=[];G.rings=[];
   const e=spawnEnemy('wolf');
   for(let n=1;n<=3;n++){
     Object.assign(e,{hp:1e7,x:P.x+42,y:P.y,r:15});buildGrid();
     P.cd=0;
     csUpdate(.01);
     if(P.ld.w==='dagger')for(let j=0;j<6;j++)update(1/60,1/60);
     if(P.ld.artHits!==n%3||e.hp>=1e7)throw Error('primary hit '+key+' '+n);
   }
   if(kindOf(key)==='fist'?!G.np.some(p=>p.form==='wave'&&p.artKey===key):kindOf(key)==='staff'?!G.sfx.some(f=>f.k==='h_swirl'&&f.fam===key):!G.rings.some(f=>P.ld.w==='spear'?f.fx==='thrust'&&f.max===.42:f.fx===(P.ld.w==='blade'?'slam:'+key:P.ld.w==='sword'?'weaponSword':'weaponDarts')))throw Error('primary special '+key);
   render();results[key+'First']='PASS';
 }
 for(const id of ['sx','tsap']){
   P=structuredClone(baseP);Object.assign(G,structuredClone(baseG));
   G.enemies=[];P.dx=1;P.dy=0;
   const targets=[-60,70,150,210].map(offset=>{
     const e=spawnEnemy('wolf');Object.assign(e,{x:P.x+offset,y:P.y,hp:1e6,r:7});return e;
   });
   buildGrid();
   const slot=mkSlot('cs',1,id,0);slot.m=csMods(slot.def,1,false);
   CSF[id](slot);
   const hit=targets.map(e=>Number(e.hp<1e6)).join('');
   if(hit!==(id==='sx'?'1110':'0100'))throw Error(id+' geometry '+hit);
 }
 const old=structuredClone(DISC.load()),member=old.list[0]||rcNew(old,'su');
 old.list=[member];member.eq=newEq('sword');member.eq.cs=['sj','iyc2','iyc3',null,null];
 old.own.iyc2=1;member.pf={iyc:5,iyc2:20};
 discMigrate(old);
 if(!old.own.iyc||member.pf.iyc!==20||member.eq.cs[1]!=='iyc'||member.eq.cs[2])throw Error('old form');
 results.migration=results.geometry='PASS';
 return results;
};
"""
            return r.fulfill(body=body,content_type='application/javascript')
        return r.continue_()
    page.route('**/*',route)
    page.goto(f'http://127.0.0.1:{server.server_port}/?test=1')
    print(page.evaluate('audit()'))
    b.close()
    server.shutdown()
