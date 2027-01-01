/* ---------- 도(刀) (사용자 2027-01-01): 느리지만 넓고 무겁다 ----------
   1초식은 swingHwasan 이 CHOP 값으로 넓게 베고, 3타마다 앞을 내려찍는다. 2·3초식은 FORMS 의 cross~havoc.
   늦게 터지는 내려찍기와 회오리는 G.sz 에 {k:'slam'|'gale'} 로 세운다(58_secret secUpdate). 수치는 임시값 */
const SRC_UB={id:'ultw',w:'blade',mot:'quake',po:1,ult:1};
/* 땅을 내려찍는다: 피해와 기절, 충격파 그림 */
function bladeSlam(x,y,r,dmg,fam,src=P.ld.baseS,stun=.4){
  skillBurst('slam:'+fam,x,y,r,.5);SND.sfx('sfx_monster_hit',{vol:.5,rate:.5,gap:.06});G.shake=Math.max(G.shake,r>100?6:3);
  for(const e of query(x,y,r,[]))if(!e.dead&&Math.hypot(e.x-x,e.y-y)<=r+e.r){damage(e,dmg,e.x-x,e.y-y,0,false,true,false,src);if(!e.dead&&!e.reaper&&!ET[e.t].boss)e.stun=Math.max(e.stun||0,stun*(ET[e.t].elite?.5:1));}}
const slamAt=(x,y,r,t,dmg,fam,src,stun)=>G.sz.push({k:'slam',x,y,r,t,dmg,fam,src,stun});
/* 땅이 a 방향으로 갈라진다 */
function bladeRift(a,dmg,fam,src,n=4,r=46){const s=Math.sqrt(P.natureArea)*(src?.m?.area||1);for(let i=0;i<n;i++){const d=(52+i*56)*s;slamAt(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,r*s*(1+i*.08),.02+i*.09,dmg,fam,src,.3);}}
function bladeThird(){const S=P.sec,B=P.ld.baseS,hit=mainHit(),a=Math.atan2(P.dy,P.dx),r=78*Math.sqrt(P.range/90)*(S.s_dm?1.4:1),d=P.range*.6;
  bladeSlam(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,r,hit*1.6,B.id,B,S.s_dm?.8:.4);
  if(S.s_gp)for(const o of [-.45,0,.45])G.sz.push({k:'gale',x:P.x+Math.cos(a+o)*30,y:P.y+Math.sin(a+o)*30,vx:Math.cos(a+o)*190,vy:Math.sin(a+o)*190,r:44,t:1.3,n:0,dmg:hit*.35});
  if(S.s_pd)for(const o of [-.6,0,.6])bladeRift(a+o,hit*.5,'pd',B);if(S.s_hmd)darkThird(S,B,hit,a);sectThird(S,B,hit,a,P.x+Math.cos(a)*d,P.y+Math.sin(a)*d);}
/* 넓게 한 번 벤다 (2초식) */
function bladeArc(S,a,half,R,dmg,fam){for(const e of query(P.x,P.y,R,[])){if(e.dead)continue;const x=e.x-P.x,y=e.y-P.y,d=Math.hypot(x,y);if(d>R+e.r)continue;let q=Math.atan2(y,x)-a;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)<=half+Math.min(.6,e.r/Math.max(d,1)))damage(e,dmg,x,y,0,false,true,false,S);}
  skillBurst('sj',P.x,P.y,R/MAIN_FX.r,.32,a,{family:fam,half,flip:(P.combo++)%2===0});SND.sfx('sfx_sword_slash',{vol:.6,rate:.8});}
Object.assign(CSF,{
  dm2(S){bladeArc(S,Math.atan2(P.dy,P.dx),1.75,135*RS*S.m.area,S.def.dmg*atkMul(),'dm');},
  dm3(S){const a=Math.atan2(P.dy,P.dx);bladeSlam(P.x+Math.cos(a)*62,P.y+Math.sin(a)*62,88*RS*S.m.area,S.def.dmg*atkMul(),'dm',S,.9);},
  gp2(S){const a=Math.atan2(P.dy,P.dx);P.flurry={S,a,n:3,t:0};},
  gp3(S){const R=105*RS*S.m.area;sfx({k:'h_swirl',fam:'gp',follow:1,oy:2,sc:R*2.05/96,dur:.3,alpha:.85});for(const e of query(P.x,P.y,R,[]))if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=R+e.r)damage(e,S.def.dmg*atkMul(),e.x-P.x,e.y-P.y,0,false,false,true,S);},
  pd2(S){bladeRift(Math.atan2(P.dy,P.dx),S.def.dmg*atkMul(),'pd',S,5,50);},
  pd3(S){const L=query(P.x,P.y,190,[]).filter(e=>!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<190),n=5,hit=S.def.dmg*atkMul();
    for(let i=0;i<n;i++){const e=L.length?L[(Math.random()*L.length)|0]:null,a=i*1.257+Math.random(),x=e?e.x:P.x+Math.cos(a)*90,y=e?e.y:P.y+Math.sin(a)*90;slamAt(x,y,58*S.m.area,.05+i*.13,hit,'pd',S,.3);}}});
/* 연풍참: 짧은 간격으로 세 번 */
function bladeTick(dt){const f=P.flurry;if(!f)return;f.t-=dt;if(f.t>0)return;f.t=.12;bladeArc(f.S,Math.atan2(P.dy,P.dx)+(f.n-2)*.25,1,125*RS*f.S.m.area,f.S.def.dmg*atkMul(),'gp');if(--f.n<=0)P.flurry=null;}
function bladeZone(z,dt){if(z.k==='slam'){if(z.t<=0)bladeSlam(z.x,z.y,z.r,z.dmg,z.fam,z.src,z.stun);return;}
  z.x+=z.vx*dt;z.y+=z.vy*dt;z.n-=dt;if(z.n<=0){z.n=.2;for(const e of query(z.x,z.y,z.r,[]))if(!e.dead&&Math.hypot(e.x-z.x,e.y-z.y)<=z.r+e.r)damage(e,z.dmg,z.vx,z.vy,0,false,false,true,z.src||P.ld.baseS);}
  if(z.axe&&!z.back&&z.t<.6){z.back=1;}if(z.back){const l=Math.hypot(P.x-z.x,P.y-z.y)||1;z.vx=(P.x-z.x)/l*360;z.vy=(P.y-z.y)/l*360;if(l<20)z.t=0;}}
/* 단악참: 바라보는 쪽을 세 번, 마지막은 둘레를 크게 내려친다 */
function bladeUlt(dt){const u=G.ultB;P.inv=Math.max(P.inv,.2);u.t-=dt;if(u.t>0)return;u.t=.38;u.n--;const a=Math.atan2(P.dy,P.dx),src=ultSrc(SRC_UB);P.atkT=P.atkMax=.36;
  if(u.n>0){const d=95;bladeSlam(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,125,105*atkMul(),'dm',src,.6);skillBurst('sj',P.x,P.y,190,.34,a,{family:'dm',half:1.5,flip:u.n%2===0});}
  else{bladeSlam(P.x,P.y,215,190*atkMul(),'pd',src,1.2);ring(P.x,P.y,20,230,.5,'#ffd36b');G.shake=Math.max(G.shake,10);G.ultB=null;}}
function drawSlam(f,r,k,t){const S=FXS.b_slam;if(!S)return;const fam=f.fx.slice(5),i=t<.1?0:t<.26?1:t<.66?2:3,w=r*2.25;ctx.scale(1,.86);ctx.imageSmoothingEnabled=false;ctx.globalAlpha=Math.min(1,k*3);ctx.drawImage(fam==='dm'||fam==='pd'?S.fr[i]:bladeFrame(S.fr[i],fam),-w/2,-w/2,w,w);}
function drawGale(z){const a=Math.min(1,z.t/.3);ctx.translate(z.x,z.y);ctx.globalAlpha=.85*a;for(let i=0;i<3;i++){const s=1-i*.24,w=z.r*2.1*s;paintTrail('h_swirl',z.fam||'gp',(G.t*3+i*.33)%1,-w/2,-i*17-w*.32,w,w*.64);}}
