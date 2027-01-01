/* ---------- 심법 고유 효과와 비전무공의 전투 처리 (사용자 2027-01-01) ----------
   값은 34_csdef 의 SIM_UNI·SECRET, 켜짐은 36_loadout 의 P.simU·P.sec. 그림은 기존 이펙트에 색을 입혀 쓴다.
   kill·damage 안에서 적 목록을 다시 훑지 않도록, 처치 효과는 줄(G.secQ)에 세웠다가 secUpdate 에서 처리한다. */
const secTmp=[];
const SRC_BOOM={id:'simfire',mot:'quake',po:0,rh:0,nofx:1};
let secBusy=false;
/* 원 안의 적에게 피해. fx = 이펙트 이름 */
function secBurst(x,y,r,dmg,fx,src=P.ld.baseS,kn=120){
  if(fx)skillBurst(fx,x,y,r,.4);
  for(const e of query(x,y,r,[]))if(!e.dead&&Math.hypot(e.x-x,e.y-y)<=r+e.r){damage(e,dmg,e.x-x,e.y-y,kn,false,false,true,src);if(kn>=400&&!e.dead&&!ET[e.t].boss){const l=Math.hypot(e.x-x,e.y-y)||1;e.kx=(e.x-x)/l*kn;e.ky=(e.y-y)/l*kn;}}}
const secSlow=(x,y,r,t)=>{for(const e of query(x,y,r,secTmp))if(!e.dead&&!e.reaper&&Math.hypot(e.x-x,e.y-y)<=r+e.r)e.slT=Math.max(e.slT||0,t*P.dotK);};

/* ---------- 심법 ---------- */
/* 금: 준비된 한 방은 반드시 치명타 */
function simCrit(e,src){const U=P.simU;if(U?.k!=='metal'||!src||src.dot||P.uniT>0)return false;P.uniT=U.cd;skillBurst('weaponDarts',e.x,e.y-6,34,.28);text(e.x,e.y-e.r-22,'필중','#ffe27a',.7,16);SND.sfx('sfx_sword_energy',{vol:.3,rate:1.6});return true;}
/* 화·음: 쓰러진 적 둘레로. 폭발로 쓰러진 적은 다시 터지지 않는다 */
function simKill(e){const k=P.simU?.k;if(secBusy||G.secQ.length>24)return;if(k==='fire'||k==='poison'&&e.pT>0||k==='yin'&&e.yinT>0)G.secQ.push({boom:k,x:e.x,y:e.y});}
/* 만독·제왕·천마: 피해 배수 */
function simHit(e){const U=P.simU;switch(U?.k){case'poison':return e.pT>0?1+U.dmg:1;case'emperor':return 1+Math.min(U.max,(P.empN||0)*U.each);case'demon':return e.sapT>0?1+U.dmg:1;}return 1;}
/* 마: 쇠약 */
function simSap(e){if(!(e.sapT>0))for(let i=0;i<3;i++)part(e.x+(i-1)*7,e.y-8,(i-1)*14,-38,.5,i%2?'#e0304a':'#5a1030',3);e.sapT=SAP_T;}
/* 태을: 경공의 물결 */
function simDash(){const U=P.simU;if(U?.k!=='flow')return;P.flowT=U.t;secBurst(P.x,P.y,U.r,mainHit()*U.hit,null,P.ld.baseS);sfx({k:'h_swirl',fam:'tjB',x:P.x,y:P.y+4,sc:U.r*2.05/96,dur:.4,alpha:.6});ring(P.x,P.y,12,U.r,.4,'#8fe0ff');}
/* 토: 보호막이 먼저 깎인다 */
function simBarrier(d){if(P.flowT>0&&P.simU?.k==='flow')d*=P.simU.take;if(!(P.barrier>0))return d;const a=Math.min(P.barrier,d);P.barrier-=a;text(P.x,P.y-34,'보호막 −'+fmt(a),'#e8c07a',.7);if(P.barrier<=0)ring(P.x,P.y,16,60,.3,'#d8a860');return d-a;}
/* 목: 한 판에 한 번 다시 일어난다 */
function simRevive(){const U=P.simU;if(U?.k!=='wood'||P.revived)return false;P.revived=1;P.hp=P.maxHp*U.hp;P.inv=2;ring(P.x,P.y,10,150,.7,'#4fe08a');ring(P.x,P.y,6,90,.5,'#d8ffb0');
  for(let i=0;i<26;i++){const a=i*.24;part(P.x+Math.cos(a)*20,P.y+Math.sin(a)*14,Math.cos(a)*90,Math.sin(a)*60-50,.9,i%2?'#4fe08a':'#d8ffb0',4);}
  text(P.x,P.y-46,'자하','#8affb0',1.4,22);SND.sfx('sfx_level_up',{vol:.7});return true;}

/* ---------- 비전 ---------- */
const secAng=()=>P.ld.w==='dagger'?aimAng():Math.atan2(P.dy,P.dx);
function secThird(){const S=P.sec,B=P.ld.baseS,hit=mainHit(),a=secAng();
  if(S.s_ny)for(let i=-2;i<=2;i++)artBolt(B,a+i*.45,'hunt',hit*.9,'ny');
  if(S.s_mh){const t=nearest(150);G.sz.push({k:'plum',x:t?t.x:P.x+P.dx*50,y:t?t.y:P.y+P.dy*50,r:78,t:2,n:0,dmg:hit*.35});}
  if(S.s_nj){let px=P.x,py=P.y-10;const ids=[];for(let i=0;i<4;i++){const e=nearFrom(px,py,i?190:300,ids);if(!e)break;G.bolts.push({x0:px,y0:py,x1:e.x,y1:e.y-8,t:.26});bfx('nj',e.x,e.y-36,110,.32);ids.push(e.id);px=e.x;py=e.y-8;damage(e,hit*1.5,0,0,0,false,false,true,B);}if(ids.length)SND.sfx('sfx_sword_energy',{vol:.45,rate:1.5});}
  if(S.s_moon){const t=nearest(280);if(t)G.sz.push({k:'moon',x:t.x-26*(t.x<P.x?-1:1),y:t.y,tx:t.x,ty:t.y,face:t.x<P.x?-1:1,t:.18,dmg:hit*2.2});}
  if(S.s_tjh){P.secYin=!P.secYin;const R=120,red=P.secYin;sfx({k:'h_swirl',fam:red?'tjA':'tjB',x:P.x,y:P.y+4,sc:R*2.05/96,dur:.45,alpha:.85});ring(P.x,P.y,14,R,.4,red?'#ff3b46':'#2f8bff');secBurst(P.x,P.y,R,hit*(red?1:.5),null,B);if(!red)secSlow(P.x,P.y,R,2);}
  if(S.s_dwg){artBolt(B,a,'wave',hit*2,'dwg');const p=G.np.at(-1);p.r*=2.3;p.life*=1.5;SND.sfx('sfx_sword_energy',{vol:.6,rate:.8});G.shake=Math.max(G.shake,3);}
  if(S.s_lh||S.s_dch||S.s_cdp||S.s_odj)poisonThird(S,B,hit,a);
  swordThird(S,B,hit,a);if(S.s_hpg)seaThird(S,B,hit,a);if(S.s_mbd)darkThird(S,B,hit,a);
  if(S.s_mk)for(let i=0;i<6;i++)artBolt(B,a+i*1.0472,'wave',hit*.8,'mk');
  if(S.s_shb){const n=9;for(let i=0;i<n;i++)secDart(a+(i/(n-1)-.5)*1.3,hit);skillBurst('shb3',P.x,P.y,60,.4);}
  if(S.s_py){const n=14;bfx('py',P.x+Math.cos(a)*70,P.y-6+Math.sin(a)*70,200,.4,a);SND.sfx('sfx_dart',{vol:.5,rate:1.3});for(let i=0;i<n;i++){const b=a+(i/(n-1)-.5)*1.2,sp=560+(i%3)*50;G.np.push({x:P.x,y:P.y-6,vx:Math.cos(b)*sp,vy:Math.sin(b)*sp,life:.7*P.natureArea,r:6,dmg:hit*.4,pierce:2,hits:[],sh:'needle',src:B});}}
  if(S.s_mist){const t=nearest(RNG_D),r=90;const x=t?t.x:P.x,y=t?t.y:P.y;G.sz.push({k:'fog',x,y,r,t:3,n:0,dmg:hit*.25});sfx({k:'d_fog',x,y:y+4,sc:r*2.1/160,dur:3,g:1,alpha:.72,at:[0,.04,.1,.88]});SND.sfx('sfx_poison_burst',{vol:.4});}}
function secDart(a,dmg,x=P.x,y=P.y,o){G.proj.push({x,y,a,vx:Math.cos(a)*470,vy:Math.sin(a)*470,life:P.plife,pierce:1,bounce:0,hits:[],dmg,src:P.ld.baseS,weaponDart:true,...o});}
/* 금강호신: 막은 순간 충격파 */
function secGuard(){sfx({k:'h_swirl',fam:'ygs',x:P.x,y:P.y+2,sc:130*2.05/96,dur:.35,alpha:.6});ring(P.x,P.y,20,135,.45,'#fff0a8');secBurst(P.x,P.y,130,mainHit()*1.5,null,P.ld.baseS,620);G.shake=Math.max(G.shake,6);}
/* 반탄진기: 받은 피해 비율은 hurt 가 되돌리고, 여기서 충격파로 기본 공격 한 번만큼을 더한다 */
function secReflect(){secBurst(P.x,P.y,100,mainHit(),null,P.ld.baseS,200);ring(P.x,P.y,14,100,.32,'#ff6a3c');ring(P.x,P.y,8,66,.26,'#ffd0a0');for(let i=0;i<10;i++){const a=i*.628;part(P.x+Math.cos(a)*18,P.y+Math.sin(a)*14,Math.cos(a)*190,Math.sin(a)*150,.35,i%2?'#ff6a3c':'#ffe0b0',3);}}

function secUpdate(dt){const U=P.simU;P.uniT=Math.max(0,(P.uniT||0)-dt);
  if(U?.k==='water'&&!P.uniT&&nearest(U.r)){P.uniT=U.cd;secBurst(P.x,P.y,U.r,mainHit()*U.hit,null);secSlow(P.x,P.y,U.r,U.t);sfx({k:'h_swirl',fam:'tjB',x:P.x,y:P.y+4,sc:U.r*2.05/96,dur:.5,alpha:.7});ring(P.x,P.y,12,U.r,.55,'#8fe0ff');for(let i=0;i<22;i++){const a=i*.286;part(P.x+Math.cos(a)*40,P.y+Math.sin(a)*30,Math.cos(a)*170,Math.sin(a)*130,.7,i%2?'#cfefff':'#6fc4ff',4);}text(P.x,P.y-44,'빙백','#bfeaff');SND.sfx('sfx_sword_energy',{vol:.4,rate:1.3});}
  if(U?.k==='earth'&&!P.uniT&&!(P.barrier>0)){P.uniT=U.cd;P.barrier=P.maxHp*U.hp;ring(P.x,P.y,60,18,.35,'#d8a860');text(P.x,P.y-44,'금정','#f0cf90');}
  if(U?.k!=='earth')P.barrier=0;
  P.flowT=Math.max(0,(P.flowT||0)-dt);P.galeT=Math.max(0,(P.galeT||0)-dt);if(galeOn()&&P.moving&&Math.random()<.35)part(P.x-P.dx*8,P.y+4-Math.random()*22,-P.dx*60,-P.dy*40,.35,'#bff0e0',3);
  if((U?.k==='emperor'||U?.k==='demon')&&!P.uniT){P.uniT=.3;let n=0;for(const e of query(P.x,P.y,U.r,secTmp))if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=U.r+e.r){n++;if(U.k==='demon')simSap(e);}P.empN=n;}
  if(U?.k==='venom'&&!P.uniT){P.uniT=1;for(const e of query(P.x,P.y,U.r,secTmp))if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=U.r+e.r)addPoison(e);}
  const Q=G.secQ.splice(0,8);
  for(const q of Q){
    if(!q.boom){const a=Math.atan2(P.y-q.y,P.x-q.x);secDart(a,q.dmg*1.2,q.x,q.y,{ret:1,pierce:4,life:Math.min(.9,Math.hypot(P.x-q.x,P.y-q.y)/470),weaponDart:false});continue;}
    secBusy=true;
    if(q.boom==='fire')secBurst(q.x,q.y,U.r,mainHit()*U.hit,'byt',SRC_BOOM);
    else if(q.boom==='poison'){sfx({k:'d_fog',x:q.x,y:q.y+4,sc:U.r*2.1/160,dur:.6,g:1,alpha:.6,at:[0,.1,.3,.7]});for(const e of query(q.x,q.y,U.r,secTmp))if(!e.dead&&Math.hypot(e.x-q.x,e.y-q.y)<=U.r+e.r){e.psn=Math.min(3,(e.pT>0?e.psn:0)+1);e.pT=3*P.dotK;}}
    else{ring(q.x,q.y,8,U.r,.4,'#8a6ae0');for(const e of query(q.x,q.y,U.r,secTmp))if(!e.dead&&Math.hypot(e.x-q.x,e.y-q.y)<=U.r+e.r)e.yinT=P.yinDur;}
    secBusy=false;}
  for(const z of G.sz.splice(0)){z.t-=dt;if(z.k==='fall'){if(z.t<=0)spearLand(z);else G.sz.push(z);continue;}
    if(z.k==='jin'){if(z.t>0)G.sz.push(z);continue;}
    if(z.k==='gale'||z.k==='slam'){bladeZone(z,dt);if(z.t>0)G.sz.push(z);continue;}
    if(z.k==='plum'||z.k==='fog'){z.n-=dt;if(z.n<=0&&z.t>0){z.n=.5;for(const e of query(z.x,z.y,z.r,[]))if(!e.dead&&Math.hypot(e.x-z.x,e.y-z.y)<=z.r+e.r){damage(e,z.dmg,0,0,0,false,false,true,z.src||P.ld.baseS);if(z.k==='fog'&&!e.dead){e.psn=Math.min(3,(e.pT>0?e.psn:0)+1);e.pT=3*P.dotK;}}}}
    else if(z.t<=0){
      if(z.k==='moon'){sfx({k:'h_moon',x:z.tx,y:z.ty+16,sc:.9,dur:.5,at:[0,.07,.18,.68]});SND.sfx('sfx_sword_slash',{vol:.4,rate:1.4});secBurst(z.tx,z.ty,70,z.dmg,null);}
      else if(!z.ghost){sfx({k:'h_swirl',fam:'syg',x:z.x,y:z.y+2,sc:84*2.05/96,dur:.35,alpha:.8});SND.sfx('sfx_sword_slash',{vol:.45,rate:1.2});secBurst(z.x,z.y,84,mainHit()*1.2,null);}}
    if(z.t>0)G.sz.push(z);}}

function secDraw(vis){
  for(const z of G.sz){if(z.k==='slam'||!vis(z.x,z.y))continue;ctx.save();if(z.k==='gale')drawGale(z);else if(z.k==='jin')drawJin(z);else if(z.k==='fall')drawFall(z);
    else if(z.k==='plum'){const a=Math.min(1,z.t/.4,(2-z.t)/.15);ctx.globalAlpha=.3*a;ctx.fillStyle='#ff6f9f';ctx.beginPath();ctx.ellipse(z.x,z.y,z.r,z.r*.6,0,0,6.283);ctx.fill();ctx.globalAlpha=.9*a;ctx.translate(z.x,z.y);ctx.scale(1,.62);for(let i=0;i<22;i++){const q=i*2.4+G.t*1.3,d=z.r*Math.sqrt((i+.5)/22);fxPetal(Math.cos(q)*d,Math.sin(q)*d,q+G.t*4,8+i%4*2,i%3?'#ff84ad':'#ffe4ee');}}
    else if(z.k==='shade'||z.k==='moon'){   // 잔상·분신: 경공 잔상과 같은 그림에 달빛 테
      const PS=PSPR[P.disc&&PSPR.disc?'disc':P.sect],S0=PS?.dash?.[1];ctx.globalAlpha=.3;ctx.fillStyle=z.k==='moon'?'#a9bcff':'#7fc8ff';ctx.beginPath();ctx.ellipse(z.x,z.y-8,15,24,0,0,6.283);ctx.fill();
      if(S0){ctx.globalAlpha=.75;ctx.drawImage(z.face<0?S0.wf:S0.wn,(z.x-(z.face<0?PS.ax2:PS.ax))|0,(z.y+PS.oy-PS.h)|0);}}
    ctx.restore();}
  if(P.barrier>0){ctx.save();ctx.globalAlpha=.55+.15*Math.sin(G.t*4);ctx.strokeStyle='#e0b060';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI/3+G.t*.5,x=P.x+Math.cos(a)*27,y=P.y-10+Math.sin(a)*27;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();ctx.globalAlpha=.12;ctx.fillStyle='#d8a860';ctx.fill();ctx.restore();}}
