/* ---------- 장경각 (PLAN §3-6). 진짜 값은 SECT.d.lib2 = [{q,job:'frag'|'pf',id,h?,until?}|null]×3, post='lib' 은 옛 화면용 거울 ---------- */
const PF_JOB={12:{n:1,tier:2},24:{n:2.5,tier:3}};
const libData=(S=SECT.load())=>S.lib2||(S.lib2=[null,null,null]);
const libN=(S=SECT.load())=>slotsOf('lib','job',S.lv.lib|0);
const libOf=id=>libData().find(e=>e&&e.q===id)||null;
const libQ=id=>DISC.load().list.find(q=>q.id===id)||null;
/* 부관 자질은 dangEff에서 이미 절반 반영한다. */
function libCut(q){let f=workFactor('lib');
  // 연구자 본인이 장문인인 경우 무학종사를 중복 반영하지 않는다.
  const personal=hasLife(q,'muhak');
  const other=roleSum('lib',m=>m!==q&&hasLife(m,'muhak')?1:0);
  return f*(personal?.67:1)*(1-.33*other)/workMul(q,'lib');}
/* 제자 1명당 시간당 조각. 학재: 연구생 본인 +30%, 당주이면 전체 +10% (무학종사 시간 단축과 함께 적용) */
const HAK_ME=.3,HAK_ALL=.1;
const hakMul=q=>{return(hasLife(q,'hakjae')?1+HAK_ME:1)*(1+HAK_ALL*roleSum('lib',m=>m!==q&&hasLife(m,'hakjae')?1:0));};
function libRate(q){const L=SECT.load().lv.lib|0;return L?lvv('lib','frag',L)/libCut(q)*hakMul(q)*(1+perOf(q,'frag')):0;}
const libPick=()=>'scroll';
/* 숙련 연구를 할 수 있는 무공: 장착 + 익힌 것 중 S 가 아닌 것 */
const libPfList=q=>[...new Set([...eqOpenIds(q),...Object.keys(q.pf||{})])].filter(id=>MUG[id]&&pfRank(q,id)<4);
const pfGain=(q,id,h)=>PF_JOB[h].n*pfMul(q,id);
const pfTxt=v=>+v.toFixed(2);
/* lib2 와 post='lib' 맞추기. 옛 화면·변환 전 저장에서 바꾼 것도 여기서 흡수한다 */
function libSync(){const S=SECT.load(),D=DISC.load(),L=libData(S),n=libN(S),seen=new Set();let ch=false,dch=false;
  L.forEach((e,i)=>{if(!e)return;const q=libQ(e.q);if(!q||q.post!=='lib'||i>=n||seen.has(e.q)){L[i]=null;ch=true;}else seen.add(e.q);});
  for(const q of D.list){if(q.post!=='lib'||seen.has(q.id))continue;let i=0;while(i<n&&L[i])i++;
    if(i<n){L[i]={q:q.id,job:'frag',id:libPick(S)};seen.add(q.id);ch=true;}else{q.post=S.trn.includes(q.id)?'train':null;dch=true;}}
  if(ch)SECT.save();if(dch)DISC.save();}
function libSet(i,id){const S=SECT.load(),L=libData(S),old=L[i],q=id==null?null:libQ(id);
  if(old&&old.q!==id){const o=libQ(old.q);if(o&&o.post==='lib')o.post=S.trn.includes(o.id)?'train':null;L[i]=null;}
  if(q){const j=L.findIndex(e=>e&&e.q===id);if(j!==i){L[i]=j>=0?L[j]:{q:id,job:'frag',id:libPick(S)};if(j>=0)L[j]=null;}q.post='lib';}
  DISC.save();SECT.save();}
/* 할 일 바꾸기. 진행 중인 숙련 연구는 버려진다(보상 없음) */
function libFragJob(i){sectTick();const e=libData()[i];if(!e)return false;
  libData()[i]={q:e.q,job:'frag',id:libPick()};SECT.save();return true;}
function libPfStart(i,mid,h){sectTick();const S=SECT.load(),e=libData(S)[i],q=e&&libQ(e.q),J=PF_JOB[h];
  if(!q||!J||tierOf(S.lv.lib)<J.tier||!libPfList(q).includes(mid))return false;
  libData(S)[i]={q:e.q,job:'pf',id:mid,h,until:SNOW()+Math.round(h*3600000*libCut(q))};SECT.save();return true;}
/* 끝난 숙련 연구 반영 (접속하지 않은 동안 끝난 것 포함) */
function libDone(S,D){let n=0;for(const e of libData(S)){if(!e||e.job!=='pf'||!e.until||SNOW()<e.until)continue;const q=D.list.find(q=>q.id===e.q);if(!q)continue;
    const v=pfGain(q,e.id,e.h);q.pf=q.pf||{};q.pf[e.id]=(q.pf[e.id]||0)+v;e.until=0;e.got=v;n++;}
  if(n){SECT.save();DISC.save();}return n;}
// 기존 대상별 소수 진행도도 일반 조각 진행도에 한 번 합산한다.
function libTick(S,D,hr){
  let progress=Object.values(S.rp2||{old:S.rp||0}).reduce((v,x)=>v+(Number(x)||0),0);
  for(const e of libData(S)){
    if(e?.job!=='frag')continue;
    const q=libQ(e.q);if(!q)continue;
    e.id=libPick();progress+=libRate(q)*hr;
  }
  const count=Math.floor(progress);
  if(count)addScroll(count);
  S.rp2={scroll:progress-count};S.rt='';S.rp=0;
}
function libJobTxt(e,q){
  if(e.job==='frag')return ['비급 조각 생산','시간당 '+libRate(q).toFixed(2)+'개 · 다음 조각 '+Math.floor((SECT.load().rp2?.scroll||0)*100)+'%'];
  if(e.until)return['숙련 연구 · '+MUG[e.id].n,e.h+'시간 과정 · +'+pfTxt(pfGain(q,e.id,e.h))+'판'];
  return['숙련 연구 끝 · '+MUG[e.id].n,'+'+pfTxt(e.got||0)+'판 올랐습니다. 다음 할 일을 고르세요'];}
function libJobSheet(i){const S=SECT.load(),e=libData(S)[i],q=libQ(e.q),box=sheetBox(q.n+' · 할 일 고르기'),list=el_('div','asgList');
  const done=ok=>{if(!ok){devToast('','할 수 없습니다');return;}SND.sfx('sfx_click');sheetClose();sectRender();};
  const pick=f=>{if(e.job==='pf'&&e.until){const d=dlgBox($('#sectM'),'진행 중인 숙련 연구를 그만둘까요?');d.c.append(el_('p',null,'지금까지의 시간은 사라집니다'));d.btns(btn_('sbtn sub','취소',d.close),btn_('sbtn gold','그만두기',()=>{d.close();done(f());}));}else done(f());};
  const frag=btn_('svBtn libFrag',e.job==='frag'?'비급 조각 생산 중':'비급 조각 생산',()=>pick(()=>libFragJob(i)));
  frag.disabled=e.job==='frag';list.append(frag);
  list.append(el_('div','sh','숙련 연구'));
  if(tierOf(S.lv.lib)<2)list.append(el_('p','sd','장경각 Lv10부터 할 수 있습니다.'));
  else{const ids=libPfList(q);if(!ids.length)list.append(el_('p','sd','연구할 무공이 없습니다. 익힌 무공이 모두 S 입니다.'));
    for(const id of ids){const r=el_('div','srow libPfRow'),b=el_('b',null,MUG[id].n+' ');b.append(el_('small',null,'숙련 '+RANKN[pfRank(q,id)]));r.append(b);
      for(const h of [12,24]){if(tierOf(S.lv.lib)<PF_JOB[h].tier){r.append(el_('small','libLock',h+'시간 과정 Lv20'));continue;}
        const bt=btn_('svBtn libPf',null,()=>pick(()=>libPfStart(i,id,h)));bt.append(el_('span',null,durTxt(h*3600*libCut(q))),el_('span',null,'+'+pfTxt(pfGain(q,id,h))+'판'));bt.dataset.m=id;bt.dataset.h=h;r.append(bt);}
      list.append(r);}}
  box.append(list);}
function bodyLib(P_){
  const S=SECT.load(),upgrade=buildingView.lib==='upgrade';
  studyPanel(P_,upgrade);if(upgrade)return;
  const jobs=libData(S).slice(0,libN(S));
  P_.append(el_('div','sh','제자별 조각·숙련 연구'));
  if(!jobs.some(Boolean))P_.append(el_('p','sd','배치 탭에서 연구 제자를 지정하세요.'));
  jobs.forEach((e,i)=>{
    const q=e&&libQ(e.q);if(!q)return;
    const tx=el_('div','libJob'),[title,desc]=libJobTxt(e,q);
    tx.append(el_('b',null,q.n+' · '+title),el_('small',null,desc));
    if(e.job==='pf'&&e.until)tx.append(tmEl('small','libTm',e.until,'남은 '));
    const btn=btn_('svBtn libJobB','연구 대상 변경',()=>libJobSheet(i));
    btn.dataset.i=i;tx.append(btn);P_.append(tx);
  });
}

// 행낭과 장경각은 같은 비급 조각 잔액을 쓴다.
const LIB_TUNE={cost:[5,10,15,20,25,30,40,50,70,100],hours:[1,3,6],bonus:.02};
const libGroups=()=>[...new Set([...Object.keys(CS_DEF).map(setOf),...Object.keys(SIM_DEF),...Object.keys(MV_DEF),...Object.keys(EX_DEF)])];
const groupSkills=k=>SETS[k]?.slice(1)||[k];
const studyName=k=>SETS[k]?.[0]||MUG[k].n;
const studyLevel=k=>DISC.load().study?.[k]||0;
const studyJobs=(S=SECT.load())=>S.studies||=[];
function studyOptions(k){
  if(SECRET[k])return !DISC.own(k)&&DISC.load().list.some(q=>pfRank(q,SECRET[k][1])===4)?[k]:[];
  return libGroups().includes(k)?groupSkills(k).filter(id=>!DISC.own(id)):[];
}
function studyCost(k,upgrade=false){
  return upgrade?LIB_TUNE.cost[studyLevel(k)]:SECRET[k]?5:mgCost(k).frag||5;
}
// 무학종사 연구생의 기존 시간 단축 효과는 가장 높은 한 명만 적용한다.
function studyHours(k){
  const team=libData().filter(Boolean).map(e=>libQ(e.q)).filter(Boolean);
  return LIB_TUNE.hours[mugGr(MUG[k])]*Math.min(libCut(null),...team.map(libCut));
}
function study(k,upgrade=false,rnd=Math.random){
  const S=SECT.load(),D=DISC.load();
  if(!S.lv.lib||!MUG[k])return null;
  const amount=studyCost(k,upgrade);
  if(!amount||ACC.scroll<amount)return null;
  if(upgrade){
    if(!libGroups().includes(k)||!groupSkills(k).some(id=>DISC.own(id)))return null;
    const level=studyLevel(k);
    store.set('gh-scroll',String(ACC.scroll-amount));
    if(rnd()>=(100-level*10)/100)return false;
    D.study||={};D.study[k]=level+1;DISC.save();return k;
  }
  const ids=studyOptions(k),jobs=studyJobs(S);
  if(!ids.length||jobs.length>=libN(S)||jobs.some(j=>j.k===k))return null;
  const id=ids[Math.floor(rnd()*ids.length)];
  store.set('gh-scroll',String(ACC.scroll-amount));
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
  if(changed){DISC.save();SECT.save();}
}
function studyRush(job){
  if(!studyJobs().includes(job))return false;
  const cost=procedurePrice(job);
  if(!cost||ACC.geum<cost)return false;
  store.set('gh-geum',String(ACC.geum-cost));job.until=SNOW();finishStudies();return true;
}
const studyTypes={all:'전체',sword:'검법',dagger:'암기',common:'공통',sim:'심법',mv:'경공',ex:'외공',secret:'비전'};
const studyType=k=>CS_DEF[k]?.common?'common':CS_DEF[k]?.w||MUG[k].k;
let studyFilter='all';
function studyIcon(id){
  const icon=el_('img','studyIcon');icon.alt=MUG[id].n;
  const src=SKI[icOf(id)];if(!src)return el_('b','studyIcon',MUG[id].hz||MUG[id].n[0]);
  icon.src=src;return icon;
}
function studyPanel(host,upgrade=false){
  finishStudies();
  const jobs=studyJobs(),filters=el_('div','studyFilters');
  if(upgrade&&studyFilter==='secret')studyFilter='all';
  for(const [key,name] of Object.entries(studyTypes)){
    if(upgrade&&key==='secret')continue;
    const tab=btn_('svBtn'+(key===studyFilter?' red':''),name,()=>{
      studyFilter=key;sectRender();const body=$('#svBody .bdBody');body.scrollTop=0;body.querySelector('[data-type="'+key+'"]').scrollIntoView({block:'nearest',inline:'nearest'});
    });
    tab.dataset.type=key;tab.setAttribute('aria-pressed',String(key===studyFilter));filters.append(tab);
  }
  host.append(filters,el_('p','bdStat','보유 비급 조각 '+fmt(ACC.scroll)+' · '+(upgrade?'실패 시 조각 소모 · 단계 유지':'연구 중 '+jobs.length+'/'+libN())));
  const keys=libGroups();if(!upgrade)keys.push(...Object.keys(SECRET));
  keys.sort((a,b)=>mugGr(MUG[a])-mugGr(MUG[b]));
  for(const k of keys){
    if(studyFilter!=='all'&&studyType(k)!==studyFilter)continue;
    const row=el_('div','studyRow'),title=el_('div','studyTitle'),cells=el_('div','studyCells');
    row.dataset.skill=k;
    const level=studyLevel(k),ids=groupSkills(k),owned=ids.filter(id=>DISC.own(id)),full=owned.length===ids.length;
    const job=jobs.find(j=>j.k===k),amount=studyCost(k,upgrade);
    const have=ACC.scroll;
    const fee='비급 조각 '+fmt(have)+'/'+amount;
    const locked=SECRET[k]&&!full&&!studyOptions(k).length;
    const condition=locked?MUG[SECRET[k][1]].n+' 숙련 S 필요':fee;
    title.append(studyIcon(k),el_('b',null,studyName(k)+(upgrade?' +'+level:'')),el_('small',null,gradeName(k)));
    for(const id of ids){
      const known=DISC.own(id);
      const cell=btn_('studyCell'+(known?'':' locked'),null,()=>mwAsk(MUG[id].n+' · '+(CS_DEF[id]?natureLabel(id)+' · ':'')+MUG[id].d+' · '+(known?'습득 완료':upgrade?'연구 탭에서 습득':condition),null,$('#sectM')));
      cell.setAttribute('aria-label',MUG[id].n+(known?' 습득':' 잠김'));
      cell.append(studyIcon(id));if(!known)cell.append(el_('span',null,'🔒'));cells.append(cell);
    }
    const info=el_('small','studyInfo'),act=btn_('svBtn red',null,()=>{
      if(job&&!upgrade){
        mwAsk(studyName(k)+' 연구를 금자 '+procedurePrice(job)+'개로 즉시 완료할까요?',()=>{
          if(!studyRush(job))devToast('','남은 시간과 금자를 확인하세요');
          sectRender();lobbyInfo();
        },$('#sectM'));return;
      }
      if(!upgrade&&full){mwAsk(ids.map(id=>MUG[id].n+' · '+(CS_DEF[id]?natureLabel(id)+' · ':'')+MUG[id].d).join(' / '),null,$('#sectM'));return;}
      const out=study(k,upgrade);
      devToast('',out===null?'연구 조건과 조각을 확인하세요':out===false?'강화 실패 · 단계 유지':upgrade?'강화 성공 +'+studyLevel(k):studyName(k)+' 연구 시작');
      sectRender();lobbyInfo();
    });
    if(upgrade){
      act.textContent=!owned.length?'잠김':amount?'강화':'최대';
      act.disabled=!owned.length||!amount||have<amount;
      info.textContent=!owned.length?'무공 습득 필요':!amount?'최대 강화 +10':fee+' · 성공 '+(100-10*level)+'% · 효과 +'+level*2+'% → +'+(level+1)*2+'%';
    }else if(job){
      act.textContent='가속 · 금자 '+procedurePrice(job);act.disabled=ACC.geum<procedurePrice(job);
      act.dataset.procedure='';act.dataset.until=job.until;
      const bar=el_('progress');bar.max=job.until-job.start;bar.value=Math.max(0,SNOW()-job.start);bar.dataset.start=job.start;
      info.append(bar,tmEl('span',null,job.until,' 남은 시간 '));
    }else{
      act.textContent=full?'도감':'연구';
      act.disabled=!full&&(locked||have<amount||jobs.length>=libN());
      info.textContent=full?'습득 완료':condition+' · '+durTxt(studyHours(k)*3600);
    }
    row.append(title,cells,act,info);host.append(row);
  }
}
