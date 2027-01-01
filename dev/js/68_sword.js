/* ---------- 문파 검법 다섯 (사용자 2027-01-02) ----------
   남궁 제왕검법(베기 절세)·점창 분광검법(찌르기 절세)·점창 사일검법(베기 상승)·종남 유운검법(베기 상승)·청성 청풍검법(찌르기 상승).
   1초식은 34_csdef 의 BASIC·THRUST, 연구 조각은 62_trade SECT_ART. 수치는 임시값 */
const swWave=(a,S,hit,fam,k=1,life=1)=>{artBolt(S,a,'wave',hit,fam);const p=G.np.at(-1);p.r*=k;p.life*=life;return p;};
/* 가까운 적 하나. 없으면 앞 */
const swNear=(R,d=80)=>nearest(R)||{x:P.x+P.dx*d,y:P.y+P.dy*d};
/* 제왕의 검압: 둘레를 짓누른다 */
function swPress(R,hit,S,t){secBurst(P.x,P.y,R,hit,null,S,0);if(t)secSlow(P.x,P.y,R,t);skillBurst('slam:jwg',P.x,P.y,R,.5);ring(P.x,P.y,R,20,.4,'#8fa8ff');}
/* 빛이 갈라져 적을 찌른다 */
const swFlash=(e,hit,S,r=30)=>{skillBurst('thrust',e.x-38,e.y+8,70,.22,-.2,{tri:13,family:'bng'});sfx({k:'h_burst',fam:'bng',x:e.x,y:e.y-6,sc:.55,dur:.24});secBurst(e.x,e.y,r,hit,null,S);};
Object.assign(CSF,{
  /* 제왕군림 · 창궁무애 */
  jwg2(S){swPress(135*Math.sqrt(S.m.area),stHit(S),S,2);G.shake=Math.max(G.shake,5);SND.sfx('sfx_sword_energy',{vol:.6,rate:.7});},
  jwg3(S){const p=swWave(stA(),S,stHit(S),'jwg',1.25,1.5);p.vx*=.8;p.vy*=.8;G.shake=Math.max(G.shake,4);SND.sfx('sfx_sword_energy',{vol:.7,rate:.8});},
  /* 분광난영 · 일섬천리 */
  bng2(S){for(let i=0;i<8;i++)later(i*.05,()=>{thrustOne(S,'bng',stA()+(i%4-1.5)*.16,stHit(S));if(i%2===0)SND.sfx('sfx_sword_slash',{vol:.35,rate:1.7});});},
  bng3(S){const a=stA();for(let i=-2;i<=2;i++)thrustOne(S,'bng3',a+i*.3,stHit(S));SND.sfx('sfx_sword_energy',{vol:.6,rate:1.4});G.shake=Math.max(G.shake,3);},
  /* 낙일 · 관일홍 */
  sil2(S){const t=swNear(230);slamAt(t.x,t.y,100*Math.sqrt(S.m.area),.22,stHit(S),'sil',S,.5);sfx({k:'h_burst',fam:'sil',x:t.x,y:t.y-14,sc:1.1,dur:.3});SND.sfx('sfx_sword_energy',{vol:.5,rate:.85});},
  sil3(S){const a=aimAng();for(let i=-2;i<=2;i++)artBolt(S,a+i*.35,'hunt',stHit(S),'sil');SND.sfx('sfx_sword_energy',{vol:.5,rate:1.2});},
  /* 유운회검 · 운해만리 */
  yug2(S){for(let i=0;i<3;i++)later(i*.2,()=>staffSpin(S,125*Math.sqrt(S.m.area),stHit(S),'yug'));},
  yug3(S){const a=stA();for(const o of [-.42,0,.42]){const p=swWave(a+o,S,stHit(S),'yug',1,1.2);p.vx*=.7;p.vy*=.7;}fistCone(a,1,240*Math.sqrt(S.m.area),e=>{if(!e.reaper)e.slT=Math.max(e.slT||0,2*P.dotK);});SND.sfx('sfx_sword_energy',{vol:.5,rate:.9});},
  /* 청풍난무 · 청풍회랑 */
  cpg2(S){for(let i=0;i<3;i++)later(i*.1,()=>{const a=stA();for(const o of [-.16,.16])swWave(a+o*(i+1),S,stHit(S),'cpg',.8);SND.sfx('sfx_sword_slash',{vol:.4,rate:1.4});});},
  cpg3(S){stGale(stA(),S,stHit(S),'cpg',{r:62*Math.sqrt(S.m.area),t:2,v:150});SND.sfx('sfx_sword_energy',{vol:.45,rate:1.1});}});
/* 비전: 3타마다 (58_secret secThird 가 부른다) */
function swordThird(S,B,hit,a){
  if(S.s_jwg){let n=0;const R=140;for(const e of query(P.x,P.y,R,[]))if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=R+e.r)n++;swPress(R,hit*(.4+.08*Math.min(8,n)),B,0);}
  if(S.s_bng)for(const [i,e] of stSpots(230,4).entries())later(.03+i*.05,()=>swFlash(e,hit*.9,B));
  if(S.s_sil){let t=null,m=-1;for(const e of query(P.x,P.y,320,[])){const d=Math.hypot(e.x-P.x,e.y-P.y);if(!e.dead&&d<=320&&d>m){m=d;t=e;}}if(t){slamAt(t.x,t.y,72,.15,hit*1.8,'sil',B,.4);sfx({k:'h_burst',fam:'sil',x:t.x,y:t.y-12,sc:.8,dur:.25});}}
  if(S.s_yug){const R=135;staffSpin(B,R,hit*.6,'yug');secSlow(P.x,P.y,R,2);}
  if(S.s_cpg)stGale(a,B,hit*.4,'cpg',{r:50,t:1.5,v:170});}
