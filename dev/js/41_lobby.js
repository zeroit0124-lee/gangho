/* ---------- 1단계: 로비(메뉴 5 · 출전 3칸 · 사냥터 · 소모품/행낭 자리) · 사냥터 선택 ---------- */
const MSLB='assets/ui_mission.webp';
const LBIC={arena:'assets/bdc776d2d9f6.webp',bag:'assets/0f93549c33d2.webp'};
const HUNT=['plain','forest','river','mount'];
const huntGrade=()=>Math.max(1,Math.min(5,store.get('gh-grade')|0));
let gradeChoice=1;
const huntId=()=>{const v=store.get('gh-hunt');return HUNT.includes(v)||window.efCan&&efCan(v)?v:'plain';};
const LBMENU=[['Sect','문파',()=>PV2.m_sect],['Mw','문원',()=>PV2.m_member],['Shop','상점',()=>PV2.m_shop],['Duel','대련',()=>LBIC.arena]];   // 연맹은 만들 때 다시 넣는다
/* 단추는 쓸 수 있게 됐을 때 나타난다 (사용자 2027-01-01). 처음 열리면 누를 때까지 「새」 표시 */
const LB_OPEN={Map:()=>sectFounded(),Mw:()=>sectFounded(),Shop:()=>sectFounded(),Bag:()=>sectFounded(),Rank:()=>sectFounded(),Duel:()=>!duelLock(),Raid:()=>!raidLock(),Cm:()=>!cmLock()};
const LB_IDS={Map:['#lzMap','#pzMap'],Mw:['#lmMw','#pmMw'],Shop:['#lmShop','#pmShop'],Bag:['#lzBag','#pzBag'],Rank:['#lzRankB','#pzRankB'],Duel:['#lmDuel','#pmDuel'],Raid:['#lzRaid','#pzRaid'],Cm:['#lzCm','#pzCm']};
function lbGates(){let seen;try{seen=JSON.parse(store.get('gh-lbseen'));}catch(_){}
  const open=Object.keys(LB_OPEN).filter(k=>LB_OPEN[k]());if(!Array.isArray(seen)){seen=open;store.set('gh-lbseen',JSON.stringify(seen));}   // 이미 하던 사람에게는 표시하지 않는다
  for(const k in LB_IDS)for(const id of LB_IDS[k]){const b=$(id);if(!b)continue;b.hidden=!open.includes(k);let n=b.querySelector('.lbNew');const on=open.includes(k)&&!seen.includes(k);
    if(!n){n=el_('i','lbNew','새');b.append(n);b.addEventListener('click',()=>{const L=JSON.parse(store.get('gh-lbseen')||'[]');if(!L.includes(k)){L.push(k);store.set('gh-lbseen',JSON.stringify(L));}document.querySelectorAll(LB_IDS[k].join()).forEach(e=>e.querySelector('.lbNew').hidden=true);});}n.hidden=!on;}}
const lbSoon=what=>devToast('',what+' · 준비 중 · 다음 단계에 열립니다');
function lbMenuGo(k){if(k==='Sect'){if(!sectFounded()){devToast('','전투를 한 판 마치면 문파가 열립니다');return;}sectOpen();}
  else if(k==='Mw'){mwSel=null;mwOpen('st');}else if(k==='Duel')duelOpen();else if(k==='Shop')shopOpen();}
function lbPick(k){if(k==='head'){if(!DISC.head()){infoOpen(sectFounded()?'문원 › 임명에서 장문인을 임명하면 출전할 수 있습니다':'전투를 한 판 마치고 문원 › 임명에서 장문인을 임명하면 출전할 수 있습니다');return;}DISC.setUse(1);}
  else{sect=k;store.set('gh-sect',k);DISC.setUse(0);}SND.sfx('sfx_click');lobbyInfo();}
function lbMake(pre,k){
  if(k==='menu'){return LBMENU.map(([id,n,src])=>{const b=btn_('lbMenu',null,()=>lbMenuGo(id));b.id=pre+'m'+id;b.setAttribute('aria-label',n);const im=el_('img');im.src=src();im.alt='';b.append(im);
    if(id==='Sect')b.append(el_('i','lbLock','잠김'));return b;});}
  if(k==='pick'){const box=el_('div','lbPick');box.id=pre==='l'?'pick3':'pzPick3';for(const [pk,n] of [['hwasan','무당 호법'],['head','장문인'],['dang','당문 호법']]){const b=btn_('lbSlot'+(pk==='head'?' mid':''),null,()=>lbPick(pk));b.dataset.pk=pk;b.setAttribute('aria-label',n);
      const im=el_('img','fr');im.src=UIA[pk==='hwasan'?'rf_blue':pk==='dang'?'rf_purple':'rf_gold'];im.alt='';const cv=el_('canvas');cv.width=192;cv.height=192;b.append(cv,im,el_('b',null,pk==='head'?'장문인':pk==='hwasan'?'무당':'당문'));box.append(b);}return box;}
  if(k==='hunt'){const b=btn_('lbHunt',null,huntOpen);b.id=pre+'zHunt';return b;}
  if(k==='item')return[1,2].map(i=>{const b=btn_('lbItem','+',()=>{SND.sfx('sfx_click');csOpen();});b.id=pre+'zItem'+i;b.setAttribute('aria-label','소모품 칸 '+i);return b;});
  if(k==='sys')return[['Ms','임무',MSLB],['Mail','우편',pre==='l'?UIA.i_mail:PV2.s_mail],['Cal','공지와 출석',PV2.s_cal],['Set','설정',pre==='l'?UIA.i_gear:PV2.s_gear]].map(([id,n,src])=>{const b=btn_('lbSys',null,()=>{if(id==='Ms'){msOpen();return;}if(id==='Mail'){mailOpen();return;}if(id==='Cal'){newsOpen();return;}if(window.devSettings&&devSettings())return;lbSoon(n);});b.id=pre+'z'+id;b.setAttribute('aria-label',id==='Set'&&!GH_DEV?n+' (준비 중)':n);const im=el_('img');im.src=src;im.alt='';b.append(im);return b;});
  if(k==='map'){const b=btn_('lbMapB',null,()=>gMapOpen());b.id=pre+'zMap';b.setAttribute('aria-label','강호 지도');const im=el_('img');im.src='assets/ui_map.webp';im.alt='';b.append(im);return b;}
  const b=btn_('lbBag',null,()=>{SND.sfx('sfx_click');bagOpen();});b.id=pre+'zBag';b.setAttribute('aria-label','행낭');const im=el_('img');im.src=LBIC.bag;im.alt='';b.append(im);return b;}
(function lobbyBuild(){
  const lz=$('#lobby .lz'),pv=$('#lobby .pv2');
  /* 옛 버튼은 지우지 않고 숨긴다(로드 때 연결된 처리기가 있음) */
  lz.querySelectorAll('.lzb[aria-current],#lzSect,#lzSkill,#lzMugong,#lzDex,.lzb[data-dev],.lzs').forEach(e=>e.hidden=true);
  pv.querySelectorAll('.p2sys,.p2ban,.lzs3,.p2rowA,.p2rowB,.p2plate').forEach(e=>e.hidden=true);
  lz.querySelectorAll('.lzres').forEach(e=>{const b=e.querySelector('b');if(b)e.classList.add('r_'+b.id);});
  const more=btn_('lzRankAll','순위 ▾',()=>{renderBoards();show('#rankM',true);});more.id='lzRankAll';lz.querySelector('.lzrank').prepend(more);
  const toast=lz.querySelector('.z-toast'),at=(e,css)=>{e.style.cssText+=css;lz.insertBefore(e,toast);return e;};
  lbMake('l','menu').forEach((b,i)=>at(b,'left:.6%;width:8.8%;height:16.2%;top:'+(17.5+i*19.6)+'%'));
  at($('#lzHero'),'left:35%;top:13.5%;width:28%;height:40%');
  const plate=lz.querySelector('.lzplate');at(plate,'left:32.5%;top:54%;width:33%');plate.id='lzWho';
  at(lbMake('l','pick'),'left:36%;top:62.5%;width:26%');
  at(lbMake('l','hunt'),'left:34.6%;top:80.5%;width:25.8%;height:10%');
  lbMake('l','item').forEach((b,i)=>at(b,'left:'+(61.6+i*5.8)+'%;bottom:2%;width:5.2%'));
  at(lbMake('l','bag'),'left:78.4%;top:1.6%;width:4.2%');
  lbMake('l','sys').forEach((b,i)=>at(b,'left:'+(82.9+i*4.3)+'%;top:2%;width:3.9%'));
  /* 가로(사용자 2027-01-01): 왼쪽 줄 지도·문파·문원·대련·행낭, 위 오른쪽 줄 상점·명인록·임무·우편·출석·설정, 오른쪽 레이드·사냥터·전투 시작. 자리는 index.html 「가로 로비」 */
  {const rk=btn_('lzRankB',null,()=>{renderBoards();show('#rankM',true);});rk.id='lzRankB';rk.setAttribute('aria-label','강호 명인록');const im=el_('img');im.src=PV2.s_trophy;im.alt='';rk.append(im);
    const put=(b,c,i,n)=>{b.classList.add(c);b.style.setProperty('--i',i);if(n)b.append(el_('b','railT',n));lz.insertBefore(b,toast);};
    [[lbMake('l','map'),'지도'],[$('#lmSect')],[$('#lmMw')],[$('#lmDuel')],[$('#lzBag'),'행낭']].forEach(([b,n],i)=>put(b,'lzRail',i,n));
    [[$('#lmShop'),'상점'],[rk,'명인록'],[$('#lzMs'),'임무'],[$('#lzMail')],[$('#lzCal')],[$('#lzSet')]].forEach(([b,n],i)=>put(b,'lzTop',5-i,n));}
  /* 세로: 아래에서부터 쌓는 한 칸(화면이 짧아도 겹치지 않게) */
  const col=el_('div','pzCol'),rail=el_('div','pzRail'),row=el_('div','pzStartRow'),menu=el_('div','pzMenu');
  const rank=btn_('pzRankB',null,()=>{renderBoards();show('#rankM',true);});rank.id='pzRankB';rank.setAttribute('aria-label','강호 명인록');{const im=el_('img');im.src=PV2.s_trophy;im.alt='';rank.append(im);}
  const who=el_('div','pzWho');who.id='pzWho';who.append($('#pzSectN'));
  $('#pzStart').querySelector('img').src=UIA.btn_start;row.append(...lbMake('p','item'),$('#pzStart'));menu.append(...lbMake('p','menu'));
  col.append($('#pzHero'),who,lbMake('p','pick'),lbMake('p','hunt'),row,menu);
  pv.insertBefore(col,pv.querySelector('.z-toast'));
  /* 왼쪽 줄: 지도·임무·행낭·명인록 (사용자 12/31 로비 재정리). 우편·설정은 소리와 함께 오른쪽 위 */
  const [ms,mail,cal,set]=lbMake('p','sys');[set,cal,mail].forEach((b,i)=>{b.style.right=2.5+(i+1)*11.2+'cqw';});
  for(const [b,n] of [[lbMake('p','map'),'지도'],[ms,'임무'],[lbMake('p','bag'),'행낭'],[rank,'명인록']]){b.classList.add('railB');b.append(el_('b','railT',n));rail.append(b);}
  for(const e of [mail,cal,set,rail])pv.insertBefore(e,pv.querySelector('.z-toast'));
})();
/* 선택한 출전 인물 그리기: 호법은 문파 검객, 장문인은 염색한 모습 */
function lbHeroLook(){const F=fighter();return F.k!=='head'?[F.s,null]:[eqWeapon(F.q.eq)==='sword'?'hwasan':'dang',F.q.look||{robe:'blue',hair:'blk'}];}
function lobbyPick(){const F=fighter(),on=F.g||(F.k==='head'?'head':F.s),h=DISC.head(),open=sectFounded();
  document.querySelectorAll('.lbSlot').forEach(b=>{const pk=b.dataset.pk;b.setAttribute('aria-pressed',String(pk===on));b.classList.toggle('lock',pk==='head'&&!h);
    const cv=b.querySelector('canvas');if(pk==='head'){const g=cv.getContext('2d');g.clearRect(0,0,192,192);b.setAttribute('aria-label',h?'장문인 '+h.n:'장문인 (잠김)');b.querySelector('b').textContent=h?h.n+(pk===on?' Lv'+h.lv:''):'장문인';if(h)lbFace(cv,{k:'q',id:h.id});}else{const q=DISC.guard(pk),nm=pk==='hwasan'?'무당':'당문',g=cv.getContext('2d');g.clearRect(0,0,192,192);b.setAttribute('aria-label',nm+' 호법'+(q?' '+q.n:''));b.querySelector('b').textContent=q?q.n+(pk===on?' Lv'+q.lv:''):nm;lbFace(cv,q?{k:'q',id:q.id}:{k:'hero',s:pk});}});
  for(const id of ['#lzSectN','#pzSectN'])$(id).textContent=F.k==='head'?(F.g?'호법 ':'장문인 ')+F.q.n+' · Lv'+F.q.lv:F.s==='dang'?'당문 호법':'무당 호법';
  const txt=window.efCan&&efHuntTxt()||MAPS4[huntId()].name+' 사냥터 · 강호 '+huntGrade()+'등급 ▾';for(const id of ['#lzHunt','#pzHunt'])$(id).textContent=txt;
  for(const id of ['#lmSect','#pmSect'])$(id).classList.toggle('locked',!open);requestAnimationFrame(fitCards);if(window.raidBadge)raidBadge();if(window.cmBadge){cmBadge();lbGates();gMapBadge();}}
/* 3칸 초상: 선 자세의 윗부분 */
function lbFace(cv,p){const draw=()=>{const q=p.k==='q'?mwQ(p):null,body=q?(eqWeapon(q.eq)==='sword'?'hwasan':'dang'):p.s,S=PSPR[body];if(!S){passetsP.then(draw);return;}
    drawDiscPortrait(cv,q?dyeCanvas(null,body,q.look||{robe:'blue',hair:'blk'}):S.idle[0].n,body,true);};draw();}
/* ---------- 사냥터 선택 ---------- */
let huntSel='plain',huntEl=0;
function huntRender(){const box=$('#huntBody');box.textContent='';
  const head=el_('div','mwHead');head.append(el_('h2',null,'사냥터 선택'),btn_('mwBtn','닫기',()=>show('#huntM',false)));box.append(head);
  const d=el_('div','dual'),list=el_('div','huntList'),det=el_('div','mwCard'),tabs=el_('div','huntTabs');
  for(const [k,n] of [[0,'일반'],[1,'정예']]){const b=btn_('huntTab',n,()=>{huntEl=k;if(k){huntSel=EF[huntSel]?huntSel:'north';efPickSt=efStage(huntSel);}else if(EF[huntSel])huntSel='plain';SND.sfx('sfx_click');huntRender();});b.setAttribute('aria-pressed',String(huntEl===k));tabs.append(b);}
  box.append(tabs);if(huntEl){efRender(list,det);d.append(list,det);box.append(d);return;}
  for(const id of HUNT){const b=btn_('huntRow'+(id===huntSel?' sel':''),null,()=>{huntSel=id;SND.sfx('sfx_click');huntRender();});b.setAttribute('aria-pressed',String(id===huntSel));b.append(el_('b',null,MAPS4[id].name),el_('small',null,HUNT_MOB[id].n+' 많음'));list.append(b);}
  const gr=el_('div','huntGrades');
  for(let g=1;g<=5;g++){
    const b=btn_('huntGr'+(g===gradeChoice?' sel':''),String(g),()=>{gradeChoice=g;huntRender();});
    b.setAttribute('aria-pressed',String(g===gradeChoice));gr.append(b);
  }
  const mul=el_('div','huntMul');
  for(const t of ['적 체력 ×'+GRADE_REWARD[gradeChoice],'적 공격 ×'+GRADE_ATK[gradeChoice],'보상 ×'+GRADE_REWARD[gradeChoice],'상태이상 '+(ST_GRADE[gradeChoice]?Math.round(ST_GRADE[gradeChoice]*100)+'%':'없음')])mul.append(el_('span',null,t));
  det.append(el_('h4','eqTitle',MAPS4[huntSel].name+' · 강호 등급'),gr,mul,btn_('huntOk',MAPS4[huntSel].name+' · 강호 '+gradeChoice+'등급으로 정하기',()=>{store.set('gh-grade',String(gradeChoice));store.set('gh-hunt',huntSel);SND.sfx('sfx_click');show('#huntM',false);lobbyInfo();}));
  d.append(list,det);box.append(d);}
function huntOpen(){gradeChoice=huntGrade();huntSel=huntId();huntEl=EF[huntSel]?1:0;if(huntEl)efPickSt=efStage(huntSel);huntRender();show('#huntM',true);}
lobbyPick();
