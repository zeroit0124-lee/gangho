/* ---------- 상점 (사용자 2027-01-01): 일반(은자) · 금자 · 대련 코인 · 레이드 코인 ----------
   칸마다 1~3개만 있고, 다 사면 품절. 일반·금자는 매일 0시, 대련·레이드는 월요일 0시에 다시 채워진다. 실제 결제는 없다.
   물품: [번호, 주는 것, 가격, 재고]. 주는 것 = mat(재료)·scroll·cs(소모품)·qi(영약 등급, 속성은 고른다)·title(한 번만). 번호는 바꾸지 않는다(구매 기록에 쓴다) */
const SHOP={
  silver:{n:'일반 상점',tab:'일반',cur:'gold',per:'day',L:[
    ['book',{cs:'book1',n:1},5000,1],['hoebok',{cs:'hoebok',n:1},500,3],['chiryo',{cs:'chiryo',n:1},1500,2],['haedok',{cs:'haedok',n:1},1000,2],['sohwan',{cs:'sohwan',n:1},3000,1],
    ['herb',{mat:'herb',n:10},1000,3],['ore',{mat:'ore',n:10},1000,3],['hy',{mat:'hy',n:1},3000,1],['sansam',{cs:'sansam',n:1},10000,1]]},
  gold:{n:'금자 상점',tab:'금자',cur:'geum',per:'day',L:[
    ['book',{cs:'book1',n:1},3,2],['calm',{cs:'calmdan',n:1},10,1],['hy',{mat:'hy',n:1},2,3],['sansam',{cs:'sansam',n:1},5,2],
    ['daehwan',{cs:'daehwan',n:1},3,1],['scroll',{scroll:1,n:10},5,1]]},
  duel:{n:'대련 상점',tab:'대련',cur:'duel',per:'wk',L:[
    ['book2',{cs:'book2',n:1},15,3],['jeol',{mat:'jeol',n:1},25,2],['scroll',{scroll:1,n:10},10,3],['gong',{cs:'gongryeok',n:1},5,3],
    ['qi2',{qi:2,n:1},45,1],['title',{title:'비무대의 주인',n:1},300,1]]},
  raid:{n:'레이드 상점',tab:'레이드',cur:'raid',per:'wk',L:[
    ['book2',{cs:'book2',n:1},10,3],['jeol',{mat:'jeol',n:1},18,2],['jung',{mat:'jung',n:5},15,2],['hy',{mat:'hy',n:3},8,3],
    ['qi3',{qi:3,n:1},120,1],['title',{title:'신수의 벗',n:1},200,1]]}};
const SHOP_CUR={gold:['은자',()=>ACC.gold],geum:['금자',()=>ACC.geum],duel:['대련 코인',()=>coinOf().duel],raid:['레이드 코인',()=>coinOf().raid]};
/* 코인: 참가할 때와 주간 순위 보상으로 얻는다. 순위 표 = [이 순위까지, 코인] */
const COIN={duel:{win:3,lose:1,week:[[1,60],[3,45],[10,30],[50,20],[Infinity,10]]},raid:{tier:[1,2,3,4,5],week:[[1,40],[3,30],[10,20],[50,12],[Infinity,6]]}};
const coinWeek=(k,rank)=>COIN[k].week.find(w=>rank<=w[0])[1];
function coinOf(S=SECT.load()){const c=S.coin||(S.coin={});c.duel=c.duel|0;c.raid=c.raid|0;return c;}
/* 경험치책: 한 권이 주는 경험치. 테스트 서버의 경험치 배율은 곱하지 않는다 */
const BOOK_XP={book1:3000,book2:10000};
Object.assign(CSM,{book1:{n:'경험치책',slot:0,d:()=>'제자 경험치 +'+fmt(BOOK_XP.book1)},book2:{n:'상급 경험치책',slot:0,d:()=>'제자 경험치 +'+fmt(BOOK_XP.book2)},calmdan:{n:'청심단',slot:0,d:()=>'주화입마를 바로 치료'}});
Object.assign(ITIC,{cduel:'assets/coin-duel.webp',craid:'assets/coin-raid.webp',book1:'assets/item-book1.webp',book2:'assets/item-book2.webp',calmdan:'assets/item-calmdan.webp',jeol:'assets/item-jeol.webp'});
const bookBlock=q=>q.lv>=capLv(q)?(q.lv>=DMAXLV?'최고 레벨입니다':'돌파해야 더 오를 수 있습니다'):'';
function bookUse(q,k,x=0){const why=bookBlock(q);if(why)return q.n+' · '+why;if(bagTake(k,x)===null)return'책이 없습니다';const lv=q.lv,up=discGain(q,BOOK_XP[k]/xgain(1));SECT.save();DISC.save();lobbyInfo();return q.n+' · 경험치 +'+fmt(BOOK_XP[k])+(up?' · Lv'+lv+' → '+q.lv:'');}
function calmUse(q,x=0){if(!q.deviation)return'주화입마가 아닙니다';if(q.blockedMeridian)return'절맥은 장로원에서 치료하세요';if(procedureOf(q))return'시술 중입니다';if(bagTake('calmdan',x)===null)return'청심단이 없습니다';q.deviation=false;SECT.save();DISC.save();lobbyInfo();return q.n+' 주화입마 치료 완료';}
ITEM_ACTS.push((it,q)=>BOOK_XP[it.k]&&q?{n:q.n+'에게 사용',run:()=>bookUse(q,it.k,it.x|0)}:null,(it,q)=>it.k==='calmdan'&&q?.deviation?{n:q.n+' 치료',run:()=>calmUse(q,it.x|0)}:null);
/* 절세 비급 조각: JEOL.need 개로 아직 없는 절세 무공 하나를 무작위로 익힌다. 모두 익혔으면 비급 조각으로 바꾼다 */
const JEOL={need:10,scroll:5};
const jeolLeft=()=>[...new Set(libGroups().flatMap(groupSkills))].filter(id=>MUG[id]&&mugGr(MUG[id])===2&&!DISC.own(id)&&!studyJobs().some(j=>j.id===id));
function jeolOpen(rnd=Math.random){const m=bagOf().mat,L=jeolLeft();if(!L.length){const n=m.jeol|0;if(!n)return null;m.jeol=0;addScroll(n*JEOL.scroll);SECT.save();lobbyInfo();return'비급 조각 +'+n*JEOL.scroll;}
  if((m.jeol|0)<JEOL.need)return null;const id=L[Math.floor(rnd()*L.length)],ref=MUG[id].ref;m.jeol-=JEOL.need;if(ref){MG.load().unl[ref]=1;MG.save();}DISC.load().own[id]=1;DISC.save();SECT.save();lobbyInfo();return'절세 무공 「'+MUG[id].n+'」을(를) 익혔습니다';}

/* 재고: 날짜가 앞으로 갈 때만 다시 채운다 */
function shopData(S=SECT.load()){const d=S.shop||(S.shop={b:{}}),t=msDates();if(!d.day||t.day>d.day){d.day=t.day;for(const k in SHOP)if(SHOP[k].per==='day')d.b[k]={};}if(!d.wk||t.wk>d.wk){d.wk=t.wk;for(const k in SHOP)if(SHOP[k].per==='wk')d.b[k]={};}return d;}
const shopItem=(k,id)=>SHOP[k]?.L.find(x=>x[0]===id);
const shopHas=g=>!!g.title&&(SECT.load().titles||[]).includes(g.title);
const shopLeft=(k,id)=>{const x=shopItem(k,id);return shopHas(x[1])?0:Math.max(0,x[3]-((shopData().b[k]||{})[id]|0));};
const shopName=g=>g.title?'칭호 「'+g.title+'」':g.scroll?'비급 조각':g.qi?['','하급','중급','상급'][g.qi]+' 영약':g.mat?{herb:'약초',ore:'철광석',hy:'현철',jung:'신수의 정수',jeol:'절세 비급 조각'}[g.mat]:CSM[g.cs].n;
const shopDesc=g=>g.title?'한 번만 살 수 있습니다':g.scroll?'무공 연구와 강화에 씁니다':g.qi?'내공 +'+[0,1,10,30][g.qi]+'년 · 속성 선택':g.mat?{herb:'의약당 재료',ore:'철방 재료',hy:'철방 특수·명품제작 재료',jung:'철방 명품제작 재료',jeol:JEOL.need+'개로 절세 무공 하나를 익힙니다'}[g.mat]:CSM[g.cs].d(0);
const shopIcon=g=>g.title?g.title==='신수의 벗'?ITIC.craid:ITIC.cduel:g.scroll?ITIC.frag:g.qi?ITIC[qiItem(g.qi,'none')]:ITIC[g.mat||g.cs];
function shopBlock(k,id){const x=shopItem(k,id);if(!x)return'없는 물건';if(!shopLeft(k,id))return shopHas(x[1])?'보유 중':'품절';const [n,have]=SHOP_CUR[SHOP[k].cur];if(have()<x[2])return n+' 부족';const g=x[1];return(g.cs||g.qi)&&!bagFits([{t:'cs',k:g.cs||qiItem(g.qi,'none'),x:0,n:g.n}])?'행낭 가득':'';}
/* el = 영약의 속성 */
function shopBuy(k,id,el){const why=shopBlock(k,id);if(why)return false;const [,g,price]=shopItem(k,id),c=SHOP[k].cur,S=SECT.load(),B=bagOf(S);if(g.qi&&!Object.hasOwn(qiElements,el))return false;
  if((g.cs||g.qi)&&!bagAdd({t:'cs',k:g.cs||qiItem(g.qi,el),x:0,n:g.n}))return false;
  if(c==='gold'){store.set('gh-gold',String(ACC.gold-price));rlGold('shop',-price);}else if(c==='geum')store.set('gh-geum',String(ACC.geum-price));else coinOf(S)[c]-=price;
  if(g.mat)B.mat[g.mat]=(B.mat[g.mat]|0)+g.n;if(g.scroll)addScroll(g.n);if(g.title)(S.titles||=[]).push(g.title);const b=shopData(S).b;(b[k]||={})[id]=(b[k][id]|0)+1;SECT.save();lobbyInfo();return true;}

/* ---------- 화면 ---------- */
const shopBody=msScreen('shopM','상점');let shopTab='silver';
function shopOpen(tab){SND.sfx('sfx_click');if(SHOP[tab])shopTab=tab;show('#shopM',true);shopRender();}
function shopRender(){if(!$('#shopM').classList.contains('on'))return;const T=SHOP[shopTab],[cn,have]=SHOP_CUR[T.cur],old=shopBody.querySelector('.msBodyIn'),y=old&&old.dataset.tab===shopTab?old.scrollTop:0;shopBody.textContent='';
  const tabs=el_('div','msTabs shopTabs'),body=el_('div','msBodyIn');tabs.setAttribute('role','tablist');body.dataset.tab=shopTab;
  for(const k in SHOP){const b=btn_('msTab',SHOP[k].tab,()=>{shopTab=k;SND.sfx('sfx_click');shopRender();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(k===shopTab));tabs.append(b);}
  const top=el_('div','shopTop'),money=el_('b',null,cn+' '+fmt(have())),{day,wk}=msDates(),end=T.per==='day'?Date.parse(day+'T00:00:00+09:00')+DAY_MS:Date.parse(wk+'T00:00:00+09:00')+7*DAY_MS;if(T.cur==='duel'||T.cur==='raid')money.prepend(itImg(ITIC['c'+T.cur]));
  top.append(money,el_('small',null,'새 물건까지 '+durTxt(Math.max(60,Math.ceil((end-SNOW())/60000)*60))));body.append(top);
  if(T.cur==='duel')body.append(el_('p','sd','대련 승리 '+COIN.duel.win+'개 · 패배 '+COIN.duel.lose+'개 · 주간 순위 보상 '+COIN.duel.week.at(-1)[1]+'~'+COIN.duel.week[0][1]+'개'));if(T.cur==='raid')body.append(el_('p','sd','신수레이드 단계마다 '+COIN.raid.tier[0]+'~'+COIN.raid.tier.at(-1)+'개 · 주간 순위 보상 '+COIN.raid.week.at(-1)[1]+'~'+COIN.raid.week[0][1]+'개'));
  const grid=el_('div','shopGrid');for(const [id,g,price,max] of T.L){const left=shopLeft(shopTab,id),why=shopBlock(shopTab,id),out=!left,c=btn_('shopCell'+(out?' out':''),null,()=>shopAsk(shopTab,id));c.dataset.id=id;c.disabled=out;
    c.append(itImg(shopIcon(g)),el_('b',null,shopName(g)+(g.n>1?' ×'+g.n:'')),el_('small',null,shopDesc(g)),el_('em',null,out?why:'남음 '+left+'/'+max),el_('span','shopPrice'+(why&&!out?' no':''),cn+' '+fmt(price)));if(out)c.append(el_('i','shopOut',why));c.setAttribute('aria-label',shopName(g)+' '+cn+' '+price+(out?' '+why:' 남음 '+left));grid.append(c);}
  body.append(grid);if(GH_DEV&&(T.cur==='duel'||T.cur==='raid'))body.append(btn_('svBtn','테스트 · 코인 300 받기',()=>{coinOf()[T.cur]+=300;SECT.save();shopRender();}));if(GH_DEV)body.append(btn_('svBtn','테스트 · 물건 다시 채우기',()=>{shopData().b[shopTab]={};SECT.save();shopRender();}));const cols=el_('div','msCols');cols.append(tabs,body);shopBody.append(msHead('shopM',T.n),cols);body.scrollTop=y;}
/* 사기 전 확인. 영약은 속성을 고른다 */
function shopAsk(k,id){const [,g,price]=shopItem(k,id),host=$('#shopM'),why=shopBlock(k,id),cn=SHOP_CUR[SHOP[k].cur][0];if(why){devToast('',why);return;}
  const buy=el=>{if(!shopBuy(k,id,el))return;SND.sfx('sfx_reward');shopRender();devToast('',(g.qi?CSM[qiItem(g.qi,el)].n:shopName(g))+(g.n>1?' ×'+g.n:'')+' 구매');};
  if(!g.qi){mwAsk(shopName(g)+(g.n>1?' ×'+g.n:'')+'을(를) '+cn+' '+fmt(price)+'에 살까요? '+shopDesc(g),()=>buy(),host);return;}
  host.querySelectorAll('.mwAsk').forEach(e=>e.remove());const o=el_('div','mwAsk'),c=el_('div'),r=el_('div','shopEls');c.setAttribute('role','dialog');c.setAttribute('aria-label','속성 고르기');for(const [el,n] of Object.entries(qiElements))r.append(btn_('sbtn',n,()=>{o.remove();buy(el);}));
  c.append(el_('p',null,shopName(g)+' · '+cn+' '+fmt(price)+'. 속성을 고르면 바로 삽니다. 심법과 상극인 영약은 먹일 수 없습니다.'),r,btn_('sbtn sub','취소',()=>o.remove()));o.append(c);host.append(o);}
