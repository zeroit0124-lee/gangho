/* ---------- 건물 본문(옛 문파 패널에서 옮김). 건물마다 새 틀이 생기는 커밋에서 하나씩 바뀐다 ----------
   효과는 아직 구간(S.b = Lv1~9 → 1, 10~19 → 2, 20~ → 3) 값 */
function bodyOld(P_,k){const S=SECT.load(),D=DISC.load(),B=BLD[k],lv=S.b[k]|0;const add=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;P_.append(e);return e;};
  add('p','sd',B.d);
  if(!(S.lv[k]|0))return;
  // 제자 배치
  const ns=k==='lib'?B.slots[lv]:0;if(ns){add('div','sh','제자 배치 '+D.list.filter(q=>q.post===k).length+' / '+ns);
    for(const q of D.list){const here=q.post===k;const r=add('div','srow');const nm=document.createElement('b');nm.textContent=q.n+' ';const sm=document.createElement('small');sm.textContent='Lv '+q.lv+(q.post&&!here?' · '+BLD[q.post].n+' 배치 중':'');nm.append(sm);
      r.append(nm);
      const bt=document.createElement('button');bt.className='sbtn'+(here?' sub':'');const full=D.list.filter(z=>z.post===k).length>=ns;const role=!here&&k==='lib'?asgRole(q.id):null,bz=!here&&(BUSY.includes(postOf(q))||!!role);bt.textContent=here?'빼기':role?roleName(role):bz?(postOf(q)==='quest'?'협행 중':'수련 중'):full?'자리 없음':'배치';bt.disabled=bz||(!here&&full);
      bt.addEventListener('click',()=>{sectTick();q.post=here?null:k;DISC.save();SND.sfx('sfx_click');sectRender();});r.append(bt);}}
  if(k==='lib'){const ts=libTargets(),nl=D.list.filter(q=>q.post==='lib').length;if(!ts.includes(S.rt)){S.rt=ts[0]||'';SECT.save();}
    add('div','sh','연구할 비급');if(!ts.length)add('p','sd','연구할 무공이 없습니다. 모든 비전 무공을 익혔습니다.');
    for(const t of ts){const m=MUG[t],got=m.ref?MG.frag(m.ref):(D.frag[t]|0),need=m.ref?MGNEW[m.ref].need:m.frag;const r=add('div','srow');const nm=document.createElement('b');nm.textContent=m.n+' ';const sm=document.createElement('small');sm.textContent=DGR[m.g]+' · 조각 '+got+'/'+need+(m.ref?' (무공 탭에서 개방)':'');nm.append(sm);r.append(nm);
      if(!m.ref&&got>=need){const ub=document.createElement('button');ub.className='sbtn gold';const ok=ACC.gold>=m.unlock[1];ub.textContent=ok?'해방 · 은자 '+fmt(m.unlock[1]):'은자 부족';ub.disabled=!ok;ub.addEventListener('click',()=>{if(!ok)return;store.set('gh-gold',String(ACC.gold-m.unlock[1]));rlGold('unl',-m.unlock[1]);D.frag[t]=got-need;D.own[t]=1;DISC.save();SND.sfx('sfx_level_up');devToast('',m.n+' 해방! 내 제자 무공에서 장착하세요');sectRender();lobbyInfo();});r.append(ub);}
      const bt=document.createElement('button');bt.className='sbtn'+(S.rt===t?' gold':' sub');bt.textContent=S.rt===t?'연구 중':'연구';bt.addEventListener('click',()=>{sectTick();S.rt=t;SECT.save();sectRender();});r.append(bt);}
    add('p','sd','배치한 제자 1명당 시간당 조각 '+libRate().toFixed(2)+'개 · 지금 '+(nl*libRate()).toFixed(2)+'개/시간 · 다음 조각까지 '+Math.round(S.rp*100)+'%');}
  if(k==='cave'){const on=D.list.filter(q=>q.post==='cave');add('div','sh','폐관수련 '+on.length+' / '+B.slots[lv]);
    for(const q of on){const left=(q.mis.until-SNOW())/1000;const r=add('div','srow');const nm=document.createElement('b');nm.textContent=q.n+' ';const sm=document.createElement('small');sm.innerHTML=left>0?'남은 시간 <span data-tm-q="'+q.mis.until+'">'+hms(left)+'</span>':'출관!';nm.append(sm);r.append(nm);
      if(left<=0){const bt=document.createElement('button');bt.className='sbtn gold';bt.textContent='깨달음 받기';bt.addEventListener('click',()=>{q.pt=(q.pt||0)+q.mis.pts;const h=q.mis.h??((CAVE.find(c=>c.pt===q.mis.pts)||CAVE[0]).h*CAVEM[S.b.cave|0]),xp=Math.round(CAVE_XPH*h);discGain(q,xp);q.post=null;q.mis=null;DISC.save();SND.sfx('sfx_level_up');devToast('',q.n+' 출관! 깨달음 +'+q.pt+' · 경험치 +'+fmt(xp));sectRender();});r.append(bt);}}
    if(on.length<B.slots[lv]){add('div','sh','폐관수련 시작');for(const C of CAVE){const hrs=C.h*CAVEM[lv]*(1-dangEff('cave'));const r=add('div','srow');const nm=document.createElement('b');nm.textContent=(Math.round(hrs*10)/10)+'시간 ';const sm=document.createElement('small');sm.textContent='깨달음 +'+C.pt+' · 경험치 +'+fmt(Math.round(CAVE_XPH*hrs));nm.append(sm);r.append(nm);
      const free=D.list.filter(q=>(!postOf(q)||postOf(q)==='train')&&!asgBoss(q.id));const sel=document.createElement('select');sel.className='ssel';if(!free.length){const o=document.createElement('option');o.textContent='보낼 제자 없음';sel.append(o);sel.disabled=true;}for(const q of free){const o=document.createElement('option');o.value=D.list.indexOf(q);o.textContent=q.n+' Lv'+q.lv;sel.append(o);}r.append(sel);
      const bt=document.createElement('button');bt.className='sbtn';bt.textContent='입관';bt.disabled=!free.length;bt.addEventListener('click',()=>{const q=D.list[+sel.value];if(!q||(q.post&&q.post!=='train'))return;sectTick();asgDrop(q.id);SECT.save();q.post='cave';q.mis={until:SNOW()+hrs*3600000,pts:C.pt,h:hrs};DISC.save();SND.sfx('sfx_click');devToast('',q.n+' 폐관수련 시작');sectRender();lobbyInfo();});r.append(bt);}}
    const hp=D.list.filter(q=>q.pt>0);if(hp.length){add('div','sh','깨달음 사용');for(const q of hp){const r=add('div','srow');const nm=document.createElement('b');nm.textContent=q.n+' ';const sm=document.createElement('small');sm.textContent='깨달음 '+q.pt+' · 근골 '+q.st.hp+'/'+STMAX.hp+' · 내공 '+q.st.ng+'/'+STMAX.ng+' · 오성 '+q.st.wu+'/'+STMAX.wu;nm.append(sm);r.append(nm);
      for(const [key,lab] of [['hp','근골'],['ng','내공'],['wu','오성']]){const bt=document.createElement('button');bt.className='sbtn sub';bt.textContent=lab+' +1';bt.disabled=q.st[key]>=STMAX[key];bt.addEventListener('click',()=>{if(q.pt<1||q.st[key]>=STMAX[key])return;q.pt--;q.st[key]++;DISC.save();SND.sfx('sfx_upgrade');sectRender();});r.append(bt);}}}
    add('p','sd','근골: 체질 +1 (최대 3) · 내공: 무공 장착 한도 +1 (최대 5) · 오성: 공격력 +3% (최대 10)');}
}
/* 장문전: 문파명·주무기·명성 + 탭 [문파][배치] */
let mainTab='sum',asgGrpSel=0;
function bodyMain(P_){const S=SECT.load();
  const top=el_('div','mbTop'),w=WPNS.find(w=>w[0]===S.wpn)||WPNS[WPNS.length-1];top.append(el_('span',null,(S.name||'문파')+' · 주무기 '+w[1]+' · 명성 '+fmt(S.fame)),btn_('svBtn','주무기 변경',wpnAsk));
  const tabs=el_('div','mbTabs');for(const [k,n] of [['sum','문파'],['asg','배치']]){const b=btn_('svBtn'+(mainTab===k?' red':''),n,()=>{mainTab=k;SND.sfx('sfx_click');sectRender();});b.setAttribute('aria-pressed',String(mainTab===k));tabs.append(b);}
  P_.append(top,tabs);if(mainTab==='asg'){asgTab(P_);return;}
  const info=el_('div','mbInfo'),nx=nextOpen();
  info.append(el_('span',null,'동시 공사 '+S.ups.length+'/'+BUILD_PAR(S.lv.main)+'곳'),el_('span',null,nx?'다음 열림: '+BDEF.main.n+' Lv'+unlockLv(nx)+' · '+BDEF[nx].n:'모든 건물이 열렸습니다'));
  const list=el_('div','mbList');for(const k of BKEYS){if(k==='main'||!bShown(k))continue;const r=el_('div','mbRow'),b=btn_('mbName',BDEF[k].n,()=>{sectSel=k;SND.sfx('sfx_click');sectRender();});b.append(el_('em',null,'Lv'+(S.lv[k]|0)));r.append(b,bdUp(k));list.append(r);}
  P_.append(el_('p','sd',BLD.main.d),info,list);}
/* 배치 탭: 묶음 4개, 건물 한 줄 = 당주 칸 + (육성) 교관 칸 */
const grpKeys=i=>DANG_GRP[i][1].filter(k=>bShown(k)&&(SECT.load().lv[k]|0)>0);
function grpSlots(i){const o=[];for(const b of grpKeys(i)){o.push({t:'dang',b});if(BDEF[b].kyo)for(let n=0;n<kyoN(b);n++)o.push({t:'kyo',b,i:n});}return o;}
function asgTab(P_){const g=el_('div','mbGrps');DANG_GRP.forEach(([n],i)=>{const b=btn_('svBtn'+(asgGrpSel===i?' red':''),n,()=>{asgGrpSel=i;SND.sfx('sfx_click');sectRender();});b.setAttribute('aria-pressed',String(asgGrpSel===i));g.append(b);});P_.append(g);
  P_.append(el_('p','sd','당주: 건물 하나를 맡아 그 건물 효율을 올린다(최대 +20%) · 교관: 연무장·폐관동·장경각에서 제자의 성장을 돕는다'));
  const keys=grpKeys(asgGrpSel);if(!keys.length){P_.append(el_('p','sd','이 묶음에는 아직 지은 건물이 없습니다.'));return;}
  P_.append(btn_('svBtn asgAutoB','⚡ 자동 배치',()=>{const n=asgAuto(grpSlots(asgGrpSel));SND.sfx('sfx_click');devToast('',n?n+'칸 배치':'배치할 제자가 없습니다');sectRender();}));
  for(const b of keys){const row=el_('div','asgRow'),cells=el_('div','asgCells');row.append(el_('b',null,BDEF[b].n),cells);cells.append(cardSlot({t:'dang',b},'당주'));
    if(BDEF[b].kyo)for(let i=0;i<3;i++){if(b!=='train'&&i>0)break;if(i<kyoN(b))cells.append(cardSlot({t:'kyo',b,i},'교관'));else{const d=el_('div','asgSlot lock');d.append(el_('small',null,'교관'),el_('i',null,'🔒'),el_('span',null,'Lv'+TIER_START[i+1]));cells.append(d);}}
    P_.append(row);}}

/* 제자원: 정원 · 문원 목록 · 제자 카드(상태 띠) */
const qStrip=q=>{const r=asgRole(q.id);return DISC.head()===q?'장문인':DISC.guardSlot(q)?'호법':r?roleName(r):postOf(q)==='quest'?'협행':q.post==='cave'?'폐관':q.post==='train'?'연무장':q.post==='lib'?'장경각':'쉬는 중';};
function bodyDorm(P_){const S=SECT.load(),D=DISC.load(),lv=S.lv.dorm|0,cap=SECT.cap(),info=el_('div','mbInfo');
  info.append(el_('span',null,'정원 '+D.list.length+'/'+cap),el_('span',null,lv>=BMAX?'최대 레벨':'다음 Lv 정원 '+Math.max(dormCap(lv+1),S.capMin|0)));
  const open=btn_('svBtn dmOpen','문원 목록 열기',()=>{const at=sectSel;show('#sectM',false);mwBackTo=()=>{sectOpen();sectSel=at;sectRender();};mwSel=null;mwOpen('st');mwList=true;mwRender();});
  const g=el_('div','dmGrid');for(const q of D.list){const b=btn_('dmCard',null,()=>{show('#sectM',false);mwBackTo=()=>{sectOpen();sectSel='dorm';sectRender();};mwSel={k:'q',id:q.id};mwOpen('st');});
    b.setAttribute('aria-label',q.n+' · '+qStrip(q)+' · 상태 보기');b.append(gradeCard({k:'q',id:q.id},'seat',72,90),el_('b',null,q.n),el_('small',null,qStrip(q)));g.append(b);}
  if(!D.list.length)g.append(el_('p','sd','제자가 없습니다. 초빙관에서 모집하세요.'));
  P_.append(el_('p','sd',BLD.dorm.d),info,open,g);}
/* 연무장: 교관 줄 + 수련생 칸 (PLAN §3-4) */
function bodyTrain(P_){const S=SECT.load(),lv=S.lv.train|0;P_.append(el_('p','sd',BLD.train.d));if(!lv)return;
  P_.append(el_('p','bdStat','경험치 '+fmt(Math.round(lvv('train','xp',lv)*prodMul('train')))+'/시간 · 숙련 12시간 = '+(+(lvv('train','pf',lv)*(DISC.head()?1.05:1)).toFixed(2))+'판'));
  const kr=el_('div','asgCells kyoRow'),n=kyoN('train');P_.append(el_('div','sh','교관 (누르면 장문전 배치)'));
  for(let i=0;i<3;i++){if(i<n){const c=cardSlot({t:'kyo',b:'train',i},'교관',[],()=>{asgGrpSel=0;mainTab='asg';sectSel='main';sectRender();});kr.append(c);}
    else{const d=el_('div','asgSlot lock');d.append(el_('small',null,'교관'),el_('i',null,'🔒'),el_('span',null,'Lv'+TIER_START[i+1]));kr.append(d);}}
  P_.append(kr);
  const m=slotsOf('train','trn',lv),list=[];for(let i=0;i<m;i++)list.push({t:'trn',b:'train',i});
  P_.append(el_('div','sh','수련생 '+list.filter(a=>asgGet(a)!=null).length+' / '+m),btn_('svBtn asgAutoB','⚡ 자동 배치',()=>{const c=asgAuto(list);SND.sfx('sfx_click');devToast('',c?c+'칸 배치':'배치할 제자가 없습니다');sectRender();}));
  const g=el_('div','trnGrid');
  for(const a of list){const id=asgGet(a),q=id!=null&&DISC.load().list.find(q=>q.id===id);let ex=[];
    if(q){const left=pfLeft(q),B=trainBonus(q);ex=[left===null?'숙련 모두 S':'다음 숙련 '+Math.max(.1,Math.ceil(left*10-1e-6)/10)+'판',
      [B.f?KYO_F[B.f]+' +'+Math.round(B.fv*100)+'%':'',B.base?'기본 +'+Math.round(B.base*100)+'%':''].filter(Boolean).join(' · ')];}
    g.append(cardSlot(a,'수련생 '+(a.i+1),ex));}
  for(let i=m;i<6;i++)g.append(lockSlot('수련생 '+(i+1),i<4?1:2));
  P_.append(g,el_('p','sd','접속하지 않아도 최대 48시간까지 쌓입니다. 수련 중에도 출전할 수 있습니다.'));}
/* 잠긴 칸 (구간에서 열림) */
const lockSlot=(label,i)=>{const d=el_('div','asgSlot lock');d.append(el_('small',null,label),el_('i',null,'🔒'),el_('span',null,'Lv'+TIER_START[i+1]));return d;};
/* 전장: 쌓임 막대 + 수확 + 일꾼 칸 (PLAN §3-8) */
function bodyBank(P_){const S=SECT.load(),lv=S.lv.bank|0;P_.append(el_('p','sd','시간이 지나면 은자가 쌓입니다. 12시간분까지.'));if(!lv)return;
  const rate=bankRate(),max=rate*12,v=Math.floor(S.cash),box=el_('div','prodBox'),bar=el_('div','prodBar'),fill=el_('i');
  fill.style.width=Math.min(100,max?S.cash/max*100:0).toFixed(1)+'%';bar.append(fill,el_('span',null,'은자 '+fmt(v)+' / '+fmt(Math.round(max))));
  const get=btn_('svBtn red','수확',()=>{sectTick();const v=Math.floor(S.cash);if(v<1)return;S.cash-=v;SECT.save();store.set('gh-gold',String(ACC.gold+v));rlGold('bank',v);SND.sfx('sfx_reward');devToast('','은자 +'+fmt(v));sectRender();lobbyInfo();});get.id='bankGet';get.disabled=v<1;
  box.append(bar,el_('p','bdStat','시간당 '+fmt(Math.round(rate))+' · 최대 '+fmt(Math.round(max))+' (12시간분)'),get);P_.append(box);
  const n=slotsOf('bank','wk',lv),list=[];for(let i=0;i<n;i++)list.push({t:'wk',b:'bank',i});
  P_.append(el_('div','sh','일꾼 '+list.filter(a=>asgGet(a)!=null).length+' / '+n),btn_('svBtn asgAutoB','⚡ 자동 배치',()=>{const c=asgAuto(list);SND.sfx('sfx_click');devToast('',c?c+'칸 배치':'배치할 제자가 없습니다');sectRender();}));
  const g=el_('div','trnGrid');for(const a of list){const id=asgGet(a),q=id!=null&&DISC.load().list.find(q=>q.id===id);g.append(cardSlot(a,'일꾼 '+(a.i+1),q?[hasLife(q,'sangjae')?'+35% (상재)':'+10%']:[]));}
  for(let i=n;i<3;i++)g.append(lockSlot('일꾼 '+(i+1),i));
  P_.append(g,el_('p','sd','일꾼 1명 +10% (상재 +35%). 일꾼은 출전·당주·교관을 겸하지 않고, 연무장 수련은 함께 할 수 있습니다.'));}
/* 협의당: 진행 칸 + 게시판 4장 (PLAN §3-7) */
const qbRange=(a,m)=>{const x=Math.round(a[0]*m),y=Math.round(a[1]*m);return x===y?fmt(x):fmt(x)+'~'+fmt(y);};
function bodyQuest(P_){const S=SECT.load(),D=DISC.load(),lv=S.lv.quest|0;P_.append(el_('p','sd','제자를 강호로 보내 은자와 특별한 보상을 얻습니다. 실패할 수 있습니다.'));if(!lv)return;
  const B=qbData(),sl=qbSlots(),now=SNOW(),done=(name,sub,btn)=>{const r=el_('div','srow'),b=el_('b',null,name+' ');b.append(sub);r.append(b);if(btn)r.append(btn);P_.append(r);};
  P_.append(el_('div','sh','진행 중 '+sl.used+' / '+sl.run));
  for(const r of B.run){const names=r.qs.map(id=>(D.list.find(q=>q.id===id)||{n:'?'}).n).join('·'),end=now>=r.until;
    const sub=end?el_('small',null,'귀환! '+names):el_('small',null,names+' · 실패 '+Math.round(r.fail*100)+'% · ');if(!end)sub.append(tmEl('span',null,r.until,'남은 '));
    done(QB_DEF[r.k].n,sub,end?btn_('svBtn red qbGet','받기',()=>{const o=qbClaim(r);if(!o)return;SND.sfx(o.ok?'sfx_reward':'sfx_hurt');devToast('',o.msg);sectRender();lobbyInfo();}):null);}
  for(const q of qbOld()){const Q=QUESTS.find(x=>x.id===q.mis.id),end=now>=q.mis.until,sub=el_('small',null,end?'귀환! '+q.n:q.n+' · ');if(!end)sub.append(tmEl('span',null,q.mis.until,'남은 '));
    done(Q.n,sub,end?btn_('svBtn red qbGet','받기',()=>{const o=qClaim(q);devToast('',q.n+' '+o.msg);sectRender();lobbyInfo();}):null);}
  if(!sl.used)P_.append(el_('p','sd','보낸 제자가 없습니다.'));
  const head=el_('div','sh','게시판 · ');head.append(tmEl('span',null,qbNext(now),'새 임무까지 '));P_.append(head);
  for(const c of B.cards){const d=QB_DEF[c.k],row=el_('div','srow qbCard'),b=el_('b',null,d.n+' '),m=qbMul();
    b.append(el_('small',null,durTxt(qbDur(c.k,1))+' · 필요 Lv '+d.need+' · 은자 '+qbRange(d.gold,m)+(d.frag?' · 비급 조각 '+d.frag*100+'%':'')+' · 기본 실패 '+Math.round(d.fail*100)+'%'));row.append(b);
    const go=btn_('svBtn','보내기',()=>qbSheet(c,[]));go.disabled=sl.used>=sl.run;row.append(go);P_.append(row);}
  if(!B.cards.length)P_.append(el_('p','sd','이번 게시판의 임무를 모두 맡겼습니다.'));
  P_.append(el_('p','sd','인원이 많으면 시간이 줄고 실패율이 내려갑니다 (2명 시간 80%·실패 −5%p, 3명 65%·−10%p). 실패해도 보상의 30%와 경험치를 받습니다.'));}
/* 보낼 제자 고르기: 고를 때마다 실패율·시간이 바로 바뀐다 */
function qbSheet(c,sel){const d=QB_DEF[c.k],sl=qbSlots(),D=DISC.load(),box=sheetBox(d.n+' · 보낼 제자'),qs=sel.map(id=>D.list.find(q=>q.id===id));
  box.append(el_('p','sd qbSum',qs.length?'인원 '+qs.length+'/'+sl.team+' · 시간 '+durTxt(qbDur(c.k,qs.length))+' · 실패 '+Math.round(qbFail(c.k,qs)*100)+'%':'인원 0/'+sl.team+' · 필요 Lv '+d.need+' 이상이 1명 있어야 합니다'));
  const list=el_('div','asgList');
  for(const q of D.list.slice().sort((a,b)=>(qbCan(a)?1:0)-(qbCan(b)?1:0)||b.lv-a.lv||jl(b).sb-jl(a).sb)){const why=qbCan(q),on=sel.includes(q.id),b=btn_('asgCand'+(why?' off':'')+(on?' on':''),null,()=>{const nx=on?sel.filter(x=>x!==q.id):[...sel,q.id].slice(-sl.team);qbSheet(c,nx);});
    b.disabled=!!why;b.setAttribute('aria-pressed',String(on));const tx=el_('span','tx');tx.append(el_('b',null,(on?'✔ ':'')+q.n+' · Lv'+q.lv),el_('small',null,'신법 '+jl(q).sb+(DISC.head()===q?' · 장문인(떠나면 출전 불가)':DISC.guardSlot(q)?' · 호법(떠나면 출전 불가)':asgRole(q.id)?' · '+roleName(asgRole(q.id))+'(자리에서 빠짐)':q.post==='train'?' · 연무장(자리에서 빠짐)':'')));if(why)tx.append(el_('em',null,why));
    b.append(gradeCard({k:'q',id:q.id},'sm',44,60),tx);list.append(b);}
  if(!D.list.length)list.append(el_('p','sd','제자가 없습니다. 초빙관에서 모집하세요.'));
  const go=btn_('svBtn red qbGo','출발',()=>{if(!qbStart(c.id,sel)){devToast('','보낼 수 없습니다');return;}SND.sfx('sfx_click');sheetClose();devToast('',d.n+' 출발');sectRender();lobbyInfo();});
  go.disabled=!qs.length||Math.max(0,...qs.map(q=>q.lv))<d.need;box.append(list,go);}
