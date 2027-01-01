/* ---------- 1단계: 판 안 무공 · 레벨업 카드 · 판 안 피해 합 ---------- */
const ALL_OPEN={cs:[1,1,1,1,1],ex:1,sim:1,mv:1,ult:1};
function slotOpen(lv){return{cs:SLOT_LV.cs.map(l=>lv>=l?1:0),ex:lv>=SLOT_LV.ex?1:0,sim:lv>=SLOT_LV.sim?1:0,mv:1,ult:lv>=SLOT_LV.ult?1:0};}
/* 호법 고정 구성(저장 안 함) */
function heroLoadout(s){
  if(s==='dang')return{cs:['bd','md','gt',MG.unl('mist')?'mist3':'cj'],ex:null,si:null,mv:'csb',ult:'w'};
  return{cs:['sj','iyc','ygs',MG.unl('tjh')?'tjh3':MG.unl('moon')?'moon3':null],ex:null,si:null,mv:'csb',ult:'w'};}
const SD_DEF={atk:{n:'심득·공격',hz:'攻',d:'판 안 공격 +6%'},qk:{n:'심득·쾌',hz:'快',d:'공격 간격 -5%'},spd:{n:'심득·보법',hz:'步',d:'이동 속도 +5%'},mag:{n:'심득·흡기',hz:'吸',d:'구슬 끌어당김 +20%'}};
const sdLv=k=>(P&&P.ld&&P.ld.sd[k])||0;
function inK(){return 0.04*(P.lv-1)+P.bonus+(P.bonusLd||0)+0.06*sdLv('atk')+(G.buffs.atk>0?0.5:0);}   // 판 안 공통 합

function mkSlot(k,i,id,r){const def=k==='cs'?CS_DEF[id]:null,m=def?def.mot:'mvhit';
  return{k,i,id,key:id,def,lv:0,max:k==='cs'?5:3,r,pw:1+PF_ADD[r],sx:r===4,out:0,inLv:0,w:def?def.w:null,mot:m,rh:def?def.rh:0,po:MOT[m].po,t:0,m:null};}
// 같은 초식은 한 번만 센다.
function mainArtState(ids){
  if(!CS_DEF[ids[0]])return null;
  const equipped=new Set(ids.filter(Boolean));
  let best=null;
  for(const key of new Set([...equipped].map(setOf))){
    if(!SETS[key])continue;
    const [name,...skills]=SETS[key];
    const count=skills.filter(id=>equipped.has(id)).length;
    if(!best||count>best.count)best={key,name,ids:skills,count,active:count===3,effect:artLabel(key)};
  }
  return best;
}
function ldBuild(F){
  const hero=F.k==='hero',q=hero?null:F.q,E=hero?heroLoadout(F.s):q.eq,open=hero?ALL_OPEN:slotOpen(q.lv);
  const mk=(k,i,id,op)=>{if(!id||!op||!MUG[id]||(!hero&&!DISC.own(id)))return null;const S=mkSlot(k,i,id,hero?0:pfRank(q,id));
    if(!hero&&k!=='cs')S.pw+=studyLevel(id)*LIB_TUNE.bonus;S.lv=k==='cs'&&i>0?(S.r>=3?2:S.r>=2?1:0):(S.r>=3?2:1);return S;};
  const w=CS_DEF[E.cs[0]].w,cs=E.cs.map((id,i)=>{const d=CS_DEF[id];if(!d||(!d.common&&d.w!==w)||i>0&&!sameKind(E.cs[0],id)||(i>0&&d.role==='main'))return null;const slot=mk('cs',i,id,open.cs[i]);if(slot&&d.common)slot.w=w;return slot;});
  const L={who:hero?'hero':'head',q,w,cs,ex:mk('ex',0,E.ex,open.ex),sim:mk('sim',0,E.si,open.sim),mv:mk('mv',0,E.mv||'csb',1)||mk('mv',0,'csb',1),
    ultLock:open.ult?0:1,open,baseS:null,blMax:3,sd:{atk:0,qk:0,spd:0,mag:0},byId:{},iycS:null,ygsS:null,
    base:{range:P.range,swing:P.swing,targets:P.targets,mdmg:P.mdmg,rate:P.rate,cnt:P.cnt,ddm:P.ddm,pierce:P.pierce,plife:P.plife,dblB:P.dblB||0}};
  const art=!hero&&mainArtState(cs.map(s=>s?.id));
  L.art=art?.active?art.key:null;
  L.artHits=0;
  P.ld=L;ldRecalc();P.dashCh=P.dashMax;P.dashCd=0;}
/* 판 시작과 카드 적용마다 P 를 처음 값에서 다시 계산 */
function ldRecalc(){const L=P.ld,b=L.base;
  Object.assign(P,{range:b.range,swing:b.swing,targets:b.targets,mdmg:b.mdmg,rate:b.rate,cnt:b.cnt,ddm:b.ddm,pierce:b.pierce,plife:b.plife,dblB:b.dblB,
    moon:0,tjh:0,mist:0,tdg:0,dmgTake:1-P.chDr,regen:0,ignP:0,mh:0,nj:0,py:0,cj:0,ny:0,dbl:0,fly:0,poison:0,bounce:0,gj:0,hy:0,tnP:0,ayb:0,ppb:0,pjb:0,hyE:0,dsm:0,wind:0,quake:0,dashD:1,dashPost:DASH_POST,dashMax:1,dashCdM:1,cdK:1,spdM:1,bonusLd:0,yin:0,sap:0,healK:1,dotK:1,ultPow:0,cleanse:0,critX:0,yinDur:YIN_T,simU:null,sec:{},orb:0,sx:{}});
  L.baseS=null;L.byId={};L.iycS=null;L.ygsS=null;
  const E=S=>(S.k==='mv'?1:LVM[Math.max(1,S.lv)-1])*S.pw*(S.sx?1.25:1);
  const who=L.who==='head'?L.q:null;   // 기본 호법에는 특성·문파 보정 없음
  if(who&&talFx(who,'take'))P.dmgTake*=talFx(who,'take');
  const simS=L.sim,simE=(simS?simS.pw*(simS.sx?1.25:1):1)*(L.w==='fist'?FIST.sim:1),simD=simS?SIM_DEF[simS.id]:null;
  let sp=false;const hel=who?headEl():null,EQF=eqpFx(who),EL=who?elderFx():{out:0,take:0};P.dmgTake*=(1-EQF.armor)*(1-EL.take);P.giK=1+EQF.gi;P.eqAtk=1+EQF.atk;
  const active=L.cs.filter(Boolean),cfg=COMBAT_CFG,T=P.traits;
  const secrets=who&&rlmOf(who)>=4?(who.eq.secrets||[]).slice(0,SECRET_N):[];
  const aura=who&&rlmOf(who)>=3&&who.eq.aura;
  const trait=simTrait(simD,simS?SIM_LVM[simS.lv-1]*simE*(1+talFx(who,'sim'))*(aura?1+cfg.aura:1):0);
  if(L.w==='fist')P.dmgTake*=FIST.take;P.dmgTake*=(1-trait.guard)*(1+perOf(who,'take'));P.flee=perOf(who,'flee');P.regen+=trait.regen*(P.woodHeal||1);P.yin=trait.weak;P.sap=Math.min(.4,trait.sap);P.healK=trait.sap?DEMON_HEAL:1;P.dotK=1+trait.dot;P.ultPow=trait.art;P.cleanse=trait.art>0;
  P.ignP+=T.instinct||0;P.dmgTake*=1-(T.calm||0);P.giK*=1+(T.spirit||0);
  const traits=natureBonus(active),bonus=ART_BOOK[L.art]?.[5]||{};
  P.bonusLd=traits.중+(bonus.atk||0);
  P.formCrit=traits.극+(bonus.crit||0)+perOf(who,'crit');
  P.dmgTake*=1-(bonus.guard||0);
  P.artCount=bonus.count||0;
  P.cdK/=(1+(T.swift||0))*(1+trait.speed)*(1+perOf(who,'speed'))*(1+.015*P.jl.sb)*(1+traits.쾌+(bonus.speed||0));
  P.natureArea=1+traits.환+(bonus.area||0);
  P.plife*=P.natureArea;
  for(const S of L.cs){if(!S)continue;const d=S.def;L.byId[S.id]=S;const m=csMods(d,S.lv,S.sx);S.m=m;
    S.out=PF_ADD[S.r]+simBonus(simD,simS?simS.lv:1,simE,d)*(1+talFx(who,'sim'))+(who?mainWpnAdj(S.w)+talOut(who,{...d,w:S.w},simD)+(hel&&simD&&hel===(simD.yy||simD.el)?0.05:0)+EQF.out+EL.out:0)+trait.dmg+perOf(who,'atk');
    const set=setOf(S.id);if(who)S.out+=studyLevel(set)*LIB_TUNE.bonus;
    if(aura)S.out+=cfg.aura*simBonus(simD,simS?.lv||1,simE,d);
    S.out=Math.min(OUT_CAP,S.out+P.gnOut);
    m.area*=P.natureArea;
    S.inLv=(d.impl==='legacy')?0:m.inLv;
    if(!S.lv)continue;const x=S.sx?1:0;
    const fx=d.fx||S.id;if(d.fx)L.byId[fx]=S;   // 옮긴 효과는 원래 효과 이름으로 찾는다
    if(d.basic){L.baseS=S;
      if(d.basic==='throw'){P.cnt=b.cnt+m.cnt;P.rate=b.rate*m.cd;if(m.sp)P.pierce++;}
      else{const C=CHOP[S.id];P.range=b.range*(C?.reach||SLASH.reach)*m.area;P.swing=b.swing*swingCd(S.id)*m.cd;if(C)P.targets+=C.n;}}
    else if(fx==='ny')P.ny=S.lv+x;
    else if(fx==='yb')P.bounce=S.lv+x;
    else if(S.id==='iyc'){P.dbl=S.lv;S.inLv=.1*(S.lv-1);L.iycS=S;}
    else if(fx==='ygs'){P.fly=S.lv+x;L.ygsS=S;}
    else if(S.id==='gt'){P.pierce+=S.lv+x;P.targets+=S.lv+x;}
    else if(S.id==='md')P.poison=S.lv+x;
    else if(d.impl==='legacy'){P[d.pf]=S.lv;if(x)P.sx[fx]=1;}
    else if(m.sp&&d.w==='dagger')sp=true;}
  if(!P.poison&&POISON_ART.includes(L.baseS&&setOf(L.baseS.id)))P.poison=1;   // 독공은 기본 공격이 중독시킨다
  if(sp)P.pierce++;
  if(L.baseS?.id==='bd')P.cnt+=P.artCount;
  P.bounce+=bonus.bounce||0;
  if(L.cs.some(S=>S&&(S.w==='blade'||S.w==='fist'||S.def.sub)&&S.m?.sp))P.targets+=2;
  P.critK=critK(L.baseS?.id);P.pen=L.w==='spear'&&!L.baseS?.def.sub?SPEAR_PEN+(L.cs.some(S=>S&&S.w==='spear'&&S.m?.sp)?.1:0):L.w==='sword'&&L.baseS?.def.basic==='thrust'?THRUST_PEN:0;
  L.blMax=L.cs.some(S=>S&&S.w==='sword'&&S.lv>=5)?5:3;
  const uni=simS&&SIM_UNI[simS.id];
  if(uni){const e=E(simS),s=uni.s||{};if(uni.tn)P.tnP=uni.tn/e;P.bonusLd+=(s.atk||0)*e;P.cdK/=1+(s.spd||0)*e;P.dmgTake*=1-(s.take||0)*e;P.formCrit+=(s.crit||0)*e;P.critX=(s.critX||0)*e;P.giK*=1+(s.gi||0)*e;if(uni.weakT)P.yinDur=uni.weakT;P.simU=uni;}
  if(L.ex){const e=E(L.ex)*(1+trait.art);if(L.ex.id==='gj'){P.gj=1;P.gjP=20/e;}else if(L.ex.id==='cps')P.dmgTake*=(1-0.08*e);else if(L.ex.id==='ycg'){P.dmgTake*=(1-0.10*e);P.regen+=0.005*e;}}
  {const S=L.mv,id=S?S.id:'csb',e=(S?S.pw*(S.sx?1.25:1):1)*(1+trait.art);
    P.dashCdM=MV_CDM[S?Math.max(1,S.lv)-1:0]*(1-Math.min(.2,P.jl.ss*.02));
    if(id==='nwb'){P.dashD=1+0.25*e;P.wind=1;}else if(id==='ggb'){P.dashD=0.8;P.dashPost+=0.5*e;P.quake=e;}else if(id==='ysb'){P.dashPost=0.6-DASH_T;P.ignP+=0.08*e;}
    else if(id==='ayb')P.ayb=e;else if(id==='hy'){P.dashMax=2;P.hy=S.lv;P.hyE=e;}else if(id==='dsm'){P.dashCdM*=0.6;P.dsm=e;}else if(id==='ppb')P.ppb=e;else if(id==='pjb')P.pjb=e;
    P.dashCh=Math.min(P.dashCh,P.dashMax);}
  P.cdK*=(1-0.05*L.sd.qk);P.spdM=1+0.05*L.sd.spd+(!L.mv||L.mv.id==='csb'?0.05*(L.mv?L.mv.pw*(L.mv.sx?1.25:1):1)*(1+trait.art):0);
  P.spdM*=1+(T.light||0)+trait.speed+EQF.spd+.015*P.jl.sb;P.dashCdM*=1-EQF.cdr;
  if(secrets.includes('shield')){P.gj=1;P.gjP=Math.min(P.gjP||20,20);}
  if(secrets.includes('swiftStep'))P.dashCdM*=.8;
  P.reflect=secrets.includes('reflect')?cfg.reflect:0;
  for(const id of secrets)if(id&&secretOn(who.eq,id))P.sec[id]=1;
  if(P.sec.s_yb)P.cnt++;
  if(P.sec.s_syg)P.orb=2;
  if(P.tnP&&P.tnT==null)P.tnT=P.tnP;if(P.gj&&P.gjT==null)P.gjT=1;}

/* ---------- 레벨업 카드 ---------- */
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
function ldMoves(){const L=P.ld,m=[];
  for(const S of L.cs){if(!S)continue;if(S.lv===0)m.push({t:'open',S});else if(S.lv<S.max)m.push({t:'up',S});}
  for(const S of [L.ex,L.sim,L.mv])if(S&&S.lv<S.max)m.push({t:'up',S});
  return m;}
const allMax=()=>ldMoves().length===0;
function ldOptions(){
  const M=shuffle(ldMoves()),D=shuffle(Object.keys(SD_DEF).filter(k=>P.ld.sd[k]<5).map(key=>({t:'sd',key}))),pick=[];
  const opens=M.filter(c=>c.t==='open');if(opens.length)pick.push(opens[0]);
  for(const c of M){if(pick.length>=3)break;if(!pick.includes(c))pick.push(c);}
  if(D.length)pick.push(D.shift());
  while(pick.length<4&&D.length)pick.push(D.shift());
  return pick.length?pick:[{t:'fb'}];}
function cardApply(c){
  if(c.t==='open')c.S.lv=1;else if(c.t==='up')c.S.lv++;else if(c.t==='sd')P.ld.sd[c.key]++;else FALLBACK.ap();
  ldRecalc();}
const UPSREF={iyc:['hwasan',3],ygs:['hwasan',2],gt:['dang',2],md:['dang',3],moon:['hwasan',4],tjh:['hwasan',5],mist:['dang',4]};
function upText(S){const n=S.lv+1;
  if(S.k==='cs'){const d=S.def;
    if(S.id==='iyc')return '1초식 추가타 피해 +10%';
    if(S.id==='gt')return '검 타격 대상 또는 비도 관통 +1';
    const fx=d.fx||S.id;if(fx==='yb'&&d.fx)return '튕김 +1';
    if(d.impl==='legacy'){if(UPSREF[fx])return UPS[UPSREF[fx][0]][UPSREF[fx][1]].d();if(NUPS[fx])return NUPS[fx].d();}
    return ({2:'판 안 피해 +20%',3:d.lv3==='cnt'?(S.id==='tlm3'?'+4방향':'투사체 +1'):'범위 ×1.2',4:'재사용 ×0.85',5:'판 안 피해 +30% · '+(d.w==='sword'?'출혈 최대 5중첩':d.w==='blade'||d.w==='fist'||d.sub?'맞는 적 +2':d.w==='spear'?'방어력 관통 +10%p':'관통 +1')})[n];}
  if(S.k==='sim')return '속성 보너스 ×'+SIM_LVM[n-1]+(SIM_UNI[S.id]?.s||S.id==='tn'?' · 효과 ×'+LVM[n-1]:'');
  if(S.k==='mv')return '재사용 ×'+MV_CDM[n-1]+(S.id==='nwb'?' · 바람 자국':S.id==='ggb'?' · 땅울림':'');
  return '효과 ×'+LVM[n-1];}
function cardView(c){
  if(c.t==='sd'){const d=SD_DEF[c.key],n=P.ld.sd[c.key];return{hz:d.hz,tag:'심득 · 공통',name:d.n,em:n+' → '+(n+1)+' / 5',desc:d.d};}
  if(c.t==='fb')return{ic:FALLBACK.ic,tag:'심득 · 공통',name:FALLBACK.name,em:'무한',desc:FALLBACK.d()};
  const S=c.S,m=MUG[S.id];
  const kind=S.k==='cs'?(S.i===0?'주공격':'보조 초식')+' · '+natureLabel(S.id):S.k==='ex'?'외공':S.k==='sim'?'심법':'경공';
  return{ic:icOf(S.id),rk:P.ld.who==='head'?RANKN[S.r]:'',tag:kind+(c.t==='open'?' · 처음 사용':'')+(P.ld.who==='head'?' · '+rankFull(S.r):''),name:m.n,em:c.t==='open'?'새로 켜기':'Lv'+S.lv+' → '+(S.lv+1),desc:c.t==='open'?m.d:upText(S)};}
/* 자동 선택: 단계가 낮은 심득부터 */
function autoPick(){const D=Object.keys(SD_DEF).filter(k=>P.ld.sd[k]<5);
  if(D.length){const min=Math.min(...D.map(k=>P.ld.sd[k])),c=shuffle(D.filter(k=>P.ld.sd[k]===min))[0],n=P.ld.sd[c];cardApply({t:'sd',key:c});text(P.x,P.y-40,SD_DEF[c].n+' '+n+'→'+(n+1),'#a6edc9',1.2);}
  else{cardApply({t:'fb'});text(P.x,P.y-40,FALLBACK.name,'#a6edc9',1.2);}}

/* 공격 발동 */
function csUpdate(dt){const L=P.ld,B=L.baseS;if(P.thr?.length)thrustTick(dt);bladeTick(dt);spearTick(dt);staffTick(dt);
  if(B){P.cd-=dt;if(P.cd<=0){const iv=(L.w==='dagger'?P.rate:P.swing)*cdMul();
      if(B.def.basic==='punch')fistMain();else if(B.def.basic==='slash'||['chop','swing','cleave'].includes(B.def.basic))swingHwasan();else if(B.def.basic==='thrust')thrustMain(B);else{fireDang();if(P.dbl)fireDang(true);}
      P.cd=iv;}}
  if(typeof CSF!=='undefined')for(const S of L.cs)if(S&&S.lv>0&&S.def.impl==='new'&&S.def.role==='atk'){
    if(S.def.on){   // 켜졌다 쉬는 초식: 사거리에 적이 있을 때 켜지고, 끝난 뒤부터 쉰다
      if(S.on>0){S.on-=dt;S.k-=dt;if(S.k<=0){CSF[S.id](S);S.k+=S.def.tick;}if(S.on<=0)S.t=S.def.cd*S.m.cd*cdMul();}
      else{S.t-=dt;if(S.t<=0&&nearest(110*RS*S.m.area)){S.on=S.def.on;S.k=0;SND.sfx('sfx_sword_spin',{vol:.5});}}
      continue;}
    S.t-=dt;if(S.t<=0){CSF[S.id](S);S.t=S.def.cd*S.m.cd*cdMul();}}}

/* ---------- 판 끝 성장: 장문인·호법으로 세운 제자만 경험치·숙련 (기본 호법은 협객 경험치만) ---------- */
function eqOpenIds(q){const o=slotOpen(q.lv),e=q.eq,ids=[...e.cs.filter((_,i)=>o.cs[i]),o.ex?e.ex:null,rlmOf(q)>=3?e.aura:null,o.sim?e.si:null,e.mv];
  return [...new Set(ids.filter(id=>id&&MUG[id]&&DISC.own(id)))];}
function pfAdd(q,v){q.pf=q.pf||{};for(const id of eqOpenIds(q))q.pf[id]=(q.pf[id]||0)+v*pfMul(q,id);}
function runGrowth(){if(!P.ld||P.ld.who!=='head')return null;const q=P.ld.q;
  const ex=runPay().xp,lv0=q.lv,os=jl(q).os;discGain(q,ex);
  const add=Math.min(1,G.wave/RUN.pfWave)*(1+.03*os),ids=eqOpenIds(q),before=ids.map(id=>pfRank(q,id));pfAdd(q,add);
  const lines=ids.map((id,i)=>({n:MUG[id].n,r0:before[i],r:pfRank(q,id),txt:pfInfo(q,id).txt}));
  DISC.save();return{q,ex,lv0,lv:q.lv,add,lines};}
