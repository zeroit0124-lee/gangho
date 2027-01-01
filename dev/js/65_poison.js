/* ---------- 독공과 육합검법 (사용자 2027-01-02) ----------
   독공은 암기의 한 갈래다. 기본 공격이 저절로 중독시킨다(POISON_ART, 36_loadout). 독침술·칠독표는 기본 무공, 오독장은 사파 오독문의 무공. 수치는 임시값 */
/* 독 안개 한 곳 */
function poisonPool(x,y,r,t,dmg,fam,src){G.sz.push({k:'fog',x,y,r,t,n:0,dmg,src});sfx({k:'d_fog',fam,x,y:y+4,sc:r*2.1/160,dur:t,g:1,alpha:.72,at:[0,.04,.1,.88]});}
const addPoison=e=>{if(e.dead)return;e.psn=Math.min(3,(e.pT>0?e.psn:0)+1);e.pT=3*P.dotK;};
Object.assign(CSF,{
  /* 독룡장: 앞으로 밀려 나가는 넓은 독 장풍. 맞으면 중독 */
  odj2(S){const a=aimAng();SND.sfx('sfx_poison_burst',{vol:.5,rate:1.2});artBolt(S,a,'wave',S.def.dmg*atkMul(),'odj');const p=G.np.at(-1);p.r*=1.5;p.psn=true;p.life*=1.2;G.shake=Math.max(G.shake,2);},
  /* 오독만연: 적이 있는 다섯 곳에 독 안개 */
  odj3(S){const L=query(P.x,P.y,240,[]).filter(e=>!e.dead),r=62*Math.sqrt(S.m.area);SND.sfx('sfx_poison_burst',{vol:.45});for(let i=0;i<5;i++){const e=L.length?L[(Math.random()*L.length)|0]:null,a=i*1.257;poisonPool(e?e.x:P.x+Math.cos(a)*90,e?e.y:P.y+Math.sin(a)*90,r,3,S.def.dmg*atkMul(),'odj',S);}}});
/* 비전: 무기 3타마다 */
function poisonThird(S,B,hit,a){
  if(S.s_lh){for(let i=0;i<6;i++)thrustOne(B,'lh',a+i*Math.PI/3,hit*.7);SND.sfx('sfx_sword_slash',{vol:.5,rate:1.3});}
  if(S.s_dch){const n=10;SND.sfx('sfx_poison_needle',{vol:.5});for(let i=0;i<n;i++){const b=i/n*6.283;G.np.push({x:P.x,y:P.y-6,vx:Math.cos(b)*430,vy:Math.sin(b)*430,life:.9*P.natureArea,r:6,dmg:hit*.6,pierce:2,hits:[],sh:'needle',psn:1,src:B});}}
  if(S.s_cdp){const ids=[];for(let i=0;i<3;i++){const e=nearFrom(P.x,P.y,280,ids);if(!e)break;ids.push(e.id);sfx({k:'d_fog',fam:'cdp',x:e.x,y:e.y+4,sc:.7,dur:.5,g:1,alpha:.8,at:[0,.1,.3,.7]});for(const v of query(e.x,e.y,55,[]))if(!v.dead&&Math.hypot(v.x-e.x,v.y-e.y)<=55+v.r){damage(v,hit*(v.pT>0?1.2:.7),0,0,0,false,false,true,B);addPoison(v);}}if(ids.length)SND.sfx('sfx_poison_burst',{vol:.4});}
  if(S.s_odj)poisonPool(P.x,P.y,105,2.5,hit*.25,'odj');}
