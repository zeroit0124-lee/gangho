/* ---------- 의사당 호위 (옛 표국, 사용자 12/31 통합). 2027-01-01 부터 지도에서 보낸다(47_map). SECT.d.pyo = [{k,qs,until,rew}] 는 그 전에 보낸 호위만 남는다 ---------- */
/* near·mid 의 비중은 산적 소탕·마적 토벌이 지도로 옮겨 가며 올렸다(잠입·현상수배가 나올 확률은 그대로) */
const PYO_DEF={near:{n:'근거리 호위',h:1,rlm:0,w:55,gold:1000},mid:{n:'중거리 호위',h:4,rlm:1,w:50,gold:4500},far:{n:'원거리 호위',h:12,rlm:2,w:15,gold:15000}};
const PYO_TEAM=[0,1,1.35,1.6],PYO_XPH=200;
const pyoData=(S=SECT.load())=>S.pyo||(S.pyo=[]);
const pyoQ=id=>(SECT.load().pyo||[]).some(r=>r.qs.includes(id));
/* 받을 은자 (보내기 전에 그대로 보여 준다): 인원 ×1/1.35/1.6 · (1 + 보낸 제자의 신법·장문인(missionEff) + 외전 장로 + 경세지재 10% + 표사 1명당 10%) · 성격(은자·의사당 보상) */
const pyoGold=(k,qs)=>Math.round(PYO_DEF[k].gold*lvv('quest','rew',Math.max(1,SECT.load().lv.quest|0))*PYO_TEAM[Math.max(1,qs.length)]*(1+missionEff(qs)+eldVal(2)+(gyeOn()?GYE_UP:0)+.1*qs.filter(q=>hasLife(q,'pyosa')).length)*perTeam(qs,'gold','quest'));
function pyoClaim(run){const S=SECT.load(),L=pyoData(S),i=L.indexOf(run);if(i<0||SNOW()<run.until)return null;const D=DISC.load(),d=PYO_DEF[run.k],xp=PYO_XPH*d.h;
  L.splice(i,1);store.set('gh-gold',String(ACC.gold+run.rew));rlGold('pyo',run.rew);
  for(const id of run.qs){const q=D.list.find(q=>q.id===id);if(q)discGain(q,xp);}S.fame=(S.fame|0)+1;
  SECT.save();DISC.save();
  return{gold:run.rew,xp:xgain(xp),msg:d.n+' 완료 · 은자 +'+fmt(run.rew)+' · 경험치 +'+fmt(xgain(xp))};}
/* 진행 중인 옛 호위 */
function escortRuns(P_){const S=SECT.load(),D=DISC.load(),now=SNOW();
  for(const r of pyoData(S)){const end=now>=r.until,names=r.qs.map(id=>(D.list.find(q=>q.id===id)||{n:'?'}).n).join('·'),row=el_('div','srow pyoRun'),b=el_('b',null,PYO_DEF[r.k].n+' '),sm=el_('small',null,(end?'귀환! ':'')+names+' · 은자 '+fmt(r.rew));
    if(!end){sm.append(' · ');sm.append(tmEl('span',null,r.until,'남은 '));}b.append(sm);row.append(b);
    if(end)row.append(btn_('svBtn red pyoGet','받기',()=>{const o=pyoClaim(r);if(!o)return;SND.sfx('sfx_reward');devToast('',o.msg);sectRender();lobbyInfo();}));P_.append(row);}}
