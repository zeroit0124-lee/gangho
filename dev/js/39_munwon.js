/* ---------- 1단계: 문원(상태·직위·전수·열람) ---------- */
const MWIC={st:'assets/54b774540831.webp',pos:'assets/2e520b2eb614.webp',tr:'assets/b990b1d1ce9d.webp',dex:'assets/68df76ac2bb7.webp'};
const MWTABS=[['st','상태'],['pos','직위'],['tr','전수'],['dex','열람']];
const HERO_N={hwasan:'무당 호법',dang:'당문 호법'};
let mwTab='st',mwSel=null,mwSub='mg',mwList=false;
/* 사람 순서: 호법 2 → 장문인 → 나머지 제자 */
function mwPeople(){const D=DISC.load(),h=DISC.head();return[{k:'hero',s:'hwasan'},{k:'hero',s:'dang'},...(h?[{k:'q',id:h.id}]:[]),...D.list.filter(q=>q!==h).map(q=>({k:'q',id:q.id}))];}
const mwQ=p=>p&&p.k==='q'?DISC.load().list.find(q=>q.id===p.id)||null:null;
const mwSame=(a,b)=>!!a&&!!b&&a.k===b.k&&(a.k==='hero'?a.s===b.s:a.id===b.id);
const mwName=p=>p.k==='hero'?HERO_N[p.s]:mwQ(p).n;
function mwState(q){if(!q.post)return'출전 가능';if(NOFIGHT[q.post])return NOFIGHT[q.post]+' · 출전 불가';return (q.post==='train'?'연무장 수련 중':BLD[q.post].n+' 배치')+' · 출전 가능';}
function mwOpen(tab){mwTab=tab||mwTab;mwList=false;eqSlot=null;
  if(!mwSel){const F=fighter();mwSel=F.k==='head'?{k:'q',id:F.q.id}:{k:'hero',s:F.s};}
  show('#mwM',true);mwRender();
  const D=DISC.load();if(!D.seen8){D.seen8=1;DISC.save();mwAsk('무공 칸이 8칸으로 바뀌었습니다. 레벨에 따라 칸이 열리고, 잠긴 칸의 무공은 지워지지 않습니다. 연환비도는 이제 초식1 전용입니다.');}}
function mwClose(){mwGuideHome();show('#mwM',false);eqSlot=null;mwPick=false;lobbyInfo();}
/* 확인·안내 창. ok 가 있으면 [취소][확인] */
function mwAsk(text,ok){const host=$('#mwM');const old=host.querySelector('.mwAsk');if(old)old.remove();
  const o=el_('div','mwAsk'),c=el_('div');c.setAttribute('role','alertdialog');c.append(el_('p',null,text));const r=el_('div','mwAskB');
  if(ok)r.append(btn_('sbtn sub','취소',()=>o.remove()));r.append(btn_('sbtn gold','확인',()=>{o.remove();if(ok)ok();}));c.append(r);o.append(c);host.append(o);}
function mwStep(d){const L=mwPeople(),i=Math.max(0,L.findIndex(p=>mwSame(p,mwSel)));mwSel=L[(i+d+L.length)%L.length];eqSlot=null;mwTab='st';SND.sfx('sfx_click');mwRender();}
/* 초상: 호법은 문파 검객 그대로, 제자는 염색 */
function mwPortrait(cv,p){const draw=()=>{const q=mwQ(p),body=q?(eqWeapon(q.eq)==='sword'?'hwasan':'dang'):p.s,S=PSPR[body];if(!S){passetsP.then(draw);return;}
    const fr=q?dyeCanvas(S.idle[0].n,body,q.look||{robe:'blue',hair:'blk'}):S.idle[0].n,g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.imageSmoothingEnabled=false;const k=Math.min(cv.width/fr.width,cv.height/fr.height);g.drawImage(fr,(cv.width-fr.width*k)/2,cv.height-fr.height*k,fr.width*k,fr.height*k);};draw();}
function mwRender(){const host=$('#mwBody');if(!$('#mwM').classList.contains('on'))return;const keep=host.querySelector('.mwBody'),y=keep?keep.scrollTop:0,cand=host.querySelector('.eqCands'),cy=cand?cand.scrollTop:0;mwGuideHome();host.textContent='';
  const L=mwPeople();if(!L.some(p=>mwSame(p,mwSel)))mwSel=L[0];
  const head=el_('div','mwHead');head.append(btn_('mwBack','‹',mwClose),el_('h2',null,'문원'));head.firstChild.setAttribute('aria-label','로비로');
  const tabs=el_('div','mwTabs');tabs.setAttribute('role','tablist');
  for(const [k,n] of MWTABS){const b=btn_('mwTab',null,()=>{mwTab=k;eqSlot=null;mwList=false;mwPick=false;SND.sfx('sfx_click');mwRender();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(mwTab===k));const im=el_('img');im.src=MWIC[k];im.alt='';b.append(im,el_('span',null,n));tabs.append(b);}
  const nav=()=>{const d=el_('div','mwNav');d.append(btn_('mwBtn','‹ 이전',()=>mwStep(-1)),btn_('mwBtn','다음 ›',()=>mwStep(1)));return d;};
  head.append(tabs,btn_('mwBtn mwListB','목록 '+DISC.load().list.length+'/'+SECT.cap(),()=>{mwList=!mwList;mwRender();}));
  if(mwTab==='st'){const n=nav();n.classList.add('top');head.append(n);}
  host.append(head);
  const body=el_('div','mwBody');host.append(body);
  if(mwList)mwListView(body);else if(mwTab==='st')mwStatus(body);else mwOther(body);
  if(mwTab==='st'&&!mwList&&eqSlot==null){const n=nav();n.classList.add('bottom');host.append(n);}
  body.scrollTop=y;const g=body.querySelector('.eqCands');if(g)g.scrollTop=cy;}
function mwListView(body){body.append(el_('p','mwNote','제자 '+DISC.load().list.length+' / '+SECT.cap()+'명 · 호법 2명은 정원 밖'));
  const h=DISC.head();
  for(const p of mwPeople()){const q=mwQ(p),r=btn_('mwRow'+(mwSame(p,mwSel)?' sel':''),null,()=>{mwSel=p;mwList=false;mwTab='st';eqSlot=null;mwRender();});
    const cv=el_('canvas');cv.width=44;cv.height=48;mwPortrait(cv,p);const t=el_('span');t.append(el_('b',null,mwName(p)),el_('small',null,q?'Lv '+q.lv+' · '+(q===h?'장문인':'직위 없음')+' · '+mwState(q):'호법 · 출전 가능'));r.append(cv,t);body.append(r);}}
function mwOther(body){if(mwTab==='pos')mwPosition(body);else if(mwTab==='dex')mwCodex(body);else{const c=el_('div','mwCard');c.append(el_('h4','eqTitle','전수'),el_('p','mwNote','준비 중 — 스승이 익힌 무공을 다른 문원에게 물려주는 기능입니다.'));body.append(c);}}
/* ---------- 직위 ---------- */
let mwPick=false,mwDexSub='mg';
/* 추천 순서: Lv → 장착 숙련 합 */
function mwRanked(){const sum=q=>eqOpenIds(q).reduce((n,id)=>n+pfRank(q,id),0);return DISC.load().list.slice().sort((a,b)=>b.lv-a.lv||sum(b)-sum(a));}
function mwAppoint(q){const old=DISC.head();if(old===q)return;DISC.setHead(q.id);mwPick=false;SND.sfx('sfx_reward');mwRender();lobbyInfo();devToast('',old?'장문인을 '+q.n+'(으)로 바꿨습니다':q.n+' 장문인 임명');}
function mwRecCard(q){const h=DISC.head()===q,b=btn_('mwRec'+(h?' sel':''),null,()=>mwAppoint(q));
  const top=eqOpenIds(q).map(id=>({id,r:pfRank(q,id),v:(q.pf&&q.pf[id])||0})).sort((a,c)=>c.r-a.r||c.v-a.v).slice(0,3),J=jl(q),si=q.eq.si;
  const nm=el_('b',null,q.n+' (Lv '+q.lv+')');if(h)nm.append(el_('em',null,'현재 장문인'));
  b.append(nm,el_('span',null,top.map(x=>MUG[x.id].n+' '+RANKN[x.r]).join(' · ')),el_('span',null,'체질 '+J.ch+' · 내공 '+J.ng+' · 오성 '+J.os),el_('span',null,'특성 없음 · 심법 '+(si&&MUG[si]?MUG[si].n:'없음')),el_('small',null,mwState(q)));return b;}
function mwPosition(body){const D=DISC.load(),h=DISC.head(),open=sectFounded();
  const d=el_('div','dual mwPos'),board=el_('div','mwCard'),seats=el_('div','mwSeats');d.append(board);body.append(d);
  const face=(p)=>{const cv=el_('canvas');cv.width=72;cv.height=84;mwPortrait(cv,p);return cv;};
  const hero=(s,area)=>{const b=btn_('mwSeat '+area,null,()=>{mwSel={k:'hero',s};mwTab='st';mwPick=false;mwRender();});b.append(el_('small',null,'호법'),face({k:'hero',s}),el_('b',null,HERO_N[s]));return b;};
  const head=btn_('mwSeat head'+(open?'':' lock')+(mwPick?' sel':''),null,()=>{if(!open){devToast('','전투를 한 판 마치면 장문인을 임명할 수 있습니다');return;}mwPick=!mwPick;SND.sfx('sfx_click');mwRender();});
  head.append(el_('small',null,'장문인'));
  if(!open)head.append(el_('i','eqNone','鎖'),el_('b',null,'전투 1판 후 임명'));
  else if(h)head.append(face({k:'q',id:h.id}),el_('b',null,h.n),el_('span',null,'Lv '+h.lv+' · 현재 장문인'));
  else head.append(el_('i','eqNone','+'),el_('b',null,'장문인 임명'));
  const elder=el_('div','mwSeat elder lock');elder.append(el_('small',null,'장로'),el_('b',null,'장로원 필요'),el_('span',null,'다음 단계'));
  seats.append(hero('hwasan','h1'),head,hero('dang','h2'),elder);board.append(seats);
  if(!mwPick){board.append(el_('p','mwNote',open?'장문인 칸을 누르면 추천 제자가 나옵니다. 언제든 바꿀 수 있습니다.':'전투를 한 판 마치면 문파가 열리고 장문인을 임명할 수 있습니다.'));return;}
  const sheet=el_('div','mwCard mwSheet'),top=el_('div','mwSheetH');top.append(el_('h4','eqTitle','장문인 추천'));
  if(h)top.append(btn_('mwBtn','해임',()=>mwAsk(h.n+'을(를) 장문인에서 해임할까요? 출전 인물은 호법이 됩니다.',()=>{DISC.setHead(null);mwPick=false;mwRender();lobbyInfo();})));
  top.append(btn_('mwBtn','닫기',()=>{mwPick=false;mwRender();}));sheet.append(top);
  const list=el_('div','mwRecs');for(const q of mwRanked())list.append(mwRecCard(q));
  if(!D.list.length)list.append(el_('p','mwNote','아직 제자가 없습니다. 문파의 객잔에서 모집하세요.'));sheet.append(list);d.append(sheet);}
/* ---------- 열람 (도감) ---------- */
const IG_EL=$('#itemGuide'),IG_NEXT=IG_EL&&IG_EL.nextElementSibling;
function mwGuideHome(){if(IG_EL&&$('#mwBody').contains(IG_EL))IG_NEXT.before(IG_EL);}
function mwCodex(body){const tabs=el_('div','mwSubTabs');tabs.setAttribute('role','tablist');for(const [k,n] of [['mg','무공'],['it','아이템']]){const b=btn_('mwSubTab',n,()=>{mwDexSub=k;mwRender();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(mwDexSub===k));tabs.append(b);}body.append(tabs);
  if(mwDexSub==='it'){const c=el_('div','mwCard');c.append(el_('p','mwNote','전투 중 15~22초마다 주변에 나타나고 30초 뒤 사라집니다.'),IG_EL,el_('p','mwNote','점수 = 처치×10 + 생존 초×2 + 레벨×50 + 정예×300 + 보스×2000 · 전투가 끝나면 점수의 10%를 은자로 받습니다.'));body.append(c);return;}
  const group=(title,rows)=>{body.append(el_('h4','eqTitle',title));const g=el_('div','mwDex');for(const r of rows)g.append(r);body.append(g);};
  const row=(src,name,tag,desc)=>{const r=el_('div','mwDexRow'),im=el_('img');im.src=src;im.alt='';const t=el_('div'),b=el_('b',null,name);b.append(el_('small',null,' '+tag));t.append(b,el_('span',null,desc));r.append(im,t);return r;};
  const mu=(id,extra)=>row(SKI[icOf(id)],MUG[id].n,eqKind(id)+(extra?' · '+extra:'')+(DISC.own(id)?' · 보유':' · 미보유'),MUG[id].d);
  for(const [w,n] of [['sword','검'],['dagger','암기']])group('초식 · '+n,Object.keys(CS_DEF).filter(k=>CS_DEF[k].w===w&&MUG[k]).map(k=>mu(k,CS_DEF[k].role==='main'?'주초식':'보조')));
  group('외공',Object.keys(EX_DEF).map(k=>mu(k)));group('심법',Object.keys(SIM_DEF).filter(k=>MUG[k]).map(k=>mu(k)));group('경공',Object.keys(MV_DEF).map(k=>mu(k)));
  for(const [s,n] of [['hwasan','무당'],['dang','당문']])group('호법 기술 · '+n,SKLIST[s].map(([ic,nm,tag,ds])=>row(SKI[ic],nm,tag,ds)));}
function mwStatus(body){const p=mwSel,q=mwQ(p),E=q?q.eq:heroLoadout(p.s);
  if(eqSlot!=null&&q){const top=el_('div','mwSubHead');top.append(btn_('mwBtn','‹ 상태창으로',()=>{eqSlot=null;mwRender();}),el_('b',null,'무공 설정 · '+q.n),el_('small',null,'Lv.'+q.lv+' · '+APT[q.apt||'beom']+' · 내공 '+DISC.ng(q)+'/'+DISC.ngMax(q)));body.append(top);
    const d=el_('div','dual pick'),a=el_('div','mwCard'),b=el_('div','mwCard eqList');a.append(el_('p','mwNote','장착 무공 8칸 · 칸을 누르면 바꿉니다'),slotGrid({q,E,sel:eqSlot,pick:i=>{eqSlot=i;eqSel=undefined;mwRender();}}));
    equipPick(b,q,mwRender);d.append(a,b);body.append(d);return;}
  const d=el_('div','dual'),info=el_('div','mwCard mwInfo'),right=el_('div','mwCard');d.append(info,right);body.append(d);
  /* 정보 */
  const card=q?btn_('mwFace',null,()=>mwDye(q)):el_('div','mwFace');if(q)card.setAttribute('aria-label',q.n+' 외형 바꾸기');const cv=el_('canvas');cv.width=120;cv.height=150;mwPortrait(cv,p);const nm=el_('b',null,mwName(p));nm.style.fontSize=Math.min(15,Math.floor(100/Math.max(1,mwName(p).length)))+'px';card.append(cv,nm);if(q)card.append(el_('small',null,'누르면 외형 염색'));
  const tx=el_('div','mwTx'),head=q&&DISC.head()===q;
  tx.append(el_('div','mwApt',q?APT[q.apt||'beom']+(head?' · 장문인':''):'호법'));
  tx.append(el_('div',null,(q?'Lv.'+q.lv+' · ':'')+realm(q)[1]+' 경지'));
  if(q){const bar=el_('div','mwExp'),i=el_('i');i.style.width=(q.lv>=DMAXLV?100:100*q.exp/dneed(q.lv)).toFixed(1)+'%';bar.append(i);tx.append(bar);}
  const st=el_('div','mwStats'),J=jl(q,p.s);for(const k in JLN){const s=el_('span',null,JLN[k]+' ');s.append(el_('b',null,J[k]));st.append(s);}tx.append(st);
  tx.append(el_('div','mwTrait','특성 없음'),el_('div','mwStat',q?mwState(q):'출전 가능 · 생명력 '+maxHpOf(null,p.s)));
  info.append(card,tx);
  /* 하위 탭 */
  const sub=el_('div','mwSubTabs');sub.setAttribute('role','tablist');for(const [k,n] of [['mg','무공 설정'],['eq','장비·행낭']]){const b=btn_('mwSubTab',n,()=>{mwSub=k;mwRender();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(mwSub===k));sub.append(b);}right.append(sub);
  if(mwSub==='eq'){right.append(el_('p','mwNote','준비 중 — 장비 3칸(무기·호신구·장신구)과 문파 공용 행낭은 병기방과 함께 열립니다'));return;}
  const hl=el_('h4','eqTitle','무공 설정');hl.append(el_('small',null,q?' 내공 '+DISC.ng(q)+'/'+DISC.ngMax(q)+' · 칸을 누르면 바꿉니다':' 호법 무공은 고정입니다'));right.append(hl);
  right.append(slotGrid({q,E,sect:p.s,pick:q?i=>{eqSlot=i;eqSel=undefined;eqFilter='all';SND.sfx('sfx_click');mwRender();}:null}));
  if(!q){const det=el_('details','mwScroll');det.open=!!mwRender.scrollOpen;det.addEventListener('toggle',()=>{mwRender.scrollOpen=det.open;});det.append(el_('summary',null,'호법 비급 강화'));
    det.append(el_('p','mwNote','은자 '+fmt(ACC.gold)+' · 금자 '+fmt(ACC.geum)+' · 비급 조각 '+fmt(ACC.scroll)));const box=el_('div');heroScrollUI(box,p.s,mwRender);det.append(box);right.append(det);}}
/* 외형 염색 작은 창 */
function mwDye(q){const host=$('#mwM'),o=el_('div','mwAsk'),c=el_('div');const draw=()=>{c.textContent='';lookUI(c,q,()=>{draw();mwRender();});c.append(btn_('sbtn gold','닫기',()=>o.remove()));};draw();o.append(c);host.append(o);}
/* 안내 창 (로비의 잠긴 칸 등) */
function infoOpen(text){$('#infoT').textContent=text;show('#infoM',true);}
