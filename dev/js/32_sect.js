/* ---------- 문파 (건물 · 제자 배치) ---------- */
/* 서버 시계: 휴대폰 시계를 바꿔도 건설·생산이 빨라지지 않게 서버 시간 기준으로 계산 */
let SOFF=+(store.get('gh-soff')||0)||0,SOK=false;
const SNOW=()=>Date.now()+SOFF;
function syncClock(){if(!SB_ON)return Promise.resolve();const t0=Date.now();return ghRpc('gh_now',{}).then(v=>{const t1=Date.now();SOFF=Math.round(+v-(t0+t1)/2);SOK=true;try{localStorage.setItem('gh-soff',String(SOFF));}catch(_){}}).catch(()=>{});}
syncClock();setInterval(syncClock,300000);
const SIMG={"b_lib1": "assets/a6df402d0639.webp", "b_lib2": "assets/988bc8b7e6e4.webp", "b_lib3": "assets/3b5b64201545.webp", "b_main1": "assets/927613888840.webp", "b_main2": "assets/5d61d02d7961.webp", "b_main3": "assets/124591e05c3f.webp", "b_train1": "assets/d88e23bc7b3c.webp", "b_train2": "assets/cea523646cd8.webp", "b_train3": "assets/4b0c8e927181.webp", "m_sectL": "assets/9f0dec9dcd79.webp", "sect_bg": "assets/7b9f32ebdc4e.webp", "b_elix1": "assets/f48668a644d2.webp", "b_elix2": "assets/02729a8d4ffd.webp", "b_elix3": "assets/dd0c41f6f87b.webp", "b_arm1": "assets/d5ae50b8bdd6.webp", "b_arm2": "assets/b39e3301e00c.webp", "b_arm3": "assets/ec27cd1cac93.webp", "b_scaf": "assets/d0f2d72f1238.webp", "b_empty": "assets/1752d798b4df.webp", "b_lock": "assets/45783be53147.webp", "b_inn1": "assets/e586d2897a45.webp", "b_inn2": "assets/528cc473c5b6.webp", "b_inn3": "assets/d88e6565badb.webp", "b_dorm1": "assets/0f80677b736e.webp", "b_dorm2": "assets/af66633e4fdd.webp", "b_dorm3": "assets/9f8659d80991.webp", "b_bank1": "assets/a79e5aea7e96.webp", "b_bank2": "assets/444e723c631c.webp", "b_bank3": "assets/7c8fecedb97b.webp", "fr0": "assets/d8a2ca73efd0.webp", "fr1": "assets/f943ec52d191.webp", "fr2": "assets/5b3fec9d7b15.webp", "fr3": "assets/227e95405a50.webp", "fr4": "assets/e80ee80c7dd8.webp", "ic_sj": "assets/82c04ffbb2bb.webp", "ic_bd": "assets/6b676b2f229b.webp", "ic_tn": "assets/34fd2cac3498.webp", "ic_ny": "assets/105f2dc993c1.webp", "ic_cj": "assets/2193600d8015.webp", "ic_mh": "assets/37234f364d76.webp", "ic_py": "assets/e017e0d2893a.webp", "ic_gj": "assets/2adc84589f85.webp", "ic_nj": "assets/c567ac06a250.webp", "ic_hy": "assets/457df9e34cbe.webp", "ic_hw": "assets/1f6e7cd236dd.webp", "ic_tc": "assets/f819a2965220.webp", "fx_mh": "assets/17a181044799.webp", "fx_py": "assets/7fc3021c7e6f.webp", "fx_ny": "assets/c8d9f1560384.webp", "fx_gj": "assets/cab6c82e5150.webp", "fx_nj": "assets/60f9d1f94b18.webp", "fx_hy": "assets/fd864e7ca318.webp", "b_quest1": "assets/2af5576cc517.webp", "b_quest2": "assets/310cd330e86d.webp", "b_quest3": "assets/6a607cb8fd2f.webp", "b_cave1": "assets/6a5acf739501.webp", "b_cave2": "assets/208670431917.webp", "b_cave3": "assets/26ab9a4bf625.webp", "fx_slash": "assets/fbdc1c751e5a.webp", "fx_dagger": "assets/4abce121461a.webp", "fx_after": "assets/2880a99dd9b0.webp", "fx_bleed": "assets/b03d2975b127.webp", "fx_impact": "assets/d0c5eaff8552.webp"};
const BLD={main:{n:'장문전',d:'문파의 중심입니다. 장문전 레벨이 다른 건물의 최대 레벨입니다.'},
  lib:{n:'장경각',slots:[0,1,2,3],d:'배치한 제자가 무공 비급 조각을 연구합니다. 조각을 모으면 여기서 무공을 해방합니다.'},
  train:{n:'연무장',slots:[0,1,2,3],d:'배치한 제자들의 경험치가 시간이 지나면 오릅니다. 제자 레벨이 오르면 내공 한도와 공격력이 오릅니다.'},
  inn:{n:'초빙관',d:'새 제자를 모집합니다. 레벨이 오르면 모집 비용이 줄어듭니다.'},
  dorm:{n:'제자원',d:'거느릴 수 있는 제자 수가 제자원 레벨에 따라 늘어납니다.'},
  quest:{n:'협의당',d:'제자를 강호로 보내 임무를 맡깁니다. 은자를 크게 벌어 오고, 어려운 임무는 비급 조각도 가져옵니다. 협행 중인 제자는 출전할 수 없습니다.'},
  cave:{n:'폐관동',slots:[0,1,2,3],d:'제자가 폐관수련에 들어가 깨달음을 얻습니다. 깨달음으로 근골(체질)·내공(장착 한도)·오성(공격력)을 영구히 올립니다. 수련 중인 제자는 출전할 수 없습니다.'},
  bank:{n:'전장',d:'시간마다 은자가 쌓입니다. 눌러서 수령하세요. (최대 12시간분까지 보관)'}};
const PLOTS=[[230,275,700,495],[58,605,268,725],[373,680,572,795],[665,605,882,725],[56,838,272,968],[370,858,580,992],[667,833,887,962],[45,1080,287,1238],[370,1113,597,1268],[658,1078,907,1237]];
const PLOTB=['main','lib','inn','train','bank','dorm','elix','arm','quest','cave'];
const QUESTS=[{id:'bandit',n:'산적 소탕',dur:1800,need:1,gold:700,bl:1},{id:'escort',n:'표국 호위',dur:7200,need:5,gold:3000,bl:2},{id:'cult',n:'마교 잠입',dur:28800,need:12,gold:11000,bl:3,rare:1}];
const CAVE=[{h:4,pt:1},{h:8,pt:2},{h:12,pt:3}],CAVEM=[1,1,.85,.7],STMAX={hp:3,ng:5,wu:10},BUSY=['quest','cave'];
const qRate=(q,Q)=>Math.max(.25,Math.min(.98,.6+.06*(q.lv-Q.need)));
const CAVE_XPH=200,QUEST_XPH=400,DMAXLV=50;
const DNAMES=['청풍','운학','백리','소연','진무','한설','월영','태호','서린','무진','청아','혜운','도경','하린','석현','유월'];
const dneed=l=>Math.floor((l<10?DNEED_LO:1)*120*Math.pow(l,1.5));   // Lv1~9 는 절반(16:10)
var SECT={d:null,load(){if(this.d)return this.d;let d=null;try{d=JSON.parse(store.get('gh-sect2')||'null');}catch(_){}d=d||{};d.b=Object.assign({main:1,lib:0,train:0,inn:0,dorm:0,bank:0,quest:0,cave:0},d.b||{});d.cash=d.cash||0;d.up=d.up||null;d.t=d.t||SNOW();d.rt=d.rt||'';d.rp=d.rp||0;this.d=d;if(typeof sectMig3==='function')sectMig3(d);return d;},
  save(){if(typeof eqwNote==='function')eqwNote();store.set('gh-sect2',JSON.stringify(this.d));},cap(){const S=this.load();return Math.max(dormCap(S.lv.dorm),S.capMin|0);}};   // 정원은 저장하지 않고 늘 계산
function discGain(q,ex){qiTick(q);const cap=capLv(q);q.exp+=xgain(ex);let up=0;while(q.lv<cap&&q.exp>=dneed(q.lv)){q.exp-=dneed(q.lv);q.lv++;up++;}if(q.lv>=cap)q.exp=0;return up;}
const libTargets=()=>Object.keys(MUG).filter(k=>!SECRET[k]&&(MUG[k].frag||MUG[k].ref)&&!DISC.own(k));   // 조각으로 여는 무공 전부(비전 + 절세)
function sectTick(){const S=SECT.load(),D=DISC.load(),now=SNOW();let done=null;
  asgClean();sectSync(S);{const f=bFinish(S,now);if(f.length)done=f;}
  const hr=Math.max(0,Math.min(now-S.t,48*3600000))/3600000;S.t=Math.max(S.t,now);if(now<S.t-60000)S.t=now;
  for(const q of D.list)qiTick(q,now);
  sectTick2(S,D,hr);
  for(const q of D.list){if(q.post&&!BUSY.includes(q.post)&&!(BLD[q.post].slots&&BLD[q.post].slots[S.b[q.post]|0]))q.post=null;}
  SECT.save();DISC.save();if(done)devToast('',done.map(k=>BDEF[k].n+' Lv'+S.lv[k]).join(' · ')+' 공사 완료!');return done;}
let sectSel=null;   // 열려 있는 건물(null = 전경)
/* 끝난 협행 하나의 보상. 받기 버튼과 「모두 받기」가 함께 쓴다 */
function qClaim(q){const D=DISC.load(),Q=QUESTS.find(x=>x.id===q.mis.id),ok=Math.random()<q.mis.rate,g=Math.round(Q.gold*(1+.05*(q.lv-1))*(ok?1:.5)*(1+(DISC.head()?0.05:0))),out={ok,gold:g,geum:0,frag:0,msg:(ok?'성공! ':'실패… ')+'은자 +'+fmt(g)};
  store.set('gh-gold',String(ACC.gold+g));rlGold('quest',g);
  if(ok&&Q.rare){const ts=libTargets();if(ts.length&&Math.random()<.3){const t=ts[(Math.random()*ts.length)|0],m=MUG[t];if(m.ref){const L=MG.load();L.frag[m.ref]=(L.frag[m.ref]|0)+1;MG.save();}else D.frag[t]=(D.frag[t]|0)+1;out.frag=1;out.msg+=' · '+m.n+' 비급 조각 +1';}}
  const xp=Math.round(QUEST_XPH*Q.dur/3600);discGain(q,xp);out.msg+=' · 경험치 +'+fmt(xgain(xp));q.post=null;q.mis=null;DISC.save();SND.sfx(ok?'sfx_reward':'sfx_hurt');return out;}
/* 결과 화면의 「다음 목표」 한 줄. 먼저 sectTick() 으로 판 중에 끝난 공사를 반영한다.
   순서: 첫 모집 무료 → 정원이 찼으면 제자원 → 가장 싼 건설·승급·모집 → 공사 칸이 다 찼으면 남은 시간 */
function nextGoal(){if(!sectFounded())return'';sectTick();const S=SECT.load(),D=DISC.load(),inn=S.lv.inn|0;
  if(S.ver===3&&!S.founded)return'다음 목표 · 문파를 창설할 수 있습니다';   // 창설하면 초빙관은 거저 생긴다
  if(inn&&rcFree())return'다음 목표 · 초빙관의 첫 모집이 무료입니다';
  const soon=()=>{const u=S.ups.slice().sort((a,b)=>a.until-b.until)[0];return u?BDEF[u.k].n+' 공사 중 · 남은 시간 '+durTxt((u.until-SNOW())/1000):'';};
  const goal=k=>{const t=bState(k);return t.st==='ok'||t.st==='gold'?[t.cost,BDEF[k].n+(t.lv?' 승급':' 건설')]:null;};
  let G=[];if(D.list.length>=SECT.cap()&&bShown('dorm')&&goal('dorm'))G=[goal('dorm')];
  else{G=BKEYS.filter(bShown).map(goal).filter(Boolean);const w=inn?rcBlock(false):'-';if(!w||w==='은자 부족')G.push([S.free>0?0:rcCost(),'초빙관 모집']);}   // 무료 모집권이 있으면 은자가 들지 않는다   // 버튼과 같은 조건
  if(!G.length)return soon();const [c,n]=G.sort((a,b)=>a[0]-b[0])[0];
  return c>ACC.gold?'다음 목표까지 은자 '+fmt(c-ACC.gold)+' · '+n:'지금 「'+n+'」을(를) 할 수 있습니다';}
const hms=s=>{s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0');};
for(const [k,v] of [['pyo','b4c99ea454e6'],['herb','77cae359201c'],['mine','8857bd2c556f'],['elder','ec7fcf0198fc']])for(let i=1;i<=3;i++)SIMG['b_'+k+i]='assets/'+v+'.webp';
function bImg(k,lv){return SIMG['b_'+k+Math.max(1,lv)]||SIMG.b_lock;}
for(const k in MUG)if(SIMG['ic_'+k])SKI['mg_'+k]=SIMG['ic_'+k];
