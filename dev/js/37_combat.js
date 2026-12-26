/* ---------- 1단계: 타격(경직·밀려남·강인도·출혈) · 주초식/보조 초식 동작 · 절초 ---------- */
const SRC_DOT={id:'dot',dot:1,mot:'dot',po:0,rh:0},SRC_BURN={id:'burn',dot:1,mot:'dot',po:0,rh:.25};
const SRC_HY={id:'hy',mot:'mvhit',po:.5,rh:0,bl:1};
const SRC_UH={id:'ultw',w:'sword',mot:'slash',po:1,ult:1,rh:.24},SRC_UD={id:'ultw',w:'dagger',mot:'throw',po:.5,ult:1};
function hitFx(e,d,kx,ky,src){
  if(e.reaper)return;
  const D=ET[e.t],boss=!!D.boss,el=!!D.elite,M=MOT[src.mot||'mvhit'];
  if(e.pom&&!(e.brk>0)&&src.po){e.po-=src.po*(src.ult?3:1);if(e.po<=0){e.po=0;e.brk=BRK_T;e.stun=Math.max(e.stun||0,BRK_T);}}
  if(!(e.brk>0)){if(M.st&&!boss)e.stun=Math.max(e.stun||0,M.st*(el?.5:1));
    if(!boss&&!(e.frz>0)&&M.kb){const l=Math.hypot(kx,ky)||1,v=M.kb*KB_RS*(el?.3:1)*9;e.kx=kx/l*v;e.ky=ky/l*v;}}
  if((src.w==='sword'&&!src.dot)||src.bl){e.blD=d;e.bl=e.blT>0?Math.min((P.ld&&P.ld.blMax)||3,e.bl+1):1;e.blT=BLEED_T;if(e.bl===1){e.blk=0.5;bfx('bleed',e.x,e.y-10,48,.35);}}}

/* ---------- 주초식(기본 공격) ---------- */
let hookLock=0;
function mainHitHook(B){if(B.w!=='sword')return;
  if(P.ny)discLeaf();
  if(P.fly){const a0=Math.atan2(P.dy,P.dx);for(let i=0;i<P.fly;i++){const a=a0+(i-(P.fly-1)/2)*0.2;G.proj.push({x:P.x,y:P.y-4,vx:Math.cos(a)*520,vy:Math.sin(a)*520,a,life:0.7,pierce:2+P.fly,bounce:0,hits:[],m:2.2*P.flyM,fs:1,src:P.ld.ygsS,dmg:44*atkMul()*P.flyM});}}
  if(P.dbl&&!hookLock&&B.id==='yus'&&Math.random()<Math.min(.8,.15*P.dbl+P.dblB)){hookLock=1;MAINF.yus(P.ld.iycS&&Object.assign({},B,{out:P.ld.iycS.out,inLv:B.inLv}));hookLock=0;}
  else if(P.dbl&&!hookLock&&B.id==='syg'&&Math.random()<Math.min(.8,.15*P.dbl+P.dblB))sygHit(B);}
function sygHit(B){const R=110*RS*B.m.area;query(P.x,P.y,R,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>R+e.r)continue;damage(e,CS_DEF.syg.dmg*atkMul(),e.x-P.x,e.y-P.y,0,false,false,true,B);}}
function sygTick(S,dt){S.tk=(S.tk||0)-dt;if(S.tk>0)return;S.tk+=0.25;if(S.tk<0)S.tk=0.25;const R=110*RS*S.m.area;
  sfx({k:'h_swirl',follow:1,oy:2,sc:R*2.05/96,dur:0.3,alpha:.55});sygHit(S);
  S.hk=(S.hk||0)+1;if(S.hk>=4){S.hk=0;SND.sfx('sfx_sword_slash',{vol:.4,rate:1.3});mainHitHook(S);}}
const MAINF={
  syg(){},
  yus(S){const L=140*RS*S.m.area,HW=40*RS/2,dx=P.dx,dy=P.dy,a=Math.atan2(dy,dx);P.atkT=P.atkMax=0.3;SND.sfx('sfx_sword_slash',{vol:.6,rate:1.25});
    query(P.x+dx*L/2,P.y+dy*L/2,L/2+HW,tmp);const hit=tmp.slice();
    for(const e of hit){if(e.dead)continue;const ex=e.x-P.x,ey=e.y-P.y,t=Math.max(0,Math.min(L,ex*dx+ey*dy));if(Math.hypot(ex-dx*t,ey-dy*t)>HW+e.r*0.8)continue;damage(e,CS_DEF.yus.dmg*atkMul(),dx,dy,0,false,true,false,S);}
    sfx({k:'h_fsword',x:P.x+dx*L*.5,y:P.y+dy*L*.5-6,ang:a,sc:L/80,dur:0.2,fl:Math.cos(a)<0});bfx('slash',P.x+dx*L*.55,P.y+dy*L*.55-8,L*.9,.25,a);
    P.x+=dx*32*RS;P.y+=dy*32*RS;pushObs(P,P.r);clampArena(P);if(Math.abs(dx)>0.2)P.face=dx<0?-1:1;mainHitHook(S);},
  tlm(S){const n=12+4*S.m.cnt;SND.sfx('sfx_dart',{vol:.6,rate:.8});P.atkT=P.atkMax=0.3;
    for(let i=0;i<n;i++){const a=i/n*6.283;G.proj.push({x:P.x,y:P.y,vx:Math.cos(a)*470,vy:Math.sin(a)*470,a,life:1.1*P.plife,pierce:P.pierce,bounce:0,hits:[],dmg:CS_DEF.tlm.dmg*atkMul()*P.ddm,src:S});}}};

/* ---------- 보조 초식(재사용 대기) ---------- */
const aimAng=()=>{const t=nearest(RNG_D);return t?Math.atan2(t.y-P.y,t.x-P.x):Math.atan2(P.dy,P.dx);};
const CSF={
  dwg(S){const a=Math.atan2(P.dy,P.dx);SND.sfx('sfx_sword_energy',{vol:.6});
    G.np.push({x:P.x,y:P.y-6,vx:Math.cos(a)*700,vy:Math.sin(a)*700,life:400*RS_R/700,r:14*S.m.area,pierce:999,dmg:CS_DEF.dwg.dmg*atkMul(),hits:[],sh:'qi',src:S});},
  shb(S){const b=aimAng(),n=5+S.m.cnt;SND.sfx('sfx_dart',{vol:.55,rate:1.15});
    for(let i=0;i<n;i++){const a=b+(i/(n-1)-.5)*1.047;G.proj.push({x:P.x,y:P.y,vx:Math.cos(a)*470,vy:Math.sin(a)*470,a,life:0.9*P.plife,pierce:P.pierce,bounce:0,hits:[],dmg:CS_DEF.shb.dmg*atkMul()*P.ddm,src:S});}},
  chh(S){const b=aimAng(),n=2+S.m.cnt;SND.sfx('sfx_poison_needle',{vol:.4});
    for(let i=0;i<n;i++){const a=b+(i-(n-1)/2)*0.7;G.np.push({x:P.x,y:P.y-6,vx:Math.cos(a)*420,vy:Math.sin(a)*420,life:1.6,r:6,pierce:1,dmg:CS_DEF.chh.dmg*atkMul(),hits:[],sh:'needle',home:1,psn:1,src:S});}},
  byt(S){const t=nearest(RNG_D);if(!t)return;G.dz.push({x:t.x,y:t.y,r:90*RS*S.m.area,t:0.5,k:1e9,kind:'byt',dmg:CS_DEF.byt.dmg*atkMul(),src:S});SND.sfx('sfx_dart',{vol:.4,rate:.6});}};

/* ---------- 경공 효과 ---------- */
const SRC_AYB={id:'ayb',mot:'mvhit',po:.5,nofx:1},SRC_GGB={id:'ggb',mot:'quake',po:.5,nofx:1};
const mainHit=()=>{const B=P.ld.baseS;return (!B||B.id==='sj'?45*P.mdmg:B.id==='bd'?20*P.ddm:B.def.dmg)*atkMul();};
function dashFx(when){
  if(when==='start'&&P.ayb){const b=Math.atan2(-P.dy,-P.dx);for(let i=-1;i<=1;i++){const a=b+i*0.2;G.proj.push({x:P.x,y:P.y,vx:Math.cos(a)*470,vy:Math.sin(a)*470,a,life:1*P.plife,pierce:1,bounce:0,hits:[],dmg:20*P.ddm*atkMul(),src:SRC_AYB});}}
  if(when==='start'&&P.wind){P.windOn=1;P.wx=P.x;P.wy=P.y;}
  if(when==='end'&&P.quake){const Q=MVFX.quake,R=Q.r*RS,d=Q.dmg*mainHit()*P.quake;query(P.x,P.y,R,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||e.reaper||Math.hypot(e.x-P.x,e.y-P.y)>R+e.r)continue;damage(e,d,e.x-P.x,e.y-P.y,0,false,false,true,SRC_GGB);}
    ring(P.x,P.y,10,R,.35,'#ffd36b');ring(P.x,P.y,6,R*.6,.25,'#c9a15a');G.shake=Math.max(G.shake,5);SND.sfx('sfx_monster_hit',{vol:.6,rate:.55});
    for(let i=0;i<14;i++){const a=i/14*6.283;part(P.x+Math.cos(a)*R*.5,P.y+14+Math.sin(a)*R*.3,Math.cos(a)*90,Math.sin(a)*50-30,.4,'#c9a15a',3);}}
  if(when==='end'&&P.dsm){const R=100*RS;query(P.x,P.y,R,tmp);for(const e of tmp){if(e.dead||e.reaper||ET[e.t].boss||Math.hypot(e.x-P.x,e.y-P.y)>R+e.r)continue;e.stun=Math.max(e.stun||0,0.5*P.dsm*(ET[e.t].elite?.5:1));}ring(P.x,P.y,10,R,.35,'#e6f3ff');}}

/* ---------- 절초: 필살기 칸의 초식(없으면 기본 초식)을 크게 한 번. 속성·음양 효과는 맞은 적마다 첫 타에 ---------- */
const jcIn=e=>Math.abs(e.x-P.x)<VW/2+e.r&&Math.abs(e.y-P.y)<VH/2+e.r;
function jcHit(J,e,d,src){const h=e.hp;damage(e,d,e.x-P.x,e.y-P.y,0,true,false,false,src);J.sum+=Math.max(0,h-Math.max(0,e.hp));}
function jcElem(J,e){if(e.dead||e.reaper)return;const el=J.el,boss=!!ET[e.t].boss;
  if(el==='metal'){e.vulT=5;e.bl=Math.max(e.bl,3);e.blT=3;e.blD=J.hit;e.blk=e.blk||0.5;}
  else if(el==='wood')e.root=2;
  else if(el==='water')e.frz=2;
  else if(el==='earth'&&!boss)e.stun=(e.stun||0)+1;}
const jcBurn=(J,x,y)=>G.dz.push({x,y,r:40,t:3,k:0,dmg:J.hit*0.05,kind:'burn'});
function jcBoom(J,x,y){const R=90*RS;query(x,y,R,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-x,e.y-y)>R+e.r)continue;damage(e,J.hit*0.5,e.x-x,e.y-y,0,true,false,false,Object.assign({},J.src,{po:0}));}
  ring(x,y,10,R,.4,'#ffd36b');sfx({k:'h_burst',x,y:y+18,sc:1,dur:0.45,g:1});G.ult=Math.min(100,G.ult+20);}
function jcEnd(J){if(J.el==='wood')heal(P.maxHp*.1*(P.woodHeal||1));if(J.yy==='yin')heal(Math.min(J.sum*.1,P.maxHp*.2));}
function jeolcho(){const L=P.ld,basic=L.ult==null,S=(!basic&&L.cs[L.ult])||L.cs[0],simD=L.sim?SIM_DEF[L.sim.id]:null;
  const mul=basic?ULT_BASE:ULT_MUL[S.def.gr],area=basic?1:ULT_AREA[S.def.gr];
  const el=basic?(simD?simD.el:'none'):S.def.el,yy=basic?(simD?simD.yy:null):S.def.yy;
  const sword=S.w==='sword',mot=sword?'slash':'throw';
  const J={el,yy,sum:0,hit:S.def.dmg*mul*atkMul()*(el==='none'?1.2:1),
    src:{id:'ult',w:S.w,mot,po:MOT[mot].po,ult:1,out:S.out,inLv:S.inLv,rh:0}};
  banner((basic?'기본':S.def.nm||MUG[S.id].n)+' 절초');G.ultNow=1;
  if(el==='earth')P.drT=3;
  if(sword){const dx=P.dx,dy=P.dy,len=Math.hypot(VW,VH),a=Math.atan2(dy,dx),x0=P.x,y0=P.y;
    const hit=G.enemies.filter(e=>{if(e.dead)return false;const ex=e.x-x0,ey=e.y-y0,t=Math.max(0,Math.min(len,ex*dx+ey*dy));return Math.hypot(ex-dx*t,ey-dy*t)<e.r+24*area;});
    for(const e of hit){if(e.dead)continue;jcHit(J,e,J.hit,J.src);jcElem(J,e);}
    const end=Math.min(VW/2/(Math.abs(dx)||1e-6),VH/2/(Math.abs(dy)||1e-6));   // 화면 안 끝점
    for(let i=1;i<=5;i++)bfx('slash',x0+dx*end*i/5,y0+dy*end*i/5-8,110*area,.3,a);
    bfx('impact',x0+dx*end,y0+dy*end-8,120*area,.35);G.jcLine={x0,y0:y0-8,x1:x0+dx*len,y1:y0+dy*len-8,w:24*area,t:.3,max:.3};
    if(el==='fire')for(let i=1;i<=6;i++)jcBurn(J,x0+dx*end*i/6,y0+dy*end*i/6);
    jcEnd(J);if(yy==='yang')G.jc={sw:1,t:.3,x:x0+dx*end,y:y0+dy*end,J};}
  else{const list=G.enemies.filter(e=>!e.dead&&jcIn(e));
    if(el==='fire')for(const e of list.slice(0,6))jcBurn(J,e.x,e.y);
    G.jc={list,t:0,n:0,J};
    for(let i=0;i<24;i++){const a=i/24*6.283;G.np.push({x:P.x,y:P.y-6,vx:Math.cos(a)*560,vy:Math.sin(a)*560,life:.6,r:0,pierce:1,dmg:0,hits:[],sh:'needle',deco:1});}}
  G.ultNow=0;}
function jcUpdate(dt){const c=G.jc;c.t-=dt;if(c.t>0)return;G.ultNow=1;
  if(c.sw){G.jc=null;jcBoom(c.J,c.x,c.y);G.ultNow=0;return;}
  const J=c.J,src=c.n?Object.assign({},J.src,{po:0}):J.src;
  for(const e of c.list){if(e.dead)continue;jcHit(J,e,J.hit/6,src);if(!c.n)jcElem(J,e);}
  c.t=0.1;if(++c.n>=6){G.jc=null;jcEnd(J);if(J.yy==='yang')jcBoom(J,P.x,P.y);}
  G.ultNow=0;}
