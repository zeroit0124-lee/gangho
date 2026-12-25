/* ---------- 상태 ---------- */
let state='title',sect='hwasan',P=null;const G={};const tmp=[];
const keys={};let joy=null;
function newGame(name){
  Object.assign(G,{t:0,wave:0,waveT:0,spawnLeft:0,spawnGap:0.5,spawnCd:0,spawnIdx:0,kills:0,elites:0,bosses:0,enemies:[],proj:[],slashes:[],gems:[],items:[],parts:[],texts:[],rings:[],ghosts:[],sfx:[],shake:0,hurt:0,eid:0,boss:null,overT:0,pendingLv:0,buffs:{atk:0,spd:0,aspd:0},nextItemAt:50,itemT:10,ult:0,ultCool:0,eliteN:0,bossN:0,corpses:[],hazards:[],ultH:null,ultD:null,ultFx:0,reaper:null,clouds:[],dz:[],np:[],bolts:[],frags:{},tjT:0,nextElite:90,nextBoss:180,name});
  P={x:0,y:0,r:12,hp:3,maxHp:3,inv:0,dx:0,dy:1,face:1,moving:false,anim:0,lv:1,exp:0,next:need(1),sect,cd:0.4,cnt:1,rate:0.85,pierce:1,range:70,swing:0.68,targets:3,lx:0,ly:0,dashCd:0,dashT:-1,dvx:0,dvy:1,combo:0,ups:[0,0,0,0,0,0,0,0],moon:0,tjh:0,mist:0,tdg:0,flyM:1,dblB:0,mdmg:1,ddm:1,plife:1,psnM:1,poison:0,orb:0,orbA:0,dbl:0,pend:0,ng:0,bounce:0,bonus:0};
  heartKey='';
}

/* ---------- 공간 분할 ---------- */
const CS=64,grid=new Map();
const gkey=(cx,cy)=>(cx+30000)*65536+(cy+30000);
function buildGrid(){grid.clear();for(const e of G.enemies){if(e.dead)continue;const k=gkey(Math.floor(e.x/CS),Math.floor(e.y/CS));let a=grid.get(k);if(!a){a=[];grid.set(k,a);}a.push(e);}}
function query(x,y,r,out){out.length=0;r+=44;const x0=Math.floor((x-r)/CS),x1=Math.floor((x+r)/CS),y0=Math.floor((y-r)/CS),y1=Math.floor((y+r)/CS);for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++){const a=grid.get(gkey(cx,cy));if(a)for(const e of a)out.push(e);}return out;}
function nearest(maxR){let best=null,bd=maxR*maxR;for(const e of G.enemies){if(e.dead)continue;const dx=e.x-P.x,dy=e.y-P.y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=e;}}return best;}

/* ---------- 생성 ---------- */
function edgePos(side){const m=60;switch(side){case 0:return[P.x+rand(-VW/2,VW/2),P.y-VH/2-m];case 1:return[P.x+VW/2+m,P.y+rand(-VH/2,VH/2)];case 2:return[P.x+rand(-VW/2,VW/2),P.y+VH/2+m];default:return[P.x-VW/2-m,P.y+rand(-VH/2,VH/2)];}}
function pickType(n){const w=[['wolf',6],['bat',5]];if(n>=2)w.push(['bandit',Math.min(9,1+n)]);if(n>=4)w.push(['murim',Math.min(9,n-2)]);if(n>=8)w.push(['magyo',Math.min(10,n-6)]);let s=0;for(const x of w)s+=x[1];let r=Math.random()*s;for(const x of w){r-=x[1];if(r<=0)return x[0];}return 'wolf';}
function spawnEnemy(t,side){const d=ET[t];const pos=edgePos(side===undefined?(G.spawnIdx++%4):side);const late=Math.max(0,G.t-600)/60,hm=(1+G.t/60*0.35)*(1+(d.boss||d.elite?0.02:0.04)*late*late),sm=1+Math.min(0.5,G.t/600)+Math.min(0.35,late/30);const hp=d.hp*hm;
  const e={id:++G.eid,t,x:pos[0],y:pos[1],hp,mhp:hp,spd:d.spd*(d.boss||d.elite?1:sm),r:d.r,exp:d.exp,flash:0,kx:0,ky:0,ph:Math.random()*10,face:1,dead:false,st:0,dt:3,ax:0,ay:0};if(!d.boss&&!d.elite&&G.t>=900&&Math.random()<Math.min(0.5,(G.t-900)/1200))e.dmg=2;G.enemies.push(e);return e;}
function startWave(){G.wave++;const n=G.wave;const c=n<=6?12+4*(n-1):n<=12?32+5*(n-6):Math.round(62+8*(n-12)+1.8*(n-12)*(n-12));G.spawnLeft+=c;G.spawnGap=Math.min(0.2,5/G.spawnLeft);G.spawnCd=0;G.waveT=n<6?10:n<30?13:11;if(n===10)banner('제 10 파','강호가 넓어진다 · 시야가 점점 넓어집니다');else if(n===1)banner((WM.m?WM.m.name+' 사냥터 · ':'')+'제 1 파','적 '+c+'명이 사방에서 몰려온다');else if(n===13||n%10===0)banner('제 '+n+' 파','적 '+c+'명이 사방에서 몰려온다');}
function spawnSpecial(t){const e=spawnEnemy(t,(Math.random()*4)|0);if(t==='boss'){const b=BOSSES[G.bossN++%BOSSES.length];e.sk=b[0];e.nm=b[1];e.patT=4;G.boss=e;SND.sfx('sfx_boss_spawn');$('#bossbar b').textContent=b[1];banner(b[1]+' 출현',b[2]);G.shake=12;}else{SND.sfx('sfx_warning');const b=ELITES[G.eliteN++%ELITES.length];e.sk=b[0];e.nm=b[1];banner(b[1]+' 출현',b[2]);}return e;}

/* ---------- 전투 ---------- */
function atkMul(){return (1+0.04*(P.lv-1)+P.bonus)*(G.buffs.atk>0?1.5:1);}
function cdMul(){return G.buffs.aspd>0?1/1.4:1;}
function fireDang(){P.atkT=P.atkMax=0.3;SND.sfx('sfx_dart',{vol:.6,rate:0.92+Math.random()*0.16});for(let q=0;q<5;q++)part(P.x+P.dx*10,P.y+P.dy*10-4,rand(-50,50),rand(-50,50),0.18,q%2?'#ffffff':'#ffd36b',2);const tg=nearest(620);const base=tg?Math.atan2(tg.y-P.y,tg.x-P.x):Math.atan2(P.dy,P.dx);const n=P.cnt,sp=0.15;
  for(let i=0;i<n;i++){const a=base+(i-(n-1)/2)*sp;G.proj.push({x:P.x,y:P.y,vx:Math.cos(a)*470,vy:Math.sin(a)*470,a,life:1.3*P.plife,pierce:P.pierce,bounce:P.bounce,hits:[]});}
  if(Math.abs(Math.cos(base))>0.2)P.face=Math.cos(base)<0?-1:1;sfx({k:'d_fan',follow:1,ox:Math.cos(base)*16,oy:Math.sin(base)*16-6,ang:base,sc:0.32+0.03*Math.min(n,6),dur:0.22,fl:Math.cos(base)<0});}
function swingHwasan(ex){if(P.ny&&!ex)discLeaf();if(!ex)P.combo++;const fin=!ex&&P.combo%5===0;if(!ex&&!fin&&P.dbl&&Math.random()<Math.min(.8,.15*P.dbl+P.dblB))P.pend=0.15;P.atkT=P.atkMax=fin?0.46:0.36;P.atkFin=fin;SND.sfx(fin?'sfx_sword_spin':'sfx_sword_slash',{vol:fin?0.9:0.7,rate:0.94+Math.random()*0.12});const ang=Math.atan2(P.dy,P.dx);const Rr=fin?P.range*1.3:P.range;
  query(P.x,P.y,Rr,tmp);const cand=[];
  for(const e of tmp){if(e.dead)continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d>Rr+e.r)continue;
    if(!fin){let da=Math.atan2(dy,dx)-ang;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>Math.PI/4+Math.min(0.6,e.r/Math.max(d,1)))continue;}cand.push([d,e]);}
  cand.sort((a,b)=>a[0]-b[0]);const lim=fin?P.targets*2:P.targets;const dmg=45*atkMul()*(fin?2.5:1)*P.mdmg;
  for(let i=0;i<Math.min(lim,cand.length);i++){const e=cand[i][1];damage(e,dmg,e.x-P.x,e.y-P.y,fin?1100:540,fin,true);}
  const life=fin?0.42:0.26;G.slashes.push({ang,r:Rr,fin,life,max:life,dir:P.combo%2?1:-1,spr:1});if(Math.abs(Math.cos(ang))>0.2)P.face=Math.cos(ang)<0?-1:1;
  if(fin){sfx({k:'h_swirl',follow:1,oy:2,sc:Rr*2.05/96,dur:0.46});sfx({k:'h_burst',x:P.x,y:P.y+18,sc:0.6,dur:0.4,g:1,alpha:0.8});}else{if(P.fly)for(let i=0;i<P.fly;i++){const a=ang+(i-(P.fly-1)/2)*0.2;G.proj.push({x:P.x,y:P.y-4,vx:Math.cos(a)*520,vy:Math.sin(a)*520,a,life:0.7,pierce:2+P.fly,bounce:0,hits:[],m:2.2*P.flyM,fs:1});}sfx({k:'h_cres',follow:1,ox:Math.cos(ang)*Rr*0.22,oy:Math.sin(ang)*Rr*0.22-4,ang,sc:Rr*1.22/74,dur:0.28,fl:(Math.cos(ang)<0)!==((P.combo+(ex?1:0))%2===0)});}if(cand.length&&!RM){G.hitstop=fin?0.06:0.025;G.shake=Math.max(G.shake,fin?6:2.5);}
  const np=fin?26:7;for(let i=0;i<np;i++){const a=fin?Math.random()*Math.PI*2:ang+rand(-0.8,0.8),rr=Rr*rand(0.5,1);part(P.x+Math.cos(a)*rr,P.y+Math.sin(a)*rr,Math.cos(a)*rand(20,70),Math.sin(a)*rand(20,70)-20,rand(0.4,0.9),Math.random()<.7?'#6fb4ff':'#e6f3ff',3);}
  if(fin&&!RM)G.shake=Math.max(G.shake,4);}
function damage(e,d,kx,ky,kn,big,melee,quiet){if(e.dead)return;SND.sfx('sfx_monster_hit',{gap:0.07,vol:quiet?0.22:0.42,rate:0.88+Math.random()*0.3});e.hp-=d;e.flash=0.09;e.sq=0.16;if(melee){const st=e.t==='boss'?0:e.t==='elite'?0.15:(big?0.5:0.35);e.stun=Math.max(e.stun||0,st);for(let i=0;i<3;i++)part(e.x+rand(-6,6),e.y+rand(-6,6),rand(-90,90),rand(-90,90),0.2,'#ffffff',2);}const l=Math.hypot(kx,ky)||1;const res=(e.t==='boss'?0.08:e.t==='elite'?0.35:1)/(1+G.t/180);e.kx+=kx/l*kn*res;e.ky+=ky/l*kn*res;
  if(!quiet||Math.random()<0.12)text(e.x+rand(-6,6),e.y-e.r-4,fmt(d),big?'#ffd36b':'#ffffff');if(e.hp<=0)kill(e);}
function kill(e){if(e.dead)return;e.dead=true;if(e.sk&&MSPR[e.sk]&&MSPR[e.sk].death)G.corpses.push({sk:e.sk,x:e.x,y:e.y,face:e.face,t:0});G.kills++;const d=ET[e.t];if(!G.ultH&&!G.ultD&&G.ultCool<=0)G.ult=Math.min(100,G.ult+(d.boss?20:d.elite?10:0.4));
  dropGem(e.x,e.y,e.exp);for(let i=0;i<(d.boss?40:d.elite?16:5);i++){const a=Math.random()*6.283,s=rand(30,140)*(d.boss?2:1);part(e.x,e.y,Math.cos(a)*s,Math.sin(a)*s,rand(.3,.7),i%3?d.col:'#ffffff',d.boss?5:3);}
  if(d.elite||d.boss)mgDrop(e,d);
  if(d.elite){G.elites++;dropItem(e.x,e.y);text(e.x,e.y-e.r-22,'비급 조각 +1','#d9b8ff');}
  if(d.boss){G.bosses++;text(e.x,e.y-e.r-26,'비급 조각 +3 · 금자 +1','#ffd36b');for(let i=0;i<3;i++)dropItem(e.x+rand(-40,40),e.y+rand(-40,40));ring(e.x,e.y,10,220,0.8,'#ffd36b');banner((e.nm||'보스')+' 격파','명성이 강호에 울려 퍼진다');if(!RM)G.shake=14;}
  
}
function dropGem(x,y,v){{const o={x,y};clampArena(o);pushObs(o,10);x=o.x;y=o.y;}if(G.gems.length>=MAXG){const g=G.gems[(Math.random()*G.gems.length)|0];g.v+=v;return;}G.gems.push({x,y,v,mag:false});}
function spawnItemNear(){if(G.items.length>=4)return;const a=Math.random()*6.283,d=rand(260,520)/ZOOM;dropItem(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d);const it=G.items[G.items.length-1];clampArena(it);pushObs(it,16);const dd=IT[it.k];text(P.x,P.y-44,dd.name+'('+dd.lab+') 출현!',dd.col,1.4);}
function dropItem(x,y){let s=0;for(const k in IT)s+=IT[k].w;let r=Math.random()*s,key='heal';for(const k in IT){r-=IT[k].w;if(r<=0){key=k;break;}}if(G.items.length>=8)G.items.shift();G.items.push({x,y,k:key,ph:Math.random()*6,life:30});}
function gainExp(v){P.exp+=v;while(P.exp>=P.next){P.exp-=P.next;P.lv++;P.next=need(P.lv);G.pendingLv++;}if(G.pendingLv>0&&state==='play')openLevelUp();}
function applyItem(it){SND.sfx('sfx_pickup');const d=IT[it.k];text(P.x,P.y-40,d.lab+'!',d.col,1.3,22);text(P.x,P.y-20,d.name,'#ffffff',1.1);ring(P.x,P.y,10,70,0.4,d.col);
  switch(it.k){
   case 'heal':P.hp=Math.min(P.maxHp,P.hp+1);break;
   case 'maxhp':P.maxHp=Math.min(12,P.maxHp+1);P.hp=Math.min(P.maxHp,P.hp+1);break;
   case 'lvup':gainExp(Math.max(1,P.next-P.exp));break;
   case 'bomb':{query(P.x,P.y,280,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>280+e.r)continue;if(e.reaper)continue;if(ET[e.t].boss)damage(e,e.mhp*0.15,e.x-P.x,e.y-P.y,0,true);else kill(e);}ring(P.x,P.y,20,290,0.6,'#ff8a3d');ring(P.x,P.y,10,200,0.45,'#ffe0a0');if(!RM)G.shake=12;break;}
   case 'magnet':for(const g of G.gems){g.mag=true;g.fast=true;}ring(P.x,P.y,10,320,0.6,'#5ad1e6');break;
   default:G.buffs[it.k]=15;}
}
function hurt(d){if(P.shield&&d<50){P.shield=0;bfx('gjb',P.x,P.y-12,90,.35);P.gjT=Math.max(8,20-3*(P.gj-1));P.inv=1;ring(P.x,P.y,10,80,.45,'#ffd36b');SND.sfx('sfx_upgrade',{vol:.6});text(P.x,P.y-34,'금종조','#ffd36b');return;}P.hp-=d;SND.sfx('sfx_hurt',{vol:.95,gap:0});P.inv=1.5;G.hurt=0.35;if(!RM)G.shake=Math.max(G.shake,8);query(P.x,P.y,100,tmp);for(const e of tmp){const dx=e.x-P.x,dy=e.y-P.y,l=Math.hypot(dx,dy)||1;if(l<100){const res=ET[e.t].boss?0.1:1;e.kx+=dx/l*220*res;e.ky+=dy/l*220*res;}}
  if(P.hp<=0){P.hp=0;state='dying';G.overT=1.1;for(let i=0;i<40;i++){const a=Math.random()*6.283;part(P.x,P.y,Math.cos(a)*rand(40,160),Math.sin(a)*rand(40,160),rand(.5,1),i%2?'#c8323c':'#ece3d0',4);}}}

