/* ---------- 장로원 (PLAN §3-13·§0-5). 진짜 값은 SECT.d.elder=[id|null]×3, DISC pos.elder 는 거울 ---------- */
const ELD_LV=21,ELD_WAIT=12*3600000;
const eldData=(S=SECT.load())=>S.elder||(S.elder=[null,null,null]);
const eldN=(S=SECT.load())=>slotsOf('elder','seat',S.lv.elder|0);
const eldWait=q=>Math.max(0,((q&&q.eld)||0)-SNOW());
const eldList=()=>eldData().slice(0,eldN()).filter(id=>id!=null).map(id=>DISC.load().list.find(q=>q.id===id)).filter(Boolean);
/* 장로 세 자리 (사용자 12/31): 0 대장로 = 전투, 1 내전 = 생산·제작, 2 외전 = 협행·호위.
   보너스 = (장로원 Lv × 0.2% + 자질 1점당 0.3% + 맞는 재능 2%) × (1 + 장문인 심성 효율) */
const ELD_SEAT=[{n:'대장로',ab:['gn','ng'],tal:['veteran']},{n:'내전 장로',ab:['os'],tal:['gyeongse','geosang']},{n:'외전 장로',ab:['sb'],tal:['cheonri','pyosa']}],ELD_ORDER=[1,0,2];
const eldAb=(q,i)=>Math.max(...ELD_SEAT[i].ab.map(k=>Math.min(JL_MAX,jl(q)[k]))),eldFit=(q,i)=>ELD_SEAT[i].tal.some(l=>hasLife(q,l));
const eldPower=(q,i)=>((SECT.load().lv.elder|0)*.002+eldAb(q,i)*.003+(eldFit(q,i)?.02:0))*(1+dangEff('elder'));
function eldVal(i){if(i>=eldN())return 0;const id=eldData()[i],q=id!=null&&DISC.load().list.find(q=>q.id===id);return q?eldPower(q,i):0;}
const eldInfo=(q,i)=>ELD_SEAT[i].ab.map(k=>JLN[k]+' '+jl(q)[k]).join(' · ')+' · 보너스 +'+bagPct(eldPower(q,i));
let duelEld=null;   // 대련에서 다른 배치의 값을 잴 때만 그 문파의 대장로 보정으로 바꾼다
const elderFx=()=>{const v=duelEld??eldVal(0);return{out:v,take:v*2/3};};
function eldLines(){const f=elderFx(),a=eldVal(1),b=eldVal(2);return['대장로 · 피해 +'+bagPct(f.out)+' · 받는 피해 −'+bagPct(f.take),'내전 · 장원 생산·제작·연단 효율 +'+bagPct(a),'외전 · 협행·호위 은자 +'+bagPct(b)+' · 협행 실패 −'+pct(b*50)+'%p'];}
function eldMirror(){const D=DISC.load();D.pos=D.pos||{head:null};D.pos.elder=eldData().filter(id=>id!=null);DISC.save();}
/* 자리 i 에 id (null = 해임). 자리에서 내려온 장로는 12시간 출전 불가 */
function eldSet(i,id){const S=SECT.load(),L=eldData(S),old=L[i];if(old===id)return;
  if(old!=null){const o=DISC.load().list.find(q=>q.id===old);if(o)o.eld=SNOW()+ELD_WAIT;}
  L[i]=id;eldMirror();SECT.save();}
/* 임명할 수 없는 까닭 */
const eldCan=(q,i)=>asgCan(q,{t:'elder',b:'elder',i});
/* 해임·교체는 한 번 더 확인 */
function eldConfirm(host,q,ok){const d=dlgBox(host,q.n+' 장로를 해임할까요?');d.c.append(el_('p',null,'해임하면 12시간 동안 출전할 수 없습니다'));d.btns(btn_('sbtn sub','취소',d.close),btn_('sbtn gold','해임',()=>{d.close();ok();}));}
const PROCEDURES={wash:{name:'벌모세수',hours:24,need:30,rank:4},calm:{name:'주화입마 치료',hours:8,need:20,rank:3}};
const procedureList=()=>DISC.load().procedures||=[];
const procedureOf=q=>procedureList().find(j=>j.doc===q.id||j.patient===q.id);
const innerFamily=q=>q.qi?.lock||qiFamily(q.eq.si);
const treatmentKind=q=>q.blockedMeridian?'wash':q.deviation?'calm':null;
function procedureBlock(kind,a,b){
  const def=PROCEDURES[kind];
  if(!def||!SECT.load().lv.elder||!a||!b||a===b)return '시술자와 대상을 선택하세요';
  if([a,b].some(q=>!DISC.load().list.includes(q)||NOFIGHT[postOf(q)]||asgRole(q.id)||q.post))return '다른 작업 중';
  if(injLeft(a)||a.deviation||a.blockedMeridian)return '건강한 시술자 필요';
  if(innerFamily(a)!==innerFamily(b))return '동일 속성 필요';
  if(rlmOf(a)<def.rank||(kind==='wash'&&a.lv<=REALM[def.rank-1][0]))return REALM[def.rank][1]+' 이상 필요';
  if(qiTick(a).years<def.need)return '내공 '+def.need+'년 필요';
  if(kind!==treatmentKind(b))return '치료 대상이 아닙니다';
  return '';
}
function procedureStart(kind,a,b){
  if(procedureBlock(kind,a,b))return false;
  procedureList().push({kind,doc:a.id,patient:b.id,until:SNOW()+PROCEDURES[kind].hours*3600000});
  DISC.save();return true;
}
const procedurePrice=j=>Math.max(0,Math.ceil((j.until-SNOW())/3600000));
function procedureFinish(j,rush=false){
  const jobs=procedureList(),i=jobs.indexOf(j);
  if(i<0)return false;
  const a=tsFind(j.doc),b=tsFind(j.patient),cost=procedurePrice(j);
  if(!a||!b||(cost&&(!rush||ACC.geum<cost)))return false;
  if(cost)store.set('gh-geum',String(ACC.geum-cost));
  jobs.splice(i,1);
  if(j.kind==='calm')b.deviation=false;
  else {b.deviation=false;b.blockedMeridian=false;b.tal=mythTal(Math.random,eqWeapon(b.eq));}
  qiTick(a).years/=2;a.inj=SNOW()+3600000;a.injWhy='procedure';
  DISC.save();return true;
}
function bodyElder(host){
  if(!SECT.load().lv.elder)return;
  const view=buildingView.elder||'transfer';
  if(view==='transfer'){
    tsView(host);
    return;
  }
  const list=DISC.load().list;
  const patients=list.filter(q=>treatmentKind(q)&&!procedureOf(q));
  host.append(el_('p','sd','주화입마 · 8시간 / 절맥 · 24시간 (체질 변환 포함)\n두 증상이 함께 있으면 절맥 시술로 모두 치료합니다.'));
  for(const j of procedureList()){
    const a=tsFind(j.doc),b=tsFind(j.patient),cost=procedurePrice(j);
    const row=el_('div','washRow');
    row.append(el_('b',null,(b?.n||'대상 없음')+' · '+(j.kind==='wash'?'벌모세수':'주화입마 치료')),
      el_('p','sd','시술자 '+(a?.n||'없음')));
    const finish=rush=>{
      if(!procedureFinish(j,rush)){devToast('','시술 상태와 보유 금자를 확인하세요');return;}
      sectRender();lobbyInfo();devToast('',b.n+' 치료 완료');
    };
    if(cost){
      const rush=btn_('svBtn washRush','가속 · 금자 '+cost,()=>{
        const price=procedurePrice(j);
        if(!price)return finish(false);
        mwAsk(b.n+'의 시술을 금자 '+price+'개로 즉시 완료할까요?',()=>finish(true),$('#sectM'));
      });
      rush.dataset.until=j.until;rush.dataset.procedure='';rush.disabled=ACC.geum<cost;
      row.append(tmEl('p','sd',j.until,'남은 시간 '),rush);
    }else row.append(btn_('svBtn red washFinish','치료 완료',()=>finish(false)));
    host.append(row);
  }
  if(!patients.length&&!procedureList().length)host.append(el_('p','sd','주화입마나 절맥을 치료할 제자가 없습니다.'));
  for(const b of patients)washPatient(host,b,list);
}
function washPatient(host,b,list){
  const kind=treatmentKind(b),def=PROCEDURES[kind];
  const symptoms=[b.deviation&&'주화입마',b.blockedMeridian&&'절맥'].filter(Boolean).join(' · ');
  const row=el_('div','washRow'),pair=el_('div','washPair'),target=el_('div','asgSlot');
  row.dataset.patient=b.id;
  const portrait=q=>gradeCard({k:'q',id:q.id},'seat',72,90);
  target.append(el_('small',null,'치료 대상'),portrait(b),el_('span',null,b.n));
  const req=REALM[def.rank][1]+' 이상 · 동일 속성 · 내공 '+def.need+'년 이상';
  let doctor=null;
  const slot=btn_('asgSlot washSlot',null,()=>{
    const box=sheetBox(b.n+' · 시술자 선택'),choices=el_('div','asgList');
    box.append(el_('p','sd',req),choices);
    for(const q of list){
      if(procedureBlock(kind,q,b))continue;
      const pick=btn_('asgCand',null,()=>{doctor=q;sheetClose();paint();});
      pick.dataset.doc=q.id;
      pick.append(portrait(q),el_('span','tx',q.n+' Lv'+q.lv+' · 내공 '+Math.floor(q.qi.years)+'년'));
      choices.append(pick);
    }
    if(!choices.children.length)choices.append(el_('p','sd','조건에 맞는 건강한 시술자가 없습니다.'));
  });
  const start=btn_('svBtn red washStart','시술 시작 · '+def.hours+'시간',()=>{
    const a=doctor;
    mwAsk(b.n+'의 '+symptoms+' 치료'+(kind==='wash'?' 및 체질 변환':'')+'을 시작할까요? 완료 시 '+a.n+'의 내공이 절반으로 줄고 1시간 부상을 입습니다.',()=>{
      if(!procedureStart(kind,a,b))devToast('','배치 상태와 시술 조건을 다시 확인하세요');
      sectRender();
    },$('#sectM'));
  });
  function paint(){
    slot.replaceChildren(el_('small',null,'시술자'),doctor?portrait(doctor):el_('i',null,'+'),el_('span',null,doctor?doctor.n:'빈 칸'));
    start.disabled=!doctor;
  }
  paint();pair.append(target,slot);
  const busy=NOFIGHT[postOf(b)]||asgRole(b.id)||b.post;
  slot.disabled=!!busy;
  row.append(el_('b',null,symptoms+' · '+qiElements[innerFamily(b)]),pair,el_('p','sd',busy?'대상의 기존 작업을 먼저 해제하세요':req),start);
  host.append(row);
}
