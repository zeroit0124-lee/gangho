/* ---------- 신수레이드 (사용자 12/31): 제자 5명이 60초 동안 신수에게 준 피해량을 겨룬다 ----------
   전투는 49_duel 의 계산을 그대로 쓰고, 신수의 공격만 여기서 더한다. 공격은 셋 중 무작위(같은 공격은 두 번까지만 이어짐) */
const RAID={open:14,day:2,sec:60,gap:5.6,warn:1,rageAt:30,rage:.05,up:1.3,down:.85,area:1.7,
  atk:22,pct:.115,x:280,y:158,r:30,   // 공격 1배의 피해 = atk + 최대 생명력 × pct (높은 레벨도 위협을 느끼게), x·y·r = 신수의 자리와 몸집
  /* 단계 보상 [필요 피해량, 은자, 신수의 정수] */
  tier:[[0,1000,1],[5000,2000,1],[10000,3000,2],[18000,4000,2],[26000,6000,3]],
  /* 주간 순위 보상 [이 순위까지, 은자, 신수의 정수]. 51위부터는 그 주 weekMin 번 이상 (사용자 12/31) */
  week:[[1,50000,10],[3,30000,7],[10,15000,5],[50,8000,3],[Infinity,3000,1]],weekMin:3,title:'신수를 꺾은 자',
  order:['dragon','bird','kirin','tiger','turtle']};
/* 공격: t 대상, k 배율, dot 초당 지속 피해 배율, slow·noheal·armor·refl 지속 초, stun 기절 초 */
const RAID_B={
  dragon:{n:'청룡',el:'wood',c:'#6fc3ff',k:1.07,a:[{n:'낙뢰',d:'뒷줄부터 3명에게 번개',t:'back3',k:1.5},{n:'용권풍',d:'가운데 줄을 치고 자리를 흩뜨림',t:'mid',k:1.6,push:1},{n:'용의 포효',d:'전원 피해, 한 명 2초 기절',t:'all',k:.75,stun:2}]},
  bird:{n:'주작',el:'fire',c:'#ff8a4d',k:1,a:[{n:'화염 숨결',d:'가로 한 줄을 태우고 화상',t:'lane',k:1.3,dot:.22},{n:'불깃 비',d:'무작위로 다섯 번 떨어짐',t:'rain',k:.75,n5:5},{n:'열풍',d:'전원 화상, 5초 동안 회복 절반',t:'all',k:.35,dot:.13,noheal:5}]},
  kirin:{n:'기린',el:'earth',c:'#ffd36b',k:1.2,tk:1.12,a:[{n:'땅울림',d:'전원 피해',t:'all',k:.95},{n:'바위 기둥',d:'앞줄 강타',t:'front',k:1.75},{n:'대지의 갑옷',d:'5초 동안 받는 피해 −35%',t:'self',armor:5}]},
  tiger:{n:'백호',el:'metal',c:'#e8eefc',k:1,a:[{n:'할퀴기',d:'한 명 강타와 출혈',t:'one',k:2.7,dot:.35},{n:'도약',d:'가장 뒤의 제자를 덮침',t:'last',k:3},{n:'연속 발톱',d:'앞줄부터 네 번',t:'claw',k:1,n5:4}]},
  turtle:{n:'현무',el:'water',c:'#8fe0ff',k:1.15,tk:1.1,a:[{n:'냉기',d:'전원 피해, 5초 동안 공격 속도 −30%',t:'all',k:.6,slow:5},{n:'꼬리치기',d:'앞줄과 가운데 줄',t:'near',k:1.35},{n:'물의 장막',d:'5초 동안 받은 피해의 일부를 되돌림',t:'self',refl:5}]}};
const RAID_REFL=.1;   // 물의 장막이 되돌리는 비율
const raidAtk=(B,u)=>(RAID.atk+RAID.pct*u.mhp)*RAID_B[B.raid].k*(1+RAID.rage*Math.max(0,B.t-RAID.rageAt))*u.take;
/* 유리한 심법 = 신수의 속성을 이기는 속성 */
const RAID_WIN={wood:'metal',fire:'water',earth:'wood',metal:'fire',water:'earth'},raidEl=(el,b)=>!el?1:RAID_WIN[RAID_B[b].el]===el?RAID.up:RAID_WIN[el]===RAID_B[b].el?RAID.down:1;
const raidBeast=(wk=msDates().wk)=>RAID.order[(Math.floor((Date.parse(wk)/DAY_MS+3)/7)%5+5)%5];
function raidData(S=SECT.load()){const r=S.raid||(S.raid={best:0,n:0,tot:0}),{day,wk}=msDates();if(r.wk!==wk){r.wk=wk;r.best=0;}if(r.day!==day){r.day=day;r.n=0;}return r;}
const raidLeft=()=>Math.max(0,RAID.day-(raidData().n|0));
const raidLock=()=>!sectFounded()?'전투를 한 판 마치면 문파가 열립니다':(SECT.load().lv.main|0)<RAID.open?'장문전 Lv'+RAID.open+'에 열립니다':'';
const raidTier=v=>RAID.tier.reduce((n,t,i)=>v>=t[0]?i:n,0);

/* ---------- 전투 ---------- */
function raidNew(mine,beast,seed){
  const B=duelNew(mine,{at:[],form:null},seed),D=RAID_B[beast];
  for(const u of B.U){u.elK=raidEl(u.el,beast);u.dmgK*=u.elK;for(const a of u.arts)if(a.kind==='area')a.dmg*=RAID.area;}   // 적이 하나뿐이라 범위 초식이 손해 보지 않게
  B.boss={beast,n:D.n,side:1,row:2,lane:1,x:RAID.x,y:RAID.y,r:RAID.r,hx:RAID.x,face:-1,hp:1e12,mhp:1e12,dmgK:1,take:1,crit:0,critM:1,dodge:0,arts:[],out:0,anim:0,atkT:0,hurtT:0,dead:0,sp:1,next:3.2,claw:1.2,log:[]};
  B.U.push(B.boss);B.raid=beast;return B;}
const raidScore=B=>Math.round(B.U.reduce((n,u)=>n+(u.side?0:u.out),0));
/* 다음 공격: 같은 것이 두 번 이어졌으면 나머지에서 고른다 */
function raidRoll(B){const L=B.boss.log,n=L.length,ban=n>1&&L[n-1]===L[n-2]?L[n-1]:-1,c=[0,1,2].filter(i=>i!==ban),i=c[Math.floor(B.rnd()*c.length)];L.push(i);return i;}
function raidTargets(B,a){const L=duelLive(B,0),pick=()=>L[Math.floor(B.rnd()*L.length)],row=r=>L.filter(u=>u.row===r),near=u=>Math.hypot(u.x-B.boss.x,u.y-B.boss.y);
  if(!L.length)return[];const byRow=L.slice().sort((p,q)=>p.row-q.row||near(q)-near(p));
  if(a.t==='all')return L;if(a.t==='back3')return byRow.slice(0,3);if(a.t==='last')return byRow.slice(0,1);if(a.t==='one')return[pick()];
  if(a.t==='rain')return Array.from({length:a.n5},pick);if(a.t==='claw')return Array.from({length:a.n5},(_,i)=>byRow[Math.max(0,byRow.length-1-i%2)]);
  if(a.t==='mid')return row(1).length?row(1):[pick()];if(a.t==='front')return row(2).length?row(2):[pick()];if(a.t==='near')return L.filter(u=>u.row>0).length?L.filter(u=>u.row>0):[pick()];
  if(a.t==='lane'){const l=pick().lane;return L.filter(u=>u.lane===l);}return[];}
function raidHurt(B,u,k){if(u.dead)return;const b=B.boss,v=raidAtk(B,u)*k*(.85+B.rnd()*.3);
  if(B.rnd()<u.dodge){B.fx.push({k:'txt',x:u.x,y:u.y-46,s:'회피',c:'#cfe0ff',t:0,d:.7});return;}
  u.hp-=v;u.hurtT=.18;b.out+=v;B.fx.push({k:'txt',x:u.x+(B.rnd()-.5)*12,y:u.y-46,s:'-'+fmt(v),c:'#ff9a8a',big:k>1,t:0,d:.8});raidFall(u);}
function raidFall(u){if(u.hp<=0&&!u.dead){u.hp=0;u.dead=1;u.deadT=0;}}
/* 제자에게 걸린 상태. 움직일 수 없으면 true */
function raidState(B,u,dt){
  if(u.dotT>0){u.dotT-=dt;u.hp-=u.dotV*dt;raidFall(u);if(u.dead)return true;}
  if(u.nohealT>0){u.nohealT-=dt;if(u.regen)u.hp-=u.mhp*u.regen*dt*.5;}
  if(u.slowT>0){u.slowT-=dt;u.cd+=dt*u.sp*.3;for(const a of u.arts)a.t+=dt*u.sp*.3;}
  if(u.stunT>0){u.stunT-=dt;return true;}return false;}
function raidCast(B,a,T){
  const b=B.boss,c=RAID_B[B.raid].c;b.atkT=.5;
  if(a.armor)b.armorT=a.armor;if(a.refl)b.reflT=a.refl;
  const hit=(u,i)=>{if(u.dead)return;B.fx.push({k:'raid',s:a.t==='self'?'aura':'boom',x:u.x,y:u.y,c,t:0,d:.5});raidHurt(B,u,a.k);
    if(u.dead)return;if(a.dot){u.dotT=5;u.dotV=raidAtk(B,u)*a.dot;}if(a.slow)u.slowT=a.slow;if(a.noheal)u.nohealT=a.noheal;if(a.push){u.x=Math.max(24,u.x-46-B.rnd()*30);u.y=66+B.rnd()*150;u.busy=.5;}};
  if(a.n5)T.forEach((u,i)=>B.que.push({t:i*.18,f:()=>hit(u,i)}));else T.forEach(hit);
  if(a.stun){const L=T.filter(u=>!u.dead);if(L.length){const u=L[Math.floor(B.rnd()*L.length)];u.stunT=a.stun;B.fx.push({k:'txt',x:u.x,y:u.y-58,s:'기절',c:'#ffe27a',t:0,d:1.4});}}}
function raidStep(B,b,dt){
  b.atkT=Math.max(0,b.atkT-dt);b.hurtT=0;for(const k of ['armorT','reflT'])if(b[k]>0)b[k]-=dt;b.take=(RAID_B[B.raid].tk||1)*(b.armorT>0?.65:1);
  b.claw-=dt;if(b.claw<=0){b.claw=1.7;const L=duelLive(B,0);if(L.length){const u=L.sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0];b.atkT=Math.max(b.atkT,.25);raidHurt(B,u,.42);}}
  b.next-=dt;if(b.next<=0){b.next=RAID.gap;const a=RAID_B[B.raid].a[raidRoll(B)],T=raidTargets(B,a);b.cast=RAID.warn;
    B.fx.push({k:'raid',s:'warn',n:a.n,x:b.x,y:b.y,c:RAID_B[B.raid].c,t:0,d:RAID.warn+.5});for(const u of new Set(T))B.fx.push({k:'raid',s:'mark',u,x:u.x,y:u.y,c:'#ff4d3d',t:0,d:RAID.warn});
    B.que.push({t:RAID.warn,f:()=>raidCast(B,a,T)});}}
/* 신수가 맞았을 때: 물의 장막은 준 만큼 일부를 되돌린다 */
function raidHit(B,s,got){if(B.boss.reflT>0&&!s.dead){s.hp-=got*RAID_REFL;raidFall(s);}}

/* 한 번 도전: 결과와 보상을 먼저 저장하고 같은 씨앗으로 보여 준다 */
const raidMine=(at,npc=false)=>({at:at.map(q=>q&&{...duelStat(q,npc),el:simFamily(q)}),form:duelForm(at.map(q=>q&&duelArt(q)))});
/* s = 서버가 정한 {seed,beast,at}. 없으면 이 기기에서 정한다 */
function raidPlay(rnd=Math.random,s=null){
  const at=duelAt('raid'),qs=at.filter(Boolean),S=SECT.load(),d=raidData(S);if(raidLock()||!raidLeft()||qs.length!==5)return null;
  const beast=s?s.beast:raidBeast(),mine=s?raidMine(duelClean({at:s.at}).at,true):raidMine(at),seed=s?s.seed:Math.floor(rnd()*2**31),end=duelRun(raidNew(mine,beast,seed)),score=raidScore(end),tier=raidTier(score),[,gold,jung]=RAID.tier[tier],was=d.best;
  d.n=(d.n|0)+1;d.tot=(d.tot|0)+1;d.best=Math.max(d.best,score);bagOf(S).mat.jung+=jung;coinOf(S).raid+=COIN.raid.tier[tier];store.set('gh-gold',String(ACC.gold+gold));rlGold('raid',gold);SECT.save();
  return{raid:1,m:'team',beast,mine,foe:{name:RAID_B[beast].n,form:null},seed,score,tier,gold,jung,was,best:d.best,sec:Math.min(RAID.sec,Math.round(end.t)),out:duelOut(end)};}

/* ---------- 화면 ---------- */
const raidImg=new Image(),raidWait=[];raidImg.onload=()=>raidWait.splice(0).forEach(f=>f());raidImg.src='assets/raid-beasts.webp';const RAID_CW=256;   // 신수 다섯이 가로로 한 칸씩
const RAID_ART=RAID.order.slice();   // 그림 안의 순서(테스트로 차례를 바꿔도 그대로)
function raidFace(cv,beast){const draw=()=>{const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.imageSmoothingEnabled=true;g.drawImage(raidImg,RAID_ART.indexOf(beast)*RAID_CW,0,RAID_CW,RAID_CW,0,0,cv.width,cv.height);};if(raidImg.complete&&raidImg.naturalWidth)draw();else raidWait.push(draw);return cv;}
/* 신수마다 다른 전장과 로비 문장. 전장은 볼 때 처음 한 번만 받는다 */
const raidBgs={},raidBgSrc=b=>'assets/raid-bg-'+b+'.webp?v=2',raidBg=b=>{if(!raidBgs[b]){raidBgs[b]=new Image();raidBgs[b].src=raidBgSrc(b);}return raidBgs[b];};
const raidIcons=new Image(),raidIconWait=[],RAID_IW=192;raidIcons.onload=()=>raidIconWait.splice(0).forEach(f=>f());raidIcons.src='assets/raid-icons.webp';
function raidIcon(cv,beast){const draw=()=>{const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.imageSmoothingEnabled=true;g.drawImage(raidIcons,RAID_ART.indexOf(beast)*RAID_IW,0,RAID_IW,RAID_IW,0,0,cv.width,cv.height);};if(raidIcons.complete&&raidIcons.naturalWidth)draw();else raidIconWait.push(draw);}
function raidOpen(){const why=raidLock();if(why){devToast('',why);return;}SND.sfx('sfx_click');sectTick();duelTab='raid';duelSel=0;show('#'+duelHost().id,true);raidSync();raidRender();}
function raidRender(){
  const box=duelHost().firstChild,d=raidData(),b=raidBeast(),D=RAID_B[b],at=duelAt('raid'),qs=at.filter(Boolean),left=raidLeft(),keep=box.querySelector('.duelBody')?.scrollTop||0;
  duelShow=null;box.className='mw duelSet raidSet';box.textContent='';
  const head=el_('div','mwHead');head.append(btn_('mwBack','‹',duelClose),el_('h2',null,'신수레이드'),el_('span','duelLeft','오늘 '+left+'/'+RAID.day+'번'));head.firstChild.setAttribute('aria-label','로비로');box.append(head);
  const body=el_('div','duelBody'),a=el_('div','mwCard'),c=el_('div','mwCard'),top=el_('div','raidTop'),cv=el_('canvas'),t=el_('div');cv.width=cv.height=RAID_CW;raidFace(cv,b);cv.setAttribute('aria-label',D.n);top.style.backgroundImage='linear-gradient(90deg,#120c0800 25%,#120c08d9 62%),url('+raidBgSrc(b)+')';raidBg(b);
  const end=Date.parse(d.wk+'T00:00:00+09:00')+7*DAY_MS;
  t.append(el_('small',null,'이번 주 · 교체까지 '+durTxt(Math.max(60,Math.ceil((end-SNOW())/60000)*60))),el_('b','raidN',D.n+' ('+EL_N[D.el]+')'),el_('span',null,'심법 '+EL_N[RAID_WIN[D.el]]+' 피해 +30% · '+EL_N[Object.keys(RAID_WIN).find(k=>RAID_WIN[k]===D.el)]+' −15%'),el_('span','raidBest','이번 주 최고 '+(d.best?fmt(d.best)+' · '+(raidTier(d.best)+1)+'단계':'기록 없음')));top.append(cv,t);a.append(top);
  const atk=el_('div','raidAtk');for(const x of D.a){const e=el_('p');e.append(el_('b',null,x.n),el_('span',null,x.d));atk.append(e);}a.append(raidRankRow(),atk,el_('p','sd','세 가지 공격이 무작위로 나와 같은 배치라도 점수가 달라집니다. 60초 동안 준 피해량이 점수입니다.'));
  duelPlace('raid',at,qs,a,c);
  const w=el_('div','duelPrize raidPrize');RAID.tier.forEach(([v,g,j],i)=>w.append(el_('span',d.best&&raidTier(d.best)===i?'on':'',(i+1)+'단계 · '+(v?'피해 '+fmt(v):'참가')),el_('b',null,'은자 '+fmt(g)+' · 정수 '+j+' · 코인 '+COIN.raid.tier[i])));a.append(w);
  body.append(a,c);box.append(body);
  const foot=el_('div','duelFoot'),go=btn_('duelGo',!left?'오늘 도전을 모두 했습니다':qs.length<5?'제자 '+(5-qs.length)+'명을 더 배치하세요':'도전',raidGo);go.disabled=!left||qs.length<5;foot.append(el_('small',null,'보유 신수의 정수 '+fmt(bagOf().mat.jung)+'개 · 철방 Lv'+ARM_KIND.m.open+' 「명품제작」 재료'),go);
  if(GH_DEV&&!left)foot.append(btn_('svBtn','테스트 · 횟수 채우기',()=>{raidData().n=0;SECT.save();raidRender();}));
  if(GH_DEV)foot.append(btn_('svBtn raidNext','테스트 · 다음 신수',()=>{RAID.order.push(RAID.order.shift());raidRender();raidBadge();}));
  box.append(foot);body.scrollTop=keep;}
async function raidGo(){if(duelShow)return;const wait=duelShow={};await Promise.all([prepareBattle(),raidBg(raidBeast()).decode?.().catch(()=>{})]);if(duelShow!==wait)return;const b=$('#duelM .duelGo');if(b)b.disabled=true;const r=await raidPlayNet();if(duelShow!==wait)return;duelShow=null;if(!r){raidRender();return;}lobbyInfo();duelFight(r);}

/* 전투 화면에 신수와 공격 표시를 그린다 (49_duel duelDraw·duelFx 에서 부름) */
function raidDrawBeast(g,b,y,V){const s=150,lunge=b.atkT>0?Math.sin(Math.min(1,b.atkT/.5)*Math.PI)*16:0,bob=Math.sin(b.anim*2.2)*3,i=RAID_ART.indexOf(b.beast);
  g.save();g.globalAlpha=.4;g.fillStyle='#120c08';g.beginPath();g.ellipse(b.x,y+4,54,13,0,0,6.283);g.fill();
  if(b.armorT>0||b.reflT>0){g.globalAlpha=.35+.15*Math.sin(b.anim*8);g.strokeStyle=b.armorT>0?'#ffd36b':'#8fe0ff';g.lineWidth=5;g.beginPath();g.ellipse(b.x,y-54,76,68,0,0,6.283);g.stroke();}
  g.globalAlpha=1;g.imageSmoothingEnabled=true;if(raidImg.naturalWidth)g.drawImage(raidImg,i*RAID_CW,0,RAID_CW,RAID_CW,b.x-s/2-lunge,y-s+16+bob,s,s);
  g.restore();}
function raidFx(g,f,t){
  if(f.s==='warn'){g.globalAlpha=Math.min(1,(1-t)*4);g.font='800 17px "Nanum Myeongjo",serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#120c08';g.lineJoin='round';g.strokeText(f.n,0,-120);g.fillStyle=f.c;g.fillText(f.n,0,-120);}
  else if(f.s==='mark'){g.translate(f.u.x-f.x,0);g.globalAlpha=.55+.35*Math.sin(t*20);g.strokeStyle=f.c;g.lineWidth=2.5;g.beginPath();g.ellipse(0,14,22-6*t,8-2*t,0,0,6.283);g.stroke();}
  else{g.globalAlpha=(1-t)*.85;g.strokeStyle=f.c;g.fillStyle=f.c;g.lineWidth=5*(1-t)+1;g.beginPath();g.ellipse(0,8,10+30*t,5+13*t,0,0,6.283);g.stroke();for(let i=0;i<7;i++){const a=i*.9+f.x,r=8+34*t;g.fillRect(Math.cos(a)*r-2,Math.sin(a)*r*.5-34*t*(1-t)*2,4,4);}g.globalAlpha=(1-t)*.5;g.fillRect(-3,-70*(1-t),6,70*(1-t)+8);}}
function raidEnd(V){const r=V.r,o=el_('div','duelRes'),c=el_('div'),nx=RAID.tier[r.tier+1];c.setAttribute('role','alertdialog');c.setAttribute('aria-label','레이드 결과');if(r.replay){raidReplayEnd(V);return;}SND.sfx('sfx_level_up');V.foot.querySelectorAll('button').forEach(b=>b.disabled=true);
  c.append(el_('h3','win',(r.tier+1)+'단계'),el_('p','raidScore','피해량 '+fmt(r.score)),el_('p','duelRank'+(r.score>r.was?' up':''),r.score>r.was?'이번 주 최고 기록':'이번 주 최고 '+fmt(r.best)));if(r.rank)c.append(el_('p','duelRank','이번 주 순위 '+r.rank+'위'));else if(r.note)c.append(el_('p','duelOff',r.note));c.append(el_('p',null,r.foe.name+' · '+r.sec+'초 버팀'+(nx?' · 다음 단계까지 '+fmt(nx[0]-r.score):'')));
  const top=Math.max(1,...r.out.map(u=>u.out));for(const u of r.out){const e=el_('div','duelOut'),t=el_('div'),i=el_('i');i.style.width=u.out/top*100+'%';t.append(i);e.append(el_('b',null,u.n),t,el_('span',null,fmt(u.out)));c.append(e);}
  c.append(el_('p','duelGain','은자 +'+fmt(r.gold)+' · 신수의 정수 +'+r.jung+' · 레이드 코인 +'+COIN.raid.tier[r.tier]));
  const b=el_('div','asgBtns'),again=btn_('svBtn red','다시 도전 '+raidLeft()+'/'+RAID.day,()=>{duelShow=null;raidRender();raidGo();});again.disabled=!raidLeft();b.append(btn_('svBtn','배치로',()=>{duelShow=null;raidRender();}),again);c.append(b);o.append(c);V.box.append(o);}
/* 로비의 둥근 단추 */
function raidLobby(){for(const [pre,host] of [['l','#lobby .lz'],['p','#lobby .pv2']]){const b=btn_('raidB',null,raidOpen),cv=el_('canvas');cv.width=cv.height=RAID_IW;b.id=pre+'zRaid';b.setAttribute('aria-label','신수레이드');b.append(cv,el_('b',null,'신수레이드'),el_('i'));$(host).insertBefore(b,$(host+' .z-toast'));}raidBadge();}
function raidBadge(){const lock=raidLock(),b=raidBeast();document.querySelectorAll('.raidB').forEach(e=>{e.classList.toggle('lock',!!lock);e.querySelector('i').textContent=lock?'Lv'+RAID.open:raidLeft()+'/'+RAID.day;if(e.dataset.b!==b){e.dataset.b=b;raidIcon(e.querySelector('canvas'),b);}});}
raidLobby();
