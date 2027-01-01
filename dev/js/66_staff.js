/* ---------- 봉(棒)과 대부(大斧) (사용자 2027-01-01 기획, 2027-01-02 제작) ----------
   봉은 창과, 대부는 도와 한 계열이다(장비·재능·명인록·문파의 길을 함께 쓴다). 무공은 저마다 그 무기로만 쓴다: CS_DEF[id].sub = 'staff' | 'axe' (34_csdef kindOf).
   봉 = 휘두르기: 길고 넓게 여럿을 친다. 대부 = 방어력 감소: 느리고 무거우며 맞은 적의 방어력을 깎는다(AXE). 수치는 임시값 */
const AXE={def:.25,dmg:.04,max:3,t:4};
/* 대부에 맞은 적: 세 번까지 쌓인다 */
function axeShred(e,n=1){if(e.dead)return;e.shr=Math.min(AXE.max,(e.shT>0?e.shr:0)+n);e.shT=AXE.t;}
/* 조금 뒤에 할 일 */
const later=(t,fn)=>{(P.stq||(P.stq=[])).push({t,fn});};
function staffTick(dt){const q=P.stq;if(!q?.length)return;P.stq=[];for(const o of q){o.t-=dt;if(o.t<=0)o.fn();else P.stq.push(o);}}
const stA=()=>Math.atan2(P.dy,P.dx);
/* 둘레를 한 바퀴 휘두른다 */
function staffSpin(S,R,dmg,fam,kn=0){for(const e of query(P.x,P.y,R,[])){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>R+e.r)continue;damage(e,dmg,e.x-P.x,e.y-P.y,0,false,true,false,S);if(kn&&!e.dead&&!ET[e.t].boss){const l=Math.hypot(e.x-P.x,e.y-P.y)||1,v=ET[e.t].elite?kn*.3:kn;e.kx=(e.x-P.x)/l*v;e.ky=(e.y-P.y)/l*v;}}
  sfx({k:'h_swirl',fam,follow:1,oy:2,sc:R*2.05/96,dur:.3,alpha:.9});SND.sfx('sfx_sword_spin',{vol:.6,rate:.95});}
const stGale=(a,S,dmg,fam,o={})=>G.sz.push({k:'gale',x:P.x+Math.cos(a)*30,y:P.y+Math.sin(a)*30,vx:Math.cos(a)*(o.v||190),vy:Math.sin(a)*(o.v||190),r:o.r||46,t:o.t||1.3,n:0,dmg,src:S,fam});
/* 가까운 적 n 명의 자리. 모자라면 둘레 */
const stSpots=(R,n)=>{const L=query(P.x,P.y,R,[]).filter(e=>!e.dead).sort(()=>Math.random()-.5);return Array.from({length:n},(_,i)=>L.length?L[i%L.length]:{x:P.x+Math.cos(i*2.4)*80,y:P.y+Math.sin(i*2.4)*80});};
const stHit=S=>S.def.dmg*atkMul(),stK=S=>RS*S.m.area;
Object.assign(CSF,{
  /* 봉 */
  nh2(S){bladeArc(S,stA(),2.4,235*stK(S),stHit(S),'nh');},
  nh3(S){const a=stA(),d=85;bladeSlam(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,95*stK(S),stHit(S),'nh',S,.6);},
  pu2(S){for(let i=0;i<3;i++)later(i*.16,()=>staffSpin(S,200*stK(S),stHit(S),'pu'));},
  pu3(S){for(const o of [-.3,.3])stGale(stA()+o,S,stHit(S),'pu',{r:48*Math.sqrt(S.m.area)});SND.sfx('sfx_sword_energy',{vol:.45});},
  hm2(S){for(let i=0;i<5;i++)later(i*.12,()=>bladeArc(S,stA()+(i%2?.35:-.35),1.3,240*stK(S),stHit(S),'hm'));},
  hm3(S){staffSpin(S,270*stK(S),stHit(S),'hm',420);ring(P.x,P.y,20,270*stK(S),.5,'#ffd070');for(const e of query(P.x,P.y,270*stK(S),[]))if(!e.dead&&!e.reaper&&!ET[e.t].boss)e.stun=Math.max(e.stun||0,ET[e.t].elite?.5:1);G.shake=Math.max(G.shake,8);},
  gw2(S){stSpots(210,8).forEach((e,i)=>slamAt(e.x,e.y,46*Math.sqrt(S.m.area),.03+i*.08,stHit(S),'gw',S,.25));},
  gw3(S){const a=stA(),R=230*stK(S);for(const e of query(P.x,P.y,R,[])){if(e.dead)continue;const x=e.x-P.x,y=e.y-P.y,d=Math.hypot(x,y)||1;let q=Math.atan2(y,x)-a;q=Math.atan2(Math.sin(q),Math.cos(q));if(d>R+e.r||Math.abs(q)>1.2)continue;damage(e,stHit(S),x,y,0,false,true,false,S);if(!e.dead&&!e.reaper){e.slT=Math.max(e.slT||0,2*P.dotK);if(!ET[e.t].boss){const v=ET[e.t].elite?120:380;e.kx=x/d*v;e.ky=y/d*v;}}}
    for(let i=0;i<3;i++)later(i*.09,()=>skillBurst('sj',P.x,P.y,R*(.55+i*.25)/MAIN_FX.r,.3,a,{family:'gw',half:1.2,flip:i%2}));SND.sfx('sfx_boss_spawn',{vol:.3,rate:1.5});G.shake=Math.max(G.shake,4);},
  /* 대부 */
  gs2(S){const a=stA();bladeSlam(P.x+Math.cos(a)*60,P.y+Math.sin(a)*60,92*stK(S),stHit(S),'gs',S,.7);},
  gs3(S){const a=stA();axeThrow(a,S,stHit(S),'gs');},
  ps2(S){const a=stA();for(let i=0;i<3;i++)slamAt(P.x+Math.cos(a)*(45+i*45),P.y+Math.sin(a)*(45+i*45),58*Math.sqrt(S.m.area),.02+i*.14,stHit(S),'ps',S,.4);},
  ps3(S){const a=stA();for(let i=0;i<4;i++)bladeRift(a+i*Math.PI/2,stHit(S),'ps',S,3,40);},
  gc2(S){const a=stA();bladeArc(S,a,1.5,265*stK(S),stHit(S),'gc');later(.18,()=>bladeArc(S,a,1.5,265*stK(S),stHit(S),'gc'));G.shake=Math.max(G.shake,5);},
  gc3(S){const t=nearest(260)||{x:P.x+P.dx*80,y:P.y+P.dy*80};slamAt(t.x,t.y,150*stK(S),.35,stHit(S),'gc',S,1);},
  ms2(S){stSpots(230,4).forEach((e,i)=>slamAt(e.x,e.y,56*Math.sqrt(S.m.area),.04+i*.12,stHit(S),'ms',S,.5));},
  ms3(S){const a=stA();for(const o of [-.5,0,.5])stGale(a+o,S,stHit(S),'ms',{v:260,r:42*Math.sqrt(S.m.area),t:1.1});SND.sfx('sfx_boss_spawn',{vol:.25,rate:1.8});}});
/* 던진 도끼: 나갔다가 돌아온다 */
function axeThrow(a,S,dmg,fam){G.sz.push({k:'gale',axe:1,x:P.x,y:P.y,vx:Math.cos(a)*330,vy:Math.sin(a)*330,r:40*Math.sqrt(S.m.area),t:1.2,n:0,dmg,src:S,fam});SND.sfx('sfx_dart',{vol:.6,rate:.6});}
/* 3타째: 봉은 한 바퀴 휘두르기, 대부는 내려찍어 방어력을 더 깎기 */
function staffThird(){const S=P.sec,B=P.ld.baseS,hit=mainHit(),R=P.range*(S.s_hm?1.35:1.05);staffSpin(B,R,hit*1.3,B.id,S.s_hm?420:0);
  if(S.s_prg)darkThird(S,B,hit,stA());
  if(S.s_nh)later(.2,()=>staffSpin(B,R*1.15,hit*.9,'nh'));if(S.s_pu)for(const o of [-.5,.5])stGale(stA()+o,B,hit*.35,'pu');
  if(S.s_hm){ring(P.x,P.y,14,R,.4,'#ffd070');for(const e of query(P.x,P.y,R,[]))if(!e.dead&&!e.reaper&&!ET[e.t].boss)e.stun=Math.max(e.stun||0,ET[e.t].elite?.3:.6);}
  if(S.s_gw)stSpots(200,6).forEach((e,i)=>slamAt(e.x,e.y,44,.05+i*.07,hit*.6,'gw',B,.2));}
function axeThird(){const S=P.sec,B=P.ld.baseS,hit=mainHit(),a=stA(),r=80*Math.sqrt(P.range/90)*(S.s_gs?1.4:1),d=P.range*.6,x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;
  bladeSlam(x,y,r,hit*1.4,B.id,B,.5);if(S.s_gs)for(const e of query(x,y,r,[]))if(Math.hypot(e.x-x,e.y-y)<=r+e.r)axeShred(e,2);
  if(S.s_nrb)darkThird(S,B,hit,a);
  if(S.s_ps)bladeRift(a,hit*.6,'ps',B,4,44);if(S.s_gc)for(const i of [1,2])slamAt(x,y,r*(1+i*.3),i*.2,hit*.7,'gc',B,.4);if(S.s_ms)for(const o of [-.6,0,.6])stGale(a+o,B,hit*.3,'ms',{v:240});}
