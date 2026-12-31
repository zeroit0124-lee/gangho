/* ---------- 1단계: 문원(상태·직위·제자목록·열람) ---------- */
const MWIC={st:'assets/54b774540831.webp',pos:'assets/2e520b2eb614.webp',list:'assets/b990b1d1ce9d.webp',dex:'assets/68df76ac2bb7.webp'};
const MWTABS=[['st','상태'],['pos','직위'],['list','제자목록'],['dex','열람']];
const HERO_N={hwasan:'무당 호법',dang:'당문 호법'};
let mwTab='st',mwSel=null;
/* 사람 순서: 호법 2 → 장문인 → 나머지 제자 */
function mwPeople(){const D=DISC.load(),h=DISC.head(),S=['hwasan','dang'],G=S.map(s=>DISC.guard(s));
  return[...S.map((s,i)=>G[i]?{k:'q',id:G[i].id}:{k:'hero',s}),...(h?[{k:'q',id:h.id}]:[]),...D.list.filter(q=>q!==h&&!G.includes(q)).map(q=>({k:'q',id:q.id})),
    ...S.filter((s,i)=>G[i]).map(s=>({k:'hero',s}))];} // 자리에서 내려온 기본 호법도 목록에 남는다
const mwQ=p=>p?.candidate|| (p&&p.k==='q'?DISC.load().list.find(q=>q.id===p.id)||null:null);
const mwSame=(a,b)=>!!a&&!!b&&a.k===b.k&&(a.k==='hero'?a.s===b.s:a.id===b.id);
const mwName=p=>p.k==='hero'?HERO_N[p.s]:mwQ(p).n;
function mwState(q){if(q.deviation)return '주화입마 · 출전 불가';if(injLeft(q))return'부상 '+mmss2(injLeft(q))+' · 출전 불가';const r=asgRole(q.id);if(r)return roleName(r)+' · 출전 불가';if(NOFIGHT[postOf(q)])return NOFIGHT[postOf(q)]+' · 출전 불가';if(eldWait(q))return'장로 해임 · '+durTxt(Math.ceil(eldWait(q)/60000)*60)+' 출전 불가';if(!q.post)return'출전 가능';return (q.post==='train'?'연무장 수련 중':BLD[q.post].n+' 배치')+' · 출전 가능';}
let mwSub='mg';
function mwOpen(tab){mwTab=tab||mwTab;eqSlot=null;
  if(!mwSel){const F=fighter();mwSel=F.k==='head'?{k:'q',id:F.q.id}:{k:'hero',s:F.s};}
  show('#mwM',true);mwRender();
  const D=DISC.load();if(D.old8&&!D.seen8){D.seen8=1;DISC.save();mwAsk('무공 칸이 15칸으로 바뀌었습니다. 레벨에 따라 칸이 열리고, 잠긴 칸의 무공은 지워지지 않습니다. 연환비도는 이제 초식1 전용입니다.');}}
let mwBackTo=null; // 모집 카드에서 연 상태창은 닫으면 모집 화면으로
function mwClose(){$('#mwM').querySelectorAll('.pfSrc').forEach(e=>e.remove());mwGuideHome();show('#mwM',false);eqSlot=null;mwPick=false;lobbyInfo();const f=mwBackTo;mwBackTo=null;if(f)f();}
/* 확인·안내 창. ok 가 있으면 [취소][확인] */
function mwAsk(text,ok,host=$('#mwM')){host.querySelectorAll('.mwAsk,.pfSrc').forEach(e=>e.remove());
  const o=el_('div','mwAsk'),c=el_('div');c.setAttribute('role','alertdialog');c.append(el_('p',null,text));const r=el_('div','mwAskB');
  if(ok)r.append(btn_('sbtn sub','취소',()=>o.remove()));r.append(btn_('sbtn gold','확인',()=>{o.remove();if(ok)ok();}));c.append(r);o.append(c);host.append(o);}
function mwStep(d){const L=mwPeople(),i=Math.max(0,L.findIndex(p=>mwSame(p,mwSel)));mwSel=L[(i+d+L.length)%L.length];eqSlot=null;mwTab='st';SND.sfx('sfx_click');mwRender();}
/* 등급 카드 틀(범재·수재·기재·천재). 호법·둔재는 범재 틀, 천고기재는 천재 틀 + 무지개 테두리(CSS g-godk) */
const CARDIC={beom:'assets/938237eceeb1.webp',su:'assets/bcc10ed6c35c.webp',gi:'assets/5179639c27dc.webp',cheon:'assets/a8fcb63d5db6.webp'};CARDIC.godk=CARDIC.cheon;
const gCls=a=>a==='godk'?'g-cheon g-godk':'g-'+a;
const gradeOf=p=>{const q=mwQ(p),a=q&&q.apt;return CARDIC[a]?a:'beom';};
/* 카드 틀 + 초상(+아래 띠에 이름). cw·ch 는 캔버스 해상도 */
function gradeCard(p,cls,cw,ch,name){const g=gradeOf(p),c=el_('span','gcard '+gCls(g)+' '+cls);c.style.backgroundImage='url('+CARDIC[g]+')';const cv=el_('canvas');cv.width=cw;cv.height=ch;mwPortrait(cv,p);c.append(cv);
  {const q=mwQ(p);if(q&&injLeft(q))c.append(el_('em','injBand','부상 '+mmss2(injLeft(q))));}
  if(name!=null){const b=el_('b',null,name);b.style.fontSize=Math.min(15,Math.floor(104/Math.max(1,name.length)))+'px';c.append(b);}return c;}
/* 초상: 호법은 문파 검객 그대로, 제자는 염색 */
function mwPortrait(cv,p){const draw=()=>{const q=mwQ(p),body=q?(eqWeapon(q.eq)==='sword'?'hwasan':'dang'):p.s,S=PSPR[body];if(!S){
      const ctx=cv.getContext('2d');ctx.fillStyle='#eddbb5';ctx.textAlign='center';ctx.fillText('불러오는 중',cv.width/2,cv.height/2);
      passetsP.then(()=>{if(PSPR[body])draw();});return;}
    const g=cv.getContext('2d');
    if(S.failed&&lookAtlas?.naturalWidth!==1402){
      g.clearRect(0,0,cv.width,cv.height);g.fillStyle='#eddbb5';g.textAlign='center';
      g.fillText(body==='hwasan'?'검객':'암기술사',cv.width/2,cv.height/2);return;
    }
    const fr=q||S.failed?dyeCanvas(S.idle[0].n,body,q?.look||{robe:'blue',hair:'blk'}):S.idle[0].n;if(q)return drawDiscPortrait(cv,fr,body);g.clearRect(0,0,cv.width,cv.height);g.imageSmoothingEnabled=false;const k=Math.min(cv.width/fr.width,cv.height/fr.height);g.drawImage(fr,(cv.width-fr.width*k)/2,cv.height-fr.height*k,fr.width*k,fr.height*k);};draw();}
function mwRender(){const host=$('#mwBody');if(!$('#mwM').classList.contains('on'))return;const keep=host.querySelector('.mwBody'),y=keep?keep.scrollTop:0,cand=host.querySelector('.eqCands'),cy=cand?cand.scrollTop:0;mwGuideHome();host.textContent='';
  const L=mwPeople();if(!L.some(p=>mwSame(p,mwSel)))mwSel=L[0];
  const head=el_('div','mwHead');head.append(btn_('mwBack','‹',mwClose),el_('h2',null,'문원'));head.firstChild.setAttribute('aria-label','로비로');
  const tabs=el_('div','mwTabs');tabs.setAttribute('role','tablist');
  for(const [k,n] of MWTABS){const b=btn_('mwTab',null,()=>{mwTab=k;$('#mwBody .mwBody').scrollTop=0;eqSlot=null;mwPick=false;SND.sfx('sfx_click');mwRender();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(mwTab===k));const im=el_('img');im.src=MWIC[k];im.alt='';b.append(im,el_('span',null,n));tabs.append(b);}
  const nav=()=>{const d=el_('div','mwNav');d.append(btn_('mwBtn','‹ 이전',()=>mwStep(-1)),btn_('mwBtn','다음 ›',()=>mwStep(1)));return d;};
  head.append(tabs,el_('small','mwNote','제자 '+DISC.load().list.length+'/'+SECT.cap()));
  if(mwTab==='st'){const n=nav();n.classList.add('top');head.append(n);}
  host.append(head);
  const body=el_('div','mwBody');host.append(body);
  if(mwTab==='list')mwListView(body);else if(mwTab==='st')mwStatus(body);else mwOther(body);
  if(mwTab==='st'&&eqSlot==null){const n=nav();n.classList.add('bottom');host.append(n);}
  fitCards();body.scrollTop=y;const g=body.querySelector('.eqCands');if(g)g.scrollTop=cy;}
const heroState=s=>DISC.guard(s)?'자리에서 내려옴':'출전 가능';
function mwListView(body){body.append(el_('p','mwNote','제자 '+DISC.load().list.length+' / '+SECT.cap()+'명 · 기본 호법 2명은 정원 밖'));
  const h=DISC.head();
  if(!DISC.load().list.length)body.append(el_('p','mwNote','초빙관에서 제자를 영입하세요.'));
  for(const p of mwPeople().filter(p=>p.k==='q')){const q=mwQ(p),r=btn_('mwRow'+(mwSame(p,mwSel)?' sel':''),null,()=>{mwSel=p;$('#mwBody .mwBody').scrollTop=0;mwTab='st';eqSlot=null;mwRender();});
    const cv=gradeCard(p,'sm',44,60);const t=el_('span');t.append(el_('b',null,mwName(p)),el_('small',null,q?'Lv '+q.lv+' · '+(q===h?'장문인':DISC.guardSlot(q)?'호법':'직위 없음')+' · '+mwState(q):'호법 · '+heroState(p.s)));r.append(cv,t);
    const w=el_('div','mwRowW');w.append(r);if(q){const x=btn_('mwBtn mwExpelB','파문',()=>mwExpel(q));x.setAttribute('aria-label',q.n+' 파문');w.append(x);}body.append(w);}}
function mwOther(body){if(mwTab==='pos')mwPosition(body);else if(mwTab==='dex')mwCodex(body);}
/* ---------- 직위 ---------- */
let mwPick=false,mwDexSub='mg';
/* 추천 순서: Lv → 장착 숙련 합 */
function mwRanked(){const sum=q=>eqOpenIds(q).reduce((n,id)=>n+pfRank(q,id),0);return DISC.load().list.slice().sort((a,b)=>b.lv-a.lv||sum(b)-sum(a));}
/* 장문인으로 세울 수 없는 까닭 ('' = 가능) */
const headBlock=q=>asgRole(q.id)?roleName(asgRole(q.id))+'입니다. 그 자리를 먼저 비워 주세요':DISC.guardSlot(q)?'호법으로 있습니다. 호법 자리를 먼저 바꿔 주세요':'';
function mwAppoint(q,refresh=mwRender){const old=DISC.head();if(old===q)return;const why=headBlock(q);if(why){devToast('',why);return;}DISC.setHead(q.id);mwPick=false;SND.sfx('sfx_reward');refresh();lobbyInfo();devToast('',old?'장문인을 '+q.n+'(으)로 바꿨습니다':q.n+' 장문인 임명');}
function mwRecCard(q,refresh=mwRender){const h=DISC.head()===q,g=DISC.guardSlot(q)||(!h&&asgRole(q.id)),b=btn_('mwRec'+(h?' sel':'')+(g?' off':''),null,()=>mwAppoint(q,refresh));
  const top=eqOpenIds(q).map(id=>({id,r:pfRank(q,id),v:(q.pf&&q.pf[id])||0})).sort((a,c)=>c.r-a.r||c.v-a.v).slice(0,3),J=jl(q),si=q.eq.si;
  b.append(gradeCard({k:'q',id:q.id},'sm',44,60));
  const nm=el_('b',null,q.n+' (Lv '+q.lv+')');if(h)nm.append(el_('em',null,'현재 장문인'));if(g)nm.append(el_('em',null,DISC.guardSlot(q)?'호법 중':roleName(g)));
  b.append(nm,el_('span',null,top.map(x=>MUG[x.id].n+' '+RANKN[x.r]).join(' · ')),el_('span',null,'체질 '+J.ch+' · 내공 자질 '+J.ng+' · 오성 '+J.os),el_('span',null,'심법 '+(si&&MUG[si]?MUG[si].n:'없음')),el_('small',null,mwState(q)));return b;}
function mwPosition(body){const D=DISC.load(),h=DISC.head(),open=sectFounded();
  const d=el_('div','dual mwPos'),board=el_('div','mwCard'),seats=el_('div','mwSeats');d.append(board);body.append(d);
  const face=(p)=>gradeCard(p,'seat',72,90);
  const hero=(s,area)=>{const q=DISC.guard(s),p=q?{k:'q',id:q.id}:{k:'hero',s},w=el_('div','mwGuard '+area),b=btn_('mwSeat',null,()=>{mwSel=p;$('#mwBody .mwBody').scrollTop=0;mwTab='st';mwPick=false;mwRender();});
    b.append(el_('small',null,(s==='dang'?'당문':'무당')+' 호법'),face(p),el_('b',null,q?q.n:HERO_N[s]));if(q)b.append(el_('span',null,'Lv '+q.lv));
    const c=btn_('mwBtn mwChg','변경',()=>{mwPick=false;gdOpen(s);});c.setAttribute('aria-label',HERO_N[s]+' 자리 변경');w.append(b,c);return w;};
  const head=btn_('mwSeat head'+(open?'':' lock')+(mwPick===true?' sel':''),null,()=>{if(!open){devToast('','전투를 한 판 마치면 장문인을 임명할 수 있습니다');return;}mwPick=mwPick!==true;SND.sfx('sfx_click');mwRender();});
  head.append(el_('small',null,'장문인'));
  if(!open)head.append(el_('i','eqNone','鎖'),el_('b',null,'전투 1판 후 임명'));
  else if(h)head.append(face({k:'q',id:h.id}),el_('b',null,h.n),el_('span',null,'Lv '+h.lv+' · 현재 장문인'));
  else head.append(el_('i','eqNone','+'),el_('b',null,'장문인 임명'));
  const elder=mwElders(face);
  seats.append(hero('hwasan','h1'),head,hero('dang','h2'),elder);board.append(seats);
  if(typeof mwPick==='object'&&mwPick){mwElderSheet(d,mwPick.e);return;}
  if(!mwPick){board.append(el_('p','mwNote',open?'장문인 칸을 누르면 추천 제자가 나옵니다. 언제든 바꿀 수 있습니다.':'전투를 한 판 마치면 문파가 열리고 장문인을 임명할 수 있습니다.'));return;}
  const sheet=el_('div','mwCard mwSheet'),top=el_('div','mwSheetH');top.append(el_('h4','eqTitle','장문인 추천'));
  if(h)top.append(btn_('mwBtn','해임',()=>mwAsk(h.n+'을(를) 장문인에서 해임할까요? 출전 인물은 호법이 됩니다.',()=>{DISC.setHead(null);mwPick=false;mwRender();lobbyInfo();})));
  top.append(btn_('mwBtn','닫기',()=>{mwPick=false;mwRender();}));sheet.append(top);
  const list=el_('div','mwRecs');for(const q of mwRanked())list.append(withTraits(mwRecCard(q),q));
  if(!D.list.length)list.append(el_('p','mwNote','아직 제자가 없습니다. 문파의 객잔에서 모집하세요.'));sheet.append(list);d.append(sheet);}
/* 장로 칸: 장로원 레벨만큼 열림 */
function mwElders(face){const lv=SECT.load().lv.elder|0;
  if(!lv){const e=el_('div','mwSeat elder lock');e.append(el_('small',null,'장로'),el_('b',null,'장로원 필요'),el_('span',null,bdLock('elder')||'문파에서 건설'));return e;}
  const w=el_('div','mwElders'),n=eldN();
  for(let i=0;i<3;i++){const id=eldData()[i],q=id!=null&&DISC.load().list.find(q=>q.id===id);
    if(i>=n){const e=el_('div','mwSeat lock');e.append(el_('small',null,'장로'),el_('i','eqNone','🔒'),el_('span',null,'Lv'+TIER_START[i+1]));w.append(e);continue;}
    const b=btn_('mwSeat eld'+(mwPick&&mwPick.e===i?' sel':''),null,()=>{mwPick={e:i};SND.sfx('sfx_click');mwRender();});b.dataset.i=i;b.append(el_('small',null,'장로 '+(i+1)));
    if(q)b.append(face({k:'q',id:q.id}),el_('b',null,q.n),el_('span',null,'Lv '+q.lv));else b.append(el_('i','eqNone','+'),el_('b',null,'임명'));w.append(b);}
  w.append(el_('p','mwNote eldSum',eldTxt(elderFx())));return w;}
function mwElderSheet(d,i){const a={t:'elder',b:'elder',i},cur=mwQ({k:'q',id:eldData()[i]});
  const sheet=el_('div','mwCard mwSheet'),top=el_('div','mwSheetH');top.append(el_('h4','eqTitle','장로 '+(i+1)+' 추천'));
  const done=msg=>{mwPick=false;SND.sfx('sfx_reward');mwRender();lobbyInfo();if(msg)devToast('',msg);};
  if(cur)top.append(btn_('mwBtn eldOff','해임',()=>eldConfirm($('#mwM'),cur,()=>{asgSet(a,null);done(cur.n+' 장로 해임');})));
  top.append(btn_('mwBtn','닫기',()=>{mwPick=false;mwRender();}));sheet.append(top);
  const list=el_('div','mwRecs');for(const q of asgRank(a)){const me=cur===q,why=me?'':asgCan(q,a),b=btn_('mwRec'+(me?' sel':why?' off':''),null,()=>{if(me)return;const go=()=>{if(asgSet(a,q.id))done(q.n+' 장로 임명');};if(cur)eldConfirm($('#mwM'),cur,go);else go();});
    b.disabled=!!why;b.append(gradeCard({k:'q',id:q.id},'sm',44,60));const nm=el_('b',null,q.n+' (Lv '+q.lv+')');if(me)nm.append(el_('em',null,'현재 장로'));if(why)nm.append(el_('em',null,why));
    b.append(nm,el_('span',null,'심성 '+jl(q).ss+' · '+realm(q)[1]),el_('small',null,mwState(q)));list.append(withTraits(b,q));}
  if(!DISC.load().list.length)list.append(el_('p','mwNote','아직 제자가 없습니다.'));sheet.append(list);d.append(sheet);}
/* ---------- 열람 (도감) ---------- */
const IG_EL=$('#itemGuide'),IG_NEXT=IG_EL&&IG_EL.nextElementSibling;
function mwGuideHome(){if(IG_EL&&$('#mwBody').contains(IG_EL))IG_NEXT.before(IG_EL);}
function mwCodex(body,sub=mwDexSub){const tabs=el_('div','mwSubTabs');tabs.setAttribute('role','tablist');for(const [k,n] of [['mg','무공'],['ult','필살기'],['tal','재능'],['it','아이템']]){const b=btn_('mwSubTab',n,()=>{mwDexSub=k;mwRender();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(sub===k));tabs.append(b);}body.append(tabs);
  if(sub==='tal')return talentBook(body);
  if(sub==='it'){const c=el_('div','mwCard');c.append(el_('p','mwNote','전투 중 15~22초마다 주변에 나타나고 30초 뒤 사라집니다.'),IG_EL,el_('p','mwNote','점수 = (파×1000 + 처치) × 등급 · 은자 보상은 통과한 파와 정예·보스 처치에 따라 정해집니다.'));body.append(c);return;}
  const group=(title,rows)=>{body.append(el_('h4','eqTitle',title));const g=el_('div','mwDex');for(const r of rows)g.append(r);body.append(g);};
  const row=(src,name,tag,desc)=>{const r=el_('div','mwDexRow'),im=el_('img');im.src=src;im.alt='';const t=el_('div'),b=el_('b',null,name);b.append(el_('small',null,' '+tag));t.append(b,el_('span',null,desc));r.append(im,t);return r;};
  if(sub==='ult'){
    group('필살기 · 제자 Lv.'+SLOT_LV.ult+' 개방',['sword','dagger'].map(w=>{
      const u=ultOf(w);
      return row(SKI[u.ic],u.n,w==='sword'?'검':'암기',u.d);
    }));
    body.append(el_('p','mwNote','주무기에 따라 자동 장착됩니다. 기세가 100%일 때 사용할 수 있습니다.'));
    return;
  }
  const ordered=ids=>ids.sort((a,b)=>mugGr(MUG[a])-mugGr(MUG[b]));
  const mu=(id,extra)=>row(SKI[icOf(id)],MUG[id].n,eqKind(id)+(extra?' · '+extra:'')+(DISC.own(id)?' · 보유':' · 미보유'),MUG[id].d);
  for(const [w,n] of [['sword','검'],['dagger','암기']])group('초식 · '+n,ordered(Object.keys(CS_DEF).filter(k=>CS_DEF[k].w===w&&!CS_DEF[k].common&&MUG[k])).map(k=>mu(k,SETS[setOf(k)][0]+' · '+artLabel(setOf(k)))));
  group('공통 초식',Object.keys(COMMON_CS).map(id=>mu(id,'공통')));group('강기·비전',['aura',...Object.keys(SECRET)].map(k=>mu(k)));
  group('외공',ordered(Object.keys(EX_DEF)).map(k=>mu(k)));group('심법',ordered(Object.keys(SIM_DEF).filter(k=>MUG[k])).map(k=>mu(k)));group('경공',ordered(Object.keys(MV_DEF)).map(k=>mu(k)));
  for(const [s,n] of [['hwasan','무당'],['dang','당문']])group('호법 기술 · '+n,SKLIST[s].filter(entry=>entry[2]!=='필살기').map(([ic,nm,tag,ds])=>row(SKI[ic],nm,tag,ds)));}
function mwStatus(body){const p=mwSel,q=mwQ(p),E=q?q.eq:heroLoadout(p.s);
  if(eqSlot!=null&&q){const top=el_('div','mwSubHead');top.append(btn_('mwBtn','‹ 상태창으로',()=>{eqSlot=null;mwRender();}),el_('b',null,'무공 설정 · '+q.n),el_('small',null,'Lv.'+q.lv+' · '+APT[q.apt||'beom']+' · 장착 비용 '+DISC.ng(q)+'/'+DISC.ngMax(q)));body.append(top);
    const d=el_('div','dual pick'),a=el_('div','mwCard'),b=el_('div','mwCard eqList');a.append(mainArtSlot(q,E),slotGrid({q,E,sel:eqSlot,pick:i=>{eqSlot=i;eqSel=undefined;mwRender();}}));
    equipPick(b,q,mwRender);d.append(a,b);body.append(d);return;}
  const d=el_('div','dual'),info=el_('div','mwCard mwInfo'),right=el_('div','mwCard');d.append(info,right);body.append(d);
  /* 정보 */
  const card=q?btn_('mwFace',null,()=>mwDye(q)):el_('div','mwFace');if(q)card.setAttribute('aria-label',q.n+' 외형 바꾸기');card.append(gradeCard(p,'big',120,150,mwName(p)));if(q)card.append(el_('small',null,'누르면 외형 변경'));
  const tx=el_('div','mwTx'),head=q&&DISC.head()===q;
  const apt=el_('div','mwApt g-'+(q?q.apt||'beom':'beom'),q?APT[q.apt||'beom']+(head?' · 장문인':DISC.guardSlot(q)?' · 호법':''):'호법');
  if(q){const row=el_('div','mwNameRow'),who=el_('div'),pen=btn_('mwRenameB','✎',()=>mwRename(q));pen.setAttribute('aria-label',q.n+' 이름 바꾸기');const name=el_('b','mwNm',q.n);if(q.personality){const trait=el_('small','mwPersonality',q.personality);trait.title='성격 효과 보기';trait.setAttribute('role','button');trait.tabIndex=0;const tell=()=>mwAsk(personalityText(q),null,trait.closest('.screen'));trait.addEventListener('click',tell);trait.addEventListener('keydown',e=>{if(e.key==='Enter')tell();});name.append(trait);}who.append(name,apt);row.append(who,pen);tx.append(row);}else tx.append(apt);
  const rl=el_('div',null,(q?'Lv.'+q.lv:'Lv.30 · '+realm(q)[1]+' 경지')+' · 저항 '+Math.round(realm(q)[3]*100)+'%');if(q&&canBreak(q))rl.append(el_('span','mwBrk',' · 돌파 가능'));tx.append(rl);
  if(q){const bar=el_('div','mwExp'),i=el_('i');i.style.width=(q.lv>=capLv(q)?100:Math.min(100,100*q.exp/dneed(q.lv))).toFixed(1)+'%';bar.append(i);tx.append(bar);}
  const st=el_('div','mwStats'),J=jl(q,p.s),U=q?jlUp(q):{};if(q&&q.lg)for(const k in q.lg)U[k]=(U[k]|0)+(q.lg[k]|0);for(const k in JLN){const s=el_('span',null,(k==='ng'?'내공 자질':JLN[k])+' ');s.append(el_('b',null,J[k]));if(U[k])s.append(el_('small',null,'+'+U[k]));st.append(s);}tx.append(st);
  const top=el_('div','mwTop');top.append(card,tx);info.append(top);
  if(q){
    const {family,amount,detail}=qiDisplay(q),line=el_('div','mwQi');
    const icon=el_('span','qiOrb '+family,qiElements[family]),label=el_('div');
    icon.setAttribute('aria-label',qiElements[family]+'속성');
    label.append(el_('b',null,'내공 '+amount+'년'),el_('span','qiRealm',realm(q)[1]+' 경지'),el_('small',null,detail));
    line.append(icon,label);tx.append(line);
  }
  info.append(mwTraits(q));
  const stat=el_('div','mwStatRow');stat.append(el_('span','mwStat'+(q&&injLeft(q)?' inj':''),(q?'남은 폐관 '+lifeLeft(q)+'/'+lifeMax(q)+' · 깨달음 진행 '+(q.trainingCount|0)+'/3'+' · '+mwState(q):heroState(p.s))+' · 생명력 '+maxHpOf(q,p.s)+(q?.permanentDamage?' · 영구 손상':'')));if(q&&canBreak(q)&&!(SECT.load().lv.cave|0)){const b=btn_('mwBtn mwBrkB','돌파',()=>brkAsk(q,$('#mwM'),mwRender));stat.append(b);}else if(q&&canBreak(q))stat.append(el_('span','mwBrk','폐관동에서 돌파'));
  if(q&&q.pt>0&&gkRoom(q))stat.append(btn_('mwBtn mwGkB','깨달음 '+q.pt,()=>gkAsk(q,$('#mwM'),mwRender)));if(q)stat.append(btn_('mwBtn mwExpelB','파문',()=>mwExpel(q)));info.append(stat);
  const st2=el_('div','mwSubTabs');st2.setAttribute('role','tablist');for(const [k,n] of [['mg','무공 설정'],['bag','장비 · 행낭']]){const b=btn_('mwSubTab',n,()=>{mwSub=k;bagPart=null;SND.sfx('sfx_click');mwRender();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(mwSub===k));st2.append(b);}right.append(st2);
  if(mwSub==='bag'){bagPanel(right,q,mwRender);return;}
  const hl=el_('h4','eqTitle','무공 설정');hl.append(el_('small',null,q?' 장착 비용 '+DISC.ng(q)+'/'+DISC.ngMax(q)+' · 배지를 누르면 숙련 출처':' 호법 무공은 고정입니다'));right.append(hl);
  if(q)right.append(mainArtSlot(q,E));
  right.append(slotGrid({q,E,sect:p.s,pick:q?i=>{eqSlot=i;eqSel=undefined;eqFilter='all';SND.sfx('sfx_click');mwRender();}:null,src:q?id=>pfSrcOpen(q,id):null}));
  if(!q){const det=el_('details','mwScroll');det.open=!!mwRender.scrollOpen;det.addEventListener('toggle',()=>{mwRender.scrollOpen=det.open;});det.append(el_('summary',null,'호법 비급 강화'));
    det.append(el_('p','mwNote','은자 '+fmt(ACC.gold)+' · 금자 '+fmt(ACC.geum)+' · 비급 조각 '+fmt(ACC.scroll)));const box=el_('div');heroScrollUI(box,p.s,mwRender);det.append(box);right.append(det);}}
/* 제자 이름: 앞뒤 공백을 뺀 1~8자. 줄바꿈·제어 문자·보이지 않는 글자는 안 받는다. 안 되면 null */
function discName(v){const n=String(v==null?'':v).trim(),L=[...n].length;return L<1||L>8||/[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}\u115F\u1160\u3164\uFFA0]/u.test(n)?null:n;}
/* 저장은 기존 이름 필드(q.n). SECT.save 는 장착 장비 명부의 이름도 함께 고친다. 지난 기록·우편 글은 그대로 */
function discRename(id,v){const n=discName(v),q=DISC.load().list.find(q=>q.id===id);if(n==null||!q)return false;q.n=n;DISC.save();SECT.save();lobbyInfo();if($('#sectM')&&$('#sectM').classList.contains('on'))sectRender();return true;}
function mwRename(q){const host=$('#mwM');host.querySelectorAll('.mwAsk,.pfSrc').forEach(e=>e.remove());
  const o=el_('div','mwAsk mwNameDlg'),c=el_('div'),inp=el_('input','mwNameIn'),msg=el_('p','mwNameMsg'),r=el_('div','mwAskB');c.setAttribute('role','dialog');c.setAttribute('aria-label','이름 바꾸기');
  inp.value=q.n;inp.setAttribute('aria-label','새 이름 (1~8자)');inp.autocomplete='off';inp.spellcheck=false;msg.setAttribute('role','alert');
  const ok=()=>{if(!discRename(q.id,inp.value)){msg.textContent='1~8자로 적어 주세요 (줄바꿈·특수 제어 문자 불가)';return;}o.remove();SND.sfx('sfx_click');mwRender();};
  inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing){e.preventDefault();ok();}else if(e.key==='Escape')o.remove();});
  r.append(btn_('sbtn sub','취소',()=>o.remove()),btn_('sbtn gold','변경',ok));c.append(el_('p',null,'이름 바꾸기 · 1~8자'),inp,msg,r);o.append(c);host.append(o);inp.focus({preventScroll:true});inp.select();}
/* 특성 두 묶음: [선천] 1칸 · [재능] 2칸(전수로 3개면 3칸) */
function mwTraits(q){const row=el_('div','mwTraits'),box=(cls,t,chips)=>{const b=el_('div','mwTbox '+cls),c=el_('div','mwChips');b.append(el_('small',null,t),c);c.append(...(chips.length?chips:[el_('span','mwChip none','없음')]));row.append(b);};
  const born=q&&q.tal&&TAL_DEF[q.tal]?[traitChip('born',q.tal)]:[];
  box('born','[선천] 1칸',born);const chips=talents(q).filter(k=>LIFE_DEF[k]).map(k=>{
    const chip=traitChip('life',k);
    if(k===inheritedTalent(q))chip.prepend('후천 · ');
    return chip;
  });
  box('life','[재능] 2칸 + 후천 1칸',chips);return row;}
function talentBook(host){
  const list=el_('div','mwDex');
  for(const [key,name] of Object.entries(LIFE_DEF)){
    const [where,desc]=LIFE_INFO[key],card=el_('div','mwCard');
    card.append(el_('b',null,name),el_('small','mwNote',where),el_('span',null,desc));
    list.append(card);
  }
  host.append(list);
}
/* 파문: 장문인·호법은 먼저 해제. 천재·선천 특성은 두 번 확인. 전별금 은자 Lv×100 */
function expelBlock(q){if(procedureOf(q))return'시술 중';return DISC.head()===q||DISC.guardSlot(q)||eldData().includes(q.id)?'직위를 먼저 해제하세요':'';}
function mwExpel(q){const why=expelBlock(q);if(why){devToast('',why);return;}
  const pay=q.lv*100,t=q.tal&&TAL_DEF[q.tal],away=!!NOFIGHT[postOf(q)];
  const msg=q.n+' ('+APT[q.apt||'beom']+' · Lv'+q.lv+(t?' · ◆ '+t.n:'')+')을(를) 파문할까요? 되돌릴 수 없습니다. 전별금 은자 '+fmt(pay)+'을 받습니다.'+(away?' 지금 '+NOFIGHT[postOf(q)]+'이라 그 보상은 받지 못합니다.':'');
  const run=()=>{const D=DISC.load(),i=D.list.indexOf(q);if(i<0||expelBlock(q))return;D.list.splice(i,1);D.cur=0;asgDrop(q.id);eqpReturn(q);SECT.save();DISC.save();store.set('gh-gold',String(ACC.gold+pay));rlGold('etc',pay);
    mwSel=null;eqSlot=null;SND.sfx('sfx_click');mwRender();lobbyInfo();devToast('',q.n+' 파문 · 은자 +'+fmt(pay));};
  mwAsk(msg,q.apt==='cheon'||q.apt==='godk'||t?()=>mwAsk('정말 파문할까요? '+(t?'선천 특성 '+t.n:APT[q.apt]+' 제자')+'은(는) 다시 얻기 어렵습니다.',run):run);}
/* 숙련 얻는 곳 (배지를 누르면): 세로는 아래, 가로는 오른쪽 */
function pfSrcOpen(q,id){const host=$('#mwM'),o=el_('div','pfSrc'),c=el_('div');c.setAttribute('role','dialog');c.setAttribute('aria-label','숙련 얻는 곳');
  const close=()=>o.remove();o.addEventListener('click',e=>{if(e.target===o)close();});
  const h=el_('div','mwSheetH');h.append(el_('h4','eqTitle','숙련 얻는 곳'),btn_('mwBtn pfX','✕',close));h.lastChild.setAttribute('aria-label','닫기');c.append(h);
  const r=pfRank(q,id),t=PF_TIER[q.apt||'beom'],v=(q.pf&&q.pf[id])||0,sum=el_('p','pfSum',MUG[id].n+' · ');sum.append(el_('b','rk'+r,rankFull(r)));
  if(r<4){sum.append(' · 다음 '+RANKN[r+1]+'까지 ',el_('em',null,Math.max(.01,+(t[r]-v).toFixed(2))+'판'));}else sum.append(' · 최고 등급');c.append(sum);
  const row=(n,d,val,off)=>{const x=el_('div','pfRow'+(off?' off':'')),a=el_('div');a.append(el_('b',null,n),el_('small',null,off?'아직 열리지 않았습니다':d));x.append(a,el_('span',null,val));c.append(x);};
  row('판','30파 이상 · 30파 미만은 비례','1판');row('연무장','12시간 1판 × Lv 배율 × 교관','1판 × n',!SECT.load().lv.train);
  row('장경각 숙련 연구','','12시간 1판',true);row('대련','','승 0.4 · 패 0.25',true);
  const got=[],ap=APT_PF[q.apt||'beom'];if(ap)got.push(APT[q.apt]+' '+(ap>0?'+':'−')+Math.round(Math.abs(ap)*100)+'%');
  const tp=talFx(q,'pf')+(CS_DEF[id]&&CS_DEF[id].w==='sword'?talFx(q,'pfSword'):0);if(tp)got.push(TAL_DEF[q.tal].n+' +'+Math.round(tp*100)+'%');
  const m=el_('div','pfMul','이 제자 획득 배율');m.append(el_('b',null,got.join(' · ')||'추가 없음'));c.append(m);o.append(c);host.append(o);}
/* 외형 염색 작은 창 */
function mwDye(q){const host=$('#mwM'),o=el_('div','mwAsk'),c=el_('div');const draw=()=>{c.textContent='';lookUI(c,q,()=>{draw();mwRender();});c.append(btn_('sbtn gold','닫기',()=>o.remove()));};draw();o.append(c);host.append(o);}
/* 안내 창 (로비의 잠긴 칸 등) */
function infoOpen(text){$('#infoT').textContent=text;show('#infoM',true);}
/* ---------- 모집 (객잔) · 등급 카드 ---------- */
const RC_G=['beom','su','gi','cheon','godk'],RC_DAY=5,RC_PAID=10,RC_PITY_N=30,RC_PITY_P=10;
const RC_RATE={p:[0,60,33,7]};   // 금자 모집(천고기재 몫을 빼기 전). 실제 확률은 rcPaidRates, 일반 모집 확률은 42_bdef rcRates(초빙관 Lv)
/* 하루 횟수(한국 날짜, 서버 시간)·보장 카운터는 문파 저장(gh-sect2)에 둔다 */
function rcState(){const S=SECT.load(),c=S.rc||(S.rc={day:0,n:0,pn:0,pp:0,last:[]}),day=Math.floor((SNOW()+9*3600000)/86400000);if(day>c.day){c.day=day;c.n=0;}c.last=c.last||[];return c;}
/* pn: 일반 모집에서 기재 미만이 이어진 횟수, pp: 금자 모집에서 천재 이상 없이 이어진 횟수 */
function rcRoll(paid,lv,c,rnd=Math.random()){if(paid&&c.pp>=RC_PITY_P-1)return rnd*100<rcGodk(lv)?'godk':'cheon';let w=paid?rcPaidRates(lv):rcRates(lv);if(!paid&&c.pn>=RC_PITY_N)w=[0,0,w[2],w[3]];
  let x=rnd*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return RC_G[i];}return'cheon';}
let rcFresh=null,rcBusy=false;
const rcFree=()=>!rcState().f&&!DISC.load().list.length;   // 첫 모집(일반) 무료, 한 번
const rcInnLv=()=>Math.max(1,SECT.load().lv.inn|0);
function rcBlock(paid){const c=rcState();if(DISC.load().list.length>=SECT.cap())return'정원 부족';if(!paid&&(SECT.load().free>0||rcFree()))return'';if(!paid&&c.n>=RC_DAY)return'오늘 모두 모집';
  if(paid?ACC.geum<RC_PAID:ACC.gold<rcCost())return paid?'금자 부족':'은자 부족';return'';}
/* 새 제자 한 명(자질만 정해서). 이름·무기·생김새는 무작위 */
function rcNew(D,apt){
  const used=D.list.map(q=>q.n),pool=DNAMES.filter(n=>!used.includes(n));let k=D.list.length+1;while(used.includes('제자'+k))k++;
  const n=pool.length?pool[(Math.random()*pool.length)|0]:'제자'+k,id=Math.max(Date.now(),...D.list.map(q=>q.id+1));
  const q={id,n,lv:1,exp:0,eq:newEq(Math.random()<.5?'sword':'dagger'),apt,pf:{},st:{hp:0,ng:0,wu:0},pt:0,post:null,look:{robe:DYEK.robe[(Math.random()*DYEK.robe.length)|0],hair:DYEK.hair[(Math.random()*DYEK.hair.length)|0]}};
  initPersonality(q);return q;}
const rcPending=()=>DISC.load().offers||[];
function rcDo(paid,count=1){
  if(rcBusy||rcPending().length||![1,10].includes(count)||rcBlock(paid))return null;
  const D=DISC.load(),S=SECT.load(),c=rcState(),lv=rcInnLv();
  const bills=Math.max(0,count-(S.free||0)-(rcFree()&&!S.free?1:0));
  if(paid?ACC.geum<count*RC_PAID:bills>0&&(c.n+bills>RC_DAY||ACC.gold<bills*rcCost()))return null;
  D.offers=[];
  for(let j=0;j<count;j++){
    const apt=rcRoll(paid,lv,c),top=apt==='cheon'||apt==='godk',free=!paid&&(S.free>0||rcFree());
  if(paid){store.set('gh-geum',String(ACC.geum-RC_PAID));c.pp=top?0:c.pp+1;}else{if(free){if(S.free>0)S.free--;}else{{const cost=rcCost();store.set('gh-gold',String(ACC.gold-cost));rlGold('rc',-cost);}c.n++;}c.pn=apt==='gi'||top?0:c.pn+1;}

    const q=rcNew({list:[...D.list,...D.offers]},apt);
    rollDisc(q,paid);D.offers.push(q);c.f=1;
  }
  DISC.save();SECT.save();rcRender();lobbyInfo();return D.offers[0];
}
function rcDecide(id,accept){
  const D=DISC.load(),S=SECT.load(),c=rcState(),i=rcPending().findIndex(q=>q.id===id);
  if(i<0||accept&&D.list.length>=SECT.cap())return false;
  const [q]=D.offers.splice(i,1);
  if(accept){
    qiInit(q);D.list.push(q);c.last=[id];
    for(const k of q.eq.cs)if(CS_DEF[k]?.gr===0)D.own[k]=1;
    rcFresh=id;msHit('rc');SND.sfx('sfx_reward');
  }
  DISC.save();SECT.save();rcRender();lobbyInfo();return true;
}
function offerCards(host){
  const pending=rcPending(),full=DISC.load().list.length>=SECT.cap();
  const note=el_('p',full?'rcWarn':'mwNote','후보 '+pending.length+'명 · 정원 '+DISC.load().list.length+'/'+SECT.cap()+
    (full?' · 정원이 가득 찼습니다. 제자원 승급 후 영입하세요.':' · 카드를 누르면 자질·성격·재능을 볼 수 있습니다.'));
  const deck=el_('div','offerDeck');host.append(note,deck);
  for(const q of pending){
    const row=el_('div','offerRow'),front=gradeCard({candidate:q},'rc',120,150,q.n);
    const back=el_('span','offerBack'),stats=el_('span','offerStats');
    for(const [k,v] of Object.entries(jl(q)))stats.append(el_('span',null,(k==='ng'?'내공 자질':JLN[k])+' '+v));
    back.append(el_('b',null,q.n+' · '+APT[q.apt]),el_('span',null,eqWeapon(q.eq)==='sword'?'검객':'암기술사'),stats,
      el_('span',null,'성격 · '+q.personality),
      el_('span',null,TAL_DEF[q.tal]?.n||'선천 체질 없음'),
      el_('span',null,talents(q).map(k=>LIFE_DEF[k]).filter(Boolean).join(' · ')||'재능 없음'));
    const caption=el_('small'),traits=traitRow(q)||el_('div','traitRow');
    const nature=btn_('mwChip','성격 · '+q.personality,()=>mwAsk(personalityText(q),null,$('#sectM')));traits.prepend(nature);
    const card=btn_('rcCard main offerCard',null,()=>flip(back.hidden));
    const face=el_('span','offerFace');face.append(front,back);card.append(face,caption);
    function flip(detail){
      front.hidden=detail;back.hidden=!detail;
      if(traits)traits.hidden=!detail;
      caption.textContent=detail?'↶ 초상화 보기':APT[q.apt]+' · ↷ 상세 보기';
      card.setAttribute('aria-label',q.n+' '+(detail?back.innerText+' · 초상화 보기':caption.textContent));
      card.setAttribute('aria-pressed',String(detail));
    }
    flip(false);
    const join=btn_('svBtn red','영입',()=>rcDecide(q.id,true));join.disabled=full;
    const actions=el_('div','offerActions');
    actions.append(join,btn_('svBtn','파문',()=>mwAsk(q.n+' 후보를 보내시겠습니까?',()=>rcDecide(q.id,false),$('#sectM'))));
    row.append(card,actions);if(traits)row.append(traits);deck.append(row);
  }
}
/* 모집 화면 = 초빙관 건물 화면의 본문 */
function rcOpen(){rcFresh=null;if(!$('#sectM').classList.contains('on'))sectOpen();sectSel='inn';sectRender();}
function rcRender(){if($('#sectM').classList.contains('on')&&sectSel==='inn')sectRender();}
function rcStatus(id){show('#sectM',false);mwBackTo=()=>{sectOpen();sectSel='inn';sectRender();};mwSel={k:'q',id};mwOpen('st');}
function rcCard(q){const b=btn_('rcCard main '+gCls(q.apt)+(q.id===rcFresh?' fresh':''),null,()=>rcStatus(q.id));b.setAttribute('aria-label',APT[q.apt]+' '+q.n+' 상태 보기');
  const w=el_('span','rcFlip');w.append(gradeCard({k:'q',id:q.id},'rc',120,150,q.n));b.append(w,el_('small',null,APT[q.apt]));return b;}
function bodyInn(host){const D=DISC.load(),S=SECT.load(),c=rcState(),lv=rcInnLv(),cap=SECT.cap(),full=D.list.length>=cap;
  if(!(S.lv.inn|0)){host.append(el_('p','sd',BLD.inn.d));return;}
  if(rcPending().length){offerCards(host);return;}
  const info=el_('div','rcInfo');info.append(el_('span',null,'정원 '+D.list.length+'/'+cap),el_('span',null,'남은 무료 모집 '+S.free));
  const main=el_('div','rcMain'),stage=el_('div','rcStage'),row=el_('div','rcCards');
  const last=c.last.map(id=>D.list.find(q=>q.id===id)).find(Boolean);
  if(last){row.append(rcCard(last));stage.append(row);const traits=traitRow(last,last.n);if(traits)stage.append(traits);stage.append(el_('p','mwNote','카드를 누르면 상태창이 열립니다'));}
  else stage.append(el_('p','mwNote','모집하면 제자 카드가 여기에 나타납니다'));
  const ctl=el_('div','rcCtl'),btns=el_('div','rcBtns');
  if(full)ctl.append(el_('p','rcWarn','정원 부족 · 제자원을 승급하면 더 모집할 수 있습니다'));
  for(const paid of [false,true]){const why=rcBlock(paid),b=btn_('rcBtn'+(paid?' paid':''),null,()=>rcDo(paid));b.disabled=!!why||rcBusy;
    b.append(el_('b',null,paid?'금자 모집':'일반 모집'),el_('span',null,paid?'금자 '+RC_PAID+' · 범재 없음':S.free>0?'무료 '+S.free:rcFree()?'첫 모집 무료':'은자 '+fmt(rcCost())+' · 남음 '+Math.max(0,RC_DAY-c.n)+'/'+RC_DAY));
    if(why)b.append(el_('em',null,why));btns.append(b);}
  const ten=btn_('svBtn','금자 10명 · '+RC_PAID*10,()=>rcDo(true,10));
  ten.disabled=full||ACC.geum<RC_PAID*10;ctl.append(ten);
  const pity=el_('div','rcBtns rcPity'),ln=Math.max(1,RC_PITY_N+1-c.pn),lp=Math.max(1,RC_PITY_P-c.pp);
  pity.append(el_('span',null,ln>1?'기재 이상 보장까지 '+ln+'회':'다음 일반 모집은 기재 이상'),el_('span',null,lp>1?'천재 이상 보장까지 '+lp+'회':'다음 금자 모집은 천재 이상'));
  const rate=(t,w)=>{const d=el_('div','rcRate');d.append(el_('i',null,t));w.forEach((v,i)=>d.append(el_('span',null,APT[RC_G[i]]+' '+(w.length>4?pct2(v):pct(v))+'%')));return d;};
  ctl.append(btns,pity,el_('p','rcBase','기본 확률 · 보장이 걸리면 실제는 더 높습니다'),rate('일반',rcRates(lv)),rate('금자',rcPaidRates(lv)));
  main.append(stage,ctl);host.append(info,main);}
/* ---------- 호법 변경 ---------- */
let gdSlot='hwasan';
function gdOpen(s){gdSlot=s;show('#gdM',true);gdRender();}
function gdDone(){show('#gdM',false);lobbyInfo();if($('#mwM').classList.contains('on'))mwRender();else if($('#sectM').classList.contains('on'))sectRender();}
function gdCard(q){const s=gdSlot,why=guardBlock(s,q),cur=why==='현재 호법',p=q?{k:'q',id:q.id}:{k:'hero',s};
  const b=btn_('mwRec gdRec'+(cur?' sel':why?' off':''),null,()=>{if(!DISC.setGuard(s,q))return;SND.sfx('sfx_reward');gdDone();devToast('',(q?q.n:HERO_N[s])+' 호법 임명');});
  if(why)b.disabled=true;b.append(gradeCard(p,'sm',44,60));
  const nm=el_('b',null,q?q.n+' (Lv '+q.lv+')':HERO_N[s]);if(why)nm.append(el_('em',null,why));b.append(nm);
  const E=q?q.eq:heroLoadout(s),art=mainArtState(E.cs.map((id,i)=>q&&slotOpen(q.lv).cs[i]&&DISC.own(id)?id:null)),main=q?(art?.active?art.name:'없음'):MUG[E.cs[0]].n;
  if(q){const top=eqOpenIds(q).map(id=>({id,r:pfRank(q,id),v:(q.pf&&q.pf[id])||0})).sort((a,c)=>c.r-a.r||c.v-a.v).slice(0,3);
    b.append(el_('span',null,'주무공 '+main),el_('span',null,'숙련 '+top.map(x=>MUG[x.id].n+' '+RANKN[x.r]).join(' · ')),el_('small',null,APT[q.apt||'beom']+' · '+mwState(q)));}
  else b.append(el_('span',null,'주무공 '+main),el_('span',null,'숙련 없음 · 고정 무공'),el_('small',null,'기본 호법'));return b;}
/* 호법 변경은 문원과 장문전 직위에서 연다(로비 3칸은 누르면 바로 출전) */
function gdRender(){const host=$('#gdBody'),s=gdSlot,q=DISC.guard(s),slot=(s==='dang'?'당문':'무당')+' 호법';host.textContent='';
  const top=el_('div','mwSheetH');top.append(el_('h4','eqTitle',slot+' 변경'),btn_('mwBtn','닫기',()=>show('#gdM',false)));host.append(top);
  host.append(el_('p','mwNote','자리에서 내려간 사람은 6시간 뒤에 다시 올릴 수 있습니다'));
  const list=el_('div','mwRecs gdRecs'),all=[null,...mwRanked()],rank=x=>{const w=guardBlock(s,x);return w==='현재 호법'?0:w?2:1;};
  for(const x of all.slice().sort((a,b)=>rank(a)-rank(b)))list.append(withTraits(gdCard(x),x));host.append(list);}
