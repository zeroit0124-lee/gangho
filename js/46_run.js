/* ---------- 2b 부상·치료·연단·소모품 (PLAN §2-6·§3-10, ANSWERS 08:10) ---------- */
/* 부상: q.inj = 끝나는 시각(ms), q.injWhy = 까닭. 부상 중에는 출전·연무장·협행·표국·폐관 불가. 당주·장로·일꾼은 유지 */
const INJ_MS=3600000,HEAL_COST=1,INJ_WHY={siege:'침공을 막다 다침',run:'전투에서 쓰러짐',quest:'협행 실패',brk:'돌파 실패'};
const injLeft=q=>q?Math.max(0,(q.inj||0)-SNOW()):0;
const injWhy=q=>injLeft(q)>0?'부상 중':'';
const mmss2=ms=>{const s=Math.ceil(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
/* 지금 다치면 걸리는 시간: 1시간 × 의약당 레벨(60/45/30/20분) × (의약당 당주 신의 0.5) */
function injMs(){const S=SECT.load(),L=S.lv.elix|0;
  return Math.round(INJ_MS*(L?lvv('elix','inj',L)/60*workFactor('elix'):1)*(chiefHas('elix','sinui')?.5:1));}
/* 화면에 적는 부상 시간: 적용 함수 injMs() 그대로 */
const injTxt=()=>durTxt(Math.round(injMs()/1000));
function injure(q,why){if(!q)return;const S=SECT.load();q.inj=Math.max(q.inj||0,SNOW()+injMs());q.injWhy=why;
  SECT.save();DISC.save();}   // 수련 칸은 남고 낫는 동안만 멈춘다
const injList=()=>DISC.load().list.filter(q=>injLeft(q)>0).sort((a,b)=>b.inj-a.inj);
/* 치료: 요상단이 있으면 요상단, 없으면 의약당에서 금자 1 (횟수 제한 없음) */
const healHow=()=>bagCount('chiryo')>0?'cure':(SECT.load().lv.elix|0)&&ACC.geum>=HEAL_COST?'geum':'';
function healOne(q){if(!injLeft(q))return false;const how=healHow();if(!how)return false;
  if(how==='cure')bagTake('chiryo');else{store.set('gh-geum',String(ACC.geum-HEAL_COST));}
  q.inj=0;SECT.save();DISC.save();return how;}
function healAll(){let n=0;for(const q of injList())if(healOne(q))n++;return n;}
/* 로비·결과 화면에서 부상 인물로 시작하려 할 때 */
function injPopup(q){let m=$('#injM');if(!m){m=el_('section','screen modal');m.id='injM';m.setAttribute('aria-label','부상');$('#stage').append(m);}
  const c=el_('div','card infoC'),close=()=>show('#injM',false),r=el_('div','mwAskB');
  c.append(el_('p',null,q.n+' · 부상 중 · 남은 '+durTxt(Math.ceil(injLeft(q)/60000)*60)));
  if(SECT.load().lv.elix|0)r.append(btn_('sbtn gold','의약당으로',()=>{close();goLobby();sectOpen();sectSel='elix';buildingView.elix='heal';sectRender();}));
  else{/* 의약당 전: 요상단(보유 시)·다른 사람 내보내기 */
    if(bagCount('chiryo')>0)r.append(btn_('sbtn gold injCure','요상단 사용',()=>{if(!healOne(q))return;close();SND.sfx('sfx_reward');devToast('',q.n+' 치료 완료');lobbyInfo();}));
    r.append(btn_('sbtn gold injOther','다른 제자 출전',()=>{close();goLobby();devToast('','로비에서 출전할 사람을 골라 주세요');for(const e of document.querySelectorAll('.lbPick')){e.classList.add('hint');setTimeout(()=>e.classList.remove('hint'),3000);}}));}
  r.append(btn_('sbtn sub','닫기',close));c.append(r);m.textContent='';m.append(c);show('#injM',true);}

/* ---------- 의약당: 제약(바로 만드는 약) · 영단 조제(단로 최대 3개, 시간이 걸림) (사용자 12/31) ---------- */
const PILLS={hoebok:{herb:3,silver:300},chiryo:{herb:5,silver:500},haedok:{herb:3,silver:300}},PILL_EXTRA=.2;
/* 만들 수 없는 까닭 ('' = 가능) */
function pillBlock(k,n=1){const d=PILLS[k];if(!d||d.off)return'준비 중';if(!(SECT.load().lv.elix|0))return'의약당 필요';if(bagOf().mat.herb<d.herb*n)return'약초 부족';return ACC.gold<d.silver*n?'은자 부족':'';}
/* 약선(장문인·당주)이면 1개마다 20% 확률로 하나 더 */
function pillMake(k,n=1,rnd=Math.random){if(!Number.isInteger(n)||n<1||pillBlock(k,n))return null;const d=PILLS[k],p=PILL_EXTRA*roleTalent('elix','yakseon');let got=n;for(let i=0;i<n;i++)if(rnd()<p)got++;
  bagOf().mat.herb-=d.herb*n;store.set('gh-gold',String(ACC.gold-d.silver*n));rlGold('elix',-d.silver*n);const item={t:'cs',k,x:0,n:got},to=bagGive(item,itName(item)+' ×'+got);SECT.save();return{item,to};}
/* 영단: 실패·하급·중급 확률은 42_bdef craftOdds. 실패하면 약초 절반을 돌려받는다. 백년삼왕을 넣으면 실패하지 않고 하급·중급 모두 영약만 나온다(그냥 먹는 +1년보다 나빠지지 않게) */
const DAN={herb:20,silver:3000,sec:21600,root:10,low:[['qi',50],['sohwan',30],['gongryeok',20]],high:[['daehwan',60],['qi',40]]};
const danOdds=(root,L=SECT.load().lv.elix|0)=>craftOdds(root?'root':'n',L,chiefHas('elix','yeondan')?.1:0,(elixData().bad|0)>=CRAFT_SAFE);
const danName=k=>k==='qi'?'영약':CSM[k].n;
const elixData=(S=SECT.load())=>S.elix||(S.elix={pots:[null,null,null],last:[null,null,null]});
const potN=()=>slotsOf('elix','pots',SECT.load().lv.elix|0);
const brewSec=()=>Math.round(DAN.sec*(1-lvv('elix','cut',SECT.load().lv.elix|0))*workFactor('elix',eldVal(1)));
/* 시작할 수 없는 까닭 ('' = 가능) */
function brewBlock(i,root){const E=elixData();if(!Number.isInteger(i)||i<0||i>=potN()||E.pots[i])return'빈 단로 없음';
  if(root&&(SECT.load().lv.elix|0)<DAN.root)return'의약당 Lv'+DAN.root+' 필요';if(root&&!bagCount('sansam'))return'백년삼왕 필요';
  if(bagOf().mat.herb<DAN.herb)return'약초 부족';return ACC.gold<DAN.silver?'은자 부족':'';}
function brewStart(i,root=false){if(brewBlock(i,root))return false;const E=elixData();if(root)bagTake('sansam');bagOf().mat.herb-=DAN.herb;store.set('gh-gold',String(ACC.gold-DAN.silver));rlGold('elix',-DAN.silver);
  E.pots[i]={sz:'dan',f:1,root:!!root,until:SNOW()+brewSec()*1000};E.last[i]={root:!!root};SECT.save();return true;}
/* 받기. f = 실패가 있는 새 규칙으로 시작한 것(없으면 실패하지 않음). 실패하면 {fail,back}. 옛 저장의 하급·중급 영약 단로(low·mid)는 백년삼왕을 넣은 것으로 보아 영약이 나온다. 영약이 아닌 약은 극품 5% */
function brewClaim(i,rnd=Math.random){const E=elixData(),p=E.pots[i];if(!p||SNOW()<p.until)return null;
  const root=!!p.root||p.sz==='low'||p.sz==='mid',o0=danOdds(root),fixed=p.sz==='mid'?1:p.sz==='low'?0:null,res=fixed!=null?fixed:craftRoll(p.f?o0:craftOdds(root?'root':'n',SECT.load().lv.elix|0,chiefHas('elix','yeondan')?.1:0,true),rnd()),high=res===1;let k='qi';
  if(res<0){const back={herb:Math.floor(DAN.herb/2)};bagOf().mat.herb+=back.herb;E.bad=(E.bad|0)+1;E.pots[i]=null;SECT.save();return{fail:true,back};}
  if(p.f&&!root)E.bad=0;
  if(!root){const o=high?DAN.high:DAN.low;let x=rnd()*o.reduce((a,b)=>a+b[1],0);for(const [kk,w] of o){k=kk;if(x<w)break;x-=w;}}
  const els=QI_POOL,item=k==='qi'?{t:'cs',k:qiItem(high?2:1,els[Math.floor(rnd()*els.length)]),x:0,n:1}:{t:'cs',k,x:rnd()<.05?1:0,n:1};
  E.pots[i]=null;const to=bagGive(item);SECT.save();return{item,to,high};}
const failNote=(bad,back)=>(bad|0)>=CRAFT_SAFE?'두 번 연속 실패해서 다음에 받는 것은 반드시 성공합니다.':'실패하면 '+back+'을 돌려받고, 두 번 연속 실패하면 다음은 반드시 성공합니다.';
let danRoot=false;
function resultBox(title,item,to){const box=sheetBox(title),row=el_('div','itTop'),tx=el_('div');tx.append(el_('b',null,itName(item)+' ×'+item.n),el_('small',null,to==='mail'?'행낭이 가득 차 우편으로 보냈습니다':'행낭에 넣었습니다'));
  row.append(itImg(itIcon(item)),tx);box.append(row,btn_('svBtn red','확인',sheetClose));}
/* 의약당 본문: [치료][제약][영단] */
function bodyElix(P_){const S=SECT.load(),lv=S.lv.elix|0;if(!lv){P_.append(el_('p','sd',UNLOCK_TXT.elix));return;}
  const inj=injList(),E=elixData(),used=E.pots.filter(Boolean).length;
  if(buildingView.elix==='make'){bodyPills(P_);return;}
  if(buildingView.elix!=='brew'){
    P_.append(el_('p','sd','부상 자동 회복 · 기본 60분 · 주화입마·절맥 제외'),el_('p','bdStat','부상 '+inj.length+'명'));
    for(const q of inj){const r=el_('div','injRow'),t=el_('div','injTx');t.append(el_('b',null,q.n),el_('small',null,'Lv.'+q.lv+' · '+(INJ_WHY[q.injWhy]||'부상')),tmEl('small','injTime',q.inj,'부상 · 남은 '));
      const how=healHow(),b=btn_('svBtn red injGo',null,()=>{const h=healOne(q);if(!h)return;SND.sfx('sfx_reward');devToast('',q.n+' 치료 완료');sectRender();lobbyInfo();});
      b.append(el_('span',null,'즉시 치료'),el_('small',null,how==='cure'?'요상단 1개':'금자 '+fmt(HEAL_COST)));b.disabled=!how;b.dataset.q=q.id;
      r.append(gradeCard({k:'q',id:q.id},'sm',44,60),t,b);P_.append(r);}
    if(!inj.length)P_.append(el_('p','sd','부상 중인 제자가 없습니다'));
    else{const cure=Math.min(bagCount('chiryo'),inj.length),gold=(inj.length-cure)*HEAL_COST,all=btn_('svBtn red injAll','모두 치료 · '+[cure?'요상단 '+cure:'',gold?'금자 '+fmt(gold):''].filter(Boolean).join(' + '),()=>{const n=healAll();if(!n)return;SND.sfx('sfx_reward');devToast('',n+'명 치료 완료');sectRender();lobbyInfo();});
      all.disabled=ACC.geum<gold;P_.append(all);}
    P_.append(el_('p','sd','요상단 '+bagCount('chiryo')+'개 · 있으면 요상단부터 씁니다'));}
  else{P_.append(el_('p','bdStat','단로 '+used+'/'+potN()));const g=el_('div','potGrid');
    for(let i=0;i<3;i++){const p=E.pots[i],open=i<potN();
      if(!open){const b=el_('div','pot lock');b.append(el_('b',null,'단로 '+(i+1)),el_('small',null,'Lv'+TIER_START[i+1]));g.append(b);continue;}
      const done=p&&SNOW()>=p.until,b=btn_('pot'+(done?' done':''),null,()=>{if(!done)return;const o=brewClaim(i);if(!o)return;SND.sfx(o.fail?'sfx_hurt':'sfx_reward');sectRender();lobbyInfo();if(o.fail)devToast('','조제 실패 · '+prodTxt(o.back)+' 돌려받음');else resultBox('영단 조제 결과',o.item,o.to);});
      b.dataset.i=i;b.disabled=!done;b.append(itImg(ITIC.danro),el_('b',null,p?p.root?'영단 · 삼왕':'영단':'단로 '+(i+1)),!p?el_('small',null,'빈 단로'):done?el_('small',null,'완료 · 받기'):tmEl('small',null,p.until,'남은 '));g.append(b);}
    const L=lv,can=L>=DAN.root,have=bagCount('sansam'),root=danRoot&&can&&have>0,{fail,low,mid}=craftPct(danOdds(root)),list=o=>o.map(([k,w])=>danName(k)+' '+w+'%').join(' · ');
    let free=-1;for(let i=0;i<potN();i++)if(!E.pots[i]){free=i;break;}
    const why=free<0?'빈 단로 없음':brewBlock(free,root),rb=btn_('svBtn danRoot'+(root?' red':''),(root?'✓ ':'')+'백년삼왕 넣기 · 보유 '+have,()=>{danRoot=!root;SND.sfx('sfx_click');sectRender();}),go=btn_('svBtn red brewGo',why||'영단 조제',()=>{if(!brewStart(free,root))return;SND.sfx('sfx_upgrade');sectRender();lobbyInfo();});
    rb.disabled=!can||!have;rb.setAttribute('aria-pressed',String(root));go.disabled=!!why;const bt=el_('div','asgBtns');bt.append(rb,go);
    P_.append(g,el_('p','bdStat','한 번에 '+durTxt(brewSec())+' · 약초 '+DAN.herb+' · 은자 '+fmt(DAN.silver)),el_('p','bdStat danOdds',(root?'':'실패 '+fail+'% · ')+'하급 '+low+'% · 중급 '+mid+'%'),bt,
      el_('p','sd',root?'백년삼왕을 넣으면 실패하지 않습니다.':failNote(E.bad,'약초 절반')),
      el_('p','sd',root?'백년삼왕을 넣으면 하급이든 중급이든 영약이 나옵니다.':'하급: '+list(DAN.low)+(mid?' / 중급: '+list(DAN.high):'')),
      el_('p','sd','하급 영약은 내공 +1년, 중급 영약은 +10년이고 속성은 무작위입니다. 백년삼왕은 그냥 먹어도 하급 영약처럼 내공 +1년입니다'+(can?'.':' (넣기는 의약당 Lv'+DAN.root+'부터).')),
      el_('p','sd','보유 약초 '+fmt(bagOf().mat.herb)+' · 은자 '+fmt(ACC.gold)+' · 행낭이 가득 차면 결과는 우편으로 갑니다'));}
}
/* 제약: 재료만 있으면 바로 만든다 */
function bodyPills(P_){for(const k in PILLS){const d=PILLS[k],r=el_('div','injRow pillRow'+(d.off?' off':'')),t=el_('div','injTx');r.dataset.k=k;
    t.append(el_('b',null,CSM[k].n+' · 보유 '+bagCount(k)),el_('small',null,CSM[k].d(0)),el_('small',null,d.off||'1개에 약초 '+d.herb+' · 은자 '+fmt(d.silver)));r.append(itImg(ITIC[k]),t);
    if(!d.off)for(const n of [1,5]){const why=pillBlock(k,n),b=btn_('svBtn'+(n===1?' red':''),n+'개',()=>{const o=pillMake(k,n);if(!o)return;SND.sfx('sfx_reward');devToast('',itName(o.item)+' +'+o.item.n+(o.item.n>n?' (약선)':'')+(o.to==='mail'?' · 행낭이 가득 차 우편으로':''));sectRender();lobbyInfo();});b.dataset.n=n;b.disabled=!!why;b.title=why;r.append(b);}
    P_.append(r);}
  P_.append(el_('p','sd','보유 약초 '+fmt(bagOf().mat.herb)+' · 은자 '+fmt(ACC.gold)));}
/* 일꾼 칸: 장원의 은자·약초·철광마다 건물 안에서 한 명 배치한다 */
function workerRow(P_,k){const g=el_('div','trnGrid');
  for(let i=0,n=slotsOf(k,'wk',workLv(k));i<n;i++){const a={t:'wk',b:k,i},id=asgGet(a),q=id!=null&&DISC.load().list.find(q=>q.id===id);g.append(cardSlot(a,n>1?'일꾼 '+(i+1):'일꾼',q?[wkText(k,q)]:[]));}
  P_.append(g);}
/* 일꾼 효과 한 줄 (cardSlot·후보 시트 공통) */
const WK_TXT={herb:q=>hasLife(q,'simmani')?'일꾼 +20% · 백년삼왕 5% ×2':hasLife(q,'yakcho')?'일꾼 +60% (약초감별)':'일꾼 +20%',
  mine:q=>hasLife(q,'jeryeon')?'일꾼 +20% · 현철 +120%':'일꾼 +20%',
  bank:q=>hasLife(q,'sangjae')?'일꾼 +70% (상재)':'일꾼 +20%'};
const wkText=(b,q)=>{const m=workMul(q,b);return WK_TXT[b](q)+(m!==1?' · 성격 ×'+(+m.toFixed(2)):'');};

/* 다친 제자에게 요상단 (행낭) */
ITEM_ACTS.push((it,q)=>it.k==='chiryo'&&q&&injLeft(q)>0?{n:q.n+' 치료',run:()=>{bagTake('chiryo',it.x|0);q.inj=0;SECT.save();DISC.save();lobbyInfo();return q.n+' 치료 완료';}}:null);

/* ---------- 소모품 2칸: 로비 지정 ---------- */
const ldGet=()=>bagOf().ld;
/* 칸 i 에 k 넣기(null = 빼기). 같은 종류는 두 칸에 못 넣고, 백년삼왕처럼 slot 이 0인 것은 못 넣는다 */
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
function consStart(){consReturn();const B=bagOf();G.quit=0;G.cons=[null,null];
  for(const i of [0,1]){const k=B.ld[i];if(!k)continue;const x=bagTake(k);G.cons[i]={k,x:x|0,used:x==null?1:0,none:x==null?1:0};}
  B.hold=G.cons.filter(c=>c&&!c.used).map(c=>({k:c.k,x:c.x}));
  const s=G.cons.find(c=>c&&!c.used&&c.k==='sohwan');
  if(s&&!G.cm){const n=s.x?3:2;consUsed(s);P.lv+=n;P.next=need(P.lv);G.pendingLv+=n;}
  SECT.save();consHud();}
function consUsed(c){c.used=1;const B=bagOf(),i=(B.hold||[]).findIndex(h=>h.k===c.k&&h.x===c.x);if(i>=0)B.hold.splice(i,1);SECT.save();}
function useCons(i){if(state!=='play')return false;const c=G.cons&&G.cons[i];if(!c||c.used)return false;const m=c.x?1.5:1,say=(t,col)=>text(P.x,P.y-56,t,col||'#9fffb0',1.4);
  if(c.k==='hoebok'||c.k==='daehwan'){if(P.hp>=P.maxHp){say('생명력이 가득합니다','#ffd36b');return false;}heal(P.maxHp*(c.k==='hoebok'?.3:.5)*m);}
  else if(c.k==='gongryeok'){if(G.ult>=100){say('기세가 가득합니다','#ffd36b');return false;}G.ult=100;say('기세 가득','#ffd36b');}
  else if(ST_CURE[c.k]){const why=stCure(c.k,c.x);if(why){say(why,'#ffd36b');return false;}say(c.k==='haedok'?'해독':'치료');}
  else return false;
  SND.sfx('sfx_upgrade',{vol:.7});ring(P.x,P.y,10,70,.4,'#9fffb0');consUsed(c);hudT=0;consHud();return true;}
function consHud(){for(const i of [0,1]){const b=$('#item'+(i+1)),c=G.cons&&G.cons[i];b.textContent='';b.classList.toggle('set',!!(c&&!c.used));b.classList.toggle('used',!!(c&&c.used));
    if(c){b.append(itImg(ITIC[c.k]),el_('small',null,c.none?'없음':c.used?'씀':CSM[c.k].n));b.setAttribute('aria-label',CSM[c.k].n+(c.used?' 사용함':''));}else{b.textContent='+';b.setAttribute('aria-label','소모품 '+(i+1)+' 비어 있음');}}}
/* 판 종료 시 소모품 반환과 속성 충돌만 처리한다. */
function runEnd(){const out=[],n=consReturn();if(n)out.push(['안 쓴 소모품','돌려받음 '+n+'개']);
  if(G.fighter?.k==='head'){const q=G.fighter.q,msg=conflictEnd(q);if(msg)out.push([q.n,msg]);}
  return out;}
