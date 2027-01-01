/* ---------- 건물 본문(옛 문파 패널에서 옮김). 건물마다 새 틀이 생기는 커밋에서 하나씩 바뀐다 ----------
   효과는 아직 구간(S.b = Lv1~9 → 1, 10~19 → 2, 20~ → 3) 값 */
/* 아직 기능이 없는 건물 (2b 진행 중) */
function bodyOld(P_,k){P_.append(el_('p','sd',UNLOCK_TXT[k]||''));}
let mainTab='sum';
const CHIEF_AB={train:['os','ss','ch'],inn:['ss','os'],bank:['os','ch','gn']},chiefAb=k=>CHIEF_AB[k]||[BDEF[k].ab];
/* 장문인·호법 칸. 다른 배치 칸과 같은 크기 */
function posSlot(key,label,q,hero,tap){const b=btn_('asgSlot',null,()=>{SND.sfx('sfx_click');tap();}),n=q?q.n:hero?HERO_N[hero]:'';b.dataset.slot='pos-'+key;
  b.append(el_('small',null,label));if(n)b.append(gradeCard(q?{k:'q',id:q.id}:{k:'hero',s:hero},'seat',72,90),el_('span',null,n));else b.append(el_('i',null,'+'),el_('span',null,'비어 있음'));
  b.append(el_('em',null,q?'Lv'+q.lv:hero?'기본 호법':'임명'));b.setAttribute('aria-label',label+(n?' '+n:' 빈 칸'));return b;}
/* 임명 판(장문전·문원 공용): 장문인·호법 / 장로 / 당주 세 묶음. 안 열린 자리는 잠긴 칸 */
function chiefSec(P_,cls,title,cells,notes){const s=el_('section','chiefSec '+cls),g=el_('div','chiefGrid');g.append(...cells);s.append(el_('div','sh',title),g);for(const t of notes||[])if(t)s.append(el_('p','bdStat eldSum',t));P_.append(s);}
function chiefBoard(P_){
  const S=SECT.load(),keys=DANG_B.slice().sort((a,b)=>unlockLv(a)-unlockLv(b)),open=keys.filter(k=>S.lv[k]|0),list=open.map(b=>({t:'dang',b})),eld=ELD_ORDER.filter(i=>i<eldN(S)).map(i=>({t:'elder',b:'elder',i}));
  const cnt=L=>L.filter(a=>asgGet(a)!=null).length+' / '+L.length,h=DISC.head(),B=el_('div','chiefBoard'),bar=el_('div','dangLine');
  bar.append(el_('span','bdStat','당주 '+cnt(list)+(eld.length?' · 장로 '+cnt(eld):'')),btn_('svBtn','⚡ 자동 임명',()=>{const n=asgAuto([...eld,...list]);SND.sfx('sfx_click');devToast('',n?n+'자리 임명':'임명할 제자가 없습니다');asgRefresh();}));B.append(bar);
  chiefSec(B,'top','장문인 · 호법',[sectFounded()||!inMw()?posSlot('head','장문인',h,null,hallHeadSheet):lockSlot('장문인','전투 1판 후 임명'),posSlot('hwasan','무당 호법',DISC.guard('hwasan'),'hwasan',()=>gdOpen('hwasan')),posSlot('dang','당문 호법',DISC.guard('dang'),'dang',()=>gdOpen('dang'))],[h&&headBonusText(h)?'장문인 · '+headBonusText(h):'']);
  chiefSec(B,'eld','장로',ELD_ORDER.map(i=>{const a={t:'elder',b:'elder',i},n=ELD_SEAT[i].n;
    if(i>=eldN(S))return lockSlot(n,(S.lv.elder|0)?'장로원 Lv'+seatLv('elder','seat',i):bdLock('elder')||'장로원 건설');
    const q=asgGet(a)!=null&&DISC.load().list.find(q=>q.id===asgGet(a));return cardSlot(a,n,[q?'보너스 +'+bagPct(eldPower(q,i)):ELD_SEAT[i].ab.map(k=>JLN[k]).join('·')]);}),(S.lv.elder|0)?eldLines():[]);
  chiefSec(B,'dang','당주',keys.map(k=>{if(!(S.lv[k]|0))return lockSlot(BDEF[k].n,bdLock(k)||'건설 전');
    const q=dangQ(k);return cardSlot({t:'dang',b:k},BDEF[k].n,q?k==='bank'?['평균 효율 +'+Math.round(openWorks().reduce((n,w,i,L)=>n+officerEff(q,w)/L.length,0)*100)+'%']:['효율 +'+Math.round(officerEff(q,k)*100)+'%']:[chiefAb(k).map(x=>JLN[x]).join('·')]);}));
  B.append(el_('p','sd','장문인이나 호법으로 임명하면 맡던 자리는 비게 됩니다. 폐관·협행·호위·시술 중에는 임명할 수 없습니다. 장로는 일류 이상이고, 해임하면 12시간 동안 출전할 수 없습니다. 대장로 보너스는 제자로 출전할 때 적용됩니다.'));P_.append(B);}
function hallHeadSheet(){
  const box=sheetBox('장문인 임명'),list=el_('div','mwRecs'),h=DISC.head();
  const refresh=()=>{sheetClose();asgRefresh();};
  if(h)box.append(btn_('svBtn','해임',()=>mwAsk(h.n+' 장문인을 해임할까요?',()=>{
    DISC.setHead(null);refresh();lobbyInfo();
  },asgHost())));
  for(const q of mwRanked()){
    const card=mwRecCard(q,refresh);
    card.disabled=q===h||!!headBlock(q);list.append(withTraits(card,q));
  }
  if(!list.childElementCount)list.append(el_('p','sd','객잔에서 제자를 영입하세요.'));
  box.append(list);
}
function bodyMain(P_){const S=SECT.load();
  const top=el_('div','mbTop'),w=WPNS.find(w=>w[0]===S.wpn)||WPNS[WPNS.length-1];top.append(el_('span',null,(S.name||'문파')+' · 주무기 '+w[1]+' · 명성 '+fmt(S.fame)),btn_('svBtn','주무기 변경',wpnAsk));
  const tabs=el_('div','mbTabs');tabs.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';for(const [k,n] of [['sum','건설'],['staff','임명']]){const b=btn_('svBtn'+(mainTab===k?' red':''),n,()=>{mainTab=k;P_.scrollTop=0;SND.sfx('sfx_click');sectRender();});b.setAttribute('aria-pressed',String(mainTab===k));tabs.append(b);}
  P_.append(top,tabs);if(mainTab==='staff'){chiefBoard(P_);return;}
  const info=el_('div','mbInfo'),nx=nextOpen();
  info.append(el_('span',null,'동시 공사 '+S.ups.length+'/'+BUILD_PAR(S.lv.main)+'곳'),el_('span',null,nx?'다음 열림: '+BDEF.main.n+' Lv'+unlockLv(nx)+' · '+BDEF[nx].n:'모든 건물이 열렸습니다'));
  const list=el_('div','mbList');for(const k of [...BKEYS].sort((a,b)=>unlockLv(a)-unlockLv(b))){if(k==='main'||!bShown(k))continue;const r=el_('div','mbRow'),b=btn_('mbName',BDEF[k].n,()=>{sectSel=k;SND.sfx('sfx_click');sectRender();});b.append(el_('em',null,'Lv'+(S.lv[k]|0)));r.append(b,bdUp(k));list.append(r);}
  pathRow(P_);P_.append(el_('p','sd',BLD.main.d),info,list);}
/* 객잔 「정원」 탭: 정원 · 문원 목록 · 제자 카드(상태 띠) */
const qStrip=q=>{const r=asgRole(q.id);return injLeft(q)?'부상':DISC.head()===q?'장문인':DISC.guardSlot(q)?'호법':postOf(q)==='quest'?'협행':postOf(q)==='cave'?'폐관':postOf(q)==='pyo'?'호위':r?roleName(r):q.post==='train'?'연무장':'쉬는 중';};
function bodyDorm(P_){const S=SECT.load(),D=DISC.load(),lv=S.lv.inn|0,cap=SECT.cap(),info=el_('div','mbInfo');
  info.append(el_('span',null,'정원 '+D.list.length+'/'+cap),el_('span',null,lv>=BMAX?'최대 레벨':'다음 Lv 정원 '+Math.max(dormCap(lv+1),S.capMin|0)));
  const open=btn_('svBtn dmOpen','제자목록 열기',()=>{const at=sectSel;show('#sectM',false);mwBackTo=()=>{sectOpen();sectSel=at;sectRender();};mwSel=null;mwOpen('list');});
  const g=el_('div','dmGrid');for(const q of D.list){const b=btn_('dmCard',null,()=>{show('#sectM',false);mwBackTo=()=>{sectOpen();sectSel='inn';sectRender();};mwSel={k:'q',id:q.id};mwOpen('st');});
    b.setAttribute('aria-label',q.n+' · '+qStrip(q)+' · 상태 보기');b.append(gradeCard({k:'q',id:q.id},'seat',72,90),el_('b',null,q.n),el_('small',null,qStrip(q)));g.append(b);}
  if(!D.list.length)g.append(el_('p','sd','제자가 없습니다. 「모집」에서 새 제자를 맞이하세요.'));
  P_.append(info,open,g);}
/* 연무장: 수련생 칸 */
function bodyTrain(P_){const S=SECT.load(),lv=S.lv.train|0;P_.append(el_('p','sd',BLD.train.d));if(!lv)return;
  P_.append(el_('p','bdStat','경험치 '+fmt(xgain(Math.round(lvv('train','xp',lv)*prodMul('train'))))+'/시간 · 숙련 12시간 = '+(+xgain(lvv('train','pf',lv)*prodMul('train')).toFixed(2))+'판'));
  const m=slotsOf('train','trn',lv),list=[];for(let i=0;i<m;i++)list.push({t:'trn',b:'train',i});
  const hd=el_('div','dangLine');hd.append(el_('div','sh','수련생 '+list.filter(a=>asgGet(a)!=null).length+' / '+m),btn_('svBtn asgAutoB','⚡ 자동 배치',()=>{const c=asgAuto(list);SND.sfx('sfx_click');devToast('',c?c+'칸 배치':'배치할 제자가 없습니다');sectRender();}));P_.append(hd);
  const g=el_('div','trnGrid');
  for(const a of list){const id=asgGet(a),q=id!=null&&DISC.load().list.find(q=>q.id===id);let ex=[];
    if(q&&trnOff(q))ex=[trnOff(q),'돌아오면 이어서'];else if(q){const left=pfLeft(q),B=trainBonus(q);ex=[left===null?'숙련 모두 S':'다음 숙련 '+Math.max(.1,Math.ceil(left*10-1e-6)/10)+'판',teachTxt(B)];}
    g.append(cardSlot(a,'수련생 '+(a.i+1),ex));}
  for(let i=m;i<5;i++)g.append(lockSlot('수련생 '+(i+1),'Lv'+seatLv('train','trn',i)));
  P_.append(g,el_('p','sd','접속하지 않아도 최대 48시간까지 쌓입니다. 다른 직책과 겸할 수 있고, 수련 중에도 출전할 수 있습니다.'));}
/* 잠긴 칸 (구간에서 열림) */
const lockSlot=(label,t)=>{const d=el_('div','asgSlot lock');d.append(el_('small',null,label),el_('i',null,'🔒'),el_('span',null,t));return d;};
/* 의사당: 팀 편성 + 나가 있는 팀 + 지도에 생긴 임무 (사용자 2027-01-01) */
const QB_NOTE=f=>f?'시간만 줄입니다. 성공·실패는 받을 때 정해집니다'+(f<1?' (실패 '+Math.round(f*100)+'%)':''):'시간만 줄입니다. 보상은 그대로입니다';
function bodyQuest(P_){const S=SECT.load(),D=DISC.load(),lv=S.lv.quest|0;P_.append(el_('p','sd','팀을 짜 두고 강호 지도에서 장소를 눌러 보냅니다. 채집, 교류, 임무, 토벌, 약탈, 탐색을 이 팀들이 맡습니다.'));if(!lv)return;
  if((S.map?.runs||[]).some(r=>SNOW()>=r.until))sectTick();const B=qbData(),M=gMapData(S),now=SNOW(),done=(name,sub,btn)=>{const r=el_('div','srow'),b=el_('b',null,name+' ');b.append(sub);r.append(b);if(btn)r.append(btn);P_.append(r);};
  teamCards(P_,sectRender);P_.append(btn_('svBtn red questMap','강호 지도에서 보내기',()=>{show('#sectM',false);gMapOpen();}));
  const solo=M.runs.find(r=>r.solo);if(solo){const end=now>=solo.until,sub=el_('small',null,(tsFind(solo.qs[0])||{n:'?'}).n+(end?' · 귀환!':' · '));if(!end)sub.append(tmEl('span',null,solo.until,'귀환까지 '));done('마음 수행',sub,teamRunBtn(solo,sectRender));}
  for(const r of B.run){const names=r.qs.map(id=>(D.list.find(q=>q.id===id)||{n:'?'}).n).join('·'),end=now>=r.until;
    const sub=end?el_('small',null,'귀환! '+names):el_('small',null,names+' · 실패 '+Math.round(r.fail*100)+'% · ');if(!end)sub.append(tmEl('span',null,r.until,'남은 '));
    const reward=end?btn_('svBtn red qbGet','받기',()=>{const o=qbClaim(r);if(!o)return;SND.sfx(o.ok?'sfx_reward':'sfx_hurt');devToast('',o.msg);sectRender();lobbyInfo();}):rushBtn(r,QB_DEF[r.k].n+' · '+names,QB_NOTE(r.fail));
    done(QB_DEF[r.k].n,sub,reward);}
  for(const q of qbOld()){const Q=QUESTS.find(x=>x.id===q.mis.id),end=now>=q.mis.until,sub=el_('small',null,end?'귀환! '+q.n:q.n+' · ');if(!end)sub.append(tmEl('span',null,q.mis.until,'남은 '));
    done(Q.n,sub,end?btn_('svBtn red qbGet','받기',()=>{const o=qClaim(q);devToast('',q.n+' '+o.msg);sectRender();lobbyInfo();}):rushBtn(q.mis,Q.n+' · '+q.n,QB_NOTE(1)));}
  escortRuns(P_);
  if(M.log?.length){P_.append(el_('div','sh','지난 출정'));for(const o of M.log.slice(0,5)){const b=btn_('srow miPast',null,()=>miOpen(o.id)),t=el_('b',null,miTitle(o)+' ');t.append(el_('small',null,miWin(o)+(o.ok?' 성공':' 실패')+' · '+ago(o.at)+(o.seen?'':' · 새 결과')));b.append(t,el_('span','toMap','결과 ›'));P_.append(b);}}
  const L=M.sites.filter(s=>GMAP_K[s.k].ms&&!gMapBusy(M,s.id)),head=el_('div','sh','지도에 생긴 임무 '+L.length+' · ');head.append(tmEl('span',null,qbNext(now),'새 임무까지 '));P_.append(head);
  for(const s of L){const b=btn_('srow qbCard',null,()=>{show('#sectM',false);gMapOpen();if(gwChosen())gMapGoTo(s);});b.dataset.k=s.k;const t=el_('b',null,gMapName(s)+' ');t.append(el_('small',null,GW_REG[gwRegAt(...s.spot)].n+' · '+gMapPrizeTxt(s)+gMapNeedTxt(s)));b.append(t,el_('span','toMap','지도 ›'));P_.append(b);}
  if(!L.length)P_.append(el_('p','sd','맡지 않은 임무가 없습니다.'));
  P_.append(el_('p','sd','임무는 6시간마다 생기고 12시간 동안 남습니다. 팀에서 신법이 가장 높은 제자가 시간을 줄이고 호위 은자를 늘립니다. 인원이 많을수록 잘 실패하지 않고, 호위는 2명 1.35배, 3명 1.6배를 받습니다(표사 1명당 +10%). 협행과 토벌은 한 명만 경지를 채우면 되고, 호위는 경지를 채운 제자만 갑니다. 실패해도 은자 30%와 경험치를 받습니다. 당주·장로·수련 제자는 자리를 지킨 채 다녀오고, 장문인·호법·일꾼은 갈 수 없습니다.'));}
