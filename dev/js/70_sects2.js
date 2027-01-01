/* ---------- 해남·모용·제갈의 무공 (사용자 2027-01-02) ----------
   해남파 남해창법(창, 절세)·해풍검법(검 찌르기, 상승), 모용세가 표풍신법(경공, 상승), 제갈세가 팔진보(경공, 상승).
   경공은 37_combat dashFx 가 mvWind 를 부른다. 수치는 임시값 */
const MV2={wind:{t:2.5,spd:.25,haste:.12},jin:{t:3,r:88,tick:.5,dmg:.45}};
/* 물결: 앞으로 밀려가며 적을 뒤로 민다 */
function seaWave(S,a,hit,k=1,push=300,fam='hpg'){const p=swWave(a,S,hit,fam,k,1.2);p.vx*=.75;p.vy*=.75;fistCone(a,.75,190*Math.sqrt(S.m.area),(e,x,y,d)=>{if(e.reaper||ET[e.t].boss)return;const v=ET[e.t].elite?push*.3:push,l=d||1;e.kx=x/l*v;e.ky=y/l*v;});return p;}
Object.assign(CSF,{
  /* 파랑연격 · 해일 */
  hpg2(S){for(let i=0;i<4;i++)later(i*.11,()=>{thrustOne(S,'hpg',stA()+(i%2?.14:-.14),stHit(S));SND.sfx('sfx_sword_slash',{vol:.35,rate:1.35});});},
  hpg3(S){const a=stA();for(const o of [-.5,0,.5])seaWave(S,a+o,stHit(S),1.05,420);G.shake=Math.max(G.shake,4);SND.sfx('sfx_sword_energy',{vol:.6,rate:.8});},
  /* 교룡출수 · 남해풍랑 */
  nhc2(S){const a=stA();for(const o of [-.55,0,.55])spearDragon(a+o,stHit(S),15*Math.sqrt(S.m.area),S,{home:1,pierce:5,life:1.5,v:430,fam:'nhc'});SND.sfx('sfx_sword_energy',{vol:.5,rate:1.05});},
  nhc3(S){const a=stA();for(let i=0;i<5;i++)stGale(a+i*Math.PI*.4,S,stHit(S),'nhc',{r:50*Math.sqrt(S.m.area),t:1.5,v:150});spearDragon(a,stHit(S)*3,26*Math.sqrt(S.m.area),S,{life:.9,fam:'nhc'});G.shake=Math.max(G.shake,4);SND.sfx('sfx_boss_spawn',{vol:.25,rate:1.6});}});
/* 비전 */
function seaThird(S,B,hit,a){
  if(S.s_hpg)for(const o of [-.18,.18])seaWave(B,a+o,hit*.8,.9,260);
  if(S.s_nhc){spearDragon(a,hit*1.3,26,B,{life:.9,fam:'nhc'});for(const o of [-.9,.9])spearDragon(a+o,hit*.5,12,B,{home:1,pierce:3,life:1.3,v:430,fam:'nhc'});}}
/* ---------- 경공 ---------- */
/* 표풍신법: 경공이 끝나면 잠깐 바람을 탄다 */
const galeOn=()=>P.ppb>0&&P.galeT>0;
/* 팔진보: 떠난 자리에 진을 남긴다 */
function jinSet(x,y){const J=MV2.jin,r=J.r,n=Math.round(J.t/J.tick);for(let i=0;i<n;i++)later(.05+i*J.tick,()=>{for(const e of query(x,y,r,[]))if(!e.dead&&Math.hypot(e.x-x,e.y-y)<=r+e.r){damage(e,mainHit()*J.dmg*P.pjb,0,0,0,false,false,true,SRC_JIN);if(!e.dead&&!e.reaper)e.slT=Math.max(e.slT||0,.8*P.dotK);}});
  G.sz.push({k:'jin',x,y,r,t:J.t+.05});ring(x,y,10,r,.35,'#b8a0ff');SND.sfx('sfx_sword_energy',{vol:.35,rate:1.5});}
const SRC_JIN={id:'pjb',mot:'quake',po:0,rh:0,nofx:1};
function mvWind(when){if(when==='start'&&P.pjb)jinSet(P.x,P.y+6);if(when==='end'&&P.ppb){P.galeT=MV2.wind.t;ring(P.x,P.y,8,54,.3,'#bff0e0');}}
/* 진 그림: 팔각형과 괘 */
function drawJin(z){const g=ctx,a=Math.min(1,z.t/.4)*.85,rot=G.t*.5;g.translate(z.x,z.y);g.scale(1,.62);g.globalAlpha=a*.28;g.fillStyle='#7a5cff';g.beginPath();g.arc(0,0,z.r,0,6.283);g.fill();g.globalAlpha=a;
  for(const [k,w,c] of [[1,3,'#c9b4ff'],[.62,2,'#9a7cff']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<=8;i++){const b=rot*(k===1?1:-1)+i*Math.PI/4;g[i?'lineTo':'moveTo'](Math.cos(b)*z.r*k,Math.sin(b)*z.r*k);}g.stroke();}
  g.fillStyle='#efe6ff';for(let i=0;i<8;i++){g.save();g.rotate(rot+i*Math.PI/4+Math.PI/8);g.translate(0,-z.r*.79);for(let j=0;j<3;j++){const y=j*5-5;if(i>>j&1)g.fillRect(-9,y,18,2.5);else{g.fillRect(-9,y,7,2.5);g.fillRect(2,y,7,2.5);}}g.restore();}}
