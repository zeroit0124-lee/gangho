/* ---------- 건물 본문(옛 문파 패널에서 옮김). 건물마다 새 틀이 생기는 커밋에서 하나씩 바뀐다 ----------
   효과는 아직 구간(S.b = Lv1~9 → 1, 10~19 → 2, 20~ → 3) 값 */
/* 아직 기능이 없는 건물 (2b 진행 중) */
function bodyOld(P_,k){P_.append(el_('p','sd',UNLOCK_TXT[k]||''));}
let mainTab='sum';
/* 장문전 「배치」: 건물마다 당주 한 칸. 안 지은 건물은 잠긴 칸 */
const CHIEF_AB={train:['os','ss','ch'],inn:['ss','os']},chiefAb=k=>CHIEF_AB[k]||[BDEF[k].ab];
function chiefBoard(P_){
  const S=SECT.load(),keys=DANG_B.slice().sort((a,b)=>unlockLv(a)-unlockLv(b)),open=keys.filter(k=>S.lv[k]|0),list=open.map(b=>({t:'dang',b}));
  P_.append(el_('p','sd','건물마다 당주 한 명을 둡니다. 당주의 자질과 재능만큼 그 건물이 좋아집니다.'));
  const bar=el_('div','dangLine'),g=el_('div','trnGrid chiefGrid');
  bar.append(el_('span','bdStat','당주 '+list.filter(a=>asgGet(a)!=null).length+' / '+open.length),btn_('svBtn','⚡ 자동 배치',()=>{const n=asgAuto(list);SND.sfx('sfx_click');devToast('',n?n+'칸 배치':'배치할 제자가 없습니다');sectRender();}));
  for(const k of keys){
    if(!(S.lv[k]|0)){const c=lockSlot(BDEF[k].n,0);c.lastChild.textContent=bdLock(k)||'건설 전';g.append(c);continue;}
    const q=dangQ(k);g.append(cardSlot({t:'dang',b:k},BDEF[k].n,q?['효율 +'+Math.round(officerEff(q,k)*100)+'%']:[chiefAb(k).map(x=>JLN[x]).join('·')]));}
  P_.append(bar,g);}
function hallHeadSheet(){
  const box=sheetBox('장문인 임명'),list=el_('div','mwRecs'),h=DISC.head();
  const refresh=()=>{sheetClose();sectRender();};
  if(h)box.append(btn_('svBtn','해임',()=>mwAsk(h.n+' 장문인을 해임할까요?',()=>{
    DISC.setHead(null);refresh();lobbyInfo();
  },$('#sectM'))));
  for(const q of mwRanked()){
    const card=mwRecCard(q,refresh);
    card.disabled=q===h||!!headBlock(q);list.append(withTraits(card,q));
  }
  if(!list.childElementCount)list.append(el_('p','sd','초빙관에서 제자를 영입하세요.'));
  box.append(list);
}
function bodyMain(P_){const S=SECT.load();
  const top=el_('div','mbTop'),w=WPNS.find(w=>w[0]===S.wpn)||WPNS[WPNS.length-1];top.append(el_('span',null,(S.name||'문파')+' · 주무기 '+w[1]+' · 명성 '+fmt(S.fame)),btn_('svBtn','주무기 변경',wpnAsk));
  const tabs=el_('div','mbTabs');tabs.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';for(const [k,n] of [['sum','문파 현황'],['staff','배치'],['roles','직위']]){const b=btn_('svBtn'+(mainTab===k?' red':''),n,()=>{mainTab=k;P_.scrollTop=0;SND.sfx('sfx_click');sectRender();});b.setAttribute('aria-pressed',String(mainTab===k));tabs.append(b);}
  P_.append(top,tabs);if(mainTab==='staff'){chiefBoard(P_);return;}
  if(mainTab==='roles'){
    const h=DISC.head(),seats=el_('div','hallSeats');
    function seat(role,q,action,hero){
      const b=btn_('mwSeat',null,action);
      b.append(el_('small',null,role));
      if(q||hero)b.append(gradeCard(q?{k:'q',id:q.id}:{k:'hero',s:hero},'seat',72,90));
      else b.append(el_('i','eqNone','+'));
      b.append(el_('b',null,q?q.n:hero?HERO_N[hero]:'미임명'),el_('span',null,q||hero?'변경':'임명'));
      seats.append(b);
    }
    seat('무당 호법',DISC.guard('hwasan'),()=>gdOpen('hwasan'),'hwasan');
    seat('장문인',h,hallHeadSheet);
    seat('당문 호법',DISC.guard('dang'),()=>gdOpen('dang'),'dang');
    P_.append(seats);
    if(h&&headBonusText(h))P_.append(el_('p','bdStat',headBonusText(h)));
    P_.append(el_('div','sh','장로'));elderSeats(P_);
    return;
  }
  const info=el_('div','mbInfo'),nx=nextOpen();
  info.append(el_('span',null,'동시 공사 '+S.ups.length+'/'+BUILD_PAR(S.lv.main)+'곳'),el_('span',null,nx?'다음 열림: '+BDEF.main.n+' Lv'+unlockLv(nx)+' · '+BDEF[nx].n:'모든 건물이 열렸습니다'));
  const list=el_('div','mbList');for(const k of [...BKEYS].sort((a,b)=>unlockLv(a)-unlockLv(b))){if(k==='main'||!bShown(k))continue;const r=el_('div','mbRow'),b=btn_('mbName',BDEF[k].n,()=>{sectSel=k;SND.sfx('sfx_click');sectRender();});b.append(el_('em',null,'Lv'+(S.lv[k]|0)));r.append(b,bdUp(k));list.append(r);}
  P_.append(el_('p','sd',BLD.main.d),info,list);}
/* 제자원: 정원 · 문원 목록 · 제자 카드(상태 띠) */
const qStrip=q=>{const r=asgRole(q.id);return injLeft(q)?'부상':DISC.head()===q?'장문인':DISC.guardSlot(q)?'호법':r?roleName(r):postOf(q)==='quest'?'협행':postOf(q)==='cave'?'폐관':postOf(q)==='pyo'?'호위':q.post==='train'?'연무장':q.post==='lib'?'장경각':'쉬는 중';};
function bodyDorm(P_){const S=SECT.load(),D=DISC.load(),lv=S.lv.dorm|0,cap=SECT.cap(),info=el_('div','mbInfo');
  info.append(el_('span',null,'정원 '+D.list.length+'/'+cap),el_('span',null,lv>=BMAX?'최대 레벨':'다음 Lv 정원 '+Math.max(dormCap(lv+1),S.capMin|0)));
  const open=btn_('svBtn dmOpen','제자목록 열기',()=>{const at=sectSel;show('#sectM',false);mwBackTo=()=>{sectOpen();sectSel=at;sectRender();};mwSel=null;mwOpen('list');});
  const g=el_('div','dmGrid');for(const q of D.list){const b=btn_('dmCard',null,()=>{show('#sectM',false);mwBackTo=()=>{sectOpen();sectSel='dorm';sectRender();};mwSel={k:'q',id:q.id};mwOpen('st');});
    b.setAttribute('aria-label',q.n+' · '+qStrip(q)+' · 상태 보기');b.append(gradeCard({k:'q',id:q.id},'seat',72,90),el_('b',null,q.n),el_('small',null,qStrip(q)));g.append(b);}
  if(!D.list.length)g.append(el_('p','sd','제자가 없습니다. 초빙관에서 모집하세요.'));
  P_.append(el_('p','sd','숙소 · '+BLD.dorm.d),info,open,g);}
/* 연무장: 수련생 칸 */
const TRN_LV=[1,1,10,20,30];
function bodyTrain(P_){const S=SECT.load(),lv=S.lv.train|0;P_.append(el_('p','sd',BLD.train.d));if(!lv)return;
  P_.append(el_('p','bdStat','경험치 '+fmt(xgain(Math.round(lvv('train','xp',lv)*prodMul('train'))))+'/시간 · 숙련 12시간 = '+(+xgain(lvv('train','pf',lv)*prodMul('train')).toFixed(2))+'판'));
  const m=slotsOf('train','trn',lv),list=[];for(let i=0;i<m;i++)list.push({t:'trn',b:'train',i});
  P_.append(el_('div','sh','수련생 '+list.filter(a=>asgGet(a)!=null).length+' / '+m),btn_('svBtn asgAutoB','⚡ 자동 배치',()=>{const c=asgAuto(list);SND.sfx('sfx_click');devToast('',c?c+'칸 배치':'배치할 제자가 없습니다');sectRender();}));
  const g=el_('div','trnGrid');
  for(const a of list){const id=asgGet(a),q=id!=null&&DISC.load().list.find(q=>q.id===id);let ex=[];
    if(q){const left=pfLeft(q),B=trainBonus(q);ex=[left===null?'숙련 모두 S':'다음 숙련 '+Math.max(.1,Math.ceil(left*10-1e-6)/10)+'판',teachTxt(B)];}
    g.append(cardSlot(a,'수련생 '+(a.i+1),ex));}
  for(let i=m;i<TRN_LV.length;i++){const c=lockSlot('수련생 '+(i+1),0);c.lastChild.textContent='Lv'+TRN_LV[i];g.append(c);}
  P_.append(g,el_('p','sd','접속하지 않아도 최대 48시간까지 쌓입니다. 수련 중에도 출전할 수 있습니다.'));}
/* 잠긴 칸 (구간에서 열림) */
const lockSlot=(label,i)=>{const d=el_('div','asgSlot lock');d.append(el_('small',null,label),el_('i',null,'🔒'),el_('span',null,'Lv'+TIER_START[i+1]));return d;};
/* 전장: 쌓임 막대 + 수확 + 일꾼 칸 (PLAN §3-8) */
function bodyBank(P_){const S=SECT.load(),lv=S.lv.bank|0;P_.append(el_('p','sd','시간이 지나면 은자가 쌓입니다. 12시간분까지.'));if(!lv)return;
  const rate=bankRate(),max=rate*PROD_H,v=Math.floor(S.cash),box=el_('div','prodBox'),bar=el_('div','prodBar'),fill=el_('i');
  fill.style.width=Math.min(100,max?S.cash/max*100:0).toFixed(1)+'%';bar.append(fill,el_('span',null,'은자 '+fmt(v)+' / '+fmt(Math.round(max))));
  const get=btn_('svBtn red','수확',()=>{sectTick();const v=Math.floor(S.cash);if(v<1)return;S.cash-=v;SECT.save();store.set('gh-gold',String(ACC.gold+v));rlGold('bank',v);SND.sfx('sfx_reward');devToast('','은자 +'+fmt(v));sectRender();lobbyInfo();});get.id='bankGet';get.disabled=v<1;
  box.append(bar,el_('p','bdStat','시간당 '+fmt(Math.round(rate))+' · 최대 '+fmt(Math.round(max))+' (12시간분)'),get);P_.append(box);workerRow(P_,'bank');
}
/* 협의당: 진행 칸 + 게시판 4장 (PLAN §3-7) */
const QB_NOTE=f=>f?'시간만 줄입니다. 성공·실패는 받을 때 정해집니다'+(f<1?' (실패 '+Math.round(f*100)+'%)':''):'시간만 줄입니다. 보상은 그대로입니다';
const qbRange=(a,m)=>{const x=Math.round(a[0]*m),y=Math.round(a[1]*m);return x===y?fmt(x):fmt(x)+'~'+fmt(y);};
function bodyQuest(P_){const S=SECT.load(),D=DISC.load(),lv=S.lv.quest|0;P_.append(el_('p','sd','협행은 실패할 수 있지만 특별한 보상이 있고, 호위는 실패 없이 은자를 받습니다.'));if(!lv)return;
  const B=qbData(),sl=qbSlots(),now=SNOW(),done=(name,sub,btn)=>{const r=el_('div','srow'),b=el_('b',null,name+' ');b.append(sub);r.append(b);if(btn)r.append(btn);P_.append(r);};
  P_.append(el_('div','sh','진행 중 '+sl.used+' / '+sl.run));
  for(const r of B.run){const names=r.qs.map(id=>(D.list.find(q=>q.id===id)||{n:'?'}).n).join('·'),end=now>=r.until;
    const sub=end?el_('small',null,'귀환! '+names):el_('small',null,names+' · 실패 '+Math.round(r.fail*100)+'% · ');if(!end)sub.append(tmEl('span',null,r.until,'남은 '));
    const reward=end?btn_('svBtn red qbGet','받기',()=>{const o=qbClaim(r);if(!o)return;SND.sfx(o.ok?'sfx_reward':'sfx_hurt');devToast('',o.msg);sectRender();lobbyInfo();}):rushBtn(r,QB_DEF[r.k].n+' · '+names,QB_NOTE(r.fail));
    done(QB_DEF[r.k].n,sub,end?missionReturn(reward,r,false):reward);}
  for(const q of qbOld()){const Q=QUESTS.find(x=>x.id===q.mis.id),end=now>=q.mis.until,sub=el_('small',null,end?'귀환! '+q.n:q.n+' · ');if(!end)sub.append(tmEl('span',null,q.mis.until,'남은 '));
    done(Q.n,sub,end?btn_('svBtn red qbGet','받기',()=>{const o=qClaim(q);devToast('',q.n+' '+o.msg);sectRender();lobbyInfo();}):rushBtn(q.mis,Q.n+' · '+q.n,QB_NOTE(1)));}
  escortRuns(P_);
  if(!sl.used)P_.append(el_('p','sd','보낸 제자가 없습니다.'));
  const head=el_('div','sh','협행 게시판 · ');head.append(tmEl('span',null,qbNext(now),'새 임무까지 '));P_.append(head);
  for(const c of B.cards){const d=QB_DEF[c.k],row=el_('div','srow qbCard'),b=el_('b',null,d.n+' '),m=qbMul();
    b.append(el_('small',null,durTxt(qbDur(c.k,1))+' · 필요 Lv '+d.need+' · 은자 '+qbRange(d.gold,m)+(d.frag?' · 비급 조각 '+d.frag*100+'%':'')+(c.k==='cult'?' · 백년삼왕 5%':c.k==='bounty'?' · 현철 2~4':'')+' · 기본 실패 '+Math.round(d.fail*100)+'%'));row.append(b);
    missionControls(row,'quest',c.k,c.id);P_.append(row);}
  if(!B.cards.length)P_.append(el_('p','sd','이번 게시판의 임무를 모두 맡겼습니다.'));
  P_.append(el_('p','sd','인원이 많으면 시간이 줄고 실패율이 내려갑니다 (2명 시간 80%·실패 −5%p, 3명 65%·−10%p). 실패해도 보상의 30%와 경험치를 받습니다.'));escortCards(P_);}
// 자동 배치는 후보만 고른다. 실제 파견은 출발 단추에서 기존 검사를 다시 통과해야 한다.
function missionTeam(kind,k){
  const escort=kind==='pyo',sl=escort?pyoSlots():qbSlots();
  const list=DISC.load().list.filter(q=>!(escort?pyoWhy(q,k):qbCan(q))&&!asgRole(q.id)&&!q.post&&DISC.head()!==q&&!DISC.guardSlot(q));
  list.sort((a,b)=>(escort?Number(hasLife(b,'pyosa'))-Number(hasLife(a,'pyosa')):0)||b.lv-a.lv||jl(b).sb-jl(a).sb);
  if(!escort&&(!list.length||list[0].lv<QB_DEF[k].need))return [];
  return list.slice(0,sl.team).map(q=>q.id);
}
// 카드 안에서 편성을 미리 보고 출발할 때만 기존 파견 함수에 넘긴다.
function missionControls(row,kind,k,cid){
  const escort=kind==='pyo',sl=escort?pyoSlots():qbSlots(),def=(escort?PYO_DEF:QB_DEF)[k];
  const team=el_('div','missionTeam'),summary=el_('small','qbSum'),actions=el_('div','asgBtns');
  const why=q=>escort?pyoWhy(q,k):qbCan(q);
  let ids=[];
  const auto=btn_('svBtn missionAuto','자동 배치',()=>{
    const next=missionTeam(kind,k);
    if(!next.length)return devToast('','조건에 맞는 대기 제자가 없습니다');
    ids=next;paint();
  });
  const go=btn_('svBtn red qbGo'+(escort?' pyoGo':''),'출발',()=>{
    const party=ids.filter(id=>id!=null);if(!(escort?pyoStart(k,party):qbStart(cid,party)))return devToast('','배치와 임무 조건을 확인하세요');
    SND.sfx('sfx_click');devToast('',def.n+' 출발');sectRender();lobbyInfo();
  });
  function choose(i){
    const box=sheetBox(def.n+' · 제자 선택'),list=el_('div','asgList');
    const pick=id=>{ids[i]=id;sheetClose();paint();};
    if(ids[i]!=null)box.append(btn_('svBtn','배치 해제',()=>pick(null)));
    for(const q of DISC.load().list){
      if(why(q)||ids.includes(q.id))continue;
      const button=btn_('asgCand',null,()=>pick(q.id));
      const note=DISC.head()===q||DISC.guardSlot(q)?' · 파견 중 출전 불가':asgRole(q.id)||q.post?' · 기존 배치 해제':'';
      button.append(gradeCard({k:'q',id:q.id},'sm',44,60),el_('span','tx',q.n+' Lv'+q.lv+(escort&&hasLife(q,'pyosa')?' · 표사 +10%':'')+note));
      list.append(button);
    }
    if(!list.children.length)list.append(el_('p','sd','배치 가능한 제자가 없습니다.'));
    box.append(list);
  }
  function paint(){
    team.replaceChildren();
    for(let i=0;i<sl.team;i++){
      const q=tsFind(ids[i]),slot=btn_('svBtn',q?q.n+' Lv'+q.lv:'＋ 제자',()=>choose(i));
      slot.disabled=sl.used>=sl.run;team.append(slot);
    }
    const qs=ids.map(tsFind).filter(Boolean);
    auto.disabled=sl.used>=sl.run;
    go.disabled=auto.disabled||!qs.length||qs.some(why)||!qs.some(q=>q.lv>=def.need);
    summary.textContent=auto.disabled?'진행 칸이 가득 찼습니다':!qs.length?'제자를 선택하세요':escort?
      '은자 '+fmt(pyoGold(k,qs))+' · 성공 100%':durTxt(qbDur(k,qs.length))+' · 성공 '+Math.round(100*(1-qbFail(k,qs)))+'%';
  }
  actions.append(auto,go);row.append(team,summary,actions);paint();
}

// 협행은 게시판에 같은 임무가 남아 있을 때만 동일 제자로 다시 보낸다.
function missionReturn(reward,run,escort){
  const box=el_('div','asgBtns');box.append(reward);
  const card=escort?null:qbData().cards.find(c=>c.k===run.k);
  const again=btn_('svBtn','받고 재출발',()=>{
    const result=escort?pyoClaim(run):qbClaim(run);
    if(!result)return;
    const sent=escort?pyoStart(run.k,run.qs):qbStart(card.id,run.qs);
    devToast('',result.msg+(sent?' · 재출발':' · 재출발 불가'));sectRender();lobbyInfo();
  });
  again.disabled=!escort&&!card;box.append(again);return box;
}
