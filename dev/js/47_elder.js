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
function bodyElder(P_){const S=SECT.load(),lv=S.lv.elder|0;P_.append(el_('p','sd',UNLOCK_TXT.elder));if(!lv)return;
  const n=eldN(S),f=elderFx(),list=[];for(let i=0;i<n;i++)list.push({t:'elder',b:'elder',i});
  P_.append(el_('p','bdStat','자리 '+f.n+'/'+n+' · 배율 ×'+(+lvv('elder','mul',lv).toFixed(2))),el_('p','bdStat eldSum',eldTxt(f)));
  P_.append(btn_('svBtn asgAutoB','⚡ 자동 배치',()=>{const c=asgAuto(list);SND.sfx('sfx_click');devToast('',c?c+'칸 배치':'임명할 제자가 없습니다');sectRender();}));
  const g=el_('div','trnGrid');for(const a of list){const id=asgGet(a),q=id!=null&&DISC.load().list.find(q=>q.id===id);g.append(cardSlot(a,'장로 '+(a.i+1),q?['Lv'+q.lv]:[]));}
  for(let i=n;i<3;i++)g.append(lockSlot('장로 '+(i+1),i));
  P_.append(g,el_('p','sd','Lv'+ELD_LV+' 이상 제자를 임명합니다. 장로는 출전·협행·표행·폐관을 할 수 없고, 연무장 수련은 함께 할 수 있습니다. 기본 호법으로 하는 판에는 보너스가 없습니다.'));}
