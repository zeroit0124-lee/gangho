/* ---------- 장로원 › 전수 (PLAN §0-9, 시안 S2_B1). 스승이 떠나며 제자에게 무공 2개 숙련 · 재능 · 깨달음 절반을 전한다 ---------- */
const TS_MAIN=20,TS_MU=2,TS_TAL=1;
let tsM=null,tsP=null,tsMu=[],tsTal=[];
const tsFind=id=>id==null?null:DISC.load().list.find(q=>q.id===id)||null;
const tsOpen_=()=>(SECT.load().lv.main|0)>=TS_MAIN;
/* 스승이 될 수 없는 까닭. 당주·교관·일꾼·연구·연무장은 전수할 때 자동으로 풀린다 */
function tsMasterWhy(q){if(rlmOf(q)<3)return'절정 미만';if(DISC.head()===q)return'장문인';if(DISC.guardSlot(q))return'호법';if(eldData().includes(q.id))return'장로';
  const p=postOf(q);if(NOFIGHT[p])return NOFIGHT[p];if(q.post==='quest'&&q.mis)return'협행 중';if(q.post==='cave'&&q.mis)return'폐관수련 중';return'';}
const tsPupilWhy=(m,q)=>procedureOf(q)?'시술 중':!m?'스승 먼저':q===m?'스승':q.lv>=m.lv?'스승보다 Lv 낮아야 함':'';
/* 전해지는 것 */
const tsSkills=m=>eqOpenIds(m);
function tsTalents(m,p){
  const used=normalTalents(p).map(talFamily);
  return [...new Set([inheritedTalent(p),...talents(m)])].filter(k=>k&&!used.includes(talFamily(k)));
}
const tsPf=(m,p,id)=>Math.max((p.pf&&p.pf[id])||0,(m.pf&&m.pf[id])||0);
const tsGk=(m,p)=>{const up=jlUp(m),o={};for(const k in JLN){const half=Math.floor((up[k]|0)/2),n=p?Math.min(half,gkLeft(p,k)):half;if(half>0)o[k]={up:up[k],n};}return o;};
/* 고른 것이 규칙에 맞는가 */
function tsBlock(m,p,mu,tal){if(!tsOpen_())return'장문전 Lv'+TS_MAIN+' 필요';if(!m||tsMasterWhy(m))return'스승을 고르세요';if(!p||tsPupilWhy(m,p))return'받는 제자를 고르세요';
  const S=tsSkills(m),need=Math.min(TS_MU,S.length);if(mu.length!==need||mu.some(id=>!S.includes(id))||new Set(mu).size!==mu.length)return'무공 '+need+'개를 고르세요';
  const T=tsTalents(m,p),nt=Math.min(TS_TAL,T.length);if(tal.length!==nt||tal.some(k=>!T.includes(k))||new Set(tal).size!==tal.length)return'재능 '+nt+'개를 고르세요';return'';}
function tsDo(mid,pid,mu,tal){sectTick();const D=DISC.load(),m=tsFind(mid),p=tsFind(pid);if(tsBlock(m,p,mu,tal))return null;
  const S=SECT.load(),gk=tsGk(m,p),out={name:m.n,gk:{}};p.pf=p.pf||{};for(const id of mu)p.pf[id]=tsPf(m,p,id);
  if(m.eq.si&&p.eq.si&&innerFamily(m)===innerFamily(p)&&SIM_DEF[m.eq.si].gr>=SIM_DEF[p.eq.si].gr){
    const v=qiTick(p);v.years=Math.min(QI_MAX,v.years+qiTick(m).years);
  }
  p.tal2=normalTalents(p);p.life=p.tal2[0]||null;p.inherited=tal[0]||null;
  for(const k in gk){let n=0;while(n<gk[k].n&&gkAdd(p,k))n++;if(n)out.gk[k]=n;}
  D.list.splice(D.list.indexOf(m),1);D.cur=0;asgDrop(m.id);eqpReturn(m);SECT.save();DISC.save();return out;}
/* 고를 수 있는 수만큼 앞에서부터 미리 골라 둔다 */
function tsFill(){const m=tsFind(tsM),p=tsFind(tsP);if(!m||tsMasterWhy(m)){tsM=null;tsMu=[];}if(!tsFind(tsP)||tsPupilWhy(tsFind(tsM),p))tsP=null;
  const M=tsFind(tsM),Q=tsFind(tsP);if(!M){tsTal=[];return;}const S=tsSkills(M);tsMu=tsMu.filter(id=>S.includes(id));
  const T=tsTalents(M,Q);tsTal=tsTal.filter(k=>T.includes(k));if(T.length<=TS_TAL)tsTal=T.slice();}

/* ---------- 화면 ---------- */
const tsSelect=(role,id)=>{if(role==='m'){tsM=id;tsMu=[...tsSkills(tsFind(id))].sort((a,b)=>(tsFind(id).pf[b]||0)-(tsFind(id).pf[a]||0)).slice(0,TS_MU);tsTal=[];}else{tsP=id;tsTal=[];}tsFill();};
function tsDialog(cls,title){const host=$('#sectM');host.querySelectorAll('.mwAsk,.pfSrc').forEach(e=>e.remove());const o=el_('div','mwAsk '+cls),c=el_('div');c.setAttribute('role','dialog');c.setAttribute('aria-label',title);o.append(c);host.append(o);return{o,c,close:()=>o.remove()};}
function tsPick(role){const d=tsDialog('tsPick',role==='m'?'스승 고르기':'받는 제자 고르기'),h=el_('div','mwSheetH'),m=tsFind(tsM);
  h.append(el_('h4','eqTitle',role==='m'?'스승 고르기':'받는 제자 고르기'),btn_('mwBtn pfX','✕',d.close));h.lastChild.setAttribute('aria-label','닫기');
  d.c.append(h,el_('p','mwNote',role==='m'?'절정 이상 · 장문인·호법·장로, 떠나 있는 제자는 불가':'스승보다 레벨이 낮은 제자'));
  const why=q=>role==='m'?tsMasterWhy(q):tsPupilWhy(m,q),L=el_('div','mwRecs');
  for(const q of DISC.load().list.slice().sort((a,b)=>(why(a)?1:0)-(why(b)?1:0)||b.lv-a.lv)){const w=why(q),b=btn_('mwRec'+(w?' off':''),null,()=>{tsSelect(role,q.id);d.close();SND.sfx('sfx_click');sectRender();});b.disabled=!!w;b.dataset.id=q.id;
    b.append(gradeCard({k:'q',id:q.id},'sm',44,60));const n=el_('b',null,q.n);if(w)n.append(el_('em',null,w));b.append(n,el_('span',null,'Lv.'+q.lv+' · '+realm(q)[1]+' · '+APT[q.apt||'beom']));L.append(withTraits(b,q));}
  if(!DISC.load().list.length)L.append(el_('p','mwNote','아직 제자가 없습니다.'));d.c.append(L);}
function tsCard(role,q){const b=btn_('tsCard',null,()=>tsPick(role));b.dataset.role=role;b.append(el_('small',null,role==='m'?'스승 · 전수 후 떠남':'받는 제자'));
  if(q)b.append(gradeCard({k:'q',id:q.id},'seat',72,90),el_('b',null,q.n),el_('span',null,APT[q.apt||'beom']+' · Lv.'+q.lv+' · '+realm(q)[1]),el_('em',null,'바꾸기 ›'));
  else b.append(el_('i','eqNone','+'),el_('b',null,role==='m'?'스승 고르기':'제자 고르기'));return q?withTraits(b,q):b;}
function tsChip(on,label,sub,tap,key){const b=btn_('tsChip'+(on?' on':''),null,tap);b.setAttribute('aria-pressed',String(on));b.dataset.k=key;b.append(el_('b',null,label),el_('small',null,sub));return b;}
function tsGives(m,p){const box=el_('div','mwCard tsGive');box.append(el_('h4','eqTitle','전해지는 것'));
  if(!m){box.append(el_('p','mwNote','스승을 고르면 전해지는 것이 나옵니다.'));return box;}
  const S=tsSkills(m),need=Math.min(TS_MU,S.length),g=el_('div','tsChips');box.append(el_('p','tsH','무공 '+TS_MU+'개 고르기 '+tsMu.length+'/'+need),g);
  for(const id of S)g.append(tsChip(tsMu.includes(id),MUG[id].n,+((m.pf&&m.pf[id])||0).toFixed(2)+'판',()=>{tsMu=tsMu.includes(id)?tsMu.filter(x=>x!==id):[...tsMu,id].slice(-TS_MU);SND.sfx('sfx_click');sectRender();},id));
  if(p)for(const id of tsMu){const v=tsPf(m,p,id);box.append(el_('p','tsLine',MUG[id].n+' · 받는 제자 '+ +((p.pf&&p.pf[id])||0).toFixed(2)+'판 → '+ +v.toFixed(2)+'판 · '+rankFull(pfRank({apt:p.apt,pf:{[id]:v}},id))));}
  const T=tsTalents(m,p),g2=el_('div','tsChips');box.append(el_('p','tsH','후천 재능 (일반 재능 유지)'+(T.length>TS_TAL?' · 칸 '+TS_TAL+'개라 남길 것 고르기 '+tsTal.length+'/'+TS_TAL:'')),g2);
  /* 고를 것이 없으면 칩을 눌러 설명, 골라야 하면 칩은 고르기·옆 [효과]가 설명 */
  for(const k of T){const pick=T.length>TS_TAL,c=tsChip(tsTal.includes(k),LIFE_DEF[k],talents(m).includes(k)?'스승':'본인',()=>{if(!pick){traitShow('life',k,c);return;}tsTal=tsTal.includes(k)?tsTal.filter(x=>x!==k):[...tsTal,k].slice(-TS_TAL);SND.sfx('sfx_click');sectRender();},k);
    if(!pick){c.dataset.trait=k;g2.append(c);continue;}const w=el_('span','tsTal'),i=btn_('mwChip tsInfo','효과',()=>traitShow('life',k,i));i.dataset.trait=k;i.setAttribute('aria-label',LIFE_DEF[k]+' 효과');w.append(c,i);g2.append(w);}
  {const off=p?tsTal.filter(k=>lifeWeapon(k)&&lifeWeapon(k)!==eqWeapon(p.eq)):[];if(off.length)box.append(el_('p','mwNote tsWpn',off.map(k=>LIFE_DEF[k]).join('·')+' · '+p.n+'의 지금 무기에는 효과가 없습니다'));}
  if(!T.length)g2.append(el_('p','mwNote','전할 재능이 없습니다'));
  const G=tsGk(m,p),ks=Object.keys(G);box.append(el_('p','tsH','깨달음 절반(내림)'),el_('p','tsLine tsGkL',ks.length?ks.map(k=>JLN[k]+' +'+G[k].up+' → +'+G[k].n).join(' · ')+(p?' (상한 안에서)':''):'스승이 깨달음으로 올린 자질이 없습니다'));
  box.append(el_('p','mwNote','안 넘어감: 선천 특성 · 레벨 · 장비(행낭으로)'));return box;}
function tsView(body){if(!tsOpen_()){const c=el_('div','mwCard');c.append(el_('h4','eqTitle','전수'),el_('p','mwNote','스승이 떠나며 제자에게 전합니다. 장문전 Lv'+TS_MAIN+'에 열립니다.'));body.append(c);return;}
  tsFill();const m=tsFind(tsM),p=tsFind(tsP),g=el_('div','tsGrid'),why=tsBlock(m,p,tsMu,tsTal),go=btn_('sbtn gold tsGo',why||'전수',()=>tsAsk());go.disabled=!!why;
  g.append(tsCard('m',m),tsGives(m,p),tsCard('p',p),go);body.append(g);}
/* 확인 두 번 → 결과 */
function tsAsk(){const m=tsFind(tsM),p=tsFind(tsP);if(tsBlock(m,p,tsMu,tsTal))return;
  const ask=(title,lines,okText,ok)=>{const d=tsDialog('tsAsk',title);d.c.append(el_('b','dlgT',title),...lines.map(t=>el_('p',null,t)));const r=el_('div','mwAskB');r.append(btn_('sbtn sub','취소',d.close),btn_('sbtn gold',okText,()=>{d.close();ok();}));d.c.append(r);};
  const gk=tsGk(m,p),mid=m.id,pid=p.id,mu=tsMu.slice(),tal=tsTal.slice();
  ask('전수 확인 1/2',[m.n+' 제자는 문파를 떠납니다','장비는 행낭으로 돌아갑니다','직위·배치는 자동으로 해제됩니다'],'다음',()=>
    ask('전수 확인 2/2',['되돌릴 수 없습니다','받는 제자 · '+p.n,'무공 '+(mu.map(id=>MUG[id].n).join(' · ')||'없음'),'재능 '+(tal.map(k=>LIFE_DEF[k]).join(' · ')||'없음'),'깨달음 '+(Object.keys(gk).filter(k=>gk[k].n).map(k=>JLN[k]+' +'+gk[k].n).join(' · ')||'없음')],'전수하기',()=>{
      const o=tsDo(mid,pid,mu,tal);if(!o){devToast('','전수할 수 없습니다');sectRender();return;}tsM=tsP=null;tsMu=[];tsTal=[];SND.sfx('sfx_level_up');sectRender();lobbyInfo();
      const d=tsDialog('tsAsk','전수를 마쳤습니다');d.c.append(el_('b','dlgT','전수를 마쳤습니다'),el_('p',null,o.name+' 제자가 문파를 떠났습니다'),btn_('sbtn gold','확인',d.close));}));}
