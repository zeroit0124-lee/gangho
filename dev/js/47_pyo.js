/* ---------- 표국 (PLAN §3-9). 진짜 값은 SECT.d.pyo = [{k,qs,until,rew}], 보낸 제자의 post 는 비워 둔다(옛 화면 거울) ---------- */
const PYO_DEF={near:{n:'근거리 호위',h:1,need:1,gold:1000},mid:{n:'중거리 호위',h:4,need:10,gold:4500},far:{n:'원거리 호위',h:12,need:20,gold:15000}};
const PYO_TEAM=[0,1,1.3,1.6],PYO_XPH=200;
const pyoData=(S=SECT.load())=>S.pyo||(S.pyo=[]);
const pyoQ=id=>(SECT.load().pyo||[]).some(r=>r.qs.includes(id));
const pyoSlots=()=>{const L=SECT.load().lv.pyo|0;return{run:slotsOf('pyo','run',L),team:slotsOf('pyo','team',L),used:pyoData().length};};
/* 받을 은자 (보내기 전에 그대로 보여 준다): 인원 ×1/1.3/1.6 · (1 + 당주 + 장문인 5% + 표사 1명당 10%) */
const pyoGold=(k,qs)=>Math.round(PYO_DEF[k].gold*lvv('pyo','rew',SECT.load().lv.pyo|0)*PYO_TEAM[Math.max(1,qs.length)]*(prodMul('pyo')+.1*qs.filter(q=>hasLife(q,'pyosa')).length));
/* 보낼 수 없는 까닭. 수련생·일꾼·연구생은 갈 수 있고 그 자리에서 빠진다 */
function pyoCan(q){const p=postOf(q);if(NOFIGHT[p])return NOFIGHT[p];if(injLeft(q))return injWhy(q);const r=asgBoss(q.id);return r?roleName(r):'';}
/* 계약마다: 보내는 제자 전원이 필요 Lv 이상이어야 한다 */
const pyoWhy=(q,k)=>pyoCan(q)||(q.lv<PYO_DEF[k].need?'Lv'+PYO_DEF[k].need+' 필요':'');
function pyoStart(k,ids){sectTick();const S=SECT.load(),d=PYO_DEF[k],sl=pyoSlots(),D=DISC.load(),qs=ids.map(id=>D.list.find(q=>q.id===id));
  if(!d||sl.used>=sl.run||!qs.length||qs.length>sl.team||new Set(ids).size!==ids.length||qs.some(q=>!q||pyoWhy(q,k)))return false;
  const run={k,qs:ids.slice(),until:SNOW()+d.h*3600000,rew:pyoGold(k,qs)};
  for(const q of qs){asgDrop(q.id);if(q.post==='train'||q.post==='lib')q.post=null;}
  const i=(S.pyoLast||[]).findIndex(x=>x.k===k);if(i>=0)S.pyoLast.splice(i,1);
  pyoData(S).push(run);SECT.save();DISC.save();return true;}
function pyoClaim(run){const S=SECT.load(),L=pyoData(S),i=L.indexOf(run);if(i<0||SNOW()<run.until)return null;const D=DISC.load(),d=PYO_DEF[run.k],xp=PYO_XPH*d.h;
  L.splice(i,1);store.set('gh-gold',String(ACC.gold+run.rew));rlGold('pyo',run.rew);
  for(const id of run.qs){const q=D.list.find(q=>q.id===id);if(q)discGain(q,xp);}S.fame=(S.fame|0)+1;
  S.pyoLast=[{k:run.k,qs:run.qs.slice()},...(S.pyoLast||[])].slice(0,3);SECT.save();DISC.save();
  return{gold:run.rew,xp:xgain(xp),msg:d.n+' 완료 · 은자 +'+fmt(run.rew)+' · 경험치 +'+fmt(xgain(xp))};}
function bodyPyo(P_){const S=SECT.load(),D=DISC.load(),lv=S.lv.pyo|0;P_.append(el_('p','sd',UNLOCK_TXT.pyo));if(!lv)return;
  const sl=pyoSlots(),now=SNOW();P_.append(el_('div','sh','진행 중 '+sl.used+' / '+sl.run));
  for(const r of pyoData(S)){const end=now>=r.until,names=r.qs.map(id=>(D.list.find(q=>q.id===id)||{n:'?'}).n).join('·'),row=el_('div','srow pyoRun'),b=el_('b',null,PYO_DEF[r.k].n+' '),sm=el_('small',null,(end?'귀환! ':'')+names+' · 은자 '+fmt(r.rew));
    if(!end){sm.append(' · ');sm.append(tmEl('span',null,r.until,'남은 '));}b.append(sm);row.append(b);
    if(end)row.append(btn_('svBtn red pyoGet','받기',()=>{const o=pyoClaim(r);if(!o)return;SND.sfx('sfx_reward');devToast('',o.msg);sectRender();lobbyInfo();}));P_.append(row);}
  if(!sl.used)P_.append(el_('p','sd','보낸 제자가 없습니다.'));
  P_.append(el_('div','sh','호위 계약'));
  for(const k in PYO_DEF){const d=PYO_DEF[k],row=el_('div','srow qbCard pyoCard'),b=el_('b',null,d.n+' '),ok=D.list.some(q=>q.lv>=d.need);if(!ok)b.append(el_('small',null,'Lv'+d.need+' 필요'));row.dataset.k=k;if(!ok)row.classList.add('dim');
    b.append(el_('small',null,durTxt(d.h*3600)+' · 필요 Lv '+d.need+' · 은자 '+fmt(pyoGold(k,[]))+' (1명) · 실패 없음'));
    const go=btn_('svBtn','보내기',()=>pyoSheet(k,[]));go.disabled=sl.used>=sl.run||!ok;row.append(b,go);P_.append(row);}
  P_.append(el_('p','sd','인원이 많으면 은자가 늘어납니다 (2명 ×1.3 · 3명 ×1.6). 표사 1명당 +10%. 보낸 제자는 출전할 수 없습니다.'));}
function pyoSheet(k,sel){const d=PYO_DEF[k],sl=pyoSlots(),D=DISC.load(),qs=sel.map(id=>D.list.find(q=>q.id===id)),box=sheetBox(d.n+' · 보낼 제자');
  missionPreview(box,'pyo',k,ids=>pyoSheet(k,ids));
  box.append(el_('p','sd qbSum',qs.length?'인원 '+qs.length+'/'+sl.team+' · '+durTxt(d.h*3600)+' · 은자 '+fmt(pyoGold(k,qs)):'인원 0/'+sl.team+' · 모두 Lv '+d.need+' 이상'));
  const list=el_('div','asgList');
  for(const q of D.list.slice().sort((a,b)=>(pyoWhy(a,k)?1:0)-(pyoWhy(b,k)?1:0)||hasLife(b,'pyosa')-hasLife(a,'pyosa')||b.lv-a.lv)){const why=pyoWhy(q,k),on=sel.includes(q.id),r=asgRole(q.id),b=btn_('asgCand'+(why?' off':'')+(on?' on':''),null,()=>pyoSheet(k,on?sel.filter(x=>x!==q.id):[...sel,q.id].slice(-sl.team)));
    b.disabled=!!why;b.setAttribute('aria-pressed',String(on));const tx=el_('span','tx');
    tx.append(el_('b',null,(on?'✔ ':'')+q.n+' · Lv'+q.lv),el_('small',null,(hasLife(q,'pyosa')?'표사 +10% · ':'')+(why||(DISC.head()===q?'장문인(떠나면 출전 불가)':DISC.guardSlot(q)?'호법(떠나면 출전 불가)':r?roleName(r)+'(자리에서 빠짐)':q.post==='train'?'연무장(자리에서 빠짐)':q.post==='lib'?'장경각(자리에서 빠짐)':'출전 가능'))));
    b.append(gradeCard({k:'q',id:q.id},'sm',44,60),tx);list.append(withTraits(b,q));}
  if(!D.list.length)list.append(el_('p','sd','제자가 없습니다. 초빙관에서 모집하세요.'));
  const go=btn_('svBtn red qbGo pyoGo','출발',()=>{if(!pyoStart(k,sel)){devToast('','보낼 수 없습니다');return;}SND.sfx('sfx_click');sheetClose();devToast('',d.n+' 출발');sectRender();lobbyInfo();});
  go.disabled=!qs.length||qs.some(q=>pyoWhy(q,k));box.append(list,go);}
