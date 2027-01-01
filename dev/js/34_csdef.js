/* ---------- 1단계: 무공 정의 (초식·심법·외공·경공) · 상수 · 숙련 ---------- */
const RS=0.7,RS_R=1.9,KB_RS=0.7;              // 근접·범위 반경 / 원거리 사거리 / 밀려남 거리 (기획px → 월드)
const RNG_D=320*RS_R;                          // 암기 조준 거리
const GR=['입문','상승','절세'];
const EL_N={none:'무',metal:'금',wood:'목',water:'수',fire:'화',earth:'토'},YY_N={yin:'음',yang:'양',demon:'마'};
const GEN={wood:'fire',fire:'earth',earth:'metal',metal:'water',water:'wood'}; // 심법 속성 → 상생 초식 속성
const SLOT_LV={cs:[1,10,20,30,40],ex:5,sim:5,mv:1,ult:30,bj:41};   // cs[0]=주공격, cs[1..4]=초식1~4, bj=비전
const BJ_RLM=4,BJ_MSG='비전 칸은 초절정에 열립니다 (준비 중)';   // 비전 칸: 초절정(rlm 4, 경지 개편 때 열림). 무공 목록과 얻는 법은 2c
const LVM=[1,1.25,1.5],SIM_LVM=[1,1.5,2],MV_CDM=[1,.9,.8];
const DASHCD=4,DASH_T=0.18,DASH_POST=0.12;
/* 경공 부가 효과(2a). wind=능운보 바람 자국, quake=금강보 땅울림. 피해·범위·시간은 여기 한 곳에서 고친다.
   땅울림 피해 = 그 제자의 주초식 1타(mainHit) × dmg × 성취 보정 */
const MVFX={wind:{r:26,gap:18,life:1.5,slow:.3,dur:2,tick:.1},quake:{r:80,dmg:.8}};
const BRK_T=2,BLEED_T=3,BLEED_P=0.05;
const SKIP_GOLD=50,LV_HEAL=0.10;
/* 판 보상 (ECONOMY §2 rev3): 통과한 파 n마다 은자 40+n, 정예·중간 보스·100파 클리어 덤. 등급 배율은 1등급(1)만 있다. 금자 0 */
const RUN={base:40,elite:50,boss:200,clear:1000,g:1,frag:{elite:1,boss:2,clear:5},xp:{wave:40,elite:100,boss:500},pfWave:30};
/* 생명력: 적 피해 = 내 최대 생명력 × 비율 × 강호 등급(1단계 1). 판 안에서 최대 생명력은 늘지 않는다 */
const NEWBIE_DMG=0.5,NEWBIE_END=30;   // 저레벨 제자 피해 보정: Lv1 +50% → Lv30 0% (선형)
const newbieK=lv=>1+NEWBIE_DMG*Math.max(0,Math.min(1,(NEWBIE_END-(lv||1))/(NEWBIE_END-1)));
const HURT_INV=0.6,HIT_R={mob:.10,elite:.24,boss:.30,pat:.30},GRADE_ATK=[1,1,1.3,1.6,2.0,2.5];
const CH_DR=0.02,CH_DR_MAX=0.20;               // 체질 1당 받는 피해 -2%, 최대 -20%
const NGC=[1,2,4],PRICE=[['gold',1000],['gold',2000],['geum',4]];   // 새 무공 내공 비용·원래 값 (실제 값은 아래 gradeCost)


/* 타격 종류: 경직(초) / 밀려남(기획px) / 강인도 깎기 */
/* 무기 (사용자 2027-01-01: 도 추가). art = 무공 갈래, who = 쓰는 사람, body = 캐릭터 그림(33_look), basic = 기본 1초식 */
const WPN={sword:{n:'검',art:'검법',who:'검객',body:'hwasan',basic:'sj',third:'원형 베기'},dagger:{n:'암기',art:'암기',who:'암기술사',body:'dang',basic:'bd',third:'팔방 비도'},blade:{n:'도',art:'도법·부법',who:'도객',body:'blade',basic:'dm',third:'내려찍기'},spear:{n:'창',art:'창법·봉법',who:'창객',body:'spear',basic:'yk',third:'관통 창기'},fist:{n:'권장',art:'권법·장법',who:'권사',body:'fist',basic:'tj',third:'장풍'}};
const WPN_K=Object.keys(WPN),bodyOf=q=>WPN[eqWeapon(q.eq)].body,sectOf=w=>w==='dagger'?'dang':'hwasan';   // sectOf = 전투 계열(근접·암기)
const MOT={punch:{st:.1,kb:18,po:1},swing:{st:.12,kb:24,po:1},cleave:{st:.3,kb:16,po:3},chop:{st:.25,kb:68,po:2},slash:{st:.15,kb:40,po:1},thrust:{st:.15,kb:12,po:1},qi:{st:.15,kb:12,po:1},throw:{st:.05,kb:6,po:.5},mvhit:{st:.15,kb:0,po:.5},quake:{st:.15,kb:18,po:.5},dot:{st:0,kb:0,po:0}};

/* 기본 초식 22종. role: main(주공격 칸 전용) / atk(공격형) / mod(강화형). impl: base/legacy/new */
const csd=(w,gr,role,impl,pf,mot,rh,dmg,cd,lv3)=>({w,gr,role,impl,pf,mot,rh,dmg,cd,lv3});
const CS_DEF={
 sj:csd('sword',0,'main','base',null,'slash',0,45,0,'area'),
 ny:csd('sword',1,'mod','legacy','ny','qi',0,18,0,null),
 iyc:csd('sword',1,'mod','legacy','dbl','slash',0,45,0,null),
 mh:csd('sword',2,'atk','legacy','mh','qi',.25,30,0,'area'),
 ygs:csd('sword',2,'mod','legacy','fly','qi',0,20,0,null),
 yus:csd('sword',1,'main','new',null,'thrust',0,38,0,'area'),
 nj:csd('sword',2,'atk','legacy','nj','qi',.25,28,0,'cnt'),
 moon:csd('sword',2,'atk','legacy','moon','qi',.25,40,0,'cnt'),
 tjh:csd('sword',2,'atk','legacy','tjh','qi',.25,30.5,0,'area'),
 dwg:csd('sword',2,'atk','new',null,'qi',0,80,5,'area'),
 syg:csd('sword',2,'main','new',null,'qi',0,10,0,'area'),   // 틱(sygTick 0.25초)이 주기라 rh 없음
 lh:csd('sword',0,'main','new',null,'thrust',0,39,0,'area'),dch:csd('dagger',0,'main','new',null,'throw',0,20,0,'cnt'),cdp:csd('dagger',1,'main','new',null,'throw',0,20,0,'cnt'),odj:csd('dagger',2,'main','new',null,'throw',0,20,0,'cnt'),
 tj:csd('fist',0,'main','new',null,'punch',0,34,0,'area'),csj:csd('fist',1,'main','new',null,'punch',0,34,0,'area'),my:csd('fist',2,'main','new',null,'punch',0,34,0,'area'),gk:csd('fist',2,'main','new',null,'punch',0,34,0,'area'),bm:csd('fist',2,'main','new',null,'punch',0,34,0,'area'),pr:csd('fist',1,'main','new',null,'punch',0,34,0,'area'),
 /* 봉은 창과, 대부는 도와 한 계열. sub 는 아래에서 붙인다 */
 nh:csd('spear',0,'main','new',null,'swing',0,50,0,'area'),pu:csd('spear',1,'main','new',null,'swing',0,50,0,'area'),hm:csd('spear',2,'main','new',null,'swing',0,50,0,'area'),gw:csd('spear',2,'main','new',null,'swing',0,50,0,'area'),gs:csd('blade',0,'main','new',null,'cleave',0,50,0,'area'),ps:csd('blade',1,'main','new',null,'cleave',0,50,0,'area'),gc:csd('blade',2,'main','new',null,'cleave',0,50,0,'area'),ms:csd('blade',2,'main','new',null,'cleave',0,50,0,'area'),
 /* 혈교·살문·녹림·장강수로채 (71_sects3) */
 hmd:csd('blade',2,'main','new',null,'chop',0,70,0,'area'),mbd:csd('dagger',2,'main','new',null,'throw',0,20,0,'cnt'),nrb:csd('blade',2,'main','new',null,'cleave',0,50,0,'area'),prg:csd('spear',2,'main','new',null,'swing',0,50,0,'area'),
 /* 해남파 (70_sects2) */
 hpg:csd('sword',1,'main','new',null,'thrust',0,39,0,'area'),nhc:csd('spear',2,'main','new',null,'thrust',0,39,0,'area'),
 /* 문파 도·창·권장 (69_sects) */
 cmd:csd('blade',2,'main','new',null,'chop',0,70,0,'area'),hwd:csd('blade',2,'main','new',null,'chop',0,70,0,'area'),akc:csd('spear',2,'main','new',null,'thrust',0,39,0,'area'),bbj:csd('fist',2,'main','new',null,'punch',0,34,0,'area'),yyj:csd('fist',2,'main','new',null,'punch',0,34,0,'area'),
 /* 문파 검법 (68_sword) */
 jwg:csd('sword',2,'main','new',null,'slash',0,45,0,'area'),bng:csd('sword',2,'main','new',null,'thrust',0,39,0,'area'),sil:csd('sword',1,'main','new',null,'slash',0,45,0,'area'),yug:csd('sword',1,'main','new',null,'slash',0,45,0,'area'),cpg:csd('sword',1,'main','new',null,'thrust',0,39,0,'area'),
 mk:csd('sword',2,'main','new',null,'slash',0,45,0,'area'),
 bd:csd('dagger',0,'main','base',null,'throw',0,20,0,'cnt'),
 cj:csd('dagger',0,'atk','legacy','cj','throw',.25,10,0,'area'),
 gt:csd('dagger',0,'mod','legacy','pierce','throw',0,20,0,null),
 md:csd('dagger',1,'mod','legacy','poison','throw',0,20,0,null),
 yb:csd('dagger',1,'main','new',null,'throw',0,20,0,'cnt'),
 shb:csd('dagger',1,'atk','new',null,'throw',0,24,3,'cnt'),
 chh:csd('dagger',1,'atk','new',null,'throw',0,35,5,'cnt'),
 py:csd('dagger',2,'atk','legacy','py','throw',0,12,0,'cnt'),
 mist:csd('dagger',2,'atk','legacy','mist','throw',.25,9,0,'area'),
 tlm:csd('dagger',2,'main','new',null,'throw',0,18,0,'cnt'),
 byt:csd('dagger',2,'atk','new',null,'throw',0,90,7,'area'),
 dm:csd('blade',0,'main','new',null,'chop',0,70,0,'area'),
 gp:csd('blade',1,'main','new',null,'chop',0,70,0,'area'),
 pd:csd('blade',2,'main','new',null,'chop',0,70,0,'area'),
 yk:csd('spear',0,'main','new',null,'thrust',0,39,0,'area'),
 yr:csd('spear',1,'main','new',null,'thrust',0,39,0,'area'),
 bs:csd('spear',2,'main','new',null,'thrust',0,39,0,'area')};
// 무기의 동작과 내공 속성은 성질과 독립이다.
const NATURES={
  쾌:{effect:'속도',ids:['sx','iyc','ygs','yus','nj','bd','yb','chh','py','gp','yr','lh','dch','pu','gw','ms','tj','my','bng','cpg','akc','hpg','mbd','nrb']},
  중:{effect:'위력',ids:['sj','tsap','dwg','tjh','gt','md','byt','dm','pd','yk','bs','mk','cdp','hm','gs','gc','csj','gk','bm','jwg','sil','cmd','yyj','hmd']},
  환:{effect:'범위',ids:['ny','leaf','mh','bud','moon','syg','cj','shb','mist','tlm','odj','nh','ps','pr','yug','hwd','bbj','nhc','prg']}
};
const NATURE_RATE={쾌:.05,중:.05,환:.05,극:.03};
const NATURE_EXTRA={hmd:'환',mbd:'극',nrb:'중',prg:'중',nhc:'중',cmd:'극',hwd:'중',akc:'극',bbj:'중',yyj:'극',jwg:'극',bng:'극',cdp:'극',odj:'중',mk:'극',mk2:'환',mk3:'극',yr:'환',bs:'극',yk3:'환',yr3:'극',bs2:'극',gp:'환',pd:'극',dm3:'극',pd3:'극',tsap:'극',mh:'쾌',ygs:'극',nj:'극',moon:'중',tjh:'환',dwg:'극',syg:'쾌',py:'환',mist:'중',tlm:'극',byt:'극'};
function natureLabel(id){
  return (CS_DEF[id]?.natures||[]).map(n=>n+' · '+(NATURES[n]?.effect||'치명타')+' +'+Math.round(NATURE_RATE[n]*100)+'%').join(' / ');
}
function natureBonus(slots){
  const bonus={쾌:0,중:0,환:0,극:0};
  for(const slot of slots)for(const n of slot.def.natures)bonus[n]+=NATURE_RATE[n];
  return bonus;
}
const SIM_DEF={tn:{gr:0,el:'none'},gg:{gr:0,el:'metal'},cm:{gr:0,el:'wood'},hb:{gr:0,el:'water'},jy:{gr:0,el:'fire'},ht:{gr:0,el:'earth'},
 sy:{gr:0,el:null,yy:'yin'},sg:{gr:0,el:null,yy:'yang'},tc:{gr:1,el:'water'},hw:{gr:1,el:'earth'},tdg:{gr:1,el:'none'},tg:{gr:2,el:'none'},
 /* 속성마다 입문·상승·절세가 하나씩 (사용자 2027-01-01) */
 bgg:{gr:1,el:'metal'},jcg:{gr:1,el:'wood'},yhg:{gr:1,el:'fire'},weg:{gr:1,yy:'yin',el:null},syy:{gr:1,yy:'yang',el:null},
 tbg:{gr:2,el:'metal'},mmh:{gr:2,el:'wood'},hbg:{gr:2,el:'water'},smj:{gr:2,el:'fire'},bsm:{gr:2,el:'earth'},tes:{gr:2,yy:'yin',el:null},tys:{gr:2,yy:'yang',el:null},
 /* 문파 심법 (사용자 2027-01-02): 종남 태을심결, 당가 만독신공, 남궁 제왕신공, 마교 천마신공(마) */
 tez:{gr:2,el:'water'},odh:{gr:2,yy:'yin',el:null},mdk:{gr:2,yy:'yin',el:null},jws:{gr:2,el:'none'},cms:{gr:2,yy:'demon',el:null}};
/* 심법 고유 효과. 수치는 임시값. s = 판 안 레벨·숙련으로 커지는 값(crit 치명타, critX 치명타 피해, atk 판 안 공격력, spd 공격 속도, take 받는 피해, gi 기세),
   나머지는 고정이고 58_secret 이 처리한다. duel = 대련·신수레이드에서 대신 쓰는 값 */
const SIM_UNI={tn:{d:'40초마다 생명력 8% 회복',tn:40},
 bgg:{d:'치명타 +4%p',s:{crit:.04}},jcg:{d:'생명력 50% 이하이면 회복 2배',low:2},tc:{d:'받는 피해 -5% · 공격 속도 +4%',s:{take:.05,spd:.04}},yhg:{d:'치명타 피해 +15%p',s:{critX:.15}},
 hw:{d:'판 안 공격력 +6%',s:{atk:.06}},weg:{d:'약화 지속 3초 → 5초',weakT:5},syy:{d:'기세 충전 +15%',s:{gi:.15}},
 tbg:{d:'3초마다 다음 공격이 반드시 치명타',k:'metal',cd:3,duel:{crit:.08}},mmh:{d:'쓰러질 때 한 판에 한 번 생명력 20%로 다시 일어남',k:'wood',hp:.2,duel:{hp:1.15}},
 hbg:{d:'8초마다 주변 적에게 한기 피해와 3초 둔화',k:'water',cd:8,r:170,t:3,hit:1.5,duel:{take:.95}},smj:{d:'처치한 적이 폭발해 주변에 피해',k:'fire',r:70,hit:.25,duel:{dmg:1.06}},
 bsm:{d:'20초마다 최대 생명력 10%의 보호막',k:'earth',cd:20,hp:.1,duel:{take:.92}},tes:{d:'약화된 적이 쓰러지면 주변 적도 약화',k:'yin',r:110,duel:{dmg:1.05}},
 tys:{d:'생명력 70% 이상이면 피해 +6%',k:'yang',at:.7,dmg:.06,duel:{dmg:1.07}},
 odh:{d:'가까운 적이 저절로 중독되고, 중독된 적의 공격력 -10%',k:'venom',r:125,foe:.1,duel:{dmg:1.1,take:.96}},
 tez:{s:{spd:.12},d:'공격 속도 +12% · 경공을 쓰면 물결이 둘레의 적을 치고 3초 동안 받는 피해 -15%',k:'flow',t:3,take:.85,r:110,hit:1.2,duel:{take:.88}},mdk:{d:'중독된 적에게 주는 피해 +10% · 중독된 적이 쓰러지면 독이 주변에 번짐',k:'poison',dmg:.1,r:90,duel:{dmg:1.2}},
 jws:{d:'가까운 적 한 명마다 피해 +1.5% (최대 +12%)',k:'emperor',r:150,each:.015,max:.12,duel:{dmg:1.06}},cms:{d:'가까이 있는 적은 맞지 않아도 쇠약해지고, 쇠약한 적에게 주는 피해 +20%',k:'demon',r:130,dmg:.2,duel:{take:.84,dmg:1.08}}};
/* 무속성 심법: 모든 초식 피해 [입문, 상승, 절세] */
const SIM_NONE=[.05,.1,.2];
const EX_DEF={ycg:{gr:1},cps:{gr:0},gj:{gr:2}};
const MV_DEF={csb:{gr:0},nwb:{gr:0},ggb:{gr:0},ysb:{gr:1},ayb:{gr:1},ppb:{gr:1},pjb:{gr:1},hy:{gr:2},dsm:{gr:2}};

/* MUG(31_disc) 확장. OLD_IDS = 옛 클라이언트가 아는 id (저장 거울에 넣어도 되는 것) */
// 미정 초식 이름·수치와 개방 레벨은 임시 조정값이다.
// 무공별 후속 초식, 공격 방식, 특수공격, 이펙트 색상
const COMMON_CS={
 ygs:'공격할 때마다 비검이 날아가 적을 꿰뚫는다.',
 iyc:'1초식이 한 번 더 발동한다. 추가타는 무기 3타에 포함되지 않는다.',
 cj:'주변 적의 발밑에 철질려를 뿌려 지속 피해와 둔화를 준다.',
 byt:'가까운 적에게 벽력탄을 던져 범위 피해를 준다.',
 gt:'비도 관통 수 또는 검의 타격 대상 수를 늘린다.',
 md:'1초식에 중독을 부여한다.',
 chh:'주변 적을 추적하는 독침을 발사한다.'
};
/* 태극회류(태극혜검 3초식). r = 반경 기본 + 단계마다 10, dmg = 0.25초마다 (사용자 12/31) */
const TJ={r:90,dmg:15},tjR=()=>(TJ.r+10*P.tjh)*(P.sx.tjh?1.15:1)*P.natureArea;
const COMMON_COLOR={tjA:'#ff3b46',tjB:'#2f8bff',ygs:'#87eeff',iyc:'#ffda69',cj:'#b3caff',gt:'#ffdb92',md:'#9bff76',chh:'#83efcd',byt:'#ff8453'};
const retiredBase=id=>typeof id==='string'&&/^[a-z]+[23]$/.test(id)&&COMMON_CS[id.slice(0,-1)]?id.slice(0,-1):id;
const ART_BOOK={
  sj:['삼재검법','선인지로','태산압정','sweep','stab',{atk:.15},'#95e6ff'],
  ny:['낙엽검법','낙엽비화','만엽귀근','line','fan',{speed:.15},'#b4ed48'],
  mh:['매화검법','매화산개','매향추혼','quake','hunt',{area:.25},'#ff84ad'],
  yus:['유성검법','성광관일','유성낙하','line','quake',{speed:.2},'#aadaff'],
  nj:['뇌전일섬','섬전연격','뇌운진','fan','quake',{crit:.12},'#b7aaff'],
  moon:['월하난무','초승월','만월영','wave','quake',{area:.15,speed:.1},'#c5dcff'],
  tjh:['태극혜검','양의분광','태극회류','fan','quake',{area:.15,guard:.05},'#ff9279'],
  dwg:['단월검강','반월파','잔월관천','wave','line',{atk:.25},'#dfb5ff'],
  syg:['태청검','태청검기','태청유영','wave','hunt',{speed:.15,area:.1},'#7bffdc'],
  bd:['비도술','쌍비연','비도관일','fan','line',{count:1},'#ffca68'],
  yb:['연환비도','회풍비도','유영추적','wave','hunt',{bounce:1},'#ffb05c'],
  shb:['산화비영','화영분광','낙화진','fan','quake',{area:.2},'#ffd3da'],
  py:['폭우이화','이화산침','폭우관심','fan','line',{count:3},'#afeaff'],
  mist:['만천독무','독무추혼','독운폭산','venom','quake',{area:.25},'#ce95ff'],
  tlm:['천라지망','천라추혼','지망산개','hunt','fan',{count:2,speed:.1},'#ddaaff'],
  dm:['단문도법','횡단참','개산도','cross','slam',{atk:.15},'#ffb84d'],
  gp:['광풍쾌도','연풍참','선풍도','flurry','spin',{speed:.2},'#4fe6c6'],
  pd:['패도무쌍','파산격','무쌍난무','rift','havoc',{atk:.15,area:.15},'#ff5a48'],
  yk:['육합창법','난나찰','회마창','jab','turn',{atk:.15},'#8fc8ff'],
  yr:['유룡창법','용아연격','잠룡승천','drive','rise',{speed:.15,area:.1},'#4ff0a0'],
  bs:['파천신창','관일격','만창낙우','lance','rain',{atk:.15,crit:.08},'#c58bff'],
  lh:['육합검법','육합연환','육합관일','fan','line',{crit:.06},'#bfe3ff'],
  dch:['독침술','독침난사','추독침','fan','venom',{atk:.15,speed:.15},'#9be86a'],
  cdp:['칠독표','칠독추혼','칠보단혼','venom','quake',{atk:.1,speed:.08},'#3fd68a'],
  odj:['오독장','독룡장','오독만연','palm','plague',{atk:.1,area:.15},'#c3e63a'],
  tj:['태조장권','연환권','백보권','combo','farfist',{speed:.12},'#f2dfb0'],
  csj:['철사장','열사연장','철사진악','palms','quakep',{atk:.1,area:.1},'#c98a5a'],
  my:['무영신권','무영연타','무영파천장','ghost','bigwave',{speed:.12,crit:.08},'#b9c4ff'],
  gk:['금강신권','금강권풍','금강부동','doublew','guardb',{atk:.12,guard:.05},'#ffd24a'],
  bm:['복마권법','복마연환','복마진천','arcs','smite',{atk:.15},'#ff8f6a'],
  pr:['파룡장','잠룡장','비룡장','dragonp','dragons',{atk:.1,speed:.05},'#4ad6b0'],
  nh:['나한곤법','나한횡소','나한타지','brush','pole',{area:.12},'#e8b35a'],
  pu:['풍운곤법','풍권잔운','회풍낙곤','whirlw','twist',{speed:.15},'#7fd6c8'],
  hm:['항마신곤','항마연환','금강진마','chain','quell',{atk:.12,area:.12},'#ff9d2e'],
  gw:['걸왕봉법','취보난타','걸왕포효','drunk','roar',{speed:.12,crit:.08},'#58c27a'],
  gs:['개산부법','벽산일격','회선부','cleft','boomer',{atk:.15},'#d98b4a'],
  ps:['파석부법','연환파석','열지부','triple','xrift',{atk:.1,area:.12},'#c9b08a'],
  gc:['개천부법','개천일월','혼돈파','giant','chaos',{atk:.15,crit:.08},'#ff6a3c'],
  ms:['만수부법','맹호박살','군수질주','pounce','stampede',{atk:.1,speed:.1},'#b8c23a'],
  hmd:['혈마도법','혈해참','혈마강림','bloodarc','bloodz',{atk:.1,area:.1},'#ff5a6e'],
  mbd:['무영비도','암영표','무영살수','shadowd','assn',{count:1,crit:.08},'#a9b0e0'],
  nrb:['녹림부법','벌목참','산적난입','lumber','raiders',{atk:.1,speed:.08},'#8fc46a'],
  prg:['파랑곤법','격랑','장강대해','billow','bigriver',{area:.18},'#6fd0e8'],
  hpg:['해풍검법','파랑연격','해일','surf','tide',{area:.1,speed:.05},'#7fdcf0'],
  nhc:['남해창법','교룡출수','남해풍랑','seadr','storm',{atk:.1,area:.12},'#6fb8ff'],
  cmd:['천마도법','천마참','마염군림','demonw','abyss',{atk:.15,crit:.06},'#f0566a'],
  hwd:['혼원도법','혼원일기','혼원벽력','onebr','thund3',{area:.2},'#d8b48a'],
  akc:['악가창법','연주창','파진일격','volley','breakf',{atk:.1,speed:.12},'#ffb08a'],
  bbj:['빙백장','한빙장','빙백천하','icep','icew',{area:.15,guard:.05},'#a8e6ff'],
  yyj:['열양장','열화장','태양폭렬','flamep','sunb',{atk:.15},'#ff9a5a'],
  jwg:['제왕검법','제왕군림','창궁무애','reign','azure',{atk:.12,area:.1},'#8fa8ff'],
  bng:['분광검법','분광난영','일섬천리','splitl','rays',{speed:.12,crit:.06},'#ffe98a'],
  sil:['사일검법','낙일','관일홍','sunset','sunbow',{atk:.12},'#ffa552'],
  yug:['유운검법','유운회검','운해만리','cloud','seacl',{area:.15},'#a9e2ee'],
  cpg:['청풍검법','청풍난무','청풍회랑','breeze','vortex',{speed:.15},'#8fe6ac'],
  mk:['무극검법','무극파','무극귀일','surge','whole',{crit:.08,area:.1},'#ffcf5a'],
};
const artColor=id=>ART_BOOK[setOf(id)]?.[6]||COMMON_COLOR[id]||'#ffe396';
const BONUS_LABEL={atk:'공격력',speed:'공격속도',area:'범위',crit:'치명타',guard:'받는 피해',reach:'사거리',count:'발사 수',bounce:'도탄'};
function artLabel(key){
  return Object.entries(ART_BOOK[key][5]).map(([k,v])=>BONUS_LABEL[k]+(k==='guard'?' −':' +')+(v<1?Math.round(v*100)+'%':v)).join(' · ');
}
const FORMS={
 sweep:['slash',38,3,'뒤에서 앞으로 긴 종베기','쾌'],stab:['thrust',55,5,'전방 집중 찌르기','중'],
 line:['thrust',38,3,'관통','쾌'],quake:['quake',55,5,'주변 충격파','중'],
 fan:['qi',18,4,'세 갈래 발사','환'],hunt:['qi',36,3,'적 추적','쾌'],
 venom:['throw',27,4,'추적 · 중독','쾌'],wave:['qi',46,4,'넓은 관통파','중']
};
/* 도법 2·3초식 (처리는 59_blade) */
Object.assign(FORMS,{cross:['chop',110,4,'앞을 크게 가로로 베어 밀어낸다','환'],slam:['quake',150,5,'앞을 내려찍어 땅을 울리고 기절시킨다','중'],flurry:['chop',40,4,'세 번 잇달아 벤다','쾌'],
 spin:['slash',18,6,'2초 동안 돌며 주위를 벤다','환'],rift:['quake',70,6,'땅이 앞으로 갈라지며 차례로 터진다','중'],havoc:['quake',55,7,'주위 다섯 곳을 잇달아 내려친다','환']});
/* 창법 2·3초식 (처리는 60_spear) */
Object.assign(FORMS,{jab:['thrust',46,3,'세 번 이어 길게 찌른다','쾌'],turn:['thrust',105,5,'앞을 찌르고 몸을 돌려 뒤까지 찌른다','중'],drive:['thrust',22,5,'용의 이빨처럼 여섯 번 몰아 찌른다','쾌'],
 rise:['qi',95,5,'용의 기운이 앞으로 뛰쳐나가 꿰뚫는다','환'],lance:['thrust',190,6,'긴 창기가 앞을 한 줄로 꿰뚫는다','중'],rain:['thrust',75,7,'하늘에서 창 일곱 자루가 쏟아진다','환']});
/* 무극검법 2·3초식 (37_combat) */
Object.assign(FORMS,{surge:['chop',75,5,'넓은 검기로 앞의 적을 멀리 밀어낸다','중'],whole:['slash',95,7,'주위를 크게 한 번 벤다 · 치명타 확률 3배','환']});
/* 문파 검법 2·3초식 (68_sword) */
Object.assign(FORMS,{reign:['quake',80,5,'둘레를 검압으로 짓눌러 2초 둔화','중'],azure:['qi',140,7,'하늘만큼 큰 검기가 앞을 꿰뚫는다','환'],splitl:['thrust',23,5,'빛이 갈라지듯 여덟 번 몰아 찌른다','쾌'],rays:['thrust',80,7,'빛줄기 다섯 갈래가 멀리 꿰뚫는다','환'],
 sunset:['quake',100,5,'가까운 적에게 해가 떨어지듯 터져 기절시킨다','중'],sunbow:['qi',34,6,'햇살 검기 다섯이 적을 쫓는다','쾌'],cloud:['slash',26,5,'구름처럼 세 번 돌며 주위를 벤다','환'],seacl:['qi',62,7,'구름 물결 세 갈래가 밀려가며 2초 둔화','중'],
 breeze:['qi',26,4,'바람 검기가 세 번 잇달아 나간다','쾌'],vortex:['slash',22,6,'커다란 회오리가 천천히 앞을 휩쓴다','환']});
/* 혈교·살문·녹림·장강수로채 2·3초식 (71_sects3) */
Object.assign(FORMS,{bloodarc:['chop',115,5,'앞을 크게 베고 맞은 적마다 생명력 0.6% 회복 (최대 3%)','중'],bloodz:['quake',32,8,'2.4초 동안 둘레의 피를 빨아들여 피해와 회복','환'],shadowd:['throw',54,4,'적의 등 뒤 여섯 곳에서 비도가 날아든다','쾌'],assn:['throw',230,7,'가장 튼튼한 적 셋을 벤다 · 다치지 않은 적에게 1.5배','중'],
 lumber:['cleave',48,5,'좌우로 네 번 거칠게 내리벤다','쾌'],raiders:['cleave',20,6,'도끼 다섯 자루가 사방으로 나갔다 돌아온다','환'],billow:['swing',52,5,'세 번, 갈수록 크게 휘두르고 물결로 밀어낸다','중'],bigriver:['swing',75,7,'주위를 휩쓸고 물결 여섯 갈래가 퍼진다','환']});
/* 해남파 2·3초식 (70_sects2) */
Object.assign(FORMS,{surf:['thrust',46,4,'물결치듯 네 번 이어 찌른다','쾌'],tide:['qi',62,6,'커다란 물결 세 갈래가 적을 멀리 밀어낸다','환'],seadr:['qi',62,5,'교룡 세 마리가 적을 쫓아 꿰뚫는다','쾌'],storm:['quake',23,7,'둘레로 풍랑 다섯이 퍼지고 큰 용이 앞을 꿰뚫는다','환']});
/* 문파 도·창·권장 2·3초식 (69_sects) */
Object.assign(FORMS,{demonw:['chop',125,5,'앞을 크게 베고 마기가 뻗어 나간다 · 쇠약','중'],abyss:['quake',130,7,'둘레의 적을 끌어당겨 내려친다 · 쇠약','환'],onebr:['slash',56,5,'주위를 두 번 크게 베고 밀어낸다','환'],thund3:['quake',90,6,'앞으로 세 번, 갈수록 크게 내려찍는다','중'],
 volley:['thrust',48,5,'숨 쉴 틈 없이 아홉 번 찌른다','쾌'],breakf:['thrust',150,7,'다섯 갈래로 길게 꿰뚫고 기절시킨다','중'],icep:['qi',62,5,'차가운 장풍 세 갈래 · 3초 둔화','환'],icew:['quake',100,7,'주위를 얼려 1.2초 멈추고 느리게 한다','중'],
 flamep:['qi',115,5,'뜨거운 장풍이 지나간 자리마다 불기둥','중'],sunb:['quake',72,7,'적이 있는 다섯 곳에 불기둥이 솟는다','환']});
/* 오독장 2·3초식 (65_poison) */
Object.assign(FORMS,{palm:['throw',95,5,'넓은 독 장풍이 앞으로 밀려가며 꿰뚫는다 · 중독','중'],plague:['throw',20,7,'적이 있는 다섯 곳에 3초 동안 독 안개','환']});
const POISON_ART=['dch','cdp','odj','mist'];   // 기본 공격이 저절로 중독시키는 무공
/* 봉법·부법 2·3초식 (66_staff) */
Object.assign(FORMS,{brush:['swing',45,4,'앞과 옆을 길게 휩쓴다','환'],pole:['quake',70,5,'앞을 내려쳐 기절시킨다','중'],whirlw:['swing',17,5,'세 바퀴 돌며 주위를 친다','환'],twist:['swing',10,6,'회오리 두 개가 앞을 휩쓸고 지나간다','쾌'],
 chain:['swing',26,5,'좌우로 다섯 번 이어 휘두른다','쾌'],quell:['swing',75,7,'주위를 크게 휘둘러 밀치고 기절시킨다','중'],drunk:['quake',34,5,'비틀거리며 적이 있는 여덟 곳을 두들긴다','쾌'],roar:['swing',50,6,'앞을 밀어내고 2초 둔화','중'],
 cleft:['cleave',165,5,'앞을 힘껏 내려찍는다','중'],boomer:['cleave',26,5,'도끼를 던져 오가는 길의 적을 벤다','쾌'],triple:['cleave',80,5,'앞으로 나아가며 세 번 내려찍는다','중'],xrift:['cleave',36,6,'땅이 네 방향으로 갈라진다','환'],
 giant:['cleave',100,6,'앞을 아주 크게 두 번 쪼갠다','환'],chaos:['cleave',200,7,'가까운 적에게 커다란 일격, 1초 기절','중'],pounce:['cleave',75,5,'적 네 곳을 덮쳐 내려찍는다','쾌'],stampede:['cleave',17,6,'거센 바람 세 갈래가 앞으로 내달린다','환']});
/* 권법·장법 2·3초식 (67_fist) */
Object.assign(FORMS,{combo:['punch',50,4,'앞을 세 번 잇달아 친다','쾌'],farfist:['qi',110,5,'주먹 기운이 멀리 뻗어 나간다','중'],palms:['qi',48,5,'장풍 세 갈래','환'],quakep:['quake',95,6,'땅을 쳐 주위를 울리고 기절시킨다','중'],
 ghost:['punch',48,5,'보이지 않는 주먹 여덟 번이 둘레의 적을 친다','쾌'],bigwave:['qi',150,7,'커다란 장풍이 멀리 꿰뚫는다','중'],doublew:['qi',115,5,'묵직한 권풍을 두 번 내보낸다','중'],guardb:['punch',110,8,'둘레를 밀어내고 2초 동안 받는 피해 30% 감소','환'],
 arcs:['punch',52,5,'좌우로 다섯 번 몰아친다','쾌'],smite:['quake',180,7,'가까운 적을 내리쳐 기절시킨다','중'],dragonp:['qi',115,5,'용의 기운이 앞으로 뛰쳐나가 꿰뚫는다','중'],dragons:['qi',62,6,'용 두 마리가 적을 쫓아 꿰뚫는다','환']});
const SETS={},EXTRA_CS={},ART_OF={};
for(const [base,[name,n2,n3,f2,f3]] of Object.entries(ART_BOOK)){
  const [two,three]=({sj:['sx','tsap'],ny:['leaf','ny3'],mh:['bud','mh3']})[base]||[base+'2',base+'3'];
  SETS[base]=[name,base,two,three];
  for(const id of [base,two,three])ART_OF[id]=base;
  for(const [id,n,form] of [[two,n2,f2],[three,n3,f3]]){
    const [mot,dmg,cd]=FORMS[form];
    EXTRA_CS[id]=[n,base,id==='leaf'?'qi':mot,id==='leaf'?42:id==='bud'?48:dmg,id==='bud'?4:cd,form];
  }
}
const setOf=id=>ART_OF[id]||id;
/* 1초식은 1번 칸 전용 기본 공격으로 통일한다: 검은 베기·찌르기, 암기는 던지기 (사용자 12/31) */
const BASIC={slash:['sj','ny','moon','tjh','dwg','syg','mk','jwg','sil','yug'],thrust:['lh','yus','mh','nj','bng','cpg','hpg','yk','yr','bs','akc','nhc'],throw:['bd','yb','shb','py','mist','tlm','dch','cdp','odj','mbd'],chop:['dm','gp','pd','hmd','cmd','hwd'],swing:['nh','pu','hm','gw','prg'],cleave:['gs','ps','gc','ms','nrb'],punch:['tj','csj','my','gk','bm','pr','bbj','yyj']};
/* 도의 1초식: 느리지만 넓고 무겁다. cd = 베는 간격 배수, dmg = 피해 배수, half = 좌우 반각, reach = 사거리 배수, n = 더 베는 적 */
/* 한 계열 안에서 무공을 따로 쓰는 무기 (사용자 2027-01-01) */
for(const [sub,L] of [['staff',BASIC.swing],['axe',BASIC.cleave]])for(const k of L)CS_DEF[k].sub=sub;
const SUB_N={staff:'봉',axe:'대부'},kindOf=id=>CS_DEF[id]?.sub||CS_DEF[id]?.w,kindN=id=>SUB_N[kindOf(id)]||WPN[CS_DEF[id]?.w]?.n||'';
const sameKind=(a,b)=>!!CS_DEF[b]?.common||kindOf(a)===kindOf(b);
const CHOP={tj:{cd:.6,dmg:1.1,half:.95,reach:1.1,n:3,d:'짧고 빠르게 친다'},csj:{cd:.7,dmg:1.1,half:.95,reach:1.12,n:2,d:'단단한 손바닥으로 친다'},my:{cd:.5,dmg:.8,half:.95,reach:1.15,n:2,d:'보이지 않을 만큼 빠르게 친다'},gk:{cd:.7,dmg:1.25,half:1,reach:1.15,n:3,d:'무겁고 바르게 친다'},bm:{cd:.66,dmg:1.05,half:1,reach:1.12,n:2,d:'사납게 몰아친다'},pr:{cd:.64,dmg:1.15,half:1,reach:1.15,n:3,d:'용이 꿈틀대듯 장을 내민다'},
  bbj:{cd:.66,dmg:1.05,half:1,reach:1.14,n:3,d:'서늘한 장을 빠르게 내민다'},yyj:{cd:.72,dmg:1.25,half:1,reach:1.14,n:3,d:'달아오른 장을 힘껏 내민다'},
  hmd:{cd:1.35,dmg:1,half:1.4,reach:1.65,n:4,d:'핏빛 칼날로 앞을 넓게 베어 밀쳐낸다'},nrb:{cd:1.45,dmg:1,half:1.25,reach:1.65,n:4,d:'장작을 패듯 거칠게 내려쳐 방어력을 깎는다'},prg:{cd:1.1,dmg:1,half:1.85,reach:2.55,n:7,d:'물결치듯 앞과 옆을 길게 휘두른다'},
  cmd:{cd:1.55,dmg:1.15,half:1.45,reach:1.7,n:4,d:'사나운 마기로 앞을 넓게 갈라 밀쳐낸다'},hwd:{cd:1.35,dmg:.9,half:1.8,reach:1.65,n:6,d:'둥글게 휘감듯 옆까지 넓게 베어 밀쳐낸다'},
  nh:{cd:1.15,half:1.7,reach:2.5,n:6,d:'긴 봉으로 앞과 옆을 넓게 휘두른다'},pu:{cd:1,dmg:.75,half:1.75,reach:2.45,n:6,d:'바람처럼 빠르게 넓게 휘두른다'},hm:{cd:1.2,dmg:1.05,half:1.9,reach:2.6,n:8,d:'묵직하게 몸 둘레까지 휘두른다'},gw:{cd:.9,dmg:.85,half:1.8,reach:2.5,n:7,d:'비틀거리듯 종잡을 수 없이 휘두른다'},
  gs:{cd:1.55,half:1.15,reach:1.6,n:3,d:'힘껏 내려쳐 방어력을 깎는다'},ps:{cd:1.5,half:1.2,reach:1.65,n:4,d:'바위를 깨듯 내려쳐 방어력을 깎는다'},gc:{cd:1.7,dmg:1.1,half:1.35,reach:1.7,n:5,d:'하늘을 쪼개듯 크게 내려쳐 방어력을 깎는다'},ms:{cd:1.35,dmg:.9,half:1.25,reach:1.65,n:4,d:'맹수처럼 사납게 내려쳐 방어력을 깎는다'},
  dm:{cd:1.05,dmg:1.4,half:1.4,reach:1.65,n:5,d:'느리고 묵직하게 앞을 넓게 베어 밀쳐낸다'},gp:{cd:.88,dmg:1,half:1.25,reach:1.5,n:4,d:'가볍게 몰아치며 앞을 베어 밀쳐낸다'},pd:{cd:1.8,dmg:1.1,half:1.55,reach:1.7,n:4,d:'앞쪽 반원을 통째로 쓸어 멀리 밀쳐낸다'}};
const BASIC_DMG={slash:45,thrust:39,throw:20,chop:70,swing:24,cleave:100,punch:40},BASIC_GRADE=[1,1.15,1.3];
/* 베기 범위: 기본 사거리 배율과 좌우 반각. 세 번째 원형 베기도 같은 반경이다 (사용자 12/31) */
const SLASH={reach:1.3,half:Math.PI/3};
/* 찌르기 1초식: 끝이 뾰족한 삼각형. len = 길이(기획px. 월드로 135·125·105·125, 베기는 75), w = 손 쪽 반폭, hits = [늦게 나가는 초, 벌어진 각도, 피해 배율] (사용자 12/31) */
const THRUST={lh:{len:168,w:30,hits:[[0,0,1]],d:'기본에 충실하게 곧게 찌른다'},
  yus:{len:193,w:36,hits:[[0,0,1]],d:'길고 큰 일격으로 꿰뚫으며 앞으로 파고든다'},
  nj:{len:179,w:30,hits:[[0,-.06,.55],[.11,.06,.55]],d:'번개처럼 두 번 이어 찌른다'},
  mh:{len:150,w:24,hits:[[0,0,.45],[0,-.38,.35],[0,.38,.35]],d:'세 갈래로 벌려 찌른다'},tsap:{len:179,w:32},
  bng:{len:185,w:28,hits:[[0,-.09,.4],[.06,.09,.4],[.12,0,.4]],d:'빛이 갈라지듯 세 번 이어 찌른다'},
  cpg:{len:172,w:32,hits:[[0,-.05,.54],[.1,.05,.54]],d:'맑은 바람처럼 가볍게 두 번 이어 찌른다'},bng3:{len:340,w:24},
  // 창: 검보다 훨씬 길다. cd = 찌르는 간격 배수
  yk:{len:250,w:30,cd:1,hits:[[0,0,1.25]],d:'긴 창으로 멀리까지 곧게 찌른다'},
  yr:{len:235,w:32,cd:.78,hits:[[0,-.05,.85],[.1,.05,.85]],d:'용이 헤엄치듯 좌우로 두 번 이어 찌른다'},
  bs:{len:290,w:38,cd:1.25,hits:[[0,0,1.6]],d:'하늘을 가르듯 크고 길게 내지른다'},
  hpg:{len:176,w:34,hits:[[0,0,1.08]],d:'바닷바람처럼 시원하게 곧게 찌른다'},nhc:{len:275,w:36,cd:1.1,hits:[[0,0,1.5]],d:'파도를 가르듯 크고 곧게 내지른다'},
  akc:{len:262,w:36,cd:.95,hits:[[0,-.06,1.25],[.1,.06,1.25]],d:'전장에서 다듬은 창으로 굳세게 두 번 찌른다'},akc2:{len:255,w:30},akc3:{len:360,w:36},
  yk2:{len:240,w:26},yk3:{len:280,w:38},yr2:{len:225,w:24},bs2:{len:600,w:36},sp3:{len:430,w:34}};
/* 무기 공격 간격 배수 */
const rawCd=id=>CHOP[id]?.cd||THRUST[id]?.cd||1;
/* 사거리가 짧을수록 공격 속도를 더 준다 (사용자 2027-01-01). 기준 120 안쪽만, 닿는 거리가 0에 가까우면 +30%. 암기는 대상이 아니다. 임시값 */
const REACH_HASTE={ref:120,max:.3,base:58};
const basicReach=id=>THRUST[id]?THRUST[id].len*RS:REACH_HASTE.base*(CHOP[id]?.reach||SLASH.reach);
const reachHaste=id=>CS_DEF[id]?.w==='dagger'?0:Math.max(0,1-basicReach(id)/REACH_HASTE.ref)*REACH_HASTE.max;
const swingCd=id=>rawCd(id)/(1+reachHaste(id));
/* 검은 치명타 (사용자 2027-01-01): 기본 확률(COMBAT_CFG.crit)에 곱하는 배수. 베기 5→20%, 찌르기 5→30%. 검의 치명타는 방어력을 무시한다.
   베기는 치명타 + 밀쳐내기(MOT.slash, 도보다 약하게), 찌르기는 치명타 + 방어력 관통(창보다 약하게). 임시값 */
const SWORD_CRIT={slash:4,thrust:6},critK=id=>CS_DEF[id]?.w==='sword'?SWORD_CRIT[CS_DEF[id].basic]||1:1;
const THRUST_PEN=.2;   // 검 찌르기가 늘 꿰뚫는 방어력
const SPEAR_PEN=.5;   // 창이 꿰뚫는 방어력 (사용자 2027-01-01)
/* 켜졌다 쉬는 초식 {초식: {on 지속, tick 타격 간격, cd 끝난 뒤 쉬는 초, dmg}} */
const PULSE={syg3:{on:3,tick:.25,cd:5,dmg:10},gp3:{on:2,tick:.25,cd:6,dmg:18}};
const BASIC_TXT={slash:'전방을 부채꼴로 벤다',thrust:'이동 방향으로 길게 찌른다',throw:'가장 가까운 적에게 암기를 던진다'};
/* 예전 1초식의 특수 효과를 맡은 2·3초식 {초식: [원래 효과, 설명]}. 매화산개는 이미 원형 꽃잎이라 그대로 쓴다 */
const MOVED={
  leaf:['ny','벨 때마다 잎사귀 검기가 여러 갈래로 날아간다'],moon3:['moon','달빛 검기가 적 위로 내리꽂힌다'],
  tjh3:['tjh','붉고 푸른 태극 검기가 주위를 돌며 연속으로 벤다'],dwg2:['dwg','앞으로 꿰뚫는 큰 검기를 날린다 (5초)'],
  syg3:['syg','적이 다가오면 3초 동안 검기가 내 주위를 돌고 5초 쉰다'],
  nj2:['nj','번개 검기가 적 사이를 튀며 연쇄 피해를 준다'],yb2:['yb','던진 비도가 다음 적에게 튕긴다'],
  shb2:['shb','비도 5자루를 부채꼴로 던진다 (3초)'],py2:['py','바늘을 부채꼴로 쏟아낸다'],
  mist3:['mist','지나간 자리에 독안개를 남긴다'],tlm3:['tlm','사방 12방향으로 비도를 뿌린다 (3초)']};
const SECRET_N=2;   // 비전 칸 수 (사용자 2027-01-01, 전에는 5칸)
/* 비전무공: 무공마다 하나씩 있는 오의 (사용자 2026-12-28 안, 2027-01-01 구현). [이름, 숙련 S 가 필요한 무공, 색, 효과]
   검법·암기·도법·창법의 비전은 그 무공이 1초식일 때만 힘을 낸다. 전투 처리는 58_secret, 수치는 임시값 */
const SECRET={
  edge:['삼재귀일','sj','#9fc3ff','3타마다 나가는 회전 베기의 범위 2배'],
  s_ny:['추풍낙엽','ny','#b4ed48','3타마다 적을 쫓는 낙엽 검기 5개'],
  s_mh:['매화만개','mh','#ff84ad','3타마다 2초 동안 베는 매화밭'],
  s_yus:['유성폭','yus','#aadaff','꿰뚫은 맨 끝의 적에게서 작은 폭발'],
  s_nj:['뇌정만균','nj','#b7aaff','3타마다 번개가 적 4명에게 이어짐'],
  s_moon:['월영분신','moon','#c5dcff','3타마다 달그림자 분신이 가까운 적을 벰'],
  s_tjh:['태극무극','tjh','#ff9279','3타마다 붉은 폭발과 푸른 둔화가 번갈아 퍼짐'],
  s_dwg:['단월참천','dwg','#dfb5ff','3타마다 앞으로 거대한 반월 검기'],
  s_syg:['태청검영','syg','#7bffdc','검기 두 자루가 늘 주위를 돎'],
  s_tj:['권풍삼첩','tj','#f2dfb0','3타마다 나가는 장풍이 세 갈래'],
  s_csj:['철사폭','csj','#c98a5a','3타째 속성 폭발의 범위 1.5배, 피해 1.3배'],
  s_my:['무영무종','my','#b9c4ff','3타마다 그림자 주먹 다섯이 둘레를 침'],
  s_gk:['금강불괴','gk','#ffd24a','3타마다 1.2초 동안 받는 피해 30% 감소'],
  s_bm:['복마멸진','bm','#ff8f6a','3타마다 가까운 적에게 큰 일격'],
  s_pr:['쌍룡출수','pr','#4ad6b0','3타마다 용 두 마리가 적을 쫓음'],
  s_nh:['나한진','nh','#e8b35a','3타째 휘두르기가 한 번 더 나감'],
  s_pu:['풍운변색','pu','#7fd6c8','3타마다 회오리 두 개가 앞으로 나감'],
  s_hm:['항마금강','hm','#ff9d2e','3타째 휘두르기가 1.3배로 커지고 밀치며 기절시킴'],
  s_gw:['취중난무','gw','#58c27a','3타마다 주변 적 여섯 곳을 두들김'],
  s_gs:['태산붕','gs','#d98b4a','내려찍기 범위 1.4배, 방어력을 두 번 더 깎음'],
  s_ps:['파석경천','ps','#c9b08a','내려찍을 때 땅이 앞으로 갈라짐'],
  s_gc:['천지개벽','gc','#ff6a3c','내려찍은 자리가 두 번 더 터짐'],
  s_ms:['만수강림','ms','#b8c23a','내려찍을 때 거센 바람 세 갈래가 앞으로 내달림'],
  s_lh:['육합귀일','lh','#bfe3ff','3타마다 여섯 방향으로 찌름'],
  s_dch:['만침독우','dch','#9be86a','3타마다 사방으로 독침 열 개'],
  s_cdp:['칠보추혼','cdp','#3fd68a','3타마다 가까운 적 셋에게 독이 터짐. 중독된 적에게 더 아픔'],
  s_odj:['오독지체','odj','#c3e63a','3타마다 발밑에 2.5초 동안 독 안개'],
  s_hmd:['혈마흡성','hmd','#ff5a6e','3타마다 둘레의 피를 빨아들여 피해와 회복'],
  s_mbd:['무영살','mbd','#a9b0e0','3타마다 가장 튼튼한 적에게 큰 일격'],
  s_nrb:['녹림호걸','nrb','#8fc46a','내려찍을 때 도끼 두 자루가 나갔다 돌아옴'],
  s_prg:['장강후랑','prg','#6fd0e8','3타마다 물결 세 갈래가 적을 밀어냄'],
  s_hpg:['해풍노도','hpg','#7fdcf0','3타마다 물결 두 갈래가 적을 밀어냄'],
  s_nhc:['용왕강림','nhc','#6fb8ff','3타마다 큰 용과 작은 용 두 마리가 나감'],
  s_cmd:['천마재림','cmd','#f0566a','내려찍은 자리에 마기가 터져 쇠약하게 함'],
  s_hwd:['혼원무극','hwd','#d8b48a','내려찍은 뒤 둘레를 한 바퀴 더 벰'],
  s_akc:['악왕파진','akc','#ffb08a','3타마다 나가는 관통 창기가 세 갈래'],
  s_bbj:['빙정폭','bbj','#a8e6ff','3타마다 둘레가 얼어붙어 0.5초 멈춤'],
  s_yyj:['염양폭','yyj','#ff9a5a','3타마다 앞에 불기둥 두 개가 솟음'],
  s_jwg:['제왕출세','jwg','#8fa8ff','3타마다 둘레를 짓누름. 적이 많을수록 강함'],
  s_bng:['분광화영','bng','#ffe98a','3타마다 빛 그림자 넷이 가까운 적을 찌름'],
  s_sil:['후예사일','sil','#ffa552','3타마다 가장 먼 적에게 해가 떨어짐'],
  s_yug:['운무만산','yug','#a9e2ee','3타마다 구름이 둘레를 베고 2초 둔화'],
  s_cpg:['청풍명월','cpg','#8fe6ac','3타마다 회오리가 앞을 휩쓸고 감'],
  s_mk:['무극만상','mk','#ffcf5a','3타마다 사방으로 검기 여섯 줄기'],
  rain:['비도귀원','bd','#ffca68','던진 비도가 돌아오며 한 번 더 맞힘'],
  s_yb:['연환무궁','yb','#ffb05c','한 번에 던지는 비도 +1'],
  s_shb:['산화만천','shb','#ffd3da','3타마다 비도 9자루를 부채꼴로 뿌림'],
  s_py:['이화만개','py','#afeaff','3타마다 은침 14개를 쏟아냄'],
  s_mist:['독무만장','mist','#ce95ff','3타마다 적에게 3초 동안 독안개'],
  s_tlm:['천라만상','tlm','#ddaaff','3타마다 나가는 비도 8 → 16자루, 천라 초식 +4방향'],
  s_dm:['단문일도','dm','#ffb84d','내려찍기 범위 1.4배, 맞은 적 0.8초 기절'],
  s_gp:['광풍노도','gp','#4fe6c6','내려찍을 때 회오리 세 개가 앞으로 휩쓸고 감'],
  s_pd:['패왕강림','pd','#ff5a48','내려찍을 때 땅이 세 갈래로 갈라짐'],
  s_yk:['일점홍','yk','#ff6a7c','관통 창기 끝에서 붉은 꽃이 세 번 터짐'],
  s_yr:['쌍룡희주','yr','#4ff0a0','관통 창기와 함께 용 두 마리가 적을 쫓음'],
  s_bs:['신창합일','bs','#ffd36b','관통 창기가 1.6배로 커지고 방어력을 모두 꿰뚫음'],
  shield:['금강호신','gj','#ffd36b','20초마다 공격을 한 번 막고 충격파로 밀어냄'],
  reflect:['반탄진기','ggb','#ff8a5a','맞으면 받은 피해의 30%와 기본 공격만큼의 충격파를 되돌림'],
  swiftStep:['무영보법','csb','#8fd0ff','경공 재사용 -20% · 떠난 자리의 잔상이 벰']};
/* 아이콘 그림(GPT 2027-01-02, docs/ICON_REQUEST.md 시트 1~10). SKI['mg_'+id] 로 쓴다 */
const ICON_ART=new Set('tj tj2 tj3 s_tj csj csj2 csj3 s_csj my my2 my3 s_my gk gk2 gk3 s_gk bm bm2 bm3 s_bm pr pr2 pr3 s_pr bbj bbj2 bbj3 s_bbj yyj yyj2 yyj3 s_yyj nh nh2 nh3 s_nh pu pu2 pu3 s_pu hm hm2 hm3 s_hm gw gw2 gw3 s_gw prg prg2 prg3 s_prg gs gs2 gs3 s_gs ps ps2 ps3 s_ps gc gc2 gc3 s_gc ms ms2 ms3 s_ms nrb nrb2 nrb3 s_nrb cmd cmd2 cmd3 s_cmd hwd hwd2 hwd3 s_hwd hmd hmd2 hmd3 s_hmd akc akc2 akc3 s_akc nhc nhc2 nhc3 s_nhc lh lh2 lh3 s_lh mk mk2 mk3 s_mk jwg jwg2 jwg3 s_jwg bng bng2 bng3 s_bng sil sil2 sil3 s_sil yug yug2 yug3 s_yug cpg cpg2 cpg3 s_cpg hpg hpg2 hpg3 s_hpg dch dch2 dch3 s_dch cdp cdp2 cdp3 s_cdp odj odj2 odj3 s_odj mbd mbd2 mbd3 s_mbd ppb pjb odh tez mdk jws cms ultf eqf0 eqf1 eqf2'.split(' ')),icArt=k=>'assets/mi-n-'+k.toLowerCase().replace('_','-')+'.webp';
const secretArt=id=>SETS[SECRET[id][1]]?SECRET[id][1]:null;   // 1초식이어야 하는 무공. 없으면 늘 힘을 낸다
const secretOn=(E,id)=>!secretArt(id)||setOf(E.cs[0])===secretArt(id);
/* 새 아이콘(GPT 2027-01-01): 심법 13, 비전 18, 강기 */
for(const k of ['yk','yk2','yk3','yr','yr2','yr3','bs','bs2','bs3','ults','eqs0','eqs1','eqs2','dm','dm2','dm3','gp','gp2','gp3','pd','pd2','pd3','ultb','eqb0','eqb1','eqb2','bgg','tbg','jcg','mmh','hbg','yhg','smj','bsm','weg','tes','syy','tys','tdg','aura',...Object.keys(SECRET).filter(k=>!ICON_ART.has(k))])SKI['mi_n_'+k]='assets/mi-n-'+k.toLowerCase().replace('_','-')+'.webp';
const OLD_IDS=new Set(Object.keys(MUG));
// 한 행이 한 무공이다. 마지막 두 행만 공통초식으로 구성한다.
const MAIN_OF={sword:[],dagger:[],blade:[],spear:[],fist:[]};
for(const id of Object.keys(SETS))MAIN_OF[CS_DEF[id].w].push(id);
const formSheets=[
  ['sj','ny','mh',['ygs'],'yus','nj'],
  ['moon','tjh','dwg','syg','bd','yb'],
  ['shb','py','mist','tlm',['iyc','cj','byt'],['gt','md','chh']]
];
async function loadFormSheet(rows,index){
  const img=await loadImg('assets/forms-'+(index+1)+'.webp');
  if(img.failed)return;
  const c=document.createElement('canvas'),w=img.width/3,h=img.height/6;
  c.width=c.height=112;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';
  rows.forEach((entry,y)=>{
    const ids=Array.isArray(entry)?entry:SETS[entry].slice(1);
    ids.forEach((id,x)=>{
      g.drawImage(img,x*w,y*h,w,h,0,0,112,112);
      const key='form_'+id;
      SKI[key]=c.toDataURL('image/webp',.92);
      MUG[id].ic=key;
      for(const old of document.querySelectorAll('img[data-form="'+id+'"]'))old.src=SKI[key];
    });
  });
}
function mkHzIcon(k,m){if(ICON_ART.has(k)){SKI['mg_'+k]=icArt(k);return;}const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');
  const gr=g.createRadialGradient(48,40,6,48,48,60);gr.addColorStop(0,'#3a3226');gr.addColorStop(1,'#120f0b');g.fillStyle=gr;g.fillRect(0,0,96,96);
  g.strokeStyle=m.c;g.globalAlpha=.55;g.lineWidth=3;g.strokeRect(5,5,86,86);g.globalAlpha=1;g.fillStyle=m.c;g.shadowColor=m.c;g.shadowBlur=14;
  g.font='bold 58px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(m.hz,48,52);SKI['mg_'+k]=c.toDataURL();}
(()=>{
  const add=(id,k,gr,n,hz,c,d,ic,ln)=>{const m={n,k,gr,g:id==='csb'?0:Math.max(1,gr+1),t:'x',cost:id==='csb'?0:NGC[gr],buy:PRICE[gr],hz,c,d};if(ic)m.ic=ic;if(ln)m.ln=ln;MUG[id]=m;if(!ic)mkHzIcon(id,m);};
  MUG.sj.n='횡소천군';MUG.ny.n='낙엽검기';MUG.mh.n='매화검기';
  add('aura','aura',0,'강기','罡','#ffe27a','심법 속성 특징을 1.3배로 강화한다','mi_n_aura');
  MUG.aura.g=0;
  add('yus','cs',1,'유성검법','流','#ffe27a','이동 방향으로 길게 찌르며 앞으로 파고든다. 검 주초식','mi_SW02','sword');
  add('dwg','cs',2,'단월검강','斷','#ffe0a0','앞으로 꿰뚫는 큰 검기를 날린다 (5초)','mi_SW03','sword');
  add('syg','cs',2,'태청검','太','#cfe0ff','검기가 내 주위를 쉬지 않고 돈다. 검 주공격','mi_SW04','sword');
  add('tj','cs',0,'태조권','祖','#f2dfb0','',undefined,'fist');  add('csj','cs',1,'철사장','鐵','#c98a5a','',undefined,'fist');  add('my','cs',2,'무영권','影','#b9c4ff','',undefined,'fist');  add('gk','cs',2,'금강권','剛','#ffd24a','',undefined,'fist');  add('bm','cs',2,'복마권','伏','#ff8f6a','',undefined,'fist');  add('pr','cs',1,'파룡장','龍','#4ad6b0','',undefined,'fist');MUG.tj.g=0;MUG.tj.cost=0;for(const [k,h] of [['ultf','震'],['eqf0','拳'],['eqf1','拳'],['eqf2','拳']])mkHzIcon(k,{hz:h,c:{eqf0:'#b8b4a8',eqf1:'#8fc8ff'}[k]||'#ffd24a'});
  add('nh','cs',0,'나한곤','羅','#e8b35a','',undefined,'spear');  add('pu','cs',1,'풍운곤','風','#7fd6c8','',undefined,'spear');  add('hm','cs',2,'항마곤','降','#ff9d2e','',undefined,'spear');  add('gw','cs',2,'걸왕봉','乞','#58c27a','',undefined,'spear');  add('gs','cs',0,'개산부','開','#d98b4a','',undefined,'blade');  add('ps','cs',1,'파석부','石','#c9b08a','',undefined,'blade');  add('gc','cs',2,'개천부','天','#ff6a3c','',undefined,'blade');  add('ms','cs',2,'만수부','獸','#b8c23a','',undefined,'blade');for(const k of ['nh','gs']){MUG[k].g=0;MUG[k].cost=0;}
  add('lh','cs',0,'육합검','六','#bfe3ff','',undefined,'sword');add('dch','cs',0,'독침','針','#9be86a','',undefined,'dagger');add('cdp','cs',1,'칠독표','七','#3fd68a','',undefined,'dagger');add('odj','cs',2,'오독장','五','#c3e63a','',undefined,'dagger');for(const k of ['lh','dch']){MUG[k].g=0;MUG[k].cost=0;}
  add('hmd','cs',2,'혈마도','血','#ff5a6e','',undefined,'blade');add('mbd','cs',2,'무영비','隱','#a9b0e0','',undefined,'dagger');add('nrb','cs',2,'녹림부','綠','#8fc46a','',undefined,'blade');add('prg','cs',2,'파랑곤','波','#6fd0e8','',undefined,'spear');
  add('hpg','cs',1,'해풍검','海','#7fdcf0','',undefined,'sword');add('nhc','cs',2,'남해창','南','#6fb8ff','',undefined,'spear');
  add('ppb','mv',1,'표풍신법','飄','#bff0e0','경공이 끝나면 2.5초 동안 이동 속도 +25% · 공격 속도 +12%');add('pjb','mv',1,'팔진보','卦','#c9b4ff','경공을 쓴 자리에 3초 동안 팔진 · 안의 적에게 피해와 둔화');
  add('cmd','cs',2,'천마도','天','#f0566a','',undefined,'blade');add('hwd','cs',2,'혼원도','混','#d8b48a','',undefined,'blade');add('akc','cs',2,'악가창','岳','#ffb08a','',undefined,'spear');add('bbj','cs',2,'빙백장','氷','#a8e6ff','',undefined,'fist');add('yyj','cs',2,'열양장','陽','#ff9a5a','',undefined,'fist');
  add('jwg','cs',2,'제왕검','王','#8fa8ff','',undefined,'sword');add('bng','cs',2,'분광검','光','#ffe98a','',undefined,'sword');add('sil','cs',1,'사일검','射','#ffa552','',undefined,'sword');add('yug','cs',1,'유운검','雲','#a9e2ee','',undefined,'sword');add('cpg','cs',1,'청풍검','淸','#8fe6ac','',undefined,'sword');
  add('mk','cs',2,'무극검','無','#ffcf5a','',undefined,'sword');
  add('shb','cs',1,'산화비영','散','#e6e0c8','적 쪽으로 비도 5자루를 부채꼴로 던진다 (3초)','mi_DG02','dagger');
  add('chh','cs',1,'추혼침','追','#9fd8ff','적을 쫓는 침 2개가 중독시킨다 (5초)','mi_DG03','dagger');
  add('tlm','cs',2,'천라지망','網','#d9c8ff','사방 12방향으로 비도를 뿌린다. 암기 주공격','mi_DG04','dagger');
  add('byt','cs',2,'벽력탄','雷','#ffa04d','적 무리에 던져 폭발시킨다 (7초)','mi_byt','dagger');
  add('cm','sim',0,'청목심법','木','#9be36b','목(木) 속성 초식 강화','mi_IN01');
  add('tg','sim',2,'태극심결','極','#f4f2f7','모든 초식 피해 +12.5%','mi_IN02');
  add('gg','sim',0,'경금심법','金','#ffe27a','금(金) 속성 초식 강화','mi_IN03');
  add('hb','sim',0,'현빙심법','水','#8fd0ff','수(水) 속성 초식 강화','mi_IN04');
  add('jy','sim',0,'적염심법','火','#ff7a50','화(火) 속성 초식 강화','mi_IN05');
  add('ht','sim',0,'후토심법','土','#d8a860','토(土) 속성 초식 강화','mi_IN06');
  add('sy','sim',0,'소음심법','陰','#b0a0e0','음(陰) 초식 강화','mi_sy');
  add('sg','sim',0,'소양심법','陽','#ffb070','양(陽) 초식 강화','mi_sg');
  for(const [id,n,hz,c] of [['bgg','백련공','鍊','#dfe6ee'],['jcg','장춘공','春','#b8f07a'],['yhg','열화공','烈','#ff9a3c'],['weg','월음공','月','#b48cff'],['syy','순양공','純','#ffe08a'],
    ['tbg','태청신공','淸','#ffe27a'],['mmh','자하심결','霞','#4fe08a'],['hbg','빙백신공','氷','#8fe0ff'],['smj','태양신공','日','#ff6a50'],['bsm','금정심결','頂','#d8a860'],['tes','현음신공','玄','#8a6ae0'],['tys','반야심결','般','#ffb03c']])add(id,'sim',SIM_DEF[id].gr,n,hz,c,'','mi_n_'+id);
  add('ycg','ex',0,'연체공','柔','#9be3b0','받는 피해 -10% · 초당 생명력 0.5% 회복','mi_ycg');
  add('cps','ex',0,'철포삼','鐵','#c8ccd8','받는 피해 -8%','mi_cps');
  add('csb','mv',0,'초상비','飛','#cfe0ff','기본 경공 · 이동 속도 +5%','sk_dash');
  add('nwb','mv',0,'능운보','雲','#cfe0ff','경공 거리 +25% · 지나간 길의 바람에 닿은 적 2초 둔화 30%','mi_MV01');
  add('ggb','mv',0,'금강보','剛','#ffd36b','경공 뒤 0.5초 더 무적 · 거리 -20% · 끝날 때 땅울림(피해·밀어냄)','mi_ggb');
  add('ysb','mv',1,'유수신법','流','#8fd0ff','경공 무적 0.6초 · 맞을 때 8% 회피','mi_ysb');
  add('ayb','mv',1,'암영보','影','#b0a0e0','경공할 때 뒤쪽으로 비도 3개','mi_ayb');
  add('dsm','mv',2,'답설무흔','雪','#e6f3ff','경공 재사용 -40% · 끝나면 주변 적 경직','mi_dsm');
  add('dm','cs',0,'단문참','斷','#ffb84d','','mi_n_dm','blade');add('gp','cs',1,'광풍참','狂','#4fe6c6','','mi_n_gp','blade');add('pd','cs',2,'패왕참','覇','#ff5a48','','mi_n_pd','blade');MUG.dm.g=0;MUG.dm.cost=0;
  add('yk','cs',0,'중평창','中','#8fc8ff','','mi_n_yk','spear');add('yr','cs',1,'유룡창','遊','#4ff0a0','','mi_n_yr','spear');add('bs','cs',2,'파천창','破','#c58bff','','mi_n_bs','spear');MUG.yk.g=0;MUG.yk.cost=0;
  for(const [id,n,hz,c] of [['odh','오독심결','蠱','#a06ad8'],['tez','태을심결','乙','#7fd8ff'],['mdk','만독신공','毒','#a8e04a'],['jws','제왕신공','帝','#ffd45a'],['cms','천마신공','魔','#e0304a']])add(id,'sim',2,n,hz,c,'');
  for(const [id,d] of Object.entries(COMMON_CS)){CS_DEF[id].common=true;MUG[id].d=d;}
  for(const [id,[n,base,mot,dmg,cd,form]] of Object.entries(EXTRA_CS)){
    const d=CS_DEF[base];
    CS_DEF[id]=csd(d.w,d.gr,'atk','new',null,mot,0,dmg,cd,'area');

    CS_DEF[id].nature=FORMS[form][4];if(d.sub)CS_DEF[id].sub=d.sub;
    add(id,'cs',d.gr,n,({hmd2:'河',hmd3:'臨',mbd2:'暗',mbd3:'殺',nrb2:'伐',nrb3:'賊',prg2:'激',prg3:'江',hpg2:'浪',hpg3:'溢',nhc2:'蛟',nhc3:'風',cmd2:'斬',cmd3:'焰',hwd2:'元',hwd3:'霹',akc2:'珠',akc3:'陣',bbj2:'寒',bbj3:'凍',yyj2:'火',yyj3:'爆',jwg2:'臨',jwg3:'穹',bng2:'影',bng3:'閃',sil2:'落',sil3:'虹',yug2:'回',yug3:'海',cpg2:'舞',cpg3:'廊',tj2:'環',tj3:'步',csj2:'沙',csj3:'嶽',my2:'連',my3:'掌',gk2:'風',gk3:'佛',bm2:'魔',bm3:'震',pr2:'潛',pr3:'飛',nh2:'掃',nh3:'打',pu2:'雲',pu3:'旋',hm2:'環',hm3:'鎭',gw2:'醉',gw3:'吼',gs2:'劈',gs3:'回',ps2:'碎',ps3:'裂',gc2:'日',gc3:'混',ms2:'虎',ms3:'群',mk2:'波',mk3:'歸',lh2:'連',lh3:'貫',dch2:'亂',dch3:'追',cdp2:'魂',cdp3:'斷',odj2:'龍',odj3:'蔓'})[id]||n[0],ART_BOOK[base][6],SETS[base][0]+' · '+FORMS[form][3]+' ('+cd+'초)',ICON_ART.has(base)?undefined:d.w==='blade'||d.w==='spear'?'mi_n_'+id:MUG[base].ic||(d.w==='sword'?'mi_SW01':'mi_DG01'),d.w);
  }
  for(const [id,[from,d]] of Object.entries(MOVED)){
    const {impl,pf,mot,rh,dmg,cd,lv3}=CS_DEF[from];
    Object.assign(CS_DEF[id],{role:['ny','yb'].includes(from)?'mod':'atk',impl:from==='yb'?'passive':impl,pf,mot,rh,dmg,cd:({tlm:3})[from]||cd,lv3,fx:from},PULSE[id]);MUG[id].d=d;
  }
  Object.assign(CS_DEF.gp3,PULSE.gp3);
  for(const kind in BASIC)for(const id of BASIC[kind]){
    const d=CS_DEF[id];
    Object.assign(d,{role:'main',impl:'base',basic:kind,pf:null,mot:kind,rh:0,cd:0,dmg:+(BASIC_DMG[kind]*BASIC_GRADE[d.gr]*(CHOP[id]?.dmg||1)).toFixed(1),lv3:kind==='throw'?'cnt':'area'});
    const ck=d.w==='sword'?SWORD_CRIT[kind]:1;
    MUG[id].d=(THRUST[id]?.d||CHOP[id]?.d||BASIC_TXT[kind])+(kind==='punch'?' · 너머의 적도 권기에 맞음':'')+(POISON_ART.includes(id)?' · 맞으면 중독':'')+(reachHaste(id)>=.01?' · 공격 속도 +'+Math.round(reachHaste(id)*100)+'%':'')+(ck>1?' · 치명타 +'+Math.round((ck-1)*5)+'%p(방어력 무시)'+(kind==='thrust'?' · 관통 '+THRUST_PEN*100+'%':' · 밀쳐내기'):'');
  }
  for(const [nature,{ids}] of Object.entries(NATURES)){
    for(const id of ids)CS_DEF[id].nature=nature;
  }
  for(const [id,d] of Object.entries(CS_DEF)){
    d.natures=[...new Set([d.nature,NATURE_EXTRA[id]].filter(Boolean))];
  }
  const set=(id,p)=>Object.assign(MUG[id],p);
  set('tn',{d:'40초마다 생명력 8% 회복'});
  for(const [id,[n,,c,d]] of Object.entries(SECRET)){
    add(id,'secret',2,n,n[0],c,d+(secretArt(id)?' · 1초식이 '+SETS[secretArt(id)][0]+'일 때':''),ICON_ART.has(id)?undefined:'mi_n_'+id);
    MUG[id].cost=0;
  }
  set('tc',{n:'태백공',hz:'白'});   // 심법 이름: 입문 ○○심법 · 상승 ○○공 · 절세 ○○신공·○○심결 (사용자 2027-01-01 「다듬자」)
  set('tdg',{k:'sim',gr:1,n:'혼원공',ln:undefined,hz:'混',c:'#d8d8e0',ic:'mi_n_tdg',cost:3});
  // 기존 장착 비용을 유지하고 모든 등록이 끝난 뒤 도감 등급을 통일한다.
  for(const k in CS_DEF)if(MUG[k]){MUG[k].k='cs';MUG[k].gr=CS_DEF[k].gr;}
  for(const [set,kind] of [[SIM_DEF,'sim'],[EX_DEF,'ex'],[MV_DEF,'mv']])for(const k in set)if(MUG[k]){MUG[k].k=kind;MUG[k].gr=set[k].gr;}
})();
/* 무공 등급은 3단계(입문·상승·절세) = 무공 설정의 gr. gr 이 없으면 MUG g 0~2 입문 · 3 상승 · 4 절세.
   장경각 연구는 공용 비급 조각만 사용한다. 기존 무공과 새 무공의 절세 비용 차이는 유지한다. */
const mugGr=m=>m.gr!=null?m.gr:m.g>=4?2:m.g===3?1:0;
const gradeName=k=>GR[mugGr(MUG[k])];
function gradeCost(gr,isNew){
  return {frag:gr===2?(isNew?10:15):5,pay:null};
}
for(const [k,m] of Object.entries(MUG)){if(m.g===0)continue;const r=m.ref&&MGNEW[m.ref],c=gradeCost(mugGr(m),!OLD_IDS.has(k));
  delete m.buy;delete m.frag;delete m.unlock;
  if(r){r.need=c.frag;r.cost=c.pay;}else if(c.frag){m.frag=c.frag;if(c.pay)m.unlock=c.pay;}else m.buy=c.pay;}

/* 초식 레벨 효과: inLv = 판 안 피해 합에 더하는 값 */
function csMods(def,lv,sx){const c3=lv>=3?1:0;return{
  inLv:(lv>=2?0.2:0)+(lv>=5?0.3:0),
  area:(c3&&def.lv3==='area'?1.2:1)*(sx&&def.lv3==='area'?1.15:1),
  cnt:(c3&&def.lv3==='cnt'?1:0)+(sx&&def.lv3==='cnt'?1:0),
  cd:lv>=4?0.85:1,sp:lv>=5};}
/* 심법 속성 보너스: 판 밖 합에 더할 값 */
function simBonus(sim,simLv,simPwE,cs){
  if(!sim)return 0;const base=[0.10,0.15,0.25][sim.gr];let b=0;
  if(sim.yy)b=cs.yy===sim.yy?base:0;
  else if(sim.el==='none')b=SIM_NONE[sim.gr];
  else if(cs.el&&cs.el===sim.el)b=base;
  else if(cs.el&&GEN[sim.el]===cs.el)b=0.05;
  return b*SIM_LVM[(simLv||1)-1]*(simPwE==null?1:simPwE);}

/* 심법 속성 특징 (사용자 승인 12/27 12:23). 입문 기준값이며 상승 ×1.5, 절세 ×2.5.
   dmg = 판 밖 합, speed = 공격·이동 속도, guard = 받는 피해 감소, weak = 때린 적이 받는 피해, dot = 둔화·중독·출혈 지속,
   art = 외공·경공·필살기 효과, regen = 초당 회복. 무속성은 기존 simBonus(모든 초식 피해)를 그대로 쓴다. */
/* 판 밖 강화 합의 상한: 기본의 약 2.3배. 경지 배율은 밖에서 곱한다 (사용자 12/28 18:28) */
const OUT_CAP=1.3;
const SIM_TRAIT={yang:{dmg:.04,speed:.04,guard:.02},yin:{weak:.06,dot:.2},fire:{dmg:.1},water:{art:.1},wood:{regen:.003},metal:{speed:.06},earth:{guard:.08},demon:{sap:.06}};
const SIM_TRAIT_GR=[1,1.5,2.5],YIN_T=3,CLEANSE_T=15,SAP_T=3,DEMON_HEAL=.8;   // 마: 맞은 적이 SAP_T 초 동안 쇠약(공격력·이동 속도·방어력 감소). 대가로 회복 −20%
/* power = 판 안 심법 레벨 · 숙련 · 혼원지체 · 강기를 곱한 값 */
function simTrait(sim,power=1){
  const out={dmg:0,speed:0,guard:0,weak:0,dot:0,art:0,regen:0,sap:0},base=sim&&SIM_TRAIT[sim.yy||sim.el];
  if(base)for(const k in base)out[k]=base[k]*SIM_TRAIT_GR[sim.gr]*power;
  return out;
}
function simTraitText(sim){
  const t=simTrait(sim),pc=v=>+(v*100).toFixed(2)+'%';
  return [t.dmg&&'피해 +'+pc(t.dmg),t.speed&&'공격·이동 속도 +'+pc(t.speed),t.guard&&'받는 피해 -'+pc(t.guard),
    t.weak&&'때린 적이 '+YIN_T+'초간 받는 피해 +'+pc(t.weak),t.dot&&'둔화·중독·출혈 지속 +'+pc(t.dot),
    t.art&&'외공·경공·필살기 효과 +'+pc(t.art)+' · '+CLEANSE_T+'초마다 둔화 해소',t.regen&&'초당 생명력 '+pc(t.regen)+' 회복',
    t.sap&&'때린 적이 '+SAP_T+'초간 쇠약 (공격력·이동 속도·방어력 -'+pc(t.sap)+') · 내 생명력 회복 -'+Math.round((1-DEMON_HEAL)*100)+'%'].filter(Boolean).join(' · ');
}
for(const [id,sim] of Object.entries(SIM_DEF)){
  MUG[id].d=[sim.el==='none'?'모든 초식 피해 +'+SIM_NONE[sim.gr]*100+'%':simTraitText(sim),SIM_UNI[id]?.d].filter(Boolean).join(' · ');
}

/* 숙련: 저장은 「판 수」, 등급은 자질 표로 계산 */
const APT={beom:'범재',su:'수재',gi:'기재',cheon:'천재',godk:'천고기재',dun:'둔재'};
/* 천고기재의 판 수는 천재와 같다(사용자 확정 12/27 16:20). 획득 +100% 는 APT_PF */
const PF_TIER={beom:[2,4,7,11],su:[1,3,5,8],gi:[1,2,4,6],cheon:[1,2,3,4],godk:[1,2,3,4],dun:[2,5,9,14]};
const RANKN=['D','C','B','A','S'],PF_ADD=[0,.05,.10,.15,.20];
const RANKT=['초보','숙련','고수','달인','명인'],rankFull=r=>RANKN[r]+' · '+RANKT[r];   // 배지는 RANKN, 글자 자리가 있는 곳은 rankFull
const pfRank=(q,id)=>{const t=PF_TIER[(q&&q.apt)||'beom'],v=(q&&q.pf&&q.pf[id])||0;let r=0;while(r<4&&v>=t[r]-1e-9)r++;return r;};
const pfInfo=(q,id)=>{const r=pfRank(q,id),t=PF_TIER[q.apt||'beom'],v=(q.pf&&q.pf[id])||0;return{r,txt:rankFull(r)+(r<4?' ('+(+v.toFixed(2))+'/'+t[r]+'판)':'')};};

// U04 임시 계수. 초식 중첩과 재능의 조정값을 전투 상태와 분리한다.
const GRADE_REWARD=[0,1,1.3,1.7,2.2,3];
const COMBAT_CFG={permanentHpLoss:.05,weapon:[.05,.1,.15],instinct:.05,sharp:.05,vital:.15,swift:.08,light:.05,
  stout:.1,iron:.1,resolve:.1,spirit:.15,veteran:.1,fury:.1,calm:.05,
  crit:.05,critMul:1.5,aura:.3,reflect:.3};
function combatProfile(q,w){
  const c=COMBAT_CFG,out={},keys=talents(q);
  for(const k of keys)if(combatNames[k])out[k]=c[k]||0;
  out.weapon=c.weapon[TAL_LINES[w]?.findIndex(k=>keys.includes(k))]||0;
  return out;
}
function waveKind(n){return n===100?'final':n%10===0?'boss':n%10===5?'elite':'';}
function waveSeconds(n){return n<=5?10:n<30?13:11;}

// 성질은 상극 판정에서 제외한다. 상극 조합의 신규 장착은 막는다.
function conflictOf(q,id){
  const cs=CS_DEF[id];
  if(!cs?.el&&!cs?.yy)return '';
  const family=q.qi?.lock||qiFamily(q.eq.si);
  if(qiClash(family,cs.yy))return 'opposite';
  return qiClash(family,cs.el)?'clash':'';
}
function conflictEnd(q){
  const types=eqOpenIds(q).map(id=>conflictOf(q,id));
  if(!types.some(Boolean))return '';
  q.deviation=true;
  if(types.includes('opposite'))q.permanentDamage=true;
  DISC.save();return '주화입마'+(q.permanentDamage?' · 영구 손상':'');
}

const formsReady=Promise.all(formSheets.map(loadFormSheet));
