/* ---------- QA 훅 (?test=1 이면서 localhost 또는 테스트 서버일 때만) ---------- */
if(/[?&]test=1(&|$)/.test(location.search)&&(GH_DEV||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)))window.__t={
  get G(){return G},get P(){return P},get DISC(){return DISC},get SECT(){return SECT},get MUG(){return MUG},get MG(){return MG},
  get state(){return state},store,openLevelUp,choose,spawnEnemy,showOver,startGame,
  GH_DEV:()=>GH_DEV,
  get CS_DEF(){return CS_DEF},get SIM_DEF(){return SIM_DEF},get EX_DEF(){return EX_DEF},get MV_DEF(){return MV_DEF},get MAIN_OF(){return MAIN_OF},
  simBonus,csMods,pfRank,pfInfo,discMigrate,ghRestore1,fighter,sectFounded,jl,realm,maxHpOf,legacyMirror,newEq,
  setPf(qi,id,v){const d=DISC.load();d.list[qi].pf[id]=v;DISC.save();},setHead(qi){const d=DISC.load();DISC.setHead(d.list[qi].id);},
};
/* ---------- 테스트 서버 지원: 테스트 계정(검운)에 재화·무공·건물·제자 지급 ---------- */
if(GH_DEV){
  const DEV_ACC=['검운'];
  window.devGrant=function(){
    store.set('gh-gold','9999999');store.set('gh-geum','9999');store.set('gh-scroll','99999');store.set('gh-aexp','9999999');
    const L=MG.load();L.hwasan=L.hwasan.map(()=>MGMAX);L.dang=L.dang.map(()=>MGMAX);for(const k in MGNEW)L.unl[k]=1;MG.save();
    const D=DISC.load();for(const k in MUG)D.own[k]=1;
    const S=SECT.load();for(const k in BLD)S.b[k]=BLD[k].max;S.up=null;SECT.save();
    const cap=SECT.cap(),used=D.list.map(q=>q.n);let id=Math.max(0,...D.list.map(q=>q.id|0));
    for(const n of DNAMES){if(D.list.length>=cap)break;if(used.includes(n))continue;D.list.push({id:++id,n,lv:1,exp:0,eq:newEq('sword'),apt:'beom',pf:{},post:null,look:window.DYEK?{robe:DYEK.robe[id%7],hair:'blk'}:undefined,st:{hp:0,ng:0,wu:0},pt:0});}
    for(const q of D.list){const add=DMAXLV-q.lv;if(add>0){q.lv=DMAXLV;q.exp=0;}if(typeof STMAX!=="undefined")q.st={hp:STMAX.hp,ng:STMAX.ng,wu:STMAX.wu};}
    DISC.save();
    try{lobbyInfo();}catch(_){}
    try{devToast('','테스트 계정 지급 완료 · 은자·금자·비급 조각, 무공 전부, 건물 최대, 제자 Lv'+DMAXLV);}catch(_){}
  };
  const fe=finishEnter;
  window.finishEnter=finishEnter=function(id,nick){fe(id,nick);if(DEV_ACC.includes((id||'').trim()))setTimeout(devGrant,300);};
  setTimeout(()=>{if(DEV_ACC.includes(ACC.id))devGrant();},1500);
}
