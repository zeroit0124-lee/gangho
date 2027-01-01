/* ---------- 강호 지도 1단계 (사용자 2027-01-01): 지도에 우리 문파가 보이고, 둘레에 생긴 농지·철광·산적·마적에 제자 셋까지 팀을 보낸다 ----------
   팀은 가는 길 → 일 → 오는 길을 모두 거쳐야 돌아온다. 저장은 SECT.d.map = {at, seq, sites:[{id,k,g,spot,occ,born}], runs:[{id,site,qs,at,arr,leave,until,fail,ok,rew}]}.
   의사당의 협행과 호위도 여기에 장소로 생긴다(ms, 사용자 2027-01-01). 보내는 사람은 의사당에서 짠 두 팀이다(47_team).
   run.team = 팀 번호, run.solo = 혼자 가는 마음 수행(팀을 쓰지 않음). 수치는 임시값: docs/GANGHO_MAP.md */
const GMAP_K={farm:{n:'산지',act:'채집',mat:'herb',w:22,im:'act-farm',c:'채집'},vill:{n:'마을',act:'채집',w:16,im:'farm',c:'채집'},mine:{n:'광산',act:'채굴',mat:'ore',w:20,c:'채집'},
  ruin:{n:'옛 유적',act:'탐색',w:8,h:2,sp:1,im:'act-zen',c:'특수'},trade:{n:'문파',act:'교류',w:0,h:2,c:'교류'},
  band:{n:'산채',who:'산적',foe:1,w:30,c:'토벌'},horse:{n:'마적 야영지',who:'마적',foe:1,w:15,min:1,c:'토벌'},loot:{n:'이웃 문파',foe:1,w:0},
  /* 의사당 임무: ms = 임무, h = 그곳에서 걸리는 시간, esc = 모두 경지를 채워야 하는 호위, solo = 혼자 */
  cult:{n:'마교 은신처',act:'잠입',win:'잠입',ms:1,foe:1,h:4,im:'cult',c:'특수'},bounty:{n:'수배범 소굴',act:'추격',win:'검거',ms:1,foe:1,h:3,im:'bounty',c:'토벌'},heart:{n:'마음 수행 암자',act:'수행',ms:1,solo:1,h:2,im:'heart',c:'특수'},
  near:{n:'근거리 호위',act:'호위',ms:1,esc:1,h:.5,im:'escort',c:'임무'},mid:{n:'중거리 호위',act:'호위',ms:1,esc:1,h:2,im:'escort',c:'임무'},far:{n:'원거리 호송',act:'호위',ms:1,esc:1,h:6,im:'escort',c:'임무'}};
/* 난이도 g(0~3) = 필요 경지. need = 그 경지의 첫 레벨 */
const GMAP_G={need:[1,11,21,31],fail:[0,.15,.25,.3],gold:[[700,700],[1500,3500],[3000,5000],[5000,8000]],mat:[8,14,20,28],hy:[0,0,1,2]};
const GMAP_ACT=300,GMAP_T3=20,GMAP_TN=3,GMAP_TEAM=3,GMAP_LIFE=2,GMAP_SITES=[0,8,10,12],GMAP_STAGE=[1,8,16,24];
const gMapData=(S=SECT.load())=>S.map||(S.map={at:0,seq:0,sites:[],runs:[]});
const gMapOpen1=()=>sectFounded(),gMapTeams=()=>{const L=SECT.load().lv.quest|0;return L>=GMAP_T3?3:L?2:1;};   // 기본 한 팀, 의사당을 지으면 두 팀, 의사당 Lv20 에 세 팀 (사용자 2027-01-01)
/* 우리 문파 모습: 장문전 레벨로 네 단계 */
const gMapStage=(L=SECT.load().lv.main|0)=>GMAP_STAGE.filter((v,i)=>i===0||L>=v).length;
const gMapFight=s=>!!(GMAP_K[s.k].foe||s.occ||s.raid);
const gMapName=s=>s.name||(s.occ?'빼앗긴 ':'')+GMAP_K[s.k].n;
/* 토벌하지 않으면 자원을 빼앗고 쳐들어오는 소굴 */
const gMapLair=s=>!!GMAP_K[s.k].foe&&!GMAP_K[s.k].ms;
const gMapBusy=(M,id)=>M.runs.some(r=>r.site.id===id&&!r.recall&&!r.settled);
let gMapHomeing=false;
/* 일을 마친 곳은 지도에서 사라진다 */
function gMapSettled(M,r,now){if(r.settled||r.recall||now<Math.min(r.leave,r.until))return false;r.settled=1;if(r.ok||GMAP_K[r.site.k].ms)M.sites=M.sites.filter(s=>s.id!==r.site.id);return true;}
/* 팀이 끝낸 곳을 지우고, 6시간마다(한국 0·6·12·18시) 새로 채운다. 12시간이 지난 곳은 사라진다.
   산적·마적이 남아 있으면 농지·철광을 빼앗는다 → 먼저 토벌하면 막을 수 있다 */
function gMapTick(S=SECT.load(),now=SNOW(),rnd=Math.random){if(!S.founded&&S.ver===3)return false;const M=gMapData(S);let ch=false;
  {const fix=x=>Array.isArray(x)||x>=1000?x:gwRand(S,[],rnd)||1000+gwHome(S);if(M.sites.some(s=>!Array.isArray(s.spot))){M.sites=M.sites.filter(s=>Array.isArray(s.spot)||M.runs.some(r=>r.site.id===s.id));for(const s of M.sites)s.spot=fix(s.spot);ch=true;}for(const r of M.runs)r.site.spot=fix(r.site.spot);if(S.gate?.raid)S.gate.raid.spot=fix(S.gate.raid.spot);}   // 한 장짜리 지도의 옛 저장
  for(const r of M.runs)if(r.team==null&&!r.solo){r.team=[0,1,2].find(i=>!M.runs.some(x=>x.team===i))??2;ch=true;}   // 팀 편성 전에 보낸 팀
  for(const r of M.runs.slice()){if(gMapSettled(M,r,now))ch=true;if(now>=r.until&&!gMapHomeing){gMapHomeing=true;try{gMapClaim(r);}finally{gMapHomeing=false;}ch=true;}}   // 돌아온 팀은 저절로 풀린다
  if(gateTick(S,now,rnd))ch=true;if(siegeTick(S,now,rnd))ch=true;
  const win=qbWin(now),q=(S.lv.quest|0)>0;if(M.at===win&&(!q||M.qat===win))return ch;
  const used=()=>[...M.sites,...M.runs.map(r=>r.site)].filter(s=>Array.isArray(s.spot)).map(s=>s.spot),pickOf=(P_)=>{let x=rnd()*P_.reduce((a,c)=>a+c[1],0),i=0;while(i<P_.length-1&&x>=P_[i][1])x-=P_[i++][1];return P_[i][0];};
  if(M.at!==win){
    const live=M.sites=M.sites.filter(s=>gMapBusy(M,s.id)||win-s.born<GMAP_LIFE||S.gate?.raid?.id===s.id),lair=live.some(s=>gMapLair(s)&&!gMapBusy(M,s.id)),grab=()=>lair&&rnd()<.5?1:0,land=()=>live.filter(s=>!GMAP_K[s.k].ms);
    for(const s of land())if(!gMapLair(s)&&!GMAP_K[s.k].sp&&!s.occ&&!gMapBusy(M,s.id)&&grab())s.occ=1;
    gatePlan(S,live.filter(s=>gMapLair(s)&&s.born<win&&!gMapBusy(M,s.id)),now,rnd);
    const top=Math.min(3,Math.max(0,...DISC.load().list.map(rlmOf))),n=GMAP_SITES[tierOf(Math.max(1,S.lv.main|0))];
    for(let L;(L=land()).length<n;){const at=gwRand(S,used(),rnd);if(!at)break;const foes=L.filter(gMapLair).length,left=n-L.length,
        k=pickOf(Object.keys(GMAP_K).filter(k=>GMAP_K[k].w&&top>=(GMAP_K[k].min||0)&&(GMAP_K[k].foe?foes<n/2:!(left===1&&!foes))).map(k=>[k,GMAP_K[k].w])),lo=GMAP_K[k].min||0,g=rnd()<.6?top:lo+Math.floor(rnd()*(top-lo+1)),s={id:++M.seq,k,g,spot:at,born:win};if(!GMAP_K[k].foe&&!GMAP_K[k].sp&&grab())s.occ=1;live.push(s);}
    M.at=win;}
  /* 의사당 임무: 6시간마다 3·4·5곳까지 채운다. 첫 협행 전에는 Lv1 도 갈 수 있는 호위가 한 곳은 있다 */
  if(q){const P_=msPool(S),n=slotsOf('quest','ms',S.lv.quest|0);if(P_.length)for(let c=M.sites.filter(s=>GMAP_K[s.k].ms).length;c<n;c++){const at=gwRand(S,used(),rnd);if(!at)break;
      const k=!(S.ms||{}).sent&&!M.sites.some(s=>s.k==='near')?'near':pickOf(P_);M.sites.push({id:++M.seq,k,g:msDef(k).rlm,spot:at,born:win});}M.qat=win;}
  return true;}
/* 가는 시간(초). 보낸 제자 중 신법이 가장 높은 사람이 줄인다(협행과 같은 식) */
const gMapGo=(s,qs)=>Math.round(gwMin(s.spot)*60/(1+missionEff(qs)));
/* 그곳에서 걸리는 시간(초). 협행은 신법이 줄이고, 호위는 줄지 않는 대신 은자가 는다 */
const gMapStay=(s,qs)=>{const K=GMAP_K[s.k];return K.h?Math.round(K.h*3600/(K.esc?1:1+missionEff(qs))):GMAP_ACT;};
const gMapTime=(s,qs)=>gMapGo(s,qs)*2+gMapStay(s,qs);
const gMapFail=(s,qs)=>gMapFight(s)?missionFail({fail:GMAP_G.fail[s.g],need:GMAP_G.need[s.g]},qs):0;
const gMapFit=(q,s)=>!(gMapFight(s)||GMAP_K[s.k].ms)||rlmOf(q)>=s.g;
/* 팀에서 떠날 사람: 지금 갈 수 있는 제자. 호위는 경지가 모자란 제자를 두고 간다 */
const gMapParty=(s,qs)=>qs.filter(q=>q&&!qbCan(q)&&(!GMAP_K[s.k].esc||gMapFit(q,s)));
const gMapMul=()=>lvv('quest','rew',Math.max(1,SECT.load().lv.quest|0))*(1+eldVal(2));
/* 팀이 둘로 줄어든 만큼 한 번의 보상을 올린다: [은자, 재료·경험치] */
const gMapUp=()=>{const L=Math.max(1,SECT.load().lv.quest|0);return[lvv('quest','gain',L),lvv('quest','gain2',L)];};
/* 먼 곳일수록 많이 얻는다: 가는 시간 20분을 1로, 최대 2배 */
const gMapRich=s=>Math.max(1,Math.min(2,gwMin(s.spot)/20));
const gMapPrize=(s,m=gMapMul(),up=gMapUp())=>{m*=gMapRich(s);const K=GMAP_K[s.k],o={};if(K.ms)o.gold=(QB_DEF[s.k]?.gold||[0,0]).map(v=>Math.round(v*m*up[0]));else if(K.foe)o.gold=GMAP_G.gold[s.g].map(v=>Math.round(v*(s.k==='horse'?1.2:1)*m*up[0]));else if(s.k==='vill')o.gold=GMAP_G.gold[s.g].map(v=>Math.round(v*(s.raid?1.3:.4)*m*up[0]));else if(K.mat){o[K.mat]=Math.round(GMAP_G.mat[s.g]*m*up[1]);if(K.mat==='ore'&&GMAP_G.hy[s.g])o.hy=GMAP_G.hy[s.g];}return o;};
const gMapEsc=(s,qs)=>Math.round(pyoGold(s.k,qs)*gMapRich(s)*gMapUp()[0]);
const gMapPrizeTxt=s=>{const K=GMAP_K[s.k],o=gMapPrize(s);return K.esc?'은자 '+fmt(gMapEsc(s,[]))+' (1명)':(o.gold?'은자 '+(o.gold[0]===o.gold[1]?fmt(o.gold[0]):fmt(o.gold[0])+'~'+fmt(o.gold[1])):prodTxt(o))+({cult:' · 비급 조각 '+QB_DEF.cult.frag*100+'% · 백년삼왕 5%',bounty:' · 현철 2~4',heart:' · 새 성격 하나, 바꿀지는 돌아와서 선택',ruin:'문파 무공 조각 1~2'}[s.k]||'');};
const gMapNeedTxt=s=>GMAP_K[s.k].esc?' · 필요 '+rlmName(s.g)+' 모두 · 실패 없음':GMAP_K[s.k].solo?' · 필요 '+rlmName(s.g)+' · 혼자':gMapFight(s)?' · 필요 '+rlmName(s.g)+' 한 명':' · 누구나 · 실패 없음';
/* t = 보낼 팀(0·1). 비우면 쉬는 팀. 마음 수행은 팀을 쓰지 않고 한 번에 한 명 */
function gMapStart(sid,ids,rnd=Math.random,t=null,raid=0){sectTick();const S=SECT.load(),M=gMapData(S),D=DISC.load(),at_=M.sites.find(s=>s.id===sid),site=at_&&raid&&at_.k==='vill'&&!at_.occ?{...at_,raid:1}:at_,qs=ids.map(id=>D.list.find(q=>q.id===id)),K=site&&GMAP_K[site.k];
  if(!site||gMapBusy(M,sid)||!qs.length||qs.length>(K.solo?1:GMAP_TEAM)||new Set(ids).size!==ids.length||qs.some(q=>!q||qbCan(q))||!(K.esc?qs.every(q=>gMapFit(q,site)):qs.some(q=>gMapFit(q,site))))return false;
  if(K.solo?M.runs.some(r=>r.solo):(t=teamFree(t))<0)return false;
  const now=SNOW(),go=gMapGo(site,qs)*1000,stay=gMapStay(site,qs)*1000,fail=gMapFail(site,qs),run={id:++M.seq,site:{...site},qs:ids.slice(),at:now,arr:now+go,leave:now+go+stay,until:now+go*2+stay,fail,ok:rnd()>=fail?1:0,rew:gMapMul(),up:gMapUp()};
  if(K.solo)run.solo=1;else run.team=t;if(K.esc)run.gold=gMapEsc(site,qs);M.runs.push(run);SECT.save();DISC.save();msHit('send');return true;}
/* 되돌리기: 도착하기 전까지만. 온 만큼 되돌아간다 */
function gMapRecall(r){const now=SNOW();if(r.recall||r.loot||now>=r.arr)return false;r.recall=now;r.p=(now-r.at)/(r.arr-r.at);r.until=now+(now-r.at);SECT.save();return true;}
/* 길에서의 자리 0(문파)~1(목적지), 지금 하는 일 */
function gMapPos(r,now=SNOW()){if(now>=r.until)return{p:0,st:'home'};if(r.recall)return{p:r.p*(r.until-now)/Math.max(1,r.until-r.recall),st:'back'};
  if(now<r.arr)return{p:(now-r.at)/(r.arr-r.at),st:'go'};if(now<r.leave)return{p:1,st:'act'};return{p:(r.until-now)/(r.until-r.leave),st:'back'};}
/* 돌아온 팀 하나: 재화는 우편으로, 경험치·부상·명성은 바로. 결과는 기록에 남긴다 */
function gMapClaim(r,rnd=Math.random){const S=SECT.load(),M=gMapData(S),i=M.runs.indexOf(r),now=SNOW();if(i<0||now<r.until)return null;gMapSettled(M,r,now);const D=DISC.load(),team=r.qs.map(id=>D.list.find(q=>q.id===id)).filter(Boolean);M.runs.splice(i,1);
  const out={ok:!!r.ok,gold:0,r:{}};if(r.recall){SECT.save();return{...out,ok:true,recall:1};}
  const K=GMAP_K[r.site.k],up=r.up||[1,1],P_=r.loot?{}:gMapPrize(r.site,r.rew,up),xp=Math.round((QUEST_XPH*(r.arr-r.at)*2+(K.esc?PYO_XPH:QUEST_XPH)*(K.h?K.h*3600000:GMAP_ACT*1000))/3600000*up[1]),R=out.r;
  if(r.loot){if(r.ok)for(const k of LOOT_M)if(r.loot.gain[k])R[k==='hy'?'iron':k]=r.loot.gain[k];}
  else if(K.esc)R.gold=r.gold|0;
  else if(P_.gold)R.gold=Math.round((P_.gold[0]+rnd()*(P_.gold[1]-P_.gold[0]))*(r.ok?1:.3)*perTeam(team,'gold','quest'));
  else if(r.ok)for(const k of ['herb','ore','hy'])if(P_[k])R[k==='hy'?'iron':k]=P_[k];
  if(r.ok&&K.ms&&!K.esc)msExtra(r.site.k,team,S,rnd,out,R);tradeExtra(r,S,rnd,R);
  const qs=team.map(q=>({id:q.id,n:q.n,lv:q.lv,hurt:r.ok?0:1}));if(!r.ok)for(const q of team)injure(q,'quest');team.forEach((q,i)=>{const u=discGain(q,xp);if(u)qs[i].up=u;});
  out.align=alignRun(r,S);
  if(r.ok)S.fame=(S.fame|0)+(gMapFight(r.site)||K.solo?3:1);
  const o={id:r.id,at:r.until,site:{k:r.site.k,g:r.site.g,occ:r.site.occ,raid:r.site.raid,name:r.site.name},ok:r.ok?1:0,team:r.team,qs,r:R,xp:xgain(xp)};if(r.solo)o.solo=1;if(r.loot)o.loot=r.loot.quell?2:1;if(out.per!=null)o.per=1;
  M.log=[o,...(M.log||[])].slice(0,MI.log);for(const k in R)if(!R[k])delete R[k];
  if(Object.keys(R).length)mailSend({src:'map',title:miTitle(o)+' '+miWin(o)+(r.ok?' 성공':' 실패'),r:{...R},run:r.id});
  out.gold=R.gold|0;out.xp=o.xp;SECT.save();DISC.save();if($('#lobby').classList.contains('on')&&!miOn())devToast('',miTitle(o)+' 귀환 · '+miWin(o)+(r.ok?' 성공':' 실패')+(Object.keys(R).length?' · 보상은 우편으로':''));return out;}
/* 아직 보지 않은 결과 */
const gMapDone=(S=SECT.load())=>(S.map?.log||[]).filter(o=>!o.seen).length;

/* ---------- 지도 화면 ---------- */
let gMapList=false,gMapBody_=null,gMapSel=null,gMapIv=0;
const gMapOn=()=>!!gMapBody_&&$('#mapM').classList.contains('on');
/* ---------- 자리 고르기 (사용자 2027-01-01): 문파를 세울 때 강호 지도가 열리고, 고른 빈터에 문파가 들어선다. 이미 세운 문파는 지도를 처음 열 때 한 번 고른다 ---------- */
let gMapPick=null;   // {lot, name, done(lot), back()}
function gMapChoose(o){gMapPick={lot:null,...o};gMapShow();lootLots(true).then(()=>{if(gMapPick){if(LNET.rows.some(r=>r.lot===gMapPick.lot))gMapPick.lot=null;gMapRender();}});}
/* 고른 자리를 저장한다. 나가 있는 팀이 없으면 둘레의 산채와 철광을 새로 만든다 */
function gMapSettle(lot){if(!gwFree().includes(lot)||LNET.rows.some(r=>r.lot===lot))return false;const S=SECT.load(),M=gMapData(S);M.lot=lot;M.claim=1;if(!M.runs.length){M.sites=[];M.at=0;if(S.gate)S.gate.raid=null;}gMapTick(S);SECT.save();return true;}
function gMapPickRender(pane,land){const P_=gMapPick,taken=new Set([...LNET.rows.map(r=>r.lot),...(P_.move?[gwHome()]:[])]),reg=gwV.reg,vb=P_.move?'옮길':'세울';gMapHead(reg==null?'문파를 '+vb+' 지역':GW_REG[reg].n+' · 문파를 '+vb+' 자리',()=>{const f=P_.back;gMapPick=null;show('#mapM',false);f?.();lobbyInfo();});
  if(reg!=null){lootSites(land);for(const l of gwFree()){if(taken.has(l)||gwRegOf(l)!==reg)continue;const on=P_.lot===l,e=btn_('mapAt mapLot'+(on?' on':''),null,()=>{P_.lot=on?null:l;SND.sfx('sfx_click');gMapRender();if(!on)gwGo(...gwLot(l));});e.dataset.lot=l;e.setAttribute('aria-label','빈터 '+gwLotTxt(l));if(on){const im=el_('img');im.src=gMapImg('sect'+gMapStage());im.alt='';e.append(im,el_('b',null,P_.name));}else e.append(el_('b',null,'빈터'));gMapPlace(e,1000+l,on?[120,140,160,180][gMapStage()-1]:96);land.append(e);}}
  const c=el_('div','mapCard gwPick');if(reg==null)c.append(el_('b',null,'어느 지역에 문파를 '+(P_.move?'옮길까요?':'세울까요?')),el_('p','sd','지역을 누르면 그곳의 지도가 열립니다.'));else if(P_.lot==null||gwRegOf(P_.lot)!==reg)c.append(el_('b',null,'빈터를 눌러 문파 자리를 정하세요'),el_('p','sd',gMapData().sealed?'봉문을 풀고 이곳에서 이어 갑니다. 문파 레벨과 제자는 그대로입니다.':'이 지역과 이웃 지역에 산채와 철광이 생깁니다.'));
  else{const [x,y]=gwLot(P_.lot),near=lootRows().filter(r=>Math.hypot(gwLot(r.lot)[0]-x,gwLot(r.lot)[1]-y)<14);c.append(el_('b',null,gwLotTxt(P_.lot)),el_('p','sd',near.length?'이웃 · '+near.slice(0,3).map(r=>r.name+' Lv'+r.lv).join(', ')+(near.length>3?' 외 '+(near.length-3)+'곳':''):'둘레에 이웃 문파가 없는 한적한 곳'));}
  const go=btn_('svBtn red gwPickGo',P_.move?'여기로 옮기기':'여기에 문파 세우기',()=>{const l=P_.lot;if(l==null)return;gMapPick=null;if(P_.done(l)===false){gMapPick=P_;P_.lot=null;devToast('','이미 다른 문파가 들어선 자리입니다');}gMapRender();});go.disabled=P_.lot==null||reg==null||gwRegOf(P_.lot)!==reg;if(reg==null)go.hidden=true;
  const act=el_('div','asgBtns');act.append(btn_('svBtn','추천 자리',()=>{const L=gwFree().filter(l=>!taken.has(l)&&(reg==null||gwRegOf(l)===reg)).slice(0,40);if(!L.length)return;P_.lot=L[Math.floor(Math.random()*L.length)];SND.sfx('sfx_click');gMapRender();gwGo(...gwLot(P_.lot));}),go);c.append(act);pane.append(c);gwDraw();}
const gwLotTxt=l=>gwTxt(...gwLot(l));
/* 머리 줄: 지역 지도에서는 전경으로, 전경에서는 닫는다 */
function gMapHead(title,close,...right){const h=el_('div','msHead'),b=btn_('msBack','‹',()=>{if(gwV.reg!=null){SND.sfx('sfx_click');gwExit();}else close();});b.setAttribute('aria-label',gwV.reg!=null?'전경으로':gMapPick?'뒤로':'로비로');h.append(b,el_('h2',null,title),...right);gMapBody_.querySelector('.mapHead').replaceChildren(h);}
function gMapOpen(){if(!sectFounded()){devToast('','전투를 한 판 마치면 문파가 열립니다');return;}{const S=SECT.load();if(S.ver===3&&!S.founded){fdOpen();return;}}
  if(!gwChosen()){gMapChoose({name:SECT.load().name||'우리 문파',done:l=>{if(!gMapSettle(l))return false;SND.sfx('sfx_construction');lootSync(true);}});return;}gMapPick=null;gMapShow();lootSync();}
function gMapShow(){
  if(!gMapBody_){gMapBody_=msScreen('mapM','강호 지도');gMapBody_.classList.add('mapWrap');gMapBody_.append(el_('div','mapHead'),el_('div','gwSky'),gwView(),el_('div','mapPane'));window.addEventListener('resize',()=>requestAnimationFrame(()=>{if(gMapOn())gwZoom(gwV.z);}));}
  SND.sfx('sfx_click');sectTick();gMapSel=null;gMapList=false;gwV.reg=null;show('#mapM',true);gMapRender();clearInterval(gMapIv);gMapIv=setInterval(gMapClock,250);gwLoad().then(()=>{if(gMapOn()&&gwV.reg!=null){gwV.ground.textContent='';gwDraw();}});}
/* 칸 좌표를 지도 그림 위치로 */
const gwPx=spot=>{const [x,y]=gwXY(spot),R=GW_REG[gwV.reg];return[(x-R.c*GW.n)*GW.u,(y-R.r*GW.n)*GW.u];};
const gwHere=spot=>gwRegAt(...gwXY(spot))===gwV.reg;
function gMapPlace(b,spot,w){const [x,y]=gwPx(spot);b.style.width=w+'px';b.style.left=x-w/2+'px';b.style.top=y+w*.3+'px';}
/* 길 위의 팀: 셋까지 줄지어 걷고, 머리 위에 팀 이름과 남은 시간, 도착하면 하는 일을 그림으로 보여 준다. 지나온 길은 진하게 */
const gMapActIm=r=>{const k=r.site.k;return r.loot||r.site.occ||r.site.raid||k==='band'||k==='horse'?'fight':{mine:'mine',farm:'farm',vill:'farm',ruin:'zen',trade:'zen',cult:'sneak',bounty:'hunt',heart:'zen'}[k]||'';};
const gMapLeft=(r,now=SNOW())=>{const {st}=gMapPos(r,now);return Math.max(0,((st==='go'?r.arr:st==='act'?r.leave:r.until)-now)/1000);};
const gMapRunTxt=r=>(r.solo?(tsFind(r.qs[0])||{n:'제자'}).n:(r.team+1)+'팀')+' · '+({go:'가는 중',act:GMAP_K[r.site.k].act||'전투',back:'오는 중',home:'귀환'})[gMapPos(r).st];
/* 길 위의 팀이 지금 있는 세계 좌표. 그곳으로 지도를 옮긴다(보낸 직후, 팀 줄을 눌렀을 때) */
function gMapFind(r){const a=gwLot(gwHome()),b=gwXY(r.site.spot),{p}=gMapPos(r),x=a[0]+(b[0]-a[0])*p,y=a[1]+(b[1]-a[1])*p;gMapSel=null;if(gwRegAt(x,y)<0)gwGo(...b);else gwGo(x,y);gMapRender();}
function gMapWalk(){const M=gMapData(),t=Math.floor(performance.now()/180);for(const e of gMapBody_.querySelectorAll('.mapRun')){if(e.dataset.run==='raid'){gMapFoe(e,t);continue;}const r=M.runs.find(r=>r.id===+e.dataset.run);if(!r)continue;const {p,st}=gMapPos(r),d=e.dataset,x=+d.hx+(d.tx-d.hx)*p,y=+d.hy+(d.ty-d.hy)*p,act=st==='act',right=(d.tx-d.hx>=0)===(st!=='back'),im=act?gMapActIm(r):'';
    e.style.left=x+'px';e.style.top=y+(act?104:0)+'px';e.hidden=st==='home';e.classList.toggle('act',act);if(e.dataset.st!==st){e.dataset.st=st;const a=e.querySelector('.runAct');a.hidden=!im;if(im)a.src=gMapImg('act-'+im);}
    const go=gwV.marks.querySelector('line.done[data-run="'+r.id+'"]');if(go){const a=st==='back'?[d.tx,d.ty]:[d.hx,d.hy];go.setAttribute('x1',a[0]);go.setAttribute('y1',a[1]);go.setAttribute('x2',x);go.setAttribute('y2',y);}
    const [n,w]=e.querySelector('.runTag').children;n.textContent=gMapRunTxt(r);w.textContent=durTxt(Math.ceil(gMapLeft(r)));
    const cv=e.firstChild,g=cv.getContext('2d'),cart=GMAP_K[r.site.k].esc&&gMapCart(),fight=im==='fight'&&gMapBandit();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
    if(cart){const w=72,h=cart.height*w/cart.width,cx=right?6:cv.width-6-w;g.save();if(!right){g.translate(cv.width,0);g.scale(-1,1);}g.drawImage(cart,6,cv.height-h-2,w,h);g.restore();}
    if(fight){const f=t%4;g.save();if(right){g.translate(cv.width,0);g.scale(-1,1);}g.drawImage(fight,f*74,52,74,52,2,cv.height-54,74,52);g.restore();}
    const Q=r.qs.map(tsFind).filter(Boolean);Q.slice(0,3).map((q,i)=>[q,i]).reverse().forEach(([q,i])=>{const body=bodyOf(q),sp=PSPR.hwasan&&heroSpriteOf(body,q.look||{robe:'blue',hair:'blk'});if(!sp)return;const a=act&&fight?sp.atk:act&&!cart?sp.idle:sp.walk,f=a[(t+i*2)%a.length],lead=cart?cv.width-70:fight?34+i*6:cv.width/2-20,bx=lead-(fight?0:i*24),X=right?bx:cv.width-bx-94+20;g.drawImage(right?f.n:f.f,X-10,cv.height-68-(i%2)*5);});}}
/* 수레와 산적 그림은 한 번만 읽는다 */
const gMapIms={},gMapIm=src=>{const im=gMapIms[src]||(gMapIms[src]=Object.assign(new Image(),{src}));return im.complete&&im.naturalWidth?im:null;};
const gMapCart=()=>gMapIm(gMapImg('cart')),gMapBandit=()=>gMapIm(MASSETS.bandit);
/* 쳐들어오는 산적: 소굴에서 문파 쪽으로 */
function gMapFoe(e,t){const r=gateData().raid,d=e.dataset;if(!r)return;const p=Math.min(1,Math.max(0,(SNOW()-r.at)/Math.max(1,r.until-r.at)))*.85;e.style.left=+d.tx+(d.hx-d.tx)*p+'px';e.style.top=+d.ty+(d.hy-d.ty)*p+'px';
  const im=gMapBandit();if(!im)return;const g=e.firstChild.getContext('2d'),left=d.hx-d.tx<0;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,74,52);if(left)g.setTransform(-1,0,0,1,74,0);g.drawImage(im,(t%4)*74,52,74,52,0,0,74,52);}
const GMAP_ST={go:'가는 중',act:'도착',back:'돌아오는 중',home:'귀환'};
function gMapClock(){if(!gMapOn()){clearInterval(gMapIv);return;}if(gMapPick)return;if(gwV.reg!=null)gMapWalk();else gwOverWalk();const now=SNOW();let over=false;
  gMapBody_.querySelectorAll('[data-until]').forEach(e=>{const l=(+e.dataset.until-now)/1000;if(l<=0){over=true;return;}if(e.dataset.rush!=null){const g=RUSH_GEUM(l);e.textContent=g?'가속 · 금자 '+g:'무료 완료';e.disabled=ACC.geum<g;}else e.textContent=(e.dataset.pre||'')+durTxt(l);});
  if(gMapData().runs.some(r=>now>=r.until))over=true;
  for(const e of gMapBody_.querySelectorAll('.mapTeam')){const r=gMapData().runs.find(r=>r.id===+e.dataset.run);if(r&&gMapPos(r).st!==e.dataset.st)over=true;}
  if(over){sectTick();gMapRender();}}
const gMapImg=n=>'assets/map-'+n+'.webp';
function gMapRender(){if(!gMapOn())return;const S=SECT.load(),M=gMapData(S),now=SNOW(),pane=gMapBody_.querySelector('.mapPane'),py=pane.scrollTop,land=gwV.marks;$('#mapM').classList.toggle('pick',!!gMapPick);$('#mapM').classList.toggle('over',gwV.reg==null);gMapBody_.querySelector('.gwSky').replaceChildren(...(gwV.reg==null?[gwOver()]:[]));if(gMapPick){land.textContent='';pane.textContent='';gMapPickRender(pane,land);return;}
  gMapHead(gwV.reg==null?'강호 전경':GW_REG[gwV.reg].n,()=>{show('#mapM',false);lobbyInfo();},(()=>{const b=btn_('svBtn mapInfo','팀 '+M.runs.filter(r=>!r.solo).length+' / '+gMapTeams()+(gMapList?' ▾':' ▸'),()=>{gMapList=!gMapList;gMapSel=null;SND.sfx('sfx_click');gMapRender();});b.setAttribute('aria-expanded',String(gMapList));return b;})());land.textContent='';pane.textContent='';
  if(gwV.reg!=null){
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg'),at=1000+gwHome(S),[hx,hy]=gwPx(at);land.append(svg);
  const line=(e,spot,cls)=>{const [tx,ty]=gwPx(spot);Object.assign(e.dataset,{hx,hy,tx,ty});for(const c of cls?[cls]:['edge','way','done']){const l=document.createElementNS(NS,'line');for(const [k,v] of [['x1',hx],['y1',hy],['x2',c==='done'?hx:tx],['y2',c==='done'?hy:ty]])l.setAttribute(k,v);l.setAttribute('class',c);if(c==='done')l.dataset.run=e.dataset.run;svg.append(l);}land.append(e);};
  lootSites(land);stormMark(land);
  const home=btn_('mapAt mapHome',null,()=>{show('#mapM',false);sectOpen();});{const im=el_('img');im.src=gMapImg('sect'+gMapStage());im.alt='';home.append(im,el_('b',null,(S.name||'우리 문파')+' Lv'+Math.max(1,S.lv.main|0)));home.setAttribute('aria-label',(S.name||'우리 문파')+' 들어가기');}gMapPlace(home,at,[120,140,160,180][gMapStage()-1]);if(gwHere(at))land.append(home);
  for(const s of M.sites){if(!gwHere(s.spot))continue;const busy=gMapBusy(M,s.id),b=btn_('mapAt mapSite'+(gMapSel===s.id?' on':'')+(S.gate?.raid?.id===s.id?' raidOf':'')+(GMAP_K[s.k].ms?' ms':gMapFight(s)?' foe':''),null,()=>{gMapSel=gMapSel===s.id?null:s.id;SND.sfx('sfx_click');gMapRender();});b.dataset.site=s.id;
    const im=el_('img');im.src=gMapImg(GMAP_K[s.k].im||s.k);im.alt='';b.append(im);if(s.occ){const f=el_('img','occ');f.src=gMapImg('flag');f.alt='';b.append(f);}b.append(el_('b',null,GMAP_K[s.k].n+(gMapFight(s)||GMAP_K[s.k].ms?' · '+rlmName(s.g):'')));if(busy)b.append(el_('em',null,'출정 중'));else if(S.gate?.raid?.id===s.id)b.append(el_('em',null,'습격 중'));b.setAttribute('aria-label',gMapName(s)+(gMapFight(s)?' 필요 '+rlmName(s.g):''));gMapPlace(b,s.spot,92);land.append(b);}
  for(const r of M.runs){const e=el_('div','mapRun'),cv=el_('canvas');cv.width=150;cv.height=78;const tag=btn_('runTag',null,()=>miOpen(r.id)),ai=el_('img','runAct');ai.alt='';ai.hidden=true;tag.append(el_('b'),el_('span'));e.append(cv,ai,tag);e.dataset.run=r.id;line(e,r.site.spot);}
  {const r=S.gate?.raid;if(r){const e=el_('div','mapRun raid'),cv=el_('canvas');cv.width=74;cv.height=52;e.append(cv);e.dataset.run='raid';line(e,r.spot,'raid');}}}
  const sel=M.sites.find(s=>s.id===gMapSel),near=lootSel();if(sel&&!gMapBusy(M,sel.id))gMapSitePane(pane,sel);else if(near)lootPane(pane,near);else{stormCard(pane);gateCards(pane,gMapRender);miNews(pane);gMapTeamPane(pane,M,now);guardCard(pane);lootCards(pane);}
  if(gwV.reg!=null){gwDraw();gMapWalk();}else{gwOverWalk(); if(!pane.children.length)pane.append(el_('p','sd','지역을 누르면 그곳의 지도가 열립니다.'));}pane.scrollTop=py;}
/* 고른 곳: 내용과 팀 단추. 마음 수행은 제자를 한 명 고른다 */
let villRaid=false;
function gMapSitePane(P_,s0){const s=s0.k==='vill'&&!s0.occ&&villRaid?{...s0,raid:1}:s0,K=GMAP_K[s.k],fight=gMapFight(s),c=el_('div','mapCard'),h=el_('b',null,gMapName(s)+' ');h.prepend(el_('i','catTag',s.occ?'토벌':s.raid?'약탈':K.c));h.append(el_('small',null,gMapPrizeTxt(s)+gMapNeedTxt(s)+(s.raid?' · 성향 마 쪽으로 '+-ALIGN.lootOther:'')));c.append(h);if(s.k==='vill'&&!s.occ){const t=el_('div','sectTabs');for(const [v,n] of [[false,'채집'],[true,'약탈']]){const b=btn_('svBtn'+(villRaid===v?' red':''),n,()=>{villRaid=v;SND.sfx('sfx_click');gMapRender();});b.setAttribute('aria-pressed',String(villRaid===v));t.append(b);}c.append(t);}const raid=SECT.load().gate?.raid,from=raid?.id===s.id;if(raid&&gMapLair(s))c.append(el_('p','sd'+(from?' raidNote':''),from?'이곳을 토벌하면 습격이 사라집니다.':'지금 오는 습격은 다른 곳에서 보냈습니다.'));
  const send=(ids,t)=>{if(!gMapStart(s.id,ids,Math.random,t,s.raid)){devToast('','배치와 조건을 확인하세요');return;}SND.sfx('sfx_click');devToast('',gMapName(s)+'(으)로 출발');gMapSel=null;gMapList=false;const r=gMapData().runs.find(r=>r.site.id===s.id);if(r)gMapFind(r);else gMapRender();lobbyInfo();},
    info=qs=>'왕복 '+durTxt(gMapTime(s,qs))+(K.esc?' · 은자 '+fmt(gMapEsc(s,qs)):'')+(fight?' · 성공 '+Math.round(100*(1-gMapFail(s,qs)))+'%':'')+(from&&SNOW()+(gMapGo(s,qs)+gMapStay(s,qs))*1000>=raid.until?' · 습격보다 늦음':'');
  if(K.solo){const busy=gMapData().runs.some(r=>r.solo),b=btn_('svBtn red mapSolo',busy?'수행 중인 제자가 있습니다':'보낼 제자 고르기',()=>teamPick(gMapName(s),q=>qbCan(q)||(gMapFit(q,s)?'':rlmName(s.g)+' 필요'),q=>send([q.id]),q=>info([q])+' · 지금 '+q.personality));b.disabled=busy;c.append(el_('p','sd','팀을 쓰지 않고 한 명만 다녀옵니다.'),b);}
  else teamRows(c,qs=>{const p=gMapParty(s,qs);return{ids:p.map(q=>q.id),why:!p.length?(qs.length&&K.esc&&qs.some(q=>!qbCan(q))?'모두 '+rlmName(s.g)+'이어야 합니다':'갈 수 있는 제자가 없습니다'):p.some(q=>gMapFit(q,s))?'':rlmName(s.g)+' 제자가 한 명 필요합니다',txt:info(p)};},send);
  c.append(btn_('svBtn mapX','닫기',()=>{gMapSel=null;gMapRender();}));P_.append(c);}
function gMapTeamPane(P_,M,now){for(const r of M.runs){const {st}=gMapPos(r);if(!gMapList){const c=el_('div','mapCard mapTeam slim'),t=btn_('slimT',null,()=>{SND.sfx('sfx_click');gMapFind(r);}),w=el_('small',null,gMapRunTxt(r).split(' · ').pop()+' · ');c.dataset.run=r.id;c.dataset.st=st;w.append(tmEl('span',null,r.until,'귀환까지 '));t.append(el_('b',null,(r.solo?'':(r.team+1)+'팀 · ')+gMapName(r.site)),w);t.setAttribute('aria-label',gMapRunTxt(r)+' · 지도에서 찾기');c.append(t,btn_('svBtn miView','보기',()=>miOpen(r.id)));P_.append(c);continue;}const row=el_('div','mapCard mapTeam'),b=el_('b',null,(r.solo?'':(r.team+1)+'팀 · ')+gMapName(r.site)+' '),names=r.qs.map(id=>(tsFind(id)||{n:'?'}).n).join('·'),sm=el_('small',null,names+' · '+(r.recall&&st!=='home'?'되돌아오는 중':st==='act'?gMapFight(r.site)&&!GMAP_K[r.site.k].ms?'전투 중':(GMAP_K[r.site.k].act||'일하')+(GMAP_K[r.site.k].act?' 중':'는 중'):GMAP_ST[st])+(st==='back'&&!r.recall&&gMapFight(r.site)?r.ok?' · 승리':' · 패배':''));row.dataset.run=r.id;row.dataset.st=st;
    if(st!=='home'){sm.append(' · ');sm.append(tmEl('span',null,r.until,'귀환까지 '));}b.append(sm);row.append(b);const act=el_('div','asgBtns');
    act.append(btn_('svBtn miView','보기',()=>miOpen(r.id)));
    {if(st==='go'&&!r.recall&&!r.loot)act.append(btn_('svBtn mapBack','되돌리기',()=>{if(gMapRecall(r)){SND.sfx('sfx_click');gMapRender();}}));act.append(rushBtn(r,gMapName(r.site)+' · '+names,'팀이 바로 돌아옵니다',$('#mapM'),gMapRender));}
    row.append(act);P_.append(row);}
  if(!gMapList)return;P_.append(btn_('svBtn teamEditB','팀 편성',()=>teamSheet()));const t=el_('p','sd','산채, 광산, 마을과 의사당 임무는 우리 지역과 이웃 지역에 생깁니다. 멀리 있을수록 많이 얻습니다. 산적과 마적을 그냥 두면 산지와 광산, 마을을 빼앗고 쳐들어옵니다. ');t.append(tmEl('span',null,qbNext(now),'새로 생기기까지 '));P_.append(t);}
/* 로비 지도 단추: 습격이 오는 중이면 「습격」, 끝난 습격의 결과를 아직 안 봤으면 「소식」, 돌아온 팀이 있으면 그 수 */
function gMapBadge(){const S=SECT.load(),n=gMapDone(S),t=S.siege?.cur?'침공':S.gate?.raid?'습격':S.gate?.news?'소식':n?String(n):'';for(const id of ['#lzMap','#pzMap']){const b=$(id);if(!b)continue;let c=b.querySelector('.mapBd');if(!c){c=el_('i','mapBd');b.append(c);}c.textContent=t;c.hidden=!t;}}
