/* ---------- 철방 (PLAN §3-11, 시안 S2_B5). 제작 칸 = SECT.d.arm.jobs[{p,g,w,until}], 강화는 바로 ---------- */
const ARM_PART={w:1,a:10,c:20},ARM_FAIL_FROM=7,ARM_FAIL=.3,ARM_UP=.1,ARM_PITY=10;
/* 일반제작 = 하급·중급, 특수제작 = 명품·신병(준비 중으로 잠금, 이미 만들던 것은 받을 수 있음). 높은 등급 확률은 영단의 중급 확률과 같은 표를 쓴다 (사용자 12/31) */
const ARM_KIND={n:{n:'일반제작',lo:0,hi:1,lv:1,sec:7200,cost:{ore:20,silver:1500}},s:{n:'특수제작',lo:2,hi:3,lv:10,sec:43200,cost:{ore:80,hy:10,silver:15000}}};
const armHi=(L=SECT.load().lv.arm|0)=>{const r=DAN.mid.find(r=>L>=r[0]);return r?r[1]+(chiefHas('arm','singong')?ARM_UP:0):0;};
/* 옛 저장의 직전 제작(등급 g)을 새 종류로 읽는다 */
const armKind=j=>j.k||(j.g>=2?'s':'n');
const armData=(S=SECT.load())=>{const A=S.arm||(S.arm={jobs:[null,null,null],last:[null,null,null]});return A;};
const armSlots=()=>slotsOf('arm','slot',SECT.load().lv.arm|0);
// 강화 개방 단계 확정 전까지 기존 제작·분해·판매만 허용한다.
const ENH_ENABLED=false,SPEC_ENABLED=false;
const armCap=(L=SECT.load().lv.arm|0)=>L<1?0:Math.min(10,3+Math.floor((L-1)/4));
const armSec=k=>Math.round(ARM_KIND[k].sec*(1-lvv('arm','cut',SECT.load().lv.arm|0))*workFactor('arm',eldVal(1))*(chiefHas('arm','jeryeon')?.75:1));
const MAT_SHORT={ore:'철광석',hy:'현철'};
/* 재료가 모자라면 그 까닭. '' = 낼 수 있음 */
function costBlock(c){const B=bagOf();for(const m of ['ore','hy'])if((c[m]||0)>B.mat[m])return MAT_SHORT[m]+' 부족';return ACC.gold<c.silver?'은자 부족':'';}
function costPay(c){const B=bagOf();for(const m of ['ore','hy'])if(c[m])B.mat[m]-=c[m];store.set('gh-gold',String(ACC.gold-c.silver));rlGold('arm',-c.silver);}
function armBlock(p,k){const L=SECT.load().lv.arm|0,K=ARM_KIND[k];if(!K||!ARM_PART[p]||L<ARM_PART[p])return'잠김';if(k==='s'&&!SPEC_ENABLED)return'특수제작 준비 중';if(L<K.lv)return'철방 Lv'+K.lv+' 필요';
  return armData().jobs.slice(0,armSlots()).every(Boolean)?'제작 칸이 찼습니다':costBlock(K.cost);}
function armStart(p,k,w,slot){sectTick();if(armBlock(p,k)||(p==='w'&&!EQ_WN[w]))return false;const S=SECT.load(),A=armData(S),i=slot!=null?slot:A.jobs.findIndex((j,i)=>!j&&i<armSlots());if(i<0||i>=armSlots()||A.jobs[i])return false;
  costPay(ARM_KIND[k].cost);const job={p,k,w:p==='w'?w:null};A.jobs[i]={...job,until:SNOW()+armSec(k)*1000};A.last[i]=job;SECT.save();lobbyInfo();return true;}
/* 받기: 등급은 이때 정한다. 특수제작은 신병이 9번 연속 안 나오면 10번째에 확정. 옛 저장에서 만들던 것은 고른 등급 그대로. 장신구는 옵션 1개 무작위. 행낭 가득이면 우편 */
function armClaim(i,rnd=Math.random){const S=SECT.load(),A=armData(S),j=A.jobs[i];if(!j||SNOW()<j.until)return null;
  let g=j.g,up=false;if(j.k){const K=ARM_KIND[j.k];up=j.k==='s'&&(A.miss|0)>=ARM_PITY-1||rnd()<armHi();g=up?K.hi:K.lo;if(j.k==='s')A.miss=up?0:(A.miss|0)+1;}
  const item={t:'eq',p:j.p,g,en:0};if(j.p==='w')item.w=j.w;const v=eqRoll(j.p,g,rnd);if(v)item.v=v;
  if(j.p==='c'){const ks=Object.keys(OP_N);item.op={k:ks[(rnd()*ks.length)|0]};}
  A.jobs[i]=null;const to=bagGive(item,eqName(item));SECT.save();return{item,to,up};}
/* 강화 대상: 장착 중 + 행낭 */
function enhList(){const L=[];for(const q of DISC.load().list)for(const p of ['w','a','c']){const it=q.eqp&&q.eqp[p];if(it)L.push({it,q});}
  for(const it of bagOf().it)if(it.t==='eq')L.push({it,q:null});return L;}
const enhFind=u=>enhList().find(x=>x.it.u===u)||null;
const enhCost=it=>{const n=(it.en|0)+1;return{silver:500*n,ore:2*n};};
/* 성공률: +7 부터 70%, 당주(근력) 실패 최대 −10%p */
const enhRate=it=>(it.en|0)+1<ARM_FAIL_FROM?1:1-Math.max(0,ARM_FAIL-Math.min(1,dangEff('arm')/DANG_MAX)*.1);
function enhBlock(u){if(!ENH_ENABLED)return'강화 잠김';const x=enhFind(u);if(!x||!(SECT.load().lv.arm|0))return'잠김';return(x.it.en|0)>=armCap()?'강화 상한':costBlock(enhCost(x.it));}
function enhDo(u,rnd=Math.random){sectTick();if(enhBlock(u))return null;const x=enhFind(u),rate=enhRate(x.it);costPay(enhCost(x.it));const ok=rnd()<rate;if(ok)x.it.en=(x.it.en|0)+1;
  SECT.save();DISC.save();lobbyInfo();return{ok,it:x.it};}

/* ---------- 화면 ---------- */
let armK='n',armP='w',armW=null,armSel=null;
const armLab=(t,lv)=>lv>(SECT.load().lv.arm|0)?t+' Lv'+lv:t;
function armPick(items,cur,set){const r=el_('div','armPick');for(const [k,t,off] of items){const b=btn_('svBtn'+(cur===k?' red':''),t,()=>{set(k);SND.sfx('sfx_click');sectRender();});b.setAttribute('aria-pressed',String(cur===k));b.disabled=!!off;b.dataset.k=k;r.append(b);}return r;}
function costRows(c){const B=bagOf(),r=el_('div','armCost'),row=(n,need,have)=>{const e=el_('div','armNeed'+(have<need?' short':''));e.append(el_('b',null,n+' '+fmt(need)),el_('small',null,'보유 '+fmt(have)));r.append(e);};
  if(c.ore)row('철광석',c.ore,B.mat.ore);if(c.hy)row('현철',c.hy,B.mat.hy);row('은자',c.silver,ACC.gold);return r;}
const armThing=(p,w)=>p==='w'?EQ_WN[w]:EQ_PN[p];
function armMake(host,k){const cols=el_('div','armCols'),P_=el_('div'),R=el_('div');cols.append(P_,R);host.append(cols);const L=SECT.load().lv.arm|0,A=armData(),K=ARM_KIND[k];if(L<ARM_PART[armP])armP='w';if(!armW){const q=fighter().q;armW=q&&q.eq&&eqWeapon(q.eq)==='dagger'?'dagger':'sword';}
  P_.append(el_('div','sh','제작 종류'),armPick(Object.keys(ARM_KIND).map(x=>[x,ARM_KIND[x].n+(x==='s'&&!SPEC_ENABLED?' 잠김':''),x==='s'&&!SPEC_ENABLED]),k,v=>armK=v));
  P_.append(el_('div','sh','부위'),armPick(Object.keys(ARM_PART).map(p=>[p,armLab(EQ_PN[p],ARM_PART[p]),L<ARM_PART[p]]),armP,v=>armP=v));
  if(armP==='w')P_.append(el_('div','sh','종류'),armPick(Object.keys(EQ_WN).map(k=>[k,EQ_WN[k]]),armW,v=>armW=v));
  const hi=Math.round(armHi()*100),val=g=>(armP==='a'?'방어력 +':armP==='w'?'공격력 +':'옵션 +')+(eqRange(armP,g)||EQ_BASE[armP][g])+(armP==='c'?'%':''),res=el_('div','armRes armOdds');
  for(const [g,p] of [[K.lo,100-hi],[K.hi,hi]])res.append(el_('b',null,EQ_GN[g]+' '+eqThing(armP,g,armW).replace(EQ_GN[g]+' ','')+' '+p+'% · '+val(g)));
  res.append(el_('small',null,durTxt(armSec(k))+(armP==='w'?' · 주초식 무기와 다르면 효과 절반':armP==='c'?' · 피해·경공 재사용·이동 속도·기세 충전 중 하나':'')));
  if(k==='s')res.append(el_('small','armPity','신병 확정까지 '+(ARM_PITY-(A.miss|0))+'회'));
  const why=armBlock(armP,k),go=btn_('svBtn red armGo',why||'제작 시작',()=>{if(!armStart(armP,k,armW)){devToast('','만들 수 없습니다');return;}SND.sfx('sfx_click');devToast('','제작 시작');sectRender();});go.disabled=!!why;
  P_.append(el_('div','sh','결과 (등급과 수치는 무작위)'),res);R.append(costRows(K.cost),go);
  const n=armSlots();for(let i=0;i<3;i++){const j=A.jobs[i],r=el_('div','srow armJob'),b=el_('b',null,'제작 칸 '+(i+1)+' ');if(i>=n&&!j){b.append(el_('small',null,'🔒 Lv'+TIER_START[i+1]));r.classList.add('lock');}
    else if(!j)b.append(el_('small',null,'비어 있음'));
    else{const name=(j.k?ARM_KIND[j.k].n:EQ_GN[j.g])+' · '+armThing(j.p,j.w),done=SNOW()>=j.until,sm=el_('small',null,name+(done?' · 완료':' · '));if(!done)sm.append(tmEl('span',null,j.until,'남은 '));b.append(sm);
      if(done)r.append(b,btn_('svBtn red armGet','받기',()=>{const o=armClaim(i);if(!o)return;SND.sfx('sfx_upgrade');devToast('',(o.up?'높은 등급! ':'')+eqName(o.item)+' '+eqNum(o.item)+(o.to==='mail'?' · 행낭 가득, 우편':' 완성'));sectRender();}));}
    if(!b.parentNode)r.prepend(b);R.append(r);}}
function armEnh(P_){const L=enhList(),cap=armCap();P_.append(el_('p','sd','강화 상한 · 철방 Lv에 따라 +10까지 지금 +'+cap+' · +'+ARM_FAIL_FROM+'부터 실패 '+Math.round(ARM_FAIL*100)+'% (재료만 사라짐)'));
  if(!L.length){P_.append(el_('p','sd','강화할 장비가 없습니다. [제작]에서 만듭니다.'));return;}
  if(!L.some(x=>x.it.u===armSel))armSel=L[0].it.u;
  const x=enhFind(armSel),it=x.it,box=el_('div','armRes');
  if((it.en|0)>=cap)box.append(el_('b',null,eqName(it)),el_('small',null,eqEffText(it)+' · 강화 상한입니다'));
  else{const nx={...it,en:(it.en|0)+1};box.append(el_('b',null,eqName(it)+' → +'+nx.en),el_('small',null,eqEffText(it)+' → '+eqNum(nx)),el_('small','armRate','성공률 '+Math.round(enhRate(it)*100)+'%'),costRows(enhCost(it)));}
  const why=enhBlock(armSel),go=btn_('svBtn red armEnhGo',why||'강화',()=>{const o=enhDo(armSel);if(!o)return;SND.sfx(o.ok?'sfx_upgrade':'sfx_hurt');devToast('',o.ok?'강화 성공 · '+eqName(o.it):'강화 실패 · 재료가 사라졌습니다');sectRender();});go.disabled=!!why;
  const cols=el_('div','armCols'),A_=el_('div'),Z=el_('div');cols.append(A_,Z);P_.append(cols);A_.append(box,go);Z.append(el_('div','sh','장비 고르기'));const g=el_('div','armList');
  for(const y of L){const b=btn_('asgCand'+(y.it.u===armSel?' on':''),null,()=>{armSel=y.it.u;SND.sfx('sfx_click');sectRender();});b.dataset.u=y.it.u;b.setAttribute('aria-pressed',String(y.it.u===armSel));
    const tx=el_('span','tx');tx.append(el_('b',null,eqName(y.it)),el_('small',null,y.q?y.q.n+' 장착':'행낭'));b.append(itImg(itIcon(y.it)),tx);g.append(b);}
  Z.append(g);}
function bodyArm(P_){const lv=SECT.load().lv.arm|0;P_.append(el_('p','sd',UNLOCK_TXT.arm));if(!lv)return;
  P_.append(el_('p','bdStat',(ENH_ENABLED?'강화 상한 +'+armCap():'강화 잠김')+' · 제작 칸 '+armSlots()+' · 철광석 '+fmt(bagOf().mat.ore)+' · 현철 '+fmt(bagOf().mat.hy)));
  if(buildingView.arm==='enh'&&ENH_ENABLED)armEnh(P_);else armMake(P_,SPEC_ENABLED?armK:'n');
  P_.append(el_('p','sd','제련기재 당주는 제작 시간 −25%, 신공귀장 당주는 높은 등급 확률 +10%p입니다 (철방 Lv10부터). 당주의 근력은 강화 실패를 줄입니다.'));}
/* 행낭 설명 창 › [강화(철방으로)] */
function armGo(u){if(!ENH_ENABLED)return devToast('','강화 잠김');armSel=u;buildingView.arm='enh';mwBackTo=null;mwClose();sectOpen();sectSel='arm';sectRender();}
