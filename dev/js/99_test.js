/* ---------- 돈 흐름 검증 기록 (ECONOMY §8-3). 테스트 서버에서만, 이 기기에만 남긴다(ghdev-rlog). 운영에서는 아무것도 하지 않음 ---------- */
const RL_KEY='gh-rlog',RL_DAYS=60,RL_RUNS=500;
const rlDay=()=>new Date(SNOW()+9*3600000).toISOString().slice(0,10);
function rlLoad(){let d=null;try{d=JSON.parse(store.get(RL_KEY)||'null');}catch(_){}return d||{runs:[],day:{}};}
function rlSave(d){const k=Object.keys(d.day).sort();while(k.length>RL_DAYS)delete d.day[k.shift()];d.runs=d.runs.slice(-RL_RUNS);store.set(RL_KEY,JSON.stringify(d));}
function rlGold(src,n){if(!GH_DEV||!n)return;const d=rlLoad(),x=d.day[rlDay()]||(d.day[rlDay()]={in:{},out:{}}),o=n>0?x.in:x.out;o[src]=(o[src]||0)+Math.abs(n);rlSave(d);}
function rlRun(rec,pay,pf){if(!GH_DEV)return;const d=rlLoad(),F=fighter();
  d.runs.push({at:new Date(SNOW()).toISOString(),map:WM.id,grade:G.grade,wave:G.wave,dead:G.wave,kills:rec.kills,gold:pay.gold,frag:pay.frag,xp:pay.xp,pf:+(+pf).toFixed(3),spd:gameSpd,real:Math.round((performance.now()-(G.rt0||performance.now()))/1000),game:Math.floor(G.t),who:F.k==='hero'?F.s:(F.g?'호법 ':'장문인 ')+F.q.lv});rlSave(d);}
/* ---------- QA 훅 (?test=1 이면서 localhost 또는 테스트 서버일 때만) ---------- */
if(/[?&]test=1(&|$)/.test(location.search)&&(GH_DEV||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)))window.__t={
  get G(){return G},get P(){return P},get DISC(){return DISC},get SECT(){return SECT},get MUG(){return MUG},get MG(){return MG},
  get state(){return state},store,openLevelUp,choose,spawnEnemy,showOver,startGame,
  mwCodex,mainArtState,mainArtSlot,slotGrid,slotCands,eqWith,slotId,SETS,SECRET,setOf,EXTRA_CS,
  pyoData,pyoGold,qbData,teamData,teamSet,teamAuto,wkAuto,teamRun,gMapData,fitWeapon,
  waveKind,waveSeconds,combatProfile,score,runPay,runEnd,
  drawDiscPortrait,dyeCanvas,buildDiscSpr,PSPR,passetsP,HAIR_STYLES,ROBE_STYLES,DYE,lookUI,
  unlockLv,officerEff,PERSONALITY,
  trainBonus,sectTick2,
  study,mupOf,mupStart,mupClaim,mupRush,mupRate,mupHours,mupDone,studyLevel,studyOptions,studyPanel,finishStudies,studyRush,studyCost,
  rcDecide,rcPending,offerCards,
  procedureStart,procedureList,procedureFinish,procedurePrice,fightBlock,
  bankRate,qbMul,workFactor,mentorBonus,caveHours,sectTick,
  mapDrops,mapOpen,mailList,mailSweep,
  duelBot,duelTeam,duelNext,duelAtRank,duelWeek,duelBotLv,duelBotName,duelRanks,
  get RNET(){return RNET},raidSync,raidMine,raidRun:duelRun,raidNew,raidPlay,raidData,raidBeast,raidScore,raidTier,raidTargets,raidLeft,raidOpen,raidEl,RAID,RAID_B,
  duelSnap,duelClean,netSync,NET,
  duelPlay,duelNew,duelRun,duelStat,duelPower,duelFoe,duelData,duelAt,duelPut,duelAuto,duelBlock,duelLeft,duelOpen,duelHp,duelForm,duelLine,DUEL_FORM,DUEL,
  startWave,kill,update,showOver,ldRecalc,CSF,huntOpen,bodyElix,eqOpenIds,
  assetAudit(){
    const rows=[];
    for(const [id,m] of Object.entries(MUG)){
      const path=SKI[icOf(id)]||'';
      rows.push([id,m.n,m.k||m.t,icOf(id),path.startsWith('data:')?'Canvas':path]);
    }
    for(const [id,m] of Object.entries(CSM))rows.push([id,m.n,'item',id,ITIC[id]]);
    for(const [id,name] of Object.entries({...LIFE_DEF,...Object.fromEntries(Object.entries(TAL_DEF).map(([k,m])=>[k,m.n]))}))
      rows.push([id,name,'trait',id,'']);
    return rows;
  },
  uiTest(k){
    const S=SECT.load(),D=DISC.load();
    S.founded=true;S.lv.main=30;
    if(k==='member'){
      show('#sectM',false);mwSel={k:'q',id:D.list.find(q=>q.lv===50).id};mwOpen('st');return;
    }
    if(k==='close'){show('#sectM',false);show('#mwM',false);return;}
    show('#mwM',false);show('#sectM',true);S.lv[k]=30;sectSel=k;sectRender();
  },
  GH_DEV:()=>GH_DEV,
  natureBonus,get CS_DEF(){return CS_DEF},get SIM_DEF(){return SIM_DEF},get EX_DEF(){return EX_DEF},get MV_DEF(){return MV_DEF},get MAIN_OF(){return MAIN_OF},
  lootRows,lootStart,lootData,lootSync,lootFight,LNET,gateData,gateTick,gatePlan,gateRate,gateSet,gateTeam,gMapData,gMapTick,gMapStart,gMapClaim,gMapRecall,gMapPos,gMapOpen,gMapFail,gMapStage,svCollect,svResend,svCanResend,tsDo,tsBlock,tsMasterWhy,tsPupilWhy,tsGk,tsSkills,eldData,eldN,elderFx,eldVal,eldPower,eldWait,eldCan,armData,eqVal,eqName,eqRoll,eqpFx,eqDismantleLow,armStart,armClaim,armBlock,armOdds,craftOdds,armSec,armCap,armSlots,enhDo,enhBlock,enhRate,enhList,prodData,prodRate,prodHarvest,estateHarvest,workLv,prodTick,prodReady,qiConfirm,qiInit,qiTick,qiCap,qiRate,qiNeed,qiClash,qiItem,qiUse,eqSave,eqBlock,brewBlock,pillMake,pillBlock,danOdds,elixData,gkLeft,qbClaim,libCut,libTotal,missionEff,pyoClaim,pyoGold,pyoData,asgSet,asgCan,rlmOf,capLv,canBreak,brkRate,brkTry,caveStart,caveClaim,caveCancel,discMig2c,discGain,injure,healOne,healAll,injMs,brewStart,brewClaim,brewSec,useCons,consReturn,ldSet,bagAdd,bagGive,bagOf,bagTake,bagCount,bagExpand,eqpSet,eqpOff,eqDismantle,eqSell,eqpFx,bagOpen,mailSend,mailTake,simBonus,csMods,pfRank,pfInfo,discMigrate,ghRestore1,ghRestore2,sectMig3,discMig2b,sectSync,bFinish,bdCost,bdTime,bdLock,lvv,slotsOf,dormCap,rollJl,rollLife,workRush,rushCost,qbData,cave2,conflictOf,caveEvolve,recordTraining,brkBlock,gkAdd,guardBlock,advanceTalent,talentBook,combatNames,tsTalents,normalTalents,brkAsk,mwTraits,slotOpen,lifeSlots,talents,rcGodk,rcPaidRates,rcNew,rollDisc,rollTal,talOut,pfMul,pfAdd,talFx,jlUp,asgDrop,pfSrcOpen,mwExpel,fdOpen,mainWpnAdj,rcDo,rcBlock,mythTal,bState,bStart,bRush,bShown,unlockSeen,svCollect,nextGoal,rcRates,rcCost,rcRoll,rcState,asgCan,asgSet,asgGet,asgRole,asgAuto,asgRank,dangEff,prodMul,headEl,TAL_DEF,LIFE_DEF,durTxt,dneed,BUILD_PAR,RUSH_GEUM,fighter,sectFounded,jl,realm,maxHpOf,legacyMirror,newEq,
  setPf(qi,id,v){const d=DISC.load();d.list[qi].pf[id]=v;DISC.save();},setHead(qi){const d=DISC.load();DISC.setHead(d.list[qi].id);},
};
/* ---------- 테스트 서버 지원: 모든 계정에 재화(금자·은자·비급 조각)만 채움. 건물·제자·무공은 주지 않는다 (ANSWERS 19:44) ---------- */
if(GH_DEV){
  const DEV_ACC=['검운'],DEV_FILL={'gh-geum':9999,'gh-gold':9999999,'gh-scroll':9999};   // DEV_ACC = 설정 창(처음부터·기록)을 쓰는 계정
  window.devGrant=function(){let n=0;for(const k in DEV_FILL)if((+store.get(k)||0)<DEV_FILL[k]){store.set(k,String(DEV_FILL[k]));n++;}
    if(n)try{lobbyInfo();devToast('','테스트 서버 · 금자·은자·비급 조각을 채웠습니다');}catch(_){}};
  /* 문파·제자만 지우고 창설 창부터 다시 (계정 경험치·무공은 유지, 재화는 채움). 지우기 전 사본을 남긴다 */
  window.devReset=function(){sectLeave();
    for(const [name,key] of [['reset-sect2','gh-sect2'],['reset-mg2','gh-mg2']]){const raw=store.get(key);if(raw!=null)store.set(sectBak(name),raw);}
    store.del('gh-sect2');store.del('gh-mg2');SECT.d=null;DISC.d=null;
    SECT.load();SECT.save();DISC.load();DISC.save();devGrant();};
  /* [처음부터]: 이 기기의 테스트 저장(ghdev-)을 모두 지우고 새로 연다. 운영 저장(gh-)은 건드리지 않는다. 다시 들어오면 새 계정 + 테스트 지급 */
  window.devWipe=async function(){await sectLeave();store.set=()=>{};   // 새로 열리기 전에 다시 저장되지 않게
    try{Object.keys(localStorage).filter(k=>k.startsWith(SAVE_PRE)).forEach(k=>localStorage.removeItem(k));}catch(_){}location.reload();};
  /* 테스트 서버 전용 육성 도구 (사용자 12/31). 자질·재능·장비·장착과 주화입마·부상은 바꾸지 않는다 */
  window.devMaxDisc=function(list=DISC.load().list){
    sectTick();for(const q of list){q.lv=DMAXLV;q.exp=0;q.rlm=REALM.length-1;
      const top=PF_TIER[q.apt||'beom'].at(-1);q.pf=q.pf||{};for(const id in MUG)q.pf[id]=Math.max(q.pf[id]||0,top);
      const v=qiTick(q);v.years=Math.max(v.years,qiCap(q));}
    DISC.save();SECT.save();return list.length;};
  window.devOpenArts=function(){
    const S=SECT.load(),D=DISC.load(),ids=[...libGroups().flatMap(groupSkills),...Object.keys(SECRET),'aura'].filter(id=>MUG[id]);
    for(const j of studyJobs(S))addScroll(j.amount);S.studies=[];   // 연구 중이던 것은 조각을 돌려준다
    let n=0;for(const id of ids){if(!DISC.own(id))n++;const ref=MUG[id].ref;if(ref)MG.load().unl[ref]=1;D.own[id]=1;}
    MG.save();DISC.save();SECT.save();return n;};
  window.devMaxStudy=function(){const D=DISC.load(),S=SECT.load(),max=LIB_TUNE.cost.length,u=mupOf(S);let n=0;if(u.job)addScroll(u.job.amount);u.job=null;u.bad={};SECT.save();D.study=D.study||{};for(const k of libGroups())if((D.study[k]||0)<max){D.study[k]=max;n++;}DISC.save();return n;};
  /* 화면마다 있던 테스트 단추를 설정 한곳에 모았다 (사용자 2027-01-02) */
  window.DEV_TOOLS={
    count:['도전 횟수 모두 채우기 (대련·레이드·천마)',()=>{raidData().n=0;duelData().n=0;cmData().n=0;}],
    open:['정예·천마 단계 모두 열기',()=>{const d=efData();d.open=1;for(const k in EF)d.st[k]=EF_SET.st.length;{const c=cmData();for(const k of CM.order)c.op[k]=CM.st.length;}}],
    raid:['다음 신수로 바꾸기',()=>{RAID.order.push(RAID.order.shift());raidBadge();}],
    mat:['강화 재료·은자·무훈 코인 받기',()=>{const m=bagOf().mat;m.ore+=1000;m.hy+=50;m.jung+=40;coinOf().n+=300;store.set('gh-gold',String(ACC.gold+150000));}],
    storm:['뇌우의 밤 열기 (오늘)',()=>{const d=stormData();d.test=msDates().day;d.n=0;}],
    guard:['보호패·이동패 받기',()=>{for(const k of ['guard8','guard24','movepass'])bagAdd({t:'cs',k,x:0,n:1});}],
    shop:['상점 물건 다시 채우기',()=>{shopData().b={};}]};
  window.devTool=k=>{DEV_TOOLS[k][1]();SECT.save();lobbyInfo();};
  // 승급은 테스트 서버 공통. 초기화와 기록 기능은 기존 계정 제한을 유지한다.
  window.devSettings=function(){
    let m=$('#setM');if(!m){m=el_('section','screen modal');m.id='setM';m.setAttribute('aria-label','테스트 설정');$('#stage').append(m);}
    const card=el_('div','card infoC'),close=()=>show('#setM',false);
    card.style.cssText='max-height:calc(100% - 16px);overflow-y:auto';   // 낮은 가로 화면(568×320)에서도 [닫기]까지 닿게
    const ask=()=>{card.textContent='';card.append(el_('p',null,'문파·제자를 지우고 처음부터 시작합니다. 되돌릴 사본은 이 기기에 남습니다.'),
      btn_('sbtn gold','지우고 처음부터',()=>{close();devReset();}),btn_('sbtn sub','취소',close));};
    const wipe=(msg,label,next)=>()=>{card.textContent='';card.append(el_('p',null,msg),btn_('sbtn gold',label,next),btn_('sbtn sub','취소',close));};
    const wipe2=wipe('정말 지울까요? 되돌릴 수 없습니다.','모두 지우기',devWipe),
      wipe1=wipe('이 기기의 테스트 저장(계정·문파·제자·무공·재화·플레이 기록)을 모두 지우고 새 계정으로 시작합니다.','계속',wipe2);
    const maxBuilt=()=>{
      sectTick();
      const S=SECT.load(),keys=BKEYS.filter(k=>S.lv[k]>0&&S.lv[k]<BMAX);
      if(!keys.length){devToast('','승급할 건물이 없습니다');return;}
      card.textContent='';
      card.append(el_('p',null,'건설된 건물 '+keys.length+'곳을 무료로 Lv.'+BMAX+'까지 올릴까요?'),
        el_('p','dlgSmall','진행 중인 승급은 완료됩니다. 미건설 건물과 신규 공사는 유지됩니다.'),
        btn_('sbtn gold','최대 레벨 적용',()=>{
          const targets=keys.filter(k=>S.lv[k]>0&&S.lv[k]<BMAX);
          S.ups=S.ups.filter(u=>!targets.includes(u.k));
          for(const k of targets)S.lv[k]=BMAX;
          sectMirror(S);SECT.save();close();lobbyInfo();
          devToast('',targets.length+'곳 Lv.'+BMAX+' 승급 완료');
        }),btn_('sbtn sub','취소',()=>devSettings()));
    };
    const maxDisc=()=>{const L=DISC.load().list;if(!L.length){devToast('','제자가 없습니다');return;}
      const ok=list=>{const n=devMaxDisc(list);SND.sfx('sfx_level_up');close();lobbyInfo();devToast('',(n===1?list[0].n:'제자 '+n+'명')+' 최대 육성 완료');};
      card.textContent='';card.append(el_('p',null,'누구를 최대로 키울까요?'),el_('p','dlgSmall','Lv.'+DMAXLV+' · '+REALM.at(-1)[1]+' · 모든 무공 숙련 S · 내공 '+QI_LIMIT.at(-1)+'년. 되돌릴 수 없습니다.'),btn_('sbtn gold','제자 모두 ('+L.length+'명)',()=>ok(L)));
      for(const q of L)card.append(btn_('sbtn',q.n+' · Lv.'+q.lv+' · '+realm(q)[1],()=>ok([q])));
      card.append(btn_('sbtn sub','취소',()=>devSettings()));card.scrollTop=0;};
    const mode=()=>{card.textContent='';card.append(el_('p',null,GH_LIVE?'테스트 규칙으로 돌아갈까요?':'본섭과 똑같이 해 볼까요?'),el_('p','dlgSmall',GH_LIVE?'본섭 규칙으로 하던 문파는 그대로 남고, 테스트 문파로 돌아갑니다.':'경험치·드랍 100배, 높은 모집 확률, 재화 지급, 테스트 도구가 모두 꺼집니다. 본섭에 처음 들어온 사람처럼 새 문파로 시작하고, 지금 테스트 문파는 그대로 남아 언제든 돌아올 수 있습니다.'),btn_('sbtn gold',GH_LIVE?'테스트 규칙으로':'본섭 규칙으로 시작',()=>liveMode(!GH_LIVE)),btn_('sbtn sub','취소',()=>devSettings()));};
    if(GH_LIVE){card.append(el_('p',null,'설정'),setSound(),el_('p','dlgSmall','지금 본섭과 같은 규칙입니다. 대련·레이드 순위는 테스트 서버의 것을 씁니다.'),btn_('sbtn gold','테스트 규칙으로 돌아가기',mode),btn_('sbtn','본섭 규칙으로 처음부터',wipe('본섭 규칙으로 하던 문파와 제자를 모두 지우고 새로 시작합니다. 테스트 문파는 지우지 않습니다.','지우고 처음부터',devWipe)),accDelBtn(card,close),btn_('sbtn sub','닫기',close));m.textContent='';m.append(card);show('#setM',true);return true;}
    card.append(el_('p',null,'설정'),setSound(),btn_('sbtn gold','본섭과 똑같이 하기',mode),el_('p','dlgSmall','테스트 서버 도구'),btn_('sbtn gold','건설된 건물 최대 레벨',maxBuilt),btn_('sbtn gold','제자 최대 육성',maxDisc),
      btn_('sbtn gold','무공 전체 개방',()=>{const n=devOpenArts();close();lobbyInfo();devToast('',n?'무공 '+n+'개 개방':'이미 모두 열려 있습니다');}),
      btn_('sbtn gold','무공 강화 모두 최대',()=>{const n=devMaxStudy();close();lobbyInfo();devToast('',n?'무공 '+n+'종 강화 최대':'이미 모두 최대입니다');}));
    for(const k in DEV_TOOLS)card.append(btn_('sbtn',DEV_TOOLS[k][0],()=>{devTool(k);SND.sfx('sfx_click');devToast('',DEV_TOOLS[k][0]+' · 완료');}));
    if(DEV_ACC.includes(ACC.id))card.append(btn_('sbtn','처음부터',wipe1),btn_('sbtn','문파 처음부터',ask),
      btn_('sbtn gold','재화 채우기',()=>{close();devGrant();}),
      btn_('sbtn','플레이 기록 복사',()=>{const t=JSON.stringify(rlLoad()),ok=()=>devToast('','플레이 기록을 복사했습니다 · 판 '+rlLoad().runs.length+'개'),manual=()=>{card.textContent='';const a=el_('textarea');a.readOnly=true;a.value=t;a.style.cssText='width:100%;height:200px';card.append(el_('p',null,'아래 글을 모두 골라 복사하세요'),a,btn_('sbtn sub','닫기',close));a.focus();a.select();};
        try{navigator.clipboard.writeText(t).then(ok,manual);}catch(_){manual();}}),
      btn_('sbtn sub','기록 지우기',()=>{store.del(RL_KEY);devToast('','플레이 기록을 지웠습니다');}));
    card.append(accDelBtn(card,close),btn_('sbtn sub','닫기',close));
    m.textContent='';m.append(card);show('#setM',true);return true;};
  const fe=finishEnter;
  window.finishEnter=finishEnter=function(id,nick){fe(id,nick);if(DEV_RULE)devGrant();};
}
