/* ---------- 대련 (사용자 12/31): 개인전 1명 · 단체전 9칸에 5명. 서버 없이 이 기기에서 임의 문파 100곳과 순위를 다툰다 ----------
   결과는 시작할 때 같은 씨앗으로 먼저 계산해 저장하고, 화면은 그 전투를 그대로 다시 보여 준다(도중에 닫아도 결과가 같다). */
const DUEL={open:4,day:5,sec:30,rage:.1,win:1500,lose:500,pf:[.25,.4],
  row:[{n:'뒷줄',d:'공격 속도 +10%',spd:.1},{n:'가운데',d:'피해 +5%',dmg:.05},{n:'앞줄',d:'받는 피해 −10%',take:.1}],
  // 순위: 임의 문파 bots 곳과 나. 앞뒤 near 명 안에서 만나고, up = 앞 순위를 만날 확률 (사용자 12/31)
  bots:100,near:10,up:.7,lv:[8,50],
  // 주간 보상 [이 순위까지, 은자, 비급 조각]. 그 주에 한 번은 겨뤄야 하고 51위부터는 다섯 번
  week:[[1,50000,30],[3,30000,20],[10,15000,10],[50,8000,5],[Infinity,3000,0]],weekMin:5,title:{solo:'천하제일인',team:'천하제일문'},
  // 전투 값: 그날의 기세(±), 기본 한 방, 레벨당 생명력, 초식 배율(범위·한 명)과 최소 대기
  luck:.12,hit:5.6,hpLv:.04,area:1.15,one:2.2,artCd:4,reach:42,far:190,r:78};
/* 대련 보정 (사용자 2027-01-01): 사냥 수치는 그대로 두고 대련·약탈에서만 무공마다 피해에 곱한다. 같은 등급끼리 겨룬 승률이 비슷하도록 잰 값이다.
   [개인전, 단체전]. 범위 초식은 여럿이 싸울 때 강해서 둘을 따로 둔다 */
const DUEL_BAL={hmd:[1.33,1.17],mbd:[1.31,1],nrb:[1.05,.86],prg:[1.41,1.2],hpg:[1,.79],nhc:[1.2,.995],cmd:[1.21,1.06],hwd:[1.33,1.13],akc:[1.1,.88],bbj:[1.21,1.05],yyj:[1.16,1.01],jwg:[1.1,0.93],bng:[0.97,0.78],sil:[1.04,0.89],yug:[1.13,1],cpg:[0.92,0.75],tj:[1.01,0.9],csj:[1.14,0.99],my:[1.15,0.95],gk:[1.16,1.03],bm:[1.12,0.97],pr:[1.12,0.98],nh:[1.33,1.16],pu:[1.22,1.04],hm:[1.32,1.09],gw:[1.22,1.01],gs:[0.99,0.92],ps:[1.14,0.97],gc:[1.1,0.92],ms:[1.05,0.87],lh:[0.79,0.84],dch:[0.9,0.95],cdp:[0.97,0.99],odj:[1.39,1.1],sj:[0.82,0.89],ny:[0.99,0.98],mh:[0.9,0.84],yus:[0.75,0.78],nj:[0.87,0.86],moon:[1.03,0.83],tjh:[1.09,0.88],dwg:[0.84,0.82],syg:[0.91,0.86],mk:[1.07,0.89],bd:[1.05,1.1],yb:[1.11,1.36],shb:[1.36,1.05],py:[1.2,1.15],mist:[1.13,1.13],tlm:[1.07,1.06],dm:[1.14,1.04],gp:[1.1,0.93],pd:[1.22,1.06],yk:[0.88,0.98],yr:[0.94,0.97],bs:[1.13,0.93]},
  duelBal=k=>DUEL_BAL[setOf(k)]||[1,1];
/* 진법 (사용자 12/31): 같은 무공(1초식)을 쓰는 제자가 정해진 자리에 서면 저절로 발동해 우리 편 모두에게 걸린다.
   칸 = 줄(위 0 · 중간 1 · 아래 2) × 3 + 깊이(0 뒤 · 1 가운데 · 2 앞) */
const DUEL_FORM={
  sj:{n:'삼재진',c:[1,5,7],dmg:.1,take:.05},ny:{n:'낙엽진',c:[2,4,6],spd:.15},mh:{n:'매화진',c:[2,4,8],crit:.15},yus:{n:'유성진',c:[3,4,5],dmg:.15},
  tj:{n:'태조진',c:[2,4,7],spd:.08,take:.03},csj:{n:'철사진',c:[2,4,5],dmg:.08,take:.05},my:{n:'무영진',c:[1,2,4,6,8],spd:.16,dodge:.08},gk:{n:'금강진',c:[2,4,5,7,8],take:.18,dmg:.06},bm:{n:'복마진',c:[1,2,4,5,8],dmg:.16,crit:.06},pr:{n:'파룡진',c:[1,4,8],spd:.08,crit:.05},
  nh:{n:'나한진법',c:[1,4,7],take:.1,dmg:.03},pu:{n:'풍운진',c:[2,4,8],spd:.12,dodge:.04},hm:{n:'항마진',c:[1,2,4,7,8],dmg:.12,take:.12},gw:{n:'걸왕진',c:[1,3,4,5,7],spd:.14,dodge:.1},
  gs:{n:'개산진',c:[2,5,8],dmg:.12},ps:{n:'파석진',c:[1,5,7],dmg:.08,take:.06},gc:{n:'개천진',c:[1,2,5,7,8],dmg:.18,crit:.06},ms:{n:'만수진',c:[0,2,4,5,8],dmg:.1,spd:.12},
  lh:{n:'육합검진',c:[2,5,7],crit:.06,spd:.05},dch:{n:'독침진',c:[0,3,7],spd:.08,dmg:.05},cdp:{n:'칠독진',c:[1,3,6],dmg:.12},odj:{n:'오독진',c:[0,1,3,4,6],dmg:.18,take:.05},
  hmd:{n:'혈마진',c:[1,2,5,7,8],dmg:.14,take:.06},mbd:{n:'살영진',c:[0,1,3,6,7],crit:.12,dodge:.06},nrb:{n:'녹림진',c:[1,2,4,7,8],dmg:.1,spd:.1},prg:{n:'파랑진',c:[2,3,4,5,8],take:.1,dmg:.08},
  hpg:{n:'해풍진',c:[2,4,8],spd:.05,take:.05},nhc:{n:'남해진',c:[1,2,4,5,8],dmg:.14,take:.06},
  cmd:{n:'천마진',c:[1,2,4,5,8],dmg:.15,take:.05},hwd:{n:'혼원진',c:[2,4,5,7,8],take:.12,dmg:.08},akc:{n:'악가진',c:[1,2,3,5,7],dmg:.12,spd:.08},bbj:{n:'빙백진',c:[1,2,4,5,7],take:.1,dodge:.06},yyj:{n:'열양진',c:[1,3,5,7,8],dmg:.18,crit:.05},
  jwg:{n:'창궁진',c:[1,2,4,7,8],dmg:.18,take:.05},bng:{n:'분광진',c:[1,2,4,5,7],spd:.12,crit:.1},sil:{n:'사일진',c:[2,4,8],dmg:.1,crit:.03},yug:{n:'유운진',c:[1,4,8],dodge:.08,spd:.04},cpg:{n:'청풍진',c:[2,4,5],spd:.1,dodge:.04},
  mk:{n:'무극진',c:[1,3,7],crit:.08,dmg:.08},
  nj:{n:'뇌전진',c:[2,5,8],spd:.1,crit:.08},moon:{n:'월광진',c:[0,4,8],dodge:.12},dwg:{n:'단월진',c:[1,4,7],dmg:.15},syg:{n:'태청진',c:[2,3,8],spd:.08,dodge:.08},
  tjh:{n:'태극진',c:[1,3,4,5,7],dmg:.15,take:.15},
  bd:{n:'비연진',c:[0,3,6],spd:.15},yb:{n:'연환진',c:[1,3,7],spd:.1,dmg:.05},shb:{n:'산화진',c:[0,4,6],dmg:.08,crit:.08},py:{n:'이화진',c:[1,4,7],crit:.15},
  mist:{n:'독무진',c:[0,3,6],dmg:.1,take:.05},dm:{n:'단문진',c:[2,5,7],dmg:.08,take:.05},gp:{n:'광풍진',c:[1,5,8],spd:.12,crit:.05},pd:{n:'패왕진',c:[1,2,5,7,8],dmg:.2,take:.08},
  yk:{n:'육합진',c:[1,4,7],dmg:.1,crit:.03},yr:{n:'유룡진',c:[1,4,5],spd:.15},bs:{n:'파천진',c:[1,2,4,5,7],dmg:.18,crit:.08},
  tlm:{n:'천라진',c:[0,2,4,6,8],dmg:.2,spd:.1}};
const DUEL_FN={dmg:'피해 +',spd:'공격 속도 +',crit:'치명타 +',dodge:'회피 +',take:'받는 피해 −'};
const formTxt=F=>Object.keys(DUEL_FN).filter(k=>F[k]).map(k=>DUEL_FN[k]+Math.round(F[k]*100)+'%').join(' · ');
/* 자리마다의 무공 이름표를 받아 발동한 진을 찾는다. 다섯 명 진이 먼저다 */
const duelForm=arts=>Object.keys(DUEL_FORM).sort((a,b)=>DUEL_FORM[b].c.length-DUEL_FORM[a].c.length).find(k=>DUEL_FORM[k].c.every(c=>arts[c]===k))||null;
const duelArt=q=>setOf(q.eq.cs[0]);
const DUEL_MODE={solo:{n:'개인전',size:1},team:{n:'단체전',size:5}};
const duelDay=()=>Math.floor((SNOW()+KST)/864e5);
function duelData(S=SECT.load()){const d=S.duel||(S.duel={}),t=duelDay();
  for(const m in DUEL_MODE){const x=d[m]||={w:0,l:0,at:[]};if(!x.rank){x.rank=DUEL.bots+1;x.wn=0;delete x.s;}}   // 같은 객체를 유지해야 순위가 저장된다
  d.raid||={at:[]};   // 신수레이드의 배치
  if(d.day!==t){d.day=t;d.n=0;}return d;}
/* 월요일 0시가 지나면 지난주 순위 보상을 우편으로 보낸다. 바뀌면 true (저장은 부른 쪽) */
const duelPrize=rank=>DUEL.week.find(w=>rank<=w[0]);
function duelWeek(S=SECT.load()){const d=duelData(S),wk=msDates().wk;if(!d.wk){d.wk=wk;return true;}if(wk<=d.wk)return false;d.wk=wk;
  if(d.net){for(const m in DUEL_MODE)d[m].wn=0;return true;}   // 유저 간 순위의 보상은 서버 순위로 준다(netClaim)
  for(const m in DUEL_MODE){const x=d[m],n=x.wn|0;x.wn=0;if(!n||x.rank>50&&n<DUEL.weekMin)continue;const [,gold,scroll]=duelPrize(x.rank),r={gold,coin:coinWeek('duel',x.rank)};if(scroll)r.scroll=scroll;if(x.rank===1)r.titles=[DUEL.title[m]];
    mailSend({src:'duel',title:'대련 주간 보상 · '+DUEL_MODE[m].n+' '+x.rank+'위',r});}return true;}
const duelLeft=()=>Math.max(0,DUEL.day-(duelData().n|0));
const duelLock=()=>!sectFounded()?'전투를 한 판 마치면 문파가 열립니다':(SECT.load().lv.main|0)<DUEL.open?'장문전 Lv'+DUEL.open+'에 열립니다':'';
/* 대련에 나갈 수 없는 까닭. 직책과 수련은 겸할 수 있다 */
const duelBlock=q=>NOFIGHT[postOf(q)]||(q.deviation?'주화입마':injWhy(q));
/* 지금 배치. 없는 제자와 나갈 수 없는 제자는 뺀다 */
function duelAt(m){const L=DISC.load().list,n=m==='solo'?1:9;return Array.from({length:n},(_,i)=>L.find(q=>q.id===duelData()[m].at[i]&&!duelBlock(q))||null);}
const duelRng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

/* 제자의 전투 값. 판과 같은 계산(36_loadout)을 잠깐 빌려 쓰므로 자질·경지·재능·심법·장비·숙련이 모두 들어간다 */
function duelStat(q,npc=false){
  const D=DISC.load(),S=SECT.load(),keep={P,G:{...G},sect,study:D.study,wpn:S.wpn,head:DISC.head},own=D.own;
  try{
    sect=sectOf(eqWeapon(q.eq));newGame('');if(npc){D.own=Object.fromEntries(Object.keys(MUG).map(k=>[k,1]));const b=q.b||{};D.study=b.study||{};duelEld=b.el||0;S.wpn=b.wpn||null;DISC.head=()=>b.hs?{lv:DMAXLV,eq:{si:b.hs}}:null;}   // 상대에게는 내 문파가 아니라 그 배치에 적힌 보정을 쓴다
    P.dmgK=newbieK(q.lv);P.bonus+=.02*(q.lv-1)+.03*(q.wu??(q.st?.wu|0));
    const F={k:'head',q};hpInit(F);ldBuild(F);
    const L=P.ld,B=L.baseS,T=P.traits,w=L.w,mul=S=>[1,1.15,1.3][S.def.gr]*(1+S.out)*(1+S.inLv),
      hit=DUEL.hit*P.dmgK*atkMul()*P.eqAtk*(1+T.weapon),
      helps=L.cs.filter((S,i)=>S&&i&&!(S.def.role==='atk'&&S.def.dmg)).length,
      arts=L.cs.filter((S,i)=>S&&i&&S.def.role==='atk'&&S.def.dmg).map(S=>{const kind=['stab','line','hunt','venom','jab','drive'].includes(EXTRA_CS[S.id]?.[5])||['chh','nj2','yb2'].includes(S.id)?'one':'area';
        return{id:S.id,n:MUG[S.id].n,kind,cd:Math.max(DUEL.artCd,S.def.cd||5)*P.cdK,dmg:hit*mul(S)*DUEL[kind]};});
    const u={w,base:B.id,lv:q.lv,n:q.n,look:q.look,id:q.id,hp:P.maxHp*(1+DUEL.hpLv*(q.lv-1)),dmg:hit*mul(B)*(1+.08*helps)*rawCd(B.id),iv:(w==='dagger'?1:.9*swingCd(B.id))*P.cdK,
      take:P.dmgTake,vital:P.critK>1?1:0,crit:COMBAT_CFG.crit*(P.critK||1)+(T.sharp||0)+(P.formCrit||0),critM:COMBAT_CFG.critMul+(T.vital||0)+(P.critX||0),bal:duelBal(B.id),dodge:P.ignP||0,pen:P.pen||(B.def.sub==='axe'?.45:0),regen:P.regen||0,arts};
    // 한 판 동안 터지는 심법 고유 효과와 비전은 대련에서 정해진 값으로 대신한다
    const X=P.simU?.duel||{},k=(X.dmg||1)*(DUEL_SIM.bal[P.ld.sim?.id]||1)*(1+(P.yin||0)*DUEL_SIM.yin)*(Object.keys(P.sec).some(secretArt)?SECRET_DUEL.dmg:1);u.dmg*=k;for(const a of u.arts)a.dmg*=k;u.crit+=X.crit||0;u.hp*=(X.hp||1)*(1+(P.ultPow||0)*DUEL_SIM.water);
    u.take*=(X.take||1)*(1-(P.sap||0)*DUEL_SIM.sap)*(P.sec.shield?SECRET_DUEL.take:1)*(P.sec.reflect?SECRET_DUEL.back:1);if(P.sec.swiftStep)u.dodge+=SECRET_DUEL.dodge;
    return u;
  }finally{D.own=own;D.study=keep.study;duelEld=null;S.wpn=keep.wpn;DISC.head=keep.head;P=keep.P;Object.assign(G,keep.G);sect=keep.sect;}}
/* 전투력: 버티는 힘과 초당 피해의 곱을 제곱근으로 */
/* 대련에는 약화·외공·쇠약이 따로 없어 음·수·마 내공의 특징을 값으로 옮긴다 */
const DUEL_SIM={yin:.9,water:.5,sap:.8,
  bal:{tn:1.0,gg:1.05,cm:0.98,hb:0.99,jy:0.96,ht:0.99,sy:0.99,sg:0.97,tc:0.99,hw:1.02,tdg:1.05,bgg:1.05,jcg:1.02,yhg:0.96,weg:1.04,syy:1.05,tg:1.06,tbg:1.1,mmh:0.91,hbg:1.06,smj:0.96,bsm:1.04,tes:1.06,tys:1.01,tez:0.98,mdk:0.93,jws:1.01,cms:0.97}};   // 같은 등급 심법끼리 승률이 절반쯤 되도록 모의 대련으로 맞춘 피해 배수
const SECRET_DUEL={dmg:1.1,take:.92,back:.95,dodge:.05};
const duelDps=u=>(u.dmg/u.iv+u.arts.reduce((n,a)=>n+a.dmg*(a.kind==='area'?1.4:1)/a.cd,0))*(1+u.crit*(u.critM-1))*Math.sqrt((u.bal?.[0]||1)*(u.bal?.[1]||1));
const duelPower=u=>Math.round(Math.sqrt(u.hp/u.take/(1-Math.min(.5,u.dodge))*duelDps(u))*4);
const duelSum=L=>L.reduce((n,u)=>n+duelPower(u),0);

/* ---------- 순위표 ----------
   임의 문파는 번호(1 = 가장 셈)만으로 늘 똑같이 만들어진다. 다른 유저가 들어올 때도 같은 모양 {name, lv, at:[제자 또는 null]} 이면 그대로 겨룬다. */
/* 앞 순위는 강호 지도(47_world)의 이름난 문파 */
const DUEL_TOP=GW_SECT.map(s=>s[0]),DUEL_PRE=['청운','백학','철검','한월','비룡','금사','흑풍','설산','적송','운무','천검','벽하','자하','명월','풍뢰','낙양','태행','현무','은하','옥룡'],DUEL_SUF=['문','방','파','장','회'];
const DUEL_SUR=['남궁','제갈','사마','황보','독고','모용','단목','하후','백','진','위','설','곽','연'],DUEL_GIV=['휘','겸','무백','천','경','운','검성','묵','하진','상','비','청'];
const duelBotName=i=>DUEL_TOP[i-1]||DUEL_PRE[(i*7)%20]+DUEL_SUF[Math.floor(i/20)%5];
const duelBotLv=i=>Math.round(DUEL.lv[0]+(DUEL.lv[1]-DUEL.lv[0])*(DUEL.bots-i)/(DUEL.bots-1));
/* 순위 r 에 누가 있는가: 내 앞은 번호 그대로, 내 뒤는 한 칸씩 밀려 있다. 나면 0 */
const duelAtRank=(m,r)=>{const me=duelData()[m].rank;return r===me?0:r<me?r:r-1;};
const DUEL_LAY=[[5,2,8,3,0],[5,8,4,1,6],[2,5,8,3,4],[5,4,0,3,6],[2,8,4,3,0]];   // 칸 = 줄(0~2) × 3 + 깊이(0 뒤 · 1 가운데 · 2 앞)
const DUEL_FRONT=[5,2,8,4,1,7,3,0,6],DUEL_BACK=[3,0,6,4,1,7,5,2,8];
function duelBot(m,i){
  const rnd=duelRng(i*7919+(m==='solo'?5:9)),pick=a=>a[Math.floor(rnd()*a.length)],size=DUEL_MODE[m].size,lv=duelBotLv(i),top=(DUEL.bots-i)/(DUEL.bots-1),used=new Set(),ok=k=>CS_DEF[k].gr<=(lv<15?0:lv<30?1:2);
  // 40위 안은 세 명 진, 5위 안은 다섯 명 진을 쓴다
  const fk=size>1&&i<=40?pick(Object.keys(DUEL_FORM).filter(k=>ok(k)&&(DUEL_FORM[k].c.length===5)===(i<=5))):null;
  const one=(w,art)=>{let n;do n=pick(DUEL_SUR)+pick(DUEL_GIV);while(used.has(n));used.add(n);const set=art||pick(MAIN_OF[w].filter(ok)),cs=SETS[set].slice(1),
      q={id:-1-used.size,n,lv,apt:'gi',rlm:rlmOf({lv,rlm:undefined}),jl:Object.fromEntries(Object.keys(JLN).map(k=>[k,Math.round(5+3*top)])),st:{},pf:{},tal:null,look:{sex:pick(['m','f']),robe:pick(DYEK.robe),hair:pick(DYEK.hair)},eq:{cs:[...cs,null,null],ex:'cps',si:'tn',mv:'csb'}};
    for(const id of [...cs,'cps','tn'])q.pf[id]=PF_TIER.gi[Math.floor(top*4.6)-1]||0;return q;};
  const at=Array(9).fill(null);
  if(size===1)at[5]=one(pick(WPN_K));
  else if(fk){const w=CS_DEF[fk].w;for(const c of DUEL_FORM[fk].c)at[c]=one(w,fk);while(at.filter(Boolean).length<size){const v=rnd()<.5?'sword':'dagger';at[(v!=='dagger'?DUEL_FRONT:DUEL_BACK).find(c=>!at[c])]=one(v);}}
  else for(const c of pick(DUEL_LAY))at[c]=one(c%3===2?pick(['sword','blade']):c%3===0?'dagger':pick(WPN_K));
  return{name:duelBotName(i),lv,at};}
/* 기록(이름·제자·자리)을 전투 값으로 바꾼다 */
function duelTeam(rec,solo){const at=rec.at.map(q=>q&&duelStat(q,true));return{name:rec.name,lv:rec.lv,at,form:solo?null:duelForm(at.map(u=>u&&u.base)),power:duelSum(at.filter(Boolean))};}
/* 이번 상대의 순위. 앞뒤 10명 중 하나이고, 겨루기 전에는 화면을 다시 열어도 바뀌지 않는다 */
function duelNext(m){const x=duelData()[m],r=x.rank,rnd=duelRng((x.w+x.l+1)*7331+r*13+(m==='solo'?1:2)),last=DUEL.bots+1;
  const up=Math.min(DUEL.near,r-1),down=Math.min(DUEL.near,last-r),go=up&&(!down||rnd()<DUEL.up);return go?r-1-Math.floor(rnd()*up):r+1+Math.floor(rnd()*down);}
let duelMemo={};
function duelFoe(m){const r=duelNext(m),i=duelAtRank(m,r),k=m+i;if(duelMemo.k!==k)duelMemo={k,t:duelTeam(duelBot(m,i),m==='solo')};return{...duelMemo.t,rank:r,at:duelMemo.t.at.slice()};}

/* ---------- 전투 계산 (화면과 따로 돈다) ---------- */
const DUEL_W=360,DUEL_H=250,DUEL_DT=1/30;
function duelNew(mine,foe,seed){
  const rnd=duelRng(seed),U=[];
  const put=(at,side,form)=>{const solo=at.filter(Boolean).length===1,F=DUEL_FORM[form]||{};
    at.forEach((s,c)=>{if(!s)return;const d=solo?2:c%3,r=solo?1:Math.floor(c/3),R=solo?{}:DUEL.row[d],dir=side?-1:1;
      const x=DUEL_W/2-dir*(solo?96:52+(2-d)*46),y=solo?135:66+r*66+(d===1?14:0),sp=1+(R.spd||0)+(F.spd||0);
      U.push({...s,side,row:d,lane:r,x,y,hx:x,face:dir,mhp:s.hp,dmgK:(s.bal?.[solo?0:1]||1)*(1+(R.dmg||0)+(F.dmg||0))*(1-DUEL.luck+2*DUEL.luck*rnd()),take:s.take*(1-(R.take||0))*(1-(F.take||0)),crit:s.crit+(F.crit||0),dodge:Math.min(.5,s.dodge+(F.dodge||0)),sp,
        cd:.5+rnd()*.5,arts:s.arts.map((a,i)=>({...a,t:2+i*1.7+rnd()*1.2})),busy:0,atkT:0,hurtT:0,dead:0,out:0,anim:rnd()*3,tg:null});});};
  put(mine.at,0,mine.form);put(foe.at,1,foe.form);
  return{U,rnd,t:0,que:[],fx:[],done:false,win:false};}
const duelLive=(B,side)=>B.U.filter(u=>u.side===side&&!u.dead);
const duelHp=(B,side)=>{let a=0,b=0;for(const u of B.U)if(u.side===side){a+=Math.max(0,u.hp);b+=u.mhp;}return b?a/b:0;};
function duelHit(B,s,u,dmg,big){if(u.dead)return;
  if(B.rnd()<u.dodge){B.fx.push({k:'txt',x:u.x,y:u.y-46,s:'회피',c:'#cfe0ff',t:0,d:.7});return;}
  const cr=B.rnd()<s.crit,v=dmg*s.dmgK*(B.raid?1:1+DUEL.rage*Math.max(0,B.t-DUEL.sec))*(cr?s.critM:1)*(.92+B.rnd()*.16)*(u.take<1?u.take+(1-u.take)*(cr&&s.vital?1:s.pen||0):u.take),got=Math.min(v,u.hp);
  u.hp-=v;s.out+=got;u.hurtT=.18;if(u.beast)raidHit(B,s,got);
  B.fx.push({k:'txt',x:u.x+(B.rnd()-.5)*(u.beast?90:16),y:u.y-46-(u.beast?B.rnd()*40:0),s:fmt(Math.max(1,Math.round(v))),c:cr?'#ffd36b':big?'#ffb0a0':'#ffffff',big:cr||big,t:0,d:.75},{k:'hit',x:u.x,y:u.y-18,t:0,d:.22,fam:s.base});
  if(u.hp<=0){u.hp=0;u.dead=1;u.deadT=0;}}
function duelPick(B,u){const L=duelLive(B,1-u.side);if(!L.length)return null;
  const far=v=>Math.hypot(v.x-u.x,(v.y-u.y)*1.3);
  return L.sort((a,b)=>(u.w==='dagger'?a.row-b.row:0)||far(a)-far(b))[0];}   // 검은 가까운 적(앞줄), 암기는 뒷줄부터
function duelStepB(B){
  if(B.done)return;const dt=DUEL_DT;B.t+=dt;
  for(const f of B.fx)f.t+=dt;B.fx=B.fx.filter(f=>f.t<f.d);
  for(const q of B.que)q.t-=dt;for(const q of B.que.filter(q=>q.t<=0))q.f();B.que=B.que.filter(q=>q.t>0);
  const seq=Math.floor(B.t/dt)%2?B.U:B.U.slice().reverse();   // 먼저 움직이는 쪽을 번갈아 바꾼다
  for(const u of seq){u.anim+=dt;
    if(u.dead){u.deadT+=dt;continue;}
    if(u.beast){raidStep(B,u,dt);continue;}if(B.raid&&raidState(B,u,dt)){u.move=false;continue;}
    u.atkT=Math.max(0,u.atkT-dt);u.hurtT=Math.max(0,u.hurtT-dt);u.busy-=dt;u.cd-=dt*u.sp;for(const a of u.arts)a.t-=dt*u.sp;u.move=false;
    if(u.regen)u.hp=Math.min(u.mhp,u.hp+u.mhp*u.regen*dt);
    if(!u.tg||u.tg.dead)u.tg=duelPick(B,u);const v=u.tg;if(!v)continue;
    const dx=v.x-u.x,dy=v.y-u.y,d=Math.hypot(dx,dy),range=(u.w!=='dagger'?DUEL.reach:DUEL.far)+(v.r||0);u.face=dx<0?-1:1;
    if(d>range){if(u.busy<=0){const s=105*dt*(.8+.2*u.sp)/d;u.x+=dx*s;u.y+=dy*s;u.move=true;}continue;}
    if(u.w!=='dagger'&&Math.abs(dy)>16&&u.busy<=0)u.y+=Math.sign(dy)*40*dt;
    if(u.busy>0)continue;
    const a=u.arts.find(a=>a.t<=0),ang=Math.atan2(dy,dx);
    if(a){a.t=a.cd;u.busy=.55;u.atkT=.4;u.cd=Math.max(u.cd,.55);
      const area=a.kind==='area',fly=u.w==='dagger'?Math.min(.45,d/420):.12;
      B.fx.push({k:'name',x:u.x,y:u.y-62,s:a.n,c:artColor(a.id),t:0,d:1});
      if(!area)B.fx.push(u.w!=='dagger'?{k:'thrust',x:u.x,y:u.y-16,a:ang,len:Math.max(96,d+34),fam:setOf(a.id),t:0,d:.36,art:1}:{k:'dart',x:u.x,y:u.y-16,tx:v.x,ty:v.y-16,fam:setOf(a.id),t:0,d:fly,art:1});
      B.que.push({t:fly,f:()=>{if(area){B.fx.push({k:'area',x:v.x,y:v.y-8,r:DUEL.r,fam:setOf(a.id),t:0,d:.6});for(const e of duelLive(B,1-u.side))if(Math.hypot(e.x-v.x,e.y-v.y)<=DUEL.r)duelHit(B,u,e,a.dmg,true);}else duelHit(B,u,v,a.dmg,true);}});
    }else if(u.cd<=0){u.cd=u.iv;u.atkT=.3;u.busy=.12;u.flip=!u.flip;
      const thrust=CS_DEF[u.base].basic==='thrust',fly=u.w==='dagger'?Math.min(.45,d/420):.08;
      B.fx.push(u.w==='dagger'?{k:'dart',x:u.x,y:u.y-16,tx:v.x,ty:v.y-16,fam:u.base,t:0,d:fly}:thrust?{k:'thrust',x:u.x,y:u.y-16,a:ang,len:78,fam:u.base,t:0,d:.28}:{k:'slash',x:u.x,y:u.y-16,a:ang,r:CHOP[u.base]?64:48,fam:u.base,flip:u.flip,t:0,d:.28});
      B.que.push({t:fly,f:()=>duelHit(B,u,v,u.dmg)});}}
  // 같은 편끼리 겹치지 않게 살짝 밀어낸다
  for(let i=0;i<B.U.length;i++)for(let j=i+1;j<B.U.length;j++){const a=B.U[i],b=B.U[j];if(a.dead||b.dead||a.beast||b.beast)continue;const dx=b.x-a.x,dy=(b.y-a.y)*1.5,d=Math.hypot(dx,dy);if(d<26){const p=(26-d)*.12,s=(dy||i-j)<0?-1:1;a.y-=s*p;b.y+=s*p;}}
  for(const u of B.U){u.x=Math.max(20,Math.min(DUEL_W-20,u.x));u.y=Math.max(52,Math.min(DUEL_H-12,u.y));}
  const m=duelLive(B,0).length,f=duelLive(B,1).length;
  if(!m||!f||B.t>=(B.raid?RAID.sec:120)){B.done=true;B.win=!f&&!!m||(!!m&&!!f&&duelHp(B,0)>duelHp(B,1));}}   // 한쪽의 체력이 모두 0이 되면 끝. 30초부터 피해가 커져 반드시 끝난다
const duelRun=B=>{while(!B.done)duelStepB(B);return B;};

const duelOut=B=>B.U.filter(u=>!u.side).map(u=>({n:u.n,out:Math.round(u.out),dead:u.dead}));
/* 횟수·승패·은자·숙련·임무. 받은 은자를 돌려준다 */
function duelReward(m,qs,win){const d=duelData(),x=d[m],gold=win?DUEL.win:DUEL.lose;d.n=(d.n|0)+1;coinOf().n+=COIN.duel[win?'win':'lose'];x[win?'w':'l']++;x.wn=(x.wn|0)+1;
  store.set('gh-gold',String(ACC.gold+gold));rlGold('duel',gold);for(const q of qs)pfAdd(q,DUEL.pf[win?1:0]);DISC.save();SECT.save();msHit('arena');return gold;}
/* 한 번 겨루기: 횟수를 쓰고 결과·보상을 바로 저장한다 */
function duelPlay(m,rnd=Math.random){
  const S=SECT.load();duelWeek(S);const at=duelAt(m),qs=at.filter(Boolean),d=duelData(S),x=d[m];
  if(duelLock()||!duelLeft()||qs.length!==DUEL_MODE[m].size)return null;
  const mine={at:at.map(q=>q&&duelStat(q)),form:m==='solo'?null:duelForm(at.map(q=>q&&duelArt(q)))},foe=duelFoe(m);
  const seed=Math.floor(rnd()*2**31),end=duelRun(duelNew(mine,foe,seed)),win=end.win,gold=win?DUEL.win:DUEL.lose,was=x.rank;
  duelReward(m,qs,win);if(win&&foe.rank<was)x.rank=foe.rank;   // 앞 순위를 이기면 그 자리를 차지한다
  SECT.save();
  return{m,mine,foe,seed,win,gold,was,rank:x.rank,out:duelOut(end)};}

/* ---------- 화면 ---------- */
/* 개인전은 「문파 이름 + 제자 이름」으로 보인다 (사용자 12/31) */
const duelOne=t=>t.at.find(Boolean)?.n||'',duelVsName=(m,t)=>t.name+(m==='solo'?' '+duelOne(t):'');
function duelTitle(sect,who){const b=el_('b');if(who)b.append(el_('span','dSect',sect),who);else b.textContent=sect;return b;}
let duelTab='solo',duelSel=0,duelShow=null;
const duelImg=new Image();duelImg.src='assets/duel-arena.webp';
function duelHost(){let m=$('#duelM');if(!m){m=el_('section','screen modal');m.id='duelM';m.setAttribute('aria-label','대련');m.append(el_('div','mw'),el_('p','z-toast mwToast'));$('#stage').append(m);}return m;}
function duelOpen(){const why=duelLock();if(why){devToast('',why);return;}SND.sfx('sfx_click');sectTick();if(duelTab==='raid'){duelTab='solo';duelSel=0;}if(duelWeek())SECT.save();show('#'+duelHost().id,true);netSync();duelRender();}
function duelClose(){duelShow=null;show('#duelM',false);lobbyInfo();}
/* 칸을 고르고 제자를 누르면 들어간다. 이미 들어간 제자를 누르면 자리를 옮긴다 */
function duelPut(m,i,id){const x=duelData()[m],n=m==='solo'?1:9,at=Array.from({length:n},(_,k)=>x.at[k]??null);
  const q=id==null?null:DISC.load().list.find(q=>q.id===id);if(id!=null&&(!q||duelBlock(q)))return false;
  const old=at.indexOf(id);if(id!=null&&old<0&&at[i]==null&&at.filter(v=>v!=null).length>=(m==='solo'?1:5))return false;
  if(id!=null&&old>=0)at[old]=at[i];at[i]=id;x.at=at;SECT.save();return true;}
function duelAuto(m){const size=m==='solo'?1:5,L=DISC.load().list.filter(q=>!duelBlock(q)).map(q=>({q,p:duelPower(duelStat(q))*(m==='raid'?raidEl(simFamily(q),raidBeast()):1)})).sort((a,b)=>b.p-a.p).slice(0,size).map(o=>o.q);
  if(m==='solo'){duelData()[m].at=[L[0]?.id??null];SECT.save();return;}
  const at=Array(9).fill(null),front=[5,2,8,4,1],back=[3,0,6,4,1,7];for(const q of L){const c=(eqWeapon(q.eq)!=='dagger'?front:back).find(c=>at[c]==null)??at.indexOf(null);at[c]=q.id;}
  duelData()[m].at=at;SECT.save();}
function duelCell(m,i,q,sel,fk){const b=btn_('duelCell'+(sel?' sel':'')+(q?'':' none'),null,()=>{duelSel=i;SND.sfx('sfx_click');duelRender();});b.dataset.cell=i;b.setAttribute('aria-pressed',String(sel));
  b.setAttribute('aria-label',(m==='solo'?'출전':['위','중간','아래'][Math.floor(i/3)]+' '+DUEL.row[i%3].n)+' 칸 '+(q?q.n:'비어 있음'));
  if(q)b.append(gradeCard({k:'q',id:q.id},'duelFace',72,92),el_('b',null,q.n),el_('small',null,SETS[duelArt(q)]?.[0]||'Lv'+q.lv));else b.append(el_('i',null,'+'));if(fk&&DUEL_FORM[fk].c.includes(i))b.classList.add('jin');return b;}
/* 칸과 제자 목록. 대련과 신수레이드가 함께 쓴다 */
const duelAgain=()=>duelTab==='raid'?raidRender():duelRender();
function duelPlace(m,at,qs,a,c){const fk=m==='solo'?null:duelForm(at.map(q=>q&&duelArt(q)));
  if(m==='solo'){const g=el_('div','duelOne');g.append(duelCell(m,0,at[0],true));a.append(g);}
  else{const g=el_('div','duelGrid');for(const r of DUEL.row){const h=el_('div','duelRow');h.append(el_('b',null,r.n),el_('small',null,r.d));g.append(h);}for(let i=0;i<9;i++)g.append(duelCell(m,i,at[i],i===duelSel,fk));a.append(g);
    const f=btn_('duelJin'+(fk?' on':''),null,duelBook),near=fk?null:duelNear(at);f.append(el_('b',null,fk?DUEL_FORM[fk].n+' 발동':'진법 없음'),el_('small',null,fk?'모두 '+formTxt(DUEL_FORM[fk]):near||'같은 무공 제자를 정해진 자리에 세우면 발동합니다'),el_('em',null,'진법 보기 ›'));a.append(f);}
  const act=el_('div','asgBtns');act.append(btn_('svBtn','자동 배치',()=>{duelAuto(m);SND.sfx('sfx_click');duelAgain();}));
  const cur=at[m==='solo'?0:duelSel],off=btn_('svBtn','빼기',()=>{duelPut(m,m==='solo'?0:duelSel,null);SND.sfx('sfx_click');duelAgain();});off.disabled=!cur;act.append(off);a.append(act);
  c.append(el_('h4','eqTitle',m==='solo'?'나갈 제자 1명':'나갈 제자 '+qs.length+'/5 · 칸을 고르고 제자를 누르세요'));
  const list=el_('div','duelList');
  const rows=DISC.load().list.map(q=>({q,why:duelBlock(q)})).sort((p,q)=>!!p.why-!!q.why||q.q.lv-p.q.lv);
  for(const {q,why} of rows){const on=qs.includes(q),b=btn_('duelPick'+(on?' on':'')+(why?' off':''),null,()=>{
      const i=m==='solo'?0:duelSel;if(!duelPut(m,i,q.id)){devToast('','다섯 명이 모두 찼습니다. 바꿀 제자의 칸을 먼저 고르세요');return;}
      SND.sfx('sfx_click');if(m!=='solo'){const nx=duelAt(m),e=[5,4,2,8,3,1,7,0,6].find(k=>!nx[k]);if(nx.filter(Boolean).length<5&&e!=null)duelSel=e;}duelAgain();});
    b.disabled=!!why;b.append(gradeCard({k:'q',id:q.id},'duelFace',72,92),el_('b',null,q.n),el_('small',null,why||WPN[eqWeapon(q.eq)].n+' · Lv'+q.lv),el_('small',null,SETS[duelArt(q)]?.[0]||''));if(m==='raid'&&!why){const el=simFamily(q),k=raidEl(el,raidBeast());b.append(el_('em',k>1?'good':k<1?'bad':'',(el?qiElements[el]:'무')+(k>1?' ▲':k<1?' ▼':'')));}list.append(b);}
  if(!rows.length)list.append(el_('p','sd','제자가 없습니다. 객잔에서 모집하세요.'));c.append(list);}
function duelRender(){
  const box=duelHost().firstChild,m=duelTab,D=duelData(),x=D[m],at=duelAt(m),qs=at.filter(Boolean),size=DUEL_MODE[m].size,keep=box.querySelector('.duelBody')?.scrollTop||0,left=duelLeft();
  duelShow=null;box.className='mw duelSet';box.textContent='';
  const head=el_('div','mwHead');head.append(btn_('mwBack','‹',duelClose),el_('h2',null,'대련'),el_('span','duelLeft','오늘 '+left+'/'+DUEL.day+'번'));head.firstChild.setAttribute('aria-label','로비로');box.append(head);
  const tabs=el_('div','mbTabs');for(const k in DUEL_MODE){const b=btn_('svBtn'+(k===m?' red':''),DUEL_MODE[k].n,()=>{duelTab=k;duelSel=0;SND.sfx('sfx_click');duelRender();});b.setAttribute('aria-pressed',String(k===m));tabs.append(b);}box.append(tabs);
  const body=el_('div','duelBody'),a=el_('div','mwCard'),c=el_('div','mwCard');
  const st=qs.map(q=>duelStat(q)),power=duelSum(st),net=netUse(),wait=NET.st==='load',foe=net||wait?null:duelFoe(m),myRank=net?netRank(m):x.rank;
  const vs=el_('div','duelVs'),side=(t,n,s,who)=>{const e=el_('div');e.append(el_('small',null,t),duelTitle(n,who),el_('span',null,s));return e;};
  vs.append(side((wait?'순위 확인 중':myRank?myRank+'위':'미등록')+' · 우리 문파',SECT.load().name||'우리 문파','전투력 '+(qs.length?fmt(power):'—'),m==='solo'&&at[0]?at[0].n:''),el_('em',null,'VS'),!foe?side(net?'앞뒤 10명 중':'상대','무작위','대련을 누르면 정해집니다'):side(foe.rank+'위 · Lv'+foe.lv,foe.name,'전투력 '+fmt(foe.power)+(foe.form?' · '+DUEL_FORM[foe.form].n:''),m==='solo'?duelOne(foe):''));
  const sc=el_('div','duelScore');sc.append(el_('span',null,x.w+'승 '+x.l+'패 · 이번 주 '+(x.wn|0)+'번'));if(net)sc.append(btn_('svBtn'+(netNew()?' red':''),'방어 기록'+(netNew()?' '+netNew():''),duelLog));const rk=btn_('svBtn','순위표',()=>duelRanks(m));rk.disabled=wait;sc.append(rk);a.append(vs,sc);
  if(NET.st==='err')a.append(el_('p','duelOff','서버에 연결되지 않아 이 기기의 순위로 겨룹니다'));else if(net&&!myRank)a.append(el_('p','duelOff','배치를 마치면 방어 팀으로 등록되고 맨 아래 순위에서 시작합니다'));netLater(m);
  duelPlace(m,at,qs,a,c);body.append(a,c);box.append(body);
  const foot=el_('div','duelFoot'),go=btn_('duelGo',wait?'순위를 불러오는 중…':!left?'오늘 대련을 모두 했습니다':qs.length<size?(size===1?'제자를 고르세요':'제자 '+(size-qs.length)+'명을 더 배치하세요'):'대련',()=>duelGo(m));go.disabled=wait||!left||qs.length<size;foot.append(el_('small',null,'승리 은자 '+fmt(DUEL.win)+(!foe?' · 앞 순위면 그 자리 차지':foe.rank<x.rank?' · '+foe.rank+'위 차지':' · 순위 유지')+' / 패배 은자 '+fmt(DUEL.lose)+' · 순위 유지'),go);
  box.append(foot);body.scrollTop=keep;}
/* 순위표: 상위 10곳과 내 앞뒤 10곳, 이번 주 보상 */
function duelRanks(m){SND.sfx('sfx_click');duelHost().querySelectorAll('.asgSheet').forEach(e=>e.remove());
  const o=el_('div','asgSheet'),box=el_('div'),head=el_('div','asgHead'),close=()=>o.remove(),x=duelData()[m],net=netUse(),me=net?netRank(m):x.rank,last=DUEL.bots+1;o.addEventListener('click',e=>{if(e.target===o)close();});box.setAttribute('role','dialog');box.setAttribute('aria-label',DUEL_MODE[m].n+' 순위표');
  head.append(el_('b',null,DUEL_MODE[m].n+' 순위표'),btn_('svBtn','닫기',close));box.append(head);
  const [,g,f]=duelPrize(me||999),need=me>50?DUEL.weekMin:1,end=Date.parse(msDates().wk+'T00:00:00+09:00')+7*DAY_MS;
  box.append(el_('p','sd',(me?'지금 '+me+'위':'아직 등록 전')+' · 주간 보상 은자 '+fmt(g)+(f?' · 비급 조각 '+f:'')+((x.wn|0)<need?' (이번 주 '+need+'번 이상 참가하면 받습니다)':'')+' · 정산까지 '+durTxt(Math.max(60,Math.ceil((end-SNOW())/60000)*60))));
  const w=el_('div','duelPrize');let a=1;for(const [r,gold,sc] of DUEL.week){w.append(el_('span',null,(r===Infinity?a+'위부터':a===r?r+'위':a+'~'+r+'위')),el_('b',null,'은자 '+fmt(gold)+(sc?' · 조각 '+sc:'')+' · 코인 '+coinWeek('duel',r)+(r===1?' · 칭호':'')));a=r+1;}box.append(w);
  const list=el_('ol','duelRanks'),rows=[],bot=i=>({name:duelBotName(i),who:m==='solo'?duelOne(duelBot(m,i)):'',tx:'Lv'+duelBotLv(i)});let prev=0;
  if(net)for(const w of NET.b[m]?.rows||[])rows.push({r:w.rank,...(w.user?{name:netCut(w.name,12),who:m!=='solo'?'':w.user===netName()?duelAt(m)[0]?.n||netCut(w.who||'',10):netCut(w.who||'',10),tx:w.user===netName()?'나':'유저 · Lv'+(w.lv|0),me:w.user===netName(),user:1}:bot(w.bot))});
  else for(let r=1;r<=last;r++)if(r<=10||Math.abs(r-me)<=DUEL.near){const i=duelAtRank(m,r);rows.push({r,...(i?bot(i):{name:SECT.load().name||'우리 문파',who:m==='solo'?duelAt(m)[0]?.n||'':'',tx:'나',me:1})});}
  for(const w of rows){if(w.r!==prev+1)list.append(el_('li','sep','⋯'));prev=w.r;const li=el_('li',w.me?'me':w.user?'user':'');li.append(el_('span','rk',w.r+'위'),duelTitle(w.name,w.who),el_('small',null,w.tx));list.append(li);}
  box.append(list);o.append(box);duelHost().append(o);list.querySelector('.me')?.scrollIntoView({block:'center'});}
/* 자리를 옮기면 발동할 수 있는 진을 알려 준다 */
function duelNear(at){const L=at.filter(Boolean).map(duelArt),k=Object.keys(DUEL_FORM).find(k=>L.filter(a=>a===k).length>=DUEL_FORM[k].c.length);return k?DUEL_FORM[k].n+'을 쓸 수 있습니다. 자리를 맞춰 보세요':'';}
/* 진법책: 자리 그림과 효과. 제자가 충분하면 바로 그 진으로 세운다 */
function duelBook(){SND.sfx('sfx_click');duelHost().querySelectorAll('.asgSheet').forEach(e=>e.remove());
  const o=el_('div','asgSheet'),box=el_('div'),head=el_('div','asgHead'),close=()=>o.remove();o.addEventListener('click',e=>{if(e.target===o)close();});box.setAttribute('role','dialog');box.setAttribute('aria-label','진법');
  head.append(el_('b',null,'진법'),btn_('svBtn','닫기',close));box.append(head,el_('p','sd','같은 무공을 1초식으로 장착한 제자가 표시된 자리에 서면 발동합니다. 효과는 다섯 명 모두에게 걸립니다.'));
  const ok=DISC.load().list.filter(q=>!duelBlock(q)),n=k=>ok.filter(q=>duelArt(q)===k).length,list=el_('div','duelBook');
  for(const k of Object.keys(DUEL_FORM).sort((a,b)=>(n(b)>=DUEL_FORM[b].c.length)-(n(a)>=DUEL_FORM[a].c.length))){const F=DUEL_FORM[k],need=F.c.length,can=n(k)>=need&&ok.length>=5,r=el_('div','duelBookRow'+(can?' can':'')),g=el_('div','duelMini'),t=el_('div');
    for(let i=0;i<9;i++)g.append(el_('i',F.c.includes(i)?'on':''));g.setAttribute('aria-hidden','true');
    t.append(el_('b',null,F.n),el_('small',null,SETS[k][0]+' '+need+'명 · 보유 '+n(k)+'명'),el_('span',null,formTxt(F)));const b=btn_('svBtn'+(can?' red':''),'배치',()=>{duelLine(k);close();SND.sfx('sfx_reward');duelAgain();});b.disabled=!can;b.setAttribute('aria-label',F.n+'으로 배치');r.append(g,t,b);list.append(r);}
  box.append(list);o.append(box);duelHost().append(o);}
function duelLine(k){const F=DUEL_FORM[k],rank=DISC.load().list.filter(q=>!duelBlock(q)).map(q=>({q,p:duelPower(duelStat(q))})).sort((a,b)=>b.p-a.p).map(o=>o.q),at=Array(9).fill(null),core=rank.filter(q=>duelArt(q)===k).slice(0,F.c.length);
  F.c.forEach((c,i)=>at[c]=core[i].id);for(const q of rank.filter(q=>!core.includes(q)).slice(0,5-core.length)){const c=(eqWeapon(q.eq)!=='dagger'?[5,2,8,4,1,7,3,0,6]:[3,0,6,4,1,7,5,2,8]).find(c=>at[c]==null);at[c]=q.id;}
  duelData()[duelTab==='raid'?'raid':'team'].at=at;SECT.save();}
async function duelGo(m){if(duelShow)return;const wait=duelShow={};await prepareBattle();if(duelShow!==wait)return;
  let r=null;if(netUse()){const b=$('#duelM .duelGo');if(b){b.disabled=true;b.textContent='상대를 찾는 중…';}try{r=await duelPlayNet(m);}catch(e){console.warn('duel',e);if(duelShow===wait){duelShow=null;NET.st='err';duelRender();devToast('','서버에 연결되지 않았습니다. 이 기기의 순위로 겨룹니다');}return;}if(duelShow!==wait)return;}else r=duelPlay(m);duelShow=null;if(!r){duelRender();return;}lobbyInfo();duelFight(r);}

/* ---------- 대련 화면 ---------- */
const duelSpr=u=>buildDiscSpr(WPN[u.w].body,u.look||{robe:'blue',hair:'blk'});
function duelFight(r){
  duelHost().querySelectorAll('.asgSheet').forEach(e=>e.remove());
  const box=duelHost().firstChild,V=duelShow={r,box,B:r.raid?raidNew(r.mine,r.beast,r.seed):duelNew(r.mine,r.foe,r.seed),spd:+store.get('gh-duelspd')===2?2:1,intro:1.3,acc:0,last:performance.now(),end:0};
  box.className='mw duelPlay';box.textContent='';
  const top=el_('div','duelTop'),one=s=>V.B.U.find(u=>u.side===s),bar=(n,s)=>{const e=el_('div','duelBar'+(s?' foe':'')),t=el_('div'),i=el_('i');t.append(i);e.append(el_('small',null,r.raid&&s?'이번 주 신수':r.replay?s?'방어 · 나':'도전':s?r.foe.user?'상대 유저':'상대':'나 · '+(ACC.id||'무명객')),duelTitle(n,r.m==='solo'?one(s).n:''),t);V['bar'+s]=i;return e;};
  V.clock=el_('span','duelClock','VS');top.append(bar(r.replay?r.mine.name:SECT.load().name||'우리 문파',0),V.clock,bar(r.foe.name,1));
  const view=el_('div','duelView'),cvs=el_('canvas');cvs.setAttribute('aria-label','대련 전투 화면');view.append(cvs);V.cv=cvs;V.view=view;
  const foot=el_('div','duelCtl'),jin=k=>k?DUEL_FORM[k].n+' · '+formTxt(DUEL_FORM[k]):'',sp=btn_('svBtn',V.spd+'×',()=>{V.spd=V.spd===1?2:1;store.set('gh-duelspd',String(V.spd));sp.textContent=V.spd+'×';});sp.setAttribute('aria-label','대련 배속 바꾸기');
  foot.append(el_('b',null,r.raid?'신수레이드':DUEL_MODE[r.m].n),sp,btn_('svBtn red','전투 스킵',()=>{V.intro=0;duelRun(V.B);V.end=9;}));V.foot=foot;
  // 양쪽 제자의 모습과 체력
  const team=el_('div','duelTeams');V.rows=[];
  for(const s of [0,1]){const col=el_('div',s?'foe':'');const F=s?r.foe.form:r.mine.form;if(F)col.append(el_('p',null,jin(F)));
    if(r.raid&&s){V.score=el_('b','raidNow','0');V.tier=el_('small');col.append(el_('small',null,'준 피해량'),V.score,V.tier);}
    for(const u of V.B.U.filter(u=>u.side===s&&!u.beast)){u.spr=duelSpr(u);const e=el_('div','duelUnit'),cv=el_('canvas'),t=el_('div'),b=el_('div','duelHpBar'),i=el_('i'),hp=el_('small');cv.width=cv.height=160;const body=WPN[u.w].body;if(u.spr)drawDiscPortrait(cv,u.spr.idle[0].n,body,true);
      b.append(i,hp);t.append(el_('b',null,u.n+' Lv'+u.lv),b);e.append(cv,t);col.append(e);V.rows.push({u,e,i,hp});}team.append(col);}
  box.append(foot,top,view,team);
  SND.sfx('sfx_boss_spawn',{vol:.5});requestAnimationFrame(duelFrame);}
function duelFrame(now){const V=duelShow;if(!V||!V.B)return;if(!$('#duelM').classList.contains('on'))return;
  const real=Math.min(.1,(now-V.last)/1000);V.last=now;
  if(V.intro>0)V.intro-=real;else if(!V.B.done){V.acc+=real*V.spd;while(V.acc>=DUEL_DT&&!V.B.done){V.acc-=DUEL_DT;const n=V.B.fx.length;duelStepB(V.B);duelSound(V.B.fx.filter(f=>f.t===0));}}
  else{V.end+=real;for(const f of V.B.fx)f.t+=real;V.B.fx=V.B.fx.filter(f=>f.t<f.d);for(const u of V.B.U){u.anim+=real;u.move=false;u.atkT=0;u.hurtT=0;if(u.dead)u.deadT+=real;}}
  V.bar0.style.width=duelHp(V.B,0)*100+'%';if(V.r.raid){const v=raidScore(V.B),i=raidTier(v),nx=RAID.tier[i+1];V.score.textContent=fmt(v);V.tier.textContent=(i+1)+'단계'+(nx?' · 다음 '+fmt(nx[0]):' · 최고 단계');V.bar1.style.width=(1-V.B.t/RAID.sec)*100+'%';V.clock.textContent=String(Math.ceil(Math.max(0,RAID.sec-V.B.t)));}else V.bar1.style.width=duelHp(V.B,1)*100+'%';for(const {u,e,i,hp} of V.rows){i.style.width=u.hp/u.mhp*100+'%';hp.textContent=fmt(Math.ceil(u.hp))+'/'+fmt(Math.ceil(u.mhp));e.classList.toggle('dead',!!u.dead);}
  duelDraw(V);if(V.B.done&&V.end>.9&&!V.shown){V.shown=1;(V.r.raid?raidEnd:duelEnd)(V);}requestAnimationFrame(duelFrame);}
function duelSound(L){for(const f of L){if(f.k==='slash'||f.k==='thrust')SND.sfx('sfx_sword_slash',{vol:.35,gap:.08});else if(f.k==='dart')SND.sfx('sfx_dart',{vol:.35,gap:.08});else if(f.k==='area')SND.sfx('sfx_sword_energy',{vol:.45,gap:.1});}}
const DUEL_AREA={mh:'d_petal',shb:'d_petal',mist:'d_fog',tlm:'d_net',tjh:'h_taegeuk',nj:'h_storm',moon:'h_storm',dm:'b_slam',pd:'b_slam',bs:'b_slam'};
function duelFx(g,f,Y){const t=f.t/f.d,S=n=>FXS[n],fade=Math.min(1,(1-t)*3);g.save();g.translate(f.x,Y(f.y+16)-16);g.imageSmoothingEnabled=false;
  if(f.k==='slash'&&S('h_cres')){const s=S('h_cres'),fr=s.fr[Math.min(s.fr.length-1,Math.floor(t*1.5*s.fr.length))];g.rotate(f.a);if(f.flip)g.scale(1,-1);g.globalAlpha=.75*fade;const k=f.r/62;g.drawImage(bladeFrame(fr,f.fam==='tjh'?(f.flip?'tjB':'tjA'):f.fam),-s.cw*k*.3,-s.ch*k/2,s.cw*k,s.ch*k);}
  else if(f.k==='thrust'&&S('h_thrust')){const s=S('h_thrust');let i=0;while(i<4&&t>=THR_AT[i+1])i++;g.rotate(f.a);g.globalAlpha=(f.art?.95:.72)*fade;const kx=f.len/THR_TIP,ky=f.art?.75:.5;g.drawImage(bladeFrame(s.fr[i],f.fam,THR_TINT[f.fam]||artColor(f.fam)),0,-s.ch*ky/2,s.cw*kx,s.ch*ky);}
  else if(f.k==='dart'&&S('d_arts')){const s=S('d_arts'),dx=f.tx-f.x,dy=Y(f.ty+16)-Y(f.y+16),k=f.art?.75:.45,i=DART_IX[f.fam]??0;g.translate(dx*t,dy*t);g.rotate(Math.atan2(dy,dx));g.drawImage(s.fr[i*2+(Math.floor(f.t*12)&1)],-s.cw*k+8,-s.ch*k/2,s.cw*k,s.ch*k);}
  else if(f.k==='area'){const n=DUEL_AREA[f.fam],s=n&&S(n);g.scale(1,.72);g.globalAlpha=.85*fade;
    if(s){g.rotate(t*1.2);const i=Math.min(s.fr.length-1,Math.floor(t*s.fr.length)),r=f.r*(.6+.4*Math.min(1,t*3));g.drawImage(['moon','nj'].includes(f.fam)?bladeFrame(s.fr[i],f.fam):s.fr[i],-r,-r,2*r,2*r);}
    else if(S('h_cres')){const c=S('h_cres'),fr=bladeFrame(c.fr[Math.min(c.fr.length-1,Math.floor(t*1.4*c.fr.length))],f.fam),k=f.r/70;for(let i=0;i<3;i++){g.save();g.rotate(i*2.094+t*2.4);g.drawImage(fr,f.r*.1,-c.ch*k/2,c.cw*k*.85,c.ch*k);g.restore();}}}
  else if(f.k==='raid')raidFx(g,f,t);
  else if(f.k==='hit'){g.globalAlpha=1-t;g.fillStyle='#fff6d0';for(let i=0;i<4;i++){g.save();g.rotate(i*1.57+.5);g.fillRect(4+t*12,-1,7*(1-t),2);g.restore();}}
  else if(f.k==='txt'||f.k==='name'){g.globalAlpha=Math.min(1,(1-t)*2.5);g.font=(f.k==='name'?'800 13px':'700 '+(f.big?14:10)+'px')+' "Noto Sans KR",sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#120c08';g.lineJoin='round';const y=-t*(f.k==='name'?8:16);g.strokeText(f.s,0,y);g.fillStyle=f.c;g.fillText(f.s,0,y);}
  g.restore();}
function duelDraw(V){
  const c=V.cv,w=V.view.clientWidth,h=V.view.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(!w||!h)return;
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}
  const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;g.fillStyle='#2b2a2c';g.fillRect(0,0,w,h);
  const own=V.r.raid?raidBg(V.r.beast):null,bg=own?.naturalWidth?own:duelImg,z=bg===own?1.17:1;   // 신수 전장은 바닥이 37%부터라 조금 키워 위로 올린다
  if(bg.naturalWidth){const k=Math.max(w/bg.naturalWidth,h/bg.naturalHeight),iw=bg.naturalWidth*k,ih=bg.naturalHeight*k;g.imageSmoothingEnabled=true;g.drawImage(bg,(w-iw*z)/2,(h-ih)/2-(z>1?ih*.133:0),iw*z,ih*z);}
  // 전투 좌표를 그림의 돌바닥(위에서 28~80%)에 맞춘다. 세로로 긴 화면에서는 위아래로 더 벌린다
  const ih=Math.max(h,w*896/1342),k=Math.min(w/DUEL_W,ih*.52/190),ys=Math.max(1,Math.min(1.55,ih*.46/(190*k))),Y=y=>150+(y-150)*ys;
  g.translate(w/2,h/2+ih*.055);g.scale(k,k);g.translate(-DUEL_W/2,-150);
  const B=V.B,cyc=(a,sp,t)=>a[Math.floor(t*sp)%a.length];
  for(const f of B.fx)if(f.k==='area')duelFx(g,f,Y);
  for(const u of B.U.slice().sort((a,b)=>a.y-b.y)){if(u.beast){raidDrawBeast(g,u,Y(u.y),V);continue;}const S=u.spr;if(!S)continue;const y=Y(u.y);g.imageSmoothingEnabled=false;
    let fr;if(u.dead){fr=S.death[Math.min(S.death.length-1,Math.floor(u.deadT*9))];g.globalAlpha=Math.max(.35,1-u.deadT*.5);}
    else fr=u.atkT>0?S.atk[Math.min(S.atk.length-1,Math.floor((1-u.atkT/.4)*S.atk.length))]:u.hurtT>0?S.hurt[0]:u.move?cyc(S.walk,9,u.anim):cyc(S.idle,4,u.anim);
    if(!u.dead){g.globalAlpha=.55;g.fillStyle=u.side?'#e0414f':'#4f9bff';g.beginPath();g.ellipse(u.x,y-2,16,5,0,0,6.283);g.fill();g.globalAlpha=1;}
    const im=u.hurtT>.13?(u.face<0?fr.wf:fr.wn):u.face<0?fr.f:fr.n;g.drawImage(im,Math.round(u.x-(u.face<0?S.ax2:S.ax)),Math.round(y-S.h+2));g.globalAlpha=1;
    if(!u.dead){g.fillStyle='#120c08';g.fillRect(u.x-17,y-53,34,5);g.fillStyle=u.side?'#e0414f':'#53c26a';u.vis=Math.max(u.hp,(u.vis??u.mhp)-u.mhp*.012);g.fillStyle='#fff0c0';g.fillRect(u.x-16,y-52,32*u.vis/u.mhp,3);g.fillStyle=u.side?'#e0414f':'#53c26a';g.fillRect(u.x-16,y-52,32*u.hp/u.mhp,3);
      g.font='700 10px "Noto Sans KR",sans-serif';g.textAlign='center';g.lineWidth=2.5;g.strokeStyle='#120c08';g.strokeText(u.n,u.x,y+11);g.fillStyle=u.side?'#ffc9bd':'#c9ecff';g.fillText(u.n,u.x,y+11);}}
  for(const f of B.fx)if(f.k!=='area'&&f.k!=='name')duelFx(g,f,Y);
  for(const f of B.fx)if(f.k==='name')duelFx(g,f,Y);   // 초식 이름은 맨 위에
  if(V.intro>0){g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=Math.min(1,V.intro*2);g.fillStyle='rgba(12,8,5,.72)';g.fillRect(0,h*.4,w,64);g.textAlign='center';g.fillStyle='#ffe2a0';g.font='800 22px "Nanum Myeongjo",serif';const F=V.r.mine.form,E=V.r.foe.form;
    g.fillText(F||E?(F?DUEL_FORM[F].n+' 발동':'진법 없음')+(E?'  對  '+DUEL_FORM[E].n:''):V.r.raid?'신수레이드':DUEL_MODE[V.r.m].n,w/2,h*.4+30);g.font='400 12px "Noto Sans KR",sans-serif';g.fillStyle='#f6ead0';g.fillText(V.r.raid?V.r.foe.name+' · 60초 동안 피해를 주세요':V.r.replay?duelVsName(V.r.m,V.r.mine)+' 도전':'상대 · '+duelVsName(V.r.m,V.r.foe),w/2,h*.4+51);g.globalAlpha=1;}}
function duelEnd(V){const r=V.r,o=el_('div','duelRes'),c=el_('div');c.setAttribute('role','alertdialog');c.setAttribute('aria-label','대련 결과');SND.sfx(r.win?'sfx_level_up':'sfx_hurt');V.foot.querySelectorAll('button').forEach(b=>b.disabled=true);
  if(r.replay){c.append(el_('h3',r.win?'win':'lose',r.win?'방어 성공':'방어 실패'),el_('p',null,'도전자 · '+duelVsName(r.m,r.mine)),btn_('svBtn red','닫기',()=>{duelShow=null;duelRender();duelLog();}));o.append(c);V.box.append(o);return;}
  c.append(el_('h3',r.win?'win':'lose',r.win?'승리':'패배'),el_('p',null,'상대 · '+duelVsName(r.m,r.foe)));
  c.append(el_('p','duelRank'+(r.rank<r.was?' up':''),r.rank<r.was?'순위 '+r.was+'위 → '+r.rank+'위':r.wait?'순위는 다시 연결되면 반영됩니다':'순위 유지 · '+r.rank+'위'+(r.win&&r.foe.rank>r.was?' (뒤 순위와의 대련)':'')));
  const top=Math.max(1,...r.out.map(u=>u.out));for(const u of r.out){const e=el_('div','duelOut'),t=el_('div'),i=el_('i');i.style.width=u.out/top*100+'%';t.append(i);e.append(el_('b',null,u.n),t,el_('span',null,fmt(u.out)));c.append(e);}
  c.append(el_('p','duelGain','은자 +'+fmt(r.gold)+' · 무훈 코인 +'+COIN.duel[r.win?'win':'lose']+' · 숙련 +'+DUEL.pf[r.win?1:0]+'판'));
  const b=el_('div','asgBtns'),again=btn_('svBtn red','다시 대련 '+duelLeft()+'/'+DUEL.day,()=>{const m=r.m;duelShow=null;duelRender();duelGo(m);});again.disabled=!duelLeft();b.append(btn_('svBtn','배치로',()=>{duelShow=null;duelRender();}),again);c.append(b);o.append(c);V.box.append(o);}
