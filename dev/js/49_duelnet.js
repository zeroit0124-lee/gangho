/* ---------- 유저 간 대련 (테스트 서버 전용, docs/server/DUEL_SERVER.md) ----------
   운영과 분리된 gangho-dev 프로젝트의 함수만 부른다(대련 6개, 신수레이드 4개, 명인록 2개, 약탈 5개). 연결되지 않으면 49_duel 의 이 기기 순위로 돈다. */
/* 본섭에서는 운영 서버의 gh2_ 함수를 로그인한 이름과 비밀번호로 부른다(docs/server/live/gh2.sql). 그 밖에는 테스트용 서버 */
const DUEL_SRV=LIVE_NET?{url:SB_URL+'/rest/v1/rpc/',key:SB_KEY,ms:8000}:{url:'https://renvllubxbrgznnwvpmn.supabase.co/rest/v1/rpc/',key:'sb_publishable_IUnxgvc2VANUMlm-uPFZoA_pXHNoW6n',ms:8000};
const duelNetOn=()=>(GH_DEV||LIVE_NET&&!!ACC.id&&!!store.get('gh-pin'))&&(!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)||/[?&]duelnet=1(&|$)/.test(location.search));
const NET={st:'off',b:{},sent:{},log:[]};   // st: off 꺼짐 · load 확인 중 · ok 연결 · err 연결 안 됨
async function netRpc(fn,args){const c=new AbortController(),t=setTimeout(()=>c.abort(),DUEL_SRV.ms);
  try{const r=await fetch(DUEL_SRV.url+(LIVE_NET?'gh2_':'dev_')+(/^(raid|rank|fight|loot)_/.test(fn)?'':'duel_')+fn,{method:'POST',headers:{apikey:DUEL_SRV.key,'Content-Type':'application/json'},body:JSON.stringify(args),signal:c.signal});if(!r.ok)throw Error(fn+' '+r.status);return await r.json();}finally{clearTimeout(t);}}
/* 이 기기의 대련 이름과 열쇠. 이름이 이미 쓰이고 있으면 숫자를 붙인다 */
const netCut=(s,n)=>[...String(s)].slice(0,n).join('');
const netName=()=>LIVE_NET?ACC.id:store.get('gh-duelname')||netCut(ACC.id||'무명객',8);
/* 등록된 내 이름. 아직 없으면 빈 글자 */
const netMe=()=>LIVE_NET?ACC.id:store.get('gh-duelname')||'';
function netKey(){if(LIVE_NET)return store.get('gh-pin')||'';let k=store.get('gh-duelkey');if(!k||k.length<20){k=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');store.set('gh-duelkey',k);}return k;}
async function netCall(fn,args={}){for(let i=0;i<4;i++){const j=await netRpc(fn,{p_name:netName(),p_key:netKey(),...args});
    if(LIVE_NET){if(j&&/^(badkey|locked|bad)$/.test(j.status))throw Error('account '+j.status);return j;}
    if(j&&j.status==='badkey'){store.set('gh-duelname',netCut(ACC.id||'무명객',5)+String(100+Math.floor(Math.random()*900)));NET.sent={};continue;}
    if(j&&j.status==='ok'&&store.get('gh-duelname')!==netName())store.set('gh-duelname',netName());return j;}throw Error('name');}

/* ---------- 배치 기록 ----------
   올리는 것: 레벨·경지·자질 합·장착 무공과 숙련·재능·성격·장비·외형, 그리고 우리 문파의 연구·대장로·장문인 심법·주무기 보정(b) */
function duelSnap(m,at=duelAt(m)){const D=DISC.load(),S=SECT.load(),h=DISC.head(),used=new Set();
  return at.length===1?[null,null,null,null,null,one(at[0]),null,null,null]:at.map(q=>q&&one(q));
  function one(q){if(!q)return null;let n=netCut(q.n,8);while(used.has(n))n=netCut(n,7)+'2';used.add(n);
    const e=q.eq,ids=[...e.cs,e.ex,e.si,e.mv].filter(Boolean),pf={},study={};for(const id of ids){if(q.pf?.[id])pf[id]=+(+q.pf[id]).toFixed(3);for(const k of [id,setOf(id)])if(D.study?.[k])study[k]=D.study[k];}
    const eqp={};for(const p of ['w','a','c']){const it=q.eqp?.[p];if(it){eqp[p]={g:it.g|0,p};if(it.v)eqp[p].v=it.v;if(it.w)eqp[p].w=it.w;if(it.op)eqp[p].op={k:it.op.k};}}
    return{n,lv:q.lv,rlm:Math.min(rlmOf(q),Math.floor((q.lv-1)/10)),apt:APT[q.apt]?q.apt:'beom',jl:jl(q),wu:q.st?.wu|0,pf,tal:q.tal||null,tal2:(q.tal2||[]).slice(0,4),per:q.personality||null,pd:q.permanentDamage?1:0,
      eq:{cs:[0,1,2,3,4].map(i=>e.cs[i]||null),ex:e.ex||null,si:e.si||null,mv:e.mv||'csb',aura:e.aura||null,secrets:(e.secrets||[]).filter(Boolean).slice(0,SECRET_N)},eqp,look:q.look||null,
      b:{study,el:+eldVal(0).toFixed(4),hs:h&&h.lv>=SLOT_LV.sim?h.eq.si||null:null,wpn:S.wpn||null}};}}
/* 다른 기기에서 온 기록은 믿지 않고, 게임에 있는 값과 범위만 골라 쓴다 */
function duelClean(rec){
  const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k),num=(v,a,b,d=a)=>Number.isFinite(+v)&&v!=null?Math.max(a,Math.min(b,+v)):d,int=(v,a,b)=>Math.round(num(v,a,b)),obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},arr=v=>Array.isArray(v)?v:[];
  let id=-100;
  const one=q=>{q=obj(q);const e=obj(q.eq),b=obj(q.b),lk=obj(q.look),lv=int(q.lv,1,DMAXLV),cs0=has(SETS,arr(e.cs)[0])?e.cs[0]:'sj',w=CS_DEF[cs0].w,pf={},study={},eqp={w:null,a:null,c:null};
    for(const k in obj(q.pf))if(has(MUG,k))pf[k]=num(q.pf[k],0,99);for(const k in obj(b.study))if(has(MUG,k))study[k]=int(b.study[k],0,LIB_TUNE.cost.length);
    for(const p of ['w','a','c']){const it=obj(q.eqp)[p];if(!it||typeof it!=='object')continue;const g=int(it.g,0,2),R=EQ_ROLL[p][g],o={t:'eq',p,g,en:0};if(it.v!=null)o.v=int(it.v,R[0],R[1]);if(p==='w')o.w=has(WPN,it.w)?it.w:'sword';if(p==='c'){const k=obj(it.op).k;if(!['dmg','atk','out','armor','cdr','spd','gi'].includes(k))continue;o.op={k};}eqp[p]=o;}
    return{id:id--,n:netCut(q.n||'무명',8),lv,rlm:Math.min(int(q.rlm,0,4),Math.floor((lv-1)/10)),apt:has(APT,q.apt)?q.apt:'beom',jl:Object.fromEntries(Object.keys(JLN).map(k=>[k,int(obj(q.jl)[k],1,JL_MAX)])),wu:int(q.wu,0,JL_MAX),st:{},pf,
      tal:has(TAL_DEF,q.tal)?q.tal:null,tal2:arr(q.tal2).filter(k=>typeof k==='string').slice(0,4),personality:has(PERSONALITY,q.per)?q.per:null,permanentDamage:!!q.pd,
      eq:{cs:[cs0,...[1,2,3,4].map(i=>{const k=arr(e.cs)[i];return has(CS_DEF,k)&&(CS_DEF[k].common||CS_DEF[k].w===w&&sameKind(cs0,k))&&CS_DEF[k].role!=='main'?k:null;})],ex:has(EX_DEF,e.ex)?e.ex:null,si:has(SIM_DEF,e.si)?e.si:null,mv:has(MV_DEF,e.mv)?e.mv:'csb',aura:e.aura?'aura':null,secrets:arr(e.secrets).filter(k=>has(SECRET,k)).slice(0,SECRET_N)},eqp,
      look:{sex:has(SEX_N,lk.sex)?lk.sex:w==='dagger'?'f':'m',robe:has(DYE.robe,lk.robe)?lk.robe:'blue',hair:has(DYE.hair,lk.hair)?lk.hair:'blk',hairShape:HAIR_STYLES.some(s=>s[0]===lk.hairShape)?lk.hairShape:'',robeShape:ROBE_STYLES.some(s=>s[0]===lk.robeShape)?lk.robeShape:''},
      b:{study,el:num(b.el,0,.25,0),hs:has(SIM_DEF,b.hs)?b.hs:null,wpn:WPN_K.includes(b.wpn)?b.wpn:null}};};
  const at=arr(rec.at).slice(0,9).map(q=>q&&typeof q==='object'?one(q):null);while(at.length<9)at.push(null);
  return{name:netCut(rec.name||'무명',12),lv:int(rec.lv,1,DMAXLV),at};}

/* ---------- 서버와 맞추기 ---------- */
const netRank=m=>NET.b[m]?.rank||0,netUse=()=>NET.st==='ok';
const netReady=m=>duelAt(m).filter(Boolean).length===DUEL_MODE[m].size;
/* 배치가 바뀌었을 때만 방어 팀을 올린다 */
async function netPut(m){if(!netReady(m))return;const at=duelSnap(m),h=JSON.stringify(at);if(NET.sent[m]===h)return;
  const j=await netCall('put',{p_sect:netCut(SECT.load().name||'',12),p_mode:m,p_at:at});if(j.status!=='ok')throw Error('put '+j.status);NET.sent[m]=h;const d=duelData();if(!d.net){d.net=1;SECT.save();}if(NET.b[m])NET.b[m].rank=j.rank;}
async function netBoard(m){NET.b[m]=await netRpc('board',{p_name:netName(),p_mode:m});}
/* 보내지 못한 결과를 다시 보낸다(10분이 지나면 서버가 닫는다) */
async function netPend(){const d=duelData();if(!d.pend)return;await netCall('end',{p_id:d.pend.id,p_win:d.pend.win});delete d.pend;SECT.save();}
async function netClaim(){const j=await netCall('claim');if(j.status!=='ok'||!j.prizes?.length)return;
  for(const p of j.prizes){if(!DUEL_MODE[p.mode]||!(p.rank>=1))continue;const [,gold,scroll]=duelPrize(p.rank),r={gold,coin:coinWeek('duel',p.rank)};if(scroll)r.scroll=scroll;if(p.rank===1)r.titles=[DUEL.title[p.mode]];mailSend({src:'duel',title:'대련 주간 보상 · '+DUEL_MODE[p.mode].n+' '+p.rank+'위',r});}
  SECT.save();lobbyInfo();devToast('','대련 주간 보상이 우편으로 도착했습니다');}
async function netSync(){
  if(!duelNetOn()||NET.st==='load')return;NET.st='load';
  try{for(const m in DUEL_MODE)await netPut(m);await netPend();await Promise.all(Object.keys(DUEL_MODE).map(netBoard));
    if(duelData().net){await netClaim();const j=await netCall('log');NET.log=j.status==='ok'&&Array.isArray(j.rows)?j.rows:[];}NET.st='ok';}
  catch(e){console.warn('duel server',e);NET.st='err';}
  if($('#duelM')?.classList.contains('on')&&!duelShow)duelRender();}
/* 배치 화면에서 바꾼 배치는 잠시 뒤 올린다 */
let netT=0;
function netLater(m){clearTimeout(netT);if(!netUse()||!netReady(m))return;netT=setTimeout(async()=>{const had=netRank(m);try{await netPut(m);if(!had){await netBoard(m);if(!duelShow&&$('#duelM').classList.contains('on'))duelRender();}}catch(e){console.warn('duel put',e);}},900);}

/* 한 번 겨루기: 서버가 상대와 씨앗을 정하고, 같은 계산으로 결과를 낸 뒤 순위를 받아 온다 */
async function duelPlayNet(m){
  const qs=duelAt(m).filter(Boolean),d=duelData();if(duelLock()||!duelLeft()||!netReady(m))return null;
  clearTimeout(netT);await netPend();await netPut(m);const s=await netCall('start',{p_mode:m});if(s.status!=='ok')throw Error('start '+s.status);
  const solo=m==='solo',mine=duelTeam(duelClean({name:SECT.load().name||'우리 문파',lv:1,at:s.mine}),solo),foe=duelTeam(s.foe.bot?duelBot(m,s.foe.bot):duelClean(s.foe),solo);
  foe.rank=s.foe.rank;foe.user=!s.foe.bot;
  const end=duelRun(duelNew(mine,foe,s.seed)),gold=duelReward(m,qs,end.win);d.pend={id:s.id,win:end.win};SECT.save();
  let rank=s.rank,wait=false;try{const e=await netCall('end',{p_id:s.id,p_win:end.win});if(e.rank)rank=e.rank;delete d.pend;SECT.save();await netBoard(m);}catch(e){console.warn('duel end',e);wait=true;}
  return{m,mine,foe,seed:s.seed,win:end.win,gold,was:s.rank,rank,wait,out:duelOut(end)};}

/* ---------- 방어 기록 ---------- */
const netSeen=()=>+store.get('gh-duelseen')||0,netNew=()=>NET.log.filter(r=>Date.parse(r.ended_at)>netSeen()).length;
function netAgo(t){const s=Math.max(60,(SNOW()-Date.parse(t))/1000);return s<3600?Math.floor(s/60)+'분 전':s<86400?Math.floor(s/3600)+'시간 전':Math.floor(s/86400)+'일 전';}
function duelLog(){SND.sfx('sfx_click');duelHost().querySelectorAll('.asgSheet').forEach(e=>e.remove());const seen=netSeen();if(NET.log[0])store.set('gh-duelseen',String(Math.max(...NET.log.map(r=>Date.parse(r.ended_at)||0))));
  const o=el_('div','asgSheet'),box=el_('div'),head=el_('div','asgHead'),close=()=>{o.remove();if(!duelShow)duelRender();},list=el_('div','duelBook');o.addEventListener('click',e=>{if(e.target===o)close();});box.setAttribute('role','dialog');box.setAttribute('aria-label','방어 기록');
  head.append(el_('b',null,'방어 기록'),btn_('svBtn','닫기',close));box.append(head,el_('p','sd','다른 유저가 내 배치에 도전한 기록입니다. 지면 순위가 한 칸 밀립니다.'));
  for(const r of NET.log){if(!DUEL_MODE[r.mode])continue;const e=el_('div','duelBookRow can'),t=el_('div');t.append(el_('b',r.lost?'lost':'held',(r.lost?'방어 실패':'방어 성공')+(Date.parse(r.ended_at)>seen?' · 새 기록':'')),el_('small',null,DUEL_MODE[r.mode].n+' · '+netCut(r.attacker,8)+(r.mode==='solo'?' '+duelOne(duelClean({at:r.attacker_at})):'')+' ('+(r.attacker_rank|0)+'위) · '+netAgo(r.ended_at)));
    e.append(t,btn_('svBtn','다시 보기',async()=>{await prepareBattle();const solo=r.mode==='solo',team=(n,at)=>duelTeam(duelClean({name:n,lv:1,at}),solo);duelFight({m:r.mode,mine:team(r.attacker,r.attacker_at),foe:team(SECT.load().name||'우리 문파',r.my_at),seed:r.seed|0,win:!r.lost,replay:1});}));list.append(e);}
  if(!list.children.length)list.append(el_('p','sd','아직 도전받은 기록이 없습니다.'));box.append(list);o.append(box);duelHost().append(o);}
