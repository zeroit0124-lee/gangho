/* ---------- 혈교·살문·녹림·장강수로채의 무공 (사용자 2027-01-02) ----------
   혈교 혈마도법(도), 살문 무영비도(투척), 녹림 녹림부법(대부), 장강수로채 파랑곤법(봉). 모두 절세. 수치는 임시값 */
const BLOOD={each:.006,max:5,tick:.0025,sec:.012},AMBUSH={full:.9,k:1.5};
/* 맞은 적 수만큼 피를 빨아들인다 */
function bloodSip(L,each=BLOOD.each,max=BLOOD.max){const n=Math.min(max,L.length);if(!n)return;heal(P.maxHp*each*n,true);for(const e of L.slice(0,8)){const x=P.x-e.x,y=P.y-e.y;for(let i=0;i<2;i++)part(e.x+rand(-6,6),e.y-8+rand(-6,6),x*2.6,y*2.6-10,.36,i?'#ff5a6a':'#b0102a',4);}}
const inArc=(a,half,R)=>{const L=[];fistCone(a,half,R,e=>{if(!e.reaper)L.push(e);});return L;};
/* 기습: 아직 거의 다치지 않은 적에게 더 아프다 */
const ambush=e=>e.hp>=e.mhp*AMBUSH.full?AMBUSH.k:1;
const shadowCut=(e,hit,S)=>{if(e.dead)return;sfx({k:'h_burst',fam:'mbd',x:e.x,y:e.y-8,sc:.7,dur:.26});G.sz.push({k:'shade',x:e.x+(e.x<P.x?-22:22),y:e.y,face:e.x<P.x?1:-1,t:.26,ghost:1});damage(e,hit*ambush(e),e.x-P.x,e.y-P.y,0,false,false,true,S);SND.sfx('sfx_sword_slash',{vol:.35,rate:1.7,gap:.04});};
/* 가장 튼튼한 적 n 명 */
const swTough=(R,n)=>query(P.x,P.y,R,[]).filter(e=>!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=R).sort((a,b)=>b.hp-a.hp).slice(0,n);
Object.assign(CSF,{
  /* 혈해참 · 혈마강림 */
  hmd2(S){const a=stA(),R=160*stK(S),L=inArc(a,1.6,R);bladeArc(S,a,1.6,R,stHit(S),'hmd');bloodSip(L);G.shake=Math.max(G.shake,3);SND.sfx('sfx_sword_energy',{vol:.5,rate:.8});},
  hmd3(S){const R=120*Math.sqrt(S.m.area);for(let i=0;i<6;i++)later(i*.4,()=>{const L=[];inRing(R,e=>{if(!e.reaper)L.push(e);});secBurst(P.x,P.y,R,stHit(S),null,S,0);bloodSip(L,BLOOD.tick,4);sfx({k:'h_swirl',fam:'hmd',follow:1,oy:2,sc:R*2.05/96,dur:.42,alpha:.7});});ring(P.x,P.y,14,R,.5,'#ff3b52');SND.sfx('sfx_boss_spawn',{vol:.3,rate:1.2});},
  /* 암영표 · 무영살수 */
  mbd2(S){const L=stSpots(250,6);L.forEach((e,i)=>later(i*.07,()=>{const a=i*1.05+Math.random()*.5,x=e.x+Math.cos(a)*80,y=e.y+Math.sin(a)*80,b=a+Math.PI;G.proj.push({x,y,a:b,vx:Math.cos(b)*470,vy:Math.sin(b)*470,life:.4,pierce:2+S.m.cnt,bounce:0,hits:[],dmg:stHit(S)*P.ddm,src:S});part(x,y,0,-20,.3,'#8a90b8',4);SND.sfx('sfx_dart',{vol:.35,rate:1.3,gap:.03});}));},
  mbd3(S){swTough(280,3+S.m.cnt).forEach((e,i)=>later(.05+i*.12,()=>shadowCut(e,stHit(S)*P.ddm,S)));},
  /* 벌목참 · 산적난입 */
  nrb2(S){for(let i=0;i<4;i++)later(i*.14,()=>bladeArc(S,stA()+(i%2?.3:-.3),1.25,250*stK(S),stHit(S),'nrb'));G.shake=Math.max(G.shake,3);},
  nrb3(S){const a=stA();for(let i=0;i<5;i++)axeThrow(a+i*Math.PI*.4,S,stHit(S),'nrb');},
  /* 격랑 · 장강대해 */
  prg2(S){for(let i=0;i<3;i++)later(i*.18,()=>{const a=stA();bladeArc(S,a,1.3,(190+i*40)*stK(S),stHit(S)*(.8+i*.2),'prg');if(i===2)seaWave(S,a,stHit(S)*.8,1,380,'prg');});},
  prg3(S){const a=stA();staffSpin(S,230*stK(S),stHit(S),'prg',300);for(let i=0;i<6;i++)seaWave(S,a+i*Math.PI/3,stHit(S)*.6,.95,300,'prg');G.shake=Math.max(G.shake,5);SND.sfx('sfx_sword_energy',{vol:.6,rate:.7});}});
/* 비전: 3타마다. x, y = 내려찍은 자리 */
function darkThird(S,B,hit,a){
  if(S.s_hmd){const R=115,L=[];inRing(R,e=>{if(!e.reaper)L.push(e);});secBurst(P.x,P.y,R,hit*.45,null,B,0);if(L.length)bloodSip(L,BLOOD.sec/3,3);sfx({k:'h_swirl',fam:'hmd',follow:1,oy:2,sc:R*2.05/96,dur:.35,alpha:.6});}
  if(S.s_mbd)swTough(260,1).forEach(e=>shadowCut(e,hit*2.4,B));
  if(S.s_nrb)for(const o of [-.5,.5])axeThrow(a+o,B,hit*.3,'nrb');
  if(S.s_prg)later(.15,()=>{for(const o of [-.5,0,.5])seaWave(B,stA()+o,hit*.7,.85,240,'prg');});}
