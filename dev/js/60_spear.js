/* ---------- 창(槍) (사용자 2027-01-01): 멀리 찌르고 강적의 방어력을 꿰뚫는다 ----------
   1초식은 37_combat 의 찌르기(THRUST)를 그대로 쓰고, 3타마다 관통 창기가 나간다. 관통 비율은 SPEAR_PEN → P.pen.
   2·3초식은 FORMS 의 jab~rain. 쏟아지는 창은 G.sz 의 {k:'fall'}(58_secret secUpdate). 수치는 임시값 */
const SRC_US={id:'ultw',w:'spear',mot:'thrust',po:1,ult:1};
const spearAng=()=>Math.atan2(P.dy,P.dx);
/* 용 모양 기운. home 이면 적을 쫓는다 */
function spearDragon(a,hit,r,src,o={}){const v=o.v||520;G.np.push({x:P.x+Math.cos(a)*14,y:P.y-4+Math.sin(a)*14,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:(o.life||.75)*P.natureArea,r,pierce:o.pierce||999,dmg:hit,hits:[],sh:'dragon',home:o.home,src,artKey:o.fam||'yr',born:G.t});}
function spearThird(){const S=P.sec,B=P.ld.baseS,hit=mainHit(),a=spearAng(),k=S.s_bs?1.6:1,T=THRUST.sp3,src=Object.assign({},B,{m:{...B.m,area:B.m.area*k}},S.s_bs?{pen:1}:null);
  thrustOne(src,'sp3',a,hit*(S.s_bs?2.3:1.7));SND.sfx('sfx_sword_energy',{vol:.45,rate:1.25});
  const L=T.len*RS*src.m.area,ex=P.x+Math.cos(a)*L,ey=P.y-6+Math.sin(a)*L;G.rings.at(-1).life=G.rings.at(-1).max=.42;ring(ex,ey,4,30*k,.25,artColor(B.id));
  sectThird(S,B,hit,a,ex,ey);if(S.s_nhc)seaThird(S,B,hit,a);
  if(S.s_yk)for(let i=0;i<3;i++)G.sz.push({k:'fall',bloom:1,x:P.x+Math.cos(a)*L*(.28+.24*i),y:P.y+Math.sin(a)*L*(.28+.24*i),r:62,t:.06+i*.1,dmg:hit*1.1,src:B});
  if(S.s_yr)for(const o of [-.7,.7])spearDragon(a+o,hit*.7,13,B,{home:1,pierce:5,life:1.5,v:430});}
Object.assign(CSF,{
  yk2(S){P.jab={S,key:'yk2',a:spearAng(),n:3,i:0,t:0,gap:.1,w:.16,hit:S.def.dmg*atkMul()};},
  yr2(S){P.jab={S,key:'yr2',a:spearAng(),n:6,i:0,t:0,gap:.07,w:.55,hit:S.def.dmg*atkMul()};},
  yk3(S){const a=spearAng(),hit=S.def.dmg*atkMul();thrustOne(S,'yk3',a,hit);P.turn={S,a:a+Math.PI,hit,t:.16};SND.sfx('sfx_sword_slash',{vol:.5,rate:1.1});},
  yr3(S){spearDragon(spearAng(),S.def.dmg*atkMul(),24*Math.sqrt(S.m.area),S,{life:.85});SND.sfx('sfx_sword_energy',{vol:.55,rate:.9});},
  bs2(S){thrustOne(S,'bs2',spearAng(),S.def.dmg*atkMul());G.rings.at(-1).life=G.rings.at(-1).max=.5;SND.sfx('sfx_sword_energy',{vol:.6,rate:.75});G.shake=Math.max(G.shake,4);},
  bs3(S){const L=query(P.x,P.y,230,[]).filter(e=>!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<230),hit=S.def.dmg*atkMul();
    for(let i=0;i<7;i++){const e=L.length?L[(Math.random()*L.length)|0]:null,a=i*.9+Math.random();G.sz.push({k:'fall',x:e?e.x:P.x+Math.cos(a)*110,y:e?e.y:P.y+Math.sin(a)*110,r:50*Math.sqrt(S.m.area),t:.18+i*.1,dmg:hit,src:S});}}});
function spearTick(dt){
  const j=P.jab;if(j&&(j.t-=dt)<=0){j.t=j.gap;const u=j.n>1?j.i/(j.n-1)-.5:0;thrustOne(j.S,j.key,j.a+(j.i%2?-1:1)*u*j.w,j.hit);SND.sfx('sfx_sword_slash',{vol:.35,rate:1.5});if(++j.i>=j.n)P.jab=null;}
  const r=P.turn;if(r&&(r.t-=dt)<=0){P.turn=null;thrustOne(r.S,'yk3',r.a,r.hit);SND.sfx('sfx_sword_slash',{vol:.5,rate:1.3});}}
/* 창이 꽂히거나 붉은 꽃이 터진다 */
function spearLand(z){secBurst(z.x,z.y,z.r,z.dmg,null,z.src,90);
  if(z.bloom){skillBurst('bloom',z.x,z.y,z.r,.42);return;}
  skillBurst('slam:bs',z.x,z.y,z.r,.4);SND.sfx('sfx_monster_hit',{vol:.35,rate:.7,gap:.06});}
/* 창룡출해: 용이 잇달아 뛰쳐나간다. 마지막은 세 마리 */
function spearUlt(dt){const u=G.ultS;P.inv=Math.max(P.inv,.2);u.t-=dt;if(u.t>0)return;u.t=.24;u.n--;const a=spearAng(),src=ultSrc(SRC_US),hit=105*atkMul();P.atkT=P.atkMax=.3;G.shake=Math.max(G.shake,5);SND.sfx('sfx_sword_energy',{vol:.6,rate:.8});
  const go=(o,k=1)=>spearDragon(a+o,hit*k,40,src,{fam:'yk',life:1,v:600});
  if(u.n>0)go((u.n%2?-1:1)*.14);else{for(const o of [-.45,0,.45])go(o,1.3);ring(P.x,P.y,16,150,.45,'#8fc8ff');G.ultS=null;}}
/* 그림 */
function drawDragon(p){const S=FXS.b_dragon;if(!S)return;const k=Math.min(1,p.life/.15),age=Math.max(0,G.t-p.born),L=p.r*7.4*Math.min(1,.3+age*4.5),h=L*S.ch/S.cw,a=Math.atan2(p.vy,p.vx),flip=Math.cos(a)<0?-1:1;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);ctx.scale(1,flip);ctx.globalAlpha=.92*k;ctx.imageSmoothingEnabled=false;const img=bladeFrame(S.fr[0],p.artKey,{yk:'#3fb4ff',yr:'#19e08a'}[p.artKey]),n=10;   // 세로 띠로 나눠 헤엄치듯 굽이친다
  for(let i=0;i<n;i++){const u=i/n,y=Math.sin(G.t*16+u*7)*h*.09*(1-u);ctx.drawImage(img,u*S.cw,0,S.cw/n+1,S.ch,p.r-L+u*L,-h*.52+y,L/n+.6,h);}
  ctx.restore();}
function drawFall(z){if(z.bloom)return;const im=HERO_IMG['hero-spear'],u=Math.min(1,z.t/.2);if(z.t>.2){ctx.globalAlpha=.35;ctx.fillStyle='#8a4dff';ctx.beginPath();ctx.ellipse(z.x,z.y,z.r*.5,z.r*.28,0,0,6.283);ctx.fill();return;}
  ctx.translate(z.x,z.y-u*150);ctx.rotate(Math.PI/2+.12);ctx.globalAlpha=.55;ctx.fillStyle='#b88aff';ctx.fillRect(-130,-3,110,6);ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;if(im&&!im.failed)ctx.drawImage(im,-92,-7,92,14);}
/* 일점홍: 다섯 꽃잎이 피어났다 흩어진다 */
function drawBloom(r,k,t){const g=Math.min(1,t*3.2);ctx.globalAlpha=Math.min(1,k*2.2);for(let i=0;i<5;i++){const a=i*1.2566+t*.7;fxPetal(Math.cos(a)*r*.12*g,Math.sin(a)*r*.12*g,a,r*.78*g,i%2?'#ff4a62':'#ff6f84');}
  for(let i=0;i<9;i++){const a=i*2.4,d=r*(.45+.75*t);fxPetal(Math.cos(a)*d,Math.sin(a)*d,a+t*5,9*k+2,'#ff8fa0');}fxKite(0,0,r*.5*k,4,'#fff4d8');fxKite(0,0,4,r*.5*k,'#fff4d8');}
