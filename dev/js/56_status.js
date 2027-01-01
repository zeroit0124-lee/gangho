/* ---------- 상태이상 8가지 (사용자 2027-01-01): 적이 나에게 거는 것. 중독은 피독단, 나머지는 요상단으로 푼다 ----------
   n 이름, d 설명, sec 지속(전투 초), hp 초당 닳는 생명력(최대 생명력 비율), max 겹, re 풀린 뒤 다시 걸리지 않는 시간(조작을 막는 것만).
   걸린 것은 P.st 에 {t 남은 시간, n 겹}으로만 둔다. 경지·기질의 상태이상 저항(P.resist)이 확률로 막는다 */
const ST={
  bleed:{n:'출혈',c:'#ff6a6a',sec:4,hp:.015,d:'생명력이 계속 닳는다'},
  inner:{n:'내상',c:'#ff9ac0',sec:6,heal:.5,d:'회복 효과가 절반이 된다'},
  psn:{n:'중독',c:'#9be36b',sec:5,hp:.01,max:3,d:'생명력이 닳고 3겹까지 쌓인다'},
  burn:{n:'화상',c:'#ff9a3d',sec:3,hp:.02,d:'짧은 동안 생명력이 빠르게 닳는다'},
  slow:{n:'둔화',c:'#9fc4ff',sec:3,re:3,spd:.7,d:'이동 속도가 30% 줄고 경공을 쓸 수 없다'},
  shock:{n:'감전',c:'#ffe75a',sec:4,re:3,d:'1초마다 0.3초씩 멈칫한다'},
  conf:{n:'혼란',c:'#e29bff',sec:2,re:3,d:'움직이는 방향이 반대가 된다'},
  seal:{n:'봉혈',c:'#c9b8ff',sec:4,re:3,d:'경공과 필살기를 쓸 수 없다'}};
/* 약: 푸는 것과 그 뒤 다시 걸리지 않는 시간. 극품은 1.5배 */
const ST_CURE={haedok:{of:['psn'],safe:15},chiryo:{of:Object.keys(ST).filter(k=>k!=='psn'),safe:5}},stPill=k=>k==='psn'?'haedok':'chiryo';
/* 사냥터: 강호 2등급부터 정예·보스의 공격에 이 확률로 걸린다. 1등급은 걸지 않는다 */
const ST_GRADE=[0,0,.3,.45,.6,.75],ST_FOE={swords:['bleed'],beast:['bleed','psn'],sorc:['psn','seal'],tiger:['inner'],golem:['slow','inner'],general:['burn'],fox:['conf','psn'],dragon:['shock']};
const stOn=k=>!!(P&&P.st&&P.st[k]),stImmune=k=>k==='psn'&&G.fighter?.k==='head'&&G.fighter.q.tal==='mandok';
function stAdd(k,rnd=Math.random){const D=ST[k];if(!D||state!=='play'||G.cm?.win)return false;const s=P.st||(P.st={}),say=(t,c)=>text(P.x,P.y-52,t,c,.9);
  if(stImmune(k)||(P.stSafe?.[stPill(k)]||0)>0||(P.stRe?.[k]||0)>0){say(D.n+' 면역','#cfe0ff');return false;}
  if(rnd()<(P.resist||0)){say('저항','#cfe0ff');return false;}
  const n=Math.min(D.max||1,(s[k]?.n||0)+1);s[k]={t:D.sec,n};say(D.n+(n>1?' '+n+'겹':''),D.c);hudT=0;return true;}
function stOff(k){if(!stOn(k))return false;delete P.st[k];if(ST[k].re)(P.stRe||={})[k]=ST[k].re;hudT=0;return true;}
/* 생명력이 조금씩 닳는다. 맞은 뒤 무적 시간과 상관없다 (장판에도 쓴다) */
function stBurn(v){if(state!=='play'||G.cm?.win)return;P.hp-=v*P.dmgTake;if(P.hp<=0){if(simRevive())return;P.shield=0;P.ignP=0;hurt(1e8);}}
function stTick(dt){for(const o of [P.stSafe,P.stRe])if(o)for(const k in o)if((o[k]-=dt)<=0)delete o[k];
  const s=P.st;if(!s)return;const L=Object.keys(s);if(!L.length)return;
  if(P.cleanse&&!(P.cleanseT>0)){stOff(L[0]);P.cleanseT=CLEANSE_T;text(P.x,P.y-52,ST[L[0]].n+' 정화','#8fe0ff',1);}   // 수 속성 심법: 하나씩
  let v=0;for(const k in s){const o=s[k];v+=(ST[k].hp||0)*o.n;if((o.t-=dt)<=0)stOff(k);else if(Math.random()<dt*7)part(P.x+rand(-12,12),P.y+rand(-26,14),rand(-14,14),rand(-46,-14),.5,ST[k].c,3);}
  if(v)stBurn(P.maxHp*v*dt);}
/* 조작: 1 그대로, -1 반대, 0 멈칫 */
const stDir=()=>{const s=P.st;if(!s)return 1;if(s.shock&&(ST.shock.sec-s.shock.t)%1<.3)return 0;return s.conf?-1:1;};
const stSpd=()=>stOn('slow')?ST.slow.spd:1;
/* 경공은 둔화·봉혈, 필살기는 봉혈이 막는다 */
const stBar=(...L)=>{const k=L.find(stOn);if(!k)return false;text(P.x,P.y-56,ST[k].n+' · 쓸 수 없습니다',ST[k].c,.9);return true;};
/* 사냥터의 정예·보스에게 맞았을 때 */
function stFoe(e,rnd=Math.random){if(G.ef){const L=EF[G.ef.id].st;if(rnd()<efSt(e))stAdd(L[Math.floor(rnd()*L.length)]);return;}const L=ST_FOE[e?.sk];if(L&&!G.cm&&rnd()<ST_GRADE[G.grade||1])stAdd(L[Math.floor(rnd()*L.length)]);}
/* 약을 쓴다. 쓸 일이 없으면 까닭을 돌려주고 약은 남는다 */
function stCure(k,x){const D=ST_CURE[k],got=D.of.filter(stOn);if(k==='chiryo'&&!got.length&&!P.slowLeft)return'걸린 상태이상이 없습니다';got.forEach(stOff);if(k==='chiryo')P.slowLeft=0;(P.stSafe||={})[k]=D.safe*(x?1.5:1);return'';}
const stCureTxt=(k,x)=>(k==='haedok'?'중독을 풀고 ':'중독을 뺀 상태이상을 모두 풀고 ')+(ST_CURE[k].safe*(x?1.5:1))+'초 동안 면역';
/* 화면: 위쪽 줄과 발밑 이름표 */
const stHud=()=>{const s=P.st;let h='';if(s)for(const k in s)h+='<span class="buff stB" style="color:'+ST[k].c+'">'+ST[k].n+(s[k].n>1?' '+s[k].n+'겹':'')+' '+Math.ceil(s[k].t)+'초</span>';return h;};
const stNeed=k=>!!ST_CURE[k]&&ST_CURE[k].of.some(stOn);
function stDraw(){const s=P.st;if(!s)return;const L=Object.keys(s);if(L.length)badge(P.x,P.y+40,L.map(k=>ST[k].n+(s[k].n>1?s[k].n:'')).join('·'),ST[L[0]].c,11);}
