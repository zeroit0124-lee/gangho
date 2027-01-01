/* ---------- 의사당 호위 (옛 표국, 사용자 12/31 통합). 진행 칸과 인원은 의사당과 함께 쓴다. 진짜 값은 SECT.d.pyo = [{k,qs,until,rew}], 보낸 제자의 post 는 비워 둔다(옛 화면 거울) ---------- */
/* near·mid 의 비중은 산적 소탕·마적 토벌이 지도로 옮겨 가며 올렸다(잠입·현상수배가 나올 확률은 그대로) */
const PYO_DEF={near:{n:'근거리 호위',h:1,rlm:0,w:55,gold:1000},mid:{n:'중거리 호위',h:4,rlm:1,w:50,gold:4500},far:{n:'원거리 호위',h:12,rlm:2,w:15,gold:15000}};
const PYO_TEAM=[0,1,1.6],PYO_XPH=200;
const pyoData=(S=SECT.load())=>S.pyo||(S.pyo=[]);
const pyoQ=id=>(SECT.load().pyo||[]).some(r=>r.qs.includes(id));
const pyoSlots=()=>qbSlots();
/* 받을 은자 (보내기 전에 그대로 보여 준다): 인원 ×1/1.6 · (1 + 보낸 제자의 신법·장문인(missionEff) + 외전 장로 + 경세지재 10% + 표사 1명당 10%) · 성격(은자·의사당 보상) */
const pyoGold=(k,qs)=>Math.round(PYO_DEF[k].gold*lvv('quest','rew',SECT.load().lv.quest|0)*PYO_TEAM[Math.max(1,qs.length)]*(1+missionEff(qs)+eldVal(2)+(gyeOn()?GYE_UP:0)+.1*qs.filter(q=>hasLife(q,'pyosa')).length)*perTeam(qs,'gold','quest'));
/* 게시판에 나온 호위만 보낸다. 보내는 제자 전원이 필요 경지 이상이어야 한다 */
const pyoWhy=(q,k)=>qbCan(q)||(rlmOf(q)<PYO_DEF[k].rlm?rlmName(PYO_DEF[k].rlm)+' 필요':'');
function pyoStart(k,ids,cid){sectTick();const S=SECT.load(),B=qbData(S),ci=B.cards.findIndex(c=>c.k===k&&(cid==null||c.id===cid)),d=PYO_DEF[k],sl=pyoSlots(),D=DISC.load(),qs=ids.map(id=>D.list.find(q=>q.id===id));
  if(!d||ci<0||sl.used>=sl.run||!qs.length||qs.length>sl.team||new Set(ids).size!==ids.length||qs.some(q=>!q||pyoWhy(q,k)))return false;
  const run={k,qs:ids.slice(),until:SNOW()+d.h*3600000,rew:pyoGold(k,qs)};
  const i=(S.pyoLast||[]).findIndex(x=>x.k===k);if(i>=0)S.pyoLast.splice(i,1);
  B.cards.splice(ci,1);pyoData(S).push(run);SECT.save();DISC.save();msHit('send');return true;}
function pyoClaim(run){const S=SECT.load(),L=pyoData(S),i=L.indexOf(run);if(i<0||SNOW()<run.until)return null;const D=DISC.load(),d=PYO_DEF[run.k],xp=PYO_XPH*d.h;
  L.splice(i,1);store.set('gh-gold',String(ACC.gold+run.rew));rlGold('pyo',run.rew);
  for(const id of run.qs){const q=D.list.find(q=>q.id===id);if(q)discGain(q,xp);}S.fame=(S.fame|0)+1;
  S.pyoLast=[{k:run.k,qs:run.qs.slice()},...(S.pyoLast||[])].slice(0,3);SECT.save();DISC.save();
  return{gold:run.rew,xp:xgain(xp),msg:d.n+' 완료 · 은자 +'+fmt(run.rew)+' · 경험치 +'+fmt(xgain(xp))};}
/* 진행 중인 호위 */
function escortRuns(P_){const S=SECT.load(),D=DISC.load(),now=SNOW();
  for(const r of pyoData(S)){const end=now>=r.until,names=r.qs.map(id=>(D.list.find(q=>q.id===id)||{n:'?'}).n).join('·'),row=el_('div','srow pyoRun'),b=el_('b',null,PYO_DEF[r.k].n+' '),sm=el_('small',null,(end?'귀환! ':'')+names+' · 은자 '+fmt(r.rew));
    if(!end){sm.append(' · ');sm.append(tmEl('span',null,r.until,'남은 '));}b.append(sm);row.append(b);
    if(end)row.append(missionReturn(btn_('svBtn red pyoGet','받기',()=>{const o=pyoClaim(r);if(!o)return;SND.sfx('sfx_reward');devToast('',o.msg);sectRender();lobbyInfo();}),r,true));P_.append(row);}}
