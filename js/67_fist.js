/* ---------- 권장(拳掌) (사용자 2027-01-01 기획, 2027-01-02 제작) ----------
   가장 짧고 가장 빠르다. 주먹 앞으로 권기가 한 걸음 더 나가고, 3타마다 장풍이 나가며 심법 속성에 따른 효과가 터진다.
   심법 속성의 효과를 다른 무기보다 크게 받는다(FIST.sim, 36_loadout). 붙어서 싸우므로 받는 피해가 준다(FIST.take). 수치는 임시값 */
const FIST={sim:1.4,take:.9,wave:112,waveK:.45,burst:85};
const SRC_UF={id:'ultw',w:'fist',mot:'punch',po:1,ult:1};
const FIST_C={none:'#f0ead8',metal:'#ffe27a',wood:'#6fe08a',water:'#6fc4ff',fire:'#ff7a45',earth:'#e0b060',yin:'#a884ff',yang:'#ffc24a',demon:'#e0304a'};
const fistEl=()=>P.ld.sim?qiFamily(P.ld.sim.id):'none';
/* 앞 부채꼴의 적 */
function fistCone(a,half,R,fn){for(const e of query(P.x,P.y,R,[])){if(e.dead)continue;const x=e.x-P.x,y=e.y-P.y,d=Math.hypot(x,y);if(d>R+e.r)continue;let q=Math.atan2(y,x)-a;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)<=half+Math.min(.6,e.r/Math.max(d,1)))fn(e,x,y,d);}}
const fistPuff=(a,R,fam,k=1)=>sfx({k:'h_burst',fam,x:P.x+Math.cos(a)*R,y:P.y-4+Math.sin(a)*R,sc:.55*k,dur:.26});
/* 1초식: 주먹에 맞은 적은 온전히, 그 너머 권기에 닿은 적은 일부만 */
function fistMain(ex){const B=P.ld.baseS,src=(ex&&P.ld.iycS)||B,a=Math.atan2(P.dy,P.dx),R=P.range,W=FIST.wave*B.m.area,half=CHOP[B.id].half,hit=mainHit();if(!ex){P.combo++;if(P.dbl)P.pend=.1;}
  P.atkT=P.atkMax=.24;SND.sfx('sfx_monster_hit',{vol:.35,rate:1.5,gap:.05});let n=0;const L=[];fistCone(a,half,W,(e,x,y,d)=>L.push([d,e,x,y]));L.sort((p,q)=>p[0]-q[0]);
  for(const [d,e,x,y] of L.slice(0,P.targets+2)){const near=d<=R+e.r;if(near)n++;damage(e,hit*(near?1:FIST.waveK),x,y,0,false,true,!near,src);}
  if(!ex&&L.length)weaponHit();fistPuff(a,R*.75,B.id,.9);skillBurst('sj',P.x,P.y,W/MAIN_FX.r*.72,.2,a,{family:B.id,half:half*.7,flip:P.combo%2===0});
  if(Math.abs(Math.cos(a))>.2)P.face=Math.cos(a)<0?-1:1;if(!ex)flySwords(a);}
/* 심법 속성이 터진다 */
function fistBurst(x,y,r,hit,src){const el=fistEl(),c=FIST_C[el],k=P.ld.sim?1+SIM_DEF[P.ld.sim.id].gr*.25:.7;ring(x,y,8,r,.32,c);for(let i=0;i<8;i++){const a=i*.785;part(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.3,Math.cos(a)*120,Math.sin(a)*90,.4,c,3);}
  for(const e of query(x,y,r,[])){if(e.dead||Math.hypot(e.x-x,e.y-y)>r+e.r)continue;damage(e,hit*k*(el==='fire'?1.5:el==='yang'?1.25:1),e.x-x,e.y-y,0,false,false,true,src);if(e.dead||e.reaper)continue;const soft=!ET[e.t].boss;
    if(el==='water')e.slT=Math.max(e.slT||0,2*P.dotK);else if(el==='yin')e.yinT=P.yinDur;else if(el==='demon')simSap(e);else if(el==='earth'&&soft)e.stun=Math.max(e.stun||0,ET[e.t].elite?.3:.6);else if(el==='metal')e.vulT=Math.max(e.vulT||0,1);}
  if(el==='wood')heal(P.maxHp*.01*k,true);}
/* 장풍 */
function fistPalm(a,hit,src,fam,k=1){artBolt(src,a,'wave',hit,fam);const p=G.np.at(-1);p.r*=k;p.life*=.8;return p;}
function fistThird(){const S=P.sec,B=P.ld.baseS,hit=mainHit(),a=Math.atan2(P.dy,P.dx),d=60,x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d,r=FIST.burst*Math.sqrt(P.natureArea);SND.sfx('sfx_sword_energy',{vol:.45,rate:1.1});
  for(const o of S.s_tj?[-.4,0,.4]:[0])fistPalm(a+o,hit*1.4,B,B.id,.9);fistBurst(x,y,r*(S.s_csj?1.5:1),hit*(S.s_csj?1.3:.9),B);
  sectThird(S,B,hit,a,x,y);
  if(S.s_my)stSpots(150,5).forEach((e,i)=>later(.04+i*.05,()=>{secBurst(e.x,e.y,30,hit*.7,null,B);sfx({k:'h_burst',fam:'my',x:e.x,y:e.y-6,sc:.5,dur:.22});}));
  if(S.s_gk){P.drT=Math.max(P.drT,1.2);ring(P.x,P.y,30,14,.3,'#ffd36b');sfx({k:'h_swirl',fam:'gk',follow:1,oy:2,sc:.95,dur:1.2,alpha:.5});}
  if(S.s_bm){const t=nearest(200);if(t)slamAt(t.x,t.y,70,.12,hit*1.6,'bm',B,.5);}
  if(S.s_pr)for(const o of [-.6,.6])spearDragon(a+o,hit*.9,13,B,{home:1,pierce:4,life:1.4,v:430,fam:'pr'});}
Object.assign(CSF,{
  tj2(S){for(let i=0;i<3;i++)later(i*.09,()=>{const a=stA(),R=100*S.m.area;fistCone(a,.8,R,(e,x,y)=>damage(e,stHit(S),x,y,0,false,true,false,S));fistPuff(a+(i-1)*.3,R*.7,'tj',1.1);});SND.sfx('sfx_monster_hit',{vol:.4,rate:1.4});},
  tj3(S){fistPalm(stA(),stHit(S),S,'tj',1.2);SND.sfx('sfx_sword_energy',{vol:.5,rate:1});},
  csj2(S){for(const o of [-.45,0,.45])fistPalm(stA()+o,stHit(S),S,'csj',.9);SND.sfx('sfx_sword_energy',{vol:.5,rate:1.15});},
  csj3(S){bladeSlam(P.x,P.y,120*stK(S)/RS*.75,stHit(S),'csj',S,.5);},
  my2(S){stSpots(170,8).forEach((e,i)=>later(i*.05,()=>{secBurst(e.x,e.y,36*Math.sqrt(S.m.area),stHit(S),null,S);sfx({k:'h_burst',fam:'my',x:e.x,y:e.y-6,sc:.6,dur:.24});SND.sfx('sfx_monster_hit',{vol:.25,rate:1.6,gap:.04});}));},
  my3(S){const p=fistPalm(stA(),stHit(S),S,'my',2);p.life*=1.6;G.shake=Math.max(G.shake,4);SND.sfx('sfx_sword_energy',{vol:.6,rate:.8});},
  gk2(S){const a=stA();for(let i=0;i<2;i++)later(i*.18,()=>fistPalm(stA(),stHit(S),S,'gk',1.5));SND.sfx('sfx_sword_energy',{vol:.55,rate:.9});},
  gk3(S){const R=130*Math.sqrt(S.m.area);secBurst(P.x,P.y,R,stHit(S),null,S,420);P.drT=Math.max(P.drT,2);ring(P.x,P.y,16,R,.5,'#ffd36b');sfx({k:'h_swirl',fam:'gk',follow:1,oy:2,sc:R*2.05/96,dur:.5,alpha:.8});G.shake=Math.max(G.shake,5);SND.sfx('sfx_sword_spin',{vol:.6,rate:.7});},
  bm2(S){for(let i=0;i<5;i++)later(i*.1,()=>bladeArc(S,stA()+(i%2?.3:-.3),1,175*stK(S),stHit(S),'bm'));},
  bm3(S){const t=nearest(220)||{x:P.x+P.dx*70,y:P.y+P.dy*70};slamAt(t.x,t.y,110*Math.sqrt(S.m.area),.2,stHit(S),'bm',S,.9);},
  pr2(S){spearDragon(stA(),stHit(S),22*Math.sqrt(S.m.area),S,{life:.8,fam:'pr'});SND.sfx('sfx_sword_energy',{vol:.5,rate:.95});},
  pr3(S){for(const o of [-.5,.5])spearDragon(stA()+o,stHit(S),15*Math.sqrt(S.m.area),S,{home:1,pierce:6,life:1.6,v:440,fam:'pr'});SND.sfx('sfx_sword_energy',{vol:.5,rate:1.1});}});
/* 진천권무: 둘레의 적을 잇달아 치고 마지막에 땅을 울린다 */
function fistUlt(dt){const u=G.ultF;P.inv=Math.max(P.inv,.2);u.t-=dt;if(u.t>0)return;u.t=.13;u.n--;const src=ultSrc(SRC_UF),hit=60*atkMul();P.atkT=P.atkMax=.2;
  if(u.n>0){for(const e of stSpots(200,2)){secBurst(e.x,e.y,52,hit,null,src);sfx({k:'h_burst',fam:'gk',x:e.x,y:e.y-8,sc:.9,dur:.26});}SND.sfx('sfx_monster_hit',{vol:.45,rate:1.3,gap:.04});G.shake=Math.max(G.shake,4);}
  else{bladeSlam(P.x,P.y,210,190*atkMul(),'gk',src,1.2);ring(P.x,P.y,20,230,.5,'#ffd36b');G.shake=Math.max(G.shake,10);G.ultF=null;}}
