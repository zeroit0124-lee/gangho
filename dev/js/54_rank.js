/* ---------- 명인록 주간 시즌 (사용자 2027-01-01, docs/server/RANK_SERVER.md) ----------
   전투(검·암기) · 레이드(신수) · 대련(개인전·단체전), 이번 시즌과 지난 시즌. 시즌은 월요일 0시부터 한 주. 테스트용 서버에서만 켜지고, 꺼져 있으면 이 기기의 기록을 보여 준다 */
const RANK={fight:{n:'전투',L:[['sword','검'],['dagger','암기']]},raid:{n:'레이드',L:RAID_ART.map(b=>[b,RAID_B[b].n])},duel:{n:'대련',L:[['solo','개인전'],['team','단체전']]}};
let rkKind='fight',rkBack=0;const rkSub={fight:'sword',raid:raidBeast(),duel:'solo'},rkCache={},rkSt={};
const rkKey=()=>rkKind+rkSub[rkKind]+rkBack,rkMe=()=>store.get('gh-duelname')||'';
/* 이 기기의 이번 시즌 전투 최고 기록 {wk, sword:{score,…}, dagger:{…}}. sent = 서버로 보낸 점수 */
function rkOwn(){let o={};try{o=JSON.parse(store.get('gh-fightwk')||'{}')||{};}catch(_){}const wk=msDates().wk;return o.wk===wk?o:{wk};}
async function rkSend(){if(!duelNetOn())return;const o=rkOwn();for(const w of ['sword','dagger']){const r=o[w];if(!r||r.sent)continue;
    try{const j=await netCall('fight_put',{p_sect:netCut(SECT.load().name||'',12),p_weapon:w,p_score:r.score,p_lv:r.lv,p_secs:r.secs,p_bosses:r.bosses,p_who:r.who});const n=rkOwn();if(n[w]&&n[w].score===r.score){n[w].sent=1;if(j.status==='ok')n[w].rank=j.rank;store.set('gh-fightwk',JSON.stringify(n));}delete rkCache['fight'+w+0];}
    catch(e){console.warn('rank put',e);return;}}}
async function rkFight(rec){if(!(rec.score>0))return;const F=G.fighter,w=(F.k==='head'?eqWeapon(F.q.eq):F.s==='dang'?'dagger':'sword')==='dagger'?'dagger':'sword',o=rkOwn();
  if(!o[w]||rec.score>o[w].score){o[w]={score:rec.score,lv:Math.max(1,rec.lv|0),secs:Math.max(1,rec.time|0),bosses:rec.bosses|0,who:netCut(F.k==='head'?F.q.n:F.s==='dang'?'당문 호법':'무당 호법',10)};store.set('gh-fightwk',JSON.stringify(o));}
  const say=$('#osave'),tx=(w==='sword'?'검':'암기')+' 부문';say.textContent=tx+' · 이번 시즌 최고 '+fmt(o[w].score)+'점';if(duelNetOn()&&!o[w].sent){await rkSend();const r=rkOwn()[w];if(state==='over'&&r?.rank)say.textContent=tx+' '+r.rank+'위 · 이번 시즌 최고 '+fmt(r.score)+'점';}rkPaint();}
/* 새 명인록은 이 기기 최고 점수도 함께 지킨다 */
if(GH_DEV){const old=submitScore;window.submitScore=submitScore=async rec=>{if(rec.score>localBest){localBest=rec.score;store.set('gh-best',String(rec.score));}try{await rkFight(rec);}catch(e){console.warn('rank',e);}};}
async function rkLoad(force){const k=rkKey();if(!duelNetOn()||rkSt[k]==='load')return;if(rkCache[k]&&!force)return;rkSt[k]='load';rkPaint();
  try{await rkSend();const j=await netRpc('rank_board',{p_name:rkMe(),p_kind:rkKind,p_sub:rkSub[rkKind],p_back:rkBack});if(j?.status!=='ok'||!Array.isArray(j.rows))throw Error('rank '+j?.status);rkCache[k]=j;rkSt[k]='ok';}catch(e){console.warn('rank board',e);rkSt[k]='err';}rkPaint();}
const rkGo=()=>{SND.sfx('sfx_click');rkPaint();rkLoad();};
function rkTabs(L,cur,pick,cls){const d=el_('div','rkTabs '+(cls||''));d.setAttribute('role','tablist');for(const [k,n] of L){const b=btn_('rkTab',n,()=>{pick(k);rkGo();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(k===cur));d.append(b);}return d;}
function rkSeason(j){const wk=j?.wk||msDates().wk,t=Date.parse(wk+'T00:00:00Z'),d=x=>{const v=new Date(x);return(v.getUTCMonth()+1)+'.'+v.getUTCDate();};return d(t)+' ~ '+d(t+6*DAY_MS);}
/* 순위 줄. n = 보여 줄 수 */
function rkList(j,n=99){const ol=el_('ol','duelRanks rkList');let prev=0;for(const x of j.rows.slice(0,n)){if(x.rank!==prev+1)ol.append(el_('li','sep','⋯'));prev=x.rank;const mine=!!x.user&&x.user===rkMe(),li=el_('li',mine?'me':x.user?'user':''),bot=x.bot|0,lv=x.user?x.lv|0:rkKind==='raid'||rkKind==='duel'?duelBotLv(bot):0,b=duelTitle(x.user?netCut(x.name,12):duelBotName(bot),rkKind==='fight'?netCut(x.who||'',10):'');
    const tx=rkKind==='fight'?fmt(x.score|0)+'점 · '+mmss(x.secs|0):rkKind==='raid'?'피해 '+fmt(x.score|0):lv?'Lv'+lv:'';li.append(el_('span','rk',(x.rank|0)+'위'),b,el_('small',null,(mine?'나 · ':'')+tx));ol.append(li);}return ol;}
function rkBoard(host,mini){const k=rkKey(),j=rkCache[k],st=duelNetOn()?rkSt[k]:'off',msg=t=>host.append(el_('p','sd rkMsg',t));
  if(!mini)host.append(el_('p','sd rkInfo',rkSeason(rkBack&&!j?{wk:new Date(Date.parse(msDates().wk)-7*DAY_MS).toISOString().slice(0,10)}:j)+(j?j.rank?' · 내 순위 '+j.rank+'위 / '+j.total:' · 내 기록 없음':'')));
  if(j&&j.rows.length)host.append(rkList(j,mini?5:99));else if(j)msg(rkBack?'지난 시즌 기록이 없습니다.':'이번 시즌 기록이 아직 없습니다. 첫 이름을 남겨 보세요.');
  else if(st==='off'){const o=rkOwn()[rkSub.fight];msg(rkKind==='fight'&&!rkBack&&o?'이 기기의 이번 시즌 최고 '+fmt(o.score)+'점':'순위는 테스트 서버에서 볼 수 있습니다.');}else msg(st==='err'?'순위 서버에 연결되지 않았습니다. 잠시 뒤 다시 열어 주세요.':'불러오는 중…');}
function rkRender(){const M=$('#rankM');if(!M.classList.contains('on'))return;const box=M.firstElementChild;box.textContent='';box.className='msWrap rkWrap';box.removeAttribute('style');
  const cols=el_('div','msCols'),tabs=el_('div','msTabs'),body=el_('div','msBodyIn');tabs.setAttribute('role','tablist');for(const kd in RANK){const b=btn_('msTab',RANK[kd].n,()=>{rkKind=kd;rkGo();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(kd===rkKind));tabs.append(b);}
  body.append(rkTabs([[0,'이번 시즌'],[1,'지난 시즌']],rkBack,v=>rkBack=v,'season'),rkTabs(RANK[rkKind].L,rkSub[rkKind],v=>rkSub[rkKind]=v));rkBoard(body,false);if(rkKind==='raid')body.append(el_('p','msNote','신수는 매주 바뀌고 다섯 주마다 돌아옵니다. 고른 신수가 가장 최근에 나온 주의 순위입니다.'));
  cols.append(tabs,body);box.append(msHead('rankM','강호 명인록'),cols);}
/* 가로 로비의 작은 명인록: 지금 고른 갈래의 이번 시즌 상위 */
function rkPaint(){rkRender();const m=$('.lzrank');if(!m||!GH_DEV)return;m.textContent='';const b=btn_('rkMini',RANK[rkKind].n+' · '+RANK[rkKind].L.find(x=>x[0]===rkSub[rkKind])[1]+' ▾',rkOpen);m.append(b);rkBoard(m,true);}
function rkOpen(){SND.sfx('sfx_click');show('#rankM',true);rkRender();rkLoad(true);}
if(GH_DEV){window.renderBoards=renderBoards=()=>{};for(const id of ['#lzRankAll','#lzRankB','#pzRankB','#pzRank']){const e=$(id);if(!e)continue;const n=e.cloneNode(true);e.replaceWith(n);n.addEventListener('click',rkOpen);}
  const li=lobbyInfo;window.lobbyInfo=lobbyInfo=function(){li();rkPaint();rkLoad();};rkPaint();}
