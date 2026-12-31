/* ---------- 철방 (PLAN §3-11, 시안 S2_B5). 제작 칸 = SECT.d.arm.jobs[{p,g,w,until}], 강화는 바로 ---------- */
const ARM_PART={w:1,a:10,c:20},EN_PITY=.1,EN_CHIEF=.1,ARM_UP=.1,ARM_PITY=10;
/* 일반제작은 철광석만, 특수제작은 현철을 더 넣어 중급 확률이 높다. 나오는 것은 둘 다 하급·중급 (사용자 12/31) */
const ARM_KIND={n:{n:'일반제작',sec:7200,cost:{ore:20,silver:1500}},s:{n:'특수제작',sec:14400,cost:{ore:20,hy:3,silver:3000}},
  /* 명품제작: 신수레이드의 정수로 만들고 실패하지 않는다. g = 정해진 등급, open = 여는 철방 레벨 (사용자 12/31) */
  m:{n:'명품제작',sec:28800,open:20,g:2,cost:{ore:80,hy:6,jung:20,silver:15000}}};
const armOdds=(k,L=SECT.load().lv.arm|0,safe=(armData().bad|0)>=CRAFT_SAFE)=>craftOdds(k,L,chiefHas('arm','singong')?ARM_UP:0,safe);
/* 옛 저장의 직전 제작(등급 g)을 새 종류로 읽는다 */
const armKind=j=>j.k||(j.g>=2?'s':'n');
const armData=(S=SECT.load())=>{const A=S.arm||(S.arm={jobs:[null,null,null],last:[null,null,null]});return A;};
const armSlots=()=>slotsOf('arm','slot',SECT.load().lv.arm|0);
const armCap=(L=SECT.load().lv.arm|0)=>L<1?0:Math.min(10,3+Math.floor((L-1)/4));
const armSec=k=>Math.round(ARM_KIND[k].sec*(1-lvv('arm','cut',SECT.load().lv.arm|0))*workFactor('arm',eldVal(1))*(chiefHas('arm','jeryeon')?.75:1));
const MAT_SHORT={ore:'철광석',hy:'현철',jung:'신수의 정수'};
/* 재료가 모자라면 그 까닭. '' = 낼 수 있음 */
function costBlock(c){const B=bagOf();for(const m in MAT_SHORT)if((c[m]||0)>B.mat[m])return MAT_SHORT[m]+' 부족';return ACC.gold<c.silver?'은자 부족':'';}
function costPay(c){const B=bagOf();for(const m in MAT_SHORT)if(c[m])B.mat[m]-=c[m];store.set('gh-gold',String(ACC.gold-c.silver));rlGold('arm',-c.silver);}
function armBlock(p,k){const L=SECT.load().lv.arm|0,K=ARM_KIND[k];if(!K||!ARM_PART[p]||L<ARM_PART[p])return'잠김';if(L<(K.open||0))return'철방 Lv'+K.open+' 필요';
  return armData().jobs.slice(0,armSlots()).every(Boolean)?'제작 칸이 찼습니다':costBlock(K.cost);}
function armStart(p,k,w,slot){sectTick();if(armBlock(p,k)||(p==='w'&&!EQ_WN[w]))return false;const S=SECT.load(),A=armData(S),i=slot!=null?slot:A.jobs.findIndex((j,i)=>!j&&i<armSlots());if(i<0||i>=armSlots()||A.jobs[i])return false;
  costPay(ARM_KIND[k].cost);const job={p,k,w:p==='w'?w:null};A.jobs[i]={...job,f:1,until:SNOW()+armSec(k)*1000};A.last[i]=job;SECT.save();lobbyInfo();return true;}
/* 받기: 결과는 이때 정한다. 실패하면 {fail,back}. f 가 없는 것은 옛 규칙으로 시작한 것이라 실패하지 않고, 옛 특수제작은 명품·신병이 나온다. 장신구는 옵션 1개 무작위. 행낭 가득이면 우편 */
function armClaim(i,rnd=Math.random){const S=SECT.load(),A=armData(S),j=A.jobs[i];if(!j||SNOW()<j.until)return null;
  let g=j.g,up=false;
  if(ARM_KIND[j.k]?.g!=null)g=ARM_KIND[j.k].g;
  else if(j.f){const r=craftRoll(armOdds(j.k),rnd());if(r<0){const c=ARM_KIND[j.k].cost,back={ore:Math.floor(c.ore/2),hy:c.hy||0},B=bagOf(S);B.mat.ore+=back.ore;B.mat.hy+=back.hy;A.bad=(A.bad|0)+1;A.jobs[i]=null;SECT.save();return{fail:true,back};}
    A.bad=0;g=r;up=r===1;}
  else if(j.k){up=j.k==='s'&&(A.miss|0)>=ARM_PITY-1||rnd()<armOdds('n',undefined,true).mid;g=(j.k==='s'?2:0)+(up?1:0);if(j.k==='s')A.miss=up?0:(A.miss|0)+1;}
  const item={t:'eq',p:j.p,g,en:0};if(j.p==='w')item.w=j.w;const v=eqRoll(j.p,g,rnd);if(v)item.v=v;
  if(j.p==='c'){const ks=Object.keys(OP_N);item.op={k:ks[(rnd()*ks.length)|0]};}
  A.jobs[i]=null;const to=bagGive(item,eqName(item));SECT.save();return{item,to,up};}
/* 강화 대상: 장착 중 + 행낭 */
function enhList(){const L=[];for(const q of DISC.load().list)for(const p of ['w','a','c']){const it=q.eqp&&q.eqp[p];if(it)L.push({it,q});}
  for(const it of bagOf().it)if(it.t==='eq')L.push({it,q:null});return L;}
const enhFind=u=>enhList().find(x=>x.it.u===u)||null;
const enhCost=it=>{const r=EN_T[it.en|0];return r?{ore:r[1],silver:r[2],hy:r[3],jung:r[4]}:null;},enhMax=it=>Math.min(armCap(),EN_CAP[it.g]);
/* 성공률: 표 + 이 장비가 잇달아 실패한 횟수(it.ef)마다 10%p + 당주(근력) 최대 10%p */
const enhRate=it=>{const r=EN_T[it.en|0];return r?Math.min(1,r[0]+EN_PITY*(it.ef|0)+Math.min(1,dangEff('arm')/DANG_MAX)*EN_CHIEF):0;};
function enhBlock(u){const x=enhFind(u);if(!x||!(SECT.load().lv.arm|0))return'잠김';const n=x.it.en|0;return n>=EN_CAP[x.it.g]?EQ_GN[x.it.g]+' 최대 강화':n>=armCap()?'철방 Lv'+enhLv(n+1)+' 필요':costBlock(enhCost(x.it));}
/* +n 까지 강화할 수 있는 철방 레벨 */
const enhLv=n=>n<=3?1:1+(n-3)*4;
/* 실패하면 재료만 사라진다. 단계와 장비는 그대로 */
function enhDo(u,rnd=Math.random){sectTick();if(enhBlock(u))return null;const x=enhFind(u),rate=enhRate(x.it);costPay(enhCost(x.it));const ok=rnd()<rate;if(ok){x.it.en=(x.it.en|0)+1;delete x.it.ef;}else x.it.ef=(x.it.ef|0)+1;
  SECT.save();DISC.save();lobbyInfo();return{ok,it:x.it};}

/* ---------- 화면 ---------- */
let armK='n',armP='w',armW=null,armSel=null;
const armLab=(t,lv)=>lv>(SECT.load().lv.arm|0)?t+' Lv'+lv:t;
function armPick(items,cur,set){const r=el_('div','armPick');for(const [k,t,off] of items){const b=btn_('svBtn'+(cur===k?' red':''),t,()=>{set(k);SND.sfx('sfx_click');sectRender();});b.setAttribute('aria-pressed',String(cur===k));b.disabled=!!off;b.dataset.k=k;r.append(b);}return r;}
function costRows(c){const B=bagOf(),r=el_('div','armCost'),row=(n,need,have)=>{const e=el_('div','armNeed'+(have<need?' short':''));e.append(el_('b',null,n+' '+fmt(need)),el_('small',null,'보유 '+fmt(have)));r.append(e);};
  if(c.ore)row('철광석',c.ore,B.mat.ore);if(c.hy)row('현철',c.hy,B.mat.hy);if(c.jung)row('신수의 정수',c.jung,B.mat.jung);row('은자',c.silver,ACC.gold);return r;}
const armThing=(p,w)=>p==='w'?EQ_WN[w]:EQ_PN[p];
function armMake(host,k){const cols=el_('div','armCols'),P_=el_('div'),R=el_('div');cols.append(P_,R);host.append(cols);const L=SECT.load().lv.arm|0,A=armData(),K=ARM_KIND[k];if(L<(K.open||0))return armMake((cols.remove(),host),armK='n');if(L<ARM_PART[armP])armP='w';if(!armW){const q=fighter().q;armW=q&&q.eq&&eqWeapon(q.eq)==='dagger'?'dagger':'sword';}
  P_.append(el_('div','sh','제작 종류'),armPick(Object.keys(ARM_KIND).map(x=>[x,armLab(ARM_KIND[x].n,ARM_KIND[x].open||0),L<(ARM_KIND[x].open||0)]),k,v=>armK=v));
  P_.append(el_('div','sh','부위'),armPick(Object.keys(ARM_PART).map(p=>[p,armLab(EQ_PN[p],ARM_PART[p]),L<ARM_PART[p]]),armP,v=>armP=v));
  if(armP==='w')P_.append(el_('div','sh','종류'),armPick(Object.keys(EQ_WN).map(k=>[k,EQ_WN[k]]),armW,v=>armW=v));
  const best=K.g!=null,o=best?null:craftPct(armOdds(k)),val=g=>(armP==='a'?'방어력 +':armP==='w'?'공격력 +':'옵션 +')+(eqRange(armP,g)||EQ_BASE[armP][g])+(armP==='c'?'%':''),res=el_('div','armRes armOdds');
  if(best)res.append(el_('b',null,EQ_GN[K.g]+' '+eqThing(armP,K.g,armW)+' 100% · '+val(K.g)),el_('small',null,'실패하지 않습니다. 신수의 정수는 신수레이드에서 얻습니다.'));
  else{res.append(el_('b','armFail','실패 '+o.fail+'%'));for(const [g,p] of [[0,o.low],[1,o.mid]])res.append(el_('b',null,EQ_GN[g]+' '+eqThing(armP,g,armW).replace(EQ_GN[g]+' ','')+' '+p+'% · '+val(g)));}
  res.append(el_('small',null,durTxt(armSec(k))+(armP==='w'?' · 주초식 무기와 다르면 효과 절반':armP==='c'?' · 피해·경공 재사용·이동 속도·기세 충전 중 하나':'')));
  if(!best)res.append(el_('small',null,failNote(A.bad,k==='s'?'철광석 절반과 현철 전부':'철광석 절반')));
  const why=armBlock(armP,k),go=btn_('svBtn red armGo',why||'제작 시작',()=>{if(!armStart(armP,k,armW)){devToast('','만들 수 없습니다');return;}SND.sfx('sfx_click');devToast('','제작 시작');sectRender();});go.disabled=!!why;
  P_.append(el_('div','sh',best?'결과 (수치는 무작위)':'결과 (등급과 수치는 무작위)'),res);R.append(costRows(K.cost),go);
  const n=armSlots();for(let i=0;i<3;i++){const j=A.jobs[i],r=el_('div','srow armJob'),b=el_('b',null,'제작 칸 '+(i+1)+' ');if(i>=n&&!j){b.append(el_('small',null,'🔒 Lv'+TIER_START[i+1]));r.classList.add('lock');}
    else if(!j)b.append(el_('small',null,'비어 있음'));
    else{const name=(j.k?ARM_KIND[j.k].n:EQ_GN[j.g])+' · '+armThing(j.p,j.w),done=SNOW()>=j.until,sm=el_('small',null,name+(done?' · 완료':' · '));if(!done)sm.append(tmEl('span',null,j.until,'남은 '));b.append(sm);
      if(done)r.append(b,btn_('svBtn red armGet','받기',()=>{const o=armClaim(i);if(!o)return;SND.sfx(o.fail?'sfx_hurt':'sfx_upgrade');if(o.fail)devToast('','제작 실패 · '+prodTxt(o.back)+' 돌려받음');else devToast('',(o.up?'높은 등급! ':'')+eqName(o.item)+' '+eqNum(o.item)+(o.to==='mail'?' · 행낭 가득, 우편':' 완성'));sectRender();}));}
    if(!b.parentNode)r.prepend(b);R.append(r);}}
function armEnh(P_){const L=enhList();P_.append(el_('p','sd','하급 +3 · 중급 +6 · 명품 +10까지, 지금 철방은 +'+armCap()+'까지 강화합니다.'));
  if(!L.length){P_.append(el_('p','sd','강화할 장비가 없습니다. [제작]에서 만듭니다.'));return;}
  if(!L.some(x=>x.it.u===armSel))armSel=L[0].it.u;
  const x=enhFind(armSel),it=x.it,box=el_('div','armRes');
  const why=enhBlock(armSel);if((it.en|0)>=enhMax(it))box.append(el_('b',null,eqName(it)),el_('small',null,eqEffText(it)+' · '+((it.en|0)>=EN_CAP[it.g]?EQ_GN[it.g]+' 장비의 최대 강화입니다':'철방 레벨을 올리면 더 강화할 수 있습니다')));
  else{const nx={...it,en:(it.en|0)+1};box.append(el_('b',null,eqName(it)+' → +'+nx.en),el_('small',null,eqEffText(it)+' → '+eqNum(nx)),el_('small','armRate','성공률 '+Math.round(enhRate(it)*100)+'%'+(it.ef?' · 실패 '+it.ef+'번으로 +'+Math.round(EN_PITY*it.ef*100)+'%p':'')),costRows(enhCost(it)),el_('small',null,'실패하면 재료만 사라지고, 다음 성공률이 '+EN_PITY*100+'%p 오릅니다.'));}
  const go=btn_('svBtn red armEnhGo',why||'강화',()=>{const o=enhDo(armSel);if(!o)return;SND.sfx(o.ok?'sfx_upgrade':'sfx_hurt');devToast('',o.ok?'강화 성공 · '+eqName(o.it):'강화 실패 · 다음 성공률 '+Math.round(enhRate(o.it)*100)+'%');sectRender();});go.disabled=!!why;
  const cols=el_('div','armCols'),A_=el_('div'),Z=el_('div');cols.append(A_,Z);P_.append(cols);A_.append(box,go);
  if(GH_DEV)A_.append(btn_('svBtn','테스트 · 강화 재료 받기',()=>{const m=bagOf().mat;m.ore+=1000;m.hy+=50;m.jung+=40;store.set('gh-gold',String(ACC.gold+150000));SECT.save();lobbyInfo();sectRender();}));Z.append(el_('div','sh','장비 고르기'));const g=el_('div','armList');
  for(const y of L){const b=btn_('asgCand'+(y.it.u===armSel?' on':''),null,()=>{armSel=y.it.u;SND.sfx('sfx_click');sectRender();});b.dataset.u=y.it.u;b.setAttribute('aria-pressed',String(y.it.u===armSel));
    const tx=el_('span','tx');tx.append(el_('b',null,eqName(y.it)),el_('small',null,y.q?y.q.n+' 장착':'행낭'));b.append(itImg(itIcon(y.it)),tx);g.append(b);}
  Z.append(g);}
function bodyArm(P_){const lv=SECT.load().lv.arm|0;P_.append(el_('p','sd',UNLOCK_TXT.arm));if(!lv)return;
  P_.append(el_('p','bdStat','강화 상한 +'+armCap()+' · 제작 칸 '+armSlots()+' · 철광석 '+fmt(bagOf().mat.ore)+' · 현철 '+fmt(bagOf().mat.hy)+(bagOf().mat.jung?' · 신수의 정수 '+fmt(bagOf().mat.jung):'')));
  if(buildingView.arm==='enh')armEnh(P_);else armMake(P_,armK);
  P_.append(el_('p','sd','제련기재 당주는 제작 시간 −25%, 신공귀장 당주는 중급 확률 +10%p입니다. 당주의 근력은 강화 성공률을 최대 10%p 올립니다.'));}
/* 행낭 설명 창 › [강화(철방으로)] */
function armGo(u){armSel=u;buildingView.arm='enh';mwBackTo=null;mwClose();sectOpen();sectSel='arm';sectRender();}
