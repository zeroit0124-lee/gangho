/* ---------- 신수레이드 주간 순위 (테스트 서버 전용, docs/server/RAID_SERVER.md) ----------
   서버가 신수와 씨앗을 정하고, 게임이 계산한 피해량을 보낸다. 연결되지 않아도 도전과 단계 보상은 그대로 된다. 이름·열쇠·배치 기록은 49_duelnet 과 함께 쓴다 */
const RNET={st:'off',b:null};   // off 꺼짐 · load 확인 중 · ok · err
const raidPrize=rank=>RAID.week.find(w=>rank<=w[0]),raidTurned=()=>RAID.order[0]!==RAID_ART[0];   // 테스트로 신수를 바꾼 상태
const raidWho=()=>store.get('gh-duelname')||'';   // 등록 전에는 남의 이름과 섞이지 않게 비워 둔다
async function raidBoard(){RNET.b=await netRpc('raid_board',{p_name:raidWho()});}
/* 보내지 못한 결과를 다시 보낸다(10분이 지나면 서버가 닫는다) */
async function raidPend(){const d=raidData();if(!d.pend)return;await netCall('raid_end',{p_id:d.pend.id,p_score:d.pend.score});delete d.pend;SECT.save();}
async function raidClaim(){const j=await netCall('raid_claim');if(j.status!=='ok'||!j.prizes?.length)return;
  for(const p of j.prizes){if(!(p.rank>=1)||!Object.hasOwn(RAID_B,p.beast))continue;const [,gold,jung]=raidPrize(p.rank),r={gold,jung,craid:coinWeek('raid',p.rank)};if(p.rank===1)r.titles=[RAID.title];mailSend({src:'raid',title:'신수레이드 주간 보상 · '+RAID_B[p.beast].n+' '+p.rank+'위',r});}
  SECT.save();lobbyInfo();devToast('','신수레이드 주간 보상이 우편으로 도착했습니다');}
async function raidSync(){if(!duelNetOn()||RNET.st==='load')return;RNET.st='load';
  try{await raidPend();await raidBoard();if(raidData().net)await raidClaim();RNET.st='ok';}catch(e){console.warn('raid server',e);RNET.st='err';}
  if(duelTab==='raid'&&$('#duelM').classList.contains('on')&&!duelShow)raidRender();}
/* 한 번 도전. 서버가 안 되면 순위 없이 이 기기에서 */
async function raidPlayNet(){
  if(!duelNetOn())return raidPlay();if(raidLock()||!raidLeft()||duelAt('raid').filter(Boolean).length!==5)return null;
  const off=note=>{const r=raidPlay();if(r)r.note=note;return r;};
  if(raidTurned())return off('테스트로 바꾼 신수라 순위에는 남지 않습니다');
  let s;try{await raidPend();s=await netCall('raid_start',{p_sect:netCut(SECT.load().name||'',12),p_at:duelSnap('raid')});}catch(e){console.warn('raid start',e);RNET.st='err';return off('서버에 연결되지 않아 순위에는 남지 않습니다');}
  if(s.status==='limit')return off('서버 기록은 하루 20번까지입니다');if(s.status!=='ok'||!Object.hasOwn(RAID_B,s.beast)){console.warn('raid start',s.status);return off('이 배치는 순위에 남길 수 없습니다');}
  const r=raidPlay(Math.random,s),d=raidData();if(!r)return null;d.net=1;d.pend={id:s.id,score:r.score};SECT.save();
  try{const e=await netCall('raid_end',{p_id:s.id,p_score:r.score});delete d.pend;SECT.save();if(e.status==='ok')r.rank=e.rank;else r.note='이 점수는 순위에 남지 않았습니다';RNET.st='ok';await raidBoard();}
  catch(e){console.warn('raid end',e);if(!r.rank&&d.pend)r.note='다시 연결되면 순위에 올라갑니다';}
  return r;}

/* 레이드 화면의 순위 줄 */
function raidRankRow(){const e=el_('div','raidRank'),b=btn_('svBtn','순위표',raidRanks),me=RNET.b?.rank;
  e.append(el_('span',null,RNET.st==='ok'?me?'이번 주 순위 '+me+'위 / '+(RNET.b.total|0):'이번 주 순위 · 아직 기록 없음':RNET.st==='load'?'순위 확인 중…':RNET.st==='err'?'순위 서버에 연결되지 않았습니다':'주간 순위는 테스트 서버에서 열립니다'),b);b.disabled=RNET.st!=='ok';return e;}
function raidRanks(){SND.sfx('sfx_click');const H=duelHost();H.querySelectorAll('.asgSheet').forEach(e=>e.remove());
  const o=el_('div','asgSheet'),box=el_('div'),head=el_('div','asgHead'),close=()=>o.remove(),B=RNET.b,me=B.rank,D=RAID_B[Object.hasOwn(RAID_B,B.beast)?B.beast:raidBeast()];o.addEventListener('click',e=>{if(e.target===o)close();});box.setAttribute('role','dialog');box.setAttribute('aria-label','신수레이드 순위표');
  head.append(el_('b',null,'신수레이드 순위 · '+D.n),btn_('svBtn','닫기',close));box.append(head);
  const end=Date.parse(msDates().wk+'T00:00:00+09:00')+7*DAY_MS;
  box.append(el_('p','sd',(me?'지금 '+me+'위':'아직 기록 없음')+' · 그 주 최고 피해량으로 겨룹니다 · 정산까지 '+durTxt(Math.max(60,Math.ceil((end-SNOW())/60000)*60))));
  const w=el_('div','duelPrize');let a=1;for(const [r,g,j] of RAID.week){w.append(el_('span',me>=a&&me<=r?'on':'',r===Infinity?a+'위부터 (주 '+RAID.weekMin+'번)':a===r?r+'위':a+'~'+r+'위'),el_('b',null,'은자 '+fmt(g)+' · 정수 '+j+' · 코인 '+coinWeek('raid',r)+(r===1?' · 칭호':'')));a=r+1;}w.classList.add('raidPrize');box.append(w);
  const list=el_('ol','duelRanks raidRanks');let prev=0;
  for(const x of B.rows||[]){if(x.rank!==prev+1)list.append(el_('li','sep','⋯'));prev=x.rank;const mine=!!x.user&&x.user===raidWho(),li=el_('li',mine?'me':x.user?'user':'');
    li.append(el_('span','rk',(x.rank|0)+'위'),el_('b',null,x.user?netCut(x.name,12):duelBotName(x.bot|0)),el_('small',null,(mine?'나':'Lv'+(x.user?x.lv|0:duelBotLv(x.bot|0)))+' · '+fmt(x.score|0)));
    if(x.user&&x.at)li.append(btn_('svBtn','다시 보기',()=>raidReplay(x)));list.append(li);}
  box.append(list);o.append(box);H.append(o);list.querySelector('.me')?.scrollIntoView({block:'center'});}
/* 순위표의 기록을 같은 배치·씨앗으로 다시 본다 */
async function raidReplay(x){const wait=duelShow={},beast=Object.hasOwn(RAID_B,RNET.b.beast)?RNET.b.beast:raidBeast();await Promise.all([prepareBattle(),raidBg(beast).decode?.().catch(()=>{})]);if(duelShow!==wait)return;
  duelFight({raid:1,m:'team',replay:1,beast,mine:{name:netCut(x.name,12),...raidMine(duelClean({at:x.at}).at,true)},foe:{name:RAID_B[beast].n,form:null},seed:x.seed|0,rec:x.score|0});}
function raidReplayEnd(V){const r=V.r,v=raidScore(V.B),o=el_('div','duelRes'),c=el_('div'),back=()=>{duelShow=null;raidRender();raidRanks();};c.setAttribute('role','alertdialog');c.setAttribute('aria-label','다시 보기 결과');V.foot.querySelectorAll('button').forEach(b=>b.disabled=true);
  c.append(el_('h3','win',r.mine.name),el_('p','raidScore','피해량 '+fmt(v)));if(Math.abs(v-r.rec)>Math.max(1,r.rec*.01))c.append(el_('p','duelOff','순위표의 기록 '+fmt(r.rec)+'과 다릅니다. 게임이 업데이트되면 달라질 수 있습니다'));
  const b=el_('div','asgBtns');b.append(btn_('svBtn','순위표로',back));c.append(b);o.append(c);V.box.append(o);}
