/* ---------- 랭킹 (Supabase) ---------- */
// ▼ Supabase 프로젝트 설정값 두 개를 여기에 붙여넣으세요 (Project Settings > API)
const SB_URL='https://ancceapiqayvnjvtmaug.supabase.co';
const SB_KEY='sb_publishable_HDDqX9jRidc9-f5HmUEErg_4ujx1N3L';
let board=[],boardState='loading',localBest=+(store.get('gh-best')||0)||0;
let myIds=[];try{myIds=JSON.parse(store.get('gh-ids')||'[]');}catch(e){myIds=[];}
const PID=(()=>{let p=store.get('gh-pid');if(!p||p.length<8){p=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('p'+Date.now().toString(36)+Math.random().toString(36).slice(2,12));store.set('gh-pid',p);}return p;})();
const sectName=s=>s==='dang'?'당문':s==='disc'?'제자':'무당';
const SB_ON=!GH_DEV&&!!(SB_URL&&SB_KEY);
const sbH=extra=>Object.assign({apikey:SB_KEY,'Content-Type':'application/json'},SB_KEY.startsWith('eyJ')?{Authorization:'Bearer '+SB_KEY}:{},extra||{});
async function sbFetch(path,opt){const r=await fetch(SB_URL.replace(/\/$/,'')+'/rest/v1/'+path,opt);if(!r.ok){const t=await r.text().catch(()=>'');const e=new Error(r.status+' '+t);e.status=r.status;throw e;}return r;}
const LBT={all:['lb_all',''],hwasan:['lb_sect','&sect=eq.hwasan'],dang:['lb_sect','&sect=eq.dang'],disc:['lb_sect','&sect=eq.disc'],week:['lb_week',''],prev:['lb_prev','']};
const GH_SCORE_VER=2;   // 점수 규칙 버전: 서버가 옛 규칙 기록을 가려낸다(p_ver)
let lbTab='all';const lbCache={},lbMine={};
const isMe=r=>r&&((ACC.id&&r.name===ACC.id)||r.pid===PID||myIds.includes(r.id));
function fillBoard(ol){if(!ol)return;ol.textContent='';const rows=board.slice(0,10);
  if(!rows.length){const li=document.createElement('li');li.className='empty';li.textContent=boardState==='ok'?(lbTab==='prev'?'이전 시즌 기록이 없습니다.':lbTab==='week'?'이번 주 기록이 아직 없습니다. 첫 이름을 남겨 보세요.':'아직 기록이 없습니다. 첫 이름을 남겨 보세요.'):boardState==='loading'?'불러오는 중…':'표시할 기록이 없습니다.';ol.append(li);return;}
  const row=(r,rank)=>{const li=document.createElement('li');if(isMe(r))li.className='me';
    const rk=document.createElement('span');rk.className='rk';rk.textContent=rank;
    const nm=document.createElement('span');nm.className='nm';nm.textContent=String(r.name||'무명객').slice(0,8);const sm=document.createElement('small');sm.textContent=sectName(r.sect)+' · Lv '+(Number(r.lv)||1)+' · '+mmss(Number(r.time)||0)+(Number(r.bosses)?' · 보스 '+r.bosses:'');nm.append(sm);
    const sc=document.createElement('span');sc.className='sc';sc.textContent=fmt(Number(r.score)||0)+'점';li.append(rk,nm,sc);return li;};
  rows.forEach((r,i)=>ol.append(row(r,i+1)));
  const m=lbMine[lbTab];if(m&&m.row&&!rows.some(isMe)){const sp=document.createElement('li');sp.className='sep';sp.textContent='⋯';ol.append(sp,row(m.row,m.rank));}}
function renderBoards(){fillBoard($('#boardT'));fillBoard($('#boardO'));fillBoard($('#boardR'));
  document.querySelectorAll('.lbtab').forEach(t=>t.setAttribute('aria-selected',String(t.dataset.t===lbTab)));
  const more=$('#lzRankAll'),cur=document.querySelector('.lbtab[aria-selected=true]');if(more&&cur)more.textContent=cur.textContent+' 순위 ▾';
  const msg={loading:'명인록을 불러오는 중…',off:'랭킹 서버가 아직 설정되지 않았어요. 지금은 이 기기에만 최고 점수가 남아요.',err:'명인록을 불러오지 못했어요. 잠시 후 다시 시도합니다.',ok:''}[boardState];
  const pend=lbPending().length;$('#bstatT').textContent=msg+(pend?(msg?' ':'')+'전송 대기 기록 '+pend+'건':'');
  const m=lbMine.all;$('#mineT').textContent=$('#mineR').textContent=localBest?'내 최고 기록 '+fmt(localBest)+'점'+(m&&m.rank?' · 전체 '+m.rank+'위':''):'';}
async function lbMineRank(tab){const [v,f]=LBT[tab];
  try{const r=await sbFetch(v+'?select=id,name,sect,score,lv,time,bosses,pid&name=eq.'+encodeURIComponent(ACC.id||'-')+f+'&limit=1',{headers:sbH()});const me=(await r.json())[0];
    if(!me){lbMine[tab]=null;return;}const c=await sbFetch(v+'?select=id&score=gt.'+me.score+f,{headers:sbH({Prefer:'count=exact',Range:'0-0'})});const n=+((c.headers.get('content-range')||'').split('/')[1]);lbMine[tab]={row:me,rank:isNaN(n)?null:n+1};}catch(e){}}
async function loadBoard(tab){if(tab)lbTab=tab;if(!SB_ON){boardState='off';renderBoards();return;}
  if(lbCache[lbTab]){board=lbCache[lbTab];boardState='ok';renderBoards();}
  const t=lbTab,[v,f]=LBT[t];
  try{const r=await sbFetch(v+'?select=id,name,sect,score,lv,time,bosses,pid&order=score.desc,created_at.asc&limit=10'+f,{headers:sbH()});const rows=await r.json();lbCache[t]=rows;await Promise.all([lbMineRank(t),t!=='all'?lbMineRank('all'):null]);if(t===lbTab){board=rows;boardState='ok';}}
  catch(e){console.error(e);if(t==='prev'&&lbTab===t){board=[];boardState='err';}else if(boardState!=='ok')boardState='err';}
  renderBoards();}
document.querySelectorAll('.lbtab').forEach(b=>b.addEventListener('click',()=>loadBoard(b.dataset.t)));
const lbPending=()=>{try{return JSON.parse(store.get('gh-pending')||'[]');}catch(e){return [];}};
const lbSetPending=a=>store.set('gh-pending',JSON.stringify(a.slice(-10)));
async function ghRpc(fn,args,ka){const r=await fetch(SB_URL.replace(/\/$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:sbH(),body:JSON.stringify(args),keepalive:!!ka});
  if(!r.ok){const e=new Error(r.status+' '+fn);e.status=r.status>=500?r.status:503;throw e;}return r.json();}
async function lbSend(body){const pin=store.get('gh-pin');if(!pin||body.name!==ACC.id){const e=new Error('nopin');e.status=401;e.code='none';throw e;}
  const j=await ghRpc('gh_submit',{p_name:body.name,p_pin:pin,p_sect:body.sect,p_score:body.score,p_kills:body.kills,p_lv:body.lv,p_time:body.time,p_elites:body.elites|0,p_bosses:body.bosses|0,p_pid:body.pid||null,p_ver:body.ver||1});
  if(!j||j.status!=='ok'){const e=new Error(j&&j.status);e.status=422;e.code=j&&j.status;throw e;}
  myIds.push(j.id);myIds=myIds.slice(-50);store.set('gh-ids',JSON.stringify(myIds));return {id:j.id};}
async function lbFlush(){const q=lbPending();if(!q.length||!SB_ON)return;const left=[];
  for(const b of q){try{await lbSend(b);}catch(e){if(!(e.status>=400&&e.status<500))left.push(b);}}lbSetPending(left);}
async function submitScore(rec){const o=$('#osave');const nb=rec.score>localBest;
  if(nb){localBest=rec.score;store.set('gh-best',String(rec.score));}
  if(!SB_ON){o.textContent='랭킹 서버가 설정되지 않아 이 기기에만 기록했어요.';renderBoards();return;}
  if(rec.score<=0){o.textContent='';return;}
  o.textContent='명인록에 기록하는 중…';
  const body={name:rec.name,sect:rec.sect,score:rec.score,kills:rec.kills,lv:rec.lv,time:rec.time,elites:rec.elites,bosses:rec.bosses,pid:PID,ver:GH_SCORE_VER};
  try{await lbSend(body);Object.keys(lbCache).forEach(k=>delete lbCache[k]);await lbMineRank('all');const m=lbMine.all;
    o.textContent=(m&&m.row)?(m.row.score<=rec.score?'최고 기록 갱신! 전체 '+(m.rank||'-')+'위':'기록 저장 완료. 이번 판 '+fmt(rec.score)+'점 · 내 최고 '+fmt(m.row.score)+'점'+(m.rank?'(전체 '+m.rank+'위)':'')+' — 명인록엔 이름별 최고 기록만 올라갑니다.'):'기록 저장 완료. 명인록엔 이름별 최고 기록만 올라갑니다.';await loadBoard();lbFlush();}
  catch(e){console.error(e);
    if(e.status>=400&&e.status<500){o.textContent=e.code==='old'?'새 버전이 있어요. 새로 고침 뒤 다시 도전해 주세요.':e.code==='invalid'?'기록 검증을 통과하지 못해 명인록에 올리지 못했어요.':e.code==='locked'?'비밀번호를 여러 번 틀려 계정이 잠시 잠겼어요. 10분 뒤 다시 시도해 주세요.':'계정 확인이 안 돼 명인록에 올리지 못했어요. 로비로 나가 아이디·비밀번호로 다시 들어와 주세요.';}
    else{const q=lbPending();q.push(body);lbSetPending(q);o.textContent='지금은 명인록에 연결되지 않아요. 다음 접속 때 자동으로 다시 보낼게요.';}
    renderBoards();}}
function initRank(){lbFlush().then(()=>loadBoard());setInterval(()=>{if(state==='title'||state==='over'){lbFlush();delete lbCache[lbTab];loadBoard();}},30000);}

