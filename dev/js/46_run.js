/* ---------- 2b 부상·치료·연단·소모품 (PLAN §2-6·§3-10, ANSWERS 08:10) ---------- */
/* 부상: q.inj = 끝나는 시각(ms), q.injWhy = 까닭. 부상 중에는 출전·연무장·협행·표국·폐관 불가. 당주·교관·장로·일꾼·연구는 유지 */
const QUIT_HURT=.3,INJ_MS=3600000,HEAL_COST=1500,INJ_WHY={run:'전투에서 쓰러짐',quest:'협행 실패',brk:'돌파 실패'};
const injLeft=q=>q?Math.max(0,(q.inj||0)-SNOW()):0;
const injWhy=q=>injLeft(q)>0?'부상 중':'';
const mmss2=ms=>{const s=Math.ceil(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
/* 지금 다치면 걸리는 시간: 1시간 × 의약당 레벨(60/45/30/20분) × (1 − 제자원 당주 체질 최대 30%) × (의약당 일꾼 신의 0.5) */
function injMs(){const S=SECT.load(),L=S.lv.elix|0,d=dangQ('dorm');
  return Math.round(INJ_MS*(L?lvv('elix','inj',L)/60:1)*(1-(d?Math.min(1,jl(d).ch/10)*.3:0))*(wkList('elix').some(q=>hasLife(q,'sinui'))?.5:1));}
/* 화면에 적는 부상 시간: 적용 함수 injMs() 그대로 */
const injTxt=()=>durTxt(Math.round(injMs()/1000));
function injure(q,why){if(!q)return;const S=SECT.load();q.inj=Math.max(q.inj||0,SNOW()+injMs());q.injWhy=why;
  const i=S.trn.indexOf(q.id);if(i>=0){S.trn[i]=null;if(q.post==='train')q.post=null;}SECT.save();DISC.save();}
const injList=()=>DISC.load().list.filter(q=>injLeft(q)>0).sort((a,b)=>b.inj-a.inj);
/* 치료: 치료약이 있으면 치료약, 없으면 의약당에서 은자 1,500 (횟수 제한 없음) */
const healHow=()=>bagCount('chiryo')>0?'cure':(SECT.load().lv.elix|0)&&ACC.gold>=HEAL_COST?'gold':'';
function healOne(q){if(!injLeft(q))return false;const how=healHow();if(!how)return false;
  if(how==='cure')bagTake('chiryo');else{store.set('gh-gold',String(ACC.gold-HEAL_COST));rlGold('heal',-HEAL_COST);}
  q.inj=0;SECT.save();DISC.save();return how;}
function healAll(){let n=0;for(const q of injList())if(healOne(q))n++;return n;}
/* 로비·결과 화면에서 부상 인물로 시작하려 할 때 */
function injPopup(q){let m=$('#injM');if(!m){m=el_('section','screen modal');m.id='injM';m.setAttribute('aria-label','부상');$('#stage').append(m);}
  const c=el_('div','card infoC'),close=()=>show('#injM',false),r=el_('div','mwAskB');
  c.append(el_('p',null,q.n+' · 부상 중 · 남은 '+durTxt(Math.ceil(injLeft(q)/60000)*60)));
  if(SECT.load().lv.elix|0)r.append(btn_('sbtn gold','의약당으로',()=>{close();goLobby();sectOpen();sectSel='elix';medTab='heal';sectRender();}));
  else{/* 의약당 전: 치료약(보유 시)·다른 사람 내보내기 */
    if(bagCount('chiryo')>0)r.append(btn_('sbtn gold injCure','치료약 사용',()=>{if(!healOne(q))return;close();SND.sfx('sfx_reward');devToast('',q.n+' 치료 완료');lobbyInfo();}));
    r.append(btn_('sbtn gold injOther','다른 제자 출전',()=>{close();goLobby();devToast('','로비에서 출전할 사람을 골라 주세요');for(const e of document.querySelectorAll('.lbPick')){e.classList.add('hint');setTimeout(()=>e.classList.remove('hint'),3000);}}));}
  r.append(btn_('sbtn sub','닫기',close));c.append(r);m.textContent='';m.append(c);show('#injM',true);}

/* ---------- 의약당 연단 ---------- */
const BREW={s:{n:'소',herb:3,silver:300,sec:1800,odds:[['chiryo',40],['hoebok',25],['sohwan',5]]},
  m:{n:'중',herb:6,silver:1000,sec:3600,odds:[['chiryo',15],['hoebok',35],['sohwan',25],['gongryeok',10],['daehwan',5]]},
  l:{n:'대',herb:12,silver:3000,sec:10800,odds:[['hoebok',20],['sohwan',30],['gongryeok',15],['daehwan',35]]}};
// 임시 배합: 기존 중/대 단로의 비용과 소요 시간 재사용.
const qiRecipes={low:{base:'m',tier:1,lv:10,n:'하급 영약'},mid:{base:'l',tier:2,lv:30,n:'중급 영약',root:true}};
for(const [key,r] of Object.entries(qiRecipes)){
  BREW[key]={...BREW[r.base],...r,odds:[[qiItem(r.tier,'none'),1]]};
}
const brewSum=d=>d.odds.reduce((a,o)=>a+o[1],0);
/* 화면 표시용 %: 합이 100 이 되게 (큰 나머지부터 올림) */
function brewPct(d){const t=brewSum(d),o=d.odds.map(([k,w])=>({k,v:w*100/t}));o.forEach(e=>e.p=Math.floor(e.v));let left=100-o.reduce((a,e)=>a+e.p,0);
  for(const e of o.slice().sort((a,b)=>(b.v-b.p)-(a.v-a.p))){if(left<1)break;e.p++;left--;}return o;}
const elixData=(S=SECT.load())=>S.elix||(S.elix={pots:[null,null,null],last:[null,null,null]});
const potN=()=>slotsOf('elix','pots',SECT.load().lv.elix|0);
const brewSec=sz=>Math.round(BREW[sz].sec*(1-lvv('elix','cut',SECT.load().lv.elix|0))*(1-dangEff('elix')));
/* 시작할 수 없는 까닭 ('' = 가능) */
function brewBlock(sz,i){const d=BREW[sz],E=elixData();if(!d||!Number.isInteger(i)||i<0||i>=potN()||E.pots[i])return'빈 단로 없음';
  if(d.lv&&(SECT.load().lv.elix|0)<d.lv)return '의약당 Lv'+d.lv+' 필요';
  if(d.root&&!bagCount('sansam'))return '백년삼왕 필요';
  if(bagOf().mat.herb<d.herb)return'약초 부족';if(ACC.gold<d.silver)return'은자 부족';return'';}
function brewStart(sz,i){if(brewBlock(sz,i))return false;const d=BREW[sz],E=elixData();if(d.root)bagTake('sansam');bagOf().mat.herb-=d.herb;store.set('gh-gold',String(ACC.gold-d.silver));rlGold('elix',-d.silver);
  E.pots[i]={sz,until:SNOW()+brewSec(sz)*1000};E.last[i]=sz;SECT.save();return true;}
/* 받기: 종류 1가지 × 1~3개(50·35·15%, 약선 당주 +1), 극품 5%(연단기재 일꾼 +10%p). 행낭 가득이면 우편 */
function brewClaim(i,rnd=Math.random){const E=elixData(),p=E.pots[i];if(!p||SNOW()<p.until)return null;const d=BREW[p.sz];
  if(d.tier){
    const elements=Object.keys(qiElements),el=elements[Math.floor(rnd()*elements.length)];
    const item={t:'cs',k:qiItem(d.tier,el),x:0,n:1};
    E.pots[i]=null;
    const to=bagGive(item);SECT.save();return{item,to};
  }
  let x=rnd()*brewSum(d),k=d.odds[0][0];for(const [kk,w] of d.odds){if(x<w){k=kk;break;}x-=w;}
  const q=dangQ('elix'),r=rnd(),n=(r<.5?1:r<.85?2:3)+(q&&hasLife(q,'yakseon')?1:0),best=rnd()<.05+(wkList('elix').some(w=>hasLife(w,'yeondan'))?.1:0)?1:0;
  const item={t:'cs',k,x:best,n};E.pots[i]=null;const to=bagGive(item,itName(item)+' ×'+n);SECT.save();return{item,to};}
let medTab='heal',brewSz='s';
function resultBox(title,item,to){const box=sheetBox(title),row=el_('div','itTop'),tx=el_('div');tx.append(el_('b',null,itName(item)+' ×'+item.n),el_('small',null,to==='mail'?'행낭이 가득 차 우편으로 보냈습니다':'행낭에 넣었습니다'));
  row.append(itImg(itIcon(item)),tx);box.append(row,btn_('svBtn red','확인',sheetClose));}
/* 의약당 본문: [치료][연단] (시안 S2_B4) */
function bodyElix(P_){const S=SECT.load(),lv=S.lv.elix|0;if(!lv){P_.append(el_('p','sd',UNLOCK_TXT.elix));return;}
  const inj=injList(),E=elixData(),used=E.pots.filter(Boolean).length,tabs=el_('div','mbTabs');tabs.setAttribute('role','tablist');
  for(const [k,n] of [['heal','치료'],['brew','연단']]){const b=btn_('svBtn'+(medTab===k?' red':''),n,()=>{medTab=k;SND.sfx('sfx_click');sectRender();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(medTab===k));tabs.append(b);}
  P_.append(tabs,el_('p','bdStat','부상 '+inj.length+'명 · 단로 '+used+'/'+potN()));
  if(medTab==='heal'){
    for(const q of inj){const r=el_('div','injRow'),t=el_('div','injTx');t.append(el_('b',null,q.n),el_('small',null,'Lv.'+q.lv+' · '+(INJ_WHY[q.injWhy]||'부상')),tmEl('small','injTime',q.inj,'부상 · 남은 '));
      const how=healHow(),b=btn_('svBtn red injGo',null,()=>{const h=healOne(q);if(!h)return;SND.sfx('sfx_reward');devToast('',q.n+' 치료 완료');sectRender();lobbyInfo();});
      b.append(el_('span',null,'즉시 치료'),el_('small',null,how==='cure'?'치료약 1개':'은자 '+fmt(HEAL_COST)));b.disabled=!how;b.dataset.q=q.id;
      r.append(gradeCard({k:'q',id:q.id},'sm',44,60),t,b);P_.append(r);}
    if(!inj.length)P_.append(el_('p','sd','부상 중인 제자가 없습니다'));
    else{const cure=Math.min(bagCount('chiryo'),inj.length),gold=(inj.length-cure)*HEAL_COST,all=btn_('svBtn red injAll','모두 치료 · '+[cure?'치료약 '+cure:'',gold?'은자 '+fmt(gold):''].filter(Boolean).join(' + '),()=>{const n=healAll();if(!n)return;SND.sfx('sfx_reward');devToast('',n+'명 치료 완료');sectRender();lobbyInfo();});
      all.disabled=!healHow();P_.append(all);}
    P_.append(el_('p','sd','치료약 '+bagCount('chiryo')+'개 · 있으면 치료약부터 씁니다'));}
  else{const g=el_('div','potGrid');
    for(let i=0;i<3;i++){const p=E.pots[i],open=i<potN();
      if(!open){const b=el_('div','pot lock');b.append(el_('b',null,'단로 '+(i+1)),el_('small',null,'Lv'+TIER_START[i+1]));g.append(b);continue;}
      const done=p&&SNOW()>=p.until,b=btn_('pot'+(done?' done':''),null,()=>{if(!done)return;const o=brewClaim(i);if(!o)return;SND.sfx('sfx_reward');sectRender();lobbyInfo();resultBox('연단 결과',o.item,o.to);});
      b.dataset.i=i;b.disabled=!done;b.append(itImg(ITIC.danro),el_('b',null,p?BREW[p.sz].n+' 연단':'단로 '+(i+1)),!p?el_('small',null,'빈 단로'):done?el_('small',null,'완료 · 받기'):tmEl('small',null,p.until,'남은 '));g.append(b);}
    P_.append(g,el_('div','sh','투입'));const sz=el_('div','potSizes');
    for(const k in BREW){const d=BREW[k],b=btn_('svBtn'+(brewSz===k?' red':''),null,()=>{brewSz=k;SND.sfx('sfx_click');sectRender();});b.dataset.sz=k;b.setAttribute('aria-pressed',String(brewSz===k));b.append(el_('b',null,d.n),el_('small',null,'약초 '+d.herb+' · 은자 '+fmt(d.silver)));sz.append(b);}
    const d=BREW[brewSz],odds=brewPct(d).map(e=>CSM[e.k].n+' '+e.p+'%');
    let free=-1;for(let i=0;i<potN();i++)if(!E.pots[i]){free=i;break;}
    const why=free<0?'빈 단로 없음':brewBlock(brewSz,free),go=btn_('svBtn red brewGo',why||'연단 시작',()=>{if(!brewStart(brewSz,free))return;SND.sfx('sfx_upgrade');sectRender();lobbyInfo();});go.disabled=!!why;
    P_.append(sz,el_('p','bdStat',d.n+' 연단 · '+durTxt(brewSec(brewSz))+(d.tier?' · 속성 무작위':' · 무작위 소모품')),el_('p','sd',d.tier?'의약당 Lv'+d.lv+(d.root?' · 백년삼왕 1개 필요':''):odds.join(' · ')),el_('p','sd',d.tier?'영약 1개':'1개 50% · 2개 35% · 3개 15% · 극품 5%'),
      el_('p','sd','보유 약초 '+fmt(bagOf().mat.herb)+' · 은자 '+fmt(ACC.gold)),go,el_('p','sd','행낭이 가득 차면 결과는 우편으로 갑니다'));}
  workerRow(P_,'elix',1);}
/* 일꾼 칸 (생산·의약당·병기방 공통) */
function workerRow(P_,k,max){const lv=SECT.load().lv[k]|0,n=slotsOf(k,'wk',lv),g=el_('div','trnGrid');
  P_.append(el_('div','sh','일꾼'));for(let i=0;i<n;i++){const a={t:'wk',b:k,i},id=asgGet(a),q=id!=null&&DISC.load().list.find(q=>q.id===id);g.append(cardSlot(a,'일꾼 '+(i+1),q?[wkText(k,q)]:[]));}
  for(let i=n;i<max;i++)g.append(lockSlot('일꾼 '+(i+1),i));P_.append(g);}
/* 일꾼 효과 한 줄 (cardSlot·후보 시트 공통) */
const WK_TXT={herb:q=>hasLife(q,'simmani')?'일꾼 +10% · 백년삼왕 5%':hasLife(q,'yakcho')?'일꾼 +30% (약초감별)':'일꾼 +10%',
  mine:q=>hasLife(q,'jeryeon')?'일꾼 +10% · 현철 +50%':'일꾼 +10%',
  arm:q=>hasLife(q,'singong')?'신공귀장 · 한 등급 위 10%':hasLife(q,'jeryeon')?'제련기재 · 제작 시간 −25%':'효과 없음 (제련기재·신공귀장)',
  bank:q=>hasLife(q,'sangjae')?'일꾼 +35% (상재)':'일꾼 +10%',
  elix:q=>hasLife(q,'sinui')?'신의 · 부상 시간 −50%':hasLife(q,'yeondan')?'연단기재 · 극품 +10%p':'효과 없음 (신의·연단기재)'};
const wkText=(b,q)=>WK_TXT[b]?WK_TXT[b](q):'일꾼';

/* 다친 제자에게 치료약 (행낭) */
ITEM_ACTS.push((it,q)=>it.k==='chiryo'&&q&&injLeft(q)>0?{n:q.n+' 치료',run:()=>{bagTake('chiryo',it.x|0);q.inj=0;SECT.save();DISC.save();lobbyInfo();return q.n+' 치료 완료';}}:null);

/* ---------- 소모품 2칸: 로비 지정 ---------- */
const ldGet=()=>bagOf().ld;
/* 칸 i 에 k 넣기(null = 빼기). 같은 종류는 두 칸에 못 넣고, 치료약·백년삼왕은 못 넣는다 */
function ldSet(i,k){const L=ldGet();if(k!=null&&(!CSM[k]||!CSM[k].slot||L[1-i]===k))return false;L[i]=k;SECT.save();return true;}
function ldPaint(){const L=ldGet();for(const pre of ['l','p'])for(const i of [0,1]){const b=$('#'+pre+'zItem'+(i+1));if(!b)continue;const k=L[i];b.textContent='';b.classList.toggle('set',!!k);
    if(k){const n=bagCount(k);b.append(itImg(ITIC[k]),el_('small',null,'×'+n));b.setAttribute('aria-label','소모품 칸 '+(i+1)+' '+CSM[k].n+' '+n+'개');}else{b.textContent='+';b.setAttribute('aria-label','소모품 칸 '+(i+1)+' 비어 있음');}}}
let csPend=null,csMsg='',csSel=null;
const CS_HINT='칸으로 끌어 놓거나, 눌러서 빈 칸에 넣기';
function csOpen(){csPend=null;csSel=null;csMsg=CS_HINT;let m=$('#csM');if(!m){m=el_('section','screen modal');m.id='csM';m.setAttribute('aria-label','행낭 소모품');$('#stage').append(m);m.addEventListener('click',e=>{if(e.target===m)csClose();});}show('#csM',true);csRender();}
const csClose=()=>{show('#csM',false);ldPaint();};
/* 눌러서 넣기: 이미 있으면 안내, 빈 칸, 둘 다 차 있으면 바꿀 칸 고르기 */
function csPut(k,i){const L=ldGet();csPend=null;
  if(L.includes(k)&&i==null)csMsg='같은 종류는 두 칸에 넣을 수 없습니다';
  else{const t=i!=null?i:L[0]==null?0:L[1]==null?1:-1;
    if(t<0){csPend=k;csMsg='바꿀 칸을 누르세요';}else if(ldSet(t,k)){csMsg=CSM[k].n+' → 칸 '+(t+1);SND.sfx('sfx_click');}else csMsg='같은 종류는 두 칸에 넣을 수 없습니다';}
  csRender();}
/* 누르기·길게 누르기·끌기를 한 곳에서. tap() · hold() · drop(놓은 곳의 칸 번호, 없으면 -1) */
function csPointer(e_,tap,hold,drop){let t=0,x0=0,y0=0,drag=null,done=0;
  const end=()=>{clearTimeout(t);if(drag){drag.remove();drag=null;}};
  e_.addEventListener('pointerdown',e=>{if(e_.disabled)return;x0=e.clientX;y0=e.clientY;done=0;try{e_.setPointerCapture(e.pointerId);}catch(_){}if(hold)t=setTimeout(()=>{if(!drag){done=1;hold();}},500);});
  e_.addEventListener('pointermove',e=>{if(done||!e_.hasPointerCapture(e.pointerId))return;if(!drag&&Math.hypot(e.clientX-x0,e.clientY-y0)<10)return;clearTimeout(t);
    if(!drag){const im=e_.querySelector('img');if(!im)return;drag=im.cloneNode();drag.className='csGhost';document.body.append(drag);}drag.style.left=e.clientX-28+'px';drag.style.top=e.clientY-28+'px';});
  e_.addEventListener('pointerup',e=>{const dragged=!!drag;end();if(!dragged||done)return;done=1;const at=document.elementFromPoint(e.clientX,e.clientY),s=at&&at.closest('.csSlot');drop(s?+s.dataset.i:-1);});
  e_.addEventListener('pointercancel',end);
  e_.addEventListener('click',()=>{if(done){done=0;return;}tap();});
  e_.addEventListener('contextmenu',e=>e.preventDefault());}
function csRender(){const m=$('#csM');if(!m||!m.classList.contains('on'))return;m.textContent='';const B=bagOf(),L=B.ld,box=el_('div','csBox'),head=el_('div','asgHead');box.setAttribute('role','dialog');box.setAttribute('aria-label','행낭 · 소모품');
  head.append(el_('b',null,'행낭 · 소모품'),btn_('svBtn','닫기',csClose));box.append(head);
  const slots=el_('div','csSlots');
  for(const i of [0,1]){const k=L[i],b=btn_('csSlot'+(csPend?' pick':''),null,null);b.dataset.i=i;
    if(k)b.append(itImg(ITIC[k]),el_('b',null,CSM[k].n),el_('small',null,'×'+bagCount(k)));else b.append(el_('i',null,'+'),el_('b',null,'칸 '+(i+1)),el_('small',null,'비어 있음'));
    b.setAttribute('aria-label','칸 '+(i+1)+(k?' '+CSM[k].n+', 길게 누르면 빼기':' 비어 있음'));
    const out=()=>{if(!L[i])return;ldSet(i,null);csPend=null;csSel=null;csMsg='칸 '+(i+1)+'에서 뺐습니다';SND.sfx('sfx_click');csRender();};
    csPointer(b,()=>{if(csPend){const p=csPend;csPend=null;if(L[1-i]===p){csMsg='같은 종류는 두 칸에 넣을 수 없습니다';csRender();}else csPut(p,i);}else if(L[i]){csSel=i;csMsg='칸 '+(i+1)+' · '+CSM[L[i]].n;csRender();}},out,
      to=>{if(to===i)return;if(to<0)out();else{const a=L[i],o=L[to];L[i]=o;L[to]=a;SECT.save();csRender();}});
    b.addEventListener('keydown',e=>{if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();out();}});slots.append(b);}
  const msg=el_('p','csMsg',csMsg);msg.setAttribute('role','status');box.append(slots,msg);
  if(csSel!=null&&L[csSel])box.append(btn_('svBtn csOut','빼기',()=>{const i=csSel;csSel=null;ldSet(i,null);csMsg='칸 '+(i+1)+'에서 뺐습니다';SND.sfx('sfx_click');csRender();}));
  const g=el_('div','csGrid');
  for(const k in CSM){const n=bagCount(k),inSlot=L.indexOf(k);if(!n&&inSlot<0)continue;const b=btn_('csItem',null,null);b.dataset.k=k;
    b.append(itImg(ITIC[k]),el_('b',null,CSM[k].n+' ×'+n),el_('small',null,!CSM[k].slot?'칸에 못 넣음':inSlot>=0?'칸 '+(inSlot+1):CSM[k].d(0)));
    if(!CSM[k].slot)b.disabled=true;else csPointer(b,()=>csPut(k),null,to=>{if(to>=0)csPut(k,to);});b.setAttribute('aria-label',CSM[k].n+' '+n+'개'+(CSM[k].slot?'':', 전투 칸에 못 넣음'));g.append(b);}
  if(!g.children.length)g.append(el_('p','sd','소모품이 없습니다. 의약당에서 만듭니다.'));
  box.append(g,el_('p','sd','칸에 든 것은 길게 누르거나 밖으로 끌어내면 빠집니다'),el_('p','sd','같은 종류는 두 칸에 넣을 수 없습니다'),el_('p','sd','판을 시작할 때 1개씩 빠지고, 안 쓰면 돌려받습니다'));m.append(box);}
ITEM_ACTS.push(it=>CSM[it.k].slot?{n:'전투 칸에 넣기',run:()=>{const L=ldGet();if(L.includes(it.k))return'이미 칸에 있습니다';const i=L[0]==null?0:L[1]==null?1:0;ldSet(i,it.k);ldPaint();return CSM[it.k].n+' → 칸 '+(i+1);}}:null);

/* ---------- 전투 ---------- */
/* 들고 나간 것은 bag.hold 에도 적는다(판 도중에 창을 닫아도 다음에 돌려줌) */
function consReturn(){const B=bagOf(),h=B.hold;if(!h||!h.length)return 0;B.hold=[];for(const c of h)bagGive({t:'cs',k:c.k,x:c.x,n:1});SECT.save();return h.length;}
function consStart(){consReturn();const B=bagOf();G.quit=0;G.cons=[null,null];G.haedok=1;
  for(const i of [0,1]){const k=B.ld[i];if(!k)continue;const x=bagTake(k);G.cons[i]={k,x:x|0,used:x==null?1:0,none:x==null?1:0};}
  B.hold=G.cons.filter(c=>c&&!c.used).map(c=>({k:c.k,x:c.x}));
  const s=G.cons.find(c=>c&&!c.used&&c.k==='sohwan');
  if(s){const n=s.x?3:2;consUsed(s);P.lv+=n;P.next=need(P.lv);G.pendingLv+=n;}
  SECT.save();consHud();}
function consUsed(c){c.used=1;const B=bagOf(),i=(B.hold||[]).findIndex(h=>h.k===c.k&&h.x===c.x);if(i>=0)B.hold.splice(i,1);SECT.save();}
function useCons(i){if(state!=='play')return false;const c=G.cons&&G.cons[i];if(!c||c.used)return false;const m=c.x?1.5:1,say=(t,col)=>text(P.x,P.y-56,t,col||'#9fffb0',1.4);
  if(c.k==='hoebok'||c.k==='daehwan'){if(P.hp>=P.maxHp){say('생명력이 가득합니다','#ffd36b');return false;}heal(P.maxHp*(c.k==='hoebok'?.3:.5)*m);}
  else if(c.k==='gongryeok'){if(G.ult>=100){say('기세가 가득합니다','#ffd36b');return false;}G.ult=100;say('기세 가득','#ffd36b');}
  else if(c.k==='haedok'){G.haedok=c.x?.25:.5;say('해독');}
  else return false;
  SND.sfx('sfx_upgrade',{vol:.7});ring(P.x,P.y,10,70,.4,'#9fffb0');consUsed(c);hudT=0;consHud();return true;}
function consHud(){for(const i of [0,1]){const b=$('#item'+(i+1)),c=G.cons&&G.cons[i];b.textContent='';b.classList.toggle('set',!!(c&&!c.used));b.classList.toggle('used',!!(c&&c.used));
    if(c){b.append(itImg(ITIC[c.k]),el_('small',null,c.none?'없음':c.used?'씀':CSM[c.k].n));b.setAttribute('aria-label',CSM[c.k].n+(c.used?' 사용함':''));}else{b.textContent='+';b.setAttribute('aria-label','소모품 '+(i+1)+' 비어 있음');}}}
/* 판에서 부상을 면하는 까닭 ('' = 쓰러지거나 낮은 체력에서 포기하면 부상): 의약당을 아직 안 지었거나, 30파 미만. 협행·돌파 실패 부상에는 안 씀 */
const HURT_WAVE=30;
const runSafe=()=>'';
/* 포기 확인 창 안내: runEnd 와 같은 조건 */
function quitNote(){const F=G.fighter;if(!F||F.k!=='head')return'기본 호법은 부상을 입지 않습니다';if(G.reaper)return'30분을 버텨 부상이 없습니다';
  const why=runSafe();return why?'부상 없음('+why+')':'체력이 '+QUIT_HURT*100+'% 미만인 제자는 부상을 입습니다';}
/* 판 끝(보상 때 한 번): 안 쓴 소모품 돌려받기, 쓰러진 제자(또는 체력 30% 미만에서 포기한 제자) 부상 (30분을 버티고 천마에게 쓰러진 것은 완주로 보고, runSafe 면 면제). 돌려주는 결과 줄 */
function runEnd(){const out=[],n=consReturn();if(n)out.push(['안 쓴 소모품','돌려받음 '+n+'개']);
  if(G.fighter?.k==='head'){const q=G.fighter.q,msg=conflictEnd(q);if(msg)out.push([q.n,msg]);}
  const F=G.fighter;if(F&&F.k==='head'&&(P.hp<=0||G.quit&&P.hp<P.maxHp*QUIT_HURT)&&!G.reaper){const q=DISC.load().list.find(q=>q.id===F.q.id);const why=runSafe();if(q){if(why)out.push([q.n,'부상 없음('+why+')']);else{injure(q,'run');out.push([q.n,'부상 '+durTxt(Math.round(injLeft(q)/1000))]);}}}
  return out;}
