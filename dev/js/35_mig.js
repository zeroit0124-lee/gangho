/* ---------- 1단계: 저장 변환(gh-mg2 ver 2) · 출전 인물 · 직위 · 자질 ---------- */
const NOFIGHT={procedure:'시술 중',quest:'협행 중',cave:'폐관수련 중',pyo:'호위 중',map:'출정 중'};          // 연무장 배치는 출전 가능
const newEq=w=>legacyMirror({v:2,cs:[WPN[w]?.basic||'sj',null,null,null,null],ex:null,si:'tn',mv:'csb',ult:null,bj:null});
const eqWeapon=eq=>{const k=eq&&eq.cs&&eq.cs[0];return (CS_DEF[k]&&CS_DEF[k].w)||(eq&&CS_DEF[eq.main]&&CS_DEF[eq.main].w)||'sword';};
const sigOf=eq=>eq.main+'|'+(eq.ext||[]).join(',')+'|'+eq.sim;
/* 옛 클라이언트용 거울(main/ext/sim): 옛 id 만 담는다 */
function legacyMirror(eq){const c0=eq.cs[0];
  eq.main=OLD_IDS.has(c0)&&MUG[c0].t==='main'?c0:(CS_DEF[c0]&&CS_DEF[c0].w==='dagger'?'bd':'sj');
  const x=eq.cs.slice(1,4).filter(k=>k&&OLD_IDS.has(k)&&MUG[k].t==='ext');if(eq.ex==='gj')x.push('gj');if(eq.mv==='hy')x.push('hy');eq.ext=x.slice(0,3);
  eq.sim=['tn','hw','tc'].includes(eq.si)?eq.si:'tn';eq.sig=sigOf(eq);return eq;}
/* L = 거울 값, prev = 직전 v2 eq (없으면 null) */
function migQ(q,L,prev){
  const lm=L.main,lx=(L.ext||[]).slice(),ls=L.sim,ps=prev&&prev.sig?prev.sig.split('|'):null;
  const main=(prev&&ps&&lm===ps[0])?prev.cs[0]:(CS_DEF[lm]&&CS_DEF[lm].role==='main'?lm:(CS_DEF[lm]&&CS_DEF[lm].w==='dagger'?'bd':'sj'));
  const w=CS_DEF[main].w,cs=[main],keep=prev?prev.cs.slice(1,4).filter(k=>k&&!OLD_IDS.has(k)):[];
  for(const k of [...lx,...keep]){const D=CS_DEF[k];if(D&&(D.common||D.w===w)&&D.role!=='main'&&!cs.includes(k)&&cs.length<4)cs.push(k);}
  while(cs.length<4)cs.push(null);
  {const k=prev&&prev.cs[4],D=k&&CS_DEF[k];cs.push(D&&(D.common||D.w===w)&&D.role!=='main'&&!cs.includes(k)?k:null);}   // 초식4 는 거울에 없으므로 직전 값을 지킨다
  const ex=lx.includes('gj')?'gj':(prev&&prev.ex&&!OLD_IDS.has(prev.ex)?prev.ex:null);
  const mv=lx.includes('hy')?'hy':(prev&&prev.mv&&prev.mv!=='hy'?prev.mv:'csb');
  const si=(prev&&ps&&ls===ps[2])?prev.si:(SIM_DEF[ls]?ls:'tn');
  if(!q.pf){q.pf={};const n=Math.min(6,Math.floor((q.lv||1)/5));for(const id of [lm,...lx,ls])if(MUG[id])q.pf[id]=n;}
  q.eq=legacyMirror({v:2,cs,ex,si,mv,aura:prev?.aura,secrets:prev?.secrets,ult:null,bj:(prev&&prev.bj)||null});}
function migSafe(q,L,prev){try{migQ(q,L,prev);}catch(e){console.error(e);window.__migErr=1;q.eq=newEq('sword');q.pf=q.pf||{};}}
/* 옛 화면(거울만 고침)에서 바뀐 장착을 따라간다 */
function syncMirror(d){let ch=false;for(const q of d.list)if(q.eq&&q.eq.v===2&&q.eq.sig!==sigOf(q.eq)){migSafe(q,q.eq,q.eq);ch=true;}return ch;}
const bakKey=()=>'gh-bak1-mg2-'+(store.get('gh-acct')||'local');
// 성격은 선천 체질 및 재능과 별도로 저장한다.
// 효과는 「강호생존기 문파 운영 기획서」 성격 표 기준. 수치와 화면 문구를 이 표 한 곳에 둔다.
const PERSONALITY={
  근면:{work:.2,train:.2,good:'수련·작업 효율 +20%'},
  게으름:{work:-.2,train:-.2,insight:1,good:'폐관수련 깨달음 +1',bad:'수련·작업 효율 -20%'},
  의협심:{quest:.2,good:'의사당 보상 +20%'},
  탐욕:{gold:.2,frag:-.2,good:'은자 획득 +20%',bad:'비급 조각 획득 -20%'},
  호전적:{atk:.15,take:.05,good:'공격력 +15%',bad:'받는 피해 +5%'},
  신중함:{take:-.1,speed:-.05,good:'받는 피해 -10%',bad:'공격 속도 -5%'},
  냉철함:{crit:.05,learn:-.1,good:'치명타 확률 +5%p',bad:'연무장 당주에게 배우는 효율 -10%'},
  오만함:{atk:.1,learn:-.2,good:'공격력 +10%',bad:'연무장 당주에게 배우는 효율 -20%'},
  겁쟁이:{flee:.3,atk:-.1,good:'생명력 30% 이하에서 이동 속도 +30%',bad:'공격력 -10%'},
  야심가:{train:.3,elderRank:3,good:'수련 효율 +30%',bad:'절정 전에는 장로 임명 불가'},
  고독함:{alone:.15,crowd:-.1,good:'혼자 배치된 건물에서 효율 +15%',bad:'다른 제자와 같이 배치되면 -10%'},
  인덕:{aid:.1,good:'같은 건물 다른 제자 효율 +10%'},
  무욕:{caveTime:-.2,gold:-.2,good:'폐관수련 시간 -20%',bad:'은자 획득 -20%'}
};
const PERSONALITIES=Object.keys(PERSONALITY);
const perOf=(q,k)=>PERSONALITY[q?.personality]?.[k]||0;
const personalityText=q=>{const p=PERSONALITY[q.personality];return q.personality+' (성격) · '+p.good+(p.bad?' / '+p.bad:'');};
/* 마음 수행에서 돌아온 제자(q.perNew): 바꿀지 고를 때까지 남아 있고, 문파 화면에서 묻는다 */
function perAsk(host=$('#sectM')){const q=DISC.load().list.find(q=>q.perNew);if(!q||host.querySelector('.mwAsk'))return;const nx=q.perNew,line=k=>personalityText({personality:k});
  const o=el_('div','mwAsk perAsk'),c=el_('div'),r=el_('div','mwAskB'),end=yes=>{if(yes)q.personality=nx;delete q.perNew;DISC.save();o.remove();SND.sfx(yes?'sfx_level_up':'sfx_click');devToast('',q.n+' · '+q.personality+(yes?'(으)로 바뀌었습니다':' 그대로'));sectRender();lobbyInfo();};
  c.setAttribute('role','alertdialog');c.append(el_('b','dlgT',q.n+'의 마음 수행'),el_('p',null,'지금 · '+line(q.personality)),el_('p',null,'새로 · '+line(nx)));r.append(btn_('sbtn sub','그대로 둔다',()=>end(0)),btn_('sbtn gold','바꾼다',()=>end(1)));c.append(r);o.append(c);host.append(o);}
// 여러 명이 함께하는 임무는 참여 제자의 평균을 쓴다.
const perTeam=(qs,...keys)=>qs.length?qs.reduce((v,q)=>v+1+keys.reduce((n,k)=>n+perOf(q,k),0),0)/qs.length:1;
function initPersonality(q){
  if(q.personality)return false;
  q.personality=PERSONALITIES[Math.floor(Math.random()*PERSONALITIES.length)];
  return true;
}
function discMigrate(d){let ch=false;
  if(!d.s2&&typeof bakOnce==='function')bakOnce('mg2','gh-mg2');   // 2단계 백업은 어떤 변환보다 먼저
  if(d.ver!==2){const raw=store.get('gh-mg2');if(raw&&store.get(bakKey())==null)store.set(bakKey(),raw);
    if(d.use){d.use=0;store.set('gh-sect','hwasan');sect='hwasan';}
    d.pos=d.pos||{head:null,elder:[]};d.ver=2;if(d.list.length)d.old8=1;ch=true;}
  if(!d.pos){d.pos={head:null,elder:[]};ch=true;}
  // 폐기한 공통 파생 초식의 습득과 최고 숙련을 원본으로 이전한다.
  for(const id of Object.keys(d.own||{})){
    const base=retiredBase(id);
    if(base!==id&&d.own[id]&&!d.own[base]){d.own[base]=1;ch=true;}
  }
  for(const q of [...d.list,...(d.offers||[])]){
    if(initPersonality(q))ch=true;
    if(q.eq?.cs?.some(id=>retiredBase(id)!==id)){
      const seen=new Set();
      q.eq.cs=q.eq.cs.map(id=>{
        const base=retiredBase(id);
        if(seen.has(base))return null;
        seen.add(base);return base;
      });
      legacyMirror(q.eq);ch=true;
    }
    for(const id of Object.keys(q.pf||{})){
      const base=retiredBase(id);
      if(base!==id&&q.pf[id]>(q.pf[base]||0)){q.pf[base]=q.pf[id];ch=true;}
    }
  }
  for(const q of d.list){if(!q.apt){q.apt='beom';ch=true;}
    if(q.eq&&q.eq.v===2&&q.eq.cs.length<5){while(q.eq.cs.length<5)q.eq.cs.push(null);ch=true;}   // 9칸(2a): 옛 초식1=주공격, 옛 초식2~4=초식1~3, 초식4 빈 칸
    if(q.eq&&q.eq.v===2&&q.eq.bj===undefined){q.eq.bj=null;ch=true;}
    if(q.eq&&q.eq.v===2&&q.eq.ult!=null){q.eq.ult=null;ch=true;}   // 필살기는 무기로 정해진다. 옛 절초 선택은 지움 (12/27 18:56)
    if(!q.eq||q.eq.v!==2){migSafe(q,q.eq||{main:'sj',ext:[],sim:'tn'},null);ch=true;}
    else if(q.eq.sig!==sigOf(q.eq)){migSafe(q,q.eq,q.eq);ch=true;}
    if(!CS_DEF[q.eq.cs[0]]?.basic){   // 공통이 된 어검술이 1번 칸에 있으면 빈 보조 칸으로 옮긴다
      const k=q.eq.cs[0],i=q.eq.cs.indexOf(null,1);q.eq.cs[0]=WPN[CS_DEF[k]?.w]?.basic||'sj';if(CS_DEF[k]&&i>0&&!q.eq.cs.includes(k))q.eq.cs[i]=k;legacyMirror(q.eq);ch=true;}
    if(q.eq.cs.some((k,i)=>i&&CS_DEF[k]?.basic)){q.eq.cs=q.eq.cs.map((k,i)=>i&&CS_DEF[k]?.basic?null:k);legacyMirror(q.eq);ch=true;}   // 1초식은 1번 칸 전용
    if(q.eq.secrets?.length>SECRET_N){q.eq.secrets=q.eq.secrets.filter(Boolean).slice(0,SECRET_N);ch=true;}   // 비전 5칸 → 2칸: 앞에서부터 두 개를 남긴다. 익힌 비전은 그대로
    if(!q.qi){qiInit(q);ch=true;}if(!q.pf){q.pf={};ch=true;}
    if(q.look&&!SEX_N[q.look.sex]){q.look.sex=eqWeapon(q.eq)==='dagger'?'f':'m';ch=true;}}   // 성별은 무기와 따로 저장한다. 옛 제자는 지금 보이는 모습 그대로
  /* 직위 규칙 위반 정리: 없는 제자, 장문인이 호법 자리도 겸함(장문인 우선), 두 자리에 같은 사람 */
  const gd=d.pos.guard;if(gd)for(const s of ['hwasan','dang']){const id=gd[s];if(id==null)continue;if(!d.list.some(q=>q.id===id)||id===d.pos.head||(s==='dang'&&id===gd.hwasan)){gd[s]=null;ch=true;}}
  if(ch){if(!store.get('gh-mig2'))store.set('gh-mig2',new Date().toISOString());DISC.save();}
  if(typeof discMig2b==='function'){discMig2b(d);discMig2c(d);}}
function ghRestore1(){const raw=store.get(bakKey());if(raw==null)return false;store.set('gh-mg2',raw);DISC.d=null;return true;}

DISC.head=function(){const d=this.load(),id=d.pos&&d.pos.head;return id==null?null:(d.list.find(q=>q.id===id)||null);};
/* 장문인·호법으로 올리면 맡던 당주·장로·일꾼 자리와 서로의 자리는 저절로 빈다. 폐관·협행·호위·시술 중에는 올릴 수 없다 (사용자 12/31) */
const appointBlock=q=>NOFIGHT[postOf(q)]||'';
function seatLeave(q){const r=asgRole(q.id);if(r)asgSet(r,null);}
/* 임명하면 비는 자리 안내. '' = 없음 */
function appointLoss(q,to){const r=asgRole(q.id),s=DISC.guardSlot(q),L=[];
  if(r)L.push(roleName(r)+'에서 빠집니다'+(r.t==='elder'?' (12시간 동안 출전할 수 없습니다)':''));
  if(to==='head'&&s)L.push((s==='dang'?'당문':'무당')+' 호법 자리는 기본 호법이 맡습니다');
  if(to==='guard'&&DISC.head()===q)L.push('장문인 자리가 빕니다');return L.join('. ');}
function appointAsk(q,to,go,host){const t=q?appointLoss(q,to):'';if(t)mwAsk(q.n+' · '+t+'. 임명할까요?',go,host);else go();}
DISC.setHead=function(id){const d=this.load(),q=id==null?null:d.list.find(q=>q.id===id);
  if(q&&seatHeld(q))return;
  if(q){seatLeave(q);const s=this.guardSlot(q);if(s){d.pos.gcd=d.pos.gcd||{};d.pos.gcd[gKey(s,q)]=SNOW();d.pos.guard[s]=null;}}
  d.pos.head=id;if(id==null)d.use=0;this.save();};
/* 문파 해금(1단계의 창설) = 전투 1판 완료 또는 기존 건물 있음 */
function sectFounded(){const b=SECT.load().b;return (ACC.aexp|0)>0||Object.keys(b).some(k=>k!=='main'&&(b[k]|0)>0);}
/* 문파 주무기: 지정 무기 무공 +5%, 다른 무기 −3%, 없음이면 0 */
function mainWpnAdj(w){const m=SECT.load().wpn;return m?(w===m?0.05:-0.03):0;}
/* 호법 두 자리(무당·당문). 비어 있으면(null) 기본 호법. 제자를 세우면 pos.guard[자리]=id.
   자리에서 내려간 시각은 pos.gcd['h:자리'|'q:id'] 에 두고 6시간 동안 다시 올릴 수 없다. */
const GUARD_WAIT=6*3600000;
DISC.guard=function(s){const d=this.load(),id=d.pos&&d.pos.guard&&d.pos.guard[s];return id==null?null:(d.list.find(q=>q.id===id)||null);};
DISC.guardSlot=function(q){return q?['hwasan','dang'].find(s=>this.guard(s)===q)||null:null;};
/* 금분세수 (사용자 12/31): 자리에서 내려온 기본 호법이 강호를 떠나며 상급 영약을 남긴다. 되돌릴 수 없고, 그 자리는 비울 수 없다(제자끼리 바꾸기만) */
const heroOut=s=>!!DISC.load().pos?.out?.[s];
const heroRetireBlock=s=>heroOut(s)?'이미 금분세수했습니다':DISC.guard(s)?'':'호법에서 해임하면 열립니다';
const seatHeld=q=>{const s=DISC.guardSlot(q);return s&&heroOut(s)?'대신할 '+(s==='dang'?'당문':'무당')+' 호법을 먼저 임명하세요':'';};
function heroRetire(s){if(heroRetireBlock(s))return null;const p=DISC.load().pos,M=MG.load(),back=M[s].reduce((n,l)=>n+MGCOST.slice(0,l).reduce((a,c)=>a+c,0),0);
  p.out={...p.out,[s]:SNOW()};M[s]=M[s].map(()=>0);if(back)addScroll(back);MG.save();const to=bagGive({t:'cs',k:qiItem(3,'none'),x:0,n:1},'금분세수');DISC.save();SECT.save();return{to,back};}
const gKey=(s,q)=>q?'q:'+q.id:'h:'+s;
function guardWait(key){const d=DISC.load(),t=d.pos&&d.pos.gcd&&d.pos.gcd[key];return t?Math.max(0,Math.min(GUARD_WAIT,t+GUARD_WAIT-SNOW())):0;}
/* 올릴 수 없는 까닭. q=null 은 그 자리의 기본 호법 */
function guardBlock(s,q){if(!q&&heroOut(s))return'금분세수';if(DISC.guard(s)===q)return'현재 호법';if(q&&rlmOf(q)<1)return'이류 이상 필요';if(q&&appointBlock(q))return appointBlock(q);if(q&&DISC.guardSlot(q))return'다른 호법 자리';
  const w=guardWait(gKey(s,q));if(w){const m=Math.ceil(w/60000);return'대기 '+(m>=60?Math.floor(m/60)+'시간 '+m%60+'분':m+'분')+' 남음';}return'';}
DISC.setGuard=function(s,q){if(guardBlock(s,q))return false;if(q){seatLeave(q);if(this.head()===q)this.setHead(null);}const d=this.load(),p=d.pos;p.guard=p.guard||{hwasan:null,dang:null};p.gcd=p.gcd||{};
  p.gcd[gKey(s,this.guard(s))]=SNOW();delete p.gcd[gKey(s,q)];p.guard[s]=q?q.id:null;this.save();return true;};
/* 장문인도 호법 제자도 k:'head'(제자 본인의 무공·성장)로 싸운다. 호법 자리면 g 에 자리 이름 */
function fighter(){const d=DISC.load(),h=DISC.head();if(d.use&&h)return{k:'head',q:h};const s=sect==='dang'?'dang':'hwasan',q=DISC.guard(s);return q?{k:'head',q,g:s}:{k:'hero',s};}
function fightBlock(q){if(q?.deviation)return'주화입마 치료 필요';return!q?'':NOFIGHT[postOf(q)]?q.n+'은(는) '+NOFIGHT[postOf(q)]+'이라 출전할 수 없습니다':eldWait(q)?q.n+' · 장로 해임 뒤 대기 · 남은 '+durTxt(Math.ceil(eldWait(q)/60000)*60):injLeft(q)?q.n+' · 부상 중 · 남은 '+durTxt(Math.ceil(injLeft(q)/60000)*60):'';}
function fighterLabel(){const F=fighter();if(F.k==='head'){const q=F.q;return (F.g?'호법 ':'장문인 ')+q.n+' Lv'+q.lv+' · '+MUG[q.eq.cs[0]].n;}return F.s==='dang'?'당문 호법 · 비도술':'무당 호법 · 삼재검법';}
/* 자질 6종(1단계 계산값). 호법은 고정값, 제자는 5 + 깨달음 */
const HERO_JL={hwasan:{gn:4,ch:3,sb:3,ng:4,os:3,ss:3},dang:{gn:3,ch:3,sb:5,ng:3,os:3,ss:3}};
/* 자질 = 타고난 값(저장이 없으면 모두 5) + 깨달음(옛 근골·내공·오성 = 체질·내공·오성) */
function jlUp(q){const st=(q&&q.st)||{},g=(q&&q.gk)||{},o={};for(const k in JLN)o[k]=(g[k]|0);o.ch+=st.hp|0;o.ng+=st.ng|0;o.os+=st.wu|0;return o;}
// 이전 저장의 lg는 그대로 읽고 새 레벨업에서는 생성하지 않는다.
const JL_MAX=18;
function jl(q,s){if(!q)return Object.assign({},HERO_JL[s==='dang'?'dang':'hwasan']);const b=q.jl||{},g=q.lg||{},up=jlUp(q),o={};for(const k in JLN)o[k]=Math.min(JL_MAX,(b[k]||5)+up[k]+(g[k]|0));return o;}
const JLN={gn:'근력',ch:'체질',sb:'신법',ng:'내공',os:'오성',ss:'심성'};
// 상한, 이름, HP·피해 배율, 상태 저항. 기본 호법은 Lv30 절정 고정.
const REALM=[[10,'삼류',1,0],[20,'이류',1.1,.05],[30,'일류',1.2,.1],
  [40,'절정',1.35,.2],[DMAXLV,'초절정',1.5,.3]];
function realm(q){return REALM[q?rlmOf(q):3];}
function maxHpOf(q,s){const base=Math.floor((100+jl(q,s).ch*15)*realm(q)[2]);return q?.permanentDamage?Math.floor(base*(1-COMBAT_CFG.permanentHpLoss)):base;}

/* U02. 자질 ng와 장착 비용은 기존 값이다. 내공 연수는 전투 수치에 합치지 않는다. */
const QI_LIMIT=[5,10,20,40,60],QI_MAX=QI_LIMIT.at(-1);
const qiElements={...EL_N,...YY_N};
/* 저절로 나오는 영약의 속성. 마 영약은 마교에서만 얻는다 */
const QI_POOL=Object.keys(qiElements).filter(k=>k!=='demon');
const qiFamily=id=>SIM_DEF[id]?.yy||SIM_DEF[id]?.el||'none';
const qiNeed=q=>canBreak(q)?QI_LIMIT[rlmOf(q)]:0;
const qiCap=q=>QI_LIMIT[rlmOf(q)];
const qiClash=(a,b)=>a==='yin'&&b==='yang'||a==='yang'&&b==='yin'||
  !!GEN[a]&&(GEN[GEN[a]]===b||GEN[GEN[b]]===a);
function qiInit(q,now=SNOW()){
  if(q.qi)return q.qi;
  return q.qi={years:0,at:now,lock:null,bonus:false};
}
// 임시 조정값. 입문 기준 10일, 상승·절세 속도 우대.
const QI_TUNING={days:10,byGrade:[1,1.1,1.2]};
function qiRate(q){
  const sim=SIM_DEF[q.eq?.si];
  if(!sim||q.lv<SLOT_LV.sim)return 0;
  return QI_MAX*QI_TUNING.byGrade[sim.gr]/(QI_TUNING.days*24);
}
function qiTick(q,now=SNOW()){
  const v=qiInit(q,now);
  if(now<=v.at)return v;
  const hours=(now-v.at)/3600000;
  v.at=now;
  if(v.years<qiCap(q))v.years=Math.min(qiCap(q),v.years+hours*qiRate(q));
  return v;
}
function qiDisplay(q){
  const v=qiTick(q),family=v.lock||qiFamily(q.eq?.si);
  const amount=Math.floor(v.years*100)/100;
  return {family,amount,detail:
    (q.lv<SLOT_LV.sim?'Lv.'+SLOT_LV.sim+'부터 심법으로 축적':
      !qiRate(q)?'심법 미장착':v.years>=qiCap(q)?'자연 축적 완료':
      '하루 '+Number((24*qiRate(q)).toFixed(2))+'년')};
}
function qiBlock(q,id){
  return id&&!SIM_DEF[id]?'심법 정보 없음':'';
}
function qiTransition(q,id){
  const from=innerFamily(q),to=id?qiFamily(id):from;
  return {from,to,reset:from!=='none'&&from!==to};
}
function qiEquip(q,id){
  if(qiBlock(q,id))return false;
  const {to,reset}=qiTransition(q,id),v=qiTick(q);
  if(reset)v.years=0;
  // 심법을 비워도 속성은 남아 우회 변경을 막는다.
  v.lock=to==='none'?null:to;
  return true;
}
function qiConfirm(q,id,go,host){
  if(qiBlock(q,id))return;
  const {from,to,reset}=qiTransition(q,id);
  if(from===to)return go();
  const amount=qiDisplay(q).amount;
  const msg=reset
    ?'심법을 바꾸면 내공 속성도 변경됩니다. ('+qiElements[from]+' → '+qiElements[to]+') 내공 '+amount+'년이 0년으로 초기화됩니다. 변경할까요?'
    :qiElements[to]+' 속성으로 변경해도 내공 '+amount+'년은 유지됩니다. 심법을 변경할까요?';
  mwAsk(msg,go,host);
}
