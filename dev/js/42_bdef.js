/* ---------- 2단계: 건물 정의·상수·저장 변환(gh-sect2 ver 3) ----------
   로드 때는 아무것도 실행하지 않는다(정의만). 35_mig 바로 뒤에 둔다: 41_lobby 가 로드 중에 SECT.load·DISC.load 를 부르기 때문. */
/* 상수 (DESIGN §R4 · ECONOMY §9) */
const BCOST_G=1.15,BSPIKE={10:3,20:3},BMAX=30;
const BBASE={main:5000,yuk:1000,saeng:2000,elder:6000};
const BUNLOCK2={1:['inn','dorm','train'],2:['bank'],3:['lib'],5:['cave'],6:['herb'],7:['elix'],8:['quest'],12:['mine'],14:['arm'],20:['elder']};
const HIDE_2A=[];   // 기능이 2b 에 오는 건물: 2a 에서는 숨긴다(17:48)
const BUILD_PAR=L=>Math.min(7,1+Math.floor((L|0)/5));
const RUSH_GEUM=sec=>sec<60?0:Math.ceil(sec/3600)*2;
/* 문파 정원: 기본 10명 + 제자원 1레벨마다 1명, Lv30 에 40명 (사용자 12/27 18:34) */
const DORM_BASE=10,dormCap=L=>DORM_BASE+Math.max(0,Math.min(BMAX,L|0));
const DNEED_LO=0.5,DANG_MAX=0.2,FIRST_RC=3;
const APT_RANGE={dun:[1,4],beom:[2,5],su:[3,6],gi:[4,7],cheon:[5,8],godk:[8,10]};
const APT_PF={dun:-0.2,beom:0,su:0.1,gi:0.2,cheon:0.35,godk:1};

/* ---------- 특성: 선천(특수 체질 15, 모집 때만) + 재능(생활 재능 17, 모집 최대 2 · 전수로 최대 3) (PLAN §2-2) ----------
   fx 는 지금 게임에 있는 수치만. all·yang·yin·metal·sword·dagger·oheng = 판 밖 합, take = 받는 피해 배율, psn = 중독 피해, pf·pfSword·pfDagger = 숙련 획득 */
const TAL_R=['영웅','전설','신화','초월'];
const tl=(n,r,d,fx)=>({n,r,d,fx});
const TAL_DEF={sunyang:tl('순양지체',0,'양 속성 심법 장착 시 피해 +15%',{yang:.15}),hyeoneum:tl('현음지체',0,'음 속성 심법 장착 시 피해 +15%',{yin:.15}),
  geumgang:tl('금강지체',1,'받는 피해 −15%',{take:.85}),mandok:tl('만독불침',1,'중독 피해 +20% · 중독 면역은 중독을 쓰는 적이 나올 때 적용',{psn:.2}),noeryeong:tl('뇌령지체',1,'금 속성 심법 장착 시 피해 +25%',{metal:.25}),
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
const LIFE_INFO={baekrak:['초빙관 당주','모집에서 기재·천재가 나올 확률 1.3배'],myeongsa:['건물 운영','기본 효율 +10% (확률 제외)'],muhak:['장경각 담당자·연구생','연구 시간 33% 줄임'],
  cheonri:['협의당 당주','마교 잠입·현상수배 임무가 2배 자주 나옴'],sangjae:['전장 일꾼','은자 +35% (보통 일꾼 +10%)'],geosang:['전장 당주','은자가 50% 더 쌓임'],pyosa:['협의당 호위 (보낸 제자)','호위 은자 +10%'],
  yakcho:['약전 일꾼','약초 +30% (보통 일꾼 +10%)'],simmani:['약전 일꾼','일한 시간 1시간마다 백년삼왕 5% 판정'],yeondan:['의약당 일꾼','극품 확률 +10%p'],yakseon:['의약당 장문인·당주·부관','연단 결과 1개 더 (부관은 50% 확률)'],
  sinui:['의약당 일꾼','새로 입는 부상 시간 50% 줄임'],jeryeon:['철광·병기방 일꾼','철광: 현철 +50% · 병기방: 제작 시간 25% 줄임'],singong:['병기방 일꾼','제작할 때 10% 확률로 한 등급 위'],
  geonchuk:['장문인','공사 시간 30% 줄임'],hakjae:['장경각 연구생·당주','조각 연구를 하면 그 제자의 비급 조각 +30% · 당주이면 장경각 전체 조각 +10%'],gyeongse:['장문인','전장·철광·약전 생산과 호위 은자 +10%']};
const combatNames={
  sword1:'검술소질',sword2:'검재',sword3:'검신',dagger1:'암기소질',dagger2:'암기기재',dagger3:'암기종사',
  instinct:'육감',sharp:'예리함',vital:'급소간파',swift:'신속',light:'경쾌',stout:'강인',
  iron:'철혈',resolve:'불굴',spirit:'기세충천',veteran:'백전노장',fury:'전투본능',calm:'침착'
};
Object.assign(LIFE_DEF,combatNames);
for(const k of Object.keys(combatNames)){
  const line=TAL_LINES[talFamily(k)];
  LIFE_INFO[k]=[line?'성장형':'고정형',(line?line.map(id=>LIFE_DEF[id]).join(' → ')+' · ':'')+'전투 효과 (임시)'];
}
const recruitTalents=Object.keys(LIFE_DEF).filter(k=>{
  const line=TAL_LINES[talFamily(k)];
  return !line||line[0]===k;
});
/* 선천 특성·재능 설명 창: 어디서 눌러도 같은 창 (그 화면 위에) */
const traitText=(kind,k)=>kind==='born'?TAL_DEF[k].n+' ('+TAL_R[TAL_DEF[k].r]+') · '+TAL_DEF[k].d+(TAL_OFF.includes(k)?' · 준비 중(목 속성 심법과 함께 적용)':''):LIFE_DEF[k]+' (재능) · 적용: '+LIFE_INFO[k][0]+' · '+LIFE_INFO[k][1];
const traitShow=(kind,k,from)=>mwAsk(traitText(kind,k),null,from.closest('.screen'));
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
function asgDrop(id,S=SECT.load()){for(const b in S.deputy)if(S.deputy[b]===id)delete S.deputy[b];if(S.elder&&S.elder.includes(id)){S.elder=S.elder.map(x=>x===id?null:x);eldMirror();}if(S.lib2)S.lib2=S.lib2.map(e=>e&&e.q===id?null:e);if(S.pyo){for(const r of S.pyo)r.qs=r.qs.filter(x=>x!==id);S.pyo=S.pyo.filter(r=>r.qs.length);}if(S.cave2)S.cave2=S.cave2.filter(c=>c.q!==id);const clr=a=>{for(let i=0;i<a.length;i++)if(a[i]===id)a[i]=null;};for(const k in S.dang)if(S.dang[k]===id)delete S.dang[k];
  if(S.qb){for(const r of S.qb.run)r.qs=r.qs.filter(x=>x!==id);S.qb.run=S.qb.run.filter(r=>r.qs.length);}
  for(const k in S.kyo)for(const c of S.kyo[k])if(c&&c.q===id)S.kyo[k][S.kyo[k].indexOf(c)]=null;clr(S.trn);for(const k in S.wk)clr(S.wk[k]);}

/* ---------- 당주·교관 배치 (PLAN §2-5). 주소: {t:'dang',b} | {t:'kyo',b,i,f} ---------- */
const KYO_F={sword:'검',dagger:'암기',sin:'신공'};   // 지금 무공이 있는 분야만 (신공 = 외공·심법·경공)
const fieldOf=id=>CS_DEF[id]?CS_DEF[id].w:'sin';
const kyoN=b=>{const L=SECT.load().lv[b]|0;return L<1?0:b==='train'?slotsOf('train','kyo',L):1;};
const sameAddr=(a,b)=>a.t===b.t&&a.b===b.b&&(a.t==='dang'||a.i===b.i);
/* 칸 주소: 당주 dang · 교관 kyo · 일꾼 {t:'wk',b,i} · 연무장 수련생 {t:'trn',b:'train',i} */
function asgGet(a){const S=SECT.load();if(a.t==='dep')return S.deputy?.[a.b]??null;if(a.t==='lib'){const e=libData(S)[a.i];return e?e.q:null;}if(a.t==='elder')return eldData(S)[a.i]??null;if(a.t==='dang')return S.dang[a.b]??null;if(a.t==='trn')return S.trn[a.i]??null;if(a.t==='wk')return(S.wk[a.b]||[])[a.i]??null;const c=S.kyo[a.b]&&S.kyo[a.b][a.i];return c?c.q:null;}
/* 이 제자가 맡은 당주·교관 자리 (없으면 null) */
function asgRole(id){const S=SECT.load();for(const b in S.deputy)if(S.deputy[b]===id)return{t:'dep',b};{const i=(S.elder||[]).indexOf(id);if(i>=0)return{t:'elder',b:'elder',i};}for(const b in S.dang)if(S.dang[b]===id)return{t:'dang',b};for(const b in S.kyo){const i=S.kyo[b].findIndex(c=>c&&c.q===id);if(i>=0)return{t:'kyo',b,i,f:S.kyo[b][i].f};}for(const b in S.wk){const i=S.wk[b].indexOf(id);if(i>=0)return{t:'wk',b,i};}return null;}
/* 당주·교관만: 파견(협행·폐관)은 일꾼이면 자리에서 빠지고 갈 수 있다 */
const asgBoss=id=>{const r=asgRole(id);return r&&r.t!=='wk'?r:null;};
const roleName=r=>r?r.t==='elder'?'장로':BDEF[r.b].n+(r.t==='dep'?' 부관':r.t==='dang'?' 당주':r.t==='kyo'?' 교관':' 일꾼'):'';   // 장로도 당주처럼 파견 불가
/* 배치할 수 없는 까닭. '' = 가능 */
function asgCan(q,a){
  if(a.t==="wk"&&(!SLOTS[a.b]?.wk||!Number.isInteger(a.i)||a.i<0||a.i>=slotsOf(a.b,"wk",SECT.load().lv[a.b])))return "일꾼 칸 잠김";
  if(a.t==='kyo'&&(a.b!=='train'||a.i!==0))return'교관은 연무장 한 자리입니다';
  if(a.t==='trn'&&!(a.i>=0&&a.i<slotsOf('train','trn',SECT.load().lv.train)))return'수련 칸 잠김';
  if(['dep','dang'].includes(a.t)&&(['main','dorm','elder'].includes(a.b)||a.t==='dep'&&a.b==='train'))return'배치 없음';if(a.t==='trn'){if(NOFIGHT[postOf(q)])return NOFIGHT[postOf(q)];if(injLeft(q))return injWhy(q);const i=SECT.load().trn.indexOf(q.id);return i>=0&&i!==a.i?'수련 중':'';}
  if(a.t==='lib'){if(NOFIGHT[postOf(q)])return NOFIGHT[postOf(q)];const r=asgRole(q.id);if(r)return roleName(r);const i=libData().findIndex(e=>e&&e.q===q.id);return i>=0&&i!==a.i?'연구 중':'';}   // 장문인·호법·부상자도 연구할 수 있다
  if(DISC.head()===q)return'장문인';if(DISC.guardSlot(q))return'호법';if(NOFIGHT[postOf(q)])return NOFIGHT[postOf(q)];if(q.post==='lib')return'장경각 연구 중';
  const r=asgRole(q.id);if(r&&!sameAddr(r,a))return roleName(r);
  if(a.t==='elder'&&q.lv<ELD_LV)return'Lv'+ELD_LV+' 필요';
  if(a.t==='elder'&&rlmOf(q)<perOf(q,'elderRank'))return '야심가 · 절정 이상 필요';
  if(a.t==='kyo'&&SECT.load().kyo[a.b].some((c,i)=>c&&i!==a.i&&c.f===a.f&&c.q!==q.id))return'같은 분야 교관 있음';return'';}
function asgSet(a,id){sectTick();const S=SECT.load(),D=DISC.load();   // 배치를 바꾸기 전 시간은 옛 배치로 계산한다
  const q=id==null?null:D.list.find(q=>q.id===id);if(id!=null&&(!q||asgCan(q,a)))return false;
  if(a.t==='dep'){S.deputy=S.deputy||{};if(q)S.deputy[a.b]=id;else delete S.deputy[a.b];}
  else if(a.t==='dang'){if(q)S.dang[a.b]=id;else delete S.dang[a.b];}
  else if(a.t==='kyo')S.kyo[a.b][a.i]=q?{q:id,f:a.f}:null;
  else if(a.t==='wk'){const w=S.wk[a.b]||(S.wk[a.b]=[]);while(w.length<=a.i)w.push(null);w[a.i]=q?id:null;}
  else if(a.t==='lib')libSet(a.i,q?id:null);
  else if(a.t==='elder')eldSet(a.i,q?id:null);
  else{const old=D.list.find(x=>x.id===S.trn[a.i]);if(old&&old!==q&&old.post==='train')old.post=null;
    if(q){const j=S.trn.indexOf(id);if(j>=0)S.trn[j]=null;if(!libOf(id))q.post='train';}S.trn[a.i]=q?id:null;DISC.save();}   // post='train' 은 옛 화면용 거울
  SECT.save();return true;}
/* 연무장 칸 표와 post='train' 맞추기. 한쪽만 고친 옛 화면·변환 전 저장도 여기서 흡수한다 */
function trnSync(){libSync();const S=SECT.load(),D=DISC.load(),n=slotsOf('train','trn',S.lv.train|0),seen=new Set();let ch=false;
  for(let i=0;i<S.trn.length;i++){const id=S.trn[i];if(id==null)continue;const q=D.list.find(q=>q.id===id);if(!q||!(q.post==='train'||(q.post==='lib'&&libOf(id)))||i>=n||seen.has(id)){S.trn[i]=null;ch=true;}else seen.add(id);}
  for(const q of D.list){if(q.post!=='train'||seen.has(q.id))continue;let i=0;while(i<n&&S.trn[i]!=null)i++;if(i<n){S.trn[i]=q.id;seen.add(q.id);}else q.post=null;ch=true;}
  if(ch){SECT.save();DISC.save();}}
/* 연무장 교관 (PLAN §3-4): 기본 = 오성/10 × 20% (가장 높은 1명) + 분야 = 그 분야 숙련 B +20 · A +35 · S +50%. 명사 ×1.3, 합 최대 +70% */
const KYO_RANK=[0,0,.2,.35,.5],KYO_MAX=.7;
function trainKyo(){const S=SECT.load(),D=DISC.load();return S.kyo.train.slice(0,kyoN('train')).filter(Boolean).map(c=>({f:c.f,q:D.list.find(q=>q.id===c.q)})).filter(c=>c.q);}
function trainBonus(t){
  const list=trainKyo();
  const learn=1+perOf(t,'learn');
  const base=learn*Math.max(0,...list.map(c=>.5*officerEff(c.q,'train')+(hasLife(c.q,'myeongsa')?.05:0)));
  const of=id=>Math.min(KYO_MAX*learn,base+learn*Math.max(0,...list.filter(c=>c.f===fieldOf(id)).map(c=>KYO_RANK[pfRank(c.q,id)])));
  const ids=t?eqOpenIds(t):[],best=ids.sort((a,b)=>of(b)-of(a))[0];
  return {base,of,f:best&&of(best)>base?fieldOf(best):null,fv:best?of(best)-base:0};
}
/* 다음 숙련까지 가장 적게 남은 판 수 (장착 무공 중). 모두 S 면 null */
function pfLeft(q){const t=PF_TIER[q.apt||'beom'];let m=null;for(const id of eqOpenIds(q)){const r=pfRank(q,id);if(r>=4)continue;const v=t[r]-((q.pf&&q.pf[id])||0);if(m===null||v<m)m=v;}return m;}
/* 전장 시간당 은자: 일꾼 1명 +10%, 상재 일꾼 +25%, 당주·거상·장문인은 prodMul */
const wkList=b=>(SECT.load().wk[b]||[]).slice(0,SLOTS[b].wk?slotsOf(b,'wk',SECT.load().lv[b]|0):0).map(id=>id==null?null:DISC.load().list.find(q=>q.id===id)).filter(Boolean);
function bankRate(){const L=SECT.load().lv.bank|0;if(!L)return 0;const w=wkList('bank');return lvv('bank','gold',L)*(prodMul('bank')+w.reduce((v,q)=>v+workMul(q,'bank')*(.1+(hasLife(q,'sangjae')?.25:0)),0));}
/* ---------- 협의당 (PLAN §3-7). 진짜 값은 SECT.d.qb, 떠난 제자의 post 는 비워 둔다(옛 화면 거울) ---------- */
const QB_DEF={bandit:{n:'산적 소탕',dur:1800,need:1,gold:[700,700],fail:0,w:40},horse:{n:'마적 토벌',dur:7200,need:8,gold:[1500,3500],fail:.15,w:30},
  cult:{n:'마교 잠입',dur:28800,need:15,gold:[8000,14000],fail:.25,w:20,frag:.3},bounty:{n:'현상수배',dur:14400,need:20,gold:[6000,10000],fail:.3,w:10,min:10}};
const QB_WIN=6*3600000,KST=9*3600000,qbWin=t=>Math.floor((t+KST)/QB_WIN),qbNext=now=>(qbWin(now)+1)*QB_WIN-KST;   // 한국 0·6·12·18시
const qbData=(S=SECT.load())=>S.qb||(S.qb={at:0,seq:0,cards:[],run:[],back:[],lastN:1});
/* 게시판 갱신: 시각 구간이 바뀌면 새 카드 4장. 바꿨으면 true */
function qbRefresh(S,now,rnd=Math.random){const L=S.lv.quest|0;if(!L)return false;const B=qbData(S);if(B.at&&qbWin(B.at)===qbWin(now))return false;
  const eye=roleTalent('quest','cheonri'),pool=Object.entries(QB_DEF).filter(([,d])=>L>=(d.min||1)).map(([k,d])=>[k,d.w*(eye&&(k==='cult'||k==='bounty')?1+eye:1)]),sum=pool.reduce((a,c)=>a+c[1],0);
  B.cards=[0,1,2,3].map(()=>{let x=rnd()*sum,i=0;while(i<pool.length-1&&x>=pool[i][1])x-=pool[i++][1];return{id:++B.seq,k:pool[i][0]};});B.at=now;return true;}
const awayQ=id=>((SECT.load().qb||{}).run||[]).some(r=>r.qs.includes(id));
const caveQ=id=>(SECT.load().cave2||[]).some(c=>c.q===id);
const postOf=q=>procedureOf(q)?'procedure':awayQ(q.id)?'quest':caveQ(q.id)?'cave':pyoQ(q.id)?'pyo':q.post;
const qbOld=()=>DISC.load().list.filter(q=>q.post==='quest'&&q.mis);   // 옛 화면·옛 저장에서 보낸 협행(옛 규칙으로 받는다)
const qbSlots=()=>{const L=SECT.load().lv.quest|0;return{run:slotsOf('quest','run',L),team:slotsOf('quest','team',L),used:qbData().run.length+qbOld().length+pyoData().length};};
/* 실패율: 기본 − 2%p × (최고 Lv − 필요 Lv) − 인원(2명 5 · 3명 10%p), 최소 5%. 기본 0% 는 0 */
const qbFail=(k,qs)=>{const d=QB_DEF[k];return d.fail?Math.max(.05,d.fail-.02*(Math.max(0,...qs.map(q=>q.lv))-d.need)-[0,0,.05,.1][qs.length]):0;};
const qbDur=(k,n)=>Math.round(QB_DEF[k].dur*[1,1,.8,.65][Math.max(1,n)]*workFactor('quest'));   // 초
const qbMul=()=>lvv('quest','rew',SECT.load().lv.quest|0);
/* 보낼 수 없는 까닭. 수련생·일꾼은 갈 수 있고 그 자리에서 빠진다 */
function qbCan(q){const p=postOf(q);if(NOFIGHT[p])return NOFIGHT[p];if(injLeft(q))return injWhy(q);const r=asgBoss(q.id);return r?roleName(r):'';}
function qbStart(cid,ids){sectTick();const S=SECT.load(),B=qbData(S),D=DISC.load(),i=B.cards.findIndex(c=>c.id===cid),sl=qbSlots();
  const qs=ids.map(id=>D.list.find(q=>q.id===id));if(i<0||sl.used>=sl.run||!qs.length||qs.length>sl.team||new Set(ids).size!==ids.length||qs.some(q=>!q||qbCan(q)))return false;
  const k=B.cards[i].k;if(Math.max(...qs.map(q=>q.lv))<QB_DEF[k].need)return false;
  const run={cid,k,qs:ids.slice(),until:SNOW()+qbDur(k,qs.length)*1000,fail:qbFail(k,qs),rew:qbMul()};
  for(const q of qs){asgDrop(q.id);if(q.post==='train'||q.post==='lib')q.post=null;}
  B.cards.splice(i,1);B.run.push(run);B.lastN=qs.length;B.back=B.back.filter(id=>!ids.includes(id));SECT.save();DISC.save();msHit('send');return true;}
/* 끝난 진행 칸 하나의 판정·보상. 실패는 보상 30% (부상은 2b) */
function qbClaim(run,rnd=Math.random){const S=SECT.load(),B=qbData(S),i=B.run.indexOf(run);if(i<0||SNOW()<run.until)return null;
  const D=DISC.load(),team=run.qs.map(id=>D.list.find(q=>q.id===id)).filter(Boolean),d=QB_DEF[run.k],ok=rnd()>=run.fail,gold=Math.round((d.gold[0]+rnd()*(d.gold[1]-d.gold[0]))*run.rew*(ok?1:.3)*perTeam(team,'gold','quest')),xp=Math.round(QUEST_XPH*d.dur/3600),out={ok,gold,geum:0,frag:0,msg:(ok?'성공! ':'실패… ')+'은자 +'+fmt(gold)};
  if(ok&&run.k==='bounty'){const n=2+((rnd()*3)|0);bagOf(S).mat.hy+=n;out.hy=n;out.msg+=' · 현철 +'+n;}
  if(ok&&run.k==='cult'&&rnd()<SAN_P){out.san=1;out.msg+=' · 백년삼왕 +1'+(bagGive({t:'cs',k:'sansam',x:0,n:1})==='mail'?' (행낭 가득 · 우편)':'');}
  if(!ok){for(const id of run.qs)injure(D.list.find(q=>q.id===id),'quest');out.msg+=' · 부상';}
  store.set('gh-gold',String(ACC.gold+gold));rlGold('quest',gold);
  if(ok&&d.frag&&rnd()<d.frag*perTeam(team,'frag','quest')){addScroll(1);out.frag=1;out.msg+=' · 비급 조각 +1';}
  for(const id of run.qs){const q=D.list.find(q=>q.id===id);if(q)discGain(q,xp);}out.msg+=' · 경험치 +'+fmt(xgain(xp));
  if(ok)S.fame=(S.fame|0)+3;B.run.splice(i,1);B.back=[...run.qs,...B.back.filter(id=>!run.qs.includes(id))].slice(0,12);SECT.save();DISC.save();return out;}
/* 모두 다시 보내기: 빈 진행 칸마다 실패율이 가장 낮은 카드, 방금 돌아온 제자 먼저, 인원은 직전과 같게. 장문인·호법·당주·교관·일꾼은 빼지 않는다 */
function qbAutoSend(){sectTick();let n=0;for(;;){const sl=qbSlots(),B=qbData(),D=DISC.load();if(sl.used>=sl.run)break;
    const back=q=>{const i=B.back.indexOf(q.id);return i<0?99:i;};
    const av=D.list.filter(q=>!qbCan(q)&&q.post!=='lib'&&DISC.head()!==q&&!DISC.guardSlot(q)&&!asgRole(q.id)).sort((a,b)=>back(a)-back(b)||(a.post==='train')-(b.post==='train')||b.lv-a.lv||jl(b).sb-jl(a).sb);
    const size=Math.min(sl.team,B.lastN||1,av.length);if(!size)break;let best=null;
    for(const c of B.cards){const need=QB_DEF[c.k].need,team=av.slice(0,size);if(!team.some(q=>q.lv>=need)){const x=av.find(q=>q.lv>=need);if(!x)continue;team[size-1]=x;}
      const f=qbFail(c.k,team);if(!best||f<best.f)best={f,c,team};}
    if(!best||!qbStart(best.c.id,best.team.map(q=>q.id)))break;n++;}return n;}
/* 시간이 흐른 만큼의 생산·수련 (hr 시간, 최대 48) */
function sectTick2(S,D,hr){
  trnSync();libDone(S,D);finishStudies(S);qbRefresh(S,SNOW());if(!(hr>0))return;
  if(S.lv.bank){const r=bankRate(),cap=r*PROD_H;if(S.cash<cap)S.cash=Math.min(cap,S.cash+r*hr);}   // 배치를 빼서 상한이 줄어도 쌓인 은자는 그대로
  const L=S.lv.train|0;if(L){const xp=lvv('train','xp',L)*prodMul('train'),pf=lvv('train','pf',L)/12*prodMul('train');
    for(const id of S.trn){const q=id!=null&&D.list.find(q=>q.id===id);if(!q)continue;const B=trainBonus(q),ids=eqOpenIds(q),own=trainMul(q);
      q.pf=q.pf||{};for(const m of ids)q.pf[m]=(q.pf[m]||0)+pf*own*hr*(1+B.of(m))*pfMul(q,m);discGain(q,xp*own*(1+B.base)*hr);}}
  libTick(S,D,hr);prodTick(S,hr);}

/* 관련 자질 0~18 */
const abOf=(q,b)=>BDEF[b].ab?jl(q)[BDEF[b].ab]:0;
/* 맞는 생활 재능(금테) */
const DANG_LIFE={inn:['baekrak'],bank:['geosang'],lib:['hakjae']};
const WK_LIFE={bank:['sangjae','geosang'],elix:['sinui','yeondan'],herb:['yakcho','simmani'],mine:['jeryeon'],arm:['jeryeon','singong']};
const lifeFit=(q,a)=>a.t==='trn'?false:a.t==='wk'?(WK_LIFE[a.b]||[]).some(l=>hasLife(q,l)):a.t==='lib'?hasLife(q,'muhak')||hasLife(q,'hakjae'):a.t==='elder'?false:a.t==='dang'?(DANG_LIFE[a.b]||[]).some(l=>hasLife(q,l)):hasLife(q,'myeongsa')||(a.b==='lib'&&hasLife(q,'muhak'));
/* 그 분야에서 가장 높은 숙련 */
function fieldBest(q,f){let best={r:0,v:0,id:null};for(const id in (q.pf||{})){if(!MUG[id]||fieldOf(id)!==f)continue;const r=pfRank(q,id),v=q.pf[id]||0;if(best.id===null||r>best.r||(r===best.r&&v>best.v))best={r,v,id};}return best;}
/* 추천 순서 */
function asgRank(a){const D=DISC.load(),fs=a.t==='trn'?trainKyo().map(c=>c.f):null,left=q=>{const v=pfLeft(q);return v===null?1e9:v;},
    key=q=>a.t==='trn'?[eqOpenIds(q).some(id=>fs.includes(fieldOf(id)))?1:0,-left(q),q.lv]:a.t!=='kyo'?[lifeFit(q,a)?1:0,abOf(q,a.b),q.lv]:a.b!=='train'?[lifeFit(q,a)?1:0,abOf(q,a.b),q.lv]:[fieldBest(q,a.f).r,jl(q).os,lifeFit(q,a)?1:0];
  return D.list.slice().sort((x,y)=>{const bx=asgCan(x,a)?1:0,by=asgCan(y,a)?1:0;if(bx!==by)return bx-by;const p=key(x),r=key(y);for(let i=0;i<p.length;i++)if(p[i]!==r[i])return r[i]-p[i];return 0;});}
/* 자동 배치: 빈 칸만. 교관은 아직 없는 분야 중 가장 숙련이 높은 사람·분야. */
function asgAuto(list){let n=0;for(const a of list){if(asgGet(a)!=null)continue;
    if(a.t!=='kyo'||a.b!=='train'){const s=a.t==='kyo'?{...a,f:'sword'}:a,q=asgRank(s).find(q=>!asgCan(q,s)&&!((a.t==='lib'||a.t==='elder')&&injLeft(q)));if(q&&asgSet(s,q.id))n++;continue;}
    let best=null;for(const f in KYO_F){const s={...a,f},q=asgRank(s).find(q=>!asgCan(q,s));if(q){const k=fieldBest(q,f).r*100+jl(q).os;if(!best||k>best.k)best={k,f,q};}}
    if(best&&asgSet({...a,f:best.f},best.q.id))n++;}return n;}
/* 당주 효과: 관련 자질 1점당 2%, 상한 18점 36% (사용자 12/28 19:00) */
function dangQ(b){const id=SECT.load().dang[b];return id==null?null:DISC.load().list.find(q=>q.id===id)||null;}
const deputyQ=b=>DISC.load().list.find(q=>q.id===SECT.load().deputy?.[b]);
const statEff=v=>Math.min(JL_MAX,v)/10*DANG_MAX;
const officerEff=(q,b)=>q?statEff(abOf(q,b))*workMul(q,b):0;
/* 성격의 건물 효율. 배치된 사람만 고독함·인덕의 영향을 받는다. 인덕은 여러 명이어도 한 번만 적용한다. */
function buildingIds(b){const S=SECT.load();
  return [...new Set([S.dang[b],S.deputy?.[b],...(S.wk[b]||[]),...(S.kyo[b]||[]).map(c=>c?.q),...(b==='train'?S.trn:[]),...(b==='lib'?libData(S).map(e=>e?.q):[])].filter(id=>id!=null))];}
function placeMul(q,b){const ids=buildingIds(b);if(!ids.includes(q.id))return 0;
  const aid=ids.some(id=>id!==q.id&&perOf(DISC.load().list.find(x=>x.id===id),'aid'))?PERSONALITY.인덕.aid:0;
  return aid+perOf(q,ids.length===1?'alone':'crowd');}
const workMul=(q,b)=>!q?1:1+perOf(q,'work')+placeMul(q,b);
const trainMul=q=>1+perOf(q,'train')+placeMul(q,'train');
// 연무장 교관은 trainBonus에서 별도 적용. 저장 이관 중 겹친 제자는 높은 직책 한 번만 적용한다.
function roleSum(b,value){
  const head=DISC.head(),chief=dangQ(b),dep=b==='train'?null:deputyQ(b);
  return (head?value(head):0)+(chief&&chief!==head?value(chief):0)+
    (dep&&dep!==head&&dep!==chief ? .5*value(dep) : 0);
}
const roleTalent=(b,key)=>roleSum(b,q=>hasLife(q,key)?1:0);
const dangEff=b=>roleSum(b,q=>officerEff(q,b));
const mentorBonus=b=>.1*roleTalent(b,'myeongsa');
// 명사는 비용·시간·생산에만 적용한다. 확률에는 dangEff만 사용한다.
// 시간은 (1 + 효율)로 나눈다. 빼는 식은 자질 18에서 0 아래로 내려간다 (사용자 12/28 19:00).
const workFactor=b=>1/(1+dangEff(b)+mentorBonus(b));
/* 건물 주 수치에 곱할 값: 1 + 직책 자질 + 명사 + 해당 건물 전문 효과 */
/* 경세지재: 장문인이면 전장·철광·약전과 협의당 호위 +10% (사용자 12/27 19:55, 호위는 pyoGold) */
const GYE_UP=.1,GYE_B=['bank','mine','herb'],gyeOn=()=>{const q=DISC.head();return!!q&&hasLife(q,'gyeongse');};

const prodMul=b=>1+dangEff(b)+mentorBonus(b)+(GYE_B.includes(b)&&gyeOn()?GYE_UP:0)+(b==='bank'?.5*roleTalent(b,'geosang'):0);
/* 장문인 속성: 장착한 심법의 속성. 무속성이면 null. 같은 속성 심법을 쓰는 제자의 피해 +5% */
const simFamily=q=>{const f=q?.eq&&q.lv>=SLOT_LV.sim?qiFamily(q.eq.si):'none';return f==='none'?null:f;};
const headEl=()=>simFamily(DISC.head());
/* 떠난 사람·없는 사람의 자리 비우기 (옛 화면에서 내보낸 경우 포함) */
function asgClean(){eqwCheck();const S=SECT.load(),D=DISC.load(),gone=id=>{const q=D.list.find(q=>q.id===id);return!q||!!NOFIGHT[postOf(q)];};let ch=false;
  for(const b in S.deputy)if(b==='main'||gone(S.deputy[b])){delete S.deputy[b];ch=true;}
  for(const b in S.dang)if(['main','dorm','elder'].includes(b)||gone(S.dang[b])){delete S.dang[b];ch=true;}
  for(const b in S.kyo)S.kyo[b].forEach((c,i)=>{if(c&&gone(c.q)){S.kyo[b][i]=null;ch=true;}});
  libData(S).forEach((e,i)=>{if(e&&gone(e.q)){S.lib2[i]=null;ch=true;}});
  for(const b in S.wk)S.wk[b].forEach((id,i)=>{if(id!=null&&gone(id)){S.wk[b][i]=null;ch=true;}});if(ch)SECT.save();}

/* ---------- 초빙관: 일반 모집 확률·비용 (PLAN §3-2) ---------- */
/* [범재,수재,기재,천재] %. 당주 심성(최대 ×1.2)·백락(×1.3)은 기재·천재에 곱하고 늘어난 만큼 범재에서 뺀다 */
function rcRates(L){L=Math.max(1,L|0);const w=[0,1,2,3].map(i=>lvv('inn','r'+i,L));const up=m=>{const rare=w[2]+w[3];if(!rare)return;const add=Math.min(w[0],rare*(m-1));w[2]*=1+add/rare;w[3]*=1+add/rare;w[0]-=add;};
  up(1+dangEff('inn'));up(1+.3*roleTalent('inn','baekrak'));return w;}
/* 금자 모집의 천고기재 %: 초빙관 Lv1 0.5 → Lv30 2.0 직선 보간 × 당주 심성(최대 ×1.2). 백락은 곱하지 않는다 (ANSWERS 12/27 14:22) */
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

/* 건물 13곳(표국은 협의당 호위로 통합, 사용자 12/31). grp = 비용 묶음, old = 옛 저장 키(1단계 8곳), ab = 당주 관련 자질, kyo = 교관 칸 */
const BKEYS=['main','inn','dorm','train','cave','lib','quest','bank','elix','herb','arm','mine','elder'];
const OLDB=['main','lib','train','inn','dorm','bank','quest','cave'];
const BDEF={main:{n:'장문전',grp:'main',ab:null},inn:{n:'초빙관',grp:'yuk',ab:'ss'},dorm:{n:'제자원',grp:'yuk',ab:'ch'},train:{n:'연무장',grp:'yuk',ab:'os',kyo:1},
  cave:{n:'폐관동',grp:'yuk',ab:'ss'},lib:{n:'장경각',grp:'yuk',ab:'os'},quest:{n:'협의당',grp:'saeng',ab:'sb'},bank:{n:'전장',grp:'saeng',ab:'os'},
  elix:{n:'의약당',grp:'saeng',ab:'os'},herb:{n:'약전',grp:'saeng',ab:'ch'},arm:{n:'병기방',grp:'saeng',ab:'gn'},mine:{n:'철광',grp:'saeng',ab:'gn'},elder:{n:'장로원',grp:'elder',ab:'ss'}};

/* 구간: Lv1~9 = 1, 10~19 = 2, 20~ = 3. 옛 저장의 1·2·3 은 새 Lv1·10·20 */
const tierOf=L=>L>=20?3:L>=10?2:L>=1?1:0;
const TIER_START=[0,1,10,20];
/* 주 수치 [Lv1, Lv10, Lv20, Lv30] (PLAN §3). 사이 레벨은 직선 보간 */
const LV_ANCH={inn:{cost:[1000,800,600,500],r0:[60,50,40,35],r1:[30,35,38,38],r2:[9,13,18,22],r3:[1,2,4,5]},train:{xp:[300,450,600,750],pf:[1,1.25,1.5,1.75]},lib:{frag:[.25,.35,.5,.6]},bank:{gold:[300,800,2000,4000]},elix:{inj:[60,45,30,20],cut:[0,.1,.2,.3]},cave:{cut:[0,.15,.3,.4],brk:[0,.05,.1,.15]},quest:{rew:[1,1.09,1.19,1.29]},mine:{ore:[2,5,10,15],hy:[0,0,1,2]},herb:{herb:[2,5,10,15]},arm:{cut:[0,.1,.2,.3]},elder:{mul:[1,1.16,1.33,1.5]}};
const SLOTS={train:{trn:[2,3,3],kyo:[1,1,1]},bank:{wk:[1,2,3]},quest:{run:[2,3,4],team:[1,2,3]},cave:{run:[1,2,3]},lib:{job:[1,2,3]},mine:{wk:[1,2,3]},herb:{wk:[1,2,3]},arm:{slot:[1,2,3],wk:[1,2,3]},elder:{seat:[1,2,3]},elix:{pots:[1,2,3],wk:[1,2,3]}};
function lvv(k,name,L){const a=LV_ANCH[k][name];if(L<1)return 0;L=Math.min(BMAX,L);const x=[1,10,20,30];let i=0;while(i<2&&L>x[i+1])i++;return a[i]+(a[i+1]-a[i])*(L-x[i])/(x[i+1]-x[i]);}
const slotsOf=(k,name,L)=>L<1?0:SLOTS[k][name][tierOf(L)-1];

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
function sectDefaults(S){S.lv=S.lv||{};for(const k of BKEYS)S.lv[k]=S.lv[k]|0;S.ups=S.ups||[];S.name=S.name||'';S.wpn=S.wpn||null;S.wpnAt=S.wpnAt||0;S.founded=S.founded||0;S.fame=S.fame|0;S.free=S.free|0;S.capMin=S.capMin|0;
  S.dang=S.dang||{};S.kyo=S.kyo||{train:[null,null,null],cave:[null],lib:[null]};S.trn=S.trn||[null,null,null,null,null,null];S.wk=S.wk||{};
  // 기존 담당자가 동시에 두 자리를 갖지 않도록 부관이 비어 있을 때만 이관한다.
  S.deputy=S.deputy||{};
  // 장문전 담당자는 DISC.head()만 참조한다. 예전 당주를 장문인으로 승격하지 않는다.
  delete S.dang.main;delete S.deputy.main;
  for(const b of ['lib','cave']){
    const id=S.kyo[b]?.[0]?.q;
    if(id!=null&&S.deputy[b]==null)S.deputy[b]=id;
    S.kyo[b]=[];
  }
  S.kyo.train=[S.kyo.train?.find(Boolean)||null];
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
  for(const k of OLDB){const b=Math.min(3,S.b[k]|0);if(tierOf(S.lv[k])<b){if(k==='dorm')capKeep(S,b);S.lv[k]=TIER_START[b];S.ups=S.ups.filter(u=>u.k!==k);}}
  if(S.up&&OLDB.includes(S.up.k)){const e=S.ups.find(u=>u.k===S.up.k),t=tierOf(S.lv[S.up.k]);
    if(e){if(S.up.until<e.until)e.until=S.up.until;}                                   // 옛 화면의 즉시 완료
    else if(t<3)S.ups.push({k:S.up.k,to:TIER_START[t+1],until:S.up.until,old:1,cap:S.up.k==='dorm'?t+1:undefined});}       // 옛 화면에서 시작한 공사
  sectMirror(S);}
/* 끝난 공사 반영. 끝난 건물 키 목록 */
function bFinish(S,now){const done=S.ups.filter(u=>now>=u.until);if(!done.length)return[];S.ups=S.ups.filter(u=>now<u.until);
  for(const u of done){if(u.cap)capKeep(S,u.cap);S.lv[u.k]=Math.max(S.lv[u.k],u.to);}sectMirror(S);return done.map(u=>u.k);}
function sectMig3(S){
  if(S.ver===3){const before=JSON.stringify(S);sectDefaults(S);sectSync(S);if(JSON.stringify(S)!==before)SECT.save();return;}
  const src=JSON.stringify(S);
  try{bakOnce('sect2','gh-sect2');bakOnce('mg2','gh-mg2');
    const N=JSON.parse(src);N.lv={};for(const k of OLDB)N.lv[k]=TIER_START[Math.min(3,N.b[k]|0)];
    N.ups=N.up&&OLDB.includes(N.up.k)?[{k:N.up.k,to:TIER_START[Math.min(3,(N.b[N.up.k]|0)+1)],until:N.up.until,cap:N.up.k==='dorm'?Math.min(3,(N.b.dorm|0)+1):undefined}]:[];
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
