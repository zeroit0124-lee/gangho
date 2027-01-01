/* ---------- 2단계: 건물 정의·상수·저장 변환(gh-sect2 ver 3) ----------
   로드 때는 아무것도 실행하지 않는다(정의만). 35_mig 바로 뒤에 둔다: 41_lobby 가 로드 중에 SECT.load·DISC.load 를 부르기 때문. */
/* 상수 (DESIGN §R4 · ECONOMY §9) */
const BCOST_G=1.15,BSPIKE={10:3,20:3},BMAX=30;
const BBASE={main:5000,yuk:1000,saeng:2000,estate:4000,lodge:2000,elder:6000};
const BUNLOCK2={1:['inn','train'],2:['bank'],3:['lib'],7:['elix'],8:['quest'],10:['gate'],14:['arm'],20:['elder']};
const HIDE_2A=[];   // 기능이 2b 에 오는 건물: 2a 에서는 숨긴다(17:48)
const BUILD_PAR=L=>Math.min(7,1+Math.floor((L|0)/5));
const RUSH_GEUM=sec=>sec<60?0:Math.ceil(sec/3600)*2;
/* 문파 정원: 객잔 Lv1·10·20·30 에 10·14·18·20명 (사용자 12/31). 어느 레벨에서도 모든 자리를 채운다 */
const DORM_BASE=10,dormCap=L=>{L=Math.max(0,Math.min(BMAX,L|0));return DORM_BASE+Math.floor(Math.min(20,L)*4/10)+Math.floor(Math.max(0,L-20)/5);};
const DNEED_LO=0.5,DANG_MAX=0.2,FIRST_RC=3;
const APT_RANGE={dun:[1,4],beom:[2,5],su:[3,6],gi:[4,7],cheon:[5,8],godk:[8,10]};
const APT_PF={dun:-0.2,beom:0,su:0.1,gi:0.2,cheon:0.35,godk:1};

/* ---------- 특성: 선천(특수 체질 15, 모집 때만) + 재능(생활 재능 17, 모집 최대 2 · 전수로 최대 3) (PLAN §2-2) ----------
   fx 는 지금 게임에 있는 수치만. all·yang·yin·metal·sword·dagger·oheng = 판 밖 합, take = 받는 피해 배율, psn = 중독 피해, pf·pfSword·pfDagger = 숙련 획득 */
const TAL_R=['영웅','전설','신화','초월'];
const tl=(n,r,d,fx)=>({n,r,d,fx});
const TAL_DEF={sunyang:tl('순양지체',0,'양 속성 심법 장착 시 피해 +15%',{yang:.15}),hyeoneum:tl('현음지체',0,'음 속성 심법 장착 시 피해 +15%',{yin:.15}),
  geumgang:tl('금강지체',1,'받는 피해 −15%',{take:.85}),mandok:tl('만독불침',1,'중독 피해 +20% · 중독에 걸리지 않음',{psn:.2}),noeryeong:tl('뇌령지체',1,'금 속성 심법 장착 시 피해 +25%',{metal:.25}),
  guyang:tl('구양지체',2,'양 속성 심법 장착 시 피해 +30% · 기세 충전 +50%',{yang:.3,ult:.5}),gueum:tl('구음지체',2,'음 속성 심법 장착 시 피해 +30%',{yin:.3}),geomche:tl('선천검체',2,'검 초식 피해 +30% · 검 숙련 획득 +50%',{sword:.3,pfSword:.5}),cheonsu:tl('천수지체',2,'암기 초식 피해 +30% · 암기 숙련 획득 +50%',{dagger:.3,pfDagger:.5}),
  ohaeng:tl('오행지체',2,'오행 속성 심법 장착 시 피해 +15%',{oheng:.15}),cheondok:tl('천독지체',2,'중독 피해 +30% · 중독된 적 처치 시 생명력 1% 회복',{psn:.3,psnHeal:.01}),hyeolma:tl('혈마지체',2,'목 속성 심법 회복 2배',{wood:2}),
  cheonmu:tl('천무지체',3,'모든 무공 피해 +20% · 숙련 획득 +50%',{all:.2,pf:.5}),docheche:tl('선천도체',3,'돌파 성공률 +20%p',{}),honwon:tl('혼원지체',3,'심법 속성 보너스 +50%',{sim:.5})};
/* 천고기재의 선천 특성 확률·희귀도는 천재와 같다(사용자 확정 12/27 16:20) */
const TAL_P={beom:.03,su:.08,gi:.2,cheon:.5,godk:.5},TAL_RW={beom:[100,0,0,0],su:[70,30,0,0],gi:[0,70,30,0],cheon:[0,0,90,10],godk:[0,0,90,10]};
/* 모집 때 생활 재능 [확정 개수, 하나 더 나올 확률] (ANSWERS 12/27 14:39). LIFE_MAX = 전수까지 합친 최대 */
const LIFE_ROLL={beom:[0,.4],su:[1,.4],gi:[1,.4],cheon:[2,0],godk:[2,0]},LIFE_MAX=3;
const LIFE_DEF={baekrak:'백락',myeongsa:'명사',muhak:'무학종사',cheonri:'천리안',sangjae:'상재',geosang:'거상',pyosa:'표사',yakcho:'약초감별',simmani:'심마니',yeondan:'연단기재',yakseon:'약선',sinui:'신의',jeryeon:'제련기재',singong:'신공귀장',geonchuk:'건축명장',hakjae:'학재',gyeongse:'경세지재'};
const talFx=(q,k)=>{const t=q&&q.tal&&TAL_DEF[q.tal];return(t&&t.fx[k])||0;};
// 기존 tal2의 세 번째 항목은 구버전 전수 슬롯이다. 새 저장은 inherited로 구분한다.
const normalTalents=q=>q?(q.tal2||(q.life?[q.life]:[])).slice(0,2):[];
const inheritedTalent=q=>q&&(q.inherited||q.tal2?.[2]);
const talents=q=>[...normalTalents(q),inheritedTalent(q)].filter(Boolean);
const TAL_LINES={sword:['sword1','sword2','sword3'],dagger:['dagger1','dagger2','dagger3']};
const talFamily=k=>Object.keys(TAL_LINES).find(f=>TAL_LINES[f].includes(k))||k;
function advanceTalent(q,k){
  const line=TAL_LINES[talFamily(k)],next=line?.[line.indexOf(k)+1];
  if(!next||!talents(q).includes(k))return false;
  if(inheritedTalent(q)===k)q.inherited=next;
  else {q.inherited=inheritedTalent(q)||null;q.tal2=normalTalents(q).map(t=>t===k?next:t);}
  q.life=normalTalents(q)[0]||null;
  return true;
}
/* 상태창에 보이는 재능 칸: 2칸, 전수로 3개가 되면 3칸 */
const lifeSlots=q=>Math.max(2,Math.min(LIFE_MAX,talents(q).length));
const hasLife=(q,k)=>talents(q).includes(k);
/* 재능 설명 [적용 건물·직책, 효과]. 지금 코드가 실제로 적용하는 것만 적는다. 값을 바꾸면 여기도 고친다 */
const LIFE_INFO={baekrak:['객잔 당주','모집에서 기재·천재가 나올 확률 1.3배'],myeongsa:['건물 운영','기본 효율 +10% (확률 제외)'],muhak:['장경각 당주','연구와 비급 조각 생산 시간 33% 줄임'],
  cheonri:['장문인','마교 잠입·현상수배 임무가 2배 자주 나옴 · 외전 장로이면 보너스 +2%'],sangjae:['장원 은자 일꾼','은자 +70% (보통 일꾼 +20%)'],geosang:['장원 당주','은자가 50% 더 쌓임 · 내전 장로이면 보너스 +2%'],pyosa:['의사당 호위 (보낸 제자)','호위 은자 +10% · 외전 장로이면 보너스 +2%'],
  yakcho:['장원 약초 일꾼','약초 +60% (보통 일꾼 +20%)'],simmani:['장원 약초 일꾼','일한 시간 1시간마다 백년삼왕 5% 판정 2번'],yeondan:['의약당 당주','영단 중급 확률 +10%p'],yakseon:['의약당 장문인·당주','제약할 때 1개마다 20% 확률로 하나 더'],
  sinui:['의약당 당주','새로 입는 부상 시간 50% 줄임'],jeryeon:['장원 철광 일꾼·철방 당주','장원: 현철 +120% · 철방: 제작 시간 25% 줄임'],singong:['철방 당주','중급 장비 확률 +10%p'],
  geonchuk:['장문인','공사 시간 30% 줄임'],hakjae:['장경각 당주','비급 조각 +30%'],gyeongse:['장문인','장원 생산과 호위 은자 +10% · 내전 장로이면 보너스 +2%']};
const combatNames={
  sword1:'검술소질',sword2:'검재',sword3:'검신',dagger1:'암기소질',dagger2:'암기기재',dagger3:'암기종사',
  instinct:'육감',sharp:'예리함',vital:'급소간파',swift:'신속',light:'경쾌',stout:'강인',
  iron:'철혈',resolve:'불굴',spirit:'기세충천',veteran:'백전노장',fury:'전투본능',calm:'침착'
};
Object.assign(LIFE_DEF,combatNames);
/* 전투 재능 설명. 값은 전투가 쓰는 COMBAT_CFG 를 그대로 읽는다 */
const COMBAT_TXT={instinct:'회피 +#%p',sharp:'치명타 확률 +#%p',vital:'치명타 피해 +#%p',swift:'공격 속도 +#%',light:'이동 속도 +#%',stout:'최대 생명력 +#%',iron:'상태이상 저항 +#%p (지금은 보스 바닥 공격의 둔화를 막음)',
  resolve:'생명력 30% 이하일 때 받는 피해 −#%',spirit:'기세 획득 +#%',veteran:'보스에게 주는 피해 +#%',fury:'생명력 30% 이하일 때 피해 +#%',calm:'받는 피해 −#%'};
const combatTxt=k=>{const line=TAL_LINES[talFamily(k)],n=v=>+(v*100).toFixed(1);
  if(line)return(talFamily(k)==='sword'?'검':'암기')+' 피해 +'+n(COMBAT_CFG.weapon[line.indexOf(k)])+'% · 폐관수련으로 성장: '+line.map((id,i)=>LIFE_DEF[id]+' '+n(COMBAT_CFG.weapon[i])+'%').join(' → ');
  return COMBAT_TXT[k].replace('#',n(COMBAT_CFG[k]))+(k==='veteran'?' · 대장로이면 보너스 +2%':'');};
for(const k of Object.keys(combatNames)){
  LIFE_INFO[k]=['출전',combatTxt(k)];
}
const recruitTalents=Object.keys(LIFE_DEF).filter(k=>{
  const line=TAL_LINES[talFamily(k)];
  return !line||line[0]===k;
});
/* 선천 특성·재능 설명 창: 어디서 눌러도 같은 창 (그 화면 위에) */
const traitText=(kind,k)=>kind==='born'?TAL_DEF[k].n+' ('+TAL_R[TAL_DEF[k].r]+') · '+TAL_DEF[k].d+(TAL_OFF.includes(k)?' · 준비 중(목 속성 심법과 함께 적용)':''):LIFE_DEF[k]+' (재능) · 적용: '+LIFE_INFO[k][0]+' · '+LIFE_INFO[k][1];
const traitShow=(kind,k,from)=>mwAsk(traitText(kind,k),null,from.closest('.screen'),true);
function traitChip(kind,k){const b=btn_('mwChip'+(kind==='born'?' born':''),kind==='born'?'◆ '+TAL_DEF[k].n:LIFE_DEF[k],()=>traitShow(kind,k,b));b.dataset.trait=k;return b;}
/* 카드가 통째로 단추인 곳은 카드 밖에 특성 줄을 둔다 */
function traitRow(q,label){const born=q&&q.tal&&TAL_DEF[q.tal]?[traitChip('born',q.tal)]:[],life=talents(q).filter(k=>LIFE_DEF[k]).map(k=>traitChip('life',k));
  if(!born.length&&!life.length)return null;const r=el_('div','traitRow');if(label)r.append(el_('small',null,label));r.append(...born,...life);return r;}
const withTraits=(card,q)=>{const r=traitRow(q);if(!r)return card;const w=el_('div','candW');w.append(card,r);return w;};
/* 효과가 아직 없는(일부만 있는) 특성: 효과가 생기는 단계 전까지 모집에 나오지 않음. 이미 가진 제자에게는 안내 */
const TAL_OFF=[];   // 혈마지체는 목 심법 회복(SIM_TRAIT.wood)과 함께 다시 적용
const talPool=r=>Object.keys(TAL_DEF).filter(k=>TAL_DEF[k].r===r&&!TAL_OFF.includes(k));
function talPick(apt,rnd=Math.random){let x=rnd()*100,r=0;const w=TAL_RW[apt];for(;r<3;r++){x-=w[r];if(x<0)break;}const L=talPool(r);return L[Math.floor(rnd()*L.length)];}
const rollTal=(apt,paid,rnd=Math.random)=>rnd()<(TAL_P[apt]||0)*(paid?1.5:1)?talPick(apt,rnd):null;
/* 특성이 정하는 무기: 선천검체 = 검, 천수지체 = 암기, 검술·암기 계열 재능 = 그 무기 */
const talWeapon=k=>['sword','dagger'].find(w=>TAL_DEF[k]?.fx[w])||null;
const lifeWeapon=k=>TAL_LINES[talFamily(k)]?talFamily(k):null;
/* w 를 주면 그 무기와 맞지 않는 무기 체질은 뺀다(벌모세수) */
const mythTal=(rnd=Math.random,w=null)=>{const L=talPool(2).filter(k=>!w||!talWeapon(k)||talWeapon(k)===w);return L[Math.floor(rnd()*L.length)];};
/* 서로 다른 생활 재능 목록 */
function rollLife(apt,rnd=Math.random){const [sure,p]=LIFE_ROLL[apt]||LIFE_ROLL.beom,n=sure+(rnd()<p?1:0),L=recruitTalents.slice(),o=[];while(o.length<n)o.push(L.splice(Math.floor(rnd()*L.length),1)[0]);return o;}
/* 모집한 제자에게 자질·특성·재능을 한 번 굴려 붙인다 */
function rollDisc(q,paid){q.jl=rollJl(q.apt);q.tal=rollTal(q.apt,paid);q.tal2=rollLife(q.apt);q.life=q.tal2[0]||null;return fitWeapon(q);}
/* 초빙한 제자의 무기를 특성에 맞춘다. 선천 → 먼저 뽑은 무기 재능 → 원래 무기 순. 어긋난 무기 재능은 다른 재능으로 바꾼다 (사용자 12/31) */
function fitWeapon(q,rnd=Math.random){
  const w=talWeapon(q.tal)||q.tal2.map(lifeWeapon).find(Boolean)||eqWeapon(q.eq);
  q.tal2=q.tal2.map(k=>{
    if(!lifeWeapon(k)||lifeWeapon(k)===w)return k;
    const L=recruitTalents.filter(x=>!lifeWeapon(x)&&!q.tal2.includes(x));
    return L[Math.floor(rnd()*L.length)];
  });
  q.life=q.tal2[0]||null;
  if(eqWeapon(q.eq)!==w)q.eq=newEq(w);
  return q;
}
/* 판 밖 합에 더할 특성 값 (초식 정의 d, 장착 심법 정의 sim). 초식에 속성이 없으면 장착한 심법의 속성으로 판정한다 (사용자 12/31) */
function talOut(q,d,sim){d={w:d.w,el:d.el||(d.yy?null:sim?.el),yy:d.yy||(d.el?null:sim?.yy)};return talFx(q,'all')+(d.yy==='yang'?talFx(q,'yang'):d.yy==='yin'?talFx(q,'yin'):0)+(d.el==='metal'?talFx(q,'metal'):0)+(d.el&&d.el!=='none'?talFx(q,'oheng'):0)+(d.w==='sword'||d.w==='dagger'?talFx(q,d.w):0);}
/* 무기 체질의 숙련 보너스. 공통 초식은 지금 든 무기로 본다 */
const pfWeapon=(q,id)=>{const d=CS_DEF[id];if(!d)return 0;const w=d.common?eqWeapon(q.eq):d.w;return talFx(q,w==='sword'?'pfSword':'pfDagger');};
/* 숙련 획득 배율: 선천 재능 등급 + 특성 */
const pfMul=(q,id)=>xgain(Math.max(0,1+(APT_PF[q.apt||'beom']||0)+talFx(q,'pf')+pfWeapon(q,id)));
/* 모든 칸에서 빼기 (파문·삭제) */
function asgDrop(id,S=SECT.load()){if(S.elder&&S.elder.includes(id)){S.elder=S.elder.map(x=>x===id?null:x);eldMirror();}if(S.pyo){for(const r of S.pyo)r.qs=r.qs.filter(x=>x!==id);S.pyo=S.pyo.filter(r=>r.qs.length);}if(S.cave2)S.cave2=S.cave2.filter(c=>c.q!==id);const clr=a=>{for(let i=0;i<a.length;i++)if(a[i]===id)a[i]=null;};for(const k in S.dang)if(S.dang[k]===id)delete S.dang[k];
  gateDrop(id,S);if(S.map){for(const r of S.map.runs)r.qs=r.qs.filter(x=>x!==id);S.map.runs=S.map.runs.filter(r=>r.qs.length);}
  if(S.qb){for(const r of S.qb.run)r.qs=r.qs.filter(x=>x!==id);S.qb.run=S.qb.run.filter(r=>r.qs.length);}
  clr(S.trn);for(const k in S.wk)clr(S.wk[k]);}

/* 협행·호위는 당주·장로·수련과 겸한다. 폐관·시술은 겸할 수 없다 (사용자 12/31). 옛 협행(q.mis)은 옛 규칙 */
const seatOff=q=>{const p=postOf(q);return ['quest','pyo','map'].includes(p)&&!q.mis?'':NOFIGHT[p]||'';};
/* 폐관을 떠날 때: 다른 자리는 비우고 수련 칸은 남긴다. 폐관·시술·부상 동안은 수련이 멈춘다 */
const trnOff=q=>seatOff(q)||injWhy(q);
function sendAway(q,S=SECT.load()){const i=S.trn.indexOf(q.id);asgDrop(q.id,S);if(i>=0)S.trn[i]=q.id;q.post=i>=0?'train':null;}

/* ---------- 당주·일꾼 배치 ---------- */
const KYO_F={sword:'검',dagger:'암기',sin:'신공'};   // 지금 무공이 있는 분야만 (신공 = 외공·심법·경공)
const fieldOf=id=>CS_DEF[id]?CS_DEF[id].w:'sin';
const sameAddr=(a,b)=>a.t===b.t&&a.b===b.b&&(a.t==='dang'||a.i===b.i);
/* 칸 주소: 당주 {t:'dang',b} · 일꾼 {t:'wk',b,i} (b = WORK 의 은자·약초·철광) · 연무장 수련생 {t:'trn',b:'train',i} */
function asgGet(a){const S=SECT.load();if(a.t==='elder')return eldData(S)[a.i]??null;if(a.t==='dang')return S.dang[a.b]??null;if(a.t==='trn')return S.trn[a.i]??null;return(S.wk[a.b]||[])[a.i]??null;}
/* 이 제자가 맡은 당주·일꾼 자리 (없으면 null) */
function asgRole(id){const S=SECT.load();{const i=(S.elder||[]).indexOf(id);if(i>=0)return{t:'elder',b:'elder',i};}for(const b in S.dang)if(S.dang[b]===id)return{t:'dang',b};for(const b in S.wk){const i=S.wk[b].indexOf(id);if(i>=0)return{t:'wk',b,i};}return null;}
/* 당주·장로만: 파견(협행·폐관)은 일꾼이면 자리에서 빠지고 갈 수 있다 */
const asgBoss=id=>{const r=asgRole(id);return r&&r.t!=='wk'?r:null;};
const roleName=r=>r?r.t==='elder'?ELD_SEAT[r.i].n:r.t==='wk'?BDEF[homeB(r.b)].n+' '+WORK[r.b].n+' 일꾼':BDEF[r.b].n+' 당주':'';   // 장로도 당주처럼 파견 불가
/* 배치할 수 없는 까닭. '' = 가능 */
function asgCan(q,a){
  if(a.t==="wk"&&(!SLOTS[a.b]?.wk||!Number.isInteger(a.i)||a.i<0||a.i>=slotsOf(a.b,"wk",workLv(a.b))))return "일꾼 칸 잠김";
  if(a.t==='trn'&&!(a.i>=0&&a.i<slotsOf('train','trn',SECT.load().lv.train)))return'수련 칸 잠김';
  if(a.t==='dang'&&!DANG_B.includes(a.b))return'배치 없음';if(a.t==='dang'&&!(SECT.load().lv[a.b]|0))return'건설 전';
  if(a.t==='trn'){if(seatOff(q))return seatOff(q);if(injLeft(q))return injWhy(q);const i=SECT.load().trn.indexOf(q.id);return i>=0&&i!==a.i?'수련 중':'';}
  if(DISC.head()===q)return'장문인';if(DISC.guardSlot(q))return'호법';{const away=a.t==='wk'?NOFIGHT[postOf(q)]:seatOff(q);if(away)return away;}
  const r=asgRole(q.id);if(r&&!sameAddr(r,a))return roleName(r);
  if(a.t==='elder'&&q.lv<ELD_LV)return'Lv'+ELD_LV+' 필요';
  if(a.t==='elder'&&rlmOf(q)<perOf(q,'elderRank'))return '야심가 · 절정 이상 필요';
  return'';}
function asgSet(a,id){sectTick();const S=SECT.load(),D=DISC.load();   // 배치를 바꾸기 전 시간은 옛 배치로 계산한다
  const q=id==null?null:D.list.find(q=>q.id===id);if(id!=null&&(!q||asgCan(q,a)))return false;
  if(a.t==='dang'){if(q)S.dang[a.b]=id;else delete S.dang[a.b];}
  else if(a.t==='wk'){const w=S.wk[a.b]||(S.wk[a.b]=[]);while(w.length<=a.i)w.push(null);w[a.i]=q?id:null;}
  else if(a.t==='elder')eldSet(a.i,q?id:null);
  else{const old=D.list.find(x=>x.id===S.trn[a.i]);if(old&&old!==q&&old.post==='train')old.post=null;
    if(q){const j=S.trn.indexOf(id);if(j>=0)S.trn[j]=null;q.post='train';}S.trn[a.i]=q?id:null;DISC.save();}   // post='train' 은 옛 화면용 거울
  SECT.save();return true;}
/* 연무장 칸 표와 post='train' 맞추기. 한쪽만 고친 옛 화면·변환 전 저장도 여기서 흡수한다 */
function trnSync(){libRetire();const S=SECT.load(),D=DISC.load(),n=slotsOf('train','trn',S.lv.train|0),seen=new Set();let ch=false;
  for(let i=0;i<S.trn.length;i++){const id=S.trn[i];if(id==null)continue;const q=D.list.find(q=>q.id===id);if(!q||q.post!=='train'||i>=n||seen.has(id)){S.trn[i]=null;ch=true;}else seen.add(id);}
  for(const q of D.list){if(q.post!=='train'||seen.has(q.id))continue;let i=0;while(i<n&&S.trn[i]!=null)i++;if(i<n){S.trn[i]=q.id;seen.add(q.id);}else q.post=null;ch=true;}
  if(ch){SECT.save();DISC.save();}}
/* 연무장 당주가 익힌 무공은 수련생의 같은 무공 숙련을 더 빨리 올린다: 당주 숙련 B +20 · A +35 · S +50% */
const TEACH=[0,0,.2,.35,.5];
function trainBonus(t){
  const c=dangQ('train'),learn=1+perOf(t,'learn'),of=id=>c?learn*TEACH[pfRank(c,id)]:0;
  const best=(t?eqOpenIds(t):[]).sort((a,b)=>of(b)-of(a))[0],fv=best?of(best):0;
  return {of,f:fv>0?fieldOf(best):null,fv};
}
const teachTxt=B=>B.f?'당주 '+KYO_F[B.f]+' +'+Math.round(B.fv*100)+'%':'';
/* 다음 숙련까지 가장 적게 남은 판 수 (장착 무공 중). 모두 S 면 null */
function pfLeft(q){const t=PF_TIER[q.apt||'beom'];let m=null;for(const id of eqOpenIds(q)){const r=pfRank(q,id);if(r>=4)continue;const v=t[r]-((q.pf&&q.pf[id])||0);if(m===null||v<m)m=v;}return m;}
/* 당주가 그 재능을 가졌는가 */
const chiefHas=(b,l)=>{const q=dangQ(b);return!!q&&hasLife(q,l);};
/* 장원 시간당 은자: 일꾼 +20%, 상재 일꾼 +50% 더, 당주·거상·장문인은 prodMul */
const wkList=b=>(SECT.load().wk[b]||[]).slice(0,SLOTS[b].wk?slotsOf(b,'wk',workLv(b)):0).map(id=>id==null?null:DISC.load().list.find(q=>q.id===id)).filter(Boolean);
const WK_UP=.2;
function bankRate(){const L=SECT.load().lv.bank|0;if(!L)return 0;const w=wkList('bank');return lvv('bank','gold',L)*(prodMul('bank')+w.reduce((v,q)=>v+workMul(q,'bank')*(WK_UP+(hasLife(q,'sangjae')?.5:0)),0));}
/* ---------- 의사당 (PLAN §3-7). 진짜 값은 SECT.d.qb, 떠난 제자의 post 는 비워 둔다(옛 화면 거울) ---------- */
/* rlm = 필요 경지(한 명만 충족하면 출발), need = 그 경지의 첫 레벨(실패율 계산용) (사용자 12/31) */
/* 산적 소탕·마적 토벌은 강호 지도(47_map)로 옮겼다(w 0 = 새로 나오지 않음, 이미 나온 것과 보낸 것은 그대로) */
const QB_DEF={bandit:{n:'산적 소탕',dur:1800,rlm:0,need:1,gold:[700,700],fail:0,w:0},horse:{n:'마적 토벌',dur:7200,rlm:1,need:11,gold:[1500,3500],fail:.15,w:0},
  cult:{n:'마교 잠입',dur:28800,rlm:2,need:21,gold:[8000,14000],fail:.25,w:20,frag:.3},bounty:{n:'현상수배',dur:14400,rlm:3,need:31,gold:[6000,10000],fail:.3,w:10,min:10},
  /* 마음 수행: 혼자 다녀오면 새 성격을 하나 깨닫는다. 바꿀지는 돌아와서 고른다 (사용자 2027-01-01) */
  heart:{n:'마음 수행',dur:14400,rlm:1,need:11,gold:[1000,2000],fail:0,w:10,solo:1}};
/* 게시판에는 협행(QB_DEF)과 호위(PYO_DEF)가 섞여 나온다 (사용자 12/31). w = 나올 비중 */
const msDef=k=>QB_DEF[k]||PYO_DEF[k],qbFit=(q,k)=>rlmOf(q)>=msDef(k).rlm,rlmName=i=>REALM[i][1];
const QB_CARDS=3,QB_WIN=6*3600000,KST=9*3600000,qbWin=t=>Math.floor((t+KST)/QB_WIN),qbNext=now=>(qbWin(now)+1)*QB_WIN-KST;   // 한국 0·6·12·18시
const qbData=(S=SECT.load())=>S.qb||(S.qb={at:0,seq:0,cards:[],run:[],back:[],lastN:1});
/* 게시판 갱신: 시각 구간이 바뀌면 새 카드 3장. 바꿨으면 true */
function qbRefresh(S,now,rnd=Math.random){const L=S.lv.quest|0;if(!L)return false;const B=qbData(S);if(B.cards.length>QB_CARDS)B.cards.length=QB_CARDS;if(B.at&&qbWin(B.at)===qbWin(now))return false;
  // 보낼 수 있는 제자 가운데 가장 높은 경지로 갈 수 있는 등급까지만 나온다
  const top=Math.max(0,...DISC.load().list.filter(q=>DISC.head()!==q&&!DISC.guardSlot(q)).map(rlmOf)),eye=roleTalent('quest','cheonri'),pool=Object.entries({...QB_DEF,...PYO_DEF}).filter(([,d])=>d.w&&L>=(d.min||1)&&d.rlm<=top).map(([k,d])=>[k,d.w*(eye&&(k==='cult'||k==='bounty')?1+eye:1)]),sum=pool.reduce((a,c)=>a+c[1],0);
  B.cards=Array.from({length:QB_CARDS},()=>{let x=rnd()*sum,i=0;while(i<pool.length-1&&x>=pool[i][1])x-=pool[i++][1];return{id:++B.seq,k:pool[i][0]};});B.at=now;return true;}
const gMapQ=id=>((SECT.load().map||{}).runs||[]).some(r=>r.qs.includes(id));
const awayQ=id=>((SECT.load().qb||{}).run||[]).some(r=>r.qs.includes(id));
const caveQ=id=>(SECT.load().cave2||[]).some(c=>c.q===id);
const postOf=q=>procedureOf(q)?'procedure':awayQ(q.id)?'quest':caveQ(q.id)?'cave':pyoQ(q.id)?'pyo':gMapQ(q.id)?'map':q.post;
const qbOld=()=>DISC.load().list.filter(q=>q.post==='quest'&&q.mis);   // 옛 화면·옛 저장에서 보낸 협행(옛 규칙으로 받는다)
const qbSlots=()=>{const L=SECT.load().lv.quest|0;return{run:slotsOf('quest','run',L),team:slotsOf('quest','team',L),used:qbData().run.length+qbOld().length+pyoData().length};};
/* 실패율: 기본 − 2%p × (최고 Lv − 필요 경지 첫 Lv, 0 이상) − 인원(2명 10%p, 지도의 3명 15%p), 최소 5%. 기본 0% 는 0 */
const qbFail=(k,qs)=>missionFail(QB_DEF[k],qs);
const missionFail=(d,qs)=>{return d.fail?Math.max(.05,d.fail-.02*Math.max(0,Math.max(0,...qs.map(q=>q.lv))-d.need)-[0,0,.1,.15][qs.length]-eldVal(2)/2):0;};
/* 의사당에는 당주가 없다. 보낸 제자 중 신법 효율(+명사)이 가장 높은 한 명과 장문인이 협행 시간과 호위 은자를 맡는다 (사용자 12/31) */
const missionEff=qs=>dangEff('quest')+mentorBonus('quest')+Math.max(0,...qs.map(q=>officerEff(q,'quest')+(hasLife(q,'myeongsa')?.1:0)));
const qbDur=(k,qs)=>Math.round(QB_DEF[k].dur*[1,1,.65][Math.max(1,qs.length)]/(1+missionEff(qs)));   // 초
const qbMul=()=>lvv('quest','rew',SECT.load().lv.quest|0)*(1+eldVal(2));
/* 협행·호위에 보낼 수 없는 까닭. 장문인·호법·일꾼만 빼고 직책이 있어도 겸해서 간다 (사용자 12/31) */
function qbCan(q){const p=postOf(q);if(NOFIGHT[p])return NOFIGHT[p];if(q.deviation)return'주화입마';if(injLeft(q))return injWhy(q);if(DISC.head()===q)return'장문인';if(DISC.guardSlot(q))return'호법';
  const r=asgRole(q.id);return r?.t==='wk'?roleName(r):'';}
function qbStart(cid,ids){sectTick();const S=SECT.load(),B=qbData(S),D=DISC.load(),i=B.cards.findIndex(c=>c.id===cid),sl=qbSlots();
  const qs=ids.map(id=>D.list.find(q=>q.id===id));if(i<0||sl.used>=sl.run||!qs.length||qs.length>sl.team||new Set(ids).size!==ids.length||qs.some(q=>!q||qbCan(q)))return false;
  const k=B.cards[i].k;if(QB_DEF[k]?.solo&&qs.length>1)return false;if(!QB_DEF[k]||!qs.some(q=>qbFit(q,k)))return false;
  const run={cid,k,qs:ids.slice(),until:SNOW()+qbDur(k,qs)*1000,fail:qbFail(k,qs),rew:qbMul()};
  B.cards.splice(i,1);B.run.push(run);B.lastN=qs.length;B.back=B.back.filter(id=>!ids.includes(id));SECT.save();DISC.save();msHit('send');return true;}
/* 끝난 진행 칸 하나의 판정·보상. 실패는 보상 30% (부상은 2b) */
function qbClaim(run,rnd=Math.random){const S=SECT.load(),B=qbData(S),i=B.run.indexOf(run);if(i<0||SNOW()<run.until)return null;
  const D=DISC.load(),team=run.qs.map(id=>D.list.find(q=>q.id===id)).filter(Boolean),d=QB_DEF[run.k],ok=rnd()>=run.fail,gold=Math.round((d.gold[0]+rnd()*(d.gold[1]-d.gold[0]))*run.rew*(ok?1:.3)*perTeam(team,'gold','quest')),xp=Math.round(QUEST_XPH*d.dur/3600),out={ok,gold,geum:0,frag:0,msg:(ok?'성공! ':'실패… ')+'은자 +'+fmt(gold)};
  if(ok&&run.k==='bounty'){const n=2+((rnd()*3)|0);bagOf(S).mat.hy+=n;out.hy=n;out.msg+=' · 현철 +'+n;}
  if(ok&&run.k==='cult'&&rnd()<SAN_P){out.san=1;out.msg+=' · 백년삼왕 +1'+(bagGive({t:'cs',k:'sansam',x:0,n:1})==='mail'?' (행낭 가득 · 우편)':'');}
  if(ok&&run.k==='heart'&&team[0]){const q=team[0],L=PERSONALITIES.filter(k=>k!==q.personality);q.perNew=L[Math.floor(rnd()*L.length)];out.per=q.id;out.msg+=' · 새 성격 「'+q.perNew+'」';}
  if(!ok){for(const id of run.qs)injure(D.list.find(q=>q.id===id),'quest');out.msg+=' · 부상';}
  store.set('gh-gold',String(ACC.gold+gold));rlGold('quest',gold);
  if(ok&&d.frag&&rnd()<d.frag*perTeam(team,'frag','quest')){addScroll(1);out.frag=1;out.msg+=' · 비급 조각 +1';}
  for(const id of run.qs){const q=D.list.find(q=>q.id===id);if(q)discGain(q,xp);}out.msg+=' · 경험치 +'+fmt(xgain(xp));
  if(ok)S.fame=(S.fame|0)+3;B.run.splice(i,1);B.back=[...run.qs,...B.back.filter(id=>!run.qs.includes(id))].slice(0,12);SECT.save();DISC.save();return out;}
/* 모두 다시 보내기: 빈 진행 칸마다 실패율이 가장 낮은 카드, 방금 돌아온 제자 먼저, 인원은 직전과 같게. 장문인·호법·일꾼은 보내지 않는다 */
function qbAutoSend(){sectTick();let n=0;for(;;){const sl=qbSlots(),B=qbData(),D=DISC.load();if(sl.used>=sl.run)break;
    const back=q=>{const i=B.back.indexOf(q.id);return i<0?99:i;};
    const av=D.list.filter(q=>!qbCan(q)).sort((a,b)=>back(a)-back(b)||b.lv-a.lv||jl(b).sb-jl(a).sb);
    const size=Math.min(sl.team,B.lastN||1,av.length);if(!size)break;let best=null;
    for(const c of B.cards){if(!QB_DEF[c.k]||QB_DEF[c.k].solo)continue;const team=av.slice(0,size);if(!team.some(q=>qbFit(q,c.k))){const x=av.find(q=>qbFit(q,c.k));if(!x)continue;team[size-1]=x;}
      const f=qbFail(c.k,team);if(!best||f<best.f)best={f,c,team};}
    if(!best||!qbStart(best.c.id,best.team.map(q=>q.id)))break;n++;}return n;}
/* 시간이 흐른 만큼의 생산·수련 (hr 시간, 최대 48) */
function sectTick2(S,D,hr){
  trnSync();finishStudies(S);qbRefresh(S,SNOW());gMapTick(S);if(!(hr>0))return;
  if(S.lv.bank){const r=bankRate(),cap=r*PROD_H;if(S.cash<cap)S.cash=Math.min(cap,S.cash+r*hr);}   // 배치를 빼서 상한이 줄어도 쌓인 은자는 그대로
  const L=S.lv.train|0;if(L){const xp=lvv('train','xp',L)*prodMul('train'),pf=lvv('train','pf',L)/12*prodMul('train');
    for(const id of S.trn){const q=id!=null&&D.list.find(q=>q.id===id);if(!q||trnOff(q))continue;const B=trainBonus(q),ids=eqOpenIds(q),own=trainMul(q);
      q.pf=q.pf||{};for(const m of ids)q.pf[m]=(q.pf[m]||0)+pf*own*hr*(1+B.of(m))*pfMul(q,m);discGain(q,xp*own*hr);}}
  libTick(S,D,hr);prodTick(S,hr);}

/* 관련 자질 0~18 */
const abKey=b=>WORK[b]?WORK[b].ab:BDEF[b].ab,abOf=(q,b)=>abKey(b)?jl(q)[abKey(b)]:0;
/* 장원 당주는 열린 생산의 자질을 모두 본다 */
const chiefSum=(q,b)=>b==='bank'?openWorks().reduce((v,k)=>v+abOf(q,k),0):abOf(q,b);
/* 맞는 생활 재능(금테) */
const DANG_LIFE={inn:['baekrak'],bank:['geosang'],lib:['hakjae','muhak'],elix:['sinui','yeondan','yakseon'],arm:['jeryeon','singong']};
const WK_LIFE={bank:['sangjae'],herb:['yakcho','simmani'],mine:['jeryeon']};
const lifeFit=(q,a)=>a.t==='trn'?false:a.t==='wk'?(WK_LIFE[a.b]||[]).some(l=>hasLife(q,l)):a.t==='elder'?eldFit(q,a.i):hasLife(q,'myeongsa')||(DANG_LIFE[a.b]||[]).some(l=>hasLife(q,l));
/* 추천 순서 */
function asgRank(a){const D=DISC.load(),left=q=>{const v=pfLeft(q);return v===null?1e9:v;},
    key=q=>a.t==='trn'?[trainBonus(q).fv,-left(q),q.lv]:a.t==='elder'?[eldPower(q,a.i),q.lv]:[lifeFit(q,a)?1:0,a.t==='dang'?chiefSum(q,a.b):abOf(q,a.b),q.lv];
  return D.list.slice().sort((x,y)=>{const bx=asgCan(x,a)?1:0,by=asgCan(y,a)?1:0;if(bx!==by)return bx-by;const p=key(x),r=key(y);for(let i=0;i<p.length;i++)if(p[i]!==r[i])return r[i]-p[i];return 0;});}
/* 자동 배치: 빈 칸만 */
function asgAuto(list){let n=0;for(const a of list){if(asgGet(a)!=null)continue;
    const q=asgRank(a).find(q=>!asgCan(q,a)&&!(a.t==='elder'&&injLeft(q)));if(q&&asgSet(a,q.id))n++;}return n;}
/* 당주 효과: 관련 자질 1점당 2%, 상한 18점 36% (사용자 12/28 19:00) */
function dangQ(b){const id=SECT.load().dang[homeB(b)];return id==null?null:DISC.load().list.find(q=>q.id===id)||null;}
const statEff=v=>Math.min(JL_MAX,v)/10*DANG_MAX;
const officerEff=(q,b)=>q?statEff(abOf(q,b))*workMul(q,b):0;
/* 성격의 건물 효율. 배치된 사람만 고독함·인덕의 영향을 받는다. 인덕은 여러 명이어도 한 번만 적용한다. */
function buildingIds(b){const S=SECT.load();b=homeB(b);
  return [...new Set([S.dang[b],...(b==='bank'?WORKS.flatMap(k=>S.wk[k]||[]):[]),...(b==='train'?S.trn.filter(id=>{const q=DISC.load().list.find(q=>q.id===id);return q&&!trnOff(q);}):[])].filter(id=>id!=null))];}
function placeMul(q,b){const ids=buildingIds(b);if(!ids.includes(q.id))return 0;
  const aid=ids.some(id=>id!==q.id&&perOf(DISC.load().list.find(x=>x.id===id),'aid'))?PERSONALITY.인덕.aid:0;
  return aid+perOf(q,ids.length===1?'alone':'crowd');}
const workMul=(q,b)=>!q?1:1+perOf(q,'work')+placeMul(q,b);
const trainMul=q=>1+perOf(q,'train')+placeMul(q,'train');
// 장문인은 모든 건물에, 당주는 맡은 건물에 100% 적용한다.
function roleSum(b,value){
  const head=DISC.head(),chief=dangQ(b);
  return (head?value(head):0)+(chief&&chief!==head?value(chief):0);
}
const roleTalent=(b,key)=>roleSum(b,q=>hasLife(q,key)?1:0);
const dangEff=b=>roleSum(b,q=>officerEff(q,b));
const mentorBonus=b=>.1*roleTalent(b,'myeongsa');
// 명사는 비용·시간·생산에만 적용한다. 확률에는 dangEff만 사용한다.
// 시간은 (1 + 효율)로 나눈다. 빼는 식은 자질 18에서 0 아래로 내려간다 (사용자 12/28 19:00).
const workFactor=(b,plus=0)=>1/(1+dangEff(b)+mentorBonus(b)+plus);   // plus = 내전 장로(제작·연단)
/* 건물 주 수치에 곱할 값: 1 + 직책 자질 + 명사 + 해당 건물 전문 효과 */
/* 경세지재: 장문인이면 장원의 세 생산과 의사당 호위 +10% (사용자 12/27 19:55, 호위는 pyoGold) */
const GYE_UP=.1,gyeOn=()=>{const q=DISC.head();return!!q&&hasLife(q,'gyeongse');};

const prodMul=b=>1+dangEff(b)+mentorBonus(b)+(WORK[b]?(gyeOn()?GYE_UP:0)+eldVal(1):0)+(b==='bank'?.5*roleTalent(b,'geosang'):0);
/* 장문인 속성: 장착한 심법의 속성. 무속성이면 null. 같은 속성 심법을 쓰는 제자의 피해 +5% */
const simFamily=q=>{const f=q?.eq&&q.lv>=SLOT_LV.sim?qiFamily(q.eq.si):'none';return f==='none'?null:f;};
const headEl=()=>simFamily(DISC.head());
/* 떠난 사람·없는 사람의 자리 비우기 (옛 화면에서 내보낸 경우 포함) */
function asgClean(){eqwCheck();const S=SECT.load(),D=DISC.load(),gone=id=>{const q=D.list.find(q=>q.id===id);return!q||!!seatOff(q);};let ch=false;
  for(const b in S.dang)if(!DANG_B.includes(b)||gone(S.dang[b])){delete S.dang[b];ch=true;}
  if(S.lv.elder&&eldData(S).some((id,i)=>id!=null&&i>=eldN(S))){S.elder=S.elder.map((id,i)=>i<eldN(S)?id:null);eldMirror();ch=true;}
  for(const b in S.wk)S.wk[b].forEach((id,i)=>{if(id!=null&&(!WORK[b]||i>=slotsOf(b,'wk',workLv(b))||gone(id))){S.wk[b][i]=null;ch=true;}});if(ch)SECT.save();}

/* ---------- 객잔: 일반 모집 확률·비용 (PLAN §3-2) ---------- */
/* [범재,수재,기재,천재] %. 당주 심성(최대 ×1.2)·백락(×1.3)은 기재·천재에 곱하고 늘어난 만큼 범재에서 뺀다 */
function rcRates(L){L=Math.max(1,L|0);const w=[0,1,2,3].map(i=>lvv('inn','r'+i,L));const up=m=>{const rare=w[2]+w[3];if(!rare)return;const add=Math.min(w[0],rare*(m-1));w[2]*=1+add/rare;w[3]*=1+add/rare;w[0]-=add;};
  up(1+dangEff('inn'));up(1+.3*roleTalent('inn','baekrak'));return w;}
/* 금자 모집의 천고기재 %: 객잔 Lv1 0.5 → Lv30 2.0 직선 보간 × 당주 심성(최대 ×1.2). 백락은 곱하지 않는다 (ANSWERS 12/27 14:22) */
const GODK_P=[.5,2];
const rcGodkBase=L=>GODK_P[0]+(GODK_P[1]-GODK_P[0])*(Math.min(BMAX,Math.max(1,L|0))-1)/(BMAX-1);
/* 테스트 서버만 50% 고정, 레벨·당주 보정 없음 (사용자 12/27 22:44). 실서버는 위 규칙 그대로 */
const DEV_GODK=50;
const rcGodk=L=>GH_DEV?DEV_GODK:rcGodkBase(L)*(1+dangEff('inn'));
/* 금자 모집 [범재,수재,기재,천재,천고기재] %. 천고기재는 천재에서 뺀다 */
const rcPaidRates=L=>{const g=rcGodk(L);if(GH_DEV)return[...RC_RATE.p.map(v=>v*(100-g)/100),g];const w=RC_RATE.p.slice();w[3]-=g;return[...w,g];};
/* 일반 모집 은자: 직책별 오성 및 명사 반영 */
function rcCost(){const e=roleSum('inn',q=>statEff(jl(q).os)*workMul(q,'inn'))+mentorBonus('inn');return Math.round(lvv('inn','cost',Math.max(1,SECT.load().lv.inn|0))/(1+e));}
const pct=v=>Math.round(v*10)/10,pct2=v=>Math.round(v*100)/100;

/* 건물 10곳(관문은 강호 지도 2단계 2027-01-01. 표국은 의사당 호위로, 폐관동은 연무장으로, 전장·약전·철광은 장원으로, 초빙관·제자원은 객잔으로 통합, 사용자 12/31). grp = 비용 묶음, old = 옛 저장 키, ab = 당주 관련 자질 */
const BKEYS=['main','inn','train','lib','quest','bank','elix','arm','elder','gate'];
const OLDB=['main','lib','train','inn','bank','quest'];
/* 당주가 있는 건물. 배치는 장문전·문원 「임명」 탭에서만 한다 */
const DANG_B=BKEYS.filter(k=>!['main','quest','elder','gate'].includes(k));
const BDEF={main:{n:'장문전',grp:'main',ab:null},inn:{n:'객잔',grp:'lodge',ab:'ss'},train:{n:'연무장',grp:'yuk',ab:'os'},
  lib:{n:'장경각',grp:'yuk',ab:'os'},quest:{n:'의사당',grp:'saeng',ab:'sb'},bank:{n:'장원',grp:'estate',ab:'os'},
  elix:{n:'의약당',grp:'saeng',ab:'os'},arm:{n:'철방',grp:'saeng',ab:'gn'},elder:{n:'장로원',grp:'elder',ab:'ss'},gate:{n:'관문',grp:'saeng',ab:null}};

/* 장원의 세 생산: 여는 장원 레벨과 관련 자질. 생산량 표(LV_ANCH)·일꾼(S.wk)·쌓임은 이 키를 그대로 쓰고 레벨은 장원 하나로 읽는다 */
const WORK={bank:{n:'은자',ab:'os',open:1},herb:{n:'약초',ab:'ch',open:6},mine:{n:'철광',ab:'gn',open:12}},WORKS=Object.keys(WORK);
const homeB=b=>WORK[b]?'bank':b,workLv=b=>{const L=SECT.load().lv.bank|0;return L>=WORK[b].open?L:0;},openWorks=()=>WORKS.filter(k=>workLv(k));

/* 구간: Lv1~9 = 1, 10~19 = 2, 20~ = 3. 옛 저장의 1·2·3 은 새 Lv1·10·20 */
const tierOf=L=>L>=20?3:L>=10?2:L>=1?1:0;
const TIER_START=[0,1,10,20];
/* 주 수치 [Lv1, Lv10, Lv20, Lv30] (PLAN §3). 사이 레벨은 직선 보간 */
/* 제작·영단 확률의 기준 레벨 값(1·10·20·30). fail = 실패, n = 일반제작·영단 중급, s = 특수제작 중급, root = 백년삼왕 영단 중급. 나머지가 하급이라 합은 늘 100% (사용자 12/31) */
const LV_ANCH={craft:{fail:[.3,.2,.1,0],n:[0,.1,.2,.3],s:[.2,.4,.65,.9],root:[.4,.5,.6,.7]},inn:{cost:[1000,800,600,500],r0:[60,50,40,35],r1:[30,35,38,38],r2:[9,13,18,22],r3:[1,2,4,5]},train:{xp:[300,450,600,750],pf:[1,1.25,1.5,1.75],cut:[0,.15,.3,.4],brk:[0,.05,.1,.15]},lib:{frag:[.25,.35,.5,.6]},bank:{gold:[300,1600,5000,10000]},elix:{inj:[60,45,30,20],cut:[0,.1,.2,.3]},quest:{rew:[1,1.09,1.19,1.29]},mine:{ore:[2,5,10,15],hy:[0,0,1,2]},herb:{herb:[2,5,10,15]},arm:{cut:[0,.1,.2,.3]}};
const SLOTS={train:{trn:[2,3,4,5],run:[1,2,2,3]},bank:{wk:[1,1,1]},quest:{run:[2,2,3],team:[1,2,2]},lib:{job:[1,2,2,3]},mine:{wk:[1,1,1]},herb:{wk:[1,1,1]},arm:{slot:[1,2,3]},elder:{seat:[1,2,3]},gate:{seat:[1,2,3]},elix:{pots:[1,2,3]}};
/* {fail,low,mid}. safe = 실패 없음(그만큼 하급). 두 번 연속 실패하면 다음은 safe */
const CRAFT_SAFE=2;
function craftOdds(kind,L,up,safe){if(L<1)return{fail:0,low:1,mid:0};const fail=safe||kind==='root'?0:lvv('craft','fail',L),mid=Math.min(1-fail,lvv('craft',kind,L)+(up||0));return{fail,low:1-fail-mid,mid};}
const craftRoll=(o,r)=>r<o.fail?-1:r<o.fail+o.mid?1:0;   // -1 실패, 0 하급, 1 중급
const craftPct=o=>{const f=Math.round(o.fail*100),m=Math.round(o.mid*100);return{fail:f,mid:m,low:100-f-m};};
function lvv(k,name,L){const a=LV_ANCH[k][name];if(L<1)return 0;L=Math.min(BMAX,L);const x=[1,10,20,30];let i=0;while(i<2&&L>x[i+1])i++;return a[i]+(a[i+1]-a[i])*(L-x[i])/(x[i+1]-x[i]);}
// 값이 4개인 칸은 마지막 값을 Lv30에 연다
const slotsOf=(k,name,L)=>{const a=SLOTS[k][name];return L<1?0:L>=BMAX&&a.length>3?a[3]:a[tierOf(L)-1];};
/* i번째 칸이 열리는 레벨 */
const seatLv=(k,name,i)=>[1,10,20,BMAX].find(L=>slotsOf(k,name,L)>i);

/* 비용·시간·해금 */
function bdCost(k,L){let c=BBASE[BDEF[k].grp]*Math.pow(BCOST_G,L-1)*(BSPIKE[L]||1);return Math.round(c);}
/* 공사 시간(초). 건축명장이 장문인이면 −30% (PLAN §3). 공사를 시작할 때 정해지고, 남은 시간·가속 금자는 그 끝 시각에서 계산한다 */
const BUILD_CUT=0.3;
const bdCut=()=>{const q=DISC.head();return q&&hasLife(q,'geonchuk')?BUILD_CUT:0;};
const bdTime=(k,L)=>Math.round(L*L*60*(k==='main'?1.5:1)*(1-bdCut()));
const unlockLv=k=>+Object.keys(BUNLOCK2).find(l=>BUNLOCK2[l].includes(k))||1;
function bdLock(k){if(k==='main')return'';const need=unlockLv(k),main=SECT.load().lv.main|0;return main<need?BDEF.main.n+' Lv'+need:'';}
/* 화면에 보이는 건물: 2a 숨김이 아니고, 지었거나 장문전 레벨이 열림 레벨에 닿은 곳 */
const bShown=k=>!HIDE_2A.includes(k)&&((SECT.load().lv[k]|0)>0||!bdLock(k));
/* 승급 상태. st = busy(공사 중) · max · main(장문전 부족) · par(동시 공사 가득) · gold(은자 부족) · ok */
function bState(k){const S=SECT.load(),lv=S.lv[k]|0,u=S.ups.find(u=>u.k===k),nx=lv+1,main=S.lv.main|0;
  if(u)return{st:'busy',lv,nx:u.to,until:u.until,geum:RUSH_GEUM((u.until-SNOW())/1000)};
  if(lv>=BMAX)return{st:'max',lv};
  const o={lv,nx,cost:bdCost(k,nx),sec:bdTime(k,nx)};
  o.st=k!=='main'&&nx>main?'main':S.ups.length>=BUILD_PAR(main)?'par':ACC.gold<o.cost?'gold':'ok';return o;}
function bStart(k){const t=bState(k);if(t.st!=='ok'||!bShown(k))return false;const S=SECT.load();
  store.set('gh-gold',String(ACC.gold-t.cost));rlGold('bld',-t.cost);S.ups.push({k,to:t.nx,until:SNOW()+t.sec*1000});sectMirror(S);SECT.save();return true;}
/* 가속: 남은 1시간당 금자 2(올림), 1분 미만 무료 */
function bRush(k){const S=SECT.load(),u=S.ups.find(u=>u.k===k);if(!u)return false;const g=RUSH_GEUM((u.until-SNOW())/1000);if(ACC.geum<g)return false;
  if(g)store.set('gh-geum',String(ACC.geum-g));u.until=SNOW();sectTick();return true;}
/* 폐관·협행 즉시 완료: 건설 가속과 같은 값. o = until 을 가진 진행 칸(옛 저장은 q.mis). 끝난 상태로만 바꾸고 보상·실패 판정은 받을 때 그대로 한다 */
const rushCost=o=>RUSH_GEUM((o.until-SNOW())/1000);
function workRush(o){if(!o||SNOW()>=o.until)return false;const g=rushCost(o);if(ACC.geum<g)return false;
  if(g)store.set('gh-geum',String(ACC.geum-g));o.until=SNOW();SECT.save();DISC.save();return true;}
/* 이미 열렸거나 쓰던 건물은 안내 카드를 띄우지 않는다 */
function unlockSeen(S){const main=S.lv.main|0;for(const k of BKEYS)if(unlockLv(k)<=main||(S.lv[k]|0)>0)S.seen[k]=1;S.seen.par=BUILD_PAR(main);}
/* 남은 시간은 단위를 붙여 쓴다: 「1시간 40분」「50초」 */
function durTxt(sec){sec=Math.max(0,Math.ceil(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
  if(h)return h+'시간'+(m?' '+m+'분':'');if(m)return m+'분'+(s?' '+s+'초':'');return s+'초';}

/* ---------- 저장 변환 (gh-sect2) ---------- */
const sectBak=k=>'gh-bak2-'+k+'-'+(store.get('gh-acct')||'local');
function bakOnce(name,key){const raw=store.get(key);if(raw!=null&&store.get(sectBak(name))==null)store.set(sectBak(name),raw);}
/* 옛 전장·약전·철광 → 장원: 가장 높은 레벨(공사 중이던 약전·철광은 완료로 본다)과 당주를 이어받는다. 일꾼·쌓인 재료는 키가 같아 그대로다 */
function estateMerge(S){const L=S.lv;if(L.herb==null&&L.mine==null)return;const up=(S.ups||[]).filter(u=>u.k==='herb'||u.k==='mine').map(u=>u.to);
  L.bank=Math.max(L.bank|0,L.herb|0,L.mine|0,...up);delete L.herb;delete L.mine;S.ups=(S.ups||[]).filter(u=>u.k!=='bank'||u.to>L.bank);
  const d=S.dang||{};if(d.bank==null){const id=d.herb??d.mine;if(id!=null)d.bank=id;}delete d.herb;delete d.mine;if(S.b)S.b.bank=tierOf(L.bank);}
/* 옛 초빙관·제자원 → 객잔: 둘 중 높은 레벨(공사 중이던 제자원은 완료로 본다). 모집 상태와 정원 하한(capMin)은 그대로다 */
function innMerge(S){const L=S.lv;if(L.dorm==null)return;const up=(S.ups||[]).filter(u=>u.k==='dorm');for(const u of up)if(u.cap)capKeep(S,u.cap);
  L.inn=Math.max(L.inn|0,L.dorm|0,...up.map(u=>u.to));delete L.dorm;S.ups=(S.ups||[]).filter(u=>u.k!=='inn'||u.to>L.inn);if(S.b){S.b.inn=tierOf(L.inn);S.b.dorm=0;}}
function sectDefaults(S){S.lv=S.lv||{};estateMerge(S);innMerge(S);for(const k of BKEYS)S.lv[k]=S.lv[k]|0;S.ups=(S.ups||[]).filter(u=>BDEF[u.k]);S.name=S.name||'';S.wpn=S.wpn||null;S.wpnAt=S.wpnAt||0;S.founded=S.founded||0;S.fame=S.fame|0;S.free=S.free|0;S.capMin=S.capMin|0;
  S.dang=S.dang||{};S.trn=S.trn||[];while(S.trn.length<5)S.trn.push(null);S.wk=S.wk||{};
  // 장문전 담당자는 DISC.head()만 참조한다. 부관·교관은 없앴다 (사용자 12/31).
  delete S.dang.main;delete S.deputy;delete S.kyo;
  S.seen=S.seen||{};bagInit(S);}
/* 1단계 정원(10 + 옛 숙소 Lv×2). 새 식보다 크면 그 값을 정원 하한(capMin)으로 남겨 정원이 줄지 않게 한다 */
const oldCap=b=>10+2*Math.min(3,b|0);
function capKeep(S,b){if(oldCap(b)>Math.max(S.capMin|0,dormCap(TIER_START[Math.min(3,b|0)])))S.capMin=oldCap(b);}
/* 옛 화면용 거울: b = 구간 1~3, up = 옛 화면이 끝내도 결과가 같은 공사 하나(구간이 바뀌는 승급)만.
   구간 안 승급(예: 12→13)을 거울에 넣으면 옛 화면이 끝낼 때 b 가 올라 Lv20 으로 뛰므로 넣지 않는다. */
function sectMirror(S){for(const k of OLDB)S.b[k]=tierOf(S.lv[k]);
  const u=S.ups.find(u=>OLDB.includes(u.k)&&(u.old||tierOf(u.to)>tierOf(S.lv[u.k])));S.up=u?{k:u.k,until:u.until}:null;}
/* 옛 클라이언트가 고친 b·up 을 새 값에 반영한 뒤 거울을 다시 만든다 */
function sectSync(S){
  for(const k of OLDB){const b=Math.min(3,S.b[k]|0);if(tierOf(S.lv[k])<b){S.lv[k]=TIER_START[b];S.ups=S.ups.filter(u=>u.k!==k);}}
  if(S.up&&OLDB.includes(S.up.k)){const e=S.ups.find(u=>u.k===S.up.k),t=tierOf(S.lv[S.up.k]);
    if(e){if(S.up.until<e.until)e.until=S.up.until;}                                   // 옛 화면의 즉시 완료
    else if(t<3)S.ups.push({k:S.up.k,to:TIER_START[t+1],until:S.up.until,old:1});}       // 옛 화면에서 시작한 공사
  sectMirror(S);}
/* 끝난 공사 반영. 끝난 건물 키 목록 */
function bFinish(S,now){const done=S.ups.filter(u=>now>=u.until);if(!done.length)return[];S.ups=S.ups.filter(u=>now<u.until);
  for(const u of done){S.lv[u.k]=Math.max(S.lv[u.k],u.to);}sectMirror(S);return done.map(u=>u.k);}
function sectMig3(S){
  if(S.ver===3){const before=JSON.stringify(S);sectDefaults(S);sectSync(S);if(JSON.stringify(S)!==before)SECT.save();return;}
  const src=JSON.stringify(S);
  try{bakOnce('sect2','gh-sect2');bakOnce('mg2','gh-mg2');
    const N=JSON.parse(src);N.lv={};for(const k of OLDB)N.lv[k]=TIER_START[Math.min(3,N.b[k]|0)];
    N.ups=N.up&&OLDB.includes(N.up.k)?[{k:N.up.k,to:TIER_START[Math.min(3,(N.b[N.up.k]|0)+1)],until:N.up.until}]:[];
    {const b=Math.min(3,(N.b.dorm|0)+(N.up&&N.up.k==='dorm'?1:0));N.lv.dorm=TIER_START[b];if(N.up&&N.up.k==='dorm')N.up=null;N.b.dorm=b;}   // 옛 숙소는 innMerge 가 객잔으로 옮긴다
    sectDefaults(N);capKeep(N,N.b.dorm);unlockSeen(N);N.ver=3;sectMirror(N);Object.assign(S,N);SECT.save();}
  catch(e){console.error(e);window.__mig3Err=1;const o=JSON.parse(src);for(const k in S)delete S[k];Object.assign(S,o);}}

/* ---------- 저장 변환 (gh-mg2 제자). ver 는 2 그대로, 표시는 s2 ---------- */
const rollJl=(apt,rnd=Math.random)=>{const [a,b]=APT_RANGE[apt]||APT_RANGE.beom,o={};for(const k of ['gn','ch','sb','ng','os','ss'])o[k]=a+Math.floor(rnd()*(b-a+1));return o;};
function discMig2c(d){if(d.s2b)return;for(const q of d.list){const r=q.lv>=20?2:q.lv>=10?1:0;q.rlm=Math.max(q.rlm|0,r);}d.s2b=1;DISC.save();}
function discMig2b(d){if(d.s2)return;
  for(const q of d.list){if(!q.jl&&(q.apt==='su'||q.apt==='gi'||q.apt==='cheon'))q.jl=rollJl(q.apt);
    q.tal=q.tal||null;q.life=q.life||null;q.inj=q.inj||0;q.bk=q.bk||0;q.pc=q.pc|0;q.eqp=q.eqp||{w:null,a:null,c:null};
    if(q.rlm==null)q.rlm=q.lv>=20?2:q.lv>=10?1:0;}   // 지금 레벨 경지까지는 돌파한 것으로 본다(PLAN §2-7)
  d.s2=1;DISC.save();}

/* 되돌리기 (테스트 훅 전용) */
function ghRestore2(){let n=0;for(const [name,key] of [['sect2','gh-sect2'],['mg2','gh-mg2']]){const raw=store.get(sectBak(name));if(raw!=null){store.set(key,raw);n++;}}SECT.d=null;DISC.d=null;return n;}
