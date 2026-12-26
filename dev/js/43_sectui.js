/* ---------- 2a: 문파 화면. 지금은 문파 창설 창 + 첫 무료 모집 (PLAN §4-1, 시안 S2_A7) ---------- */
const WPNS=[['sword','검'],['dagger','암기'],[null,'없음']]   // 지금 무공이 있는 무기만. 새 무기 무공이 들어오면 여기에 추가;
const FD_NAME=/^[가-힣A-Za-z0-9]{2,8}$/;
let fdName='',fdWpn=null,fdGot=null;
function fdOpen(){fdName='';fdWpn=null;fdGot=null;show('#fdM',true);fdRender();}
/* 첫 무료 모집: 천재 1(신화 특성 확정) + 일반 Lv1 확률 2. 빈 정원만큼 입문, 나머지는 무료 모집권.
   확정 천재는 정원이 차 있어도 입문(이 한 번만) */
function fdFirstRecruit(S){const D=DISC.load(),c=rcState(),n=Math.max(1,Math.min(FIRST_RC,SECT.cap()-D.list.length)),got=[];
  for(let i=0;i<n;i++){const apt=i?rcRoll(false,1,{pn:0,pp:0}):'cheon',q=rcNew(D,apt);rollDisc(q,false);if(!i)q.tal=mythTal();D.list.push(q);got.push(q.id);}
  S.free=(S.free|0)+FIRST_RC-n;c.f=1;c.last=got.slice(0,2);return got;}
/* 창설을 한 번에 저장. 이미 창설했거나 이름이 틀리면 null */
function fdFound(name,wpn){const S=SECT.load();name=String(name).trim();if(S.founded||!FD_NAME.test(name))return null;
  S.lv.main=Math.max(1,S.lv.main|0);S.lv.inn=Math.max(1,S.lv.inn|0);S.name=name;S.wpn=wpn||null;S.founded=SNOW();unlockSeen(S);sectMirror(S);
  const got=fdFirstRecruit(S);DISC.save();SECT.save();lobbyInfo();return got;}
function fdTalText(q){const t=q.tal&&TAL_DEF[q.tal];if(t&&t.r>=2)return'◆ '+t.n+(t.r===3?'(전설)':'(신화)');
  const l=talents(q)[0];return l?'재능 · '+LIFE_DEF[l]:t?'◆ '+t.n:'재능 없음';}
function fdNext(){show('#fdM',false);sectOpen();sectSel='train';sectRender();if(!DISC.head())devToast('','문원 › 직위에서 장문인을 임명하세요');}
function fdStatus(id){show('#fdM',false);mwBackTo=()=>{show('#fdM',true);fdRender();};mwSel={k:'q',id};mwOpen('st');}
function fdRender(){const host=$('#fdBody');if(!$('#fdM').classList.contains('on'))return;host.textContent='';
  if(!fdGot){fdForm(host);return;}
  const S=SECT.load(),D=DISC.load(),qs=fdGot.map(id=>D.list.find(q=>q.id===id)).filter(Boolean),n=fdGot.length,rest=FIRST_RC-n,land=$('#stage').clientWidth>$('#stage').clientHeight;
  const sum=(n===FIRST_RC?n+'명 모두 입문':n+'명 입문')+(rest?' · '+rest+'명은 무료 모집권':'');
  host.append(el_('h2','fdTitle',S.name+(land?' · 첫 무료 모집':' 창설')));if(!land)host.append(el_('p','fdSub','첫 무료 모집 · '+sum));
  const row=el_('div','fdCards'),order=qs.length>2?[qs[1],qs[0],qs[2]]:qs;
  for(const q of order){const b=btn_('fdCard'+(q.id===fdGot[0]?' main':''),null,()=>fdStatus(q.id));b.setAttribute('aria-label',q.n+' 상태 보기');b.style.backgroundImage='url('+CARDIC[gradeOf({k:'q',id:q.id})]+')';
    const cv=el_('canvas');cv.width=120;cv.height=120;mwPortrait(cv,{k:'q',id:q.id});b.append(cv,el_('span','n',q.n),el_('span','g',APT[q.apt]),el_('span','t',fdTalText(q)));row.append(b);}
  host.append(row,el_('p','fdSub',land?sum+' · 카드를 누르면 상태창':'카드를 누르면 상태창이 열립니다'));
  host.append(btn_('fdGo fdNext','다음 할 일 · 연무장에 수련생 배치 ›',fdNext));}
function fdForm(host){const back=btn_('fdBack','‹',()=>show('#fdM',false));back.setAttribute('aria-label','로비로');
  const box=el_('form','fdBox');box.noValidate=true;box.append(el_('h2',null,'문파 창설'));
  const lab=el_('label',null,'문파 이름 (2~8자)'),inp=el_('input');inp.type='text';inp.maxLength=8;inp.value=fdName;inp.autocomplete='off';inp.id='fdName';lab.append(inp);
  const err=el_('p','fdErr');err.setAttribute('role','alert');inp.addEventListener('input',()=>{fdName=inp.value;err.textContent='';});
  const grid=el_('div','fdWpns');grid.setAttribute('role','radiogroup');grid.setAttribute('aria-label','주무기');
  for(const [k,n] of WPNS){const b=btn_(null,n,()=>{fdWpn=k;SND.sfx('sfx_click');grid.querySelectorAll('button').forEach(x=>x.setAttribute('aria-checked',String(x===b)));});b.setAttribute('role','radio');b.setAttribute('aria-checked',String(k===fdWpn));grid.append(b);}
  const note=el_('p','fdNote','주무기 무공 피해 +5%, 다른 무기 무공 −3%');note.append(el_('br'),document.createTextNode('30일에 한 번 바꿀 수 있습니다'));
  const go=el_('button','fdGo','창설 · 첫 무료 모집 3명');go.type='submit';
  box.addEventListener('submit',e=>{e.preventDefault();if(!FD_NAME.test(inp.value.trim())){err.textContent='한글·영문·숫자 2~8자로 적어 주세요';inp.focus();return;}
    inp.blur();const got=fdFound(inp.value,fdWpn);if(!got){show('#fdM',false);return;}fdGot=got;SND.sfx('sfx_level_up');fdRender();});
  box.append(lab,err,el_('div','fdLab','주무기'),grid,note,go);host.append(back,box);}
window.addEventListener('resize',()=>{if($('#fdM').classList.contains('on')&&fdGot)fdRender();});

/* ---------- 문파 전경 (시안 S2_A4) · 건물 화면 머리 (시안 S2_A5) ---------- */
const UNLOCK_TXT={bank:'시간이 지나면 은자가 쌓입니다. 12시간분까지.',quest:'제자를 강호로 보내 은자와 특별한 보상을 얻습니다. 실패할 수 있습니다.',cave:'제자가 틀어박혀 깨달음을 얻습니다.',lib:'비급 조각을 연구합니다.',
  inn:'새 제자를 모집합니다.',dorm:'거느릴 수 있는 제자가 늘어납니다.',train:'배치한 제자의 경험치가 시간이 지나면 오릅니다.'};
let svIv=0,svFold=false,svRedo=false;
function sectOpen(){{const S=SECT.load();if(S.ver===3&&!S.founded){fdOpen();return;}}if(!SOK)syncClock().then(()=>{if($('#sectM').classList.contains('on')){sectTick();sectRender();}});
  sectTick();sectSel=null;show('#sectM',true);sectRender();clearInterval(svIv);svIv=setInterval(svClock,1000);}
function sectClose(){show('#sectM',false);document.querySelectorAll('#sectM .bdAsk,#sectM .asgSheet').forEach(e=>e.remove());clearInterval(svIv);lobbyInfo();}
/* 1초 타이머 하나: 남은 시간 글자만 바꾸고, 끝난 것이 있으면 다시 그린다 */
function svClock(){if(!$('#sectM').classList.contains('on')){clearInterval(svIv);return;}let over=false;const now=SNOW();
  document.querySelectorAll('#svBody [data-until]').forEach(e=>{const l=(+e.dataset.until-now)/1000;if(l<=0){over=true;return;}
    if(e.dataset.rush!=null){const g=RUSH_GEUM(l);e.textContent=g?'가속 · 금자 '+g:'무료 완료';e.disabled=ACC.geum<g;}else e.textContent=(e.dataset.pre||'')+durTxt(l);});
  document.querySelectorAll('#svBody [data-tm-q]').forEach(e=>{const l=(+e.dataset.tmQ-now)/1000;if(l<=0)over=true;else e.textContent=hms(l);});
  if(over){sectTick();sectRender();lobbyInfo();}}
const tmEl=(tag,cls,until,pre)=>{const e=el_(tag,cls,(pre||'')+durTxt((until-SNOW())/1000));e.dataset.until=until;e.dataset.pre=pre||'';return e;};
function sectRender(){if(!$('#sectM').classList.contains('on'))return;const host=$('#svBody'),keep=host.querySelector('.bdBody,.svGrid'),y=keep&&host.dataset.at===String(sectSel)?keep.scrollTop:0;
  host.dataset.at=String(sectSel);host.textContent='';if(sectSel)bdRender(host,sectSel);else svRender(host);const n=host.querySelector('.bdBody,.svGrid');if(n)n.scrollTop=y;}
/* 진행·완료 세기: 완료 = 「모두 받기」로 받을 수 있는 협행, 진행 = 진행 중 협행·폐관 + 공사 */
function svCount(){const S=SECT.load(),D=DISC.load(),now=SNOW();let run=S.ups.length,done=0;
  for(const q of D.list)if(q.mis&&(q.post==='quest'||q.post==='cave')){if(now<q.mis.until)run++;else if(q.post==='quest')done++;}
  for(const r of qbData(S).run)if(now<r.until)run++;else done++;return{run,done};}
/* 모두 받기: 전장 수확 + 끝난 협행 */
function svCollect(){sectTick();const S=SECT.load(),D=DISC.load(),now=SNOW(),out={gold:0,geum:0,frag:0,quest:0};
  const v=Math.floor(S.cash);if(v>=1){S.cash-=v;SECT.save();store.set('gh-gold',String(ACC.gold+v));rlGold('bank',v);out.gold+=v;}
  for(const q of D.list)if(q.post==='quest'&&q.mis&&now>=q.mis.until){const r=qClaim(q);out.quest++;out.gold+=r.gold;out.geum+=r.geum;out.frag+=r.frag;}
  for(const r of qbData(S).run.slice()){const o=qbClaim(r);if(o){out.quest++;out.gold+=o.gold;out.frag+=o.frag;}}
  const t=[out.gold&&'은자 +'+fmt(out.gold),out.geum&&'금자 +'+out.geum,out.frag&&'비급 조각 +'+out.frag,out.quest&&'협행 '+out.quest+'건'].filter(Boolean);
  if(t.length){SND.sfx('sfx_reward');devToast('','받음: '+t.join(' · '));}sectRender();lobbyInfo();return out;}
function svResend(){const n=qbAutoSend();SND.sfx('sfx_click');devToast('',n?'협행 '+n+'건 출발':'보낼 수 있는 임무·제자가 없습니다');sectRender();lobbyInfo();return n;}
/* 전경 한 칸의 아래 줄: 공사 > 완료 > 진행 > 배치·쌓임 */
function svStat(k){const S=SECT.load(),D=DISC.load(),u=S.ups.find(u=>u.k===k),lv=S.lv[k]|0,now=SNOW();
  if(u)return tmEl('span','st tm',u.until,'⏱ ');
  if(!lv)return el_('span','st','건설 전');
  const on=D.list.filter(q=>q.post===k),tier=S.b[k]|0,dots=(n,m)=>'●'.repeat(Math.min(n,m))+'○'.repeat(Math.max(0,m-n));
  if(k==='quest'){const B=qbData(S),old=qbOld(),ends=[...B.run.map(r=>r.until),...old.map(q=>q.mis.until)],d=ends.filter(t=>now>=t).length;if(d)return el_('span','st done','완료 '+d);
    return ends.length?tmEl('span','st tm',Math.min(...ends),'⏱ '):el_('span','st',dots(0,qbSlots().run));}
  if(k==='quest'||k==='cave'){const d=on.filter(q=>q.mis&&now>=q.mis.until).length;if(d)return el_('span','st done','완료 '+d);
    const r=on.filter(q=>q.mis).sort((a,b)=>a.mis.until-b.mis.until)[0];if(r)return tmEl('span','st tm',r.mis.until,'⏱ ');return el_('span','st',dots(0,k==='quest'?tier:BLD.cave.slots[tier]));}
  if(k==='train'||k==='lib')return el_('span','st',dots(on.length,BLD[k].slots[tier]));
  if(k==='bank')return el_('span','st','은자 '+fmt(Math.floor(S.cash)));
  if(k==='inn')return el_('span','st',S.free>0?'무료 모집 '+S.free:'');
  if(k==='dorm')return el_('span','st','정원 '+D.list.length+'/'+SECT.cap());
  return el_('span','st','');}
function svCell(k){const S=SECT.load(),lv=S.lv[k]|0,busy=S.ups.some(u=>u.k===k),b=btn_('svCell'+(lv||busy?'':' empty'),null,()=>{sectSel=k;SND.sfx('sfx_click');sectRender();});b.dataset.k=k;
  const im=el_('img');im.alt='';im.src=lv?bImg(k,tierOf(lv)):busy?SIMG.b_scaf:SIMG.b_empty;b.append(im,el_('span','nm',lv||busy?BDEF[k].n+' Lv'+lv:'+ '+BDEF[k].n+' 건설'),svStat(k));return b;}
const nextOpen=()=>{const S=SECT.load();return BKEYS.filter(k=>!HIDE_2A.includes(k)&&!bShown(k)).sort((a,b)=>unlockLv(a)-unlockLv(b))[0]||null;};
/* 열림 안내: 아직 안 본 건물, 동시 공사 늘어남 — 한 번에 하나씩 */
function svNotice(){const S=SECT.load(),main=S.lv.main|0;
  const k=BKEYS.filter(k=>!HIDE_2A.includes(k)&&!S.seen[k]&&unlockLv(k)<=main).sort((a,b)=>unlockLv(a)-unlockLv(b))[0];
  if(k)return{key:k,t:BDEF[k].n+((BDEF[k].n.charCodeAt(BDEF[k].n.length-1)-0xAC00)%28?'이':'가')+' 열렸습니다',d:UNLOCK_TXT[k]||''};
  if(BUILD_PAR(main)>(S.seen.par||1))return{key:'par',t:'동시 공사가 늘었습니다',d:'동시에 '+BUILD_PAR(main)+'곳을 지을 수 있습니다'};return null;}
function svSaw(key){const S=SECT.load();S.seen[key]=key==='par'?BUILD_PAR(S.lv.main):1;SECT.save();}
function svRender(host){const S=SECT.load(),c=svCount(),par=BUILD_PAR(S.lv.main);
  const head=el_('div','svHead'),l1=el_('div','svLine'),act=el_('div','svAct');
  const back=btn_('svBtn ico','‹',sectClose);back.id='sClose';back.setAttribute('aria-label','로비로');
  const nm=el_('div','svName',S.name||'문파');nm.append(el_('small',null,' 명성 '+fmt(S.fame)));
  const cnt=el_('span','svSmall svRight','진행 '+c.run+' · ');cnt.append(el_('b',null,'완료 '+c.done));l1.append(back,nm,cnt);
  const all=btn_('svBtn red','모두 받기',svCollect);all.id='svAll';all.disabled=!c.done&&Math.floor(S.cash)<1;
  const again=btn_('svBtn','모두 다시 보내기',svResend);again.id='svAgain';{const sl=qbSlots();again.disabled=!(S.lv.quest|0)||sl.used>=sl.run||!qbData(S).cards.length;}
  act.append(all,again);head.append(l1,act);host.append(head);
  const grid=el_('div','svGrid');for(const k of BKEYS)if(bShown(k))grid.append(svCell(k));
  const nx=nextOpen();if(nx){const d=el_('div','svCell next');d.append(el_('span',null,'다음:'),el_('span',null,BDEF.main.n+' Lv'+unlockLv(nx)),el_('span',null,'· '+BDEF[nx].n));grid.append(d);}
  host.append(grid);
  const foot=el_('div','svFoot');
  if(!S.ups.length){const b=btn_(null,'공사 없음 · 동시 '+par+'곳',()=>{sectSel='main';sectRender();});foot.append(b);}
  else{foot.append(btn_(null,'공사 '+S.ups.length+'/'+par+'곳 '+(svFold?'▸':'▾'),()=>{svFold=!svFold;sectRender();}));
    if(!svFold)for(const u of S.ups){const r=btn_('svJob',null,()=>{sectSel=u.k;sectRender();});r.append(el_('span',null,BDEF[u.k].n+' Lv'+u.to+' '+((S.lv[u.k]|0)?'승급':'건설')+' 중'),tmEl('b',null,u.until,'⏱ '));foot.append(r);}}
  host.append(foot);
  const n=svNotice();if(n){const card=el_('div','svCard'),tx=el_('div',null);card.setAttribute('role','dialog');card.setAttribute('aria-label',n.t);tx.append(el_('b',null,n.t),document.createTextNode(n.d));card.append(tx);
    if(n.key!=='par')card.append(btn_('svBtn red','가 보기',()=>{svSaw(n.key);sectSel=n.key;sectRender();}));
    card.append(btn_('svBtn','닫기',()=>{svSaw(n.key);sectRender();}));host.append(card);}}
/* 승급 단추 묶음. 건물 머리와 장문전 현황표가 함께 쓴다 */
function bdUp(k){const t=bState(k),box=el_('div','bdUp'),go=()=>{sectRender();lobbyInfo();};
  if(t.st==='max'){box.append(el_('span','svSmall','최대 레벨'));return box;}
  if(t.st==='busy'){const b=btn_('svBtn','승급 중 → Lv'+t.nx);b.disabled=true;if(!t.lv)b.textContent='건설 중';
    const r=btn_('svBtn red rush',t.geum?'가속 · 금자 '+t.geum:'무료 완료',()=>bdRush(k));r.dataset.until=t.until;r.dataset.rush='1';r.disabled=ACC.geum<t.geum;
    box.append(b,tmEl('span','bdLeft',t.until,'남은 '),r);return box;}
  const verb=t.lv?'승급':'건설',price='은자 '+fmt(t.cost);let b;
  if(t.st==='main'){b=btn_('svBtn',BDEF.main.n+' Lv'+t.nx+' 필요',()=>{sectSel='main';SND.sfx('sfx_click');sectRender();});}
  else{b=btn_('svBtn'+(t.st==='ok'?' red':''),t.st==='par'?'동시 공사 '+BUILD_PAR(SECT.load().lv.main)+'곳 모두 사용 중':t.st==='gold'?'은자 부족 · '+price:verb+' · '+price+' · '+durTxt(t.sec),()=>{if(bStart(k)){SND.sfx('sfx_construction');go();}});b.disabled=t.st!=='ok';}
  b.classList.add('bdGo');box.append(b);return box;}
function bdRush(k){const t=bState(k);if(t.st!=='busy')return;const done=()=>{if(!bRush(k))return;SND.sfx('sfx_level_up');sectRender();lobbyInfo();};
  if(!t.geum){done();return;}
  const o=el_('div','mwAsk bdAsk'),c=el_('div');c.setAttribute('role','dialog');c.setAttribute('aria-label','건설 가속 확인');
  const left=durTxt((t.until-SNOW())/1000),r=el_('div','mwAskB');
  r.append(btn_('sbtn sub','취소',()=>o.remove()),btn_('sbtn gold','금자 '+t.geum+' · 끝내기',()=>{o.remove();done();}));
  c.append(el_('p','bdBig','건설 가속'),el_('p',null,'금자 '+t.geum+'로 지금 끝냅니다'),el_('p',null,BDEF[k].n+' Lv'+t.lv+' → Lv'+t.nx+' · 남은 '+left),el_('p',null,'가진 금자 '+fmt(ACC.geum)+' → '+fmt(ACC.geum-t.geum)),r);o.append(c);$('#sectM').append(o);}
/* 다음 Lv 효과 비교. 본문이 새 레벨 수치를 쓰는 건물부터 적는다 */
function bdEffect(k){const S=SECT.load(),lv=S.lv[k]|0;if(lv<1||lv>=BMAX)return'';
  const nx=(n)=>[lvv(k,n,lv),lvv(k,n,lv+1)].map(v=>+v.toFixed(2)).map(fmt).join(' → ');
  if(k==='quest')return'다음 Lv · 보상 ×'+lvv(k,'rew',lv).toFixed(2)+' → ×'+lvv(k,'rew',lv+1).toFixed(2);
  if(k==='bank')return'다음 Lv · 기본 은자 '+nx('gold')+'/시간';
  if(k==='train')return'다음 Lv · 경험치 '+nx('xp')+'/시간 · 숙련 ×'+(+lvv(k,'pf',lv).toFixed(3))+' → ×'+(+lvv(k,'pf',lv+1).toFixed(3))+' (배치 효과 제외)';
  if(k==='dorm'){const a=SECT.cap(),b=Math.max(dormCap(lv+1),S.capMin|0);return'다음 Lv · 정원 '+a+' → '+b+'명';}
  if(k==='inn')return'다음 Lv · 일반 모집 은자 '+fmt(Math.round(lvv('inn','cost',lv)))+' → '+fmt(Math.round(lvv('inn','cost',lv+1)))+' · 기재 '+pct(lvv('inn','r2',lv))+' → '+pct(lvv('inn','r2',lv+1))+'% · 천재 '+pct(lvv('inn','r3',lv))+' → '+pct(lvv('inn','r3',lv+1))+'% (당주 제외)';
  return'';}
function bdRender(host,k){const S=SECT.load(),lv=S.lv[k]|0;
  const head=el_('div','svHead bdHead'),l1=el_('div','svLine');
  const back=btn_('svBtn ico bdBack','‹',()=>{sectSel=null;SND.sfx('sfx_click');sectRender();});back.setAttribute('aria-label','문파로');
  const im=el_('img','bdImg');im.alt='';im.src=lv?bImg(k,tierOf(lv)):SIMG.b_empty;const nm=el_('div','svName',BDEF[k].n);nm.append(el_('small',null,lv?' Lv'+lv:' 건설 전'));
  l1.append(back,im,nm,el_('span','svSmall svRight','은자 '+fmt(ACC.gold)+' · 금자 '+fmt(ACC.geum)));head.append(l1,bdUp(k));host.append(head);
  if(k!=='main'&&lv>0)head.append(dangLine(k));
  const body=el_('div','bdBody spanel');host.append(body);const eff=bdEffect(k);if(eff)body.append(el_('p','bdEff',eff));
  if(k==='main')bodyMain(body);else if(k==='inn'){body.classList.add('rcWrap');bodyInn(body);}else if(k==='dorm')bodyDorm(body);else if(k==='train')bodyTrain(body);else if(k==='bank')bodyBank(body);else if(k==='quest')bodyQuest(body);else bodyOld(body,k);}
/* ---------- 부품 A: 카드 칸 · 후보 시트 ---------- */
const lifeTxt=q=>talents(q).map(k=>LIFE_DEF[k]).join('·');
function cardInfo(a,q){const tal=q.tal?'◆ '+TAL_DEF[q.tal].n:'',life=lifeTxt(q);
  if(a.t==='trn'){const left=pfLeft(q),B=trainBonus(q);return[left===null?'숙련 모두 S':'다음 숙련까지 '+Math.max(.1,Math.ceil(left*10-1e-6)/10)+'판',[B.f?KYO_F[B.f]+' +'+Math.round(B.fv*100)+'%':'',B.base?'기본 +'+Math.round(B.base*100)+'%':''].filter(Boolean).join(' · '),[tal,life].filter(Boolean).join(' · ')];}
  if(a.t==='wk')return[hasLife(q,'sangjae')?'일꾼 +35% (상재)':'일꾼 +10%',[tal,life].filter(Boolean).join(' · ')];
  if(a.t==='dang'){const ab=BDEF[a.b].ab,top=Object.keys(q.pf||{}).filter(id=>MUG[id]).sort((x,y)=>pfRank(q,y)-pfRank(q,x)||q.pf[y]-q.pf[x])[0];
    return[(ab?JLN[ab]+' '+abOf(q,a.b)+' · +'+Math.round(Math.min(1,abOf(q,a.b)/10)*DANG_MAX*100)+'%':''),[tal,life].filter(Boolean).join(' · '),top?MUG[top].n+' '+RANKN[pfRank(q,top)]:'숙련 없음'];}
  const f=fieldBest(q,a.f);return['오성 '+jl(q).os,[tal,life].filter(Boolean).join(' · '),f.id?KYO_F[a.f]+' '+RANKN[f.r]:KYO_F[a.f]+' 숙련 없음'];}
function cardSlot(a,label,extra,tap){const id=asgGet(a),q=id!=null&&DISC.load().list.find(q=>q.id===id),f=a.t==='kyo'&&q?SECT.load().kyo[a.b][a.i].f:null;
  const b=btn_('asgSlot'+(q&&lifeFit(q,a)?' fit':''),null,()=>{SND.sfx('sfx_click');if(tap)tap();else if(q)slotMenu(a,q);else candSheet(a);});b.dataset.slot=a.t+'-'+a.b+(a.t==='dang'?'':'-'+a.i);
  b.append(el_('small',null,label+(f?' · '+KYO_F[f]:'')));
  if(q)b.append(gradeCard({k:'q',id:q.id},'seat',72,90),el_('span',null,q.n));else b.append(el_('i',null,'+'),el_('span',null,'비어 있음'));
  for(const t of extra||[])if(t)b.append(el_('em',null,t));
  b.setAttribute('aria-label',BDEF[a.b].n+' '+label+(q?' '+q.n:' 빈 칸')+(extra||[]).map(t=>t?' · '+t:'').join(''));return b;}
const slotTitle=a=>BDEF[a.b].n+' '+(a.t==='dang'?'당주':a.t==='kyo'?'교관':a.t==='wk'?'일꾼':'수련생');
const sheetClose=()=>document.querySelectorAll('#sectM .asgSheet').forEach(e=>e.remove());
function sheetBox(title){sheetClose();const o=el_('div','asgSheet'),box=el_('div'),head=el_('div','asgHead');o.addEventListener('click',e=>{if(e.target===o)sheetClose();});
  box.setAttribute('role','dialog');box.setAttribute('aria-label',title);head.append(el_('b',null,title),btn_('svBtn','닫기',sheetClose));box.append(head);o.append(box);$('#sectM').append(o);return box;}
function slotMenu(a,q){const box=sheetBox(slotTitle(a)+' · '+q.n),r=el_('div','asgBtns');
  r.append(btn_('svBtn red','빼기',()=>{asgSet(a,null);sheetClose();sectRender();}),btn_('svBtn','바꾸기',()=>candSheet({...a,f:a.t==='kyo'?SECT.load().kyo[a.b][a.i].f:undefined})),
    btn_('svBtn','상태창',()=>{const at=sectSel;sheetClose();show('#sectM',false);mwBackTo=()=>{sectOpen();sectSel=at;sectRender();};mwSel={k:'q',id:q.id};mwOpen('st');}));box.append(r);}
function candSheet(a){if(a.t==='kyo'&&!a.f)a={...a,f:'sword'};const box=sheetBox(slotTitle(a)+' 고르기');
  if(a.t==='kyo'){const chips=el_('div','asgChips');for(const f in KYO_F){const c=btn_('svBtn'+(a.f===f?' red':''),KYO_F[f],()=>candSheet({...a,f}));c.setAttribute('aria-pressed',String(a.f===f));chips.append(c);}box.append(chips);}
  const list=el_('div','asgList');for(const q of asgRank(a)){const why=asgCan(q,a),b=btn_('asgCand'+(why?' off':'')+(lifeFit(q,a)?' fit':''),null,()=>{if(asgSet(a,q.id)){SND.sfx('sfx_reward');sheetClose();sectRender();}});b.disabled=!!why;
    const tx=el_('span','tx');tx.append(el_('b',null,q.n+' · '+APT[q.apt||'beom']+' · Lv'+q.lv));for(const t of cardInfo(a,q))if(t)tx.append(el_('small',null,t));if(why)tx.append(el_('em',null,why));
    b.append(gradeCard({k:'q',id:q.id},'sm',44,60),tx);list.append(b);}
  if(!DISC.load().list.length)list.append(el_('p','sd','제자가 없습니다. 초빙관에서 모집하세요.'));box.append(list);}
/* 건물 머리의 당주 줄 */
function dangLine(k){const q=dangQ(k),r=el_('div','svLine dangLine'),ab=BDEF[k].ab;
  r.append(el_('span','svSmall',q?'당주 '+q.n+' · '+JLN[ab]+' '+abOf(q,k):'당주 없음'),btn_('svBtn',q?'변경':'당주 정하기',()=>{asgGrpSel=DANG_GRP.findIndex(g=>g[1].includes(k));mainTab='asg';sectSel='main';SND.sfx('sfx_click');sectRender();}));return r;}
/* 주무기 바꾸기: 30일에 한 번 (창설 때 고른 것은 세지 않음) */
const WPN_CD=30*86400000;
function wpnAsk(){const S=SECT.load(),left=(S.wpnAt||0)+WPN_CD-SNOW(),box=sheetBox('주무기 변경'),r=el_('div','asgBtns');
  box.append(el_('p','sd','주무기 무공 피해 +5%, 다른 무기 무공 −3% · 30일에 한 번 바꿀 수 있습니다'));
  if(S.wpnAt&&left>0)box.append(el_('p','sd wpnLeft','다시 바꿀 수 있을 때까지 '+Math.ceil(left/86400000)+'일'));
  for(const [k,n] of WPNS){const cur=(S.wpn||null)===k,b=btn_('svBtn'+(cur?' red':''),n,()=>{if(cur||(S.wpnAt&&left>0))return;S.wpn=k;S.wpnAt=SNOW();SECT.save();sheetClose();devToast('','주무기 · '+n);sectRender();});b.setAttribute('aria-pressed',String(cur));b.disabled=!cur&&!!S.wpnAt&&left>0;r.append(b);}
  box.append(r);}
['#lzSect','#pzSect','#pzBuild'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',sectOpen);});
