/* ---------- 강호 지도 1단계 (사용자 2027-01-01): 지도에 우리 문파가 보이고, 둘레에 생긴 농지·철광·산적·마적에 제자 셋까지 팀을 보낸다 ----------
   팀은 가는 길 → 일 → 오는 길을 모두 거쳐야 돌아온다. 저장은 SECT.d.map = {at, seq, sites:[{id,k,g,spot,occ,born}], runs:[{id,site,qs,at,arr,leave,until,fail,ok,rew}]}.
   의사당의 산적 소탕·마적 토벌을 여기로 옮겼다(QB_DEF 의 w 0). 수치는 임시값: docs/GANGHO_MAP.md */
const GMAP_K={farm:{n:'농지',mat:'herb',w:30},mine:{n:'철광',mat:'ore',w:25},band:{n:'산적 소굴',foe:1,w:30},horse:{n:'마적 야영지',foe:1,w:15,min:1},loot:{n:'이웃 문파',foe:1,w:0}};
/* 난이도 g(0~3) = 필요 경지. need = 그 경지의 첫 레벨 */
const GMAP_G={need:[1,11,21,31],fail:[0,.15,.25,.3],gold:[[700,700],[1500,3500],[3000,5000],[5000,8000]],mat:[8,14,20,28],hy:[0,0,1,2]};
const GMAP_ACT=300,GMAP_TEAM=3,GMAP_LIFE=2,GMAP_SITES=[0,4,5,6],GMAP_STAGE=[1,8,16,24];
/* 그림 픽셀 좌표: home = 우리 문파 [x, 앞변 y], at = 터 10곳 [x, 앞변 y], min = 가는 시간(분) */
const GMAP_ART={p:{src:'assets/map-p.webp',w:1024,h:1460,home:[511,830],hw:400,sw:172,oth:[[880,290],[500,300],[215,1180]],at:[[327,400],[718,400],[187,545],[862,545],[119,715],[900,715],[171,920],[853,920],[510,1062],[844,1182]]},
  l:{src:'assets/map-l.webp',w:1536,h:950,home:[765,545],hw:400,sw:150,oth:[[1060,190],[480,190],[1180,905]],at:[[199,185],[1345,182],[160,345],[1380,345],[150,545],[1385,545],[200,718],[1313,718],[767,182],[768,790]]}};
const GMAP_MIN=[20,25,15,15,10,10,15,20,15,30];
const gMapData=(S=SECT.load())=>S.map||(S.map={at:0,seq:0,sites:[],runs:[]});
const gMapOpen1=()=>sectFounded(),gMapTeams=()=>tierOf(Math.max(1,SECT.load().lv.main|0));
/* 우리 문파 모습: 장문전 레벨로 네 단계 */
const gMapStage=(L=SECT.load().lv.main|0)=>GMAP_STAGE.filter((v,i)=>i===0||L>=v).length;
const gMapFight=s=>!!(GMAP_K[s.k].foe||s.occ);
const gMapName=s=>s.name||(s.occ?'빼앗긴 ':'')+GMAP_K[s.k].n;
const gMapBusy=(M,id)=>M.runs.some(r=>r.site.id===id&&!r.recall&&!r.settled);
/* 팀이 끝낸 곳을 지우고, 6시간마다(한국 0·6·12·18시) 새로 채운다. 12시간이 지난 곳은 사라진다.
   산적·마적이 남아 있으면 농지·철광을 빼앗는다 → 먼저 토벌하면 막을 수 있다 */
function gMapTick(S=SECT.load(),now=SNOW(),rnd=Math.random){if(!S.founded&&S.ver===3)return false;const M=gMapData(S);let ch=false;
  for(const r of M.runs)if(!r.settled&&!r.recall&&now>=Math.min(r.leave,r.until)){r.settled=1;if(r.ok)M.sites=M.sites.filter(s=>s.id!==r.site.id);ch=true;}
  if(gateTick(S,now,rnd))ch=true;
  const win=qbWin(now);if(M.at===win)return ch;
  const live=M.sites.filter(s=>gMapBusy(M,s.id)||win-s.born<GMAP_LIFE||S.gate?.raid?.id===s.id),lair=live.some(s=>GMAP_K[s.k].foe&&!gMapBusy(M,s.id)),grab=()=>lair&&rnd()<.5?1:0;
  for(const s of live)if(!GMAP_K[s.k].foe&&!s.occ&&!gMapBusy(M,s.id)&&grab())s.occ=1;
  gatePlan(S,live.filter(s=>GMAP_K[s.k].foe&&s.born<win&&!gMapBusy(M,s.id)),now,rnd);
  const top=Math.min(3,Math.max(0,...DISC.load().list.map(rlmOf))),n=GMAP_SITES[gMapTeams()],free=GMAP_MIN.map((_,i)=>i).filter(i=>!live.some(s=>s.spot===i)&&!M.runs.some(r=>r.site.spot===i));
  while(live.length<n&&free.length){const foes=live.filter(s=>GMAP_K[s.k].foe).length,left=n-live.length,
      pool=Object.keys(GMAP_K).filter(k=>GMAP_K[k].w&&top>=(GMAP_K[k].min||0)&&(GMAP_K[k].foe?foes<n/2:!(left===1&&!foes))),sum=pool.reduce((a,k)=>a+GMAP_K[k].w,0);
    let x=rnd()*sum,i=0;while(i<pool.length-1&&x>=GMAP_K[pool[i]].w)x-=GMAP_K[pool[i++]].w;
    const k=pool[i],lo=GMAP_K[k].min||0,g=rnd()<.6?top:lo+Math.floor(rnd()*(top-lo+1)),s={id:++M.seq,k,g,spot:free.splice(Math.floor(rnd()*free.length),1)[0],born:win};if(!GMAP_K[k].foe&&grab())s.occ=1;live.push(s);}
  M.sites=live;M.at=win;return true;}
/* 가는 시간(초). 보낸 제자 중 신법이 가장 높은 사람이 줄인다(협행과 같은 식) */
const gMapGo=(s,qs)=>Math.round(GMAP_MIN[s.spot]*60/(1+missionEff(qs)));
const gMapTime=(s,qs)=>gMapGo(s,qs)*2+GMAP_ACT;
const gMapFail=(s,qs)=>gMapFight(s)?missionFail({fail:GMAP_G.fail[s.g],need:GMAP_G.need[s.g]},qs):0;
const gMapFit=(q,s)=>!gMapFight(s)||rlmOf(q)>=s.g;
const gMapMul=()=>lvv('quest','rew',Math.max(1,SECT.load().lv.quest|0))*(1+eldVal(2));
const gMapPrize=(s,m=gMapMul())=>{const K=GMAP_K[s.k],o={};if(K.foe)o.gold=GMAP_G.gold[s.g].map(v=>Math.round(v*(s.k==='horse'?1.2:1)*m));else{o[K.mat]=Math.round(GMAP_G.mat[s.g]*m);if(K.mat==='ore'&&GMAP_G.hy[s.g])o.hy=GMAP_G.hy[s.g];}return o;};
const gMapPrizeTxt=s=>{const o=gMapPrize(s);return o.gold?'은자 '+(o.gold[0]===o.gold[1]?fmt(o.gold[0]):fmt(o.gold[0])+'~'+fmt(o.gold[1])):prodTxt(o);};
function gMapStart(sid,ids,rnd=Math.random){sectTick();const S=SECT.load(),M=gMapData(S),D=DISC.load(),site=M.sites.find(s=>s.id===sid),qs=ids.map(id=>D.list.find(q=>q.id===id));
  if(!site||gMapBusy(M,sid)||M.runs.length>=gMapTeams()||!qs.length||qs.length>GMAP_TEAM||new Set(ids).size!==ids.length||qs.some(q=>!q||qbCan(q))||!qs.some(q=>gMapFit(q,site)))return false;
  const now=SNOW(),go=gMapGo(site,qs)*1000,fail=gMapFail(site,qs);
  M.runs.push({id:++M.seq,site:{...site},qs:ids.slice(),at:now,arr:now+go,leave:now+go+GMAP_ACT*1000,until:now+go*2+GMAP_ACT*1000,fail,ok:rnd()>=fail?1:0,rew:gMapMul()});
  SECT.save();DISC.save();msHit('send');return true;}
/* 되돌리기: 도착하기 전까지만. 온 만큼 되돌아간다 */
function gMapRecall(r){const now=SNOW();if(r.recall||r.loot||now>=r.arr)return false;r.recall=now;r.p=(now-r.at)/(r.arr-r.at);r.until=now+(now-r.at);SECT.save();return true;}
/* 길에서의 자리 0(문파)~1(목적지), 지금 하는 일 */
function gMapPos(r,now=SNOW()){if(now>=r.until)return{p:0,st:'home'};if(r.recall)return{p:r.p*(r.until-now)/Math.max(1,r.until-r.recall),st:'back'};
  if(now<r.arr)return{p:(now-r.at)/(r.arr-r.at),st:'go'};if(now<r.leave)return{p:1,st:'act'};return{p:(r.until-now)/(r.until-r.leave),st:'back'};}
function gMapClaim(r,rnd=Math.random){const S=SECT.load(),M=gMapData(S),i=M.runs.indexOf(r);if(i<0||SNOW()<r.until)return null;gMapTick(S);const D=DISC.load(),team=r.qs.map(id=>D.list.find(q=>q.id===id)).filter(Boolean);M.runs.splice(i,1);
  const out={ok:!!r.ok,gold:0,msg:gMapName(r.site)+' · '};if(r.recall){SECT.save();return{...out,ok:true,recall:1,msg:'팀이 되돌아왔습니다'};}
  const P_=r.loot?{}:gMapPrize(r.site,r.rew),xp=Math.round(QUEST_XPH*(r.arr-r.at)*2/3600000+QUEST_XPH*GMAP_ACT/3600),got=[];
  if(r.loot){Object.assign(out,lootPay(r,S));if(r.ok)got.push(lootTxt(out));}
  else if(P_.gold){out.gold=Math.round((P_.gold[0]+rnd()*(P_.gold[1]-P_.gold[0]))*(r.ok?1:.3)*perTeam(team,'gold','quest'));store.set('gh-gold',String(ACC.gold+out.gold));rlGold('quest',out.gold);got.push('은자 +'+fmt(out.gold));}
  else if(r.ok)for(const k of ['herb','ore','hy'])if(P_[k]){bagOf(S).mat[k]+=P_[k];out[k]=P_[k];got.push(prodTxt({[k]:P_[k]}));}
  if(!r.ok){for(const q of team)injure(q,'quest');got.push('부상');}
  for(const q of team)discGain(q,xp);got.push('경험치 +'+fmt(xgain(xp)));if(r.ok)S.fame=(S.fame|0)+(gMapFight(r.site)?3:1);
  out.msg+=(gMapFight(r.site)?r.ok?r.loot?'약탈 성공! ':'토벌 성공! ':'패배… ':'')+got.join(' · ');SECT.save();DISC.save();return out;}
const gMapDone=(S=SECT.load())=>S.map?S.map.runs.filter(r=>SNOW()>=r.until).length:0;

/* ---------- 지도 화면 ---------- */
let gMapBody_=null,gMapSel=null,gMapIv=0,gMapIds=[];
const gMapOn=()=>!!gMapBody_&&$('#mapM').classList.contains('on');
function gMapOpen(){if(!sectFounded()){devToast('','전투를 한 판 마치면 문파가 열립니다');return;}{const S=SECT.load();if(S.ver===3&&!S.founded){fdOpen();return;}}
  if(!gMapBody_){gMapBody_=msScreen('mapM','강호 지도');gMapBody_.classList.add('mapWrap');window.addEventListener('resize',()=>requestAnimationFrame(gMapLayout));}
  SND.sfx('sfx_click');sectTick();gMapSel=null;gMapIds=[];show('#mapM',true);gMapRender();clearInterval(gMapIv);gMapIv=setInterval(gMapClock,250);lootSync();}
const gMapXY=(A,spot)=>spot>=100?A.oth[spot-100]:A.at[spot];
const gMapArt=()=>{const g=gMapBody_.querySelector('.mapView');return GMAP_ART[g.clientWidth>g.clientHeight*1.15?'l':'p'];};
/* 그림을 화면에 맞춘다: 좌우는 조금 잘라도 되고, 모자란 높이는 25%까지 늘린다. 그래도 크면 넘겨 본다 */
function gMapLayout(){if(!gMapOn())return;const g=gMapBody_.querySelector('.mapView'),m=g.firstChild,W=g.clientWidth,H=g.clientHeight;if(!W||!H)return;const A=gMapArt(),sx=Math.max(W/A.w,Math.min(H/A.h,W/A.w*1.03)),sy=Math.max(sx,Math.min(H/A.h,sx*1.25)),ox=(W-A.w*sx)/2;
  m.style.height=A.h*sy+'px';m.style.backgroundImage='url('+A.src+')';m.style.backgroundSize=A.w*sx+'px '+A.h*sy+'px';m.style.backgroundPosition=ox+'px 0';
  const X=([x,y])=>[ox+x*sx,y*sy];
  for(const b of m.querySelectorAll('.mapAt')){const home=b.dataset.spot==='home',[x,y]=X(home?A.home:gMapXY(A,+b.dataset.spot)),w=Math.max(home?A.hw*sx*[.7,.8,.92,1][gMapStage()-1]:A.sw*sx,home?84:58);b.style.width=w+'px';b.style.left=x-w/2+'px';b.style.top=y+'px';const lb=b.querySelector('b'),h=lb.offsetWidth/2+3;lb.style.marginLeft=Math.max(h,Math.min(W-h,x))-x+'px';}
  for(const e of m.querySelectorAll('.mapRun')){const [hx,hy]=X(A.home),[tx,ty]=X(gMapXY(A,+e.dataset.spot));Object.assign(e.dataset,{hx,hy,tx,ty});const l=m.querySelector('line[data-run="'+e.dataset.run+'"]');for(const [k,v] of [['x1',hx],['y1',hy],['x2',tx],['y2',ty]])l.setAttribute(k,v);}
  if(m.dataset.at!==A.src){m.dataset.at=A.src;g.scrollTop=A.home[1]*sy-H/2;}gMapWalk();}
/* 길 위의 제자: 목적지 쪽을 보고 걷고, 일할 때는 칼을 휘두른다 */
function gMapWalk(){const M=gMapData(),t=Math.floor(performance.now()/180);for(const e of gMapBody_.querySelectorAll('.mapRun')){if(e.dataset.run==='raid'){gMapFoe(e,t);continue;}const r=M.runs.find(r=>r.id===+e.dataset.run);if(!r)continue;const {p,st}=gMapPos(r),d=e.dataset,x=+d.hx+(d.tx-d.hx)*p,y=+d.hy+(d.ty-d.hy)*p;
    e.style.left=x+'px';e.style.top=y+'px';e.hidden=st==='home';const right=(d.tx-d.hx>=0)===(st!=='back'),q=DISC.load().list.find(q=>q.id===r.qs[0]),body=q&&eqWeapon(q.eq)!=='sword'?'dang':'hwasan',sp=PSPR.hwasan&&heroSpriteOf(body,q?.look||{robe:'blue',hair:'blk'});if(!sp)continue;
    const a=st==='act'&&gMapFight(r.site)?sp.atk:st==='act'?sp.idle:sp.walk,f=a[t%a.length],cv=e.firstChild,g=cv.getContext('2d');g.clearRect(0,0,94,66);g.drawImage(right?f.n:f.f,0,0);}}
/* 쳐들어오는 산적: 소굴에서 문파 쪽으로 */
let gMapFoeIm=null;
function gMapFoe(e,t){const r=gateData().raid,d=e.dataset;if(!r)return;const p=Math.min(1,Math.max(0,(SNOW()-r.at)/Math.max(1,r.until-r.at)))*.85;e.style.left=+d.tx+(d.hx-d.tx)*p+'px';e.style.top=+d.ty+(d.hy-d.ty)*p+'px';
  if(!gMapFoeIm){gMapFoeIm=new Image();gMapFoeIm.src=MASSETS.bandit;}if(!gMapFoeIm.complete||!gMapFoeIm.naturalWidth)return;const g=e.firstChild.getContext('2d'),left=d.hx-d.tx<0;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,74,52);if(left)g.setTransform(-1,0,0,1,74,0);g.drawImage(gMapFoeIm,(t%4)*74,52,74,52,0,0,74,52);}
const GMAP_ST={go:'가는 중',act:'도착',back:'돌아오는 중',home:'귀환'};
function gMapClock(){if(!gMapOn()){clearInterval(gMapIv);return;}gMapWalk();const now=SNOW();let over=false;
  gMapBody_.querySelectorAll('[data-until]').forEach(e=>{const l=(+e.dataset.until-now)/1000;if(l<=0){over=true;return;}if(e.dataset.rush!=null){const g=RUSH_GEUM(l);e.textContent=g?'가속 · 금자 '+g:'무료 완료';e.disabled=ACC.geum<g;}else e.textContent=(e.dataset.pre||'')+durTxt(l);});
  for(const e of gMapBody_.querySelectorAll('.mapTeam')){const r=gMapData().runs.find(r=>r.id===+e.dataset.run);if(r&&gMapPos(r).st!==e.dataset.st)over=true;}
  if(over){sectTick();gMapRender();}}
const gMapImg=n=>'assets/map-'+n+'.webp';
function gMapRender(){if(!gMapOn())return;const S=SECT.load(),M=gMapData(S),now=SNOW(),old=gMapBody_.querySelector('.mapView'),y=old?old.scrollTop:null,at=old?.firstChild.dataset.at,op=gMapBody_.querySelector('.mapPane');const py=op?op.scrollTop:0;gMapBody_.textContent='';
  const head=msHead('mapM','강호 지도',el_('span','mapInfo','팀 '+M.runs.length+' / '+gMapTeams())),view=el_('div','mapView'),land=el_('div','mapLand'),pane=el_('div','mapPane');
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');land.append(svg);
  const home=btn_('mapAt mapHome',null,()=>{show('#mapM',false);sectOpen();});home.dataset.spot='home';{const im=el_('img');im.src=gMapImg('sect'+gMapStage());im.alt='';home.append(im,el_('b',null,(S.name||'우리 문파')+' Lv'+Math.max(1,S.lv.main|0)));home.setAttribute('aria-label',(S.name||'우리 문파')+' 들어가기');}land.append(home);
  for(const s of M.sites){const busy=gMapBusy(M,s.id),b=btn_('mapAt mapSite'+(gMapSel===s.id?' on':'')+(gMapFight(s)?' foe':''),null,()=>{gMapSel=gMapSel===s.id?null:s.id;gMapIds=[];SND.sfx('sfx_click');gMapRender();});b.dataset.spot=s.spot;b.dataset.site=s.id;
    const im=el_('img');im.src=gMapImg(s.k);im.alt='';b.append(im);if(s.occ){const f=el_('img','occ');f.src=gMapImg('flag');f.alt='';b.append(f);}b.append(el_('b',null,GMAP_K[s.k].n+(gMapFight(s)?' · '+rlmName(s.g):'')));if(busy)b.append(el_('em',null,'출정 중'));b.setAttribute('aria-label',gMapName(s)+(gMapFight(s)?' 필요 '+rlmName(s.g):''));land.append(b);}
  lootSites(land);
  for(const r of M.runs){const e=el_('div','mapRun'),cv=el_('canvas');cv.width=94;cv.height=66;e.append(cv);e.dataset.run=r.id;e.dataset.spot=r.site.spot;const l=document.createElementNS(NS,'line');l.dataset.run=r.id;svg.append(l);land.append(e);}
  {const r=S.gate?.raid;if(r){const e=el_('div','mapRun raid'),cv=el_('canvas');cv.width=74;cv.height=52;e.append(cv);e.dataset.run='raid';e.dataset.spot=r.spot;const l=document.createElementNS(NS,'line');l.dataset.run='raid';l.setAttribute('class','raid');svg.append(l);land.append(e);}}
  view.append(land);const sel=M.sites.find(s=>s.id===gMapSel),near=lootSel();if(sel&&!gMapBusy(M,sel.id))gMapSitePane(pane,sel);else if(near)lootPane(pane,near);else{gateCards(pane,gMapRender);gMapTeamPane(pane,M,now);lootCards(pane);}
  gMapBody_.append(head,view,pane);if(at)land.dataset.at=at;gMapLayout();if(y!=null)view.scrollTop=y;pane.scrollTop=py;}
/* 고른 곳: 내용, 제자 세 칸, 출발 */
function gMapSitePane(P_,s){const full=gMapData().runs.length>=gMapTeams(),fight=gMapFight(s),c=el_('div','mapCard'),h=el_('b',null,gMapName(s)+' ');h.append(el_('small',null,gMapPrizeTxt(s)+(fight?' · 필요 '+rlmName(s.g)+' 한 명':' · 누구나 · 실패 없음')));c.append(h);
  const sum=el_('small','qbSum'),go=btn_('svBtn red mapGoB','출발',()=>{if(!gMapStart(s.id,gMapIds.filter(Boolean)))return devToast('','배치와 조건을 확인하세요');SND.sfx('sfx_click');devToast('',gMapName(s)+'(으)로 출발');gMapSel=null;gMapIds=[];gMapRender();lobbyInfo();});
  const qs=gMapIds.map(tsFind).filter(Boolean),fit=qs.some(q=>gMapFit(q,s));go.disabled=full||!qs.length||!fit||qs.some(qbCan);
  sum.textContent=full?'보낼 수 있는 팀이 없습니다 · 장문전 Lv10·20에 한 팀씩 늘어납니다':!qs.length?'가는 데 '+durTxt(gMapGo(s,[]))+' · 돌아오는 데도 같은 시간':!fit?rlmName(s.g)+' 제자가 한 명 필요합니다':'왕복 '+durTxt(gMapTime(s,qs))+(fight?' · 성공 '+Math.round(100*(1-gMapFail(s,qs)))+'%':'');
  c.append(gMapSlots(gMapName(s),full),sum,gMapActs(full,fight,go));P_.append(c);}
/* 제자 세 칸과 단추 줄: 터와 이웃 문파가 함께 쓴다 */
function gMapSlots(title,full){const team=el_('div','missionTeam');
  const pick=i=>{const box=sheetBox(title+' · 제자 선택'),list=el_('div','asgList'),set=id=>{gMapIds[i]=id;sheetClose();gMapRender();};if(gMapIds[i])box.append(btn_('svBtn','배치 해제',()=>set(null)));
    for(const q of DISC.load().list.slice().sort((a,b)=>b.lv-a.lv)){if(qbCan(q)||gMapIds.includes(q.id))continue;const b=btn_('asgCand',null,()=>set(q.id));b.append(gradeCard({k:'q',id:q.id},'sm',44,60),el_('span','tx',q.n+' Lv'+q.lv+' '+rlmName(rlmOf(q))+' · 신법 '+jl(q).sb+(asgRole(q.id)?' · '+roleName(asgRole(q.id))+' 겸직':q.post==='train'?' · 수련 겸직':'')));list.append(b);}
    if(!list.children.length)list.append(el_('p','sd','배치 가능한 제자가 없습니다.'));box.append(list);};
  for(let i=0;i<GMAP_TEAM;i++){const q=tsFind(gMapIds[i]),b=btn_('svBtn',q?q.n+' '+rlmName(rlmOf(q)):'＋ 제자',()=>pick(i));b.disabled=full;team.append(b);}return team;}
function gMapActs(full,fight,go){const auto=btn_('svBtn','자동',()=>{const L=DISC.load().list.filter(q=>!qbCan(q)).sort((a,b)=>b.lv-a.lv||jl(b).sb-jl(a).sb);gMapIds=(fight?L:L.reverse()).slice(0,fight?GMAP_TEAM:1).map(q=>q.id);if(!gMapIds.length)devToast('','보낼 수 있는 제자가 없습니다');SND.sfx('sfx_click');gMapRender();});auto.disabled=full;
  const act=el_('div','asgBtns');act.append(btn_('svBtn','닫기',()=>{gMapSel=null;gMapRender();}),auto,go);return act;}
function gMapTeamPane(P_,M,now){for(const r of M.runs){const {st}=gMapPos(r),row=el_('div','mapCard mapTeam'),b=el_('b',null,gMapName(r.site)+' '),names=r.qs.map(id=>(tsFind(id)||{n:'?'}).n).join('·'),sm=el_('small',null,names+' · '+(r.recall&&st!=='home'?'되돌아오는 중':st==='act'?gMapFight(r.site)?'전투 중':'거두는 중':GMAP_ST[st])+(st==='back'&&!r.recall&&gMapFight(r.site)?r.ok?' · 승리':' · 패배':''));row.dataset.run=r.id;row.dataset.st=st;
    if(st!=='home'){sm.append(' · ');sm.append(tmEl('span',null,r.until,'귀환까지 '));}b.append(sm);row.append(b);const act=el_('div','asgBtns');
    if(st==='home')act.append(btn_('svBtn red mapGet','받기',()=>{const o=gMapClaim(r);if(!o)return;SND.sfx(o.ok?'sfx_reward':'sfx_hurt');devToast('',o.msg);gMapRender();lobbyInfo();}));
    else{if(st==='go'&&!r.recall&&!r.loot)act.append(btn_('svBtn mapBack','되돌리기',()=>{if(gMapRecall(r)){SND.sfx('sfx_click');gMapRender();}}));act.append(rushBtn(r,gMapName(r.site)+' · '+names,'팀이 바로 돌아옵니다',$('#mapM'),gMapRender));}
    row.append(act);P_.append(row);}
  const t=el_('p','sd','농지와 철광에서는 약초와 철광석을, 산적과 마적에게서는 은자를 얻습니다. 산적과 마적을 그냥 두면 농지와 철광을 빼앗습니다. ');t.append(tmEl('span',null,qbNext(now),'새로 생기기까지 '));P_.append(t);}
/* 로비 지도 단추: 습격이 오는 중이면 「습격」, 돌아온 팀이 있으면 그 수 */
function gMapBadge(){const S=SECT.load(),n=gMapDone(S),t=S.gate?.raid||S.gate?.news?'습격':n?String(n):'';for(const id of ['#lmMap','#pmMap']){const b=$(id);if(!b)continue;let c=b.querySelector('.mapBd');if(!c){c=el_('i','mapBd');b.append(c);}c.textContent=t;c.hidden=!t;}}
