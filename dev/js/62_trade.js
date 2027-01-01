/* ---------- 무공교류·개별 조각·우호도 (사용자 2027-01-01 밤) ----------
   이름난 문파의 무공은 그 무공의 개별 조각이 있어야 장경각에서 연다. 조각은 교류·약탈·토벌·탐색에서 나온다. 절세 비급 조각은 모자란 절세 조각 1개를 대신한다.
   무공을 모두 연 뒤의 조각은 공용 비급 조각으로 1대1. 강화는 모두 공용 비급 조각. 저장 = SECT.d.book {무공:수}, SECT.d.amity {문파:{v,at}}. 수치는 임시값 */
const TRADE={lv:10,n:2,near:50,amity:10,loot:2,quell:4,hate:-30,max:100,day:2};
/* 문파가 가르치는 무공. 아직 만들지 않은 무공은 만들 때 더한다. 비어 있는 문파는 공용 비급 조각을 준다 */
const SECT_ART={소림사:['gk','tys'],무당파:['tjh','tg'],화산파:['mh','mmh'],아미파:['moon','bsm'],곤륜파:['syg','tbg'],청성파:['ygs','cpg'],공동파:['bm','gj'],모용세가:['dwg','ppb'],제갈세가:['pjb'],해남파:['nhc','hpg'],혈교:['hmd'],살문:['mbd'],녹림:['nrb'],장강수로채:['prg'],사천당가:['py','mdk'],종남파:['tez','yug'],점창파:['bng','sil'],남궁세가:['jws','jwg'],마교:['cms','cmd'],북해빙궁:['hbg','bbj'],태양궁:['smj','yyj'],하북팽가:['hwd'],산동악가:['akc'],동영:['hy'],천산파:['dsm','tes'],오독문:['odj','odh'],개방:['gw','pr'],야수궁:['ms']};
const ART_SECT=Object.fromEntries(Object.entries(SECT_ART).flatMap(([n,L])=>L.map(k=>[k,n])));
const bookOf=(k,S=SECT.load())=>(S.book||={})[k]|0;
const artLeft=k=>groupSkills(k).filter(id=>!DISC.own(id)).length;
/* 지금 낼 수 있는 조각: 그 무공의 조각 + 절세 비급 조각 */
const bookHave=k=>bookOf(k)+(mugGr(MUG[groupSkills(k)[0]])===2?bagOf().mat.jeol|0:0);
function bookPay(k,n,S=SECT.load()){if(bookHave(k)<n)return false;const a=Math.min(n,bookOf(k,S));S.book[k]-=a;if(n>a)bagOf(S).mat.jeol-=n-a;return true;}
/* 얻기. 다 연 무공이면 공용 비급 조각으로 */
function bookAdd(k,n,S=SECT.load()){if(!ART_SECT[k]||!artLeft(k)){addScroll(n);return;}(S.book||={})[k]=bookOf(k,S)+n;}
/* 다 연 무공의 남은 조각을 바꾼다 */
function bookSettle(S=SECT.load()){let n=0;for(const k in S.book||{})if(S.book[k]>0&&!artLeft(k)){n+=S.book[k];delete S.book[k];}if(n)addScroll(n);return n;}
/* 고르지 않은 길의 무공도 조각을 얻었거나 배우는 중이면 연다 */
const bookOpen=(k,S=SECT.load())=>!!ART_SECT[k]&&(bookOf(k,S)>0||artLeft(k)>0&&artLeft(k)<groupSkills(k).length);

/* ---------- 우호도: 0~100, 하루에 조금씩 준다 ---------- */
const amityOf=(n,S=SECT.load())=>{const a=(S.amity||={})[n];return a?Math.max(0,Math.ceil(a.v-Math.max(0,SNOW()-a.at)/864e5*TRADE.day)):0;};
function amityAdd(n,v,S=SECT.load()){if(!sideOf(n))return 0;const a=amityOf(n,S);(S.amity||={})[n]={v:Math.max(0,Math.min(TRADE.max,a+v)),at:SNOW()};return S.amity[n].v-a;}

/* ---------- 교류 ---------- */
/* 정파는 구파일방·세가와, 마도는 마도·새외·사파와, 중립은 모두와 */
function tradeBlock(r){const s=sideOf(r.name),a=alignOf();if(!s)return'이름난 문파와만 교류합니다';if((SECT.load().lv.main|0)<TRADE.lv)return BDEF.main.n+' Lv'+TRADE.lv+'에 열립니다';
  const nice=s==='nine'||s==='clan';if(a==='good'&&!nice)return'정파 성향은 '+SIDE_N[s]+'와 교류할 수 없습니다';if(a==='evil'&&nice)return'마도 성향은 '+SIDE_N[s]+'와 교류할 수 없습니다';
  return gMapData().runs.some(x=>x.trade&&x.site.name===r.name)?'이미 교류하러 가고 있습니다':'';}
const tradeN=r=>Math.round(TRADE.n*gMapRich(r))+(amityOf(r.name)>=TRADE.near?1:0);
const tradeSite=r=>({id:'T'+r.key,k:'trade',g:0,spot:r.spot,name:r.name});
function tradeStart(r,art,ids,t=null){sectTick();const S=SECT.load(),M=gMapData(S),qs=[...new Set(ids)].map(tsFind),L=SECT_ART[r.name]||[];if(tradeBlock(r)||L.length&&!L.includes(art)||!qs.length||qs.length>GMAP_TEAM||qs.some(q=>!q||qbCan(q))||(t=teamFree(t))<0)return false;
  const site=tradeSite(r),now=SNOW(),go=gMapGo(site,qs)*1000,stay=gMapStay(site,qs)*1000;M.runs.push({id:++M.seq,team:t,site,trade:{art:L.length?art:null,n:tradeN(r)},qs:qs.map(q=>q.id),at:now,arr:now+go,leave:now+go+stay,until:now+go*2+stay,fail:0,ok:1,rew:1,up:gMapUp()});SECT.save();DISC.save();msHit('send');return true;}
/* 돌아왔을 때의 조각과 우호도. R = 우편에 담을 보상 */
function tradeExtra(r,S,rnd,R){const put=(k,n)=>{if(k)R.book={[k]:n};else R.scroll=(R.scroll|0)+n;},n=r.site.name,L=SECT_ART[n]||[];
  if(r.trade){put(r.trade.art,r.trade.n);amityAdd(n,TRADE.amity,S);}
  else if(r.loot&&sideOf(n)){amityAdd(n,TRADE.hate,S);if(r.ok)put(L[Math.floor(rnd()*L.length)],r.loot.quell?TRADE.quell:TRADE.loot);}
  else if(r.site.k==='ruin'){const A=Object.keys(ART_SECT).filter(k=>artLeft(k));put(A[Math.floor(rnd()*A.length)],rnd()<.5?1:2);}
  demonQi(r,rnd,R);}
/* 마교에 다녀오면(교류, 이긴 약탈·토벌) 가끔 마 영약 */
const DEMON_QI=.3;
function demonQi(r,rnd,R){if(r.site.name==='마교'&&(r.trade||r.loot&&r.ok)&&rnd()<DEMON_QI)R.item={t:'cs',k:qiItem(1,'demon'),x:0,n:1};}
const bookTxt=(k,n)=>studyName(k)+' 조각 '+n;

/* ---------- 지도에서 고른 문파: 교류 · 약탈 · 토벌 ---------- */
let sectAct='trade',sectArt=null;
function sectTabs(c,r,draw){const s=sideOf(r.name),L=[['trade','교류'],['loot','약탈'],...(s==='evil'||s==='rogue'?[['quell','토벌']]:[])];if(!L.some(x=>x[0]===sectAct))sectAct='trade';
  const box=el_('div','sectTabs');box.setAttribute('role','tablist');for(const [k,n] of L){const b=btn_('svBtn'+(sectAct===k?' red':''),n,()=>{sectAct=k;SND.sfx('sfx_click');draw();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(sectAct===k));b.dataset.k=k;box.append(b);}c.append(box);}
function tradePane(c,r){const L=SECT_ART[r.name]||[],why=tradeBlock(r),n=tradeN(r),s=sideOf(r.name),nice=s==='nine'||s==='clan';if(!L.includes(sectArt))sectArt=L[0]||null;
  if(L.length){const box=el_('div','tradeArts');for(const k of L){const b=btn_('tradeArt'+(sectArt===k?' on':''),null,()=>{sectArt=k;SND.sfx('sfx_click');gMapRender();}),t=el_('b',null,studyName(k));b.setAttribute('aria-pressed',String(sectArt===k));t.append(el_('small',null,artLeft(k)?'조각 '+bookOf(k)+'/'+studyCost(k):'습득 완료 · 비급 조각으로'));b.append(studyIcon(k),t);box.append(b);}c.append(box);}
  c.append(el_('p','sd','다녀오면 '+(sectArt?studyName(sectArt)+' 조각 ':'비급 조각 ')+n+'개 · 우호도 +'+TRADE.amity+(s==='rogue'?'':' · 성향 '+(nice?'정':'마')+' 쪽으로 '+ALIGN.trade)+' · 실패 없음'+(r.name==='마교'?' · 가끔 마 영약':'')));if(why)c.append(el_('p','sd lootWhy',why));
  teamRows(c,qs=>{const p=qs.filter(q=>!qbCan(q));return{ids:p.map(q=>q.id),why:why||(p.length?'':'갈 수 있는 제자가 없습니다'),txt:'왕복 '+durTxt(gMapTime(tradeSite(r),p))};},(ids,t)=>{if(!tradeStart(r,sectArt,ids,t)){devToast('','배치와 조건을 확인하세요');return;}SND.sfx('sfx_click');devToast('',r.name+'(으)로 교류하러 출발');gMapSel=null;gMapList=false;const g=gMapData().runs.find(g=>g.trade&&g.site.name===r.name);if(g)gMapFind(g);else gMapRender();lobbyInfo();});}
