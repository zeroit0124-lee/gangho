/* ---------- 문파 침공 (사용자 2027-01-01 밤, 제작 2027-01-02) ----------
   장문전 Lv20 부터 이틀에 한 번쯤 이름난 문파가 밤 9시에 쳐들어온다. 정파에는 마도·새외, 중립에는 세가와 사파, 마도에는 구파일방.
   예고는 게임을 열었을 때 뜨고 적어도 6시간 뒤에 닿는다. 관문 방어 인원이 대련과 같은 전투로 막고, 우호도 50 이상인 문파(최대 3)가 제자를 한 명씩 보낸다.
   지면 장원에 쌓인 것의 15%, 장원이나 장경각 한 곳이 6시간 동안 생산 절반, 명성 감소, 막던 제자 부상. 이겨도 무공 조각은 없다.
   저장 = SECT.d.siege {next, cur:{i, name, n, lv, seed, at, until}, hurt:{k, until}}. 결과는 관문 기록(47_gate)에 함께 남는다. 수치는 임시값 */
const SIEGE={lv:20,every:2*864e5,warn:6*36e5,hour:21,lvMul:1.5,ally:3,lose:.15,hurt:6*36e5,cut:.5,fame:10,fail:5,friend:5};
const SIEGE_BY={good:['evil'],mid:['clan','rogue'],evil:['nine']};
const SIEGE_B={bank:'장원',lib:'장경각'};
const siegeData=(S=SECT.load())=>S.siege||(S.siege={next:0,cur:null,hurt:null});
/* 쳐들어올 수 있는 문파 번호(1~). 우호도가 높은 문파는 오지 않는다 */
const siegeFoes=(S=SECT.load())=>GW_SECT.map((s,i)=>i+1).filter(i=>{const n=duelBotName(i);return SIEGE_BY[alignOf(alignNum(S))].includes(sideOf(n))&&amityOf(n,S)<TRADE.near;});
/* 도와줄 문파: 우호도 높은 순서로 셋까지 */
const siegeAllies=(S=SECT.load())=>GW_SECT.map(s=>s[0]).filter(n=>sideOf(n)&&n!==S.siege?.cur?.name&&amityOf(n,S)>=TRADE.near).sort((a,b)=>amityOf(b,S)-amityOf(a,S)).slice(0,SIEGE.ally);
/* now 에서 warn 이 지난 뒤 처음 오는 밤 9시(한국) */
const siegeWhen=now=>{const D=864e5,t=now+SIEGE.warn+KST,h=SIEGE.hour*36e5;let d=Math.floor(t/D)*D+h;if(d<t)d+=D;return d-KST;};
const siegeLv=(S=SECT.load())=>Math.min(DMAXLV,Math.round((S.lv.main|0)*SIEGE.lvMul));
const siegeN=(S=SECT.load())=>(S.lv.main|0)<28?4:5;
/* 이름난 문파의 제자 n 명. 그 문파의 초식 무공이 있으면 앞사람부터 쓴다 */
function siegeMen(name,lv,n,seed){const i=GW_SECT.findIndex(s=>s[0]===name)+1,L=duelBot('team',i).at.filter(Boolean).slice(0,n),arts=(SECT_ART[name]||[]).filter(k=>SETS[k]&&CS_DEF[k].gr<=(lv<30?1:2)),ok=k=>CS_DEF[k].gr<=(lv<30?1:2),rnd=duelRng(seed+i);
  return L.map((q,j)=>{const own=setOf(q.eq.cs[0]),k=j<arts.length?arts[j]:ok(own)?own:(M=>M[Math.floor(rnd()*M.length)])(MAIN_OF[CS_DEF[own].w].filter(ok)),cs=SETS[k].slice(1);q={...q,lv,rlm:rlmOf({lv}),eq:{...q.eq,cs:[...cs,null,null]},pf:{...q.pf}};for(const c of cs)q.pf[c]=PF_TIER.gi[lv<30?1:2];return q;});}
/* 전투 한 번. 관문 레벨 1마다 지키는 쪽 생명력 +1% */
function siegeTeams(c,S=SECT.load()){const mine=gateTeam(),al=siegeAllies(S),help=al.flatMap(n=>siegeMen(n,c.lv,1,c.seed)),snap=duelSnap('team',lootLay(mine)),own=duelTeam(duelClean({name:'',lv:1,at:snap}),false);
  const at=own.at.slice(),H=help.map(q=>duelStat(q,true));for(const u of H){const k=(u.w!=='dagger'?DUEL_FRONT:DUEL_BACK).find(k=>!at[k]);at[k]=u;}for(const u of at)if(u)u.hp*=1+LOOT.gate*gateLv();
  return{me:{at,form:own.form},foe:duelTeam({name:c.name,lv:c.lv,at:lootLay(siegeMen(c.name,c.lv,c.n,c.seed))},false),n:mine.length,al};}
const siegeFight=(T,seed)=>T.me.at.some(Boolean)&&duelRun(duelNew({...T.me,at:T.me.at.map(u=>u&&{...u})},{...T.foe,at:T.foe.at.map(u=>u&&{...u})},seed)).win;
/* 막을 가능성: 같은 편성으로 여러 번 겨뤄 본 비율. 편성이 같으면 다시 재지 않는다 */
let siegeMemo={};
function siegeRate(S=SECT.load()){const c=siegeData(S).cur;if(!c)return 0;const k=JSON.stringify([c.seed,gateLv(),gateTeam().map(q=>[q.id,q.lv,q.rlm,q.eq.cs,q.eq.si]),siegeAllies(S)]);if(siegeMemo.k===k)return siegeMemo.v;
  const T=siegeTeams(c,S);let w=0;const N=20;for(let i=0;i<N;i++)w+=siegeFight(T,c.seed*31+i*977+5)?1:0;siegeMemo={k,v:w/N};return siegeMemo.v;}
/* 예고하거나 결과를 낸다. 바뀌면 true */
function siegeTick(S=SECT.load(),now=SNOW(),rnd=Math.random){if((S.lv.main|0)<SIEGE.lv||S.founded===false)return false;const G_=siegeData(S);let ch=false;
  if(G_.hurt&&now>=G_.hurt.until){G_.hurt=null;ch=true;}
  if(!G_.next&&!G_.cur){G_.next=now+864e5;return true;}   // 처음 열리면 하루 뒤부터
  const c=G_.cur;
  if(c){if(now<c.until)return ch;if(guardAt(c.until,S)){G_.cur=null;G_.next=Math.max(now,c.until)+SIEGE.every-864e5;gateLog(S,{at:c.until,k:'siege',who:c.name,st:'guard'});return true;}   // 보호패
    const T=siegeTeams(c,S),win=siegeFight(T,c.seed);G_.cur=null;G_.next=Math.max(now,c.until)+SIEGE.every-864e5;siegeEnd(S,c,T,win,now,rnd);return true;}
  if(now<G_.next)return ch;const L=siegeFoes(S);if(!L.length){G_.next=now+864e5;return true;}
  const i=L[Math.floor(rnd()*L.length)];G_.cur={i,name:duelBotName(i),n:siegeN(S),lv:siegeLv(S),seed:1+Math.floor(rnd()*2**30),at:now,until:siegeWhen(now)};return true;}
function siegeEnd(S,c,T,win,now,rnd){const o={at:c.until,k:'siege',who:c.name,st:win?'win':'lose',n:T.n+T.al.length,al:T.al};
  if(win){o.fame=SIEGE.fame;S.fame=(S.fame|0)+SIEGE.fame;for(const n of T.al)amityAdd(n,SIEGE.friend,S);}
  else{const p=prodData(S);o.gold=Math.floor(S.cash*SIEGE.lose);S.cash-=o.gold;for(const m of ['herb','ore','hy']){const v=Math.floor(p[m]*SIEGE.lose);if(v){p[m]-=v;o[m]=v;}}
    o.fame=Math.min(SIEGE.fail,S.fame|0);S.fame=(S.fame|0)-o.fame;const K=Object.keys(SIEGE_B).filter(k=>S.lv[k]|0);if(K.length){o.b=K[Math.floor(rnd()*K.length)];S.siege.hurt={k:o.b,until:now+SIEGE.hurt};}
    for(const q of gateTeam())injure(q,'siege');}
  gateLog(S,o);}
/* 피해를 입은 건물의 생산 배수 */
const siegeCut=k=>{const h=SECT.load().siege?.hurt;return h&&h.k===k&&SNOW()<h.until?SIEGE.cut:1;};
const siegeText=o=>o.st==='win'?'「'+o.who+'」의 침공을 막았습니다 · 명성 +'+o.fame+(o.al?.length?' · '+o.al.join('·')+' 지원':''):'「'+o.who+'」의 침공을 막지 못했습니다 · '+[lootTxt(o,'−')&&'장원에 쌓인 '+lootTxt(o,'−'),o.b&&SIEGE_B[o.b]+' 6시간 생산 절반',o.fame&&'명성 −'+o.fame,o.n?'':'방어 인원 없음'].filter(Boolean).join(' · ');
/* 예고 카드. 지도와 관문 화면이 함께 쓴다 */
function siegeCard(P_,here){const G_=siegeData(),c=G_.cur;
  if(G_.hurt&&SNOW()<G_.hurt.until)P_.append(tmEl('p','sd siegeHurt',G_.hurt.until,SIEGE_B[G_.hurt.k]+' 생산 절반 · 복구까지 '));
  if(!c)return;const box=el_('div','mapCard gateRaid siegeCard'),b=el_('b',null,'「'+c.name+'」 침공 '),sm=el_('small',null,'제자 '+c.n+'명 Lv'+c.lv+' · 막을 가능성 '+Math.round(siegeRate()*100)+'% · '),al=siegeAllies();sm.append(tmEl('span',null,c.until,'도착까지 '));b.append(sm);
  box.append(b,el_('p','sd',al.length?'지원 · '+al.join(', ')+' 제자 한 명씩':'우호도 '+TRADE.near+' 이상인 문파가 있으면 제자를 보내 줍니다.'),el_('p','sd','지면 장원에 쌓인 것 15%, 건물 한 곳 6시간 생산 절반, 명성 −'+SIEGE.fail+', 막던 제자 부상'));
  if(!here){const act=el_('div','asgBtns');act.append(btn_('svBtn red siegeGo',gateLv()?'방어 인원 배치':'관문 짓기',()=>{show('#mapM',false);sectOpen();sectSel='gate';sectRender();}));box.append(act);}P_.append(box);}

/* 장문전을 침공이 열리는 레벨로 올리기 전에 알린다 (사용자 2027-01-02) */
function siegeAsk(ok,host=$('#sectM')){host.querySelectorAll('.siegeAsk').forEach(e=>e.remove());const o=el_('div','mwAsk bdAsk siegeAsk'),c=el_('div'),r=el_('div','mwAskB'),n=gateTeam().length;c.setAttribute('role','alertdialog');c.setAttribute('aria-label','침공 안내');SND.sfx('sfx_click');
  r.append(btn_('sbtn sub','나중에',()=>o.remove()),btn_('sbtn gold','승급',()=>{o.remove();ok();}));
  c.append(el_('p','bdBig','Lv'+SIEGE.lv+'부터 침공을 받습니다'),el_('p',null,'이름난 문파가 이틀에 한 번쯤 밤 '+(SIEGE.hour-12)+'시에 쳐들어옵니다. 막지 못하면 장원에 쌓인 것의 '+Math.round(SIEGE.lose*100)+'%를 잃고 막던 제자가 다칩니다.'),
    el_('p',null,'다른 유저와도 서로 약탈할 수 있게 됩니다.'),el_('p',null,!gateLv()?'아직 관문이 없습니다. 먼저 짓는 것이 좋습니다.':n?'지금 관문을 지키는 제자 '+n+'명':'관문을 지키는 제자가 없습니다. 먼저 배치하는 것이 좋습니다.'),r);o.append(c);host.append(o);}
