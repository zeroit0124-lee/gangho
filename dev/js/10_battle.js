/* ---------- 상태 ---------- */
let state='title',sect='hwasan',P=null;const G={};const tmp=[];
const keys={};let joy=null;
function newGame(name){
  Object.assign(G,{t:0,wave:0,waveT:0,spawnLeft:0,spawnGap:0.5,spawnCd:0,spawnIdx:0,kills:0,elites:0,bosses:0,enemies:[],proj:[],slashes:[],gems:[],items:[],parts:[],texts:[],rings:[],ghosts:[],sfx:[],shake:0,hurt:0,eid:0,boss:null,overT:0,pendingLv:0,buffs:{atk:0,spd:0,aspd:0},ct:0,grade:huntGrade(),clear:false,auto:0,lvRe:1,skipN:0,rew:0,nextItemAt:50,itemT:10,ult:0,kgS:-1,kgN:0,rew:0,eliteN:0,bossN:0,corpses:[],hazards:[],ultH:null,ultD:null,ultFx:0,reaper:null,clouds:[],dz:[],np:[],bolts:[],ultB:null,ultS:null,sz:[],secQ:[],frags:{},tjT:0,nextElite:90,nextBoss:180,name,cm:null,ef:null,storm:null});$('#hud').classList.remove('cmOn');
  P={x:0,y:0,r:12,hp:3,maxHp:3,inv:0,dx:0,dy:1,face:1,moving:false,anim:0,lv:1,exp:0,next:need(1),sect,cd:0.4,cnt:1,rate:0.85,pierce:1,range:70,swing:0.68,targets:3,lx:0,ly:0,dashCd:0,dashT:-1,dvx:0,dvy:1,combo:0,ups:[0,0,0,0,0,0,0,0],moon:0,tjh:0,mist:0,tdg:0,flyM:1,dblB:0,mdmg:1,ddm:1,plife:1,psnM:1,poison:0,orb:0,orbA:0,dbl:0,pend:0,ng:0,bounce:0,bonus:0,jl:null,chDr:0,dashD:1,dashPost:.12,dashCdM:1,dashMax:1,dashCh:1,dashOn:0,ayb:0,hyE:0,dsm:0,dmgTake:1,ignP:0,drT:0,regen:0,bonusLd:0,cdK:1,spdM:1,yin:0,dotK:1,ultPow:0,cleanse:0,cleanseT:0,gnOut:0,sx:{},ld:null};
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
/* 일반 사냥터마다 자주 나오는 적(비중 배수)과 첫 보스 (사용자 2027-01-01). 체력은 huntHp 로 네 곳의 평균을 맞춘다 */
const HUNT_MOB={plain:{n:'산적',w:{bandit:2.2},b:0},forest:{n:'늑대',w:{wolf:2.6},b:1},river:{n:'원혼',w:{bat:2.2,magyo:1.4},b:5},mount:{n:'멧돼지',w:{murim:2.2},b:3}};
const huntMul=()=>G.ef?null:HUNT_MOB[WM.id]?.w;
function mobWeights(n,mul){const w=[['wolf',6],['bat',5]];if(n>=2)w.push(['bandit',Math.min(9,1+n)]);if(n>=4)w.push(['murim',Math.min(9,n-2)]);if(n>=8)w.push(['magyo',Math.min(10,n-6)]);return mul?w.map(([k,v])=>[k,v*(mul[k]||1)]):w;}
const mobHp=w=>w.reduce((a,[k,v])=>a+ET[k].hp*v,0)/w.reduce((a,x)=>a+x[1],0);
const huntHp=()=>{const m=huntMul();return m?mobHp(mobWeights(G.wave))/mobHp(mobWeights(G.wave,m)):1;};
function pickType(n){const w=mobWeights(n,huntMul());let s=0;for(const x of w)s+=x[1];let r=Math.random()*s;for(const x of w){r-=x[1];if(r<=0)return x[0];}return 'wolf';}
/* 강적 방어력 (사용자 2027-01-01): 정예·우두머리만 받는 피해가 준다. 그만큼 생명력을 낮춰, 관통이 없는 무기의 싸움 길이는 전과 같다. 수치는 임시값 */
const EN_DEF={elite:.2,boss:.3},enDef=t=>EN_DEF[t]||0,defTag=e=>e.def?' · 방어력 '+Math.round(e.def*100)+'%':'';
function spawnEnemy(t,side){const d=ET[t];const pos=edgePos(side===undefined?(G.spawnIdx++%4):side);const T=G.t+(G.ef?EF_SET.t0:0),late=Math.max(0,T-600)/60,hm=(1+T/60*0.35)*(1+(d.boss||d.elite?0.02:0.04)*late*late),sm=1+Math.min(0.5,T/600)+Math.min(0.35,late/30);const def=enDef(t),hp=(1-def)*d.hp*hm*gMul('hp')*(d.boss||d.elite?1:huntHp()),pom=d.boss?100:d.elite?30:0;
  const e={po:pom,pom,brk:0,bl:0,blT:0,blk:0,blD:0,hitT:null,root:0,frz:0,vulT:0,id:++G.eid,t,x:pos[0],y:pos[1],def,hp,mhp:hp,spd:d.spd*(d.boss||d.elite?1:sm),r:d.r,exp:d.exp,flash:0,kx:0,ky:0,ph:Math.random()*10,face:1,dead:false,st:0,dt:3,ax:0,ay:0};if(!d.boss&&!d.elite&&G.t>=900&&Math.random()<Math.min(0.5,(G.t-900)/1200))e.dmg=2;G.enemies.push(e);return e;}
function startWave(){if(G.wave>=waveMax())return;G.wave++;const n=G.wave,m=n+(G.ef?EF_SET.skip:0);const c=m<=6?12+4*(m-1):m<=12?32+5*(m-6):Math.round(62+8*(m-12)+1.8*(m-12)*(m-12));G.spawnLeft+=c;G.spawnGap=Math.min(0.2,5/G.spawnLeft);G.spawnCd=0;G.waveT=waveSeconds(n);
  const kind=G.ef?efKind(n):waveKind(n);
  if(kind){const e=spawnSpecial(kind==='elite'?'elite':'boss');e.final=kind==='final';if(e.final)banner('최종 결전',e.nm);if(G.ef&&kind==='elite'&&n%10===0)spawnSpecial('elite');}
  if(n===10)banner('제 10 파','강호가 넓어진다 · 시야가 점점 넓어집니다');else if(n===1)banner((WM.m?WM.m.name+' 사냥터 · ':'')+'제 1 파','적 '+c+'명이 사방에서 몰려온다');else if(n===13||n%10===0)banner('제 '+n+' 파','적 '+c+'명이 사방에서 몰려온다');}
function spawnSpecial(t){const e=spawnEnemy(t,(Math.random()*4)|0);if(t==='boss'){const b=G.ef?efFoe('boss'):BOSSES[((HUNT_MOB[WM.id]?.b||0)+G.bossN++)%BOSSES.length];e.sk=b[0];e.nm=b[1];e.patT=4;G.boss=e;SND.sfx('sfx_boss_spawn');$('#bossbar b').textContent=b[1]+defTag(e);banner(b[1]+' 출현',b[2]);}else{SND.sfx('sfx_warning');const b=G.ef?efFoe('elite'):ELITES[G.eliteN++%ELITES.length];e.sk=b[0];e.nm=b[1];banner(b[1]+' 출현',b[2]);}return e;}

/* ---------- 전투 ---------- */
function atkMul(){return 1+inK();}
function cdMul(){return (G.buffs.aspd>0?1/1.4:1)*(galeOn()?1/(1+MV2.wind.haste*P.ppb):1)*(P.cdK||1);}
function fireDang(extra=false){
  const volley=!extra?{hit:false}:null;
  P.atkT=P.atkMax=0.3;SND.sfx('sfx_dart',{vol:.6,rate:0.92+Math.random()*0.16});for(let q=0;q<5;q++)part(P.x+P.dx*10,P.y+P.dy*10-4,rand(-50,50),rand(-50,50),0.18,q%2?'#ffffff':'#ffd36b',2);const tg=nearest(RNG_D);const base=tg?Math.atan2(tg.y-P.y,tg.x-P.x):Math.atan2(P.dy,P.dx);const n=P.cnt,sp=0.15;
  for(let i=0;i<n;i++){const a=base+(i-(n-1)/2)*sp;G.proj.push({x:P.x,y:P.y,vx:Math.cos(a)*470,vy:Math.sin(a)*470,a,life:1.3*P.plife,volley,pierce:P.pierce,bounce:P.bounce,hits:[],dmg:mainHit(),src:extra?P.ld.iycS:P.ld.baseS});}
  if(!extra)flySwords(base);
  if(Math.abs(Math.cos(base))>0.2)P.face=Math.cos(base)<0?-1:1;sfx({k:'d_fan',fam:P.ld.baseS?.id,follow:1,ox:Math.cos(base)*16,oy:Math.sin(base)*16-6,ang:base,sc:0.32+0.03*Math.min(n,6),dur:0.22,fl:Math.cos(base)<0});}
function swingHwasan(ex){if(P.ny&&!ex)discLeaf();if(!ex)P.combo++;
  if(!ex&&P.dbl)P.pend=.15;
  P.atkT=P.atkMax=.36;P.atkFin=false;
  SND.sfx('sfx_sword_slash',{vol:.7,rate:.94+Math.random()*.12});
  const ang=Math.atan2(P.dy,P.dx),Rr=P.range,half=CHOP[P.ld.baseS.id]?.half||SLASH.half;
  query(P.x,P.y,Rr,tmp);const cand=[];
  for(const e of tmp){if(e.dead)continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d>Rr+e.r)continue;
    {let da=Math.atan2(dy,dx)-ang;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>half+Math.min(0.6,e.r/Math.max(d,1)))continue;}cand.push([d,e]);}
  cand.sort((a,b)=>a[0]-b[0]);const lim=P.targets;const dmg=mainHit();
  for(let i=0;i<Math.min(lim,cand.length);i++){const e=cand[i][1];damage(e,dmg,e.x-P.x,e.y-P.y,540,false,true,false,(ex&&P.ld.iycS)||P.ld.baseS);}
  const landed=!ex&&lim>0&&cand.length>0;
  if(landed)weaponHit();
  if(!landed||P.ld.artHits!==0)
    skillBurst('sj',P.x,P.y,Rr,.3,ang,{family:P.ld.baseS.id,half,flip:(P.combo+(ex?1:0))%2===0});
  if(Math.abs(Math.cos(ang))>.2)P.face=Math.cos(ang)<0?-1:1;
  flySwords(ang);
  const np=7;for(let i=0;i<np;i++){const a=ang+rand(-0.8,0.8),rr=Rr*rand(0.5,1);part(P.x+Math.cos(a)*rr,P.y+Math.sin(a)*rr,Math.cos(a)*rand(20,70),Math.sin(a)*rand(20,70)-20,rand(0.4,0.9),Math.random()<.7?'#6fb4ff':'#e6f3ff',3);}}
function damage(e,d,kx,ky,kn,big,melee,quiet,src){if(e.dead)return;if(e.cm&&!(d=cmGuard(e,d,src)))return;
  if(src&&src.rh){const h=e.hitT||(e.hitT={}),k=src.key||src.id;if(G.ct-(h[k]??-9)<src.rh-0.01)return;h[k]=G.ct;}
  if(src&&src.out!=null){const k=inK();d*=(1+src.out)*(P.eqAtk||1)*(1+k+(src.inLv||0))/(1+k);}else d*=1+P.gnOut;
  const T=P.traits,C=COMBAT_CFG;let crit=false;
  if(T){
    if(ET[e.t].boss)d*=1+(T.veteran||0);
    if(P.hp<=P.maxHp*.3)d*=1+(T.fury||0);
    if(crit=simCrit(e,src)||Math.random()<C.crit*(P.critK||1)+(T.sharp||0)+(P.formCrit||0))d*=C.critMul+(T.vital||0)+(P.critX||0);
    if(P.simU?.k==='yang'&&P.hp>=P.maxHp*P.simU.at)d*=1+P.simU.dmg;
    d*=1+T.weapon;
  }
  const vital=crit&&P.critK>1&&!src?.dot;   // 검의 치명타 = 급소
  if(e.def&&src!==SRC_BLEED)d*=1-e.def*(e.sapT>0?1-P.sap:1)*(e.shT>0?1-AXE.def*e.shr:1)*(1-(vital?1:src?.pen??P.pen??0));   // 강적 방어력. 창은 일부를 꿰뚫고 검의 치명타는 무시한다
  d*=simHit(e)*(e.shT>0?1+AXE.dmg*e.shr:1);if(P.sap&&!(src&&src.dot))simSap(e);
  if(e.brk>0)d*=1.2;if(e.vulT>0)d*=1.3;if(e.frz>0){d*=1.3;e.frz=0;}
  SND.sfx('sfx_monster_hit',{gap:0.07,vol:quiet?0.22:0.42,rate:0.88+Math.random()*0.3});const dk=d*((P&&P.dmgK)||1)*(P.yin&&e.yinT>0?1+P.yin:1);if(P.yin&&!(src&&src.dot))e.yinT=P.yinDur;e.hp-=dk;e.flash=0.09;e.sq=0.16;
  if(melee)for(let i=0;i<3;i++)part(e.x+rand(-6,6),e.y+rand(-6,6),rand(-90,90),rand(-90,90),0.2,'#ffffff',2);
  if(src)hitFx(e,d,kx,ky,src);
  else{if(melee)e.stun=Math.max(e.stun||0,e.t==='boss'?0:e.t==='elite'?0.15:(big?0.5:0.35));const l=Math.hypot(kx,ky)||1,res=e.t==='boss'?0.08:e.t==='elite'?0.35:1;e.kx+=kx/l*kn*res;e.ky+=ky/l*kn*res;}
  if((!quiet||Math.random()<0.12)&&(big||G.enemies.length<300))text(e.x+rand(-6,6),e.y-e.r-4,fmt(dk),vital?'#ff5a4a':big||crit?'#ffd36b':'#ffffff',big||vital?0.9:undefined,big||vital?20:undefined);if(vital&&!quiet)critFx(e,kx,ky);if(e.hp<=0)kill(e);}
function kill(e){if(e.dead)return;if(e.cm){cmFall(e);return;}e.dead=true;if(e.final)G.clear=true;if(e.sk&&MSPR[e.sk]&&MSPR[e.sk].death)G.corpses.push({sk:e.sk,x:e.x,y:e.y,face:e.face,t:0});G.kills++;simKill(e);const d=ET[e.t];ultKill(d);if(P.psnHeal&&e.pT>0)heal(P.maxHp*P.psnHeal,true);
  dropGem(e.x,e.y,e.exp);for(let i=0;i<(d.boss?40:d.elite?16:5);i++){const a=Math.random()*6.283,s=rand(30,140)*(d.boss?2:1);part(e.x,e.y,Math.cos(a)*s,Math.sin(a)*s,rand(.3,.7),i%3?d.col:'#ffffff',d.boss?5:3);}
  if(d.elite||d.boss)mgDrop(e,d);
  if(d.elite){G.elites++;dropItem(e.x,e.y);text(e.x,e.y-e.r-22,'비급 조각 +'+RUN.frag.elite*DROP_X,'#d9b8ff');}
  if(d.boss){G.bosses++;text(e.x,e.y-e.r-26,'비급 조각 +'+RUN.frag.boss*DROP_X,'#ffd36b');for(let i=0;i<3;i++)dropItem(e.x+rand(-40,40),e.y+rand(-40,40));ring(e.x,e.y,10,220,0.8,'#ffd36b');banner((e.nm||'보스')+' 격파','명성이 강호에 울려 퍼진다');}
  
}
function dropGem(x,y,v){{const o={x,y};clampArena(o);pushObs(o,10);x=o.x;y=o.y;}if(G.gems.length>=MAXG){const g=G.gems[(Math.random()*G.gems.length)|0];g.v+=v;return;}G.gems.push({x,y,v,mag:false});}
function spawnItemNear(){if(G.items.length>=4)return;const a=Math.random()*6.283,d=rand(260,520)/ZOOM;dropItem(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d);const it=G.items[G.items.length-1];clampArena(it);pushObs(it,16);const dd=IT[it.k];text(P.x,P.y-44,dd.name+'('+dd.lab+') 출현!',dd.col,1.4);}
function dropItem(x,y){let s=0;for(const k in IT)s+=IT[k].w;let r=Math.random()*s,key='heal';for(const k in IT){r-=IT[k].w;if(r<=0){key=k;break;}}if(G.items.length>=8)G.items.shift();G.items.push({x,y,k:key,ph:Math.random()*6,life:30});}
function gainExp(v){P.exp+=v*(1+.03*P.jl.os);while(P.exp>=P.next){P.exp-=P.next;P.lv++;P.next=need(P.lv);G.pendingLv++;}if(G.pendingLv>0&&state==='play')openLevelUp();}
function applyItem(it){SND.sfx('sfx_pickup');const d=IT[it.k];text(P.x,P.y-40,d.lab+'!',d.col,1.3,22);text(P.x,P.y-20,d.name,'#ffffff',1.1);ring(P.x,P.y,10,70,0.4,d.col);
  switch(it.k){
   case 'heal':heal(P.maxHp*.3);break;
   case 'maxhp':heal(P.maxHp*.5);break;
   case 'lvup':gainExp(Math.max(1,P.next-P.exp));break;
   case 'bomb':{query(P.x,P.y,280,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>280+e.r)continue;if(e.reaper)continue;if(ET[e.t].boss)damage(e,e.mhp*0.15,e.x-P.x,e.y-P.y,0,true);else kill(e);}ring(P.x,P.y,20,290,0.6,'#ff8a3d');ring(P.x,P.y,10,200,0.45,'#ffe0a0');break;}
   case 'magnet':for(const g of G.gems){g.mag=true;g.fast=true;}ring(P.x,P.y,10,320,0.6,'#5ad1e6');break;
   default:G.buffs[it.k]=15;}
}
const enemyHit=(kind,e)=>P.maxHp*HIT_R[kind]*gMul('atk')*((e&&e.dmg)||1)*(e&&e.sapT>0?1-P.sap:1)*(P.simU?.foe&&e&&e.pT>0?1-P.simU.foe:1);   // e.dmg: 15분 이후 강해진 일반 적 ×2
const hitKind=e=>ET[e.t].boss?'boss':ET[e.t].elite?'elite':'mob';
function heal(v,quiet){if(v<=0||P.hp<=0)return;if(stOn('inner'))v*=ST.inner.heal;v*=P.healK||1;const b=P.hp;P.hp=Math.min(P.maxHp,P.hp+v);if(!quiet&&P.hp-b>=1)text(P.x+14,P.y-30,'+'+Math.round(P.hp-b),'#7be08a');}
/* 판 시작: 자질 → 최대 생명력·받는 피해 */
function hpInit(F){P.jl=F.k==='head'?jl(F.q):jl(null,F.s);P.maxHp=F.k==='head'?maxHpOf(F.q):maxHpOf(null,F.s);P.hp=P.maxHp;P.chDr=Math.min(CH_DR_MAX,CH_DR*P.jl.ch);P.dmgTake=1-P.chDr;const q=F.k==='head'?F.q:null;P.traits=combatProfile(q,q?eqWeapon(q.eq):F.s==='dang'?'dagger':'sword');
  P.maxHp=Math.floor(P.maxHp*(1+(P.traits.stout||0)));P.hp=P.maxHp;
  P.resist=realm(q)[3]+(P.traits.iron||0);P.dmgK=(P.dmgK||1)*realm(q)[2];P.gnOut=.02*P.jl.gn;P.ultK=(1+0.03*P.jl.ng)*(1+talFx(q,'ult'));P.psnM*=1+talFx(q,'psn');P.psnHeal=talFx(q,'psnHeal');P.woodHeal=talFx(q,'wood')||1;}
function hurt(d){const doom=d>=1e8;if(!doom&&P.ignP&&Math.random()<P.ignP){P.inv=HURT_INV;text(P.x,P.y-34,'회피','#cfe0ff');return;}
  if(P.shield&&!doom){P.shield=0;bfx('gjb',P.x,P.y-12,90,.35);P.gjT=P.gjP;P.inv=1;ring(P.x,P.y,10,80,.45,'#ffd36b');SND.sfx('sfx_upgrade',{vol:.6});text(P.x,P.y-34,P.sec.shield?'금강호신':'금종조','#ffd36b');ultGain(2);if(P.sec.shield)secGuard();return;}if(!doom){
    if(P.hp<=P.maxHp*.3)d*=1-(P.traits.resolve||0);
    d*=P.dmgTake;if(P.drT>0)d*=0.7;d=simBarrier(d);if(P.reflect&&d>0)secReflect();}P.hp-=d;ultGain(2);SND.sfx('sfx_hurt',{vol:.95,gap:0});P.inv=HURT_INV;G.hurt=0.35;query(P.x,P.y,100,tmp);for(const e of tmp){const dx=e.x-P.x,dy=e.y-P.y,l=Math.hypot(dx,dy)||1;if(l<100){const res=ET[e.t].boss?0.1:1;if(P.reflect&&!doom&&!e.dead)damage(e,d*P.reflect,0,0,0,false,false,true);
    e.kx+=dx/l*220*res;e.ky+=dy/l*220*res;}}
  if(P.hp<=0&&!(d<1e9&&simRevive())){P.hp=0;state='dying';G.overT=1.1;for(let i=0;i<40;i++){const a=Math.random()*6.283;part(P.x,P.y,Math.cos(a)*rand(40,160),Math.sin(a)*rand(40,160),rand(.5,1),i%2?'#c8323c':'#ece3d0',4);}}}

