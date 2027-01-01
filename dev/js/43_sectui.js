/* ---------- 2a: 문파 화면. 지금은 문파 창설 창 + 첫 무료 모집 (PLAN §4-1, 시안 S2_A7) ---------- */
const WPNS=[['sword','검'],['dagger','암기'],[null,'없음']]   // 지금 무공이 있는 무기만. 새 무기 무공이 들어오면 여기에 추가;
const FD_NAME=/^[가-힣A-Za-z0-9]{2,8}$/;
let fdName='',fdWpn=null,fdGot=null;
function fdOpen(){fdName='';fdWpn=null;fdGot=null;show('#fdM',true);fdRender();}
/* 첫 무료 모집: 천재 1(신화 특성 확정) + 일반 Lv1 확률 2. 빈 정원만큼 입문, 나머지는 무료 모집권.
   확정 천재는 정원이 차 있어도 입문(이 한 번만) */
function fdFirstRecruit(S){const D=DISC.load(),c=rcState(),n=Math.max(1,Math.min(FIRST_RC,SECT.cap()-D.list.length)),got=[];
  for(let i=0;i<n;i++){const apt=i?rcRoll(false,1,{pn:0,pp:0}):'cheon',q=rcNew(D,apt);rollDisc(q,false);if(!i){q.tal=mythTal();fitWeapon(q);}D.list.push(q);got.push(q.id);}
  S.free=(S.free|0)+FIRST_RC-n;c.f=1;return got;}
/* 창설을 한 번에 저장. 이미 창설했거나 이름이 틀리면 null */
function fdFound(name,wpn,lot){const S=SECT.load();name=String(name).trim();if(S.founded||!FD_NAME.test(name))return null;
  S.lv.main=Math.max(1,S.lv.main|0);S.lv.inn=Math.max(1,S.lv.inn|0);S.name=name;S.wpn=wpn||null;S.founded=SNOW();unlockSeen(S);sectMirror(S);
  if(lot!=null)gMapSettle(lot);
  const got=fdFirstRecruit(S);DISC.save();SECT.save();lobbyInfo();return got;}
function fdTalText(q){const t=q.tal&&TAL_DEF[q.tal];if(t&&t.r>=2)return'◆ '+t.n+(t.r===3?'(전설)':'(신화)');
  const l=talents(q);return l.length>1?l.map(k=>LIFE_DEF[k]).join('·'):l.length?'재능 · '+LIFE_DEF[l[0]]:t?'◆ '+t.n:'재능 없음';}
function fdNext(){show('#fdM',false);sectOpen();sectSel='train';sectRender();if(!DISC.head())devToast('','장문전 › 배치에서 장문인을 임명하세요');}
function fdStatus(id){show('#fdM',false);mwBackTo=()=>{show('#fdM',true);fdRender();};mwSel={k:'q',id};mwOpen('st');}
function fdRender(){const host=$('#fdBody');if(!$('#fdM').classList.contains('on'))return;host.textContent='';
  if(!fdGot){fdForm(host);return;}
  const S=SECT.load(),D=DISC.load(),qs=fdGot.map(id=>D.list.find(q=>q.id===id)).filter(Boolean),n=fdGot.length,rest=FIRST_RC-n,land=$('#stage').clientWidth>$('#stage').clientHeight;
  const sum=(n===FIRST_RC?n+'명 모두 입문':n+'명 입문')+(rest?' · '+rest+'명은 무료 모집권':'');
  host.append(el_('h2','fdTitle',S.name+(land?' · 첫 무료 모집':' 창설')));if(!land)host.append(el_('p','fdSub','첫 무료 모집 · '+sum));
  const row=el_('div','fdCards'),order=qs.length>2?[qs[1],qs[0],qs[2]]:qs;
  for(const q of order){const b=btn_('fdCard'+(q.id===fdGot[0]?' main':''),null,()=>fdStatus(q.id));b.setAttribute('aria-label',q.n+' 상태 보기');b.style.backgroundImage='url('+CARDIC[gradeOf({k:'q',id:q.id})]+')';
    const cv=el_('canvas');cv.width=120;cv.height=120;mwPortrait(cv,{k:'q',id:q.id});b.append(cv,el_('span','n',q.n),el_('span','g',APT[q.apt]),el_('span','t',fdTalText(q)));row.append(b);}
  const tr=el_('div','fdTraits');tr.append(...qs.map(q=>traitRow(q,q.n)).filter(Boolean));
  host.append(row,tr,el_('p','fdSub',land?sum+' · 카드를 누르면 상태창':'카드를 누르면 상태창이 열립니다'));
  host.append(btn_('fdGo fdNext','다음 할 일 · 연무장에 수련생 배치 ›',fdNext));}
function fdForm(host){const back=btn_('fdBack','‹',()=>show('#fdM',false));back.setAttribute('aria-label','로비로');
  const box=el_('form','fdBox');box.noValidate=true;box.append(el_('h2',null,'문파 창설'));
  const lab=el_('label',null,'문파 이름 (2~8자)'),inp=el_('input');inp.type='text';inp.maxLength=8;inp.value=fdName;inp.autocomplete='off';inp.id='fdName';lab.append(inp);
  const err=el_('p','fdErr');err.setAttribute('role','alert');inp.addEventListener('input',()=>{fdName=inp.value;err.textContent='';});
  const grid=el_('div','fdWpns');grid.setAttribute('role','radiogroup');grid.setAttribute('aria-label','주무기');
  for(const [k,n] of WPNS){const b=btn_(null,n,()=>{fdWpn=k;SND.sfx('sfx_click');grid.querySelectorAll('button').forEach(x=>x.setAttribute('aria-checked',String(x===b)));});b.setAttribute('role','radio');b.setAttribute('aria-checked',String(k===fdWpn));grid.append(b);}
  const note=el_('p','fdNote','주무기 무공 피해 +5%, 다른 무기 무공 −3%');note.append(el_('br'),document.createTextNode('30일에 한 번 바꿀 수 있습니다'));
  const go=el_('button','fdGo','강호에서 자리 고르기 ›');go.type='submit';
  box.addEventListener('submit',e=>{e.preventDefault();if(!FD_NAME.test(inp.value.trim())){err.textContent='한글·영문·숫자 2~8자로 적어 주세요';inp.focus();return;}
    inp.blur();const name=inp.value.trim();gMapChoose({name,done:l=>{if(LNET.rows.some(r=>r.lot===l))return false;const got=fdFound(name,fdWpn,l);if(!got){show('#mapM',false);show('#fdM',false);return;}
      fdGot=got;SND.sfx('sfx_construction');gwGo(...gwLot(l));setTimeout(()=>{show('#mapM',false);SND.sfx('sfx_level_up');fdRender();},1100);}});});
  box.append(lab,err,el_('div','fdLab','주무기'),grid,note,go);host.append(back,box);}
window.addEventListener('resize',()=>{if($('#fdM').classList.contains('on')&&fdGot)fdRender();});

/* ---------- 문파 전경 (시안 S2_A4) · 건물 화면 머리 (시안 S2_A5) ---------- */
const UNLOCK_TXT={bank:'은자·약초·철광석이 시간이 지나면 쌓입니다. 12시간분까지.',quest:'협행으로 특별한 보상을, 호위로 확실한 은자를 얻습니다.',lib:'비급 조각이 저절로 쌓입니다. 조각으로 무공을 연구합니다.',
  elix:'다친 제자를 치료하고 약과 영단을 만듭니다.',arm:'무기·호신구·장신구를 만들고 강화합니다.',elder:'대장로는 전투, 내전 장로는 생산과 제작, 외전 장로는 협행을 돕습니다. 전수와 벌모세수도 합니다.',
gate:'지도에 남은 산적과 마적이 쳐들어올 때 막습니다. 방어 인원을 배치하세요.',
inn:'새 제자를 모집하고 정원을 늘립니다.',train:'배치한 제자의 경험치가 시간이 지나면 오릅니다.'};
let svIv=0,svFold=false,svRedo=false;
function sectOpen(){svRes=null;{const S=SECT.load();if(S.ver===3&&!S.founded){fdOpen();return;}}if(!SOK)syncClock().then(()=>{if($('#sectM').classList.contains('on')){sectTick();sectRender();}});
  sectTick();sectSel=null;show('#sectM',true);sectRender();clearInterval(svIv);svIv=setInterval(svClock,1000);}
function sectClose(){show('#sectM',false);document.querySelectorAll('#sectM .bdAsk,#sectM .asgSheet').forEach(e=>e.remove());clearInterval(svIv);lobbyInfo();}
/* 1초 타이머 하나: 남은 시간 글자만 바꾸고, 끝난 것이 있으면 다시 그린다 */
function svClock(){if(!$('#sectM').classList.contains('on')){clearInterval(svIv);return;}let over=false;const now=SNOW();
  for(const bar of document.querySelectorAll("#svBody progress[data-start]"))bar.value=now-Number(bar.dataset.start);
  document.querySelectorAll('#svBody [data-until]').forEach(e=>{const l=(+e.dataset.until-now)/1000;if(l<=0){over=true;return;}
    if(e.dataset.procedure!=null){const cost=procedurePrice({until:+e.dataset.until});e.textContent='가속 · 금자 '+cost;e.disabled=ACC.geum<cost;return;}
    if(e.dataset.rush!=null){const g=RUSH_GEUM(l);e.textContent=g?'가속 · 금자 '+g:'무료 완료';e.disabled=ACC.geum<g;}else e.textContent=(e.dataset.pre||'')+durTxt(l);});
  document.querySelectorAll('#svBody [data-tm-q]').forEach(e=>{const l=(+e.dataset.tmQ-now)/1000;if(l<=0)over=true;else e.textContent=hms(l);});
  if(over){sectTick();sectRender();lobbyInfo();}}
const tmEl=(tag,cls,until,pre)=>{const e=el_(tag,cls,(pre||'')+durTxt((until-SNOW())/1000));e.dataset.until=until;e.dataset.pre=pre||'';return e;};
function sectRender(){if(!$('#sectM').classList.contains('on'))return;const host=$('#svBody'),keep=host.querySelector('.bdBody,.svGrid'),y=keep&&host.dataset.at===String(sectSel)?keep.scrollTop:0;
  host.dataset.at=String(sectSel);host.textContent='';if(sectSel)bdRender(host,sectSel);else svRender(host);const n=host.querySelector('.bdBody,.svGrid');if(n)n.scrollTop=y;perAsk();}
/* 진행·완료 세기. done = 끝난 것 전부(머리 글), got = 그중 「모두 받기」가 받는 것(폐관 제외), quest = 끝난 협행. 진행 = 진행 중 일 + 공사 */
function svCount(){const S=SECT.load(),D=DISC.load(),now=SNOW();let run=S.ups.length,done=0,cave=0,quest=0;
  for(const q of D.list)if(q.mis&&(q.post==='quest'||q.post==='cave')){if(now<q.mis.until)run++;else if(q.post==='quest'){done++;quest++;}}
  for(const r of qbData(S).run)if(now<r.until)run++;else{done++;quest++;}for(const c of cave2(S))if(now<c.until)run++;else{done++;cave++;}for(const r of [...pyoData(S),...(S.map?.runs||[])])if(now<r.until)run++;else done++;for(const j of [...elixData().pots,...armData(S).jobs])if(j){if(now<j.until)run++;else done++;}const m=mupOf(S).job;if(m){if(now<m.until)run++;else done++;}return{run,done,got:done-cave,quest};}
/* 「모두 받기」 버튼 조건 = svCollect 가 실제로 받는 것 */
function svCanCollect(){return svCount().got>0||estateReady();}
/* 모두 받기: 장원 · 협행 · 호위 · 연단 · 제작 (폐관은 제외). 결과는 화면 아래 카드 하나에 */
let svRes=null;
function svCollect(){sectTick();const S=SECT.load(),D=DISC.load(),now=SNOW(),out={gold:0,geum:0,frag:0,quest:0,pyo:0,elix:0,arm:0,broke:0,mail:0,fail:0,hurt:[],mat:{}};
  const bad=(o,ids)=>{if(o.ok)return;out.fail++;for(const id of ids){const q=D.list.find(q=>q.id===id);if(q&&injLeft(q)&&q.injWhy==='quest'&&!out.hurt.includes(q.n))out.hurt.push(q.n);}};
  for(const q of D.list)if(q.post==='quest'&&q.mis&&now>=q.mis.until){const r=qClaim(q);bad(r,[q.id]);out.quest++;out.gold+=r.gold;out.geum+=r.geum;out.frag+=r.frag;}
  const mat=o=>{for(const m of ['herb','ore','hy','san','mail'])if(o[m])out.mat[m]=(out.mat[m]||0)+o[m];};
  for(const r of qbData(S).run.slice()){const o=qbClaim(r);if(o){bad(o,r.qs);out.quest++;out.gold+=o.gold;out.frag+=o.frag;mat({hy:o.hy,san:o.san});}}
  for(const r of pyoData(S).slice()){const o=pyoClaim(r);if(o){out.pyo++;out.gold+=o.gold;}}
  for(const r of gMapData(S).runs.slice()){const o=gMapClaim(r);if(o&&!o.recall){bad(o,r.qs);out.map=(out.map|0)+1;out.gold+=o.gold;mat(o);}}
  if(estateReady()){const o=estateHarvest();out.gold+=o.gold;mat(o);}
  for(let i=0;i<3;i++){const b=brewClaim(i),a=armClaim(i);for(const [o,k] of [[b,'elix'],[a,'arm']])if(o){if(o.fail){out.broke++;mat(o.back);}else{out[k]++;if(o.to==='mail')out.mail++;}}}
  const up=mupClaim();
  const lines=[[out.gold&&'은자 +'+fmt(out.gold),out.geum&&'금자 +'+out.geum,out.frag&&'비급 조각 +'+out.frag,prodTxt(out.mat)].filter(Boolean).join(' · '),
    [['협행',out.quest],['호위',out.pyo],['출정',out.map],['영단',out.elix],['제작',out.arm],['제작·조제 실패',out.broke]].filter(x=>x[1]).map(x=>x[0]+' '+x[1]).join(' · '),
    up?mupTxt(up):'',
    out.mail?out.mail+'건은 행낭이 가득 차 우편으로':'',
    out.fail?'협행·출정 실패 '+out.fail+(out.hurt.length?' · 부상: '+out.hurt.join(', '):''):''].filter(Boolean);
  if(lines.length){SND.sfx('sfx_reward');svRes={got:lines,sent:null,fail:out.fail};}sectRender();lobbyInfo();return out;}
/* 모두 다시 보내기: 호위(게시판에 같은 호위가 있으면 직전 사람) → 협행 → 연단·제작(직전 투입을 재료가 있으면) */
function pyoRepeat(skip){let n=0;for(const last of (SECT.load().pyoLast||[]).slice()){const sl=pyoSlots();if(sl.used>=sl.run)break;if(!qbData().cards.some(c=>c.k===last.k))continue;
    const D=DISC.load(),free=q=>!pyoWhy(q,last.k),want=Math.min(last.qs.length,sl.team);
    const team=last.qs.map(id=>D.list.find(q=>q.id===id)).filter(q=>q&&free(q)).slice(0,want);
    if(team.length<want)team.push(...D.list.filter(q=>!team.includes(q)&&free(q)).sort((a,b)=>hasLife(b,'pyosa')-hasLife(a,'pyosa')||b.lv-a.lv).slice(0,want-team.length));
    if(!team.length){skip.push('보낼 제자 없음');continue;}
    if(pyoStart(last.k,team.map(q=>q.id)))n++;}return n;}
function elixRepeat(skip){let n=0;const E=elixData();for(let i=0;i<potN();i++){const l=E.last[i];if(E.pots[i]||!l)continue;const root=!!l.root&&bagCount('sansam')>0,why=brewBlock(i,root);if(why)skip.push(why);else if(brewStart(i,root))n++;}return n;}
function armRepeat(skip){let n=0;const A=armData();for(let i=0;i<armSlots();i++){const j=A.last[i];if(A.jobs[i]||!j)continue;const k=armKind(j);if(ARM_KIND[k].g!=null)continue;const why=armBlock(j.p,k);if(why)skip.push(why);else if(armStart(j.p,k,j.w,i))n++;}return n;}
function svCanResend(){const S=SECT.load(),sl=qbSlots(),p=pyoSlots(),E=elixData(),A=armData(S);
  return!!((S.lv.quest|0)&&sl.used<sl.run&&qbData(S).cards.some(c=>QB_DEF[c.k]&&!QB_DEF[c.k].solo))||(p.used<p.run&&(S.pyoLast||[]).some(x=>qbData(S).cards.some(c=>c.k===x.k)))||E.last.some((v,i)=>i<potN()&&v&&!E.pots[i])||A.last.some((v,i)=>i<armSlots()&&v&&!A.jobs[i]);}
function svResend(){sectTick();const skip=[],pyo=pyoRepeat(skip),quest=qbAutoSend(),elix=elixRepeat(skip),arm=armRepeat(skip);SND.sfx('sfx_click');
  const sent=[['협행',quest],['호위',pyo],['영단',elix],['제작',arm]].filter(x=>x[1]).map(x=>x[0]+' '+x[1]).join(' · ');
  const why={};for(const w of skip)why[w]=(why[w]||0)+1;const sk=skip.length?'건너뜀 '+skip.length+': '+Object.keys(why).join(' · '):'';
  if(sent||sk)svRes={got:svRes?svRes.got:null,sent:[sent||'보낸 것 없음',sk].filter(Boolean)};else devToast('','보낼 수 있는 임무·제자가 없습니다');sectRender();lobbyInfo();return quest+pyo+elix+arm;}
function svResCard(){const c=el_('div','svRes');c.setAttribute('role','status');for(const [k,t] of [['got','받음'],['sent','다시 보냄']])if(svRes[k]){c.append(el_('b',null,t));for(const l of svRes[k])c.append(el_('p',l.startsWith('협행·출정 실패')?'svBad':null,l));}
  c.append(btn_('svBtn','닫기',()=>{svRes=null;c.remove();}));return c;}
/* 전경 한 칸의 아래 줄: 공사 > 완료 > 진행 > 배치·쌓임 */
function svStat(k){const S=SECT.load(),D=DISC.load(),u=S.ups.find(u=>u.k===k),lv=S.lv[k]|0,now=SNOW();
  if(u)return tmEl('span','st tm',u.until,'⏱ ');
  if(!lv)return el_('span','st','건설 전');
  const on=D.list.filter(q=>q.post===k),tier=S.b[k]|0,dots=(n,m)=>'●'.repeat(Math.min(n,m))+'○'.repeat(Math.max(0,m-n));
  if(k==='quest'){const B=qbData(S),old=qbOld(),ends=[...B.run.map(r=>r.until),...pyoData(S).map(r=>r.until),...old.map(q=>q.mis.until)],d=ends.filter(t=>now>=t).length;if(d)return el_('span','st done','완료 '+d);
    return ends.length?tmEl('span','st tm',Math.min(...ends),'⏱ '):el_('span','st',dots(0,qbSlots().run));}
  if(k==='train'){const d=[...cave2(S).map(c=>c.until),...caveOld().map(q=>q.mis.until)].filter(t=>now>=t).length,n=caveLv()?D.list.filter(canBreak).length:0;
    return d?el_('span','st done','출관 '+d):n?el_('span','st','돌파 가능 '+n):el_('span','st',dots(S.trn.filter(x=>x!=null).length,slotsOf(k,'trn',lv)));}
  if(k==='lib'&&mupDone(S))return el_('span','st done','강화 완료');if(k==='lib')return el_('span','st',dots(studyJobs(S).length,libN(S)));
  if(k==='bank')return el_('span','st','은자 '+fmt(Math.floor(S.cash)));
  if(k==='elder')return el_('span','st',dots(eldList().length,eldN(S)));
  if(k==='gate')return gateData(S).raid?tmEl('span','st tm',S.gate.raid.until,'⚔ '):el_('span','st',dots(gateTeam().length,gateSeats()));
  if(k==='arm'){const L=armData(S).jobs.filter(Boolean).map(j=>j.until),d=L.filter(t=>now>=t).length;if(d)return el_('span','st done','완료 '+d);return L.length?tmEl('span','st tm',Math.min(...L),'⏱ '):el_('span','st',dots(0,armSlots()));}
  if(k==='inn')return el_('span','st',S.free>0?'무료 모집 '+S.free:'정원 '+D.list.length+'/'+SECT.cap());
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
/* ---------- 문파 맵 (사용자 12/31, 배경 그림은 GPT). 좌표는 그림 픽셀: [터 가운데 x, 터 앞변 y]. safe = 화면에 꼭 들어와야 하는 범위 [x0,y0,x1,y1] ---------- */
const SV_MAP={
  p:{src:'assets/1ae9e7b373bf.webp',w:1024,h:1536,safe:[62,205,962,1405],b:232,main:330,at:{main:[515,478],inn:[192,730],quest:[511,730],lib:[831,730],train:[298,983],bank:[727,983],elix:[190,1220],elder:[513,1220],arm:[833,1220],gate:[513,1402]}},
  l:{src:'assets/64d777bea303.webp',w:1536,h:1024,safe:[70,226,1466,790],b:196,gate:150,main:250,at:{main:[767,440],lib:[203,446],inn:[459,446],quest:[1080,446],train:[1337,446],bank:[254,723],elix:[598,723],arm:[958,723],elder:[1300,723],gate:[778,738]}}};
/* 아직 못 짓는 건물: 빈터에 열리는 레벨만 적는다 */
function svLock(k){const d=el_('div','svCell lock');d.dataset.k=k;d.append(el_('span','nm','🔒 '+BDEF[k].n),el_('span','st',BDEF.main.n+' Lv'+unlockLv(k)));return d;}
/* 화면을 꽉 채우되 터가 잘리지 않게 맞춘다. 세로로 긴 화면은 배경만 최대 15% 늘리고, 낮은 화면은 12%까지 눌러 맞춘 뒤 모자라면 위아래로 넘겨 본다 */
function svLayout(){const g=document.querySelector('#svBody .svMap');if(!g)return;const m=g.firstChild,W=g.clientWidth,H=g.clientHeight;if(!W||!H)return;
  const M=SV_MAP[W>H?'l':'p'],[x0,y0,x1,y1]=M.safe,sx=Math.min(Math.max(W/M.w,H/M.h),W/(x1-x0)),sy=Math.max(sx*.88,Math.min(H/(y1-y0),Math.max(sx,Math.min(H/M.h,sx*1.15))));
  const inner=Math.max(H,(y1-y0)*sy),clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),ox=clamp((W-(x0+x1)*sx)/2,Math.min(0,W-M.w*sx),Math.max(0,W-M.w*sx)),oy=clamp((inner-(y0+y1)*sy)/2,Math.min(0,inner-M.h*sy),0);
  m.style.height=inner+'px';m.style.backgroundImage='url('+M.src+')';m.style.backgroundSize=M.w*sx+'px '+M.h*sy+'px';m.style.backgroundPosition=ox+'px '+oy+'px';
  for(const c of m.children){const [x,y]=M.at[c.dataset.k],w=(M[c.dataset.k]||M.b)*sx,im=c.querySelector('img'),lock=!im;
    c.style.width=Math.max(w,72)+'px';if(im)im.style.width=im.style.height=w+'px';c.style.left=ox+x*sx-Math.max(w,72)/2+'px';c.style.top=oy+(y+(lock?-90:10))*sy-(lock?0:w)+'px';}}
window.addEventListener('resize',()=>requestAnimationFrame(svLayout));
function svRender(host){const S=SECT.load(),c=svCount(),par=BUILD_PAR(S.lv.main);
  const head=el_('div','svHead'),l1=el_('div','svLine'),act=el_('div','svAct');
  const back=btn_('svBtn ico','‹',sectClose);back.id='sClose';back.setAttribute('aria-label','로비로');
  const nm=el_('div','svName',S.name||'문파');nm.append(el_('small',null,' 명성 '+fmt(S.fame)));
  const cnt=el_('span','svSmall svRight','진행 '+c.run+' · ');cnt.append(el_('b',null,'완료 '+c.done));l1.append(back,nm,cnt);
  const all=btn_('svBtn red','모두 받기',svCollect);all.id='svAll';all.disabled=!svCanCollect();
  const again=btn_('svBtn','모두 다시 보내기',svResend);again.id='svAgain';again.disabled=!svCanResend();
  const wmap=btn_('svBtn','강호 지도',()=>{sectClose();gMapOpen();});wmap.id='svMapB';act.append(all,again,wmap);head.append(l1,act);host.append(head);
  const grid=el_('div','svGrid svMap'),map=el_('div','svLand');for(const k of BKEYS)map.append(bShown(k)?svCell(k):svLock(k));grid.append(map);
  host.append(grid);if(svRes)host.append(svResCard());
  const foot=el_('div','svFoot');
  if(!S.ups.length){const b=btn_(null,'공사 없음 · 동시 '+par+'곳',()=>{sectSel='main';sectRender();});foot.append(b);}
  else{foot.append(btn_(null,'공사 '+S.ups.length+'/'+par+'곳 '+(svFold?'▸':'▾'),()=>{svFold=!svFold;sectRender();}));
    if(!svFold)for(const u of S.ups){const r=btn_('svJob',null,()=>{sectSel=u.k;sectRender();});r.append(el_('span',null,BDEF[u.k].n+' Lv'+u.to+' '+((S.lv[u.k]|0)?'승급':'건설')+' 중'),tmEl('b',null,u.until,'⏱ '));foot.append(r);}}
  host.append(foot);
  svLayout();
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
/* 폐관·협행 즉시 완료 단추와 확인 창. svClock 이 금자 값을 1초마다 다시 쓴다 */
function rushBtn(o,name,note,host=$('#sectM'),redraw=sectRender){const g=rushCost(o),b=btn_('svBtn red rush wkRush',g?'가속 · 금자 '+g:'무료 완료',()=>{
    const g=rushCost(o),done=()=>{if(!workRush(o)){redraw();return;}SND.sfx('sfx_level_up');redraw();lobbyInfo();};if(SNOW()>=o.until){redraw();return;}if(!g){done();return;}if(ACC.geum<g)return;
    const d=dlgBox(host,'바로 완료');d.c.append(el_('p',null,name),el_('p',null,'금자 '+g+'로 지금 끝냅니다 · 남은 '+durTxt((o.until-SNOW())/1000)),el_('p','dlgSmall',note),el_('p','dlgSmall','가진 금자 '+fmt(ACC.geum)+' → '+fmt(ACC.geum-g)));
    d.btns(btn_('sbtn sub','취소',d.close),btn_('sbtn gold','금자 '+g+' · 끝내기',()=>{d.close();done();}));});
  b.dataset.until=o.until;b.dataset.rush='1';b.disabled=ACC.geum<g;return b;}
/* 다음 Lv 효과 비교. 본문이 새 레벨 수치를 쓰는 건물부터 적는다 */
const craftNext=lv=>' · 실패 '+[lv,lv+1].map(v=>+(lvv('craft','fail',v)*100).toFixed(1)+'%').join(' → ');
function bdEffect(k){const S=SECT.load(),lv=S.lv[k]|0;if(lv<1||lv>=BMAX)return'';
  const nx=(n)=>[lvv(k,n,lv),lvv(k,n,lv+1)].map(v=>+v.toFixed(2)).map(fmt).join(' → ');
  if(k==='quest')return'다음 Lv · 보상 ×'+lvv(k,'rew',lv).toFixed(2)+' → ×'+lvv(k,'rew',lv+1).toFixed(2);
  if(k==='elder')return'다음 Lv · 장로 보너스 기본 +'+[lv,lv+1].map(v=>+(v*.2).toFixed(1)+'%').join(' → +')+(slotsOf(k,'seat',lv+1)>slotsOf(k,'seat',lv)?' · '+ELD_SEAT[slotsOf(k,'seat',lv)].n+' 자리 열림':'');
  if(k==='gate')return'다음 Lv · 막을 확률 +'+Math.round(lv*GATE.lv*100)+'%p → +'+Math.round((lv+1)*GATE.lv*100)+'%p'+(slotsOf(k,'seat',lv+1)>slotsOf(k,'seat',lv)?' · 방어 인원 '+slotsOf(k,'seat',lv+1)+'명':'');
  if(k==='arm')return'다음 Lv · 강화 상한 +'+armCap(lv)+' → +'+armCap(lv+1)+' · 제작 시간 −'+[lv,lv+1].map(v=>Math.round(lvv(k,'cut',v)*100)+'%').join(' → −')+craftNext(lv);
  if(k==='elix')return'다음 Lv · 조제 시간 −'+[lv,lv+1].map(v=>Math.round(lvv(k,'cut',v)*100)+'%').join(' → −')+craftNext(lv);
  if(k==='lib')return'다음 Lv · 기본 조각 '+[lv,lv+1].map(v=>+(lvv(k,'frag',v)*slotsOf(k,'job',v)).toFixed(2)).join(' → ')+'개/시간';
  if(k==='bank'){const up=(w,m)=>MAT_N[m]+' '+[lv,lv+1].map(v=>+lvv(w,m,v).toFixed(2)).join(' → '),op=WORKS.find(w=>WORK[w].open===lv+1);
    return'다음 Lv · 시간당 기본 은자 '+nx('gold')+(workLv('herb')?' · '+up('herb','herb'):'')+(workLv('mine')?' · '+up('mine','ore')+' · '+up('mine','hy'):'')+(op?' · '+WORK[op].n+' 생산 열림':'');}
  if(k==='train')return'다음 Lv · 경험치 '+nx('xp')+'/시간 · 숙련 ×'+(+lvv(k,'pf',lv).toFixed(3))+' → ×'+(+lvv(k,'pf',lv+1).toFixed(3))+' (배치 효과 제외)'+(lv+1===CAVE_OPEN?' · 돌파·폐관 열림':'');
  if(k==='inn')return'다음 Lv · 정원 '+SECT.cap()+' → '+Math.max(dormCap(lv+1),S.capMin|0)+'명 · 일반 모집 은자 '+fmt(Math.round(lvv('inn','cost',lv)))+' → '+fmt(Math.round(lvv('inn','cost',lv+1)))+' · 기재 '+pct(lvv('inn','r2',lv))+' → '+pct(lvv('inn','r2',lv+1))+'% · 천재 '+pct(lvv('inn','r3',lv))+' → '+pct(lvv('inn','r3',lv+1))+'%'+(GH_DEV?' (당주 제외) · 금자 천고기재 '+DEV_GODK+'% (테스트 서버)':' · 금자 천고기재 '+pct2(rcGodkBase(lv))+' → '+pct2(rcGodkBase(lv+1))+'% (당주 제외)');
  return'';}
function bdRender(host,k){svRes=null;const S=SECT.load(),lv=S.lv[k]|0;
  const head=el_('div','svHead bdHead'),l1=el_('div','svLine');
  const back=btn_('svBtn ico bdBack','‹',()=>{sectSel=null;SND.sfx('sfx_click');sectRender();});back.setAttribute('aria-label','문파로');
  const im=el_('img','bdImg');im.alt='';im.src=lv?bImg(k,tierOf(lv)):SIMG.b_empty;const nm=el_('div','svName',BDEF[k].n);nm.append(el_('small',null,lv?' Lv'+lv:' 건설 전'));
  l1.append(back,im,nm,el_('span','svSmall svRight','은자 '+fmt(ACC.gold)+' · 금자 '+fmt(ACC.geum)));head.append(l1,bdUp(k));host.append(head);
  const body=el_('div','bdBody spanel');host.append(body);const eff=bdEffect(k);if(eff)body.append(el_('p','bdEff',eff));
  if(lv===0){body.append(el_('p','sd',UNLOCK_TXT[k]||'건설 후 이용할 수 있습니다.'));return;}
  if(k!=='main'){
    if(DANG_B.includes(k))body.append(dangLine(k));
    const view=buildingTabs(body,k);
    return buildingContent(body,k,lv,view);
  }
  buildingContent(body,k,lv);
}
function buildingContent(body,k,lv,view){
  if(k==='main')bodyMain(body);else if(k==='inn'){if(view==='cap')bodyDorm(body);else{body.classList.add('rcWrap');bodyInn(body);}}else if(k==='train'){if(view==='train')bodyTrain(body);else bodyCave(body);}else if(k==='bank')bodyEstate(body);else if(k==='quest')bodyQuest(body);else if(k==='elix')bodyElix(body);else if(k==='lib')bodyLib(body);else if(k==='arm')bodyArm(body);else if(k==='elder')bodyElder(body);else if(k==='gate')bodyGate(body);else bodyOld(body,k);}
/* ---------- 부품 A: 카드 칸 · 후보 시트 ---------- */
/* 장문인 재능으로 적용 중인 장문전 효과 */
const headBonusText=q=>[hasLife(q,'geonchuk')?'공사 시간 −'+BUILD_CUT*100+'%':'',hasLife(q,'gyeongse')?'생산 +'+GYE_UP*100+'%':''].filter(Boolean).join(' · ');
const lifeTxt=q=>talents(q).map(k=>LIFE_DEF[k]).join('·');
function cardInfo(a,q){
  if(a.t==='trn'){const left=pfLeft(q),B=trainBonus(q);return[left===null?'숙련 모두 S':'다음 숙련까지 '+Math.max(.1,Math.ceil(left*10-1e-6)/10)+'판',teachTxt(B)];}
  if(a.t==='elder')return['Lv'+q.lv+' · '+realm(q)[1],eldInfo(q,a.i)];
  if(a.t==='wk')return[wkText(a.b,q)];
  if(a.b==='bank')return[chiefAb('bank').map(x=>JLN[x]+' '+jl(q)[x]).join(' · '),'효율 '+openWorks().map(w=>WORK[w].n+' +'+Math.round(officerEff(q,w)*100)+'%').join(' · ')];
  const top=Object.keys(q.pf||{}).filter(id=>MUG[id]).sort((x,y)=>pfRank(q,y)-pfRank(q,x)||q.pf[y]-q.pf[x])[0];
  return[JLN[BDEF[a.b].ab]+' '+abOf(q,a.b)+' · 효율 +'+Math.round(officerEff(q,a.b)*100)+'%'+(a.b==='lib'&&hasLife(q,'hakjae')?' · 조각 +'+HAK_UP*100+'%':'')+(a.b==='train'?' · 심성 '+jl(q).ss+' · 체질 '+jl(q).ch:''),a.b==='train'?top?MUG[top].n+' '+RANKN[pfRank(q,top)]:'숙련 없음':''];}
function cardSlot(a,label,extra,tap){const id=asgGet(a),q=id!=null&&DISC.load().list.find(q=>q.id===id);
  const b=btn_('asgSlot'+(q&&lifeFit(q,a)?' fit':''),null,()=>{SND.sfx('sfx_click');if(tap)tap();else if(q)slotMenu(a,q);else candSheet(a);});b.dataset.slot=a.t+'-'+a.b+(a.t==='dang'?'':'-'+a.i);
  b.append(el_('small',null,label));
  if(q)b.append(gradeCard({k:'q',id:q.id},'seat',72,90),el_('span',null,q.n));else b.append(el_('i',null,'+'),el_('span',null,'비어 있음'));
  for(const t of extra||[])if(t)b.append(el_('em',null,t));if(q&&lifeFit(q,a))b.append(el_('em','fitTag','재능 적합'));
  b.setAttribute('aria-label',BDEF[homeB(a.b)].n+' '+(a.t==='wk'?WORK[a.b].n+' ':'')+label+(q?' '+q.n:' 빈 칸')+(extra||[]).map(t=>t?' · '+t:'').join(''));return b;}
const slotTitle=a=>BDEF[homeB(a.b)].n+' '+(a.t==='dang'?'당주':a.t==='wk'?WORK[a.b].n+' 일꾼':a.t==='elder'?ELD_SEAT[a.i].n:'수련생');
/* 임명 판은 문파(#sectM)와 문원(#mwM) 두 곳에서 열린다 */
const inMw=()=>$('#mwM').classList.contains('on'),asgHost=()=>inMw()?$('#mwM'):gMapOn()?$('#mapM'):$('#sectM'),asgRefresh=()=>{if(inMw()){mwRender();lobbyInfo();}else sectRender();};
const sheetClose=()=>document.querySelectorAll('#sectM .asgSheet,#mwM .asgSheet,#mapM .asgSheet').forEach(e=>e.remove());
function sheetBox(title){sheetClose();const o=el_('div','asgSheet'),box=el_('div'),head=el_('div','asgHead');o.addEventListener('click',e=>{if(e.target===o)sheetClose();});
  box.setAttribute('role','dialog');box.setAttribute('aria-label',title);head.append(el_('b',null,title),btn_('svBtn','닫기',sheetClose));box.append(head);o.append(box);asgHost().append(o);return box;}
function slotMenu(a,q){const box=sheetBox(slotTitle(a)+' · '+q.n),r=el_('div','asgBtns');
  const off=()=>{asgSet(a,null);sheetClose();asgRefresh();};
  r.append(btn_('svBtn red',a.t==='elder'?'해임':'빼기',()=>a.t==='elder'?eldConfirm(asgHost(),q,off):off()),btn_('svBtn','바꾸기',()=>candSheet(a)),
    btn_('svBtn','상태창',()=>{const at=sectSel;sheetClose();if(inMw()){mwSel={k:'q',id:q.id};mwTab='st';mwRender();return;}show('#sectM',false);mwBackTo=()=>{sectOpen();sectSel=at;sectRender();};mwSel={k:'q',id:q.id};mwOpen('st');}));const tr=traitRow(q);if(tr)box.append(tr);box.append(r);}
function candSheet(a){const box=sheetBox(slotTitle(a)+' 고르기');
  const list=el_('div','asgList');for(const q of asgRank(a)){const why=asgCan(q,a),b=btn_('asgCand'+(why?' off':'')+(lifeFit(q,a)?' fit':''),null,()=>{const go=()=>{if(asgSet(a,q.id)){SND.sfx('sfx_reward');sheetClose();asgRefresh();}},cur=a.t==='elder'&&asgGet(a);if(cur!=null&&cur!==false&&cur!==q.id)eldConfirm(asgHost(),DISC.load().list.find(x=>x.id===cur),go);else go();});b.disabled=!!why;
    const tx=el_('span','tx');tx.append(el_('b',null,q.n+' · '+APT[q.apt||'beom']+' · Lv'+q.lv));for(const t of cardInfo(a,q))if(t)tx.append(el_('small',null,t));if(why)tx.append(el_('em',null,why));
    b.append(gradeCard({k:'q',id:q.id},'sm',44,60),tx);list.append(withTraits(b,q));}
  if(!DISC.load().list.length)list.append(el_('p','sd','제자가 없습니다. 객잔에서 모집하세요.'));box.append(list);}
/* 건물 화면의 당주 줄. 당주는 장문전·문원 「임명」에서만 바꾼다 */
function dangLine(k){const q=dangQ(k),r=el_('div','dangLine');
  r.append(el_('span','bdStat','당주 '+(q?q.n:'없음')+' · 운영 '+(k==='bank'?openWorks():[k]).map(w=>(k==='bank'?WORK[w].n+' ':'')+'+'+pct((dangEff(w)+mentorBonus(w))*100)+'%').join(' · ')),
    btn_('svBtn','장문전에서 임명',()=>{sectSel='main';mainTab='staff';SND.sfx('sfx_click');sectRender();}));return r;}
const BUILD_VIEWS={
  train:[['train','수련'],['brk','돌파'],['cave','폐관']],inn:[['inn','모집'],['cap','정원']],
  lib:[['study','연구'],['upgrade','강화']],
  elix:[['heal','치료'],['make','제약'],['brew','영단']],arm:[['make','제작'],['enh','강화']],
  quest:[['quest','임무']],
  elder:[['transfer','전수'],['wash','벌모세수']]
};
const buildingView={};
function buildingTabs(body,k){
  const items=[...(BUILD_VIEWS[k]||[['prod','생산 현황']])];
  const current=buildingView[k]||items[0][0];
  if(items.length===1)return current;
  const tabs=el_('div','mbTabs buildingTabs');
  tabs.style.gridTemplateColumns='repeat('+items.length+',minmax(0,1fr))';
  for(const [id,label] of items){
    const b=btn_('svBtn'+(current===id?' red':''),label,()=>{
      if(buildingView[k]===id||b.getAttribute('aria-pressed')==='true')return;
      buildingView[k]=id;body.scrollTop=0;
      for(const tab of tabs.children){
        tab.classList.toggle('red',tab===b);
        tab.setAttribute('aria-pressed',String(tab===b));
      }
      while(tabs.nextSibling)tabs.nextSibling.remove();
      body.classList.remove('rcWrap');
      buildingContent(body,k,SECT.load().lv[k],id);
    });
    b.dataset.view=id;b.setAttribute('aria-pressed',String(current===id));
    tabs.append(b);
  }
  body.append(tabs);
  return current;
}
/* 주무기 바꾸기: 30일에 한 번 (창설 때 고른 것은 세지 않음) */
const WPN_CD=30*86400000;
function wpnAsk(){const S=SECT.load(),left=(S.wpnAt||0)+WPN_CD-SNOW(),box=sheetBox('주무기 변경'),r=el_('div','asgBtns');
  box.append(el_('p','sd','주무기 무공 피해 +5%, 다른 무기 무공 −3% · 30일에 한 번 바꿀 수 있습니다'));
  if(S.wpnAt&&left>0)box.append(el_('p','sd wpnLeft','다시 바꿀 수 있을 때까지 '+Math.ceil(left/86400000)+'일'));
  for(const [k,n] of WPNS){const cur=(S.wpn||null)===k,b=btn_('svBtn'+(cur?' red':''),n,()=>{if(cur||(S.wpnAt&&left>0))return;S.wpn=k;S.wpnAt=SNOW();SECT.save();sheetClose();devToast('','주무기 · '+n);sectRender();});b.setAttribute('aria-pressed',String(cur));b.disabled=!cur&&!!S.wpnAt&&left>0;r.append(b);}
  box.append(r);}
['#lzSect','#pzSect','#pzBuild'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',sectOpen);});
