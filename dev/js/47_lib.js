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
  return f*(personal?.67:1)*(1-.33*other);}
/* 제자 1명당 시간당 조각. 학재: 연구생 본인 +30%, 당주이면 전체 +10% (무학종사 시간 단축과 함께 적용) */
const HAK_ME=.3,HAK_ALL=.1;
const hakMul=q=>{return(hasLife(q,'hakjae')?1+HAK_ME:1)*(1+HAK_ALL*roleSum('lib',m=>m!==q&&hasLife(m,'hakjae')?1:0));};
function libRate(q){const L=SECT.load().lv.lib|0;return L?lvv('lib','frag',L)/libCut(q)*hakMul(q):0;}
const libPick=S=>{const ts=libTargets();return ts.includes(S.rt)?S.rt:ts[0]||'';};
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
function libFragJob(i,target){sectTick();const S=SECT.load(),e=libData(S)[i];if(!e||!libTargets().includes(target))return false;
  libData(S)[i]={q:e.q,job:'frag',id:target};SECT.save();return true;}
function libPfStart(i,mid,h){sectTick();const S=SECT.load(),e=libData(S)[i],q=e&&libQ(e.q),J=PF_JOB[h];
  if(!q||!J||tierOf(S.lv.lib)<J.tier||!libPfList(q).includes(mid))return false;
  libData(S)[i]={q:e.q,job:'pf',id:mid,h,until:SNOW()+Math.round(h*3600000*libCut(q))};SECT.save();return true;}
/* 끝난 숙련 연구 반영 (접속하지 않은 동안 끝난 것 포함) */
function libDone(S,D){let n=0;for(const e of libData(S)){if(!e||e.job!=='pf'||!e.until||SNOW()<e.until)continue;const q=D.list.find(q=>q.id===e.q);if(!q)continue;
    const v=pfGain(q,e.id,e.h);q.pf=q.pf||{};q.pf[e.id]=(q.pf[e.id]||0)+v;e.until=0;e.got=v;n++;}
  if(n){SECT.save();DISC.save();}return n;}
/* 조각 연구: 비급마다 진행도 rp2. rt·rp 는 옛 화면용 거울(첫 조각 연구 칸) */
function libTick(S,D,hr){const ts=libTargets(),P=S.rp2||(S.rp2=S.rt?{[S.rt]:S.rp||0}:{});let first='';
  for(const e of libData(S)){if(!e||e.job!=='frag')continue;const q=D.list.find(q=>q.id===e.q);if(!q)continue;
    if(!ts.includes(e.id))e.id=ts[0]||'';if(!e.id)continue;first=first||e.id;const m=MUG[e.id];P[e.id]=(P[e.id]||0)+libRate(q)*hr;
    while(P[e.id]>=1){P[e.id]-=1;if(m.ref){const M=MG.load();M.frag[m.ref]=(M.frag[m.ref]|0)+1;MG.save();}else D.frag[e.id]=(D.frag[e.id]|0)+1;}}
  if(first){S.rt=first;S.rp=P[first]||0;}}

/* ---------- 화면 ---------- */
const libHave=t=>({got:mgFrag(t),need:mgCost(t).frag});
function libJobTxt(e,q){if(e.job==='frag'){if(!e.id)return['조각 연구','연구할 비급이 없습니다'];const h=libHave(e.id),P=SECT.load().rp2||{};
    return['조각 연구 · '+MUG[e.id].n,'조각 '+h.got+'/'+h.need+' · 시간당 '+libRate(q).toFixed(2)+'개 · 다음 조각 '+Math.round((P[e.id]||0)*100)+'%'];}
  if(e.until)return['숙련 연구 · '+MUG[e.id].n,e.h+'시간 과정 · +'+pfTxt(pfGain(q,e.id,e.h))+'판'];
  return['숙련 연구 끝 · '+MUG[e.id].n,'+'+pfTxt(e.got||0)+'판 올랐습니다. 다음 할 일을 고르세요'];}
function libJobSheet(i){const S=SECT.load(),e=libData(S)[i],q=libQ(e.q),box=sheetBox(q.n+' · 할 일 고르기'),list=el_('div','asgList');
  const done=ok=>{if(!ok){devToast('','할 수 없습니다');return;}SND.sfx('sfx_click');sheetClose();sectRender();};
  const pick=f=>{if(e.job==='pf'&&e.until){const d=dlgBox($('#sectM'),'진행 중인 숙련 연구를 그만둘까요?');d.c.append(el_('p',null,'지금까지의 시간은 사라집니다'));d.btns(btn_('sbtn sub','취소',d.close),btn_('sbtn gold','그만두기',()=>{d.close();done(f());}));}else done(f());};
  list.append(el_('div','sh','조각 연구'));const ts=libTargets();if(!ts.length)list.append(el_('p','sd','연구할 비급이 없습니다. 모든 비급 무공을 익혔습니다.'));
  for(const t of ts){const h=libHave(t),r=el_('div','srow'),b=el_('b',null,MUG[t].n+' ');b.append(el_('small',null,'조각 '+h.got+'/'+h.need));
    const on=e.job==='frag'&&e.id===t,btn=btn_('svBtn libFrag'+(on?' red':''),on?'연구 중':'연구',()=>pick(()=>libFragJob(i,t)));btn.dataset.m=t;btn.disabled=on;r.append(b,btn);list.append(r);}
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
  const ts=libTargets();P_.append(el_('div','sh','비급 해방'));if(!ts.length)P_.append(el_('p','sd','모든 비급 무공을 익혔습니다.'));
  for(const t of ts){const m=MUG[t],{got,need}=libHave(t),r=el_('div','srow libUnl'),b=el_('b',null,m.n+' ');b.append(el_('small',null,gradeName(t)+' · 조각 '+got+'/'+need+(m.ref?' (무공 탭에서 개방)':'')));r.append(b);
    if(!m.ref&&got>=need){const why=mgBlock(t),ub=btn_('svBtn red libUnlB',mgFragLabel(t,'해방'),()=>{if(!mgPay(t))return;SND.sfx('sfx_level_up');devToast('',m.n+' 해방! 내 제자 무공에서 장착하세요');sectRender();lobbyInfo();});ub.disabled=!!why;r.append(ub);}
    P_.append(r);}}

// 임시 연구·강화 비용. 기존 비급 조각을 사용한다.
const LIB_TUNE={research:5,step:5,max:5,bonus:.02};
const libGroups=()=>[...new Set(Object.keys(CS_DEF).map(setOf))];
const groupSkills=k=>SETS[k]?.slice(1)||[k];
function studyOptions(k){
  if(SECRET[k])return !DISC.own(k)&&DISC.load().list.some(q=>pfRank(q,SECRET[k][1])===4)?[k]:[];
  if(!libGroups().includes(k))return [];
  return groupSkills(k).filter(id=>!DISC.own(id));
}
const studyLevel=k=>DISC.load().study?.[k]||0;
function study(k,upgrade=false,rnd=Math.random){
  const D=DISC.load(),ids=studyOptions(k),level=studyLevel(k);
  const cost=upgrade?(level+1)*LIB_TUNE.step:LIB_TUNE.research;
  if(!SECT.load().lv.lib||ACC.scroll<cost)return null;
  let id=k;
  if(upgrade){
    if(!libGroups().includes(k)||level>=LIB_TUNE.max||!groupSkills(k).some(x=>DISC.own(x)))return null;
    D.study=D.study||{};D.study[k]=level+1;
  }else{
    if(!ids.length)return null;
    id=ids[Math.floor(rnd()*ids.length)];
    if(MUG[id].ref){const M=MG.load();M.frag[MUG[id].ref]=Math.max(M.frag[MUG[id].ref]||0,MGNEW[MUG[id].ref].need);MG.save();}
    D.own[id]=1;
  }
  store.set('gh-scroll',String(ACC.scroll-cost));DISC.save();return id;
}
function studyPanel(host,upgradeOnly=false){
  const groups=libGroups(),label=k=>SETS[k]?.[0]||MUG[k].n;
  const line=el_('div','asgBtns'),desc=el_('p','sd');
  const action=btn_('svBtn red',null,()=>{
    if(!upgradeOnly&&known()&&!studyOptions(key).length){
      mwAsk(groupSkills(key).map(id=>MUG[id].n+' · '+MUG[id].d).join(' / '),null,$('#sectM'));
      return;
    }
    const id=study(key,upgradeOnly);
    if(!id){devToast('','연구 조건 또는 보유 조각을 확인하세요');return;}
    devToast('',upgradeOnly?'강화 +'+studyLevel(id):MUG[id].n+' 습득');
    lobbyInfo();paint();
  });
  let key=upgradeOnly?groups[0]:null;
  const known=()=>groupSkills(key).some(id=>DISC.own(id));
  function pick(){
    const box=sheetBox('연구할 무공 선택'),list=el_('div','asgList');
    for(const k of [...groups,...Object.keys(SECRET)]){
      const left=studyOptions(k).length;
      const state=left?'미습득 '+left:groupSkills(k).every(id=>DISC.own(id))?'도감 보기':'S 숙련 필요';
      const option=btn_('svBtn',label(k)+' · '+state,()=>{
        key=k;sheetClose();slot.classList.add('chosen');slot.textContent=label(k)+' · 변경';paint();
      });
      option.dataset.skill=k;list.append(option);
    }
    box.append(list);
  }
  const slot=upgradeOnly?el_('select','svBtn'):btn_('svBtn studySlot','＋ 무공 선택',pick);
  if(upgradeOnly){
    for(const k of groups)slot.append(new Option(label(k),k));
    slot.onchange=()=>{key=slot.value;paint();};
  }
  function paint(){
    const left=key?studyOptions(key).length:0,lv=key?studyLevel(key):0;
    const cost=upgradeOnly?(lv+1)*LIB_TUNE.step:LIB_TUNE.research;
    const book=key&&!upgradeOnly&&!left&&known();
    desc.textContent='비급 조각 '+ACC.scroll+' · '+(upgradeOnly?'강화 +'+lv:
      !key?'빈 칸을 눌러 무공 묶음을 고르세요':left?'미습득 초식 '+left+'개 중 무작위로 하나 습득':book?'습득 완료':'S 숙련 필요');
    action.textContent=book?'도감 보기':(upgradeOnly?'강화':'연구')+' · '+cost;
    action.disabled=!key||(!book&&(ACC.scroll<cost||(upgradeOnly?!known()||lv>=LIB_TUNE.max:!left)));
  }
  line.append(slot,action);host.append(el_('div','sh',upgradeOnly?'무공 강화':'무공 연구'),line,desc);paint();
}
