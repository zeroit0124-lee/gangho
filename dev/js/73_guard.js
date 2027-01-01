/* ---------- 문파 보호와 자리 옮기기 (사용자 2027-01-02, 서버 docs/server/guard_dev.sql) ----------
   장문전 Lv19까지는 늘 보호된다. 3일 동안 오지 않은 문파는 서버가 약탈에서 지키고, 30일이면 봉문한다: 지도의 자리만 비고 문파 레벨과 제자는 그대로다.
   돌아와서 자리를 고르면 그곳에서 이어 간다(S.map.sealed).
   보호패 = 쓴 때부터 8시간·24시간 동안 약탈·습격·침공을 막는다. 쓰는 중에 다른 유저를 약탈하면 풀린다.
   이동패 = 빈자리로 옮긴다. 자리가 겹쳐 밀려난 문파는 한 번 무료(S.map.free). 저장 = SECT.d.guard {from, until} */
Object.assign(CSM,{guard8:{n:'보호패 8시간',slot:0,h:8,d:()=>'8시간 동안 약탈·습격·침공을 막음'},guard24:{n:'보호패 24시간',slot:0,h:24,d:()=>'24시간 동안 약탈·습격·침공을 막음'},movepass:{n:'문파 이동패',slot:0,d:()=>'강호 지도의 빈자리로 문파를 옮김'}});
Object.assign(ITIC,{guard8:'assets/item-guard8.webp',guard24:'assets/item-guard24.webp',movepass:'assets/item-movepass.webp'});
function guardAt(t,S=SECT.load()){const g=S.guard;return!!g&&t>=g.from&&t<g.until;}
const guardOn=()=>guardAt(SNOW());
/* 서버의 값에 맞춘다. 0 = 보호 끝 */
function guardSync(S,until){const now=SNOW(),g=S.guard;if(until>now){if(!guardAt(now,S))S.guard={from:now,until};else g.until=until;}else if(guardAt(now,S))g.until=now;}
/* 문파를 지울 때 지도의 자리도 비운다. 연결되지 않으면 오래 기다리지 않는다 */
window.sectLeave=async function(){if(!duelNetOn()||!netMe())return;LNET.leave=1;for(let i=0;i<30&&LNET.st==='load';i++)await new Promise(r=>setTimeout(r,100));   // 올리는 중이면 끝난 뒤에 비운다
  try{await Promise.race([netRpc('loot_leave',{p_name:netName(),p_key:netKey()}),new Promise(r=>setTimeout(r,3000))]);}catch(e){console.warn('leave',e);}LNET.leave=0;LNET.st='off';LNET.rows=[];LNET.at=0;};
/* 봉문: 자리를 고르기 전까지 지도에 없다 */
function sealOn(S){const M=gMapData(S);M.lot=null;M.sealed=1;delete M.claim;delete M.free;SECT.save();LNET.st='off';LNET.rows=[];if(gMapOn()&&!gMapPick)show('#mapM',false);sealAsk();}
function sealAsk(){const h=$('#lobby');if(!h.classList.contains('on'))return;h.querySelectorAll('.sealAsk').forEach(e=>e.remove());const o=el_('div','mwAsk bdAsk siegeAsk sealAsk'),c=el_('div'),r=el_('div','mwAskB');c.setAttribute('role','alertdialog');c.setAttribute('aria-label','봉문 안내');
  r.append(btn_('sbtn sub','나중에',()=>o.remove()),btn_('sbtn gold','자리 고르기',()=>{o.remove();gMapOpen();}));c.append(el_('p','bdBig','문파가 봉문했습니다'),el_('p',null,'30일 넘게 비워 강호 지도의 자리가 비었습니다. 문파 레벨, 건물, 제자, 재화는 모두 그대로입니다.'),el_('p',null,'새 자리를 고르면 그곳에서 이어서 시작합니다.'),r);o.append(c);h.append(o);}
let guardBusy=false;
function guardUse(k,x=0){if(!sectFounded()||!gwChosen())return'먼저 강호 지도에서 문파 자리를 고르세요';if(guardOn())return'이미 보호 중입니다';if(guardBusy)return'';guardBusy=true;guardGo(k,x).then(t=>{devToast('',t);if(gMapOn())gMapRender();lobbyInfo();}).finally(()=>{guardBusy=false;});return'보호패를 씁니다';}
async function guardGo(k,x){const S=SECT.load();let until=SNOW()+CSM[k].h*36e5;
  if(duelNetOn()){if(LNET.st!=='ok')await lootSync(true);let j;try{j=await netCall('loot_guard',{p_hours:CSM[k].h});}catch(e){console.warn('guard',e);return'서버에 연결되지 않았습니다. 보호패는 그대로입니다';}
    if(j.status==='on'){lootSync(true);return'이미 보호 중입니다';}if(j.status!=='ok')return'지금은 쓸 수 없습니다. 보호패는 그대로입니다';until=Date.parse(j.until)||until;}
  if(bagTake(k,x)===null)return'보호패가 없습니다';S.guard={from:SNOW(),until};SECT.save();SND.sfx('sfx_upgrade');return CSM[k].h+'시간 동안 문파를 보호합니다';}
/* 자리 옮기기. free = 밀려난 문파의 무료 한 번 */
function moveOpen(free,x=0){const M=gMapData();if(!gwChosen())return'먼저 강호 지도에서 문파 자리를 고르세요';if(M.runs.length)return'나가 있는 팀이 모두 돌아온 뒤에 옮길 수 있습니다';
  if(bagOn())show('#bagM',false);gMapChoose({name:SECT.load().name||'우리 문파',move:1,done:l=>{moveGo(l,free,x).then(t=>{devToast('',t);if(gMapOn())gMapRender();lobbyInfo();});}});return'옮길 빈터를 고르세요';}
async function moveGo(l,free,x){const S=SECT.load(),M=gMapData(S);if(free?!M.free:!bagCount('movepass'))return'이동패가 없습니다';
  if(duelNetOn()){let j;try{j=await netCall('loot_move',{p_lot:l});}catch(e){console.warn('move',e);return'서버에 연결되지 않아 옮기지 못했습니다';}
    if(j.status==='taken'){lootSync(true);return'그 사이 다른 문파가 들어선 자리입니다. 옮기지 않았습니다';}if(j.status!=='ok'&&j.status!=='nosect')return'지금은 옮길 수 없습니다';}
  LNET.rows=LNET.rows.filter(r=>r.lot!==l);if(!gMapSettle(l))return'옮길 수 없는 자리입니다';if(free)delete M.free;else bagTake('movepass',x);SECT.save();SND.sfx('sfx_construction');lootSync(true);return gwLotTxt(l)+'(으)로 문파를 옮겼습니다';}
ITEM_ACTS.push(it=>CSM[it.k]?.h?{n:'사용',run:()=>guardUse(it.k,it.x|0)}:null,it=>it.k==='movepass'?{n:'옮길 자리 고르기',run:()=>moveOpen(false,it.x|0)}:null);
/* 지도의 줄: 보호 중, 무료 이동, 가진 패 */
function guardCard(P_){const S=SECT.load(),M=gMapData(S),on=guardOn(),line=(t,sm,...b)=>{const c=el_('div','mapCard lootRev guardC'),h=el_('b',null,t+' ');h.append(el_('small',null,sm));c.append(h,...b);P_.append(c);},use=(t,f)=>btn_('svBtn',t,()=>{const r=f();if(r)devToast('',r);});
  if(on)line('문파 보호 중',durTxt((S.guard.until-SNOW())/1000)+' 남음 · 약탈·습격·침공 없음');
  if(M.free)line('문파 자리 다시 고르기','한 번 무료',use('고르기',()=>moveOpen(true)));
  if(!gMapList)return;for(const k of ['guard8','guard24'])if(!on&&bagCount(k))line(CSM[k].n,bagCount(k)+'개',use('사용',()=>guardUse(k)));if(bagCount('movepass'))line(CSM.movepass.n,bagCount('movepass')+'개',use('고르기',()=>moveOpen(false)));}
{const fe=finishEnter;window.finishEnter=finishEnter=function(id,nick){fe(id,nick);if(startGift()){SECT.save();lobbyInfo();}if(gMapData().sealed&&!gwChosen())sealAsk();else lootSync();};}
