/* ---------- 2b 경지 돌파·폐관 (PLAN §2-7·§3-5, 시안 S2_B6) ---------- */
const APT_LIFE={dun:1,beom:2,su:3,gi:4,cheon:5,godk:6};
const BRK_COST={20:{silver:20000,scroll:10,geum:0},30:{silver:40000,scroll:0,geum:1},40:{silver:80000,scroll:0,geum:2}};
const BRK_WAIT=6*3600000,RLM_N=REALM.map(r=>r[1]);
// 경계 레벨에서는 기존 돌파 기록을 보존한다. 10→11은 자동이다.
function rlmOf(q){
  const i=REALM.findIndex(r=>q.lv<=r[0]);
  if(i<0)return REALM.length-1;
  return i<REALM.length-1&&q.lv===REALM[i][0]&&q.rlm===i+1?i+1:i;
}
const canBreak=q=>!!BRK_COST[q.lv]&&realm(q)[0]===q.lv;
const capLv=q=>REALM[Math.max(1,rlmOf(q))][0];
const gkLeft=(q,k)=>Object.hasOwn(JLN,k)?JL_MAX-jl(q)[k]:0;
const gkRoom=q=>Object.keys(JLN).some(k=>gkLeft(q,k)>0);
function recordTraining(q){
  q.trainingCount=((q.trainingCount|0)+1)%3;
  if(q.trainingCount)return 0;
  q.pt=(q.pt|0)+1;
  return 1;
}
function gkAdd(q,k){if(gkLeft(q,k)<1)return false;q.gk=q.gk||{};q.gk[k]=(q.gk[k]|0)+1;return true;}
const lifeMax=q=>APT_LIFE[q.apt||'beom'],lifeLeft=q=>Math.max(0,lifeMax(q)-(q.pc|0));

/* ---------- 폐관 (연무장 Lv5부터, 수치는 연무장 레벨을 따른다. 사용자 12/31) ---------- */
const CAVE_OPEN=5,caveLv=()=>{const L=SECT.load().lv.train|0;return L>=CAVE_OPEN?L:0;};
const cave2=(S=SECT.load())=>S.cave2||(S.cave2=[]);
const caveOld=()=>DISC.load().list.filter(q=>q.post==='cave'&&q.mis);   // 2a 에서 보낸 옛 폐관 (옛 규칙으로 받는다)
const caveSlots=()=>slotsOf('train','run',caveLv()),caveUsed=()=>cave2().length+caveOld().length;
/* 폐관 시간은 연무장 당주의 심성으로 줄인다 */
const caveHours=(h,q)=>h*(1-lvv('train','cut',caveLv()))/(1+roleSum('train',m=>statEff(jl(m).ss)*workMul(m,'train'))+mentorBonus('train'))*(1+perOf(q,'caveTime'));
/* 보낼 수 없는 까닭 ('' = 가능). 연무장·일꾼은 갈 수 있고 그 자리에서 빠진다 */
function caveCan(q){const p=postOf(q);if(NOFIGHT[p])return NOFIGHT[p];if(injLeft(q))return injWhy(q);const r=asgBoss(q.id);if(r)return roleName(r);
  return lifeLeft(q)<1?'폐관 0/'+lifeMax(q):'';}
/* 자동 배치로 보낼 수 있는 사람: 출전 인물(장문인·호법)과 다른 일을 맡은 제자(당주·장로·일꾼·관문 방어·의사당 팀)는 빼고(수련생은 칸이 남으므로 갈 수 있다), 부상자는 caveCan 이 거른다. 손으로 보내기는 caveCan 그대로 */
const caveAutoCan=q=>!caveCan(q)&&DISC.head()!==q&&!DISC.guardSlot(q)&&!asgRole(q.id)&&(!q.post||q.post==='train')&&!gateData().def.includes(q.id)&&!teamData().flat().includes(q.id);
/* 후보 순서: 보낼 수 있는 사람 → 돌파 막힌 사람 → 심성 */
const caveRank=()=>DISC.load().list.slice().sort((a,b)=>(!!caveCan(a))-(!!caveCan(b))||canBreak(b)-canBreak(a)||jl(b).ss-jl(a).ss);
function caveStart(id,h){sectTick();const S=SECT.load(),q=DISC.load().list.find(q=>q.id===id);if(!q||![8,24].includes(h)||caveCan(q)||caveUsed()>=caveSlots())return false;
  sendAway(q,S);cave2(S).push({q:id,h,until:SNOW()+Math.round(caveHours(h,q)*3600000)});SECT.save();DISC.save();return true;}
function caveCancel(id){const L=cave2(),i=L.findIndex(c=>c.q===id);if(i<0||SNOW()>=L[i].until)return false;L.splice(i,1);SECT.save();return true;}
/* 출관과 성공한 수동 돌파를 합산한다. 취소와 실패는 제외한다. */
/* 폐관 내공 2배: 평소 쌓이는 것과 별도로 과정 시간만큼 한 번 더. 줄인 시간이 아니라 8·24시간 기준, 경지 상한까지 (사용자 12/31) */
const caveQi=(q,h)=>qiRate(q)*h;
function caveQiGain(q,h){const v=qiTick(q),add=Math.max(0,Math.min(qiCap(q)-v.years,caveQi(q,h)));v.years+=add;return add;}
function caveClaim(id,rnd=Math.random){
  const L=cave2(),i=L.findIndex(c=>c.q===id),c=L[i];
  if(!c||SNOW()<c.until)return null;
  const q=DISC.load().list.find(q=>q.id===id);L.splice(i,1);
  if(!q){SECT.save();return null;}
  const evolved=caveEvolve(q,rnd),insight=perOf(q,'insight'),pts=recordTraining(q)+insight,xp=CAVE_XPH*c.h,lv0=q.lv;
  q.pt=(q.pt|0)+insight;q.pc=(q.pc|0)+1;discGain(q,xp);const qi=caveQiGain(q,c.h);SECT.save();DISC.save();
  return{q,evolved,pts,xp:xgain(xp),lv0,qi};
}

/* ---------- 돌파 ---------- */
/* dh = 대환단 (null = 안 씀, 0 일반, 1 극품). 최대 95% */
function brkRate(q,dh){const L=caveLv(),J=jl(q);
  let r=.5+(J.ch+J.ss)*.02+(q.tal==='docheche'?.2:0)+(dh==null?0:dh?.3:.2);
  if(L)r+=lvv('train','brk',L)+roleSum('train',m=>m===q?0:Math.min(1,jl(m).ch/10)*.15);return Math.min(.95,r);}
function brkBlock(q){if(!canBreak(q))return'아직 돌파할 수 없습니다';const p=postOf(q);if(NOFIGHT[p])return NOFIGHT[p];if(injLeft(q))return injWhy(q);
  if((q.bk||0)>SNOW())return'다시 시도까지 '+durTxt(Math.ceil((q.bk-SNOW())/60000)*60);if(qiTick(q).years<qiNeed(q))return'내공 '+qiNeed(q)+'년 필요';const c=BRK_COST[q.lv];if(ACC.geum<c.geum)return'금자 부족';if(ACC.gold<c.silver)return'은자 부족';if(ACC.scroll<c.scroll)return'비급 조각 부족';return'';}
function brkTry(q,useDh,rnd=Math.random){if(brkBlock(q))return null;const c=BRK_COST[q.lv];let dh=null;
  if(useDh&&bagCount('daehwan')>0)dh=bagTake('daehwan',bagCount('daehwan',0)?0:1);
  const rate=brkRate(q,dh),ok=rnd()<rate,pay=(g,s,z)=>{if(z)store.set('gh-geum',String(ACC.geum+z));store.set('gh-gold',String(ACC.gold+g));if(s)store.set('gh-scroll',String(ACC.scroll+s));rlGold('brk',g);};
  pay(-c.silver,-c.scroll,-c.geum);const back={silver:0,scroll:0,geum:0};
  if(ok){q.rlm=rlmOf(q)+1;q.bk=0;recordTraining(q);}else{back.silver=Math.floor(c.silver/2);back.scroll=Math.floor(c.scroll/2);back.geum=Math.floor(c.geum/2);pay(back.silver,back.scroll,back.geum);q.bk=SNOW()+BRK_WAIT;injure(q,'brk');}
  SECT.save();DISC.save();lobbyInfo();return{ok,rate,back,rlm:q.rlm};}
/* 확인·결과 창 (연무장 화면·상태창 공통). host = 열려 있는 화면, after = 다시 그리기 */
function dlgBox(host,label){host.querySelectorAll('.mwAsk').forEach(e=>e.remove());const o=el_('div','mwAsk brkDlg'),c=el_('div');c.setAttribute('role','dialog');c.setAttribute('aria-label',label);o.append(c);host.append(o);c.append(el_('b','dlgT',label));
  return{c,close:()=>o.remove(),btns:(...b)=>{const r=el_('div','mwAskB');r.append(...b);c.append(r);return r;}};}
function brkAsk(q,host,after){const d=dlgBox(host,'경지 돌파'),i=rlmOf(q),cost=BRK_COST[q.lv];let use=false;
  const rate=el_('b','dlgBig'),dhq=()=>bagCount('daehwan')>0?(bagCount('daehwan',0)?0:1):null;
  const paint=()=>{rate.textContent=Math.round(brkRate(q,use?dhq():null)*100)+'%';if(pill){pill.textContent=use?'대환단 사용 중 · +'+(dhq()?30:20)+'%p':'대환단 1개 사용 (+'+(dhq()?30:20)+'%p)';pill.setAttribute('aria-pressed',String(use));}};
  const pill=bagCount('daehwan')>0?btn_('sbtn sub dlgPill',null,()=>{use=!use;paint();}):null;
  d.c.append(el_('p',null,q.n+' · '+RLM_N[i]+' → '+RLM_N[i+1]),rate,el_('p','dlgSmall','내공 '+qiNeed(q)+'년 필요 · 소모 없음'),el_('p',null,'은자 '+fmt(cost.silver)+(cost.geum?' · 금자 '+cost.geum:'')+(cost.scroll?' · 비급 조각 '+cost.scroll:'')),el_('p','dlgSmall','실패: 부상 '+injTxt()+' · '+durTxt(BRK_WAIT/1000)+' 뒤 재시도'),el_('p','dlgSmall','비용은 절반 환급됩니다 (소수점 버림)'));
  if(pill)d.c.append(pill);const why=brkBlock(q);if(why)d.c.append(el_('p','dlgWarn',why));
  const go=btn_('sbtn gold','돌파',()=>{const r=brkTry(q,use);if(!r){d.close();return;}SND.sfx(r.ok?'sfx_level_up':'sfx_hurt');after();brkResult(r,host);});go.disabled=!!why;
  d.btns(btn_('sbtn sub','취소',d.close),go);paint();}
function brkResult(r,host){const d=dlgBox(host,r.ok?'돌파 성공':'돌파 실패');
  if(r.ok)d.c.append(el_('p',null,RLM_N[r.rlm]+' 경지에 올랐습니다'),el_('p','dlgSmall','다시 경험치가 쌓입니다'));
  else d.c.append(el_('p','dlgWarn','부상 '+injTxt()),el_('p',null,'6시간 뒤에 다시 시도할 수 있습니다'),el_('p','dlgSmall','은자 '+fmt(r.back.silver)+(r.back.geum?' · 금자 '+r.back.geum:'')+(r.back.scroll?' · 비급 조각 '+r.back.scroll:'')+'을(를) 돌려받았습니다'));
  d.btns(btn_('sbtn gold','확인',d.close));}
/* 깨달음 배분 (옛 깨달음 점수 pt 도 여기서 6종 중 하나에) */
function gkAsk(q,host,after){const d=dlgBox(host,'깨달음 배분'),left=el_('p',null),g=el_('div','gkGrid');d.c.append(el_('p',null,q.n),left,g,el_('p','dlgSmall','자질별 최대 '+JL_MAX));
  const paint=()=>{left.textContent='남은 깨달음 '+(q.pt|0);g.textContent='';const J=jl(q),U=jlUp(q);for(const k in JLN){const b=btn_('svBtn',null,()=>{if(!(q.pt>0)||!gkAdd(q,k))return;q.pt--;DISC.save();SND.sfx('sfx_upgrade');paint();after();});b.dataset.k=k;
      b.append(el_('b',null,JLN[k]+' '+J[k]),el_('small',null,(U[k]?'+'+U[k]+' / ':'')+(gkLeft(q,k)?'올리기':'상한')));b.disabled=!(q.pt>0)||!gkLeft(q,k);g.append(b);}};
  d.btns(btn_('sbtn gold','확인',d.close));paint();}

/* ---------- 연무장 돌파·폐관 화면 ---------- */
let cavePend=null;
function cavePick(){const box=sheetBox('폐관할 제자'),list=el_('div','asgList');
  for(const q of caveRank()){const why=caveCan(q),b=btn_('asgCand'+(why?' off':''),null,()=>{cavePend=q.id;sheetClose();sectRender();});b.disabled=!!why;b.dataset.q=q.id;
    const tx=el_('span','tx');tx.append(el_('b',null,q.n),el_('small',null,'Lv.'+q.lv+' · '+RLM_N[rlmOf(q)]+' · 심성 '+jl(q).ss+(canBreak(q)?' · 돌파 가능':'')),el_('small',null,[q.tal?'◆ '+TAL_DEF[q.tal].n:'',lifeTxt(q)].filter(Boolean).join(' · ')),el_('small',null,'남은 폐관 '+lifeLeft(q)+'/'+lifeMax(q)));
    if(why)tx.append(el_('em',null,why));b.append(gradeCard({k:'q',id:q.id},'sm',44,60),tx);list.append(withTraits(b,q));}
  if(!DISC.load().list.length)list.append(el_('p','sd','제자가 없습니다. 객잔에서 모집하세요.'));box.append(list);}
function bodyCave(P_){const S=SECT.load(),D=DISC.load(),lv=caveLv();if(!lv){P_.append(el_('p','sd','연무장 Lv'+CAVE_OPEN+'부터 할 수 있습니다. 그 전에는 문원의 제자 상태에서 돌파할 수 있습니다.'));return;}
  const now=SNOW(),n=caveSlots(),brk=D.list.filter(canBreak),pts=D.list.filter(q=>q.pt>0),re=()=>sectRender();
  if(cavePend!=null){const q=D.list.find(q=>q.id===cavePend);if(!q||caveCan(q)||caveUsed()>=n)cavePend=null;}
  const A=el_('div','caveA on'),B=el_('div','caveB on');
  P_.append(el_('p','bdStat','시간 −'+Math.round((1-caveHours(1))*100)+'% · 돌파 +'+Math.round(lvv('train','brk',lv)*100)+'%p'),buildingView.train==='cave'?A:B);
  /* 폐관 칸 */
  A.append(el_('div','sh','폐관 칸 '+caveUsed()+' / '+n));const g=el_('div','caveGrid');A.append(g);
  const card=(q,...rows)=>{const c=el_('div','caveSlot');c.dataset.q=q.id;c.append(gradeCard({k:'q',id:q.id},'seat',72,90),el_('b',null,q.n),...rows);g.append(c);return c;};
  for(const c of cave2()){const q=D.list.find(q=>q.id===c.q);if(!q)continue;const done=now>=c.until;
    const x=card(q,done?el_('small','done','출관!'):tmEl('small',null,c.until,'남은 '),el_('small',null,'남은 폐관 '+lifeLeft(q)+'/'+lifeMax(q)));
    if(!done)x.append(rushBtn(c,q.n+' · 폐관 '+c.h+'시간 과정','시간만 줄입니다. 깨달음 진행·경험치·내공·폐관 횟수 1회 사용은 그대로입니다'));
    x.append(done?btn_('svBtn red caveGet','깨달음 받기',()=>{const o=caveClaim(c.q);if(!o)return;SND.sfx('sfx_level_up');devToast('',o.q.n+' 출관! 깨달음 +'+o.pts+' · 경험치 +'+fmt(o.xp)+(o.qi>=.01?' · 내공 +'+pfTxt(o.qi)+'년':'')+(o.evolved?' · '+LIFE_DEF[o.evolved]+' 진화':''));re();if(o.q.pt>0&&gkRoom(o.q))gkAsk(o.q,$('#sectM'),re);})
      :btn_('svBtn caveStop','취소 · 보상 없음',()=>{const d=dlgBox($('#sectM'),'폐관 취소');d.c.append(el_('p',null,'보상이 없습니다'),el_('p','dlgSmall','깨달음·경험치·추가 내공을 받지 못합니다'),el_('p','dlgSmall','폐관 횟수는 줄지 않습니다'));
        d.btns(btn_('sbtn sub','계속 폐관',d.close),btn_('sbtn gold','취소하기',()=>{caveCancel(c.q);d.close();re();}));}));}
  for(const q of caveOld()){const done=now>=q.mis.until,x=card(q,done?el_('small','done','출관!'):tmEl('small',null,q.mis.until,'남은 '));
    if(!done)x.append(rushBtn(q.mis,q.n+' · 폐관','시간만 줄입니다. 보상은 그대로입니다'));
    if(done)x.append(btn_('svBtn red caveGet','깨달음 받기',()=>{const h=q.mis.h??((CAVE.find(c=>c.pt===q.mis.pts)||CAVE[0]).h*CAVEM[S.b.cave|0]);q.pt=(q.pt||0)+q.mis.pts;discGain(q,Math.round(CAVE_XPH*h));q.post=null;q.mis=null;DISC.save();SND.sfx('sfx_level_up');re();if(gkRoom(q))gkAsk(q,$('#sectM'),re);}));}
  for(let i=caveUsed();i<3;i++){if(i>=n){const c=el_('div','caveSlot lock');c.append(el_('i',null,'🔒'),el_('small',null,'Lv'+seatLv('train','run',i)+'에 열림'));c.firstChild.textContent='·';g.append(c);continue;}
    const q=i===caveUsed()&&cavePend!=null&&D.list.find(q=>q.id===cavePend),c=q?btn_('caveSlot empty pend',null,cavePick):el_('div','caveSlot empty');
    if(q)c.append(gradeCard({k:'q',id:q.id},'seat',72,90),el_('b',null,q.n),el_('small',null,'Lv.'+q.lv+' · 심성 '+jl(q).ss),el_('small',null,'남은 폐관 '+lifeLeft(q)+'/'+lifeMax(q)));
    else c.append(btn_('svBtn caveNew','폐관 시작',cavePick));g.append(c);}
  const dur=el_('div','caveDur');for(const h of [8,24]){const b=btn_('svBtn',null,()=>{if(cavePend==null)return;if(caveStart(cavePend,h)){cavePend=null;SND.sfx('sfx_click');devToast('','폐관을 시작했습니다');re();}});b.dataset.h=h;
    b.append(el_('b',null,durTxt(Math.round(caveHours(h,D.list.find(q=>q.id===cavePend))*60)*60)),el_('small',null,'폐관·돌파 합계 3회마다 깨달음 +1'),el_('small',null,(w=>w&&qiRate(w)?'추가 내공 +'+pfTxt(caveQi(w,h))+'년 (경지 상한까지)':'내공 2배')(D.list.find(q=>q.id===cavePend))));b.disabled=cavePend==null;dur.append(b);}
  const pq=cavePend!=null&&D.list.find(q=>q.id===cavePend);A.append(el_('div','sh','기간'),dur,el_('p','sd',pq?pq.n+' · 기간을 고르세요':'[폐관 시작]을 눌러 제자를 고르세요'));
  A.append(btn_('svBtn asgAutoB caveAuto','⚡ 자동 배치',()=>{let k=0;for(const q of caveRank())if(caveAutoCan(q)&&caveStart(q.id,8))k++;cavePend=null;SND.sfx('sfx_click');devToast('',k?k+'명 폐관 시작':'배치할 제자가 없습니다');re();}));
  /* 깨달음·돌파 */
  for(const q of pts){const r=el_('div','injRow gkRow'),t=el_('div','injTx');t.append(el_('b',null,q.n),el_('small',null,'남은 깨달음 '+q.pt));r.append(gradeCard({k:'q',id:q.id},'sm',44,60),t,btn_('svBtn red','배분',()=>gkAsk(q,$('#sectM'),re)));A.append(r);}
  B.append(el_('div','sh','돌파 가능한 제자 '+brk.length+'명'));
  for(const q of brk){const r=el_('div','injRow brkRow'),t=el_('div','injTx'),why=brkBlock(q),i=rlmOf(q);t.append(el_('b',null,q.n),el_('small',null,'Lv.'+q.lv+' · '+RLM_N[i]+' → '+RLM_N[i+1]));if(why)t.append(el_('small','injTime',why));
    const b=btn_('svBtn red','돌파',()=>brkAsk(q,$('#sectM'),re));b.dataset.q=q.id;r.append(gradeCard({k:'q',id:q.id},'sm',44,60),t,b);B.append(r);}
  if(!brk.length)B.append(el_('p','sd','레벨 20·30·40에 닿은 제자가 여기에 나타납니다.'));
  B.append(el_('p','sd','실패하면 부상 '+injTxt()+' · '+durTxt(BRK_WAIT/1000)+' 뒤에 다시 시도할 수 있습니다'));
}

// 폐관 1회에 성장형 무기 재능은 최대 한 단계만 진화한다. 확률은 초안이다.
const CAVE_EVOLVE=[.1,.05];
function caveEvolve(q,rnd=Math.random){
  const keys=talents(q).filter(k=>TAL_LINES[talFamily(k)]?.at(-1)!==k&&TAL_LINES[talFamily(k)]);
  if(!keys.length)return null;
  const k=keys.length===1?keys[0]:keys[Math.floor(rnd()*keys.length)];
  const line=TAL_LINES[talFamily(k)],i=line.indexOf(k);
  return rnd()<CAVE_EVOLVE[i]&&advanceTalent(q,k)?line[i+1]:null;
}
