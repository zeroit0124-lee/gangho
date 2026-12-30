/* ---------- 1단계: 타격(경직·밀려남·강인도·출혈) · 주초식/보조 초식 동작 ---------- */
const SRC_DOT={id:'dot',dot:1,mot:'dot',po:0,rh:0},SRC_BURN={id:'burn',dot:1,mot:'dot',po:0,rh:.25};
const SRC_HY={id:'hy',mot:'mvhit',po:.5,rh:0,bl:1};
const SRC_UH={id:'ultw',w:'sword',mot:'slash',po:1,ult:1,rh:.24},SRC_UD={id:'ultw',w:'dagger',mot:'throw',po:.5,ult:1};
function hitFx(e,d,kx,ky,src){
  if(e.reaper)return;
  if(EXTRA_CS[src.id]||src.id==='iyc'||src.id==='ygs')
    skillBurst(src.id,e.x,e.y,25,.19,Math.atan2(ky,kx));
  const D=ET[e.t],boss=!!D.boss,el=!!D.elite,M=MOT[src.mot||'mvhit'];
  if(e.pom&&!(e.brk>0)&&src.po){e.po-=src.po*(src.ult?3:1);if(e.po<=0){e.po=0;e.brk=BRK_T;e.stun=Math.max(e.stun||0,BRK_T);}}
  if(!(e.brk>0)){if(M.st&&!boss)e.stun=Math.max(e.stun||0,M.st*(el?.5:1));
    if(!boss&&!(e.frz>0)&&M.kb){const l=Math.hypot(kx,ky)||1,v=M.kb*KB_RS*(el?.3:1)*9;e.kx=kx/l*v;e.ky=ky/l*v;}}
  if((src.w==='sword'&&!src.dot)||src.bl){e.blD=d;e.bl=e.blT>0?Math.min((P.ld&&P.ld.blMax)||3,e.bl+1):1;e.blT=BLEED_T;if(e.bl===1){e.blk=0.5;bfx('bleed',e.x,e.y-10,48,.35);}}}

/* ---------- 주초식(기본 공격) ---------- */
let hookLock=0;
function mainHitHook(B){if(B.w!=='sword')return;
  if(P.ny)discLeaf();
  if(P.fly){const a0=Math.atan2(P.dy,P.dx);for(let i=0;i<P.fly;i++){const a=a0+(i-(P.fly-1)/2)*0.2;G.proj.push({x:P.x,y:P.y-4,vx:Math.cos(a)*520,vy:Math.sin(a)*520,a,life:0.7*P.natureArea,pierce:2+P.fly,bounce:0,hits:[],m:2.2*P.flyM,fs:1,src:P.ld.ygsS,dmg:44*atkMul()*P.flyM});}}
  if(P.dbl&&!hookLock&&B.id==='yus'&&Math.random()<Math.min(.8,.15*P.dbl+P.dblB)){hookLock=1;MAINF.yus(P.ld.iycS&&Object.assign({},B,{out:P.ld.iycS.out,inLv:B.inLv}));hookLock=0;}
  else if(P.dbl&&!hookLock&&B.id==='syg'&&Math.random()<Math.min(.8,.15*P.dbl+P.dblB))sygHit(B,true);}
function sygHit(B,extra=false){let landed=false;const R=110*RS*B.m.area;query(P.x,P.y,R,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>R+e.r)continue;landed=true;damage(e,CS_DEF.syg.dmg*atkMul(),e.x-P.x,e.y-P.y,0,false,false,true,B);}if(landed&&!extra)mainArtHit();}
function sygTick(S,dt){S.tk=(S.tk||0)-dt;if(S.tk>0)return;S.tk+=0.25*cdMul();if(S.tk<0)S.tk=0.25;const R=110*RS*S.m.area;
  sfx({k:'h_swirl',follow:1,oy:2,sc:R*2.05/96,dur:0.3,alpha:.55});sygHit(S);
  S.hk=(S.hk||0)+1;if(S.hk>=4){S.hk=0;SND.sfx('sfx_sword_slash',{vol:.4,rate:1.3});mainHitHook(S);}}
const MAINF={
  syg(){},
  yus(S){let landed=false;const L=140*RS*S.m.area,HW=40*RS/2,dx=P.dx,dy=P.dy,a=Math.atan2(dy,dx);P.atkT=P.atkMax=0.3;SND.sfx('sfx_sword_slash',{vol:.6,rate:1.25});
    query(P.x+dx*L/2,P.y+dy*L/2,L/2+HW,tmp);const hit=tmp.slice();
    for(const e of hit){if(e.dead)continue;const ex=e.x-P.x,ey=e.y-P.y,t=Math.max(0,Math.min(L,ex*dx+ey*dy));if(Math.hypot(ex-dx*t,ey-dy*t)>HW+e.r*0.8)continue;landed=true;damage(e,CS_DEF.yus.dmg*atkMul(),dx,dy,0,false,true,false,S);}
    if(landed&&!hookLock)mainArtHit();
    sfx({k:'h_fsword',x:P.x+dx*L*.5,y:P.y+dy*L*.5-6,ang:a,sc:L/80,dur:0.2,fl:Math.cos(a)<0});bfx('slash',P.x+dx*L*.55,P.y+dy*L*.55-8,L*.9,.25,a);
    P.x+=dx*32*RS;P.y+=dy*32*RS;pushObs(P,P.r);clampArena(P);if(Math.abs(dx)>0.2)P.face=dx<0?-1:1;mainHitHook(S);},
  tlm(S){const volley=P.ld.art?{hit:false}:null,n=12+4*S.m.cnt;SND.sfx('sfx_dart',{vol:.6,rate:.8});P.atkT=P.atkMax=0.3;
    for(let i=0;i<n;i++){const a=i/n*6.283;G.proj.push({x:P.x,y:P.y,vx:Math.cos(a)*470,vy:Math.sin(a)*470,a,life:1.1*P.plife,volley,pierce:P.pierce,bounce:0,hits:[],dmg:CS_DEF.tlm.dmg*atkMul()*P.ddm,src:S});}}};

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

// 추가 공격은 일반 타격과 별개이며 추가타·관통으로 다시 충전되지 않는다.
function mainArtHit(){
  const L=P.ld;
  if(!L.art||++L.artHits<3)return;
  L.artHits=0;
  if(L.w==='dagger'){L.artPending=(L.artPending||0)+1;return;}
  const key=L.art,hit=mainHit();
  if(key==='ygs'){
    const a=aimAng();
    for(const delta of [-.8,0,.8])artBolt(L.baseS,a+delta,'hunt',hit*.65,key);
    SND.sfx('sfx_sword_energy',{vol:.6});
    return;
  }
  const push=key==='tjh'||key==='syg',radius=P.range*(push?1.55:1.3);
  skillBurst(key,P.x,P.y,radius,.42);
  sfx({k:'h_swirl',x:P.x,y:P.y+2,sc:radius*2.05/96,dur:.38});
  ring(P.x,P.y,radius*.65,radius,.28,ART_BOOK[key][6]);
  SND.sfx('sfx_sword_spin',{vol:.7});
  query(P.x,P.y,radius,tmp);
  for(const e of tmp.slice())if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=radius+e.r)
    damage(e,hit,e.x-P.x,e.y-P.y,push?750:380,true,true,false,L.baseS);
  if(key==='mh'||key==='nj'){
    const target=nearest(radius);
    if(target){
      const {x,y}=target,r=radius*.65;
      skillBurst(key==='mh'?'bud':key,x,y,r,.55);
      query(x,y,r,tmp);
      for(const e of tmp.slice())if(!e.dead&&Math.hypot(e.x-x,e.y-y)<=r+e.r)
        damage(e,hit*.5,e.x-x,e.y-y,120,true,false,false,L.baseS);
    }
  }
}
function artDarts(){
  const key=P.ld.art,n=['py','tlm'].includes(key)?12:8,hit=mainHit();
  skillBurst(key,P.x,P.y,52,.32);
  sfx({k:'d_spin',x:P.x,y:P.y,sc:.8,dur:.32});
  SND.sfx('sfx_dart',{vol:.7});
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n;
    if(['md','chh','mist'].includes(key)){
      artBolt(P.ld.baseS,a,'poison',hit,key);
      continue;
    }
    G.proj.push({x:P.x,y:P.y,a,vx:Math.cos(a)*470,vy:Math.sin(a)*470,
      life:1.1*P.plife,pierce:key==="gt"?3:1,bounce:key==="yb"?1:0,hits:[],dmg:hit,src:P.ld.baseS});
  }
}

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

// 기존 검기 투사체와 땅울림 범위 판정을 사용한다.
function artBolt(S,a,form,hit,key){
  const home=form==='hunt'||form==='venom',speed=home?420:620;
  G.np.push({x:P.x,y:P.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
    life:home?1.4:.65,r:(form==='wave'?21:form==='fan'?8:12)*S.m.area,
    pierce:home||form==='poison'?1:form==='fan'?2:999,dmg:hit,hits:[],sh:'qi',
    home,psn:form==='venom'||form==='poison',src:S,artKey:key,form});
}
for(const id of Object.keys(EXTRA_CS))CSF[id]=S=>{
  const d=S.def,hit=d.dmg*atkMul(),r=95*RS*S.m.area;
  if(d.mot==='quake'){
    query(P.x,P.y,r,tmp);
    for(const e of tmp.slice())if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=r+e.r)
      damage(e,hit,0,0,0,false,false,false,S);
    skillBurst(id,P.x,P.y,r,id==='bud'?.64:.48);
  }else{
    const a=aimAng(),form=EXTRA_CS[id][5];
    for(const delta of form==='fan'?[-.38,0,.38]:[0])
      artBolt(S,a+delta,form,hit,setOf(id));
  }
};
