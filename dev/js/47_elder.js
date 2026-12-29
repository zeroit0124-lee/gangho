/* ---------- 장로원 (PLAN §3-13·§0-5). 진짜 값은 SECT.d.elder=[id|null]×3, DISC pos.elder 는 거울 ---------- */
const ELD_LV=21,ELD_OUT=.03,ELD_TAKE=.02,ELD_WAIT=12*3600000;
const eldData=(S=SECT.load())=>S.elder||(S.elder=[null,null,null]);
const eldN=(S=SECT.load())=>slotsOf('elder','seat',S.lv.elder|0);
const eldWait=q=>Math.max(0,((q&&q.eld)||0)-SNOW());
const eldList=()=>eldData().slice(0,eldN()).filter(id=>id!=null).map(id=>DISC.load().list.find(q=>q.id===id)).filter(Boolean);
/* 문원 전체 전투 보너스: 장로 1명당 피해 +3% · 받는 피해 −2% × 장로원 배율 × (1 + 당주 심성 최대 20%) */
function elderFx(){const L=SECT.load().lv.elder|0,n=L?eldList().length:0,m=n*lvv('elder','mul',L)*(1+dangEff('elder'));return{n,out:ELD_OUT*m,take:ELD_TAKE*m};}
const eldTxt=f=>'문원 전체 피해 +'+bagPct(f.out)+' · 받는 피해 −'+bagPct(f.take);
function eldMirror(){const D=DISC.load();D.pos=D.pos||{head:null};D.pos.elder=eldData().filter(id=>id!=null);DISC.save();}
/* 자리 i 에 id (null = 해임). 자리에서 내려온 장로는 12시간 출전 불가 */
function eldSet(i,id){const S=SECT.load(),L=eldData(S),old=L[i];if(old===id)return;
  if(old!=null){const o=DISC.load().list.find(q=>q.id===old);if(o)o.eld=SNOW()+ELD_WAIT;}
  L[i]=id;eldMirror();SECT.save();}
/* 임명할 수 없는 까닭 */
const eldCan=(q,i)=>asgCan(q,{t:'elder',b:'elder',i});
/* 해임·교체는 한 번 더 확인 */
function eldConfirm(host,q,ok){const d=dlgBox(host,q.n+' 장로를 해임할까요?');d.c.append(el_('p',null,'해임하면 12시간 동안 출전할 수 없습니다'));d.btns(btn_('sbtn sub','취소',d.close),btn_('sbtn gold','해임',()=>{d.close();ok();}));}
function elderSeats(P_){const S=SECT.load(),lv=S.lv.elder|0;P_.append(el_('p','sd',UNLOCK_TXT.elder));if(!lv)return;
  const n=eldN(S),f=elderFx(),list=[];for(let i=0;i<n;i++)list.push({t:'elder',b:'elder',i});
  P_.append(el_('p','bdStat','자리 '+f.n+'/'+n+' · 배율 ×'+(+lvv('elder','mul',lv).toFixed(2))),el_('p','bdStat eldSum',eldTxt(f)));
  P_.append(btn_('svBtn asgAutoB','⚡ 자동 배치',()=>{const c=asgAuto(list);SND.sfx('sfx_click');devToast('',c?c+'칸 배치':'임명할 제자가 없습니다');sectRender();}));
  const g=el_('div','trnGrid');for(const a of list){const id=asgGet(a),q=id!=null&&DISC.load().list.find(q=>q.id===id);g.append(cardSlot(a,'장로 '+(a.i+1),q?['Lv'+q.lv]:[]));}
  for(let i=n;i<3;i++)g.append(lockSlot('장로 '+(i+1),i));
  P_.append(g,el_('p','sd','Lv'+ELD_LV+' 이상 제자를 임명합니다. 장로는 출전·협행·표행·폐관을 할 수 없고, 연무장 수련은 함께 할 수 있습니다. 기본 호법으로 하는 판에는 보너스가 없습니다.'));}

const PROCEDURES={wash:{name:'벌모세수',hours:24,need:30},calm:{name:'주화입마 치료',hours:8,need:20}};
const procedureList=()=>DISC.load().procedures||=[];
const procedureOf=q=>procedureList().find(j=>j.doc===q.id||j.patient===q.id);
const innerFamily=q=>q.qi?.lock||qiFamily(q.eq.si);
function procedureBlock(kind,a,b){
  const def=PROCEDURES[kind];
  if(!def||!SECT.load().lv.elder||!a||!b||a===b)return '시술자와 대상을 선택하세요';
  if([a,b].some(q=>!DISC.load().list.includes(q)||NOFIGHT[postOf(q)]||asgRole(q.id)||q.post))return '다른 작업 중';
  if(injLeft(a)||a.deviation||a.blockedMeridian)return '건강한 시술자 필요';
  if(innerFamily(a)!==innerFamily(b))return '동일 속성 필요';
  if(kind==='wash'?a.lv<35:rlmOf(a)<3)return kind==='wash'?'Lv35 이상 필요':'절정 이상 필요';
  if(qiTick(a).years<def.need)return '내공 '+def.need+'년 필요';
  if(kind==='calm'&&!b.deviation)return '주화입마 상태가 아닙니다';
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
  else {b.blockedMeridian=false;b.tal=mythTal();}
  qiTick(a).years/=2;a.inj=SNOW()+3600000;a.injWhy='procedure';
  DISC.save();return true;
}
function bodyElder(host){
  if(!SECT.load().lv.elder)return;
  const view=buildingView.elder||'transfer';
  if(view==='transfer'){
    host.append(btn_('svBtn','전수 대상 선택',()=>{show('#sectM',false);mwBackTo=()=>{sectOpen();sectSel='elder';sectRender();};mwOpen('tr');}));
    return;
  }
  for(const j of procedureList()){
    if(j.kind!==view)continue;
    const cost=procedurePrice(j);
    host.append(btn_('svBtn',PROCEDURES[j.kind].name+' · '+(cost?'즉시 완료 금자 '+cost:'완료'),()=>{
      if(!procedureFinish(j,true))devToast('','금자 부족');sectRender();lobbyInfo();
    }));
  }
  const choose=label=>{
    const el=el_('select','svBtn');el.setAttribute('aria-label',label);
    el.append(new Option(label,''));
    for(const q of DISC.load().list)el.append(new Option(q.n+' Lv'+q.lv+' · '+qiElements[innerFamily(q)],q.id));
    host.append(el);return el;
  };
  const doc=choose('시술자'),patient=choose('대상');
  for(const [kind,d] of Object.entries(PROCEDURES))if(kind===view)host.append(btn_('svBtn',d.name+' · '+d.hours+'시간',()=>{
    const a=tsFind(+doc.value),b=tsFind(+patient.value),why=procedureBlock(kind,a,b);
    if(why)return devToast('',why);
    mwAsk(d.name+' · '+b.n+(kind==='wash'?'의 기존 체질이 바뀝니다.':'.')+' 완료 시 '+a.n+'의 내공 절반과 부상 1시간이 발생합니다.',()=>{
      if(procedureStart(kind,a,b))sectRender();
    },$('#sectM'));
  }));
}
