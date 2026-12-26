/* ---------- 1단계: 저장 변환(gh-mg2 ver 2) · 출전 인물 · 직위 · 자질 ---------- */
const NOFIGHT={quest:'협행 중',cave:'폐관수련 중'};          // 연무장 배치는 출전 가능
const newEq=w=>legacyMirror({v:2,cs:[w==='dagger'?'bd':'sj',null,null,null],ex:null,si:'tn',mv:'csb',ult:null});
const eqWeapon=eq=>{const k=eq&&eq.cs&&eq.cs[0];return (CS_DEF[k]&&CS_DEF[k].w)||(eq&&CS_DEF[eq.main]&&CS_DEF[eq.main].w)||'sword';};
const sigOf=eq=>eq.main+'|'+(eq.ext||[]).join(',')+'|'+eq.sim;
/* 옛 클라이언트용 거울(main/ext/sim): 옛 id 만 담는다 */
function legacyMirror(eq){const c0=eq.cs[0];
  eq.main=OLD_IDS.has(c0)&&MUG[c0].t==='main'?c0:(CS_DEF[c0]&&CS_DEF[c0].w==='dagger'?'bd':'sj');
  const x=eq.cs.slice(1).filter(k=>k&&OLD_IDS.has(k)&&MUG[k].t==='ext');if(eq.ex==='gj')x.push('gj');if(eq.mv==='hy')x.push('hy');eq.ext=x.slice(0,3);
  eq.sim=['tn','hw','tc'].includes(eq.si)?eq.si:'tn';eq.sig=sigOf(eq);return eq;}
/* L = 거울 값, prev = 직전 v2 eq (없으면 null) */
function migQ(q,L,prev){
  const lm=L.main,lx=(L.ext||[]).slice(),ls=L.sim,ps=prev&&prev.sig?prev.sig.split('|'):null;
  const main=(prev&&ps&&lm===ps[0])?prev.cs[0]:(CS_DEF[lm]&&CS_DEF[lm].role==='main'?lm:(CS_DEF[lm]&&CS_DEF[lm].w==='dagger'?'bd':'sj'));
  const w=CS_DEF[main].w,cs=[main],keep=prev?prev.cs.slice(1).filter(k=>k&&!OLD_IDS.has(k)):[];
  for(const k of [...lx,...keep]){const D=CS_DEF[k];if(D&&D.w===w&&D.role!=='main'&&!cs.includes(k)&&cs.length<4)cs.push(k);}
  while(cs.length<4)cs.push(null);
  const ex=lx.includes('gj')?'gj':(prev&&prev.ex&&!OLD_IDS.has(prev.ex)?prev.ex:null);
  const mv=lx.includes('hy')?'hy':(prev&&prev.mv&&prev.mv!=='hy'?prev.mv:'csb');
  const si=(prev&&ps&&ls===ps[2])?prev.si:(SIM_DEF[ls]?ls:'tn');
  const ult=prev&&prev.ult!=null&&cs[prev.ult]===prev.cs[prev.ult]?prev.ult:null;
  if(!q.pf){q.pf={};const n=Math.min(6,Math.floor((q.lv||1)/5));for(const id of [lm,...lx,ls])if(MUG[id])q.pf[id]=n;}
  q.eq=legacyMirror({v:2,cs,ex,si,mv,ult});}
function migSafe(q,L,prev){try{migQ(q,L,prev);}catch(e){console.error(e);window.__migErr=1;q.eq=newEq('sword');q.pf=q.pf||{};}}
/* 옛 화면(거울만 고침)에서 바뀐 장착을 따라간다 */
function syncMirror(d){let ch=false;for(const q of d.list)if(q.eq&&q.eq.v===2&&q.eq.sig!==sigOf(q.eq)){migSafe(q,q.eq,q.eq);ch=true;}return ch;}
const bakKey=()=>'gh-bak1-mg2-'+(store.get('gh-acct')||'local');
function discMigrate(d){let ch=false;
  if(d.ver!==2){const raw=store.get('gh-mg2');if(raw&&store.get(bakKey())==null)store.set(bakKey(),raw);
    if(d.use){d.use=0;store.set('gh-sect','hwasan');sect='hwasan';}
    d.pos=d.pos||{head:null,elder:[]};d.ver=2;if(d.list.length)d.old8=1;ch=true;}
  if(!d.pos){d.pos={head:null,elder:[]};ch=true;}
  for(const q of d.list){if(!q.apt){q.apt='beom';ch=true;}
    if(!q.eq||q.eq.v!==2){migSafe(q,q.eq||{main:'sj',ext:[],sim:'tn'},null);ch=true;}
    else if(q.eq.sig!==sigOf(q.eq)){migSafe(q,q.eq,q.eq);ch=true;}
    if(!q.pf){q.pf={};ch=true;}}
  /* 직위 규칙 위반 정리: 없는 제자, 장문인이 호법 자리도 겸함(장문인 우선), 두 자리에 같은 사람 */
  const gd=d.pos.guard;if(gd)for(const s of ['hwasan','dang']){const id=gd[s];if(id==null)continue;if(!d.list.some(q=>q.id===id)||id===d.pos.head||(s==='dang'&&id===gd.hwasan)){gd[s]=null;ch=true;}}
  if(ch){if(!store.get('gh-mig2'))store.set('gh-mig2',new Date().toISOString());DISC.save();}}
function ghRestore1(){const raw=store.get(bakKey());if(raw==null)return false;store.set('gh-mg2',raw);DISC.d=null;return true;}

DISC.head=function(){const d=this.load(),id=d.pos&&d.pos.head;return id==null?null:(d.list.find(q=>q.id===id)||null);};
DISC.setHead=function(id){const d=this.load();d.pos.head=id;if(id==null)d.use=0;this.save();};
/* 문파 해금(1단계의 창설) = 전투 1판 완료 또는 기존 건물 있음 */
function sectFounded(){const b=SECT.load().b;return (ACC.aexp|0)>0||Object.keys(b).some(k=>k!=='main'&&(b[k]|0)>0);}
function mainWpnAdj(w){return 0;}   // 문파 주무기 보정 자리(2단계)
/* 호법 두 자리(무당·당문). 비어 있으면(null) 기본 호법. 제자를 세우면 pos.guard[자리]=id.
   자리에서 내려간 시각은 pos.gcd['h:자리'|'q:id'] 에 두고 6시간 동안 다시 올릴 수 없다. */
const GUARD_WAIT=6*3600000;
DISC.guard=function(s){const d=this.load(),id=d.pos&&d.pos.guard&&d.pos.guard[s];return id==null?null:(d.list.find(q=>q.id===id)||null);};
DISC.guardSlot=function(q){return q?['hwasan','dang'].find(s=>this.guard(s)===q)||null:null;};
const gKey=(s,q)=>q?'q:'+q.id:'h:'+s;
function guardWait(key){const d=DISC.load(),t=d.pos&&d.pos.gcd&&d.pos.gcd[key];return t?Math.max(0,Math.min(GUARD_WAIT,t+GUARD_WAIT-SNOW())):0;}
/* 올릴 수 없는 까닭. q=null 은 그 자리의 기본 호법 */
function guardBlock(s,q){if(DISC.guard(s)===q)return'현재 호법';if(q&&DISC.head()===q)return'장문인';if(q&&DISC.guardSlot(q))return'다른 호법 자리';
  const w=guardWait(gKey(s,q));if(w){const m=Math.ceil(w/60000);return'대기 '+(m>=60?Math.floor(m/60)+'시간 '+m%60+'분':m+'분')+' 남음';}return'';}
DISC.setGuard=function(s,q){if(guardBlock(s,q))return false;const d=this.load(),p=d.pos;p.guard=p.guard||{hwasan:null,dang:null};p.gcd=p.gcd||{};
  p.gcd[gKey(s,this.guard(s))]=SNOW();delete p.gcd[gKey(s,q)];p.guard[s]=q?q.id:null;this.save();return true;};
/* 장문인도 호법 제자도 k:'head'(제자 본인의 무공·성장)로 싸운다. 호법 자리면 g 에 자리 이름 */
function fighter(){const d=DISC.load(),h=DISC.head();if(d.use&&h)return{k:'head',q:h};const s=sect==='dang'?'dang':'hwasan',q=DISC.guard(s);return q?{k:'head',q,g:s}:{k:'hero',s};}
function fightBlock(q){return q&&NOFIGHT[q.post]?q.n+'은(는) '+NOFIGHT[q.post]+'이라 출전할 수 없습니다':'';}
function fighterLabel(){const F=fighter();if(F.k==='head'){const q=F.q;return (F.g?'호법 ':'장문인 ')+q.n+' Lv'+q.lv+' · '+MUG[q.eq.cs[0]].n;}return F.s==='dang'?'당문 호법 · 비도술':'무당 호법 · 삼재검법';}
/* 자질 6종(1단계 계산값). 호법은 고정값, 제자는 5 + 깨달음 */
const HERO_JL={hwasan:{gn:4,ch:3,sb:3,ng:4,os:3,ss:3},dang:{gn:3,ch:3,sb:5,ng:3,os:3,ss:3}};
function jl(q,s){if(!q)return Object.assign({},HERO_JL[s==='dang'?'dang':'hwasan']);const st=q.st||{};return{gn:5,ch:5+(st.hp|0),sb:5,ng:5+(st.ng|0),os:5+(st.wu|0),ss:5};}
const JLN={gn:'근력',ch:'체질',sb:'신법',ng:'내공',os:'오성',ss:'심성'};
const REALM=[[10,'삼류',1],[20,'이류',1.15],[30,'일류',1.35]];
function realm(q){if(!q)return REALM[0];return REALM.find(r=>q.lv<=r[0])||REALM[REALM.length-1];}
function maxHpOf(q,s){return Math.floor((100+jl(q,s).ch*15)*realm(q)[2]);}
