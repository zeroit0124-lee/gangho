/* ---------- 뇌우의 밤 (사용자 2027-01-02 승인) ----------
   매주 토요일 하루(한국 시각) 강호 지도의 천산에 벼락 봉우리가 나타난다. 제자 한 명이 벼락을 피하며 90초를 버티면 뇌전일섬 조각을 얻고,
   조각을 모으면 아직 모르는 뇌전일섬 초식을 차례로 익힌다. 전투 깨달음(63_wake)으로 얻는 길은 그대로다. 이미 다 익혔으면 공용 비급 조각으로.
   전투 = G.storm {t, next, n, hit, win}. 몹과 지형은 정예 사냥터 천산의 그림을 쓴다. 저장 = SECT.d.storm {wk, n, got, best, book, test}. 수치는 임시값 */
const STORM={lv:10,dow:5,day:3,sec:90,tier:[30,60,90],need:6,scroll:4,reg:9,hit:.17,art:'nj',foe:3.2,cap:16};
function stormData(S=SECT.load()){const d=S.storm||(S.storm={book:0}),wk=msDates().wk;if(d.wk!==wk){d.wk=wk;d.n=0;d.got=0;d.best=0;}d.book|=0;return d;}
const stormDow=()=>(new Date(SNOW()+KST).getUTCDay()+6)%7;
const stormOn=(S=SECT.load())=>(S.lv.main|0)>=STORM.lv&&(stormDow()===STORM.dow||stormData(S).test===msDates().day);
const stormLeft=()=>Math.max(0,STORM.day-stormData().n);
/* 오늘 자정(한국) */
const stormEnds=()=>Math.floor((SNOW()+KST)/864e5+1)*864e5-KST;
const stormNext=()=>groupSkills(STORM.art).find(id=>!DISC.own(id))||null;
const stormTier=sec=>STORM.tier.filter(t=>sec>=t).length;
/* 기록에 따라 조각을 준다. 한 주에 가장 잘한 기록까지만. 돌려주는 값 = {add, learn:[초식], scroll} */
function stormPay(sec,S=SECT.load()){const d=stormData(S),t=stormTier(sec),add=Math.max(0,t-d.got),out={add,learn:[],scroll:0};d.best=Math.max(d.best,Math.min(STORM.sec,Math.floor(sec)));d.got=Math.max(d.got,t);d.book+=add;
  while(d.book>=STORM.need&&stormNext()){const id=stormNext(),ref=MUG[id].ref;d.book-=STORM.need;if(ref){MG.load().unl[ref]=1;MG.save();}DISC.load().own[id]=1;out.learn.push(id);}
  if(!stormNext()&&d.book){out.scroll=d.book*STORM.scroll;addScroll(out.scroll);d.book=0;}SECT.save();DISC.save();return out;}

/* ---------- 전투 ---------- */
async function stormStart(q){const d=stormData(),why=!stormOn()?'뇌우가 그쳤습니다':!stormLeft()?'오늘 도전을 모두 마쳤습니다':fightBlock(q);if(why||state==='play'){if(why)devToast('',why);return false;}
  await efLoad('thunder');d.n++;SECT.save();$('#mapM')?.classList.remove('on');await startGame(null,{storm:1,q});if(!G.storm||state!=='play'){d.n--;SECT.save();return false;}return true;}
function stormBuild(){buildWorld('thunder');for(const S of P.ld.cs)if(S)S.lv=5;ldRecalc();G.grade=1;G.itemT=1e9;G.storm={t:0,next:2,n:0,hit:0,foe:1,win:0,flash:0,drops:[]};$('#hud').classList.add('cmOn');}
function stormBegin(){banner('뇌우의 밤','붉은 자리를 피해 '+STORM.sec+'초를 버티세요');SND.sfx('sfx_boss_spawn');}
/* 벼락 한 줄기를 예고한다 */
function stormBolt(x,y,warn,r=46){const o={x,y};clampArena(o);G.hazards.push({x:o.x,y:o.y,sk:'',storm:1,t:0,warn,r,hit:false,col:'#ff3a4a'});}
/* 시간이 갈수록 잦고 촘촘하다. 어느 모양이든 빠져나갈 틈이 있다 */
function stormStrike(){const C=G.storm,k=C.t/STORM.sec,w=1.1-.4*k,a=Math.random()*6.283,n=C.n++,kinds=C.t<20?2:C.t<45?3:4,m=n%kinds,at=(d,b,t=w)=>stormBolt(P.x+Math.cos(b)*d,P.y+Math.sin(b)*d,t);
  SND.sfx('sfx_warning',{vol:.25,gap:.3});
  if(m===0){at(0,0);if(P.moving)stormBolt(P.x+P.dx*92,P.y+P.dy*92,w+.12);}
  else if(m===1)for(let i=0;i<3+Math.round(k*3);i++)at(50+Math.random()*150,a+i*1.9);
  else if(m===2)for(let i=-3;i<=3;i++)stormBolt(P.x+Math.cos(a)*i*88,P.y+Math.sin(a)*i*88,w+Math.abs(i)*.09);
  else{for(let i=1;i<9;i++)at(118,a+i*.698,w+.1);at(0,0,w+.75);}
  C.next=1.45-.85*k;}
function stormHit(h){const C=G.storm;C.flash=.16;G.bolts.push({x0:h.x+rand(-30,30),y0:h.y-280,x1:h.x,y1:h.y,t:.24});bfx('nj',h.x,h.y-30,h.r*2.6,.34);ring(h.x,h.y,8,h.r,.28,'#cdbdff');G.shake=Math.max(G.shake,2);SND.sfx('sfx_sword_energy',{vol:.3,rate:.6,gap:.05});
  for(const e of query(h.x,h.y,h.r,[]))if(!e.dead&&Math.hypot(e.x-h.x,e.y-h.y)<h.r+e.r*.5)damage(e,e.mhp*.6,0,0,0,false,false,true,SRC_STORM);}
const SRC_STORM={id:'storm',mot:'quake',po:0,rh:0,nofx:1};
function stormUpdate(dt){const C=G.storm;if(C.win)return;C.t+=dt;C.flash=Math.max(0,C.flash-dt);if(C.t>=STORM.sec){C.win=1;G.clear=true;return;}
  if((C.next-=dt)<=0)stormStrike();
  /* 몹은 많지 않다. 누구에게나 서너 대 */
  if((C.foe-=dt)<=0){C.foe=1.6-.6*C.t/STORM.sec;if(G.enemies.filter(e=>!e.dead).length<STORM.cap){const e=spawnEnemy(efKey('thunder',['hawk','bandit','ape'][Math.random()*3|0]));e.hp=e.mhp=mainHit()*STORM.foe;e.def=0;e.exp=0;}}}
const stormHud=()=>[mmss(Math.max(0,Math.ceil(STORM.sec-G.storm.t))),'뇌우의 밤'];
/* 밤하늘과 비: 화면 좌표로 덮는다 */
function stormDraw(){const C=G.storm;ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=1;ctx.fillStyle=C.flash>0?'rgba(214,206,255,'+(C.flash*1.4).toFixed(2)+')':'rgba(8,10,40,.34)';ctx.fillRect(0,0,W,H);ctx.strokeStyle='rgba(176,196,255,.32)';ctx.lineWidth=1.2;ctx.beginPath();
  for(let i=0;i<46;i++){const x=(i*97.3+G.t*-160)%(W+60),y=(i*61.7+G.t*900)%(H+60),X=x<0?x+W+60:x;ctx.moveTo(X,y-30);ctx.lineTo(X-6,y-8);}ctx.stroke();ctx.restore();
  /* 피할 자리는 어둠 위에 또렷하게 다시 그린다 */
  ctx.save();for(const h of G.hazards)if(h.storm&&h.t<h.warn){const k=h.t/h.warn;ctx.globalAlpha=.16+.3*k;ctx.fillStyle='#ff2a3c';ctx.beginPath();ctx.ellipse(h.x,h.y,h.r,h.r*.55,0,0,6.283);ctx.fill();ctx.globalAlpha=.95;ctx.strokeStyle='#ff8a90';ctx.lineWidth=2.5;ctx.stroke();ctx.strokeStyle='#ffe3a0';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(h.x,h.y,h.r*k,h.r*.55*k,0,0,6.283);ctx.stroke();}ctx.restore();}

/* ---------- 결과 ---------- */
function stormEnd(){const C=G.storm;if(C.done)return;C.done=1;state='over';$('#hud').classList.remove('on','cmOn');$('#bossbar').classList.remove('on');consReturn();const sec=C.win?STORM.sec:C.t,r=stormPay(sec),d=stormData(),box=cmRes(),c=el_('div','cmCard'),im=el_('img','stormIc');im.src=SKI[icOf(r.learn[0]||'nj')];im.alt='';box.setAttribute('aria-label','뇌우의 밤 결과');box.textContent='';SND.sfx(C.win?'sfx_reward':'sfx_hurt');
  c.append(im,el_('h3',C.win?'win':'',C.win?'끝까지 버텼습니다':Math.floor(sec)+'초'),el_('p',null,C.win?'벼락 봉우리가 잠잠해졌습니다':'벼락에 쓰러졌습니다'));const g=el_('div','cmGain');if(r.add)g.append(el_('span',null,'뇌전일섬 조각 +'+r.add));if(r.scroll)g.append(el_('span',null,'비급 조각 +'+r.scroll));if(g.children.length)c.append(g);else c.append(el_('p','cmDim',d.got?'이번 주 기록을 넘지 못해 조각이 없습니다':STORM.tier[0]+'초부터 조각을 얻습니다'));
  for(const id of r.learn)c.append(el_('p','cmOpen',MUG[id].n+' 습득'));if(stormNext())c.append(el_('p','cmDim','조각 '+d.book+'/'+STORM.need+' · 모으면 '+MUG[stormNext()].n));
  const b=el_('div','btns');b.append(btn_('svBtn','로비로',()=>{show('#cmR',false);toLobby();}));if(stormLeft()&&stormOn())b.append(btn_('svBtn red','다시 도전 '+stormLeft()+'/'+STORM.day,()=>{show('#cmR',false);toLobby();gMapOpen();}));c.append(b);box.append(c);show('#cmR',true);b.lastChild.focus({preventScroll:true});}

/* ---------- 지도 ---------- */
function stormPick(){teamPick('뇌우의 밤 · 도전할 제자',q=>fightBlock(q),q=>stormStart(q),q=>SETS[setOf(q.eq.cs[0])]?.[0]||'');}
function stormCard(P_){if(!stormOn())return;const d=stormData(),nx=stormNext(),c=el_('div','mapCard stormCard'),h=el_('b',null,'뇌우의 밤 '),im=el_('img');im.src=SKI[icOf('nj')];im.alt='';h.prepend(im);h.append(tmEl('small',null,stormEnds(),'남은 '));
  c.append(h,el_('p','sd','천산에 벼락이 쏟아집니다. 제자 한 명이 '+STORM.tier.join('·')+'초를 버틸 때마다 '+(nx?'뇌전일섬 조각':'비급 조각')+'을 얻습니다.'),el_('p','sd',(nx?'조각 '+d.book+'/'+STORM.need+' · 모으면 '+MUG[nx].n+' 습득':'뇌전일섬을 모두 익혔습니다')+' · 이번 주 최고 '+d.best+'초'));
  const b=btn_('svBtn red',stormLeft()?'제자 고르기 · '+stormLeft()+'/'+STORM.day:'오늘 도전을 모두 마쳤습니다',stormPick);b.disabled=!stormLeft();c.append(b);P_.append(c);}
/* 천산 지역 지도의 봉우리 표시 */
function stormMark(land){if(!stormOn()||gwV.reg!==STORM.reg)return;const R=GW_REG[STORM.reg],b=btn_('mapAt mapSite stormAt',null,()=>{SND.sfx('sfx_click');stormPick();}),im=el_('img');im.src=SKI[icOf('nj')];im.alt='';b.append(im,el_('b',null,'뇌우의 밤'));b.setAttribute('aria-label','뇌우의 밤 · 도전할 제자 고르기');gMapPlace(b,[(R.c+.5)*GW.n,(R.r+.42)*GW.n],92);land.append(b);}
