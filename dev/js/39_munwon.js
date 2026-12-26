/* ---------- 1단계: 문원(상태·직위·전수·열람) ---------- */
const MWIC={st:'assets/54b774540831.webp',pos:'assets/2e520b2eb614.webp',tr:'assets/b990b1d1ce9d.webp',dex:'assets/68df76ac2bb7.webp'};
const MWTABS=[['st','상태'],['pos','직위'],['tr','전수'],['dex','열람']];
const HERO_N={hwasan:'무당 호법',dang:'당문 호법'};
let mwTab='st',mwSel=null,mwSub='mg',mwList=false;
/* 사람 순서: 호법 2 → 장문인 → 나머지 제자 */
function mwPeople(){const D=DISC.load(),h=DISC.head(),S=['hwasan','dang'],G=S.map(s=>DISC.guard(s));
  return[...S.map((s,i)=>G[i]?{k:'q',id:G[i].id}:{k:'hero',s}),...(h?[{k:'q',id:h.id}]:[]),...D.list.filter(q=>q!==h&&!G.includes(q)).map(q=>({k:'q',id:q.id})),
    ...S.filter((s,i)=>G[i]).map(s=>({k:'hero',s}))];} // 자리에서 내려온 기본 호법도 목록에 남는다
const mwQ=p=>p&&p.k==='q'?DISC.load().list.find(q=>q.id===p.id)||null:null;
const mwSame=(a,b)=>!!a&&!!b&&a.k===b.k&&(a.k==='hero'?a.s===b.s:a.id===b.id);
const mwName=p=>p.k==='hero'?HERO_N[p.s]:mwQ(p).n;
function mwState(q){if(!q.post)return'출전 가능';if(NOFIGHT[q.post])return NOFIGHT[q.post]+' · 출전 불가';return (q.post==='train'?'연무장 수련 중':BLD[q.post].n+' 배치')+' · 출전 가능';}
function mwOpen(tab){mwTab=tab||mwTab;mwList=false;eqSlot=null;
  if(!mwSel){const F=fighter();mwSel=F.k==='head'?{k:'q',id:F.q.id}:{k:'hero',s:F.s};}
  show('#mwM',true);mwRender();
  const D=DISC.load();if(D.old8&&!D.seen8){D.seen8=1;DISC.save();mwAsk('무공 칸이 8칸으로 바뀌었습니다. 레벨에 따라 칸이 열리고, 잠긴 칸의 무공은 지워지지 않습니다. 연환비도는 이제 초식1 전용입니다.');}}
let mwBackTo=null; // 모집 카드에서 연 상태창은 닫으면 모집 화면으로
function mwClose(){mwGuideHome();show('#mwM',false);eqSlot=null;mwPick=false;lobbyInfo();const f=mwBackTo;mwBackTo=null;if(f)f();}
/* 확인·안내 창. ok 가 있으면 [취소][확인] */
function mwAsk(text,ok){const host=$('#mwM');const old=host.querySelector('.mwAsk');if(old)old.remove();
  const o=el_('div','mwAsk'),c=el_('div');c.setAttribute('role','alertdialog');c.append(el_('p',null,text));const r=el_('div','mwAskB');
  if(ok)r.append(btn_('sbtn sub','취소',()=>o.remove()));r.append(btn_('sbtn gold','확인',()=>{o.remove();if(ok)ok();}));c.append(r);o.append(c);host.append(o);}
function mwStep(d){const L=mwPeople(),i=Math.max(0,L.findIndex(p=>mwSame(p,mwSel)));mwSel=L[(i+d+L.length)%L.length];eqSlot=null;mwTab='st';SND.sfx('sfx_click');mwRender();}
/* 등급 카드 틀(범재·수재·기재·천재). 호법은 범재, 둔재·천고기재는 2단계라 범재 틀 */
const CARDIC={beom:'assets/938237eceeb1.webp',su:'assets/bcc10ed6c35c.webp',gi:'assets/5179639c27dc.webp',cheon:'assets/a8fcb63d5db6.webp'};
const gradeOf=p=>{const q=mwQ(p),a=q&&q.apt;return CARDIC[a]?a:'beom';};
/* 카드 틀 + 초상(+아래 띠에 이름). cw·ch 는 캔버스 해상도 */
function gradeCard(p,cls,cw,ch,name){const g=gradeOf(p),c=el_('span','gcard g-'+g+' '+cls);c.style.backgroundImage='url('+CARDIC[g]+')';const cv=el_('canvas');cv.width=cw;cv.height=ch;mwPortrait(cv,p);c.append(cv);
  if(name!=null){const b=el_('b',null,name);b.style.fontSize=Math.min(15,Math.floor(104/Math.max(1,name.length)))+'px';c.append(b);}return c;}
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
  fitCards();body.scrollTop=y;const g=body.querySelector('.eqCands');if(g)g.scrollTop=cy;}
const heroState=s=>DISC.guard(s)?'자리에서 내려옴':'출전 가능';
function mwListView(body){body.append(el_('p','mwNote','제자 '+DISC.load().list.length+' / '+SECT.cap()+'명 · 기본 호법 2명은 정원 밖'));
  const h=DISC.head();
  for(const p of mwPeople()){const q=mwQ(p),r=btn_('mwRow'+(mwSame(p,mwSel)?' sel':''),null,()=>{mwSel=p;mwList=false;mwTab='st';eqSlot=null;mwRender();});
    const cv=gradeCard(p,'sm',44,60);const t=el_('span');t.append(el_('b',null,mwName(p)),el_('small',null,q?'Lv '+q.lv+' · '+(q===h?'장문인':DISC.guardSlot(q)?'호법':'직위 없음')+' · '+mwState(q):'호법 · '+heroState(p.s)));r.append(cv,t);body.append(r);}}
function mwOther(body){if(mwTab==='pos')mwPosition(body);else if(mwTab==='dex')mwCodex(body);else{const c=el_('div','mwCard');c.append(el_('h4','eqTitle','전수'),el_('p','mwNote','준비 중 — 스승이 익힌 무공을 다른 문원에게 물려주는 기능입니다.'));body.append(c);}}
/* ---------- 직위 ---------- */
let mwPick=false,mwDexSub='mg';
/* 추천 순서: Lv → 장착 숙련 합 */
function mwRanked(){const sum=q=>eqOpenIds(q).reduce((n,id)=>n+pfRank(q,id),0);return DISC.load().list.slice().sort((a,b)=>b.lv-a.lv||sum(b)-sum(a));}
function mwAppoint(q){const old=DISC.head();if(old===q)return;if(DISC.guardSlot(q)){devToast('','호법으로 있습니다. 호법 자리를 먼저 바꿔 주세요');return;}DISC.setHead(q.id);mwPick=false;SND.sfx('sfx_reward');mwRender();lobbyInfo();devToast('',old?'장문인을 '+q.n+'(으)로 바꿨습니다':q.n+' 장문인 임명');}
function mwRecCard(q){const h=DISC.head()===q,g=DISC.guardSlot(q),b=btn_('mwRec'+(h?' sel':'')+(g?' off':''),null,()=>mwAppoint(q));
  const top=eqOpenIds(q).map(id=>({id,r:pfRank(q,id),v:(q.pf&&q.pf[id])||0})).sort((a,c)=>c.r-a.r||c.v-a.v).slice(0,3),J=jl(q),si=q.eq.si;
  b.append(gradeCard({k:'q',id:q.id},'sm',44,60));
  const nm=el_('b',null,q.n+' (Lv '+q.lv+')');if(h)nm.append(el_('em',null,'현재 장문인'));if(g)nm.append(el_('em',null,'호법 중'));
  b.append(nm,el_('span',null,top.map(x=>MUG[x.id].n+' '+RANKN[x.r]).join(' · ')),el_('span',null,'체질 '+J.ch+' · 내공 '+J.ng+' · 오성 '+J.os),el_('span',null,'특성 없음 · 심법 '+(si&&MUG[si]?MUG[si].n:'없음')),el_('small',null,mwState(q)));return b;}
function mwPosition(body){const D=DISC.load(),h=DISC.head(),open=sectFounded();
  const d=el_('div','dual mwPos'),board=el_('div','mwCard'),seats=el_('div','mwSeats');d.append(board);body.append(d);
  const face=(p)=>gradeCard(p,'seat',72,90);
  const hero=(s,area)=>{const q=DISC.guard(s),p=q?{k:'q',id:q.id}:{k:'hero',s},w=el_('div','mwGuard '+area),b=btn_('mwSeat',null,()=>{mwSel=p;mwTab='st';mwPick=false;mwRender();});
    b.append(el_('small',null,(s==='dang'?'당문':'무당')+' 호법'),face(p),el_('b',null,q?q.n:HERO_N[s]));if(q)b.append(el_('span',null,'Lv '+q.lv));
    const c=btn_('mwBtn mwChg','변경',()=>{mwPick=false;gdOpen(s);});c.setAttribute('aria-label',HERO_N[s]+' 자리 변경');w.append(b,c);return w;};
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
  const card=q?btn_('mwFace',null,()=>mwDye(q)):el_('div','mwFace');if(q)card.setAttribute('aria-label',q.n+' 외형 바꾸기');card.append(gradeCard(p,'big',120,150,mwName(p)));if(q)card.append(el_('small',null,'누르면 외형 염색'));
  const tx=el_('div','mwTx'),head=q&&DISC.head()===q;
  tx.append(el_('div','mwApt',q?APT[q.apt||'beom']+(head?' · 장문인':DISC.guardSlot(q)?' · 호법':''):'호법'));
  tx.append(el_('div',null,(q?'Lv.'+q.lv+' · ':'')+realm(q)[1]+' 경지'));
  if(q){const bar=el_('div','mwExp'),i=el_('i');i.style.width=(q.lv>=DMAXLV?100:100*q.exp/dneed(q.lv)).toFixed(1)+'%';bar.append(i);tx.append(bar);}
  const st=el_('div','mwStats'),J=jl(q,p.s);for(const k in JLN){const s=el_('span',null,JLN[k]+' ');s.append(el_('b',null,J[k]));st.append(s);}tx.append(st);
  tx.append(el_('div','mwTrait','특성 없음'),el_('div','mwStat',q?mwState(q):heroState(p.s)+' · 생명력 '+maxHpOf(null,p.s)));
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
/* ---------- 모집 (객잔) · 등급 카드 ---------- */
const RC_G=['beom','su','gi','cheon'],RC_DAY=5,RC_PAID=10,RC_PITY_N=30,RC_PITY_P=10;
const RC_RATE={n:[null,[60,30,9,1],[50,35,13,2],[40,38,18,4]],p:[0,60,33,7]};
/* 하루 횟수(한국 날짜, 서버 시간)·보장 카운터는 문파 저장(gh-sect2)에 둔다 */
function rcState(){const S=SECT.load(),c=S.rc||(S.rc={day:0,n:0,pn:0,pp:0,last:[]}),day=Math.floor((SNOW()+9*3600000)/86400000);if(day>c.day){c.day=day;c.n=0;}c.last=c.last||[];return c;}
/* pn: 일반 모집에서 기재 미만이 이어진 횟수, pp: 유료 모집에서 천재 없이 이어진 횟수 */
function rcRoll(paid,lv,c,rnd=Math.random()){if(paid&&c.pp>=RC_PITY_P-1)return'cheon';let w=paid?RC_RATE.p:RC_RATE.n[lv];if(!paid&&c.pn>=RC_PITY_N)w=[0,0,w[2],w[3]];
  let x=rnd*w.reduce((a,b)=>a+b,0);for(let i=0;i<4;i++){x-=w[i];if(x<0)return RC_G[i];}return'cheon';}
let rcFresh=null,rcBusy=false;
const rcFree=()=>!rcState().f&&!DISC.load().list.length;   // 첫 모집(일반) 무료, 한 번
const rcInnLv=()=>Math.max(1,SECT.load().b.inn|0);
function rcBlock(paid){const c=rcState();if(DISC.load().list.length>=SECT.cap())return'정원 부족';if(!paid&&rcFree())return'';if(!paid&&c.n>=RC_DAY)return'오늘 모두 모집';
  if(paid?ACC.geum<RC_PAID:ACC.gold<RECRUIT[rcInnLv()])return paid?'금자 부족':'은자 부족';return'';}
function rcDo(paid){if(rcBusy||rcBlock(paid))return null;const D=DISC.load(),S=SECT.load(),c=rcState(),lv=rcInnLv(),apt=rcRoll(paid,lv,c),free=!paid&&rcFree();
  if(paid){store.set('gh-geum',String(ACC.geum-RC_PAID));c.pp=apt==='cheon'?0:c.pp+1;}else{if(!free){store.set('gh-gold',String(ACC.gold-RECRUIT[lv]));c.n++;}c.pn=apt==='gi'||apt==='cheon'?0:c.pn+1;}
  const used=D.list.map(q=>q.n),pool=DNAMES.filter(n=>!used.includes(n));let k=D.list.length+1;while(used.includes('제자'+k))k++;
  const n=pool.length?pool[(Math.random()*pool.length)|0]:'제자'+k,id=Math.max(Date.now(),...D.list.map(q=>q.id+1));
  const q={id,n,lv:1,exp:0,eq:newEq(Math.random()<.5?'sword':'dagger'),apt,pf:{},st:{hp:0,ng:0,wu:0},pt:0,post:null,look:{robe:DYEK.robe[(Math.random()*DYEK.robe.length)|0],hair:DYEK.hair[(Math.random()*DYEK.hair.length)|0]}};
  D.list.push(q);c.f=1;c.last=[id,...c.last].slice(0,2);DISC.save();SECT.save();rcFresh=id;SND.sfx(apt==='cheon'?'sfx_level_up':'sfx_reward');
  rcBusy=true;setTimeout(()=>{rcBusy=false;rcRender();},700);rcRender();lobbyInfo();devToast('',n+' 입문! ('+APT[apt]+')');return q;}
function rcOpen(){rcFresh=null;show('#rcM',true);rcRender();}
function rcClose(){show('#rcM',false);if($('#sectM').classList.contains('on'))sectRender();}
function rcStatus(id){rcClose();show('#sectM',false);mwBackTo=()=>{sectOpen();sectSel='inn';sectRender();rcOpen();};mwSel={k:'q',id};mwOpen('st');}
function rcCard(q,main){const b=btn_('rcCard '+(main?'main':'prev')+' g-'+q.apt+(q.id===rcFresh?' fresh':''),null,()=>rcStatus(q.id));b.setAttribute('aria-label',APT[q.apt]+' '+q.n+' 상태 보기');
  const w=el_('span','rcFlip');w.append(gradeCard({k:'q',id:q.id},'rc',120,150,q.n));b.append(w,el_('small',null,APT[q.apt]));return b;}
function rcRender(){const host=$('#rcBody');if(!$('#rcM').classList.contains('on'))return;host.textContent='';
  const D=DISC.load(),S=SECT.load(),c=rcState(),lv=rcInnLv(),cap=SECT.cap(),full=D.list.length>=cap;
  const head=el_('div','mwHead');const back=btn_('mwBack','‹',rcClose);back.setAttribute('aria-label','문파로');const h=el_('h2',null,BLD.inn.n+' 모집 ');h.append(el_('small',null,'Lv'+lv));const bim=el_('img','rcBld');bim.src=SIMG['b_inn'+lv];bim.alt='';head.append(back,bim,h);
  if(lv<BLD.inn.max)head.append(btn_('mwBtn','승급 · 은자 '+fmt(BLD.inn.cost[lv+1]),()=>{sectSel='inn';rcClose();}));
  const info=el_('div','rcInfo');info.append(el_('span',null,'정원 '+D.list.length+'/'+cap),el_('span',null,'은자 '+fmt(ACC.gold)+' · 금자 '+fmt(ACC.geum)));
  const main=el_('div','rcMain'),stage=el_('div','rcStage'),row=el_('div','rcCards');
  const last=c.last.map(id=>D.list.find(q=>q.id===id)).filter(Boolean);
  if(last.length){last.forEach((q,i)=>row.append(rcCard(q,!i)));stage.append(row,el_('p','mwNote','카드를 누르면 상태창이 열립니다'));}
  else stage.append(el_('p','mwNote','모집하면 제자 카드가 여기에 나타납니다'));
  const ctl=el_('div','rcCtl'),btns=el_('div','rcBtns');
  if(full)ctl.append(el_('p','rcWarn','숙소 정원 부족 · 숙소를 승급하면 더 모집할 수 있습니다'));
  for(const paid of [false,true]){const why=rcBlock(paid),b=btn_('rcBtn'+(paid?' paid':''),null,()=>rcDo(paid));b.disabled=!!why||rcBusy;
    b.append(el_('b',null,paid?'유료 모집':'일반 모집'),el_('span',null,paid?'금자 '+RC_PAID+' · 범재 없음':rcFree()?'첫 모집 무료':'은자 '+fmt(RECRUIT[lv])+' · 남음 '+Math.max(0,RC_DAY-c.n)+'/'+RC_DAY));
    if(why)b.append(el_('em',null,why));btns.append(b);}
  const pity=el_('div','rcBtns rcPity'),ln=Math.max(1,RC_PITY_N+1-c.pn),lp=Math.max(1,RC_PITY_P-c.pp);
  pity.append(el_('span',null,ln>1?'기재 이상 보장까지 '+ln+'회':'다음 일반 모집은 기재 이상'),el_('span',null,lp>1?'천재 보장까지 '+lp+'회':'다음 유료 모집은 천재'));
  const rate=(t,w)=>{const d=el_('div','rcRate');d.append(el_('i',null,t));RC_G.forEach((g,i)=>d.append(el_('span',null,APT[g]+' '+w[i]+'%')));return d;};
  ctl.append(btns,pity,el_('p','rcBase','기본 확률 · 보장이 걸리면 실제는 더 높습니다'),rate('일반',RC_RATE.n[lv]),rate('유료',RC_RATE.p));
  main.append(stage,ctl);host.append(head,info,main);}
/* ---------- 호법 변경 ---------- */
let gdSlot='hwasan';
function gdOpen(s,ask){gdSlot=s;show('#gdM',true);gdRender(ask);}
function gdDone(){show('#gdM',false);lobbyInfo();if($('#mwM').classList.contains('on'))mwRender();}
function gdCard(q){const s=gdSlot,why=guardBlock(s,q),cur=why==='현재 호법',p=q?{k:'q',id:q.id}:{k:'hero',s};
  const b=btn_('mwRec gdRec'+(cur?' sel':why?' off':''),null,()=>{if(!DISC.setGuard(s,q))return;SND.sfx('sfx_reward');gdDone();devToast('',(q?q.n:HERO_N[s])+' 호법 임명');});
  if(why)b.disabled=true;b.append(gradeCard(p,'sm',44,60));
  const nm=el_('b',null,q?q.n+' (Lv '+q.lv+')':HERO_N[s]);if(why)nm.append(el_('em',null,why));b.append(nm);
  const E=q?q.eq:heroLoadout(s),main=MUG[E.cs[0]].n;
  if(q){const top=eqOpenIds(q).map(id=>({id,r:pfRank(q,id),v:(q.pf&&q.pf[id])||0})).sort((a,c)=>c.r-a.r||c.v-a.v).slice(0,3);
    b.append(el_('span',null,'주무공 '+main),el_('span',null,'숙련 '+top.map(x=>MUG[x.id].n+' '+RANKN[x.r]).join(' · ')),el_('small',null,APT[q.apt||'beom']+' · '+mwState(q)));}
  else b.append(el_('span',null,'주무공 '+main),el_('span',null,'숙련 없음 · 고정 무공'),el_('small',null,'기본 호법'));return b;}
/* ask: 로비에서 호법 칸을 눌렀을 때 [출전][변경] */
function gdRender(ask){const host=$('#gdBody'),s=gdSlot,q=DISC.guard(s),slot=(s==='dang'?'당문':'무당')+' 호법';host.textContent='';host.classList.toggle('ask',!!ask);
  const top=el_('div','mwSheetH');top.append(el_('h4','eqTitle',ask?slot+(q?' · '+q.n:''):slot+' 변경'),btn_('mwBtn','닫기',()=>show('#gdM',false)));host.append(top);
  if(ask){const r=el_('div','gdAsk');r.append(btn_('sbtn gold','출전',()=>{sect=s;store.set('gh-sect',s);DISC.setUse(0);gdDone();}),btn_('sbtn','변경',()=>gdRender(false)));host.append(r);return;}
  host.append(el_('p','mwNote','자리에서 내려간 사람은 6시간 뒤에 다시 올릴 수 있습니다'));
  const list=el_('div','mwRecs gdRecs'),all=[null,...mwRanked()],rank=x=>{const w=guardBlock(s,x);return w==='현재 호법'?0:w?2:1;};
  for(const x of all.slice().sort((a,b)=>rank(a)-rank(b)))list.append(gdCard(x));host.append(list);}
