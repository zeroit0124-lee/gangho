/* ---------- 문파 무공 다섯: 도·창·권장 (사용자 2027-01-02) ----------
   마교 천마도법·하북팽가 혼원도법·산동악가 악가창법·북해빙궁 빙백장·태양궁 열양장. 모두 절세.
   1초식은 34_csdef 의 CHOP·THRUST, 3타 공격은 59_blade·60_spear·67_fist 가 하고 비전만 여기서 더한다. 수치는 임시값 */
const inRing=(R,fn)=>{for(const e of query(P.x,P.y,R,[])){const x=e.x-P.x,y=e.y-P.y,d=Math.hypot(x,y);if(!e.dead&&d<=R+e.r)fn(e,x,y,d||1);}};
/* 얼린다: 기절과 둔화. 우두머리는 느려지기만 한다 */
function iceHold(e,t,slow){if(e.dead||e.reaper)return;e.slT=Math.max(e.slT||0,slow*P.dotK);if(!ET[e.t].boss)e.stun=Math.max(e.stun||0,t*(ET[e.t].elite?.5:1));for(let i=0;i<3;i++)part(e.x+(i-1)*8,e.y-6,(i-1)*20,-46,.5,i%2?'#eafaff':'#7fd4ff',3);}
/* 불꽃이 솟는다 */
function fireBloom(x,y,r,dmg,src,t=.1){slamAt(x,y,r,t,dmg,'yyj',src,.25);later(t,()=>{sfx({k:'h_burst',fam:'yyj',x,y:y-12,sc:r/62,dur:.34});for(let i=0;i<8;i++){const a=i*.785;part(x+Math.cos(a)*r*.3,y+Math.sin(a)*r*.2,Math.cos(a)*70,-90-i%3*30,.5,i%2?'#ffd24a':'#ff6a2a',4);}});}
Object.assign(CSF,{
  /* 천마참 · 마염군림 */
  cmd2(S){const a=stA(),hit=stHit(S);bladeArc(S,a,1.3,150*stK(S),hit,'cmd');const p=swWave(a,S,hit*.6,'cmd',1.2);fistCone(a,1.3,190*stK(S),e=>{if(!e.reaper)simSap(e);});p.life*=1.2;G.shake=Math.max(G.shake,4);SND.sfx('sfx_sword_energy',{vol:.6,rate:.75});},
  cmd3(S){const R=150*Math.sqrt(S.m.area);inRing(R*1.25,(e,x,y,d)=>{if(e.reaper)return;simSap(e);if(!ET[e.t].boss&&d>40){const v=ET[e.t].elite?140:420;e.kx=-x/d*v;e.ky=-y/d*v;}});ring(P.x,P.y,R*1.25,16,.34,'#e0304a');slamAt(P.x,P.y,R,.34,stHit(S),'cmd',S,.5);SND.sfx('sfx_boss_spawn',{vol:.3,rate:1.3});},
  /* 혼원일기 · 혼원벽력 */
  hwd2(S){for(let i=0;i<2;i++)later(i*.24,()=>staffSpin(S,(130+i*25)*Math.sqrt(S.m.area),stHit(S),'hwd',i?260:0));},
  hwd3(S){const k=Math.sqrt(S.m.area);for(let i=0;i<3;i++)later(i*.2,()=>{const a=stA(),d=(50+i*48)*k;bladeSlam(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,(58+i*16)*k,stHit(S)*(.8+i*.2),'hwd',S,.4);});},
  /* 연주창 · 파진일격 */
  akc2(S){P.jab={S,key:'akc2',a:spearAng(),n:9,i:0,t:0,gap:.055,w:.8,hit:stHit(S)};},
  akc3(S){const a=spearAng();for(const o of [-.7,-.35,0,.35,.7])thrustOne(S,'akc3',a+o,stHit(S));fistCone(a,.9,THRUST.akc3.len*RS*S.m.area,e=>{if(!e.reaper&&!ET[e.t].boss)e.stun=Math.max(e.stun||0,ET[e.t].elite?.35:.7);});G.shake=Math.max(G.shake,4);SND.sfx('sfx_sword_energy',{vol:.6,rate:.85});},
  /* 한빙장 · 빙백천하 */
  bbj2(S){const a=stA();for(const o of [-.4,0,.4])fistPalm(a+o,stHit(S),S,'bbj',1);fistCone(a,.85,210*Math.sqrt(S.m.area),e=>{if(!e.reaper)e.slT=Math.max(e.slT||0,3*P.dotK);});SND.sfx('sfx_sword_energy',{vol:.5,rate:1.4});},
  bbj3(S){const R=145*Math.sqrt(S.m.area);secBurst(P.x,P.y,R,stHit(S),null,S,0);inRing(R,e=>iceHold(e,1.2,3));sfx({k:'h_swirl',fam:'bbj',follow:1,oy:2,sc:R*2.05/96,dur:.55,alpha:.85});ring(P.x,P.y,14,R,.5,'#cdf2ff');ring(P.x,P.y,8,R*.6,.35,'#ffffff');G.shake=Math.max(G.shake,4);SND.sfx('sfx_sword_energy',{vol:.6,rate:1.6});},
  /* 열화장 · 태양폭렬 */
  yyj2(S){const a=stA(),k=Math.sqrt(S.m.area);fistPalm(a,stHit(S)*.5,S,'yyj',1.5);for(let i=0;i<3;i++)fireBloom(P.x+Math.cos(a)*(60+i*52)*k,P.y+Math.sin(a)*(60+i*52)*k,52*k,stHit(S)*.5,S,.06+i*.1);SND.sfx('sfx_sword_energy',{vol:.55,rate:.95});},
  yyj3(S){stSpots(200,5).forEach((e,i)=>fireBloom(e.x,e.y,62*Math.sqrt(S.m.area),stHit(S),S,.05+i*.11));G.shake=Math.max(G.shake,4);}});
/* 비전: 3타마다. x, y = 3타가 터진 자리 */
function sectThird(S,B,hit,a,x,y){
  if(S.s_cmd){const r=105;secBurst(x,y,r,hit*.8,null,B,0);ring(x,y,10,r,.4,'#e0304a');sfx({k:'h_swirl',fam:'cmd',x,y,sc:r*2.1/96,dur:.5,alpha:.85});for(const e of query(x,y,r,[]))if(!e.dead&&!e.reaper&&Math.hypot(e.x-x,e.y-y)<=r+e.r)simSap(e);}
  if(S.s_hwd)later(.16,()=>staffSpin(B,P.range*1.3,hit*.5,'hwd',200));
  if(S.s_akc)for(const o of [-.2,.2])thrustOne(B,'sp3',a+o,hit*1.5);
  if(S.s_bbj){const R=120;secBurst(P.x,P.y,R,hit*.6,null,B,0);inRing(R,e=>iceHold(e,.5,2));ring(P.x,P.y,12,R,.4,'#cdf2ff');sfx({k:'h_swirl',fam:'bbj',follow:1,oy:2,sc:R*2.05/96,dur:.35,alpha:.6});}
  if(S.s_yyj)for(const i of [0,1])fireBloom(x+Math.cos(a)*(36+i*50),y+Math.sin(a)*(36+i*50),52,hit*.8,B,.08+i*.1);}
