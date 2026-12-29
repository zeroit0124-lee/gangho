/* ---------- 병기방 (PLAN §3-11, 시안 S2_B5). 제작 칸 = SECT.d.arm.jobs[{p,g,w,until}], 강화는 바로 ---------- */
const ARM_SEC=[600,3600,14400,43200],ARM_PART={w:1,a:10,c:20},ARM_GRADE=[1,10,20,20],ARM_FAIL_FROM=7,ARM_FAIL=.3,ARM_UP=.1;
const armData=(S=SECT.load())=>{const A=S.arm||(S.arm={jobs:[null,null,null],last:[null,null,null]});return A;};
const armSlots=()=>slotsOf('arm','slot',SECT.load().lv.arm|0);
// 강화 개방 단계 확정 전까지 기존 제작·분해·판매만 허용한다.
const ENH_ENABLED=false;
const armCap=(L=SECT.load().lv.arm|0)=>L<1?0:Math.min(10,3+Math.floor((L-1)/4));
const armWk=l=>wkList('arm').some(q=>hasLife(q,l));
const armSec=g=>Math.round(ARM_SEC[g]*(1-lvv('arm','cut',SECT.load().lv.arm|0))*(armWk('jeryeon')?.75:1));
const MAT_SHORT={ore:'철광석',hy:'현철'};
/* 재료가 모자라면 그 까닭. '' = 낼 수 있음 */
function costBlock(c){const B=bagOf();for(const m of ['ore','hy'])if((c[m]||0)>B.mat[m])return MAT_SHORT[m]+' 부족';return ACC.gold<c.silver?'은자 부족':'';}
function costPay(c){const B=bagOf();for(const m of ['ore','hy'])if(c[m])B.mat[m]-=c[m];store.set('gh-gold',String(ACC.gold-c.silver));rlGold('arm',-c.silver);}
function armBlock(p,g){const L=SECT.load().lv.arm|0;if(!ARM_PART[p]||L<ARM_PART[p]||!EQ_CRAFT[g]||L<ARM_GRADE[g])return'잠김';
  return armData().jobs.slice(0,armSlots()).every(Boolean)?'제작 칸이 찼습니다':costBlock(EQ_CRAFT[g]);}
function armStart(p,g,w,slot){sectTick();if(armBlock(p,g)||(p==='w'&&!EQ_WN[w]))return false;const S=SECT.load(),A=armData(S),i=slot!=null?slot:A.jobs.findIndex((j,i)=>!j&&i<armSlots());if(i<0||i>=armSlots()||A.jobs[i])return false;
  costPay(EQ_CRAFT[g]);const job={p,g,w:p==='w'?w:null};A.jobs[i]={...job,until:SNOW()+armSec(g)*1000};A.last[i]=job;SECT.save();lobbyInfo();return true;}
/* 받기: 신공귀장 일꾼 10% 한 등급 위. 장신구는 옵션 1개 무작위. 행낭 가득이면 우편 */
function armClaim(i,rnd=Math.random){const S=SECT.load(),A=armData(S),j=A.jobs[i];if(!j||SNOW()<j.until)return null;
  const up=armWk('singong')&&j.g<3&&rnd()<ARM_UP,item={t:'eq',p:j.p,g:j.g+(up?1:0),en:0};if(j.p==='w')item.w=j.w;
  if(j.p==='c'){const ks=Object.keys(OP_N);item.op={k:ks[(rnd()*ks.length)|0]};}
  A.jobs[i]=null;const to=bagGive(item,eqName(item));SECT.save();return{item,to,up};}
/* 강화 대상: 장착 중 + 행낭 */
function enhList(){const L=[];for(const q of DISC.load().list)for(const p of ['w','a','c']){const it=q.eqp&&q.eqp[p];if(it)L.push({it,q});}
  for(const it of bagOf().it)if(it.t==='eq')L.push({it,q:null});return L;}
const enhFind=u=>enhList().find(x=>x.it.u===u)||null;
const enhCost=it=>{const n=(it.en|0)+1;return{silver:500*n,ore:2*n};};
/* 성공률: +7 부터 70%, 당주(근력) 실패 최대 −10%p */
const enhRate=it=>(it.en|0)+1<ARM_FAIL_FROM?1:1-Math.max(0,ARM_FAIL-dangEff('arm')/DANG_MAX*.1);
function enhBlock(u){if(!ENH_ENABLED)return'강화 잠김';const x=enhFind(u);if(!x||!(SECT.load().lv.arm|0))return'잠김';return(x.it.en|0)>=armCap()?'강화 상한':costBlock(enhCost(x.it));}
function enhDo(u,rnd=Math.random){sectTick();if(enhBlock(u))return null;const x=enhFind(u),rate=enhRate(x.it);costPay(enhCost(x.it));const ok=rnd()<rate;if(ok)x.it.en=(x.it.en|0)+1;
  SECT.save();DISC.save();lobbyInfo();return{ok,it:x.it};}

/* ---------- 화면 ---------- */
let armTab='make',armP='w',armG=0,armW=null,armSel=null;
const armLab=(t,lv)=>lv>(SECT.load().lv.arm|0)?t+' Lv'+lv:t;
function armPick(items,cur,set){const r=el_('div','armPick');for(const [k,t,off] of items){const b=btn_('svBtn'+(cur===k?' red':''),t,()=>{set(k);SND.sfx('sfx_click');sectRender();});b.setAttribute('aria-pressed',String(cur===k));b.disabled=!!off;b.dataset.k=k;r.append(b);}return r;}
function costRows(c){const B=bagOf(),r=el_('div','armCost'),row=(n,need,have)=>{const e=el_('div','armNeed'+(have<need?' short':''));e.append(el_('b',null,n+' '+fmt(need)),el_('small',null,'보유 '+fmt(have)));r.append(e);};
  if(c.ore)row('철광석',c.ore,B.mat.ore);if(c.hy)row('현철',c.hy,B.mat.hy);row('은자',c.silver,ACC.gold);return r;}
function armMake(host){const cols=el_('div','armCols'),P_=el_('div'),R=el_('div');cols.append(P_,R);host.append(cols);const L=SECT.load().lv.arm|0,A=armData();if(L<ARM_PART[armP])armP='w';if(L<ARM_GRADE[armG])armG=0;if(!armW){const q=fighter().q;armW=q&&q.eq&&eqWeapon(q.eq)==='dagger'?'dagger':'sword';}
  P_.append(el_('div','sh','부위'),armPick(Object.keys(ARM_PART).map(p=>[p,armLab(EQ_PN[p],ARM_PART[p]),L<ARM_PART[p]]),armP,v=>armP=v));
  if(armP==='w')P_.append(el_('div','sh','종류'),armPick(Object.keys(EQ_WN).map(k=>[k,EQ_WN[k]]),armW,v=>armW=v));
  P_.append(el_('div','sh','등급'),armPick(EQ_GN.map((n,g)=>[g,armLab(n,ARM_GRADE[g]),L<ARM_GRADE[g]]),armG,v=>armG=v));
  const v=EQ_BASE[armP][armG],res=el_('div','armRes');res.append(el_('b',null,'결과 · '+EQ_GN[armG]+' '+(armP==='w'?EQ_WN[armW]:armP==='a'?'호신갑':'옥패')+' · '+(armP==='w'?'무기 피해 +'+bagPct(v):armP==='a'?'받는 피해 −'+bagPct(v):'옵션 1개(무작위) '+bagPct(v))),
    el_('small',null,durTxt(armSec(armG))+(armP==='w'?' · 주초식 무기와 다르면 효과 절반':armP==='c'?' · 피해·경공 재사용·이동 속도·기세 충전 중 하나':'')));
  const why=armBlock(armP,armG),go=btn_('svBtn red armGo',why||'제작',()=>{if(!armStart(armP,armG,armW)){devToast('','만들 수 없습니다');return;}SND.sfx('sfx_click');devToast('','제작 시작');sectRender();});go.disabled=!!why;
  R.append(costRows(EQ_CRAFT[armG]),res,go);
  const n=armSlots();for(let i=0;i<3;i++){const j=A.jobs[i],r=el_('div','srow armJob'),b=el_('b',null,'제작 칸 '+(i+1)+' ');if(i>=n&&!j){b.append(el_('small',null,'🔒 Lv'+TIER_START[i+1]));r.classList.add('lock');}
    else if(!j)b.append(el_('small',null,'비어 있음'));
    else{const name=EQ_GN[j.g]+' '+(j.p==='w'?EQ_WN[j.w]:j.p==='a'?'호신갑':'옥패'),done=SNOW()>=j.until,sm=el_('small',null,name+(done?' · 완료':' · '));if(!done)sm.append(tmEl('span',null,j.until,'남은 '));b.append(sm);
      if(done)r.append(b,btn_('svBtn red armGet','받기',()=>{const o=armClaim(i);if(!o)return;SND.sfx('sfx_upgrade');devToast('',(o.up?'한 등급 높게! ':'')+eqName(o.item)+(o.to==='mail'?' · 행낭 가득, 우편':' 완성'));sectRender();}));}
    if(!b.parentNode)r.prepend(b);R.append(r);}}
function armEnh(P_){const L=enhList(),cap=armCap();P_.append(el_('p','sd','강화 상한 · 병기방 Lv에 따라 +10까지 지금 +'+cap+' · +'+ARM_FAIL_FROM+'부터 실패 '+Math.round(ARM_FAIL*100)+'% (재료만 사라짐)'));
  if(!L.length){P_.append(el_('p','sd','강화할 장비가 없습니다. [제작]에서 만듭니다.'));return;}
  if(!L.some(x=>x.it.u===armSel))armSel=L[0].it.u;
  const x=enhFind(armSel),it=x.it,box=el_('div','armRes');
  if((it.en|0)>=cap)box.append(el_('b',null,eqName(it)),el_('small',null,eqEffText(it)+' · 강화 상한입니다'));
  else{const nx={...it,en:(it.en|0)+1};box.append(el_('b',null,eqName(it)+' → +'+nx.en),el_('small',null,eqEffText(it)+' → '+bagPct(eqVal(nx))),el_('small','armRate','성공률 '+Math.round(enhRate(it)*100)+'%'),costRows(enhCost(it)));}
  const why=enhBlock(armSel),go=btn_('svBtn red armEnhGo',why||'강화',()=>{const o=enhDo(armSel);if(!o)return;SND.sfx(o.ok?'sfx_upgrade':'sfx_hurt');devToast('',o.ok?'강화 성공 · '+eqName(o.it):'강화 실패 · 재료가 사라졌습니다');sectRender();});go.disabled=!!why;
  const cols=el_('div','armCols'),A_=el_('div'),Z=el_('div');cols.append(A_,Z);P_.append(cols);A_.append(box,go);Z.append(el_('div','sh','장비 고르기'));const g=el_('div','armList');
  for(const y of L){const b=btn_('asgCand'+(y.it.u===armSel?' on':''),null,()=>{armSel=y.it.u;SND.sfx('sfx_click');sectRender();});b.dataset.u=y.it.u;b.setAttribute('aria-pressed',String(y.it.u===armSel));
    const tx=el_('span','tx');tx.append(el_('b',null,eqName(y.it)),el_('small',null,y.q?y.q.n+' 장착':'행낭'));b.append(itImg(itIcon(y.it)),tx);g.append(b);}
  Z.append(g);}
function bodyArm(P_){const lv=SECT.load().lv.arm|0;P_.append(el_('p','sd',UNLOCK_TXT.arm));if(!lv)return;
  const tabs=el_('div','mbTabs');tabs.setAttribute('role','tablist');for(const [k,t] of [['make','제작'],['enh','강화']]){const b=btn_('svBtn'+(armTab===k?' red':''),t,()=>{armTab=k;SND.sfx('sfx_click');sectRender();});if(k==='enh'&&!ENH_ENABLED){b.disabled=true;b.textContent='강화 · 잠김';}b.setAttribute('role','tab');b.setAttribute('aria-selected',String(armTab===k));tabs.append(b);}
  P_.append(tabs,el_('p','bdStat',(ENH_ENABLED?'강화 상한 +'+armCap():'강화 잠김')+' · 제작 칸 '+armSlots()+' · 철광석 '+fmt(bagOf().mat.ore)+' · 현철 '+fmt(bagOf().mat.hy)));
  (armTab==='make'?armMake:armEnh)(P_);
  workerRow(P_,'arm',1);P_.append(el_('p','sd','제련기재 일꾼은 제작 시간 −25%, 신공귀장 일꾼은 10% 확률로 한 등급 높게 만듭니다. 당주(근력)는 강화 실패를 줄입니다.'));}
/* 행낭 설명 창 › [강화(병기방으로)] */
function armGo(u){if(!ENH_ENABLED)return devToast('','강화 잠김');armSel=u;armTab='enh';mwBackTo=null;mwClose();sectOpen();sectSel='arm';sectRender();}
