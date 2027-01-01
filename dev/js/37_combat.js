/* ---------- 1단계: 타격(경직·밀려남·강인도·출혈) · 주초식/보조 초식 동작 ---------- */
const SRC_DOT={id:'dot',dot:1,mot:'dot',po:0,rh:0},SRC_BLEED={id:'dot',dot:1,mot:'dot',po:0,rh:0,out:0},SRC_BURN={id:'burn',dot:1,mot:'dot',po:0,rh:.25};
const SRC_HY={id:'hy',mot:'mvhit',po:.5,rh:0,bl:1};
const SRC_UH={id:'ultw',w:'sword',mot:'slash',po:1,ult:1,rh:.24},SRC_UD={id:'ultw',w:'dagger',mot:'throw',po:.5,ult:1};
function hitFx(e,d,kx,ky,src){
  if(e.reaper)return;
  if(P.poison&&P.ld.w!=='dagger'&&src===P.ld.baseS){
    e.psn=Math.min(3,(e.pT>0?e.psn:0)+1);e.pT=3*P.dotK;
  }
  if(EXTRA_CS[src.id]&&!MOVED[src.id]&&src.id!=='odj3'||src.id==='iyc'||src.id==='ygs')
    skillBurst("spark:"+src.id,e.x,e.y,25,.19,Math.atan2(ky,kx));
  if(CS_DEF[src.id]?.sub==='axe')axeShred(e);
  const D=ET[e.t],boss=!!D.boss,el=!!D.elite,M=MOT[src.mot||'mvhit'];
  if(e.pom&&!(e.brk>0)&&src.po){e.po-=src.po*(src.ult?3:1);if(e.po<=0){e.po=0;e.brk=BRK_T;e.stun=Math.max(e.stun||0,BRK_T);}}
  if(!(e.brk>0)){if(M.st&&!boss)e.stun=Math.max(e.stun||0,M.st*(el?.5:1));
    if(!boss&&!(e.frz>0)&&M.kb){const l=Math.hypot(kx,ky)||1,v=M.kb*KB_RS*(el?.3:1)*9;e.kx=kx/l*v;e.ky=ky/l*v;}}
  if((src.w==='sword'&&!src.dot)||src.bl){e.blD=d;e.bl=e.blT>0?Math.min((P.ld&&P.ld.blMax)||3,e.bl+1):1;e.blT=BLEED_T*P.dotK;if(e.bl===1){e.blk=0.5;bfx('bleed',e.x,e.y-10,48,.35);}}}

/* ---------- 주초식(기본 공격) ---------- */
let hookLock=0;
/* 공통 초식 어검술: 기본 공격마다 비검. 검과 암기 모두 쓴다 (사용자 12/31) */
const FLY_HIT=.5;   // 비검 한 자루 피해 = 기본 공격 1타의 절반
function flySwords(a0){for(let i=0;i<P.fly;i++){const a=a0+(i-(P.fly-1)/2)*0.2;
  G.proj.push({x:P.x,y:P.y-4,vx:Math.cos(a)*520,vy:Math.sin(a)*520,a,life:0.7*P.natureArea,pierce:2+P.fly,bounce:0,hits:[],m:2.2*P.flyM,fs:1,src:P.ld.ygsS,dmg:mainHit()*FLY_HIT*P.flyM});}}
function mainHitHook(B){if(B.w!=='sword'&&B.w!=='spear')return;
  if(P.ny)discLeaf();
  flySwords(Math.atan2(P.dy,P.dx));
  if(P.dbl&&!hookLock&&B.def.basic==='thrust'){hookLock=1;thrustMain(P.ld.iycS&&Object.assign({},B,{out:P.ld.iycS.out,inLv:P.ld.iycS.inLv}));hookLock=0;}
}
/* 찌르기 1초식(유성검법·매화검법·뇌전일섬). 모양과 횟수는 34_csdef THRUST. 여러 번 찔러도 무기 3타는 공격 한 번에 한 번만 센다. 유성검법만 앞으로 파고든다 */
const triHit=(e,dx,dy,L,HW)=>{const x=e.x-P.x,y=e.y-P.y,t=Math.max(0,Math.min(L,x*dx+y*dy));return Math.hypot(x-dx*t,y-dy*t)<=HW*(1-.8*t/L)+e.r*.8;};
function thrustOne(S,key,a,hit,shot){const T=THRUST[key],L=T.len*RS*S.m.area,HW=T.w*RS*Math.sqrt(S.m.area),dx=Math.cos(a),dy=Math.sin(a);let landed=false,far=0;
  query(P.x+dx*L/2,P.y+dy*L/2,L/2+HW,tmp);
  for(const e of tmp.slice())if(!e.dead&&triHit(e,dx,dy,L,HW)){landed=true;far=Math.max(far,Math.min(L,(e.x-P.x)*dx+(e.y-P.y)*dy));damage(e,hit,dx,dy,0,false,true,false,S);}
  skillBurst('thrust',P.x,P.y-6,L,.34,a,{tri:HW,family:key==='sp3'?P.ld.baseS.id:setOf(key)});
  if(key==='yus'&&P.sec.s_yus)secBurst(P.x+dx*(far||L),P.y+dy*(far||L),75,hit*.5,'yus3');
  if(landed&&shot&&!shot.done){shot.done=true;if(!shot.hook)weaponHit();}}
function thrustTick(dt){const q=P.thr;if(!q)return;let j=0;for(const o of q){o.t-=dt;if(o.t<=0){thrustOne(o.S,o.key,o.a,o.hit,o.shot);SND.sfx('sfx_sword_slash',{vol:.5,rate:1.45});}else q[j++]=o;}q.length=j;}
function thrustMain(S){const key=P.ld.baseS.id,T=THRUST[key],dx=P.dx,dy=P.dy,a=Math.atan2(dy,dx),hit=mainHit(),shot={hook:hookLock};P.atkT=P.atkMax=0.3;SND.sfx('sfx_sword_slash',{vol:.6,rate:1.25});
  for(const [t,da,m] of T.hits)if(t)(P.thr||(P.thr=[])).push({t,S,key,a:a+da,hit:hit*m,shot});else thrustOne(S,key,a+da,hit*m,shot);
  if(key==='yus'){P.x+=dx*32*RS;P.y+=dy*32*RS;pushObs(P,P.r);clampArena(P);}if(Math.abs(dx)>0.2)P.face=dx<0?-1:1;mainHitHook(S);}

/* ---------- 보조 초식(재사용 대기) ---------- */
const aimAng=()=>{const t=nearest(RNG_D);return t?Math.atan2(t.y-P.y,t.x-P.x):Math.atan2(P.dy,P.dx);};
const CSF={
  syg3(S){const R=110*RS*S.m.area;sfx({k:'h_swirl',fam:'syg',follow:1,oy:2,sc:R*2.05/96,dur:0.3,alpha:.8});query(P.x,P.y,R,tmp);
    for(const e of tmp.slice())if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=R+e.r)damage(e,S.def.dmg*atkMul(),e.x-P.x,e.y-P.y,0,false,false,true,S);},
  tlm3(S){skillBurst('tlmnet',P.x,P.y,92,.5);const n=12+4*S.m.cnt+(P.ld.art==='tlm'?P.artCount:0)+(P.sec.s_tlm?4:0);SND.sfx('sfx_dart',{vol:.6,rate:.8});
    for(let i=0;i<n;i++){const a=i/n*6.283;G.proj.push({x:P.x,y:P.y,vx:Math.cos(a)*470,vy:Math.sin(a)*470,a,life:1.1*P.plife,pierce:P.pierce,bounce:0,hits:[],dmg:S.def.dmg*atkMul()*P.ddm,src:S});}},
  dwg2(S){const a=Math.atan2(P.dy,P.dx);SND.sfx('sfx_sword_energy',{vol:.6});
    G.np.push({x:P.x,y:P.y-6,vx:Math.cos(a)*700,vy:Math.sin(a)*700,life:400*RS_R/700,r:14*S.m.area,pierce:999,dmg:S.def.dmg*atkMul(),hits:[],sh:'qi',src:S});},
  shb2(S){const b=aimAng(),n=5+S.m.cnt;SND.sfx('sfx_dart',{vol:.55,rate:1.15});
    for(let i=0;i<n;i++){const a=b+(i/(n-1)-.5)*1.047;G.proj.push({x:P.x,y:P.y,vx:Math.cos(a)*470,vy:Math.sin(a)*470,a,life:0.9*P.plife,pierce:P.pierce,bounce:0,hits:[],dmg:S.def.dmg*atkMul()*P.ddm,src:S});}},
  chh(S){const b=aimAng(),n=2+S.m.cnt;SND.sfx('sfx_poison_needle',{vol:.4});
    for(let i=0;i<n;i++){const a=b+(i-(n-1)/2)*0.7;G.np.push({x:P.x,y:P.y-6,vx:Math.cos(a)*420,vy:Math.sin(a)*420,life:1.6,r:6,pierce:1,dmg:CS_DEF.chh.dmg*atkMul(),hits:[],sh:'needle',home:1,psn:1,src:S});}},
  byt(S){const t=nearest(RNG_D);if(!t)return;G.dz.push({x:t.x,y:t.y,r:90*RS*S.m.area,t:0.5,k:1e9,kind:'byt',dmg:CS_DEF.byt.dmg*atkMul(),src:S});SND.sfx('sfx_dart',{vol:.4,rate:.6});}};

// 추가 공격은 일반 타격과 별개이며 추가타·관통으로 다시 충전되지 않는다.
function weaponHit(){
  const L=P.ld;
  if(++L.artHits<3)return;
  L.artHits=0;
  if(L.w==='dagger'){L.artPending=(L.artPending||0)+1;return;}
  if(L.baseS?.def.sub){L.baseS.def.sub==='staff'?staffThird():axeThird();return;}
  if(L.w==='fist'){fistThird();return;}
  if(L.w==='blade'){bladeThird();return;}
  if(L.w==='spear'){spearThird();return;}
  const radius=P.range*(P.sec.edge?2:1),hit=mainHit();
  skillBurst('weaponSword',P.x,P.y,radius,.38);if(P.sec.edge)ring(P.x,P.y,P.range,radius,.3,'#9fc3ff');
  secThird();
  SND.sfx('sfx_sword_spin',{vol:.7});
  query(P.x,P.y,radius,tmp);
  for(const e of tmp.slice())if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=radius+e.r)
    damage(e,hit,e.x-P.x,e.y-P.y,380,true,true,false,L.baseS);
}
function artDarts(){
  const hit=mainHit(),n=P.sec.s_tlm?16:8;
  skillBurst(n>8?'tlmnet':'weaponDarts',P.x,P.y,n>8?92:52,n>8?.5:.32);secThird();
  SND.sfx('sfx_dart',{vol:.7});
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n;
    G.proj.push({x:P.x,y:P.y,a,vx:Math.cos(a)*470,vy:Math.sin(a)*470,
      life:1.1*P.plife,pierce:1,bounce:0,hits:[],dmg:hit,src:P.ld.baseS,weaponDart:true});
  }
}

/* ---------- 경공 효과 ---------- */
const SRC_AYB={id:'ayb',mot:'mvhit',po:.5,nofx:1},SRC_GGB={id:'ggb',mot:'quake',po:.5,nofx:1};
/* 기본 공격 1타. 무공 등급에 따라 1초식 피해가 다르다 */
const mainHit=()=>{const B=P.ld.baseS;return (B?B.def.dmg*(B.w==='dagger'?P.ddm:P.mdmg):45*P.mdmg)*atkMul();};
function dashFx(when){mvWind(when);
  if(when==='start'&&P.sec.swiftStep)G.sz.push({k:'shade',x:P.x,y:P.y,face:P.face,t:.45});
  if(when==='start'&&P.ayb){const b=Math.atan2(-P.dy,-P.dx);for(let i=-1;i<=1;i++){const a=b+i*0.2;G.proj.push({x:P.x,y:P.y,vx:Math.cos(a)*470,vy:Math.sin(a)*470,a,life:1*P.plife,pierce:1,bounce:0,hits:[],dmg:20*P.ddm*atkMul(),src:SRC_AYB});}}
  if(when==='start'&&P.wind){P.windOn=1;P.wx=P.x;P.wy=P.y;}
  if(when==='end'&&P.quake){const Q=MVFX.quake,R=Q.r*RS,d=Q.dmg*mainHit()*P.quake;query(P.x,P.y,R,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||e.reaper||Math.hypot(e.x-P.x,e.y-P.y)>R+e.r)continue;damage(e,d,e.x-P.x,e.y-P.y,0,false,false,true,SRC_GGB);}
    ring(P.x,P.y,10,R,.35,'#ffd36b');ring(P.x,P.y,6,R*.6,.25,'#c9a15a');G.shake=Math.max(G.shake,5);SND.sfx('sfx_monster_hit',{vol:.6,rate:.55});
    for(let i=0;i<14;i++){const a=i/14*6.283;part(P.x+Math.cos(a)*R*.5,P.y+14+Math.sin(a)*R*.3,Math.cos(a)*90,Math.sin(a)*50-30,.4,'#c9a15a',3);}}
  if(when==='end'&&P.dsm){const R=100*RS;query(P.x,P.y,R,tmp);for(const e of tmp){if(e.dead||e.reaper||ET[e.t].boss||Math.hypot(e.x-P.x,e.y-P.y)>R+e.r)continue;e.stun=Math.max(e.stun||0,0.5*P.dsm*(ET[e.t].elite?.5:1));}ring(P.x,P.y,10,R,.35,'#e6f3ff');}}

// 기존 검기 투사체와 땅울림 범위 판정을 사용한다.
function artBolt(S,a,form,hit,key,tone){
  const home=form==='hunt'||form==='venom',speed=home?420:620;
  G.np.push({x:P.x,y:P.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
    life:(home?1.4:.65)*P.natureArea,r:(form==='wave'?21:form==='fan'?8:12)*S.m.area,
    pierce:home||form==='poison'?1:form==='fan'?2:999,dmg:hit,hits:[],sh:'qi',
    home,psn:form==='venom'||form==='poison',src:S,artKey:key,form,tone});
}
for(const id of Object.keys(EXTRA_CS))if(!MOVED[id])CSF[id]=S=>{
  const d=S.def,hit=d.dmg*atkMul(),r=95*RS*S.m.area;
  if(id==='tsap'){thrustOne(S,id,Math.atan2(P.dy,P.dx),hit);SND.sfx('sfx_sword_slash',{vol:.45,rate:1.35});return;}
  if(id==='sx'){
    // Both collision and trail use this same oriented capsule.
    const a=Math.atan2(P.dy,P.dx),dx=Math.cos(a),dy=Math.sin(a),scale=S.m.area;
    const from=-74*scale,to=158*scale,width=19*scale;
    query(P.x,P.y,to+width,tmp);
    for(const e of tmp.slice()){
      const x=e.x-P.x,y=e.y-P.y,t=Math.max(from,Math.min(to,x*dx+y*dy));
      if(!e.dead&&Math.hypot(x-dx*t,y-dy*t)<=width+e.r)
        damage(e,hit,dx,dy,0,false,true,false,S);
    }
    skillBurst(id,P.x,P.y,to,.32,a,{from,width});
    SND.sfx('sfx_sword_slash',{vol:.45,rate:1.1});
  }else if(d.mot==='quake'){
    query(P.x,P.y,r,tmp);
    for(const e of tmp.slice())if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=r+e.r)
      damage(e,hit,0,0,0,false,false,false,S);
    skillBurst(id,P.x,P.y,r,id==='bud'?1:.48);
  }else{
    const a=aimAng(),form=EXTRA_CS[id][5];
    for(const delta of form==='fan'?[-.38,0,.38]:[0])
      artBolt(S,a+delta,form,hit,setOf(id),id==='tjh2'?delta<0?'tjA':delta>0?'tjB':'sj':null);
  }
};
/* 무극검법 (사용자 2027-01-02) */
Object.assign(CSF,{
  /* 무극파: 앞 넓은 부채꼴을 밀어낸다 */
  mk2(S){const a=Math.atan2(P.dy,P.dx),R=150*RS*S.m.area,hit=S.def.dmg*atkMul();SND.sfx('sfx_sword_energy',{vol:.6,rate:.85});G.shake=Math.max(G.shake,3);
    for(const e of query(P.x,P.y,R,[])){if(e.dead)continue;const x=e.x-P.x,y=e.y-P.y,d=Math.hypot(x,y)||1;if(d>R+e.r)continue;let q=Math.atan2(y,x)-a;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)>1.15+Math.min(.6,e.r/d))continue;
      damage(e,hit,x,y,0,false,true,false,S);if(!e.dead&&!ET[e.t].boss){const v=ET[e.t].elite?170:520;e.kx=x/d*v;e.ky=y/d*v;}}
    skillBurst('sj',P.x,P.y,R/MAIN_FX.r,.34,a,{family:'mk',half:1.15,flip:0});for(const o of [-.55,0,.55]){artBolt(S,a+o,'wave',0,'mk');const p=G.np.at(-1);p.hits={includes:()=>true,push(){}};p.life*=.6;}},
  /* 무극귀일: 주위를 한 번에. 치명타 확률 3배 */
  mk3(S){const R=135*RS*S.m.area,hit=S.def.dmg*atkMul(),k=P.critK;P.critK=(k||1)*3;
    for(const e of query(P.x,P.y,R,[]))if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=R+e.r)damage(e,hit,e.x-P.x,e.y-P.y,0,false,true,false,S);P.critK=k;
    sfx({k:'h_swirl',fam:'mk',follow:1,oy:2,sc:R*2.05/96,dur:.5,alpha:.95});sfx({k:'h_swirl',fam:'sj',follow:1,oy:2,sc:R*1.25/96,dur:.4,alpha:.7});ring(P.x,P.y,14,R,.45,'#ffe9a8');G.shake=Math.max(G.shake,5);SND.sfx('sfx_sword_spin',{vol:.8,rate:.8});}});
