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
  P_.append(el_('p','sd',BLD.main.d),info,list);}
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
/* 자동 배치·파견: 필요 경지가 높은 임무부터, 자격 있는 가장 강한 한 명에 약한 제자를 붙여 보낸다. 인원은 남은 칸에 고르게 나눈다 */
function missionSendAll(){
  sectTick();const out={quest:0,pyo:0},cards=qbData().cards.slice().sort((a,b)=>msDef(b.k).rlm-msDef(a.k).rlm);
  cards.forEach((c,i)=>{
    const sl=qbSlots(),left=Math.min(sl.run-sl.used,cards.length-i),esc=!!PYO_DEF[c.k];if(left<1)return;
    const av=DISC.load().list.filter(q=>!qbCan(q)).sort((a,b)=>b.lv-a.lv||jl(b).sb-jl(a).sb),fit=av.filter(q=>qbFit(q,c.k)),x=esc&&fit.find(q=>hasLife(q,'pyosa'))||fit[0];if(!x)return;
    if(QB_DEF[c.k]?.solo)return;   // 마음 수행은 보낼 제자를 직접 고른다
    const size=Math.min(sl.team,Math.ceil(av.length/left)),rest=(esc?fit:av).filter(q=>q!==x),ids=[x,...(size>1?rest.slice(1-size):[])].map(q=>q.id);
    if(esc?pyoStart(c.k,ids,c.id):qbStart(c.id,ids))out[esc?'pyo':'quest']++;
  });
  return out;
}
/* 의사당: 자동 배치·파견 + 진행 칸 + 협행·호위가 섞인 게시판 3장 */
const QB_NOTE=f=>f?'시간만 줄입니다. 성공·실패는 받을 때 정해집니다'+(f<1?' (실패 '+Math.round(f*100)+'%)':''):'시간만 줄입니다. 보상은 그대로입니다';
const qbRange=(a,m)=>{const x=Math.round(a[0]*m),y=Math.round(a[1]*m);return x===y?fmt(x):fmt(x)+'~'+fmt(y);};
function bodyQuest(P_){const S=SECT.load(),D=DISC.load(),lv=S.lv.quest|0;P_.append(el_('p','sd','협행은 실패할 수 있지만 특별한 보상이 있고, 호위는 실패 없이 은자를 받습니다.'));if(!lv)return;
  const B=qbData(),sl=qbSlots(),now=SNOW(),done=(name,sub,btn)=>{const r=el_('div','srow'),b=el_('b',null,name+' ');b.append(sub);r.append(b);if(btn)r.append(btn);P_.append(r);};
  const all=btn_('svBtn red missionAuto','⚡ 자동 배치 · 파견',()=>{sectTick();const o=missionSendAll(),t=[['협행',o.quest],['호위',o.pyo]].filter(x=>x[1]).map(x=>x[0]+' '+x[1]+'팀').join(' · ');
    SND.sfx('sfx_click');devToast('',t?t+' 출발':'보낼 수 있는 임무나 제자가 없습니다');sectRender();lobbyInfo();});
  all.disabled=sl.used>=sl.run;P_.prepend(all);
  P_.append(el_('div','sh','진행 중 '+sl.used+' / '+sl.run));
  for(const r of B.run){const names=r.qs.map(id=>(D.list.find(q=>q.id===id)||{n:'?'}).n).join('·'),end=now>=r.until;
    const sub=end?el_('small',null,'귀환! '+names):el_('small',null,names+' · 실패 '+Math.round(r.fail*100)+'% · ');if(!end)sub.append(tmEl('span',null,r.until,'남은 '));
    const reward=end?btn_('svBtn red qbGet','받기',()=>{const o=qbClaim(r);if(!o)return;SND.sfx(o.ok?'sfx_reward':'sfx_hurt');devToast('',o.msg);sectRender();lobbyInfo();}):rushBtn(r,QB_DEF[r.k].n+' · '+names,QB_NOTE(r.fail));
    done(QB_DEF[r.k].n,sub,end?missionReturn(reward,r,false):reward);}
  for(const q of qbOld()){const Q=QUESTS.find(x=>x.id===q.mis.id),end=now>=q.mis.until,sub=el_('small',null,end?'귀환! '+q.n:q.n+' · ');if(!end)sub.append(tmEl('span',null,q.mis.until,'남은 '));
    done(Q.n,sub,end?btn_('svBtn red qbGet','받기',()=>{const o=qClaim(q);devToast('',q.n+' '+o.msg);sectRender();lobbyInfo();}):rushBtn(q.mis,Q.n+' · '+q.n,QB_NOTE(1)));}
  escortRuns(P_);
  if(!sl.used)P_.append(el_('p','sd','보낸 제자가 없습니다.'));
  const head=el_('div','sh','임무 게시판 · ');head.append(tmEl('span',null,qbNext(now),'새 임무까지 '));P_.append(head);
  for(const c of B.cards){const d=msDef(c.k),esc=!!PYO_DEF[c.k],row=el_('div','srow qbCard'+(esc?' pyoCard':'')),b=el_('b',null,d.n+' '),m=qbMul();
    row.dataset.k=c.k;if(esc)b.append(el_('small',null,durTxt(d.h*3600)+' · 필요 '+rlmName(d.rlm)+' · 은자 '+fmt(pyoGold(c.k,[]))+' (1명) · 실패 없음'));
    else b.append(el_('small',null,durTxt(qbDur(c.k,[]))+' · 필요 '+rlmName(d.rlm)+' · 은자 '+qbRange(d.gold,m)+(d.frag?' · 비급 조각 '+d.frag*100+'%':'')+(c.k==='cult'?' · 백년삼왕 5%':c.k==='bounty'?' · 현철 2~4':'')+(d.solo?' · 혼자 · 새 성격 하나, 바꿀지는 돌아와서 선택':' · 기본 실패 '+Math.round(d.fail*100)+'%')));row.append(b);
    missionControls(row,esc?'pyo':'quest',c.k,c.id);P_.append(row);}
  if(!B.cards.length)P_.append(el_('p','sd','이번 게시판의 임무를 모두 맡겼습니다.'));
  P_.append(el_('p','sd','보낸 제자 중 신법이 가장 높은 사람이 협행 시간을 줄이고 호위 은자를 늘립니다. 인원이 많으면 시간이 줄고 실패율이 내려갑니다 (2명 시간 65%·실패 −10%p). 호위는 2명이면 은자 1.6배, 표사 1명당 +10%입니다. 협행은 한 명만, 호위는 모두 필요 경지를 채워야 합니다. 협행은 실패해도 보상의 30%와 경험치를 받습니다. 당주·장로·수련 제자는 자리를 지킨 채 다녀오고, 장문인·호법·일꾼은 갈 수 없습니다.'));}
// 보낼 후보를 고른다. 실제 파견은 pyoStart·qbStart 의 검사를 다시 통과해야 한다.
function missionTeam(kind,k){
  const escort=kind==='pyo',sl=escort?pyoSlots():qbSlots();
  const list=DISC.load().list.filter(q=>!(escort?pyoWhy(q,k):qbCan(q)));
  list.sort((a,b)=>(escort?Number(hasLife(b,'pyosa'))-Number(hasLife(a,'pyosa')):0)||b.lv-a.lv||jl(b).sb-jl(a).sb);
  if(!escort){const i=list.findIndex(q=>qbFit(q,k));if(i<0)return [];list.unshift(...list.splice(i,1));}
  return list.slice(0,sl.team).map(q=>q.id);
}
// 카드 안에서 편성을 미리 보고 출발할 때만 기존 파견 함수에 넘긴다.
function missionControls(row,kind,k,cid){
  const escort=kind==='pyo',sl=escort?pyoSlots():qbSlots(),def=(escort?PYO_DEF:QB_DEF)[k];
  const team=el_('div','missionTeam'),summary=el_('small','qbSum');
  const why=q=>escort?pyoWhy(q,k):qbCan(q);
  let ids=[];
  const go=btn_('svBtn red qbGo'+(escort?' pyoGo':''),'출발',()=>{
    const party=ids.filter(id=>id!=null);if(!(escort?pyoStart(k,party,cid):qbStart(cid,party)))return devToast('','배치와 임무 조건을 확인하세요');
    SND.sfx('sfx_click');devToast('',def.n+' 출발');sectRender();lobbyInfo();
  });
  function choose(i){
    const box=sheetBox(def.n+' · 제자 선택'),list=el_('div','asgList');
    const pick=id=>{ids[i]=id;sheetClose();paint();};
    if(ids[i]!=null)box.append(btn_('svBtn','배치 해제',()=>pick(null)));
    for(const q of DISC.load().list){
      if(why(q)||ids.includes(q.id))continue;
      const button=btn_('asgCand',null,()=>pick(q.id));
      const note=asgRole(q.id)?' · '+roleName(asgRole(q.id))+' 겸직':q.post==='train'?' · 수련 겸직':'';
      button.append(gradeCard({k:'q',id:q.id},'sm',44,60),el_('span','tx',q.n+' Lv'+q.lv+' '+rlmName(rlmOf(q))+' · 신법 '+jl(q).sb+(escort&&hasLife(q,'pyosa')?' · 표사 +10%':'')+note));
      list.append(button);
    }
    if(!list.children.length)list.append(el_('p','sd','배치 가능한 제자가 없습니다.'));
    box.append(list);
  }
  function paint(){
    team.replaceChildren();
    for(let i=0;i<(def.solo?1:sl.team);i++){
      const q=tsFind(ids[i]),slot=btn_('svBtn',q?q.n+' '+rlmName(rlmOf(q)):'＋ 제자',()=>choose(i));
      slot.disabled=sl.used>=sl.run;team.append(slot);
    }
    for(let i=sl.team;i<(def.solo?1:2);i++){const b=btn_('svBtn','🔒 Lv'+seatLv('quest','team',i));b.disabled=true;team.append(b);}
    team.append(go);
    const qs=ids.map(tsFind).filter(Boolean);
    const full=sl.used>=sl.run;
    go.disabled=full||!qs.length||qs.some(why)||!(escort||qs.some(q=>qbFit(q,k)));
    summary.textContent=full?'진행 칸이 가득 찼습니다':!qs.length?'제자를 선택하세요':!escort&&!qs.some(q=>qbFit(q,k))?rlmName(def.rlm)+' 제자가 한 명 필요합니다':escort?
      '은자 '+fmt(pyoGold(k,qs))+' · 성공 100%':durTxt(qbDur(k,qs))+' · 성공 '+Math.round(100*(1-qbFail(k,qs)))+'%';
  }
  row.append(team,summary);paint();
}

// 게시판에 같은 임무가 남아 있을 때만 동일 제자로 다시 보낸다.
function missionReturn(reward,run,escort){
  const box=el_('div','asgBtns');box.append(reward);
  const card=qbData().cards.find(c=>c.k===run.k);
  const again=btn_('svBtn','받고 재출발',()=>{
    const result=escort?pyoClaim(run):qbClaim(run);
    if(!result)return;
    const qs=run.qs.slice(0,qbSlots().team),sent=escort?pyoStart(run.k,qs):qbStart(card.id,qs);
    devToast('',result.msg+(sent?' · 재출발':' · 재출발 불가'));sectRender();lobbyInfo();
  });
  again.disabled=!card;box.append(again);return box;
}
