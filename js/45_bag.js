/* ---------- 2b 행낭·장비 (DESIGN §3-4·§6-4, PLAN §3-11·§4-7). 진짜 값은 SECT.d.bag(gh-sect2 안), 장착 장비는 제자의 q.eqp ----------
   42_bdef 다음에 읽는다(sectDefaults 가 bagInit 을 부름). 화면 함수는 부를 때만 다른 파일을 쓴다. */
const BAG={cap:30,step:10,max:100,price:10,stack:99};
const ITIC={jung:'assets/raid-orb.webp',hoebok:'assets/2dbddf7eab82.webp',haedok:'assets/593956233bd4.webp',gongryeok:'assets/93c35a5c1a62.webp',sansam:'assets/82f7bc0cd62c.webp',herb:'assets/d55f6fa3a495.webp',ore:'assets/95b5b6f8d7ba.webp',
  a:'assets/e9bf9b9f33f1.webp',c:'assets/eb2eee2fb35c.webp',frag:'assets/01c32431254f.webp',map:'assets/191d84f4295b.webp',danro:'assets/d6c770dfeff8.webp',
  chiryo:'assets/f87c4b00e54a.webp',sohwan:'assets/64a2c0c9f1f6.webp',daehwan:'assets/322f05c056fb.webp',hy:'assets/e4035b7e20fd.webp'};   // 요상단·소환단·대환단·현철은 색만 바꾼 임시 그림
/* 소모품. slot = 전투 칸에 넣을 수 있음. 수치는 PLAN §3-9, 극품은 ×1.5 */
const CSM={hoebok:{n:'금창약',slot:1,d:x=>'생명 '+(x?45:30)+'% 회복'},daehwan:{n:'대환단',slot:1,d:x=>'생명 '+(x?75:50)+'% 회복'},
  gongryeok:{n:'공력단',slot:1,d:x=>'기세 100%'+(x?' · 1.5배':'')},haedok:{n:'피독단',slot:1,d:x=>stCureTxt('haedok',x)},
  sohwan:{n:'소환단',slot:1,d:x=>'판 시작 Lv +'+(x?3:2)+' (자동 사용)'},chiryo:{n:'요상단',slot:1,d:x=>stCureTxt('chiryo',x)+' · 전투 밖에서는 부상을 치료'},sansam:{n:'백년삼왕',slot:0,d:()=>'내공 +1년 (속성 없음) · 영단에 넣으면 영약이 나옴'}};
const EQ_GN=['하급','중급','명품','신병'],EQ_PN={w:'무기',a:'호신구',c:'장신구'},EQ_WN=Object.fromEntries(WPN_K.map(w=>[w,WPN[w].n]));
const OP_N={dmg:'피해',cdr:'경공 재사용 감소',spd:'이동 속도',gi:'기세 충전'};
/* 하급·중급은 만들 때 범위 안에서 수치(it.v)가 정해진다 (사용자 12/31). 무기 = 공격력(기본 100에 더함), 호신구 = 방어력, 장신구 = %.
   명품은 신수의 정수로 만들고, 신병은 아직 만들 수 없다. EQ_BASE 는 it.v 가 없는 옛 장비와 신병의 값 */
const EQ_ROLL={w:[[5,9],[11,18],[19,24]],a:[[4,7],[9,14],[15,19]],c:[[3,5],[6,9],[10,13]]};
const EQ_BASE={w:[7,14,21,30],a:[6,12,17,22],c:[4,7,11,15]},EQ_STEP={w:1.5,a:.5,c:.5};
const EQ_NAME={sword:['철검','강철검','청강검'],dagger:['철비도','강철비도','청강비도'],blade:['철도','강철도','청강도'],spear:['철창','강철창','청강창'],fist:['철권갑','강철권갑','청강권갑'],a:['철갑','강철갑','현철갑'],c:['청옥패','백옥패','자옥패']};
/* 등급별 기준값. 분해·팔기 값만 여기서 계산하고, 제작 비용은 47_arm ARM_KIND */
const EQ_CRAFT=[{ore:10,silver:500},{ore:30,silver:3000},{ore:80,silver:15000,hy:2},{hy:30,silver:50000}];
const eqRoll=(p,g,rnd=Math.random)=>{const r=EQ_ROLL[p][g];return r?r[0]+((rnd()*(r[1]-r[0]+1))|0):null;};
const eqVal=it=>(it.v||EQ_BASE[it.p][it.g])+EQ_STEP[it.p]*(it.en|0);
/* 방어력 d 의 받는 피해 감소율. 적의 공격이 내 최대 생명력 비율이라 수치를 그대로 빼지 않는다 */
const defCut=d=>d/(100+d);
const eqThing=(p,g,w)=>EQ_NAME[p==='w'?(EQ_WN[w]?w:'sword'):p][g]||EQ_GN[g]+' '+(p==='w'?EQ_WN[w]||'검':p==='a'?'호신갑':'옥패');
const eqName=it=>eqThing(it.p,it.g,it.w)+(it.en?' +'+it.en:'');
const eqNum=it=>(it.p==='c'?eqVal(it)+'%':'+'+eqVal(it));
const bagPct=v=>(+(v*100).toFixed(1))+'%';
const eqRange=(p,g)=>{const r=EQ_ROLL[p][g];return r?r[0]+'~'+r[1]:'';};
const eqEffText=it=>it.p==='w'?'공격력 +'+eqVal(it)+' (주초식 무기가 다르면 절반)':it.p==='a'?'방어력 +'+eqVal(it)+' (받는 피해 −'+bagPct(defCut(eqVal(it)))+')':OP_N[(it.op||{}).k]+' +'+eqVal(it)+'%';
const itName=it=>it.t==='eq'?eqName(it):(it.x?'극품 ':'')+CSM[it.k].n;
const itIcon=it=>it.t==='cs'?ITIC[it.k]:it.p==='w'&&it.w==='fist'?SKI['mg_eqf'+Math.min(2,it.g)]:it.p==='w'&&(it.w==='blade'||it.w==='spear')?SKI['mi_n_eq'+(it.w==='blade'?'b':'s')+Math.min(2,it.g)]:it.p==='w'?SKI[icOf(MAIN_OF[it.w||'sword'][0])]:ITIC[it.p];

/* 행낭 준비. 2a 에서 우편으로 받아 S.mat 에 쌓아 둔 것은 옮긴다(약초·철광석 = 재료, hy = 금창약, cure = 요상단). 여러 번 불러도 같다 */
function bagInit(S){const B=S.bag||(S.bag={it:[],mat:{},map:{n:0,h:0,N:0,H:0},ld:[null,null],cap:BAG.cap,seq:0});
  B.mat.herb=B.mat.herb|0;B.mat.ore=B.mat.ore|0;B.mat.hy=B.mat.hy|0;B.mat.jung=B.mat.jung|0;
  const m=S.mat;if(m){B.mat.herb+=m.herb|0;B.mat.ore+=m.ore|0;
    for(const [old,k] of [['hy','hoebok'],['cure','chiryo']])if(m[old]|0)bagPut(B,{t:'cs',k,x:0,n:m[old]|0},true);delete S.mat;}
  return B;}
const bagOf=(S=SECT.load())=>bagInit(S);
/* 넣기. 겹침: 소모품은 종류×극품이 같으면 99개까지. 자리가 모자라면 아무것도 넣지 않는다(force = 옛 저장 옮기기) */
function bagPut(B,item,force){
  if(item.t==='eq'){if(!force&&B.it.length>=B.cap)return false;B.it.push(Object.assign({},item,{u:++B.seq}));return true;}
  let n=item.n|0;const x=item.x?1:0,same=B.it.filter(i=>i.t==='cs'&&i.k===item.k&&(i.x|0)===x);
  const room=same.reduce((a,i)=>a+BAG.stack-i.n,0),need=Math.ceil(Math.max(0,n-room)/BAG.stack);
  if(!force&&B.it.length+need>B.cap)return false;
  for(const i of same){const d=Math.min(n,BAG.stack-i.n);i.n+=d;n-=d;}
  while(n>0){const d=Math.min(n,BAG.stack);B.it.push({u:++B.seq,t:'cs',k:item.k,x,n:d});n-=d;}
  return true;}
/* 여러 개가 모두 들어가는가 (실제로는 바꾸지 않음) */
function bagFits(list){const B=JSON.parse(JSON.stringify(bagOf()));return list.every(i=>bagPut(B,i));}
function bagAdd(item,dry){if(dry)return bagFits([item]);return bagPut(bagOf(),item);}   // 저장은 부른 쪽(SECT.save)
/* 얻은 것: 행낭에, 가득이면 우편 보관(30일). 'bag' | 'mail'. 저장은 부른 쪽 */
function bagGive(item,title){if(bagAdd(item))return'bag';mailSend({src:'bag',title:'행낭 가득 · '+(title||itName(item)),r:{item}});return'mail';}
const bagCount=(k,x)=>bagOf().it.reduce((a,i)=>a+(i.t==='cs'&&i.k===k&&(x==null||(i.x|0)===x)?i.n:0),0);
/* 소모품 n개 빼기 (x 생략 = 극품 먼저). 뺀 것의 x, 없으면 null */
function bagTake(k,x){const B=bagOf(),L=B.it.filter(i=>i.t==='cs'&&i.k===k&&(x==null||(i.x|0)===x)).sort((a,b)=>(b.x|0)-(a.x|0)||a.n-b.n),i=L[0];if(!i)return null;
  i.n--;if(i.n<=0)B.it.splice(B.it.indexOf(i),1);return i.x|0;}
const bagGet=u=>bagOf().it.find(i=>i.u===u)||null;
function bagDrop(u){const B=bagOf(),i=B.it.findIndex(x=>x.u===u);return i<0?null:B.it.splice(i,1)[0];}
/* 칸 늘리기: 금자 10 당 +10, 최대 100 */
function bagExpand(){const B=bagOf();if(B.cap>=BAG.max||ACC.geum<BAG.price)return false;store.set('gh-geum',String(ACC.geum-BAG.price));B.cap=Math.min(BAG.max,B.cap+BAG.step);SECT.save();lobbyInfo();return true;}

/* ---------- 장착 ---------- */
const eqpOf=q=>q.eqp||(q.eqp={w:null,a:null,c:null});
function eqpSet(q,u){const it=bagGet(u);if(!it||it.t!=='eq')return false;const e=eqpOf(q),old=e[it.p],B=bagOf();
  bagDrop(u);e[it.p]=it;if(old)bagPut(B,old,true);SECT.save();DISC.save();return true;}
function eqpOff(q,p){const e=eqpOf(q),it=e[p];if(!it)return false;if(!bagAdd(it))return false;e[p]=null;SECT.save();DISC.save();return true;}
/* 파문·전수로 떠나는 제자의 장비는 행낭으로(가득이면 우편) */
function eqpReturn(q){const e=q&&q.eqp;if(!e)return;for(const p in e)if(e[p]){bagGive(e[p]);e[p]=null;}}
/* 장착 장비 명부 S.eqw = {제자 번호:{n:이름, it:[장비]}}. 옛 화면(캐시)은 q.eqp 를 몰라 장비 찬 제자를 내보내면 함께 사라지므로,
   불러올 때 명부와 대조해 주인이 없고 어디에도 없는 장비를 행낭(가득하면 우편)으로 돌려준다. 대조하기 전에는 명부를 새로 쓰지 않는다 */
let eqwFor=null;
const eqpList=q=>Object.values((q&&q.eqp)||{}).filter(Boolean);
function eqwNote(){const S=SECT.d;if(!S||eqwFor!==S)return;const o={};for(const q of DISC.load().list){const it=eqpList(q);if(it.length)o[q.id]={n:q.n,it};}
  if(Object.keys(o).length)S.eqw=o;else delete S.eqw;}
function eqwCheck(){const S=SECT.load();if(eqwFor===S)return 0;const D=DISC.load();let back=0;
  const have=new Set([...bagOf(S).it,...D.list.flatMap(eqpList),...mailList(S).filter(m=>!m.got).map(m=>m.r.item).filter(Boolean)].map(i=>i.u));
  for(const [id,e] of Object.entries(S.eqw||{})){if(D.list.some(q=>q.id===+id&&q.n===e.n))continue;for(const it of e.it)if(!have.has(it.u)){bagGive(it);back++;}}
  eqwFor=S;SECT.save();if(back)devToast('','주인 없는 장비 '+back+'개를 돌려받았습니다');return back;}
/* 분해: 제작 철광석 30% + 강화에 쓴 철광석 50%(신병은 현철 3 = 특수제작 10의 30%). 팔기: 제작 은자 20% + 강화 은자 20% */
/* 강화 표: +1~+10 한 단계마다 [성공률, 철광석, 은자, 현철, 신수의 정수] (사용자 2027-01-01). EN_CAP = 하급·중급·명품·신병의 한계 */
const EN_T=[[1,10,500,0,0],[1,15,1000,0,0],[1,20,1500,0,0],[.9,30,3000,1,0],[.8,40,4500,1,0],[.7,50,6000,2,0],[.6,60,9000,3,2],[.5,70,12000,4,3],[.4,80,16000,5,4],[.3,100,20000,6,6]],EN_CAP=[3,6,10,10];
const enCost=n=>{const o={silver:0,ore:0};for(const [,ore,silver] of EN_T.slice(0,n|0)){o.ore+=ore;o.silver+=silver;}return o;};
const eqScrap=it=>{const c=EQ_CRAFT[it.g],e=enCost(it.en);return{ore:Math.floor((c.ore||0)*.3+e.ore*.5),hy:it.g===3?3:0};};
const eqPrice=it=>Math.floor((EQ_CRAFT[it.g].silver+enCost(it.en).silver)*.2);
function eqDismantle(u){const it=bagGet(u);if(!it||it.t!=='eq')return null;const r=eqScrap(it),B=bagOf();bagDrop(u);B.mat.ore+=r.ore;B.mat.hy+=r.hy;SECT.save();return r;}
function eqSell(u){const it=bagGet(u);if(!it||it.t!=='eq')return 0;const g=eqPrice(it);bagDrop(u);store.set('gh-gold',String(ACC.gold+g));rlGold('bag',g);SECT.save();lobbyInfo();return g;}
/* 행낭의 하급 장비를 한꺼번에 분해. 강화한 것과 장착 중인 것은 건드리지 않는다 */
const eqLow=()=>bagOf().it.filter(i=>i.t==='eq'&&i.g===0&&!i.en);
function eqDismantleLow(){let ore=0;for(const it of eqLow())ore+=eqDismantle(it.u).ore;return ore;}
/* 장착 효과 합. w = 지금 주초식 무기. atk 는 +130% 상한 밖에서 따로 곱한다(10_battle damage) */
function eqpFx(q){const o={atk:0,out:0,armor:0,cdr:0,spd:0,gi:0},e=q&&q.eqp;if(!e)return o;
  if(e.w)o.atk=eqVal(e.w)/100*(e.w.w===eqWeapon(q.eq)?1:.5);
  if(e.a)o.armor=defCut(eqVal(e.a));
  if(e.c&&e.c.op){const k=e.c.op.k;if(k==='dmg')o.out+=eqVal(e.c)/100;else o[k]+=eqVal(e.c)/100;}
  return o;}

/* ---------- 문원 상태창 › 장비·행낭 (시안 MemberEquip) ---------- */
let bagFilter='all',bagPart=null;
const BAG_FILTERS=[['all','전체'],['eq','장비'],['mat','재료'],['cs','소모품']];
const itImg=src=>{const im=el_('img');im.src=src;im.alt='';return im;};
function bagCell(it,q){const b=btn_('bagCell'+(it.t==='eq'?' g'+it.g:'')+(bagPart?(it.t==='eq'&&it.p===bagPart?' fit':' dim'):''),null,()=>itemPopup(it,q));b.dataset.u=it.u;b.append(itImg(itIcon(it)));
  b.append(el_('small',null,it.t==='eq'?EQ_GN[it.g]+' '+eqNum(it):'×'+it.n));if(it.t==='cs'&&it.x)b.append(el_('em',null,'극품'));b.setAttribute('aria-label',itName(it)+(it.t==='cs'?' '+it.n+'개':''));return b;}
function matRows(){const S=SECT.load(),B=bagOf(S),box=el_('div','matList');
  const row=(ic,n,v)=>{const r=el_('div','matRow');r.append(itImg(ITIC[ic]),el_('span',null,n),el_('b',null,v));box.append(r);};
  row('herb','약초',fmt(B.mat.herb));row('ore','철광석',fmt(B.mat.ore));row('hy','현철',fmt(B.mat.hy));if(B.mat.jung)row('jung','신수의 정수',fmt(B.mat.jung));row('frag','비급 조각',fmt(ACC.scroll));
  if(B.mat.jeol)row('jeol','절세 비급 조각',fmt(B.mat.jeol));for(const k in S.book||{})if(S.book[k]>0)row('frag',studyName(k)+' 조각',fmt(S.book[k])+'/'+studyCost(k));const co=coinOf(S);if(co.n)row('coin','무훈 코인',fmt(co.n));
  if(B.mat.jeol&&jeolLeft().length)box.append(el_('p','sd','절세 비급 조각은 장경각에서 모자란 문파 절세 조각을 대신합니다.'));else if(B.mat.jeol)box.append(btn_('svBtn bagJeol','절세 비급 조각 → 비급 조각 '+B.mat.jeol*JEOL.scroll+'개로 바꾸기',()=>{const m=jeolOpen();if(m){SND.sfx('sfx_level_up');bagRedraw();mwAsk(m,null,bagHost());}}));
  if(B.map.n||B.map.h||B.map.N||B.map.H){row('map','장보도 조각','일반 '+B.map.n+'/5 · 상급 '+B.map.h+'/5');row('map','완성 장보도','일반 '+B.map.N+' · 상급 '+B.map.H);}
  for(const k of ['N','H'])if(B.map[k]>0)box.append(btn_('svBtn',(k==='H'?'상급':'일반')+' 보물 찾기',()=>{
    const lines=mapOpen(k);if(lines){bagRedraw();lobbyInfo();mwAsk(lines.join(' · '),null,bagHost());}
  }));
  return box;}
/* own = 로비 행낭: 장비 칸 없이 소지품만 (사용자 12/31) */
function bagPanel(host,q,redraw,own=false){const B=bagOf();
  if(q){const row=el_('div','eqpRow'),e=eqpOf(q);
    for(const p of ['w','a','c']){const it=e[p],b=btn_('eqpBtn'+(bagPart===p?' sel':'')+(it?' g'+it.g:''),null,()=>{bagPart=bagPart===p?null:p;if(bagPart&&bagFilter==='cs'||bagPart&&bagFilter==='mat')bagFilter='all';SND.sfx('sfx_click');redraw();});
      b.dataset.p=p;b.setAttribute('aria-pressed',String(bagPart===p));b.append(el_('small',null,EQ_PN[p]),it?itImg(itIcon(it)):el_('i','eqNone','+'),el_('b',null,it?eqName(it):'비어 있음'));
      if(it)b.append(el_('em',null,(it.p==='w'?'공격력 ':it.p==='a'?'방어력 ':'◆ '+OP_N[(it.op||{}).k]+' ')+eqNum(it)));row.append(b);}
    host.append(row);
    const worn=bagPart&&e[bagPart];if(worn){const r=el_('div','eqpWorn');r.append(el_('span',null,eqName(worn)+' · '+eqEffText(worn)),btn_('mwBtn','해제',()=>{if(!eqpOff(q,bagPart)){devToast('','행낭 가득');return;}SND.sfx('sfx_click');redraw();}));host.append(r);}}
  else if(!own)host.append(el_('p','mwNote',DISC.load().list.length?'호법은 장비를 쓰지 않습니다':'제자가 없습니다 · 행낭 보기'));
  const chips=el_('div','bagChips');for(const [k,n] of BAG_FILTERS){const c=btn_('eqChip',n,()=>{bagFilter=k;bagPart=null;redraw();});c.setAttribute('aria-pressed',String(bagFilter===k));chips.append(c);}host.append(chips);
  const head=el_('div','bagHead'),used=B.it.length;head.append(el_('b','bagUsed'+(used>=B.cap?' full':used>=B.cap-5?' warn':''),'행낭 '+used+'/'+B.cap));
  if(B.cap<BAG.max){const x=btn_('mwBtn bagMore','칸 늘리기 · 금자 '+BAG.price,()=>{if(!bagExpand()){devToast('','금자가 모자랍니다');return;}SND.sfx('sfx_reward');redraw();});x.disabled=ACC.geum<BAG.price;head.append(x);}
  host.append(head);
  const low=bagFilter==='eq'?eqLow():[];if(low.length){const ore=low.reduce((a,i)=>a+eqScrap(i).ore,0);
    host.append(btn_('svBtn bagLow','하급 장비 '+low.length+'개 모두 분해 · 철광석 '+ore,()=>mwAsk('행낭의 하급 장비 '+low.length+'개를 모두 분해할까요? 철광석 '+ore+' · 장착 중인 장비는 그대로입니다',()=>{const n=eqDismantleLow();SND.sfx('sfx_click');devToast('','분해 · 철광석 '+n);redraw();},bagHost())));}
  if(bagFilter==='mat'||own&&bagFilter==='all')host.append(matRows());
  if(bagFilter!=='mat'){const g=el_('div','bagGrid'),L=B.it.filter(i=>bagFilter==='all'||i.t===bagFilter).sort((a,b)=>a.t!==b.t?(a.t==='eq'?-1:1):a.t==='eq'?b.g-a.g||a.p.localeCompare(b.p)||eqVal(b)-eqVal(a):a.k.localeCompare(b.k)||b.x-a.x);
    for(const it of L)g.append(bagCell(it,q));
    for(let i=L.length;i<(bagFilter==='all'?B.cap:Math.max(5,L.length));i++)g.append(el_('span','bagCell empty'));host.append(g);}
  host.append(el_('p','mwNote bagFoot',own?'물건을 누르면 설명과 분해·팔기·사용이 나옵니다 · 장착은 문원에서':'행낭은 문파 공용 · 장비 칸을 누르면 맞는 장비만 빛남 · 행낭 칸을 눌러 장착'));}
/* 물건 설명 창. 뒤 버튼들은 기능이 있는 것만 */
const bagOn=()=>!!$('#bagM')?.classList.contains('on'),bagHost=()=>bagOn()?$('#bagM'):$('#mwM');
function bagScr(){let m=$('#bagM');if(!m){m=el_('section','screen modal msScr');m.id='bagM';m.setAttribute('aria-label','행낭');m.append(el_('div','msWrap'),el_('div','z-toast'));$('#stage').append(m);}return m;}
let bagRedraw=()=>bagOn()?bagRender():mwRender();
function bagRender(){const bagBody=bagScr().firstChild,old=bagBody.querySelector('.msBodyIn'),y=old?old.scrollTop:0;bagBody.textContent='';const h=el_('div','msHead'),b=btn_('msBack','‹',()=>{show('#bagM',false);lobbyInfo();}),c=el_('div','msBodyIn bagOwn');b.setAttribute('aria-label','로비로');h.append(b,el_('h2',null,'행낭'));bagPanel(c,null,bagRender,true);bagBody.append(h,c);c.scrollTop=y;}
/* 제자를 골라야 하는 일은 문원 상태창 › 장비·행낭에서 */
function bagToMw(){const F=fighter(),D=DISC.load(),f=bagFilter;show('#bagM',false);mwSel=F.k==='head'?{k:'q',id:F.q.id}:{k:'q',id:D.list[0].id};mwSub='bag';bagPart=null;bagFilter=f;mwOpen('st');}
function itemPopup(it,q){const host=bagHost(),need=bagOn()&&!q&&DISC.load().list.length>0;host.querySelectorAll('.mwAsk,.pfSrc').forEach(e=>e.remove());
  const o=el_('div','mwAsk itPop'),c=el_('div');c.setAttribute('role','dialog');c.setAttribute('aria-label',itName(it));
  const close=()=>o.remove(),done=msg=>{close();if(msg)devToast('',msg);bagRedraw();};o.addEventListener('click',e=>{if(e.target===o)close();});
  const top=el_('div','itTop'),tx=el_('div');tx.append(el_('b',null,itName(it)+(it.t==='cs'?' ×'+it.n:'')),el_('small',null,it.t==='eq'?EQ_GN[it.g]+' '+EQ_PN[it.p]+' · '+eqEffText(it)+(it.v?' · 나올 수 있는 값 '+eqRange(it.p,it.g):''):CSM[it.k].d(it.x)));top.append(itImg(itIcon(it)),tx);c.append(top);
  const r=el_('div','mwAskB itBtns');
  if(it.t==='eq'){
    if(need)r.append(btn_('sbtn gold','장착할 제자 고르기',()=>{close();bagToMw();}));
    if(q)r.append(btn_('sbtn gold','장착',()=>{eqpSet(q,it.u);bagPart=null;SND.sfx('sfx_upgrade');done(eqName(it)+' 장착');}));
    const s=eqScrap(it),got=[s.ore?'철광석 '+s.ore:'',s.hy?'현철 '+s.hy:''].filter(Boolean).join(' · ')||'남는 것 없음';
    if((it.en|0)<EN_CAP[it.g]&&(SECT.load().lv.arm|0))r.append(btn_('sbtn gold','강화(철방으로)',()=>{close();armGo(it.u);}));
    r.append(btn_('sbtn','분해 · '+got,()=>mwAsk(eqName(it)+'을(를) 분해할까요? '+got,()=>{eqDismantle(it.u);done('분해 · '+got);},host)));
    r.append(btn_('sbtn','팔기 · 은자 '+fmt(eqPrice(it)),()=>mwAsk(eqName(it)+'을(를) 은자 '+fmt(eqPrice(it))+'에 팔까요?',()=>{const g=eqSell(it.u);done('은자 +'+fmt(g));},host)));}
  else{const A=itemActions(it,q);for(const a of A)r.append(btn_('sbtn gold',a.n,()=>done(a.run())));if(need&&DISC.load().list.some(d=>itemActions(it,d).length>A.length))r.append(btn_('sbtn gold','먹일 제자 고르기',()=>{close();bagToMw();}));}
  r.append(btn_('sbtn sub','닫기',close));c.append(r);o.append(c);host.append(o);}
/* 소모품에 할 수 있는 일 (2b 뒤 커밋에서 채움) */
const ITEM_ACTS=[];
const itemActions=(it,q)=>ITEM_ACTS.map(f=>f(it,q)).filter(Boolean);
/* 로비 행낭 아이콘 */
function bagOpen(){bagPart=null;bagFilter='all';show('#'+bagScr().id,true);bagRender();}

// 등급과 속성을 아이템 키에 포함해 기존 행낭 묶음과 우편을 그대로 사용한다.
const qiItems={};
function qiItem(tier,el){
  return 'qi_'+tier+'_'+el;
}
for(const [idx,years] of [1,10,30].entries()){
  const tier=idx+1;
  for(const [el,name] of Object.entries(qiElements)){
    const k=qiItem(tier,el);
    qiItems[k]={tier,el,years};
    ITIC[k]=[ITIC.sohwan,ITIC.daehwan,ITIC.gongryeok][idx];
    CSM[k]={n:['하급','중급','상급'][idx]+' 영약 · '+name,slot:0,
      d:()=>'내공 +'+years+'년 (최대 60년)'+(tier===3?' · 첫 복용 시 자질 +1':'')};
  }
}
qiItems.sansam={tier:1,el:'none',years:1};   // 백년삼왕은 그냥 먹으면 하급 영약과 같다 (사용자 12/28)
function qiUse(q,k,x=0,rnd=Math.random){
  const d=qiItems[k];
  if(!d||!q||!DISC.load().list.includes(q)||!bagCount(k,x))return '사용할 수 없습니다';
  const v=qiTick(q),family=v.lock||qiFamily(q.eq?.si);
  if(qiClash(family,d.el))return '상극 영약은 사용할 수 없습니다';
  const room=Object.keys(JLN).filter(key=>gkLeft(q,key)>0);
  const bonus=d.tier===3&&!v.bonus&&room.length;
  const gain=Math.min(d.years,QI_MAX-v.years);
  if(!gain&&!bonus)return '내공이 가득 찼습니다';
  if(bagTake(k,x)===null)return '영약 부족';
  v.years+=gain;
  let msg=q.n+' · 내공 +'+Number(gain.toFixed(2))+'년';
  if(bonus){
    const key=room[Math.floor(rnd()*room.length)];
    gkAdd(q,key);v.bonus=true;msg+=' · '+JLN[key]+' +1';
  }
  SECT.save();DISC.save();
  return msg;
}
ITEM_ACTS.push((it,q)=>qiItems[it.k]&&q?{n:q.n+'에게 사용',run:()=>qiUse(q,it.k,it.x|0)}:null);

// 장보도 전용 상급 영약 확률·등급 구분은 임시값이다.
const MAP_CFG={pieces:5,high:4,elixir:[.05,.1],rate:[.03,.15,.3],step:.05};
function mapDrops(rnd=Math.random){
  const m=bagOf().map,small=G.grade>=MAP_CFG.high?'h':'n',whole=small.toUpperCase();
  let count=0;
  [G.elites,Math.max(0,G.bosses-Number(G.clear)),Number(G.clear)].forEach((n,i)=>{
    for(let j=0;j<n;j++)if(rnd()<MAP_CFG.rate[i]+MAP_CFG.step*(G.grade-1))count++;
  });
  m[small]+=count;m[whole]+=Math.floor(m[small]/MAP_CFG.pieces);m[small]%=MAP_CFG.pieces;
  SECT.save();return count;
}
function mapOpen(k,rnd=Math.random){
  const m=bagOf().map;
  if(!['N','H'].includes(k)||!(m[k]>0))return null;
  m[k]--;
  const high=k==='H',gold=(50000+Math.floor(rnd()*100001))*(high?2:1),lines=['은자 +'+fmt(gold)];
  store.set('gh-gold',String(ACC.gold+gold));rlGold('map',gold);
  if(rnd()<(high?.5:.3)){
    const n=1+Math.floor(rnd()*3);addScroll(n);
    lines.push('비급 조각 +'+n);
  }
  if(rnd()<.05){store.set('gh-geum',String(ACC.geum+10));lines.push('금자 +10');}
  if(rnd()<MAP_CFG.elixir[Number(high)]){
    const els=QI_POOL,id=qiItem(3,els[Math.floor(rnd()*els.length)]);
    const to=bagGive({t:'cs',k:id,n:1,x:0});
    lines.push(CSM[id].n+(to==='mail'?' (우편)':''));
  }
  SECT.save();return lines;
}
