/* ---------- 이웃 문파 약탈 (강호 지도 3단계, 사용자 2027-01-01, docs/GANGHO_MAP.md) ----------
   강호에 자리 잡은 문파 가운데 장문전 레벨 차이가 5 안인 곳을 친다. 서버에 연결되면 다른 유저도 보이고, 나머지는 대련의 임의 문파다.
   제자 셋을 보내 상대 관문의 방어 인원과 대련과 같은 전투를 한다. 결과는 떠날 때 정해지고 팀이 도착해야 보인다.
   이기면 상대 장원에 쌓인 생산량의 10%. 당한 성은 8시간 보호. 나를 약탈한 유저에게는 횟수를 쓰지 않고 한 번 되갚을 수 있다(3일 안).
   저장 = SECT.d.loot {day, n, hit:{}, revs:[], pend}. 서버 = docs/server/loot_dev.sql (테스트 서버 전용) */
const LOOT={open:10,user:20,day:3,near:5,share:.1,gate:.01,rev:3*864e5,sync:60000};
const LNET={st:'off',rows:[],shield:0,at:0};
const lootOn=()=>(SECT.load().lv.main|0)>=LOOT.open;
function lootData(S=SECT.load()){const L=S.loot||(S.loot={revs:[]}),t=duelDay();if(L.day!==t){L.day=t;L.n=0;L.hit={};}L.revs=(L.revs||[]).filter(r=>r.until>SNOW());return L;}
const lootUser=(lv=SECT.load().lv.main|0)=>lv>=LOOT.user;   // 다른 유저와 싸우는 것은 서로 장문전 Lv20부터 (사용자 2027-01-01)
const lootLeft=()=>Math.max(0,LOOT.day-(lootData().n|0));
const LOOT_M=['gold','herb','ore','hy'];
const lootTxt=(o,sign='+')=>[o.gold?'은자 '+sign+fmt(o.gold):'',...['herb','ore','hy'].map(m=>o[m]?MAT_N[m]+' '+sign+fmt(o[m]):'')].filter(Boolean).join(' · ');
/* 임의 문파 한 곳. 방어 인원은 고를 때 만든다 */
const lootBotLv=i=>Math.max(10,Math.min(BMAX,Math.round(duelBotLv(i)*.6)));
function lootBot(i){const at=duelBot('team',i).at;let n=0;for(let c=0;c<9;c++)if(at[c]&&++n>3)at[c]=null;const lv=lootBotLv(i),g=(b,m)=>Math.floor(lvv(b,m,lv)*PROD_H*LOOT.share);
  return{def_n:3,def_lv:duelBotLv(i),at,gain:{gold:g('bank','gold'),herb:g('herb','herb'),ore:g('mine','ore'),hy:g('mine','hy')}};}
/* 지도에 있는 문파 모두: 다른 유저와 임의 문파. 유저가 차지한 자리의 임의 문파는 빠진다 */
function lootRows(){const L=lootData(),me=gMapPick?-1:gwHome(),U=LNET.rows.filter(r=>r.lot!==me),used=new Set([me,...U.map(r=>r.lot)]),B=gwBots().map((lot,i)=>i&&!used.has(lot)?{key:'b'+i,bot:i,name:duelBotName(i),lv:lootBotLv(i),gate:lootBotLv(i),lot}:null).filter(Boolean);
  return[...U,...B].map(r=>({...r,spot:1000+r.lot,safe:!!L.hit[r.key]||!!r.away||Date.parse(r.shield||0)>SNOW()}));}
const lootLay=qs=>{const at=Array(9).fill(null);for(const q of qs){const c=(eqWeapon(q.eq)!=='dagger'?DUEL_FRONT:DUEL_BACK).find(c=>!at[c]);at[c]=q;}return at;};
/* 전투: 기록끼리 겨룬다. 관문 레벨 1마다 지키는 쪽의 생명력 +1% */
function lootFight(mine,def,gate,seed,bot){const rec={name:'',lv:1,at:def},foe=duelTeam(bot?rec:duelClean(rec),false);if(!foe.at.some(Boolean))return true;for(const u of foe.at)if(u)u.hp*=1+LOOT.gate*gate;return duelRun(duelNew(duelTeam(duelClean({name:'',lv:1,at:mine}),false),foe,seed)).win;}
const lootBusy=key=>gMapData().runs.some(r=>r.loot?.key===key&&!r.settled);
function lootBlock(row,qs){if(row.quell&&(!['evil','rogue'].includes(sideOf(row.name))||alignOf()==='evil'))return'마도 성향은 토벌할 수 없습니다';if(!lootOn())return BDEF.main.n+' Lv'+LOOT.open+'에 열립니다';if(!row.rev&&!lootLeft())return'오늘 약탈 횟수를 모두 썼습니다';if(!row.rev&&Math.abs(row.lv-(SECT.load().lv.main|0))>LOOT.near)return'장문전 레벨 차이가 '+LOOT.near+' 안인 문파만 칠 수 있습니다';if(row.safe)return'보호 중인 문파입니다';if(row.user&&!(lootUser()&&lootUser(row.lv||LOOT.user)))return'다른 유저와는 서로 '+BDEF.main.n+' Lv'+LOOT.user+'부터 싸웁니다';if(row.lv<LOOT.open)return'Lv'+LOOT.open+'이 안 된 문파는 칠 수 없습니다';if(lootBusy(row.key))return'이미 가고 있습니다';if(teamFree()<0)return'보낼 수 있는 팀이 없습니다';
  if(!qs.length||qs.length>GMAP_TEAM||qs.some(q=>!q||qbCan(q)))return'제자를 선택하세요';return'';}
let lootWait=false;
/* 출발. 성공하면 '' , 아니면 까닭 */
async function lootStart(row,ids,rnd=Math.random,t=null){sectTick();if((t=teamFree(t))<0)return'보낼 수 있는 팀이 없습니다';const qs=[...new Set(ids)].map(tsFind),why=lootBlock(row,qs);if(why)return why;if(lootWait)return'출발 준비 중입니다';
  const S=SECT.load(),M=gMapData(S),L=lootData(S),go=Math.round(gwMin(row.spot)*60/(1+missionEff(qs))),at=duelSnap('team',lootLay(qs));let win;if(row.bot)row={...lootBot(row.bot),...row};let gain=row.quell?{}:row.gain;
  if(row.user){lootWait=true;try{const j=await netCall('loot_start',{p_foe:row.user,p_at:at,p_sec:go,p_rev:row.rev||null});
      if(j.status!=='ok'){LNET.at=0;return{shield:'다른 약탈을 당해 보호 중인 문파입니다',gone:'더 이상 갈 수 없는 문파입니다',norev:'복수할 수 있는 기간이 지났습니다',limit:'오늘 서버 기록을 모두 썼습니다'}[j.status]||'이 팀은 보낼 수 없습니다';}
      win=lootFight(j.mine,j.def,j.gate|0,j.seed|0);gain=Object.fromEntries(LOOT_M.map(k=>[k,Math.max(0,Math.min(72000,j.gain?.[k]|0))]));L.pend={id:j.id,win};guardSync(S,0);SECT.save();
      try{const e=await netCall('loot_end',{p_id:j.id,p_win:win});delete L.pend;if(e.status==='ok')win=e.win;}catch(e){console.warn('loot end',e);}
    }catch(e){console.warn('loot start',e);LNET.st='err';return'서버에 연결되지 않았습니다';}finally{lootWait=false;}
  }else win=lootFight(at,row.at,row.gate,Math.floor(rnd()*2**31),true);
  const now=SNOW();if(row.rev)L.revs=L.revs.filter(r=>r.id!==row.rev);else L.n=(L.n|0)+1;if(win)L.hit[row.key]=1;
  M.runs.push({id:++M.seq,team:t,site:{id:'L'+row.key,k:'loot',g:0,spot:row.spot,name:row.name},loot:{key:row.key,gain,...(row.quell?{quell:1}:{})},qs:qs.map(q=>q.id),at:now,arr:now+go*1000,leave:now+go*1000+GMAP_ACT*1000,until:now+go*2000+GMAP_ACT*1000,fail:0,ok:win?1:0,rew:1});SECT.save();DISC.save();msHit('send');return'';}

/* ---------- 서버: 당한 기록 받기 → 내 문파 올리기 → 이웃 받기 ---------- */
function lootHit(S,x){const G_=gateData(S),name=netCut(x.name||'무명',12),at=Date.parse(x.at)||SNOW();if(!x.win){S.fame=(S.fame|0)+3;gateLog(S,{at,k:'loot',who:name,st:'win',gold:0,n:1});return;}
  const p=prodData(S),o={at,k:'loot',who:name,st:'lose',n:1,gold:Math.min(Math.floor(S.cash),Math.max(0,x.gain?.gold|0))};S.cash-=o.gold;for(const m of ['herb','ore','hy']){const v=Math.min(Math.floor(p[m]),Math.max(0,x.gain?.[m]|0));if(v){p[m]-=v;o[m]=v;}}
  gateLog(S,o);if(typeof x.id==='string'&&typeof x.user==='string')lootData(S).revs.push({id:x.id,user:netCut(x.user,8),name,until:at+LOOT.rev});}
/* 들어가고 싶은 자리: 고른 자리부터, 그다음 거기서 가까운 빈 자리 */
const lootWant=()=>{const [x,y]=gwLot(gwHome()),d=l=>Math.hypot(gwLot(l)[0]-x,gwLot(l)[1]-y);return[gwHome(),...gwFree().slice().sort((a,b)=>d(a)-d(b))].filter((l,i,a)=>a.indexOf(l)===i);};
/* 내 자리는 문파를 세운 때부터 올려 둔다. 약탈은 서로 장문전 Lv10 부터 */
async function lootSync(force){if(!duelNetOn()||!sectFounded()||!gwChosen()||LNET.leave||LNET.st==='load'||!force&&SNOW()-LNET.at<LOOT.sync)return;LNET.st='load';LNET.at=SNOW();
  try{sectTick();const S=SECT.load(),L=lootData(S);if(L.pend){await netCall('loot_end',{p_id:L.pend.id,p_win:L.pend.win});delete L.pend;SECT.save();}
    const g=await netCall('loot_log');if(g.status==='ok'&&g.rows?.length){for(const x of g.rows)lootHit(S,x);SECT.save();}
    const p=prodData(S),i=v=>Math.max(0,Math.floor(v)),up=()=>netCall('loot_put',{p_sect:netCut(S.name||'',12),p_lots:lootWant(),p_lv:Math.max(1,S.lv.main|0),p_gate:gateLv(),p_def:duelSnap('team',lootLay(gateTeam())),p_stock:{gold:i(S.cash),herb:i(p.herb),ore:i(p.ore),hy:i(p.hy)},p_rate:{gold:i(bankRate()),herb:i(prodRate('herb')),ore:i(prodRate('ore')),hy:i(prodRate('hy'))}});
    let put=await up();if(put.status==='sealed'){const M=gMapData(S);if(M.claim&&(await netCall('loot_move',{p_lot:gwHome(S)})).status==='ok')put=await up();else{sealOn(S);return;}}
    if(put.status!=='ok')throw Error(put.status);delete gMapData(S).sealed;
    const M0=gMapData(S);if(M0.claim){if(Number.isInteger(put.lot)&&put.lot!==gwHome(S)&&(await netCall('loot_move',{p_lot:gwHome(S)})).status==='ok')put.lot=gwHome(S);delete M0.claim;SECT.save();}   // 새로 고른 자리: 서버에 옛 자리가 남아 있으면 그리로 옮긴다
    if(Number.isInteger(put.lot)&&put.lot!==gwHome(S)){const M=gMapData(S);M.lot=put.lot;M.free=1;SECT.save();devToast('','먼저 들어선 문파가 있어 가까운 빈자리로 옮겼습니다. 지도에서 한 번 무료로 다시 고를 수 있습니다');}
    const j=await netCall('loot_map');if(j.status!=='ok')throw Error(j.status);LNET.shield=Date.parse(j.shield||0)||0;
    LNET.rows=(j.rows||[]).filter(r=>Number.isInteger(r.lot)&&r.lot>=0&&r.lot<GW_LOTS).slice(0,700).map(r=>({lot:r.lot,key:'u'+netCut(r.user,8),user:netCut(r.user,8),name:netCut(r.name,12),lv:Math.max(1,Math.min(BMAX,r.lv|0)),gate:r.gate|0,def_n:r.def_n|0,def_lv:r.def_lv|0,shield:r.shield,away:!!r.away}));LNET.st='ok';guardSync(S,Date.parse(j.pass||0)||0);}
  catch(e){console.warn('loot server',e);LNET.st='err';LNET.rows=[];}
  if(gMapOn())gMapRender();gMapBadge();}

/* 문파를 세우기 전에도 다른 유저의 자리를 보여 준다 */
async function lootLots(force){if(!duelNetOn()||LNET.st==='ok'&&!force)return;try{const j=await netRpc('loot_lots',{});if(j.status!=='ok')return;LNET.rows=(j.rows||[]).filter(r=>Number.isInteger(r.lot)&&r.lot>=0&&r.lot<GW_LOTS&&!(sectFounded()&&r.lot===gMapData().lot)).slice(0,700).map(r=>({lot:r.lot,key:'x'+r.lot,user:'?',name:netCut(r.name,12),lv:Math.max(1,Math.min(BMAX,r.lv|0)),gate:0,def_n:0,def_lv:0}));LNET.at=0;}catch(e){console.warn('loot lots',e);}}

/* ---------- 지도 화면 조각 ---------- */
/* 이웃 성 단추 */
function lootSites(land){for(const r of lootRows()){if(gwRegOf(r.lot)!==gwV.reg)continue;const art=r.bot&&GW_SECT[r.bot-1]?.[4],b=btn_('mapAt mapSect'+(gMapSel===r.key?' on':''),null,()=>{gMapSel=gMapSel===r.key?null:r.key;SND.sfx('sfx_click');gMapRender();}),im=el_('img');b.dataset.spot=r.spot;b.dataset.key=r.key;im.src=gMapImg(art?'x-'+art:'sect'+gMapStage(r.lv));if(r.bot&&r.bot<=GW_SECT.length)b.classList.add('top');im.alt='';im.loading='lazy';b.append(im,el_('b',null,r.name+' Lv'+r.lv));if(r.user)b.classList.add('user');if(r.safe||lootBusy(r.key))b.append(el_('em',null,lootBusy(r.key)?'출정 중':'보호'));gMapPlace(b,r.spot,[104,118,132,146][gMapStage(r.lv)-1]*(art?1.3:1));b.setAttribute('aria-label','문파 '+r.name+' Lv'+r.lv);land.append(b);}}
/* 고른 이웃: 이웃이면 줄, 복수면 복수 줄 */
const lootSel=()=>{const s=gMapSel;if(typeof s!=='string')return null;if(s.startsWith('r:')){const r=lootData().revs.find(r=>'r:'+r.id===s);if(!r)return null;const x=lootRows().find(x=>x.user===r.user);return{...x,key:'u'+r.user,user:r.user,name:r.name,rev:r.id,spot:x?.spot??1000+gwBots()[1]};}const r=lootRows().find(r=>r.key===s);return r?r.bot?{...lootBot(r.bot),...r}:r:null;};
function lootPane(P_,r){const c=el_('div','mapCard'),h=el_('b',null,(r.rev?'복수 · ':'')+r.name+' ');h.append(el_('small',null,r.lv?'Lv'+r.lv+' · 방어 '+r.def_n+'명'+(r.def_n?' (평균 Lv'+r.def_lv+')':'')+' · 관문 Lv'+r.gate+(r.user?' · 다른 유저':''):'다른 유저'));const side=sideOf(r.name),al=alignLoot(r.name);if(side)h.append(el_('small','side '+side,' · '+SIDE_N[side]));if(side&&!r.rev){h.append(el_('small',null,' · 우호도 '+amityOf(r.name)));c.append(h);sectTabs(c,r,gMapRender);if(sectAct==='trade'){tradePane(c,r);c.append(btn_('svBtn mapX','닫기',()=>{gMapSel=null;gMapRender();}));P_.append(c);return;}if(sectAct==='quell')r={...r,quell:1};}
  if(r.quell)c.append(...(h.parentNode?[]:[h]),el_('p','sd','이기면 무공 조각 '+TRADE.quell+' · 명성 · 성향 정 쪽으로 '+ALIGN.lair+' · 자원 없음 · 우호도 '+TRADE.hate+' · 약탈 횟수를 함께 씁니다'));else c.append(...(h.parentNode?[]:[h]),el_('p','sd','이기면 '+(side?'무공 조각 '+TRADE.loot+' · ':'')+(r.gain?lootTxt(r.gain):'장원에 쌓인 생산량의 10%')+(r.rev?' · 횟수를 쓰지 않습니다':'')+(al?' · 성향 마 쪽으로 '+-al:' · 성향 변화 없음')));
  if(r.user&&guardOn())c.append(el_('p','sd lootWhy','보호패를 쓰는 중입니다. 다른 유저를 약탈하면 보호가 풀립니다'));
  const block=lootBlock(r,[]);   // 팀을 고르기 전에 막히는 까닭
  if(block&&block!=='제자를 선택하세요')c.append(el_('p','sd lootWhy',block));
  teamRows(c,qs=>{const p=qs.filter(q=>!qbCan(q)),why=lootBlock(r,p);return{ids:p.map(q=>q.id),why:why==='제자를 선택하세요'?'갈 수 있는 제자가 없습니다':why,txt:'왕복 '+durTxt(gwMin(r.spot)*120/(1+missionEff(p))+GMAP_ACT)+' · 떠나면 되돌릴 수 없음'};},
    async(ids,t,b)=>{b.disabled=true;const why=await lootStart(r,ids,Math.random,t);if(why){devToast('',why);lootSync();}else{SND.sfx('sfx_click');devToast('',r.name+'(으)로 출발');gMapSel=null;gMapList=false;const g=gMapData().runs.find(g=>g.loot&&g.site.id==='L'+r.key);if(g){gMapFind(g);lobbyInfo();return;}}gMapRender();lobbyInfo();});
  c.append(btn_('svBtn mapX','닫기',()=>{gMapSel=null;gMapRender();}));P_.append(c);}
function lootCards(P_){if(!lootOn()){if(gMapList)P_.append(el_('p','sd','다른 문파 약탈은 '+BDEF.main.n+' Lv'+LOOT.open+'에 열립니다.'));return;}for(const r of lootData().revs){const c=el_('div','mapCard lootRev'),b=el_('b',null,r.name+'에게 되갚기 ');b.append(el_('small',null,'한 번 · '+durTxt((r.until-SNOW())/1000)+' 남음'));c.append(b,btn_('svBtn red','복수하러 가기',()=>{gMapSel='r:'+r.id;gMapRender();{const s=lootSel();if(s)gwGo(...gwXY(s.spot));}}));P_.append(c);}
  if(gMapList)P_.append(el_('p','sd','다른 문파 약탈 · 오늘 '+lootLeft()+'/'+LOOT.day+'번 남음'+(LNET.shield>SNOW()?' · 우리 문파 보호 중 (남은 '+durTxt((LNET.shield-SNOW())/1000)+')':'')+(duelNetOn()&&LNET.st==='err'?' · 서버에 연결되지 않아 임의 문파만 보입니다':'')));}
