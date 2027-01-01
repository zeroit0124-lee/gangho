/* ---------- 장경각 (PLAN §3-6). 비급 조각은 배치 없이 저절로 쌓인다. 연구 제자 칸은 없앴다 (사용자 12/31) ---------- */
/* 동시에 연구할 수 있는 무공 수. 조각의 기본 생산량에도 곱한다(옛 연구 칸을 모두 채운 양과 같다) */
const libN=(S=SECT.load())=>slotsOf('lib','job',S.lv.lib|0);
const libCut=()=>workFactor('lib')*(1-.33*roleTalent('lib','muhak'));
const HAK_UP=.3;
/* 시간당 조각: 기본 × 당주·장문인 효율 · 무학종사 · 학재 +30% · 당주 성격 */
function libTotal(){const L=SECT.load().lv.lib|0;return L?siegeCut('lib')*lvv('lib','frag',L)*libN()/libCut()*(1+HAK_UP*roleTalent('lib','hakjae'))*(1+perOf(dangQ('lib'),'frag')):0;}
const pfTxt=v=>+v.toFixed(2);
/* 옛 저장의 연구 칸을 비운다. 남아 있던 숙련 연구는 그 자리에서 완료해 준다 */
function libRetire(S=SECT.load(),D=DISC.load()){const L=S.lib2,old=D.list.filter(q=>q.post==='lib');if(!L&&!old.length)return;
  for(const e of L||[]){const q=e?.job==='pf'&&e.until&&D.list.find(q=>q.id===e.q);if(q){q.pf=q.pf||{};q.pf[e.id]=(q.pf[e.id]||0)+(e.h===24?2.5:1)*pfMul(q,e.id);}}
  delete S.lib2;for(const q of old)q.post=S.trn.includes(q.id)?'train':null;SECT.save();DISC.save();}
// 기존 대상별 소수 진행도도 일반 조각 진행도에 한 번 합산한다.
function libTick(S,D,hr){
  let progress=Object.values(S.rp2||{old:S.rp||0}).reduce((v,x)=>v+(Number(x)||0),0);
  progress+=libTotal()*hr;
  const count=Math.floor(progress);
  if(count)addScroll(count);
  S.rp2={scroll:progress-count};S.rt='';S.rp=0;
}
function bodyLib(P_){
  const upgrade=buildingView.lib==='upgrade';
  if(!upgrade)P_.append(el_('p','bdStat libAuto','비급 조각 자동 생산 · 시간당 '+libTotal().toFixed(2)+'개 · 다음 조각 '+Math.floor((SECT.load().rp2?.scroll||0)*100)+'%'));
  studyPanel(P_,upgrade);
}

// 행낭과 장경각은 같은 비급 조각 잔액을 쓴다.
const LIB_TUNE={cost:[5,10,15,20,25,30,40,50,70,100],hours:[1,3,6],bonus:.02,
  /* 강화 +1~+10 한 번에 걸리는 시간. 실패할 때마다 다음 성공률 +pity (사용자 2027-01-01) */
  up:[1/6,1/3,.5,1,2,3,4,6,8,12],pity:.1};
const libGroups=()=>[...new Set([...Object.keys(CS_DEF).map(setOf),...Object.keys(SIM_DEF),...Object.keys(MV_DEF),...Object.keys(EX_DEF)])];
const groupSkills=k=>SETS[k]?.slice(1)||[k];
const studyName=k=>SETS[k]?.[0]||MUG[k].n;
const studyLevel=k=>DISC.load().study?.[k]||0;
const studyJobs=(S=SECT.load())=>S.studies||=[];
/* 비전은 그 무공의 초식을 모두 익히고, 한 제자가 숙련 S 에 이르러야 연구한다 (사용자 2027-01-02) */
function secretBlock(k){const a=SECRET[k][1],ids=groupSkills(a),n=ids.filter(id=>DISC.own(id)).length;if(n<ids.length)return studyName(a)+(ids.length>1?' 초식 '+n+'/'+ids.length+' · 모두 익혀야 합니다':'부터 익혀야 합니다');return DISC.load().list.some(q=>pfRank(q,a)===4)?'':studyName(a)+' 숙련 S 필요';}
function studyOptions(k){
  if(SECRET[k])return !DISC.own(k)&&!secretBlock(k)?[k]:[];
  return libGroups().includes(k)?groupSkills(k).filter(id=>!DISC.own(id)):[];
}
function studyCost(k,upgrade=false){
  return upgrade?LIB_TUNE.cost[studyLevel(k)]:SECRET[k]?5:mgCost(k).frag||5;
}
const studyHours=k=>LIB_TUNE.hours[mugGr(MUG[k])]*libCut();
/* ---------- 무공 강화: 연구와 따로 한 칸. 시간이 지나 결과를 확인할 때 성공을 정한다. S.mup = {job:{k,amount,start,until}, bad:{무공:잇달아 실패한 수}} ---------- */
const mupOf=(S=SECT.load())=>{const u=S.mup||(S.mup={job:null});u.bad||={};return u;};
const mupHours=k=>LIB_TUNE.up[studyLevel(k)]*libCut();
const mupRate=k=>Math.min(100,100-studyLevel(k)*10+(mupOf().bad[k]|0)*LIB_TUNE.pity*100);
const mupDone=(S=SECT.load())=>!!mupOf(S).job&&SNOW()>=mupOf(S).job.until;
function mupStart(k){
  const S=SECT.load(),u=mupOf(S);
  if(!S.lv.lib||u.job||!libGroups().includes(k)||!groupSkills(k).some(id=>DISC.own(id)))return false;
  const amount=studyCost(k,true);if(!amount||ACC.scroll<amount)return false;
  const start=SNOW();store.set('gh-scroll',String(ACC.scroll-amount));
  u.job={k,amount,start,until:start+Math.round(mupHours(k)*3600000)};SECT.save();return true;
}
function mupClaim(rnd=Math.random){
  const S=SECT.load(),D=DISC.load(),u=mupOf(S);if(!mupDone(S))return null;
  const {k,amount}=u.job;u.job=null;
  if(studyLevel(k)>=LIB_TUNE.cost.length){addScroll(amount);SECT.save();return null;}   // 그사이 이미 최대가 됐으면 조각을 돌려준다
  const ok=rnd()*100<mupRate(k);if(ok){D.study||={};D.study[k]=studyLevel(k)+1;delete u.bad[k];}else u.bad[k]=(u.bad[k]|0)+1;
  DISC.save();SECT.save();return{k,ok,level:studyLevel(k)};
}
function mupRush(){
  const u=mupOf(),cost=u.job?procedurePrice(u.job):0;if(!cost||ACC.geum<cost)return false;
  store.set('gh-geum',String(ACC.geum-cost));u.job.until=SNOW();SECT.save();return true;
}
const mupTxt=o=>studyName(o.k)+(o.ok?' 강화 성공 +'+o.level:' 강화 실패 · +'+o.level+' 유지 · 다음 성공률 '+mupRate(o.k)+'%');
function study(k,rnd=Math.random){
  const S=SECT.load(),D=DISC.load();
  if(!S.lv.lib||!MUG[k]||!pathOpen(k,S)||!wakeOk(k))return null;
  const amount=studyCost(k);
  if(!amount||(ART_SECT[k]?bookHave(k):ACC.scroll)<amount)return null;
  const ids=studyOptions(k),jobs=studyJobs(S);
  if(!ids.length||jobs.length>=libN(S)||jobs.some(j=>j.k===k))return null;
  const id=ids[Math.floor(rnd()*ids.length)];
  if(ART_SECT[k])bookPay(k,amount,S);else store.set('gh-scroll',String(ACC.scroll-amount));   // 문파 무공은 그 무공의 조각으로
  const start=SNOW();
  jobs.push({k,id,amount,start,until:start+Math.round(studyHours(k)*3600000)});
  SECT.save();return id;
}
function finishStudies(S=SECT.load()){
  const jobs=studyJobs(S),now=SNOW(),D=DISC.load();
  let changed=false;
  for(let i=jobs.length-1;i>=0;i--){
    const j=jobs[i];if(j.until>now)continue;
    jobs.splice(i,1);changed=true;
    // 연구 도중 영입으로 먼저 익힌 초식은 남은 미습득 초식으로 바꾼다.
    let id=retiredBase(j.id);
    if(DISC.own(id)){
      const left=studyOptions(j.k);
      if(!left.length){addScroll(j.amount);continue;}
      id=left[Math.floor(Math.random()*left.length)];
    }
    const ref=MUG[id].ref;
    if(ref){MG.load().unl[ref]=1;MG.save();}
    D.own[id]=1;
  }
  if(changed){bookSettle(S);DISC.save();SECT.save();}
}
function studyRush(job){
  if(!studyJobs().includes(job))return false;
  const cost=procedurePrice(job);
  if(!cost||ACC.geum<cost)return false;
  store.set('gh-geum',String(ACC.geum-cost));job.until=SNOW();finishStudies();return true;
}
const studyTypes={all:'전체',sword:'검법',dagger:'암기',blade:'도·부',spear:'창·봉',fist:'권장',common:'공통',sim:'심법',mv:'경공',ex:'외공',secret:'비전'};
const studyType=k=>CS_DEF[k]?.common?'common':CS_DEF[k]?.w||MUG[k].k;
let studyFilter='all';
function studyIcon(id){
  const icon=el_('img','studyIcon');icon.alt=MUG[id].n;
  const src=SKI[icOf(id)];if(!src)return el_('b','studyIcon',MUG[id].hz||MUG[id].n[0]);
  icon.src=src;return icon;
}
function studyPanel(host,upgrade=false){
  finishStudies();
  const jobs=studyJobs(),up=upgrade?mupOf().job:null,filters=el_('div','studyFilters');
  if(upgrade&&studyFilter==='secret')studyFilter='all';
  for(const [key,name] of Object.entries(studyTypes)){
    if(upgrade&&key==='secret')continue;
    const tab=btn_('svBtn'+(key===studyFilter?' red':''),name,()=>{
      studyFilter=key;sectRender();const body=$('#svBody .bdBody');body.scrollTop=0;body.querySelector('[data-type="'+key+'"]').scrollIntoView({block:'nearest',inline:'nearest'});
    });
    tab.dataset.type=key;tab.setAttribute('aria-pressed',String(key===studyFilter));filters.append(tab);
  }
  host.append(filters,el_('p','bdStat','보유 비급 조각 '+fmt(ACC.scroll)+' · '+(upgrade?'강화 '+(up?1:0)+'/1 · 실패하면 단계는 그대로, 다음 성공률 +'+LIB_TUNE.pity*100+'%p':'연구 중 '+jobs.length+'/'+libN())));
  const keys=libGroups();if(!upgrade)keys.push(...Object.keys(SECRET));{const S=SECT.load();for(let i=keys.length-1;i>=0;i--)if(!pathSeen(keys[i],S))keys.splice(i,1);}
  keys.sort((a,b)=>(up?.k===b)-(up?.k===a)||mugGr(MUG[a])-mugGr(MUG[b]));   // 강화 중인 무공은 맨 위
  for(const k of keys){
    if(studyFilter!=='all'&&studyType(k)!==studyFilter&&up?.k!==k)continue;
    const row=el_('div','studyRow'),title=el_('div','studyTitle'),cells=el_('div','studyCells');
    row.dataset.skill=k;
    const level=studyLevel(k),ids=groupSkills(k),owned=ids.filter(id=>DISC.own(id)),full=owned.length===ids.length;
    const job=upgrade?(up?.k===k?up:null):jobs.find(j=>j.k===k),ready=upgrade&&job&&mupDone(),amount=studyCost(k,upgrade);
    const art=!upgrade&&ART_SECT[k],have=art?bookHave(k):ACC.scroll;
    const fee=(art?art+' 조각 ':'비급 조각 ')+fmt(have)+'/'+amount;
    const off=!upgrade&&!full&&!pathOpen(k),locked=off||!upgrade&&!wakeOk(k)||SECRET[k]&&!full&&!studyOptions(k).length;
    const condition=off?'우리 문파가 고르지 않은 무공':!upgrade&&!wakeOk(k)?wakeTxt(k):locked?secretBlock(k):fee;
    title.append(studyIcon(k),el_('b',null,studyName(k)+(upgrade?' +'+level:'')),el_('small',null,gradeName(k)));
    for(const id of ids){
      const known=DISC.own(id);
      const cell=btn_('studyCell'+(known?'':' locked'),null,()=>mwAsk(MUG[id].n+' · '+(CS_DEF[id]?natureLabel(id)+' · ':'')+MUG[id].d+' · '+(known?'습득 완료':upgrade?'연구 탭에서 습득':condition),null,$('#sectM')));
      cell.setAttribute('aria-label',MUG[id].n+(known?' 습득':' 잠김'));
      cell.append(studyIcon(id));if(!known)cell.append(el_('span',null,'🔒'));cells.append(cell);
    }
    const info=el_('small','studyInfo'),act=btn_('svBtn red',null,()=>{
      if(ready){const o=mupClaim();if(o){SND.sfx(o.ok?'sfx_level_up':'sfx_hurt');devToast('',mupTxt(o));}sectRender();lobbyInfo();return;}
      if(job){
        mwAsk(studyName(k)+(upgrade?' 강화를':' 연구를')+' 금자 '+procedurePrice(job)+'개로 즉시 완료할까요?',()=>{
          if(!(upgrade?mupRush():studyRush(job)))devToast('','남은 시간과 금자를 확인하세요');
          sectRender();lobbyInfo();
        },$('#sectM'));return;
      }
      if(!upgrade&&full){mwAsk(ids.map(id=>MUG[id].n+' · '+(CS_DEF[id]?natureLabel(id)+' · ':'')+MUG[id].d).join(' / '),null,$('#sectM'));return;}
      const out=upgrade?mupStart(k):study(k);
      devToast('',out?studyName(k)+(upgrade?' 강화 시작':' 연구 시작'):(upgrade?'강화':'연구')+' 조건과 조각을 확인하세요');
      sectRender();lobbyInfo();
    });
    if(ready){
      act.textContent='결과 확인';info.textContent='강화가 끝났습니다 · 성공 '+mupRate(k)+'%';
    }else if(upgrade&&!job){
      act.textContent=!owned.length?'잠김':amount?'강화':'최대';
      act.disabled=!!up||!owned.length||!amount||have<amount;
      info.textContent=!owned.length?'무공 습득 필요':!amount?'최대 강화 +10':fee+' · '+durTxt(mupHours(k)*3600)+' · 성공 '+mupRate(k)+'% · 효과 +'+level*2+'% → +'+(level+1)*2+'%';
    }else if(job){
      act.textContent='가속 · 금자 '+procedurePrice(job);act.disabled=ACC.geum<procedurePrice(job);
      act.dataset.procedure='';act.dataset.until=job.until;
      const bar=el_('progress');bar.max=job.until-job.start;bar.value=Math.max(0,SNOW()-job.start);bar.dataset.start=job.start;
      info.append(bar,tmEl('span',null,job.until,' 남은 시간 '));if(upgrade)info.append(' · 성공 '+mupRate(k)+'%');
    }else{
      act.textContent=full?'도감':'연구';
      act.disabled=!full&&(locked||have<amount||jobs.length>=libN());
      info.textContent=full?'습득 완료':!wakeOk(k)?condition:condition+' · '+durTxt(studyHours(k)*3600);
    }
    row.append(title,cells,act,info);host.append(row);
  }
}
