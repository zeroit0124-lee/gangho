/* ---------- 2a: 우편 (PLAN §0-7) · 임무 (PLAN §0-6, ECONOMY §5) · 다음 할 일 ----------
   모두 gh-sect2(SECT.d) 안: mail·mseq·ms·mat(재료, 2b 건물에서 씀)·titles. 새 저장 키 없음 */
const MAIL={keep:30,got:7,max:100,warn:3},DAY_MS=86400000;
const MAIL_SRC={att:['출석','attendance'],daily:['임무','mission'],weekly:['임무','mission'],story:['임무','mission'],gift:['선물','mail'],duel:['대련','mission'],bag:['행낭','mail'],raid:['레이드','mission'],map:['출정','mission']};
const RW=[['geum','금자','#f0c75a'],['gold','은자','#cfd3dc'],['scroll','비급 조각','#7fd0a0'],['herb','약초','#7fd0a0'],['ore','철광석','#9fc3ff'],['jung','신수의 정수','#c9a0ff'],['coin','무훈 코인','#ff8a6a'],['cduel','무훈 코인','#ff8a6a'],['craid','무훈 코인','#ff8a6a'],['iron','현철','#b7c0d8'],['hy','금창약','#ffb070'],['cure','요상단','#ff9ac0']];
const MSIC={mission:'assets/ui_mission.webp',attendance:'assets/ui_attendance.webp',mail:'assets/ui_mail.webp'};

/* ===== 우편 ===== */
function mailList(S){S=S||SECT.load();if(!Array.isArray(S.mail))S.mail=[];return S.mail;}
/* 30일 지난 안 받은 우편, 받은 지 7일 지난 우편을 지운다. 바뀌면 true */
/* 물건(장비·소모품·약초·철광석)이 든 안 받은 우편은 기한으로도 상한으로도 지우지 않는다 */
const mailGoods=m=>!m.got&&!!(m.r.item||m.r.cards||m.r.hy||m.r.cure||m.r.herb||m.r.ore||m.r.iron||m.r.jung||m.r.coin||m.r.cduel||m.r.craid);
/* 안 받은 금자·은자 우편은 상한(100통)으로만 안 지운다. 30일 기한은 그대로 */
const mailKeep=m=>mailGoods(m)||!m.got&&Object.values(m.r).some(Boolean);
const mailLive=(m,now=SNOW())=>!m.got&&(mailKeep(m)||now<m.exp);
const mailFull=()=>mailList().filter(mailKeep).length>MAIL.max;
function mailSweep(){const S=SECT.load(),L=mailList(S),now=SNOW(),n=L.length;S.mail=L.filter(m=>m.got?now-m.got<MAIL.got*DAY_MS:mailLive(m,now));return S.mail.length!==n;}
/* 저장은 부른 쪽에서(SECT.save) */
function mailSend(o){const S=SECT.load(),now=SNOW();mailSweep();const L=mailList(S);S.mseq=(S.mseq|0)+1;
  /* 넘치면 받은 것 → 물건·금자·은자가 없는 오래된 것 순으로 지운다. 지킬 우편만 남으면 상한을 넘겨 담는다 */
  while(L.length>=MAIL.max){let i=L.findIndex(m=>m.got);if(i<0){i=L.findIndex(m=>!mailKeep(m));if(i<0)break;devToast('','우편함이 가득 차 오래된 우편이 사라졌습니다');}L.splice(i,1);}
  L.push({id:'m'+S.mseq,src:o.src,title:o.title,r:o.r,at:now,exp:now+MAIL.keep*DAY_MS,got:0,...(o.run!=null?{run:o.run}:{})});}
const mailUnread=()=>mailList().filter(m=>mailLive(m)).length;
/* 우편의 행낭 물건: 장비·소모품 1개 + 금창약(hy)·요상단(cure) 보상 */
const mailItems=r=>[r.item,r.hy&&{t:'cs',k:'hoebok',x:0,n:r.hy},r.cure&&{t:'cs',k:'chiryo',x:0,n:r.cure}].filter(Boolean);
const mailBlocked=m=>{const L=mailItems(m.r);return L.length&&!bagFits(L)?'행낭 가득':'';};
/* 제자 카드: 등급과 체질만 정해 보내고, 받을 때 자질·성격·재능을 굴려 객잔의 후보로 넣는다. 정원이 찼으면 자리가 날 때까지 후보로 남는다 */
const cardClean=L=>(Array.isArray(L)?L:[]).slice(0,10).map(c=>({apt:RC_G.includes(c?.apt)?c.apt:'gi',tal:Object.hasOwn(TAL_DEF,c?.tal||'')?c.tal:null}));
const cardTxt=c=>APT[c.apt]+(c.tal?' · '+TAL_DEF[c.tal].n:'')+' 카드';
function cardGive(L){const D=DISC.load();D.offers=D.offers||[];for(const c of cardClean(L)){const q=rcNew({list:[...D.list,...D.offers]},c.apt);q.jl=rollJl(q.apt);q.tal=c.tal;q.tal2=rollLife(q.apt);fitWeapon(q);D.offers.push(q);}DISC.save();}
function mailGive(m){const r=m.r,S=SECT.load();
  if(r.gold){store.set('gh-gold',String(ACC.gold+r.gold));rlGold(m.src==='map'?'quest':m.src==='gift'?'mail':m.src==='bag'?'bag':'mis',r.gold);}
  if(r.geum)store.set('gh-geum',String(ACC.geum+r.geum));
  if(r.scroll)store.set('gh-scroll',String(ACC.scroll+r.scroll));
  for(const k of ['herb','ore','jung'])if(r[k])bagOf(S).mat[k]+=r[k];if(r.iron)bagOf(S).mat.hy+=r.iron;   // 우편의 hy 는 금창약이라 현철은 iron
  if(r.book)for(const k in r.book)bookAdd(k,r.book[k],S);
  coinOf(S).n+=(r.coin|0)+(r.cduel|0)+(r.craid|0);   // cduel·craid = 합치기 전 우편
  if(r.titles){S.titles=S.titles||[];for(const t of r.titles)if(!S.titles.includes(t))S.titles.push(t);}
  for(const it of mailItems(r))bagAdd(it);
  if(r.cards)cardGive(r.cards);
  m.got=SNOW();}
/* 받기: 하나(id) 또는 모두. 받은 통 수를 돌려준다 */
function mailTake(id){mailSweep();let n=0;for(const m of mailList()){if(m.got||(id&&m.id!==id)||mailBlocked(m))continue;mailGive(m);n++;}
  if(n){SECT.save();SND.sfx('sfx_reward');lobbyInfo();}return n;}
const mailTakeAll=()=>mailTake(null);
/* 지우기(사용자 2027-01-02): 이미 받은 우편만. 하나(id) 또는 모두. 지운 통 수를 돌려준다 */
function mailDel(id){const S=SECT.load(),L=mailList(S),n=L.length;S.mail=L.filter(m=>!m.got||id&&m.id!==id);if(S.mail.length!==n)SECT.save();return n-S.mail.length;}

/* ===== 임무 정의 ===== */
const ATT7=[{gold:3000},{herb:20,ore:20},{geum:5},{gold:5000},{scroll:10},{hy:2,cure:2},{geum:10,gold:10000}];
const qOpen=()=>(SECT.load().lv.quest|0)>0,duelOn=()=>!duelLock();
const MS_DEF={
  d:[{k:'fight',n:'전투 2판',need:2,r:{gold:1000}},{k:'send',n:'의사당 임무 1번 보내기',need:1,r:{gold:1000},open:qOpen},{k:'arena',n:'대련 1번',need:1,r:{scroll:5},open:duelOn},{k:'rc',n:'모집 1번',need:1,r:{gold:800}}],
  dAll:{geum:2,gold:2000},
  w:[{k:'att',n:'출석 5일',need:5,r:{gold:5000}},{k:'fight',n:'전투 15판',need:15,r:{gold:10000}},{k:'boss',n:'보스 10마리',need:10,r:{scroll:30}},{k:'send',n:'의사당 임무 5번',need:5,r:{gold:5000},open:qOpen},{k:'arena',n:'대련 10번',need:10,r:{scroll:20},open:duelOn},{k:'rc',n:'모집 5번',need:5,r:{herb:30,ore:30}}],
  wAll:{geum:10,gold:10000}};
const msVisible=p=>MS_DEF[p].filter(x=>!x.open||x.open());
/* 스토리 */
const anyQ=f=>DISC.load().list.some(f),maxPf=()=>DISC.load().list.reduce((n,q)=>Object.keys(q.pf||{}).reduce((m,id)=>MUG[id]?Math.max(m,pfRank(q,id)):m,n),0);
const ownList=()=>Object.keys(MUG).filter(k=>MUG[k].g>0&&DISC.own(k));
const mainSet=w=>({sword:['sj','yus','syg'],dagger:['bd','yb','tlm'],blade:['dm','gp','pd'],spear:['yk','yr','bs'],fist:['tj','csj','my']})[w].every(k=>DISC.own(k));
const step=(id,n,r,ok)=>({id,n,r,ok});
const STORY=[
  {k:'g',n:'첫날 안내',steps:[
    step('g1','첫 전투',{gold:2000},()=>(ACC.aexp|0)>0),
    step('g2','문파 창설과 첫 무료 모집',{gold:2000},()=>!!SECT.load().founded),
    step('g3','연무장에 수련생 배치',{gold:3000},()=>SECT.load().trn.some(v=>v!=null)),
    step('g4','장문인 임명',{gold:3500},()=>!!DISC.head()),
    step('g5','장문전 Lv3',{gold:6000},()=>(SECT.load().lv.main|0)>=3),
    step('g6','첫 협행 보내기',{gold:6000,geum:10},()=>!!(SECT.load().ms||{}).sent)]},
  {k:'main',n:'문파',steps:[[3,1500,0],[5,2000,5],[8,3500,0],[10,10000,10,'일문의 주인'],[12,12000,0],[15,20000,10],[20,40000,15,'명문의 주인'],[25,50000,0],[30,60000,20,'천하명문']]
    .map(([L,g,j,t])=>step('m'+L,'장문전 Lv'+L,Object.assign({gold:g},j&&{geum:j},t&&{titles:[t]}),()=>(SECT.load().lv.main|0)>=L))},
  {k:'disc',n:'제자',steps:[[5,2000,0],[8,4000,5],[12,6000,0],[16,8000,5],[20,10000,0]].map(([c,g,j])=>step('n'+c,'제자 '+c+'명',Object.assign({gold:g},j&&{geum:j}),()=>DISC.load().list.length>=c))
    .concat([[10,3000],[20,10000],[30,30000]].map(([L,g])=>step('lv'+L,'첫 Lv'+L+' 제자',{gold:g},()=>anyQ(q=>q.lv>=L))))},
  {k:'pf',n:'숙련',steps:[step('pfB','첫 숙련 B',{gold:3000},()=>maxPf()>=2),step('pfA','첫 숙련 A',{gold:8000,geum:5},()=>maxPf()>=3),step('pfS','첫 숙련 S',{gold:15000,geum:10,titles:['명인']},()=>maxPf()>=4)]},
  {k:'hunt',n:'사냥터',steps:[[20,{gold:2000}],[30,{gold:3000}],[50,{gold:8000}],[100,{gold:20000,geum:10}]].map(([w,r])=>step('w'+w,'첫 '+w+'파',r,()=>((SECT.load().ms||{}).best|0)>=w))},
  {k:'mg',n:'무공 수집',steps:[[5,3000],[10,8000],[15,15000],[20,30000]].map(([c,g])=>step('c'+c,'무공 '+c+'개',{gold:g},()=>ownList().length>=c))
    .concat([[0,'입문',10],[1,'상승',20],[2,'절세',40]].map(([g,n,v])=>step('gr'+g,'첫 '+n+' 무공',{scroll:v},()=>ownList().some(k=>MUG[k].gr===g))))
    .concat(WPN_K.map(w=>[w,WPN[w].n]).map(([w,n])=>step('set_'+w,n+' 주공격 완성',{gold:10000,titles:[n+'의 주인']},()=>mainSet(w))))}];

/* 상승 무공이 금자가 된 만큼 초반 단계에 금자를 더한다(기존 보상에 더함, 합 10). 표시·우편 모두 STORY 의 r 을 쓴다.
   소급 없음: 받은 단계는 다시 안 보내고, 처음 켤 때 이미 이뤄 둔 단계(msInit)에는 이 몫을 뺀다 */
const GEUM_UP={g6:2,m3:2,m5:2,lv10:2,pfB:2};
for(const c of STORY)for(const s of c.steps)if(GEUM_UP[s.id])s.r.geum=(s.r.geum||0)+GEUM_UP[s.id];

/* ===== 진행 ===== */
function msDates(){const t=SNOW()+9*3600000,day=new Date(t).toISOString().slice(0,10),dow=(new Date(t).getUTCDay()+6)%7;return{day,wk:new Date(t-dow*DAY_MS).toISOString().slice(0,10)};}
const cnt=()=>({n:{},done:{}});
function addR(a,r){for(const k in r){if(k==='titles')a.titles=(a.titles||[]).concat(r.titles);else a[k]=(a[k]||0)+r[k];}return a;}
/* 초기화(하루·주)와 출석. 시계를 뒤로 돌려도 다시 받지 않게 날짜가 늘어날 때만 */
function msRoll(S){const M=S.ms,{day,wk}=msDates();let ch=false;
  if(!M.wk||wk>M.wk){msLeft(S,'w');M.wk=wk;M.w=cnt();ch=true;}
  if(!M.day||day>M.day){msLeft(S,'d');M.day=day;M.d=cnt();ch=true;
    const n=M.att.n%7;mailSend({src:'att',title:'출석 '+(n+1)+'일째',r:Object.assign({},ATT7[n])});M.att={n:(n+1)%7,last:day};M.w.n.att=(M.w.n.att|0)+1;}
  return ch;}
/* 보상은 임무 옆 [완료]를 눌러 받는다 (사용자 12/31). done = 받음, 스토리는 M.rdy = 이뤘지만 아직 안 받음(조건이 다시 풀려도 유지).
   기간이 바뀔 때까지 안 누른 일일·주간 보상은 버리지 않고 우편으로 보낸다 */
const MS_P={d:['daily','일일 임무'],w:['weekly','주간 임무']};
const msFull=(p,box,x)=>(box.n[x.k]|0)>=x.need,msAllFull=(p,box)=>{const v=msVisible(p);return v.length>0&&v.every(x=>box.done[x.k]||msFull(p,box,x));};
const msReadyIds=p=>{const M=SECT.load().ms,box=M&&M[p];if(!box)return[];const L=msVisible(p).filter(x=>!box.done[x.k]&&msFull(p,box,x)).map(x=>x.k);if(!box.done.all&&msAllFull(p,box))L.push('all');return L;};
const msStoryIds=()=>{const M=SECT.load().ms;return M?STORY.flatMap(c=>c.steps).filter(s=>!M.st[s.id]&&M.rdy?.[s.id]).map(s=>s.id):[];};
const msGot=(M,id)=>!!(M.st[id]||M.rdy?.[id]);
const msCount=k=>k?k==='st'?msStoryIds().length:msReadyIds(k).length:['d','w','st'].reduce((n,k)=>n+msCount(k),0);
/* 하나의 보상과 이름 */
function msPrize(p,id){if(p==='st'){for(const c of STORY)for(const s of c.steps)if(s.id===id)return{src:'story',title:c.n+' · '+s.n,r:addR({},s.r)};}
  const [src,label]=MS_P[p],x=MS_DEF[p].find(x=>x.k===id);return id==='all'?{src,title:label+' · 모두 완료',r:Object.assign({},MS_DEF[p+'All'])}:{src,title:label+' · '+x.n,r:Object.assign({},x.r)};}
/* 받기. 행낭에 자리가 없으면 우편으로. 받은 수를 돌려준다 */
function msClaim(p,ids){const S=SECT.load(),M=S.ms;msRoll(S);const can=p==='st'?msStoryIds():msReadyIds(p);let n=0,mail=0;
  for(const id of ids.filter(i=>can.includes(i))){const o=msPrize(p,id);if(p==='st')M.st[id]=1;else M[p].done[id]=1;if(mailBlocked(o)){mailSend(o);mail++;}else mailGive(o);n++;}
  if(n){SECT.save();SND.sfx('sfx_reward');lobbyInfo();msPaint();}return{n,mail};}
function msLeft(S,p){const M=S.ms,box=M[p];if(!box)return;for(const id of msReadyIds(p)){box.done[id]=1;mailSend(msPrize(p,id));}}
function msComplete(S){const M=S.ms;let ch=false;M.rdy=M.rdy||{};
  for(const c of STORY)for(const s of c.steps)if(!msGot(M,s.id)&&s.ok()){M.rdy[s.id]=1;ch=true;}
  return ch;}
/* 처음 켤 때: 이미 이룬 단계는 한 통으로 묶는다. 창설을 마친 유저의 첫날 안내는 보상 없이 건너뜀 */
function msInit(S){if(S.ms)return false;S.ms={att:{n:0,last:''},st:{},new:0};const M=S.ms;let n=0;const sum={};
  if(S.founded)for(const s of STORY[0].steps)M.st[s.id]=1;
  for(const c of STORY)for(const s of c.steps)if(!M.st[s.id]&&s.ok()){M.st[s.id]=1;n++;const r=Object.assign({},s.r);if(GEUM_UP[s.id]){r.geum-=GEUM_UP[s.id];if(!r.geum)delete r.geum;}addR(sum,r);}
  if(n){mailSend({src:'story',title:'스토리 보상 '+n+'건',r:sum});}return true;}
let msReady=false,msBusy=false,msSig='';
function msTick(){if(!msReady||msBusy)return;msBusy=true;
  try{eqwCheck();msDue();const S=SECT.load();let ch=msInit(S);ch=msRoll(S)||ch;ch=msComplete(S)||ch;ch=duelWeek(S)||ch;if(S.duel?.net&&NET.st==='off')setTimeout(netSync,0);ch=mailSweep()||ch;if(ch)SECT.save();
    const sig=JSON.stringify([mailUnread(),msCount(),nextTodo()&&nextTodo().n]);if(ch||sig!==msSig){msSig=sig;msPaint();}}
  finally{msBusy=false;}}
/* 셈: fight(판 끝) · boss · send(협행·호위 보내기) · rc(모집) · arena */
function msHit(kind,n){if(n===undefined)n=1;if(!n)return;const S=SECT.load();msInit(S);msRoll(S);const M=S.ms;
  M.d.n[kind]=(M.d.n[kind]|0)+n;M.w.n[kind]=(M.w.n[kind]|0)+n;if(kind==='send')M.sent=1;msComplete(S);SECT.save();msPaint();}
function msBest(w){const S=SECT.load();msInit(S);if(w>(S.ms.best|0)){S.ms.best=w;SECT.save();}}

/* ===== 다음 할 일: 첫날 안내의 다음 단계 → 없으면 남은 일일 임무 하나 =====
   규칙: 「지금 누르면 실제로 되는 일」만 안내한다. 되는지는 화면의 버튼이 쓰는 함수(bState·asgCan·headBlock·qbCan·rcBlock·mailBlocked·fightBlock)로만 판단한다.
   공사·협행을 기다릴 때는 그 상태를, 재화가 모자란데 우편에 있으면 「우편 받기」를, 막힌 것은 건너뛴다 */
function goSect(k){if(!sectFounded()){lbMenuGo('Sect');return;}sectOpen();if(k&&$('#sectM').classList.contains('on')){sectSel=k;sectRender();}}
const todo=(id,n,go)=>({id,n,go});
const mailHas=k=>mailList().some(m=>mailLive(m)&&!mailBlocked(m)&&m.r[k]);
const msHas=k=>['d','w','st'].find(p=>(p==='st'?msStoryIds():msReadyIds(p)).some(id=>msPrize(p,id).r[k]));
function tdFight(id,n){const F=fighter();return F.k==='head'&&fightBlock(F.q)?null:todo(id,n,startGame);}
/* 은자가 모자랄 때: 우편 → 전투 */
const tdGold=id=>msHas('gold')?todo(id,'임무 보상 받기',()=>msOpen(msHas('gold'))):mailHas('gold')?todo(id,'우편 받기',mailOpen):tdFight(id,'전투로 은자 모으기');
const tdWait=(id,u)=>todo(id,BDEF[u.k].n+' 공사 중 · 남은 '+durTxt((u.until-SNOW())/1000),()=>goSect(u.k));
function tdBuild(id,k,n){if(!bShown(k))return null;const t=bState(k);
  if(t.st==='ok')return todo(id,n,()=>goSect(k));
  if(t.st==='busy')return tdWait(id,{k,until:t.until});
  if(t.st==='par')return tdWait(id,SECT.load().ups.slice().sort((a,b)=>a.until-b.until)[0]);
  return t.st==='gold'?tdGold(id):null;}
/* 일반 모집(무료·은자). 금자 모집은 권하지 않는다. guide = 은자를 모으는 길까지 안내 */
function tdRecruit(id,n,guide){if(!sectFounded()||!(SECT.load().lv.inn|0))return null;const w=rcBlock(false);
  if(!w)return todo(id,n,()=>{buildingView.inn='inn';goSect('inn');});
  if(w!=='은자 부족')return null;return guide||msHas('gold')?tdGold(id):mailHas('gold')?todo(id,'우편 받기',mailOpen):null;}
function tdSend(id,n){const S=SECT.load();if(!(S.lv.quest|0))return null;const M=gMapData(S);
  if(teamFree()>=0&&DISC.load().list.some(q=>!qbCan(q))){if(!teamData(S).some((_,i)=>i<gMapTeams()&&teamQs(i).length))return todo(id,'의사당 팀 편성',()=>goSect('quest'));
    if(M.sites.some(s=>!GMAP_K[s.k].solo&&!gMapBusy(M,s.id)&&[0,1,2].some(i=>i<gMapTeams()&&gMapParty(s,teamQs(i)).some(q=>gMapFit(q,s)))))return todo(id,n,gMapOpen);}
  return svCount().quest?todo(id,'임무 보상 받기',()=>goSect(null)):null;}
const STEP_TD={
  g1:id=>tdFight(id,'첫 전투 치르기'),
  g2:id=>sectFounded()?todo(id,'문파 창설',()=>lbMenuGo('Sect')):tdFight(id,'첫 전투 치르기'),
  g3:id=>{const S=SECT.load();if(!(S.lv.train|0))return tdBuild(id,'train','연무장 건설');
    const n=slotsOf('train','trn',S.lv.train|0),L=DISC.load().list;let i=0;while(i<n&&S.trn[i]!=null)i++;
    if(i<n&&L.some(q=>!asgCan(q,{t:'trn',b:'train',i})))return todo(id,'연무장에 수련생 배치',()=>goSect('train'));
    return svCount().quest?todo(id,'협행 보상 받기',()=>goSect(null)):L.length?null:tdRecruit(id,'제자 모집',true);},
  g4:id=>{const L=DISC.load().list;if(sectFounded()&&L.some(q=>!headBlock(q)))return todo(id,'장문인 임명',()=>{mwSel=null;mwOpen('pos');});
    return L.length?null:tdRecruit(id,'제자 모집',true);},
  g5:id=>tdBuild(id,'main','장문전 Lv3 올리기'),
  g6:id=>(SECT.load().lv.quest|0)?tdSend(id,'첫 협행 보내기')||(DISC.load().list.length?null:tdRecruit(id,'제자 모집',true)):tdBuild(id,'quest','의사당 건설')};
const DAY_TD={fight:(id,n)=>tdFight(id,n),send:(id,n)=>tdSend(id,n),rc:(id,n)=>tdRecruit(id,n,false)};
function nextTodo(){const S=SECT.load(),M=S.ms;if(!M)return null;const unfounded=S.ver===3&&!S.founded,s=STORY[0].steps.find(s=>!msGot(M,s.id));
  if(s){const t=unfounded&&s.id!=='g1'?STEP_TD.g2(s.id):STEP_TD[s.id](s.id);if(t)return t;}
  if(!M.d)return null;
  for(const x of msVisible('d')){if(M.d.done[x.k]||msFull('d',M.d,x)||!DAY_TD[x.k]||unfounded&&x.k!=='fight')continue;const t=DAY_TD[x.k]('d_'+x.k,x.n+' ('+Math.min(M.d.n[x.k]|0,x.need)+'/'+x.need+')');if(t)return t;}
  return null;}
/* 로비에 있는 동안 끝난 공사와 바뀐 게시판을 바로 반영 */
function msDue(){const S=SECT.load(),now=SNOW();if(S.ups.some(u=>u.until<=now)||sectFounded()&&(gMapData(S).at!==qbWin(now)||S.map.runs.some(r=>now>=r.until)))sectTick();}

/* ===== 화면 ===== */
function rwChips(r){const box=el_('span','msR');for(const [k,n,c] of RW)if(r[k]){const s=el_('span',null,n+' '+fmt(r[k])),i=el_('i');i.style.background=c;s.prepend(i);box.append(s);}for(const c of r.cards||[]){const s=el_('span',null,cardTxt(c)),i=el_('i');i.style.background='#e39bff';s.prepend(i);box.append(s);}for(const k in r.book||{}){const s=el_('span',null,bookTxt(k,r.book[k])),i=el_('i');i.style.background='#f0c75a';s.prepend(i);box.append(s);}
  if(r.item)box.append(el_('span',null,itName(r.item)+(r.item.n>1?' ×'+r.item.n:'')));
  for(const t of r.titles||[])box.append(el_('span','msTitle','칭호 「'+t+'」'));return box;}
function msScreen(id,label){const m=el_('section','screen modal msScr');m.id=id;m.setAttribute('aria-label',label);const body=el_('div','msWrap');m.append(body,el_('div','z-toast'));$('#stage').append(m);return body;}
const mlBody=msScreen('mlM','우편함'),msBody=msScreen('msM','임무');
function msHead(id,title,...right){const h=el_('div','msHead'),b=btn_('msBack','‹',()=>{show('#'+id,false);lobbyInfo();});b.setAttribute('aria-label','로비로');h.append(b,el_('h2',null,title),...right);return h;}
function mailRender(){if(!$('#mlM').classList.contains('on'))return;const old=mlBody.querySelector('.mlList'),y=old?old.scrollTop:0;mlBody.textContent='';
  const L=mailList().slice().reverse(),now=SNOW();L.sort((a,b)=>(a.got?1:0)-(b.got?1:0));
  const all=btn_('msGo mlAll','모두 받기',()=>{const n=mailTakeAll();mailRender();if(n)devToast('','우편 '+n+'통을 받았습니다'+(rcPending().length?' · 제자 카드는 객잔에서 영입하세요':''));});all.disabled=!L.some(m=>!m.got&&!mailBlocked(m));
  const list=el_('div','mlList');
  if(!L.length){const e=el_('div','mlEmpty'),im=el_('img');im.src=MSIC.mail;im.alt='';e.append(im,el_('p',null,'우편이 없습니다'));list.append(e);}
  for(const m of L){const [sn,ic]=MAIL_SRC[m.src]||MAIL_SRC.gift,row=el_('div','mlRow'+(m.got?' got':'')),src=el_('span','mlSrc'),im=el_('img');im.src=MSIC[ic];im.alt='';src.append(im,el_('small',null,sn));
    const mid=el_('div','mlMid'),days=Math.max(1,Math.ceil((m.exp-now)/DAY_MS)),why=m.got?'':mailBlocked(m),info=el_('small','mlDays'+(!m.got&&!mailKeep(m)&&days<=MAIL.warn?' warn':''),m.got?'받음':mailKeep(m)?'받을 때까지 보관':days+'일 남음');
    if(why)info.append(el_('em',null,' '+why));mid.append(el_('b',null,m.title),rwChips(m.r),info);
    const bt=m.got?btn_('msGo mlDel','삭제',()=>{mailDel(m.id);SND.sfx('sfx_click');mailRender();}):btn_('msGo','받기',()=>{mailTake(m.id);mailRender();if(m.r.cards)devToast('','제자 카드는 객잔에서 영입하세요');});bt.disabled=!!why;if(m.got)bt.setAttribute('aria-label',m.title+' 삭제');row.dataset.id=m.id;row.append(src,mid);if(m.run!=null&&(gMapData().log||[]).some(o=>o.id===m.run))row.append(btn_('msGo miMail','결과',()=>miOpen(m.run)));row.append(bt);list.append(row);}
  const nGot=L.filter(m=>m.got).length,clr=btn_('msGo mlDel mlClr','받은 우편 '+nGot+'통 모두 삭제',()=>{const n=mailDel(null);SND.sfx('sfx_click');mailRender();devToast('','받은 우편 '+n+'통을 지웠습니다');});
  mlBody.append(msHead('mlM','우편함 '+mailUnread(),all),...(mailFull()?[el_('p','mlFull','우편함이 가득합니다 · 받아 주세요')]:[]),list,...(nGot?[clr]:[]),el_('p','msFoot','보관 '+MAIL.keep+'일 · 최대 '+MAIL.max+'통 · 보상 우편은 수령까지 제한 없이 보관'));list.scrollTop=y;}
function mailOpen(){msReady=true;msTick();show('#mlM',true);mailRender();}
let msTab='d',msOpenCh=null;
const msAsk=(p,ids)=>{const {n,mail}=msClaim(p,ids);msRender();if(n)devToast('',(n>1?'보상 '+n+'개를 받았습니다':'보상을 받았습니다')+(mail?' · 행낭이 가득해 '+mail+'개는 우편으로':''));};
const msGet=(p,id,name)=>{const b=btn_('msGo msGet','완료',()=>msAsk(p,[id]));b.setAttribute('aria-label',name+' 보상 받기');return b;};
function msRow(x,box,p){const done=box.done[x.k],ready=!done&&msReadyIds(p).includes(x.k),n=Math.min(box.n[x.k]|0,x.need),row=el_('div','msRow'+(done?' done':ready?' ready':''));
  const a=el_('div','msTop');a.append(el_('b',null,x.n),el_('em',null,n+'/'+x.need));const b=el_('div','msSub');b.append(rwChips(x.r),el_('small',null,done?'받음 ✓':ready?'':'진행 중'));const t=el_('div','msTx');t.append(a,b);row.append(t);if(ready)row.append(msGet(p,x.k,x.n));return row;}
function msAtt(M,body){const today=M.att.last===M.day,cur=today?(M.att.n+6)%7:M.att.n%7,grid=el_('div','msCal');
  ATT7.forEach((r,i)=>{const got=i<cur,now=i===cur&&today,c=el_('div','msDay'+(got?' got':'')+(now?' today':'')+(r.geum?' gm':'')+(i===6?' wide':''));c.append(el_('b',null,(i+1)+'일'),rwChips(r),el_('small',null,got?'✓ 받음':now?'오늘 ✓':''));grid.append(c);});
  const p=el_('p','msNote','하루 첫 접속 때 출석이 찍히고 보상은 우편으로 옵니다. 여기서 바로 받아도 됩니다. 3일·7일째는 금자');body.append(grid,p);}
function msList(p,box,M,body){const vis=msVisible(p);for(const x of vis)body.append(msRow(x,box,p));
  const n=vis.filter(x=>box.done[x.k]||msFull(p,box,x)).length,all=msRow({k:'all',n:'모두 완료',need:vis.length,r:MS_DEF[p+'All']},{done:box.done,n:{all:n}},p);all.classList.add('all');body.append(all,el_('p','msNote',(p==='d'?'매일 0시':'월요일 0시')+'에 새로 시작합니다 · 그때까지 안 받은 보상은 우편으로 갑니다'));}
function msStory(M,body){if(msOpenCh===null){const got=msStoryIds(),c=STORY.find(c=>c.steps.some(s=>got.includes(s.id)))||STORY.find(c=>c.steps.some(s=>!M.st[s.id]));msOpenCh=c?c.k:'';}
  for(const c of STORY){const n=c.steps.filter(s=>msGot(M,s.id)).length,wait=c.steps.filter(s=>!M.st[s.id]&&msGot(M,s.id)).length,open=msOpenCh===c.k,h=btn_('msCh'+(open?' open':''),null,()=>{msOpenCh=open?'':c.k;msRender();});h.setAttribute('aria-expanded',String(open));
    h.append(el_('span',null,c.n+' '),el_('em',null,n+'/'+c.steps.length),...(wait?[el_('b','msWait','받을 보상 '+wait)]:[]),el_('i',null,open?'▴':'▾'));body.append(h);if(!open)continue;
    const cur=c.steps.find(s=>!msGot(M,s.id)),todo=nextTodo();
    c.steps.forEach((s,i)=>{const done=!!M.st[s.id],ready=!done&&msGot(M,s.id),isCur=s===cur,go=isCur&&c.k==='g'&&todo&&todo.id===s.id,row=go?btn_('msStep cur',null,()=>{show('#msM',false);todo.go();}):el_('div','msStep'+(done?' done':ready?' ready':isCur?' cur':' later'));
      row.append(el_('i',null,done?'✓':isCur?'▶':String(i+1)),el_('span',null,s.n+(go?' ›':'')),rwChips(s.r));if(ready)row.append(msGet('st',s.id,s.n));body.append(row);});}}
function msRender(){if(!$('#msM').classList.contains('on'))return;const S=SECT.load(),M=S.ms,old=msBody.querySelector('.msBodyIn'),y=old&&old.dataset.tab===msTab?old.scrollTop:0;msBody.textContent='';
  const tabs=el_('div','msTabs');tabs.setAttribute('role','tablist');
  for(const [k,n] of [['d','일일'],['w','주간'],['st','스토리']]){const b=btn_('msTab',n,()=>{msTab=k;SND.sfx('sfx_click');msRender();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(msTab===k));if(msCount(k))b.append(el_('i','newsDot'));tabs.append(b);}
  const body=el_('div','msBodyIn');body.dataset.tab=msTab;
  if(msTab==='st')msStory(M,body);else msList(msTab,msTab==='d'?M.d:M.w,M,body);
  const cols=el_('div','msCols');cols.append(tabs,body);const all=btn_('msGo','모두 받기',()=>msAsk(msTab,msTab==='st'?msStoryIds():msReadyIds(msTab)));all.disabled=!msCount(msTab);msBody.append(msHead('msM','임무',all),cols);body.scrollTop=y;}
function msOpen(tab){msReady=true;msTick();const t=['d','w','st'];msTab=t.includes(tab)?tab:msCount(msTab)?msTab:t.find(k=>msCount(k))||msTab;msOpenCh=null;show('#msM',true);msRender();msPaint();}

/* 로비: 아이콘의 빨간 점, 다음 할 일 줄 */
function msPaint(){const S=SECT.load(),M=S.ms,nums={Ms:msCount(),Mail:mailUnread(),Cal:newsCount()};
  for(const pre of ['l','p'])for(const id in nums){const b=$('#'+pre+'z'+id);if(!b)continue;let d=b.querySelector('.lbDot');if(!d){d=el_('i','lbDot');b.append(d);}d.hidden=!nums[id];d.textContent=nums[id]>99?'99+':nums[id];
    b.setAttribute('aria-label',id==='Ms'?'임무'+(nums[id]?', 받을 보상 '+nums[id]:''):id==='Cal'?'공지와 출석'+(nums[id]?', 새 소식 '+nums[id]:''):'우편'+(nums[id]?' '+nums[id]+'통':''));}
  const t=nextTodo();for(const id of ['#lzNext','#pzNext']){const b=$(id);if(!b)continue;b.hidden=!t;if(t){b.querySelector('span').textContent=t.n+' ›';b.setAttribute('aria-label','다음 할 일: '+t.n);}}}
(()=>{for(const pre of ['l','p']){const b=btn_('lbNext',null,()=>{const t=nextTodo();if(t){SND.sfx('sfx_click');t.go();}});b.id=pre+'zNext';b.hidden=true;b.append(el_('b',null,'다음 할 일'),el_('span'));
    if(pre==='l'){const lz=$('#lobby .lz');lz.insertBefore(b,lz.querySelector('.z-toast'));}else $('#pzWho').after(b);}
  const li=lobbyInfo;window.lobbyInfo=lobbyInfo=function(){li();if(msReady){msTick();msPaint();}};
  const fe=finishEnter;window.finishEnter=finishEnter=function(id,nick){msReady=false;fe(id,nick);msReady=true;msSig='';msTick();};
  setInterval(()=>{if(msReady&&state==='title'){msTick();}},1000);})();
