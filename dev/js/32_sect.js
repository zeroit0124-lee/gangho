/* ---------- 문파 (건물 · 제자 배치) ---------- */
/* 서버 시계: 휴대폰 시계를 바꿔도 건설·생산이 빨라지지 않게 서버 시간 기준으로 계산 */
let SOFF=+(store.get('gh-soff')||0)||0,SOK=false;
const SNOW=()=>Date.now()+SOFF;
function syncClock(){if(!SB_ON)return Promise.resolve();const t0=Date.now();return ghRpc('gh_now',{}).then(v=>{const t1=Date.now();SOFF=Math.round(+v-(t0+t1)/2);SOK=true;try{localStorage.setItem('gh-soff',String(SOFF));}catch(_){}}).catch(()=>{});}
syncClock();setInterval(syncClock,300000);
const SIMG={"b_lib1": "assets/a6df402d0639.webp", "b_lib2": "assets/988bc8b7e6e4.webp", "b_lib3": "assets/3b5b64201545.webp", "b_main1": "assets/927613888840.webp", "b_main2": "assets/5d61d02d7961.webp", "b_main3": "assets/124591e05c3f.webp", "b_train1": "assets/d88e23bc7b3c.webp", "b_train2": "assets/cea523646cd8.webp", "b_train3": "assets/4b0c8e927181.webp", "m_sectL": "assets/9f0dec9dcd79.webp", "sect_bg": "assets/7b9f32ebdc4e.webp", "b_elix1": "assets/f48668a644d2.webp", "b_elix2": "assets/02729a8d4ffd.webp", "b_elix3": "assets/dd0c41f6f87b.webp", "b_arm1": "assets/d5ae50b8bdd6.webp", "b_arm2": "assets/b39e3301e00c.webp", "b_arm3": "assets/ec27cd1cac93.webp", "b_scaf": "assets/d0f2d72f1238.webp", "b_empty": "assets/1752d798b4df.webp", "b_lock": "assets/45783be53147.webp", "b_inn1": "assets/e586d2897a45.webp", "b_inn2": "assets/528cc473c5b6.webp", "b_inn3": "assets/d88e6565badb.webp", "b_dorm1": "assets/0f80677b736e.webp", "b_dorm2": "assets/af66633e4fdd.webp", "b_dorm3": "assets/9f8659d80991.webp", "b_bank1": "assets/a79e5aea7e96.webp", "b_bank2": "assets/444e723c631c.webp", "b_bank3": "assets/7c8fecedb97b.webp", "fr0": "assets/d8a2ca73efd0.webp", "fr1": "assets/f943ec52d191.webp", "fr2": "assets/5b3fec9d7b15.webp", "fr3": "assets/227e95405a50.webp", "fr4": "assets/e80ee80c7dd8.webp", "ic_sj": "assets/82c04ffbb2bb.webp", "ic_bd": "assets/6b676b2f229b.webp", "ic_tn": "assets/34fd2cac3498.webp", "ic_ny": "assets/105f2dc993c1.webp", "ic_cj": "assets/2193600d8015.webp", "ic_mh": "assets/37234f364d76.webp", "ic_py": "assets/e017e0d2893a.webp", "ic_gj": "assets/2adc84589f85.webp", "ic_nj": "assets/c567ac06a250.webp", "ic_hy": "assets/457df9e34cbe.webp", "ic_hw": "assets/1f6e7cd236dd.webp", "ic_tc": "assets/f819a2965220.webp", "fx_mh": "assets/17a181044799.webp", "fx_py": "assets/7fc3021c7e6f.webp", "fx_ny": "assets/c8d9f1560384.webp", "fx_gj": "assets/cab6c82e5150.webp", "fx_nj": "assets/60f9d1f94b18.webp", "fx_hy": "assets/fd864e7ca318.webp", "b_quest1": "assets/2af5576cc517.webp", "b_quest2": "assets/310cd330e86d.webp", "b_quest3": "assets/6a607cb8fd2f.webp", "b_cave1": "assets/6a5acf739501.webp", "b_cave2": "assets/208670431917.webp", "b_cave3": "assets/26ab9a4bf625.webp", "fx_slash": "assets/fbdc1c751e5a.webp", "fx_dagger": "assets/4abce121461a.webp", "fx_after": "assets/2880a99dd9b0.webp", "fx_bleed": "assets/b03d2975b127.webp", "fx_impact": "assets/d0c5eaff8552.webp"};
const BLD={main:{n:'본전',max:3,cost:[0,0,10000,60000],geum:[0,0,0,5],time:[0,0,300,1800],d:'문파의 중심입니다. 본전 레벨이 곧 다른 건물의 최대 레벨입니다. 본전 Lv2 → 모든 건물 Lv2까지, 본전 Lv3 → Lv3까지 올릴 수 있습니다.'},
  lib:{n:'장경각',max:3,cost:[0,3000,15000,60000],time:[0,60,900,3600],slots:[0,1,2,3],d:'배치한 제자가 무공 비급 조각을 연구합니다. 조각을 모으면 여기서 무공을 해방합니다.'},
  train:{n:'연무장',max:3,cost:[0,2000,12000,50000],time:[0,60,900,3600],slots:[0,1,2,3],d:'배치한 제자들의 경험치가 시간이 지나면 오릅니다. 제자 레벨이 오르면 내공 한도와 공격력이 오릅니다.'},
  inn:{n:'객잔',max:3,cost:[0,2000,10000,40000],time:[0,60,600,2400],d:'새 제자를 모집합니다. 레벨이 오르면 모집 비용이 줄어듭니다.'},
  dorm:{n:'숙소',max:3,cost:[0,2000,10000,40000],time:[0,60,600,2400],d:'거느릴 수 있는 제자 수가 숙소 레벨에 따라 늘어납니다.'},
  quest:{n:'협행',max:3,cost:[0,4000,20000,80000],time:[0,120,1200,3600],d:'제자를 강호로 보내 임무를 맡깁니다. 은자를 크게 벌어 오고, 어려운 임무는 금자·비급 조각도 가져옵니다. 협행 중인 제자는 출전할 수 없습니다.'},
  cave:{n:'수련동',max:3,cost:[0,5000,25000,100000],time:[0,120,1200,3600],slots:[0,1,2,3],d:'제자가 폐관수련에 들어가 깨달음을 얻습니다. 깨달음으로 근골(체질)·내공(장착 한도)·오성(공격력)을 영구히 올립니다. 수련 중인 제자는 출전할 수 없습니다.'},
  bank:{n:'전장',max:3,cost:[0,3000,15000,60000],time:[0,60,900,3600],d:'시간마다 은자가 쌓입니다. 눌러서 수령하세요. (최대 12시간분까지 보관)'}};
const PLOTS=[[230,275,700,495],[58,605,268,725],[373,680,572,795],[665,605,882,725],[56,838,272,968],[370,858,580,992],[667,833,887,962],[45,1080,287,1238],[370,1113,597,1268],[658,1078,907,1237]];
const PLOTB=['main','lib','inn','train','bank','dorm','elix','arm','quest','cave'];
const QUESTS=[{id:'bandit',n:'산적 소탕',dur:1800,need:1,gold:700,bl:1},{id:'escort',n:'표국 호위',dur:7200,need:5,gold:3000,bl:2},{id:'cult',n:'마교 잠입',dur:28800,need:12,gold:11000,bl:3,rare:1}];
const CAVE=[{h:4,pt:1},{h:8,pt:2},{h:12,pt:3}],CAVEM=[1,1,.85,.7],STMAX={hp:3,ng:5,wu:10},BUSY=['quest','cave'];
const qRate=(q,Q)=>Math.max(.25,Math.min(.98,.6+.06*(q.lv-Q.need)));const BANKR=[0,300,800,2000];
const TRAIN_PF=[0,1,1.25,1.5],CAVE_XPH=200,QUEST_XPH=400,TRAINR=[0,300,450,600],LIBR=[0,.25,.35,.5],RECRUIT=[0,1000,800,600],DMAXLV=30;
const DNAMES=['청풍','운학','백리','소연','진무','한설','월영','태호','서린','무진','청아','혜운','도경','하린','석현','유월'];
const dneed=l=>Math.floor(120*Math.pow(l,1.5));
const DCAP_BASE=10;   // 기본 제자 정원(숙소 Lv당 +2). 정원은 저장하지 않고 늘 계산
var SECT={d:null,load(){if(this.d)return this.d;let d=null;try{d=JSON.parse(store.get('gh-sect2')||'null');}catch(_){}d=d||{};d.b=Object.assign({main:1,lib:0,train:0,inn:0,dorm:0,bank:0,quest:0,cave:0},d.b||{});d.cash=d.cash||0;d.up=d.up||null;d.t=d.t||SNOW();d.rt=d.rt||'';d.rp=d.rp||0;this.d=d;return d;},
  save(){store.set('gh-sect2',JSON.stringify(this.d));},cap(){return DCAP_BASE+2*(this.load().b.dorm|0);}};
function discGain(q,ex){q.exp+=ex;let up=0;while(q.lv<DMAXLV&&q.exp>=dneed(q.lv)){q.exp-=dneed(q.lv);q.lv++;up++;}if(q.lv>=DMAXLV)q.exp=0;return up;}
const libTargets=()=>['nj','hy','moon','mist','tjh','tdg'].filter(k=>!DISC.own(k));
function sectTick(){const S=SECT.load(),D=DISC.load(),now=SNOW();let done=null;
  if(S.up&&now>=S.up.until){S.b[S.up.k]=(S.b[S.up.k]|0)+1;done=S.up.k;S.up=null;}
  const hr=Math.max(0,Math.min(now-S.t,48*3600000))/3600000;S.t=Math.max(S.t,now);if(now<S.t-60000)S.t=now;
  if(hr>0&&S.b.bank){const br=BANKR[S.b.bank];S.cash=Math.min(br*12,S.cash+br*hr);}
  if(hr>0){const tr=TRAINR[S.b.train|0];for(const q of D.list)if(q.post==='train'&&tr){discGain(q,tr*hr);pfAdd(q,TRAIN_PF[S.b.train|0]/12*hr);}
    const nl=D.list.filter(q=>q.post==='lib').length,lr=LIBR[S.b.lib|0];if(nl&&lr){const ts=libTargets();if(!ts.includes(S.rt))S.rt=ts[0]||'';if(S.rt){S.rp+=nl*lr*hr;while(S.rp>=1){S.rp-=1;const m=MUG[S.rt];if(m.ref){const L=MG.load();L.frag[m.ref]=(L.frag[m.ref]|0)+1;MG.save();}else D.frag[S.rt]=(D.frag[S.rt]|0)+1;}}}}
  for(const q of D.list){if(q.post&&!BUSY.includes(q.post)&&!(BLD[q.post].slots&&BLD[q.post].slots[S.b[q.post]|0]))q.post=null;}
  SECT.save();DISC.save();if(done)devToast('',BLD[done].n+' 공사 완료! Lv '+S.b[done]);return done;}
let sectSel=null,sectIv=0;
/* 첫 객잔 건설은 무료(객잔은 Lv0 으로 돌아가지 않으므로 한 번뿐) */
const bCost=(k,nx)=>k==='inn'&&nx===1?0:BLD[k].cost[nx];
/* 결과 화면의 「다음 목표」 한 줄. 먼저 sectTick() 으로 판 중에 끝난 공사를 반영한다.
   순서: 첫 모집 무료 → 공사 중 → 객잔 무료 건설 → 정원이 찼으면 숙소 → 가장 싼 건설·모집 */
function nextGoal(){if(!sectFounded())return'';sectTick();const S=SECT.load(),D=DISC.load(),inn=S.b.inn|0;
  if(inn&&rcFree())return'다음 목표 · 객잔의 첫 모집이 무료입니다';
  if(S.up)return BLD[S.up.k].n+' 공사 중 · 남은 시간 '+hms((S.up.until-SNOW())/1000);
  if(!inn)return'다음 목표 · 문파에서 객잔을 무료로 지을 수 있습니다';
  const can=k=>{const lv=S.b[k]|0,nx=lv+1;return lv<BLD[k].max&&(k==='main'||nx<=(S.b.main|0))&&((BLD[k].geum||[])[nx]||0)<=ACC.geum;},goal=k=>{const lv=S.b[k]|0;return[bCost(k,lv+1),BLD[k].n+(lv?' 승급':' 건설')];};
  const full=D.list.length>=SECT.cap();let G;
  if(full&&can('dorm'))G=[goal('dorm')];
  else{G=Object.keys(BLD).filter(can).map(goal);const w=rcBlock(false);if(!w||w==='은자 부족')G.push([RECRUIT[inn],'객잔 모집']);}   // 버튼과 같은 조건(정원·하루 횟수)
  if(!G.length)return'';const [c,n]=G.sort((a,b)=>a[0]-b[0])[0];
  return c>ACC.gold?'다음 목표까지 은자 '+fmt(c-ACC.gold)+' · '+n:'지금 「'+n+'」을(를) 할 수 있습니다';}
const hms=s=>{s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0');};
function bImg(k,lv){return SIMG['b_'+k+Math.max(1,lv)]||SIMG.b_lock;}
for(const k in MUG)if(SIMG['ic_'+k])SKI['mg_'+k]=SIMG['ic_'+k];
function sectRender(){const S=SECT.load(),D=DISC.load();$('#sRes').innerHTML='은자 <b>'+fmt(ACC.gold)+'</b> · 금자 <b>'+fmt(ACC.geum)+'</b> · 제자 <b>'+D.list.length+'/'+SECT.cap()+'</b>';
  const W=941,H=1672,box=$('#splots');box.textContent='';const mr=$('#smap').getBoundingClientRect(),sc=Math.min(mr.width/W,mr.height/H),ox=(mr.width-W*sc)/2,oy=(mr.height-H*sc)/2;
  PLOTS.forEach((r,pi)=>{const k=PLOTB[pi],el=document.createElement('div');el.className='splot';el.style.left=(ox+r[0]*sc)+'px';el.style.top=(oy+r[1]*sc)+'px';el.style.width=((r[2]-r[0])*sc)+'px';el.style.height=((r[3]-r[1])*sc)+'px';
    if(pi===0)el.classList.add('big');const lv=k&&BLD[k]?S.b[k]|0:0,building=S.up&&S.up.k===k;
    if(!k||!BLD[k]){el.classList.add(k?'soon':'lock');const im=document.createElement('img');im.className='bi';im.src=k?SIMG['b_'+k+'1']:SIMG.b_lock;el.append(im);const bl=document.createElement('span');bl.className='bl';bl.textContent=k==='elix'?'단약방 · 준비 중':k==='arm'?'병기방 · 준비 중':'미개척지';el.append(bl);el.addEventListener('click',()=>devToast('',(k==='elix'?'단약방':k==='arm'?'병기방':'새 건물')+'은 다음 업데이트에서 열립니다'));box.append(el);return;}
    if(BLD[k].tmp)el.classList.add('tmp');
    if(building||lv>0){const im=document.createElement('img');im.className='bi';im.src=building&&lv===0?SIMG.b_scaf:bImg(k,lv);el.append(im);}else el.classList.add('empty');
    if(!lv&&!building){const pl=document.createElement('span');pl.className='plus';pl.textContent='+ '+BLD[k].n+' 건설';el.append(pl);}
    const bl=document.createElement('span');bl.className='bl'+(building?' tm':'');const n=D.list.filter(q=>q.post===k).length;
    const dn=(k==='quest'||k==='cave')&&D.list.some(q=>q.post===k&&q.mis&&SNOW()>=q.mis.until);bl.innerHTML=dn&&!building?'✨ '+BLD[k].n+' 완료!':k==='bank'&&lv&&!building&&S.cash>=1?'💰 '+fmt(Math.floor(S.cash)):building?'🔨 <span data-tm>'+hms((S.up.until-SNOW())/1000)+'</span>':BLD[k].n+(lv?'<small>Lv'+lv+(n?' · 제자 '+n:'')+'</small>':'');if(lv||building)el.append(bl);
    if(sectSel===k)el.classList.add('sel');el.addEventListener('click',()=>{sectSel=k;SND.sfx('sfx_click');sectRender();});box.append(el);});
  sectPanel();}
function sectPanel(){const P_=$('#spanel'),k=sectSel;if(!k){P_.classList.remove('on');return;}P_.classList.add('on');P_.textContent='';
  const S=SECT.load(),D=DISC.load(),B=BLD[k],lv=S.b[k]|0;const add=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;P_.append(e);return e;};
  const x=add('button','sclose','✕');x.addEventListener('click',()=>{sectSel=null;sectRender();});
  add('h3','',B.n+'<small>Lv '+lv+' / '+B.max+(B.tmp?' · 임시 그림':'')+'</small>');add('p','sd',B.d);
  // 공사
  if(S.up&&S.up.k===k){const left=(S.up.until-SNOW())/1000,g=Math.max(1,Math.ceil(left/600));const r=add('div','srow','<b>공사 중 · 남은 시간 <span data-tm>'+hms(left)+'</span></b>');const bt=document.createElement('button');bt.className='sbtn gold';bt.textContent='즉시 완료 · 금자 '+g;bt.disabled=ACC.geum<g;bt.addEventListener('click',()=>{if(ACC.geum<g)return;store.set('gh-geum',String(ACC.geum-g));S.up.until=SNOW()-1;SECT.save();sectTick();SND.sfx('sfx_level_up');sectRender();lobbyInfo();});r.append(bt);}
  else if(lv<B.max){const nx=lv+1,c=bCost(k,nx),gz=(B.geum||[])[nx]||0,t=B.time[nx];let why='';if(S.up)why=BLD[S.up.k].n+' 공사 중';else if(k!=='main'&&nx>(S.b.main|0))why='본전 Lv'+nx+' 필요';else if(ACC.gold<c)why='은자 부족';else if(ACC.geum<gz)why='금자 부족';
    const r=add('div','srow','<b>'+(lv?'Lv '+nx+' 승급':'건설')+'</b><small>'+(c?'은자 '+fmt(c):'첫 건설 무료')+(gz?' · 금자 '+gz:'')+' · '+(t>=60?Math.round(t/60)+'분':t+'초')+'</small>');const bt=document.createElement('button');bt.className='sbtn';bt.textContent=why||(lv?'승급':'건설');bt.disabled=!!why;
    if(why.startsWith('본전')){bt.disabled=false;bt.className='sbtn gold';bt.textContent='본전 먼저 승급하기';bt.addEventListener('click',()=>{sectSel='main';SND.sfx('sfx_click');sectRender();});r.append(bt);add('p','sd','이 건물을 Lv '+nx+'로 올리려면 본전이 Lv '+nx+' 이상이어야 합니다.');}else{
    bt.addEventListener('click',()=>{if(why)return;store.set('gh-gold',String(ACC.gold-c));if(gz)store.set('gh-geum',String(ACC.geum-gz));S.up={k,until:SNOW()+t*1000};SECT.save();SND.sfx('sfx_construction');sectRender();lobbyInfo();});r.append(bt);}}
  else add('p','sd','최고 레벨입니다.');
  if(!lv)return;
  // 제자 배치
  const ns=B.slots&&k!=='cave'?B.slots[lv]:0;if(ns){add('div','sh','제자 배치 '+D.list.filter(q=>q.post===k).length+' / '+ns);
    for(const q of D.list){const here=q.post===k;const r=add('div','srow');const nm=document.createElement('b');nm.textContent=q.n+' ';const sm=document.createElement('small');sm.textContent='Lv '+q.lv+(q.post&&!here?' · '+BLD[q.post].n+' 배치 중':'');nm.append(sm);
      if(k==='train'){const bar=document.createElement('div');bar.className='sbar';bar.innerHTML='<i style="width:'+(q.lv>=DMAXLV?100:Math.min(100,q.exp/dneed(q.lv)*100)).toFixed(1)+'%"></i>';nm.append(bar);}r.append(nm);
      const bt=document.createElement('button');bt.className='sbtn'+(here?' sub':'');const full=D.list.filter(z=>z.post===k).length>=ns;const bz=!here&&BUSY.includes(q.post);bt.textContent=here?'빼기':bz?(q.post==='quest'?'협행 중':'수련 중'):full?'자리 없음':'배치';bt.disabled=bz||(!here&&full);
      bt.addEventListener('click',()=>{sectTick();q.post=here?null:k;DISC.save();SND.sfx('sfx_click');sectRender();});r.append(bt);}}
  if(k==='train')add('p','sd','배치한 제자마다 시간당 경험치 '+TRAINR[lv]+' · 12시간마다 장착 무공 숙련 '+TRAIN_PF[lv]+'판 (접속하지 않아도 최대 48시간까지 쌓임) · 배치 중에도 출전할 수 있습니다');
  if(k==='lib'){const ts=libTargets(),nl=D.list.filter(q=>q.post==='lib').length;if(!ts.includes(S.rt)){S.rt=ts[0]||'';SECT.save();}
    add('div','sh','연구할 비급');if(!ts.length)add('p','sd','연구할 무공이 없습니다. 모든 비전 무공을 익혔습니다.');
    for(const t of ts){const m=MUG[t],got=m.ref?MG.frag(m.ref):(D.frag[t]|0),need=m.ref?MGNEW[m.ref].need:m.frag;const r=add('div','srow');const nm=document.createElement('b');nm.textContent=m.n+' ';const sm=document.createElement('small');sm.textContent=DGR[m.g]+' · 조각 '+got+'/'+need+(m.ref?' (무공 탭에서 개방)':'');nm.append(sm);r.append(nm);
      if(!m.ref&&got>=need){const ub=document.createElement('button');ub.className='sbtn gold';const ok=ACC.gold>=m.unlock[1];ub.textContent=ok?'해방 · 은자 '+fmt(m.unlock[1]):'은자 부족';ub.disabled=!ok;ub.addEventListener('click',()=>{if(!ok)return;store.set('gh-gold',String(ACC.gold-m.unlock[1]));D.frag[t]=got-need;D.own[t]=1;DISC.save();SND.sfx('sfx_level_up');devToast('',m.n+' 해방! 내 제자 무공에서 장착하세요');sectRender();lobbyInfo();});r.append(ub);}
      const bt=document.createElement('button');bt.className='sbtn'+(S.rt===t?' gold':' sub');bt.textContent=S.rt===t?'연구 중':'연구';bt.addEventListener('click',()=>{sectTick();S.rt=t;SECT.save();sectRender();});r.append(bt);}
    add('p','sd','배치한 제자 1명당 시간당 조각 '+LIBR[lv]+'개 · 지금 '+(nl*LIBR[lv]).toFixed(2)+'개/시간 · 다음 조각까지 '+Math.round(S.rp*100)+'%');}
  if(k==='inn'){const cap=SECT.cap();add('div','sh','제자 모집 · '+D.list.length+' / '+cap+'명');const r=add('div','srow','<b>새 제자 모집</b><small>일반(은자) · 유료(금자)</small>');const bt=document.createElement('button');bt.className='sbtn gold rcGo';bt.textContent='모집 화면';
    bt.addEventListener('click',()=>{SND.sfx('sfx_click');rcOpen();});r.append(bt);
    add('div','sh','제자 명부');for(const [qi,q] of D.list.entries()){const r2=add('div','srow');const nm=document.createElement('b');nm.textContent=q.n+' ';const sm=document.createElement('small');sm.textContent='Lv '+q.lv+' · '+MUG[q.eq.cs[0]].n+(q.post?' · '+BLD[q.post].n:'');nm.append(sm);r2.append(nm);
      }}
  if(k==='bank'){const r=add('div','srow','<b>쌓인 은자 '+fmt(Math.floor(S.cash))+'</b><small>시간당 '+fmt(BANKR[lv])+' · 최대 '+fmt(BANKR[lv]*12)+'</small>');const bt=document.createElement('button');bt.className='sbtn gold';bt.textContent='수령';bt.disabled=S.cash<1;bt.addEventListener('click',()=>{sectTick();const v=Math.floor(S.cash);if(v<1)return;S.cash-=v;SECT.save();store.set('gh-gold',String(ACC.gold+v));SND.sfx('sfx_reward');devToast('','은자 +'+fmt(v));sectRender();lobbyInfo();});r.append(bt);}
  if(k==='quest'){const on=D.list.filter(q=>q.post==='quest');add('div','sh','진행 중인 협행 '+on.length+' / '+lv);
    for(const q of on){const Q=QUESTS.find(x=>x.id===q.mis.id),left=(q.mis.until-SNOW())/1000;const r=add('div','srow');const nm=document.createElement('b');nm.textContent=q.n+' · '+Q.n+' ';const sm=document.createElement('small');sm.innerHTML=left>0?'남은 시간 <span data-tm-q="'+q.mis.until+'">'+hms(left)+'</span>':'귀환!';nm.append(sm);r.append(nm);
      if(left<=0){const bt=document.createElement('button');bt.className='sbtn gold';bt.textContent='보상 받기';bt.addEventListener('click',()=>{const ok=Math.random()<q.mis.rate,g=Math.round(Q.gold*(1+.05*(q.lv-1))*(ok?1:.5));let msg=(ok?'성공! ':'실패… ')+'은자 +'+fmt(g);store.set('gh-gold',String(ACC.gold+g));
        if(ok&&Q.rare){if(Math.random()<.35){store.set('gh-geum',String(ACC.geum+1));msg+=' · 금자 +1';}const ts=libTargets();if(ts.length&&Math.random()<.3){const t=ts[(Math.random()*ts.length)|0],m=MUG[t];if(m.ref){const L=MG.load();L.frag[m.ref]=(L.frag[m.ref]|0)+1;MG.save();}else D.frag[t]=(D.frag[t]|0)+1;msg+=' · '+m.n+' 비급 조각 +1';}}
        const xp=Math.round(QUEST_XPH*Q.dur/3600);discGain(q,xp);msg+=' · 경험치 +'+fmt(xp);q.post=null;q.mis=null;DISC.save();SND.sfx(ok?'sfx_reward':'sfx_hurt');devToast('',q.n+' '+msg);sectRender();lobbyInfo();});r.append(bt);}}
    if(on.length<lv){add('div','sh','임무 맡기기');for(const Q of QUESTS){const r=add('div','srow');const nm=document.createElement('b');nm.textContent=Q.n+' ';const sm=document.createElement('small');sm.textContent=(Q.dur>=3600?Q.dur/3600+'시간':Q.dur/60+'분')+' · 권장 Lv '+Q.need+' · 은자 '+fmt(Q.gold)+(Q.rare?' + 금자·비급 조각 확률':'');nm.append(sm);r.append(nm);
      if(lv<Q.bl){const bt=document.createElement('button');bt.className='sbtn sub';bt.textContent='협행 Lv'+Q.bl+' 필요';bt.disabled=true;r.append(bt);continue;}
      const free=D.list.filter(q=>!q.post);const sel=document.createElement('select');sel.className='ssel';if(!free.length){const o=document.createElement('option');o.textContent='보낼 제자 없음';sel.append(o);sel.disabled=true;}
      for(const q of free){const o=document.createElement('option');o.value=D.list.indexOf(q);o.textContent=q.n+' Lv'+q.lv+' · 성공 '+Math.round(qRate(q,Q)*100)+'%';sel.append(o);}r.append(sel);
      const bt=document.createElement('button');bt.className='sbtn';bt.textContent='출발';bt.disabled=!free.length;bt.addEventListener('click',()=>{const q=D.list[+sel.value];if(!q||q.post)return;q.post='quest';q.mis={id:Q.id,until:SNOW()+Q.dur*1000,rate:qRate(q,Q)};DISC.save();SND.sfx('sfx_click');devToast('',q.n+' 협행 출발: '+Q.n);sectRender();lobbyInfo();});r.append(bt);}}}
  if(k==='cave'){const on=D.list.filter(q=>q.post==='cave');add('div','sh','폐관수련 '+on.length+' / '+B.slots[lv]);
    for(const q of on){const left=(q.mis.until-SNOW())/1000;const r=add('div','srow');const nm=document.createElement('b');nm.textContent=q.n+' ';const sm=document.createElement('small');sm.innerHTML=left>0?'남은 시간 <span data-tm-q="'+q.mis.until+'">'+hms(left)+'</span>':'출관!';nm.append(sm);r.append(nm);
      if(left<=0){const bt=document.createElement('button');bt.className='sbtn gold';bt.textContent='깨달음 받기';bt.addEventListener('click',()=>{q.pt=(q.pt||0)+q.mis.pts;const h=q.mis.h??((CAVE.find(c=>c.pt===q.mis.pts)||CAVE[0]).h*CAVEM[S.b.cave|0]),xp=Math.round(CAVE_XPH*h);discGain(q,xp);q.post=null;q.mis=null;DISC.save();SND.sfx('sfx_level_up');devToast('',q.n+' 출관! 깨달음 +'+q.pt+' · 경험치 +'+fmt(xp));sectRender();});r.append(bt);}}
    if(on.length<B.slots[lv]){add('div','sh','폐관수련 시작');for(const C of CAVE){const hrs=C.h*CAVEM[lv];const r=add('div','srow');const nm=document.createElement('b');nm.textContent=(Math.round(hrs*10)/10)+'시간 ';const sm=document.createElement('small');sm.textContent='깨달음 +'+C.pt+' · 경험치 +'+fmt(Math.round(CAVE_XPH*hrs));nm.append(sm);r.append(nm);
      const free=D.list.filter(q=>!q.post);const sel=document.createElement('select');sel.className='ssel';if(!free.length){const o=document.createElement('option');o.textContent='보낼 제자 없음';sel.append(o);sel.disabled=true;}for(const q of free){const o=document.createElement('option');o.value=D.list.indexOf(q);o.textContent=q.n+' Lv'+q.lv;sel.append(o);}r.append(sel);
      const bt=document.createElement('button');bt.className='sbtn';bt.textContent='입관';bt.disabled=!free.length;bt.addEventListener('click',()=>{const q=D.list[+sel.value];if(!q||q.post)return;q.post='cave';q.mis={until:SNOW()+hrs*3600000,pts:C.pt,h:hrs};DISC.save();SND.sfx('sfx_click');devToast('',q.n+' 폐관수련 시작');sectRender();lobbyInfo();});r.append(bt);}}
    const hp=D.list.filter(q=>q.pt>0);if(hp.length){add('div','sh','깨달음 사용');for(const q of hp){const r=add('div','srow');const nm=document.createElement('b');nm.textContent=q.n+' ';const sm=document.createElement('small');sm.textContent='깨달음 '+q.pt+' · 근골 '+q.st.hp+'/'+STMAX.hp+' · 내공 '+q.st.ng+'/'+STMAX.ng+' · 오성 '+q.st.wu+'/'+STMAX.wu;nm.append(sm);r.append(nm);
      for(const [key,lab] of [['hp','근골'],['ng','내공'],['wu','오성']]){const bt=document.createElement('button');bt.className='sbtn sub';bt.textContent=lab+' +1';bt.disabled=q.st[key]>=STMAX[key];bt.addEventListener('click',()=>{if(q.pt<1||q.st[key]>=STMAX[key])return;q.pt--;q.st[key]++;DISC.save();SND.sfx('sfx_upgrade');sectRender();});r.append(bt);}}}
    add('p','sd','근골: 체질 +1 (최대 3) · 내공: 무공 장착 한도 +1 (최대 5) · 오성: 공격력 +3% (최대 10)');}
  if(k==='dorm'){add('p','sd','지금 거느릴 수 있는 제자 '+SECT.cap()+'명'+(lv<B.max?' · Lv '+(lv+1)+'이 되면 '+(DCAP_BASE+2*(lv+1))+'명':''));}
  if(k==='main'){if(lv<B.max)add('p','sd','본전 Lv '+(lv+1)+' 달성 시: 모든 건물을 Lv '+(lv+1)+'까지 승급할 수 있습니다.');add('div','sh','문파 현황 (최대 레벨 = 본전 Lv '+lv+')');for(const b of ['lib','train','inn','dorm','bank','quest','cave'])add('div','srow','<b>'+BLD[b].n+'</b><small>Lv '+(S.b[b]|0)+' / '+BLD[b].max+'</small>');}}
function sectOpen(){if(!SOK)syncClock().then(()=>{if($('#sectM').classList.contains('on')){sectTick();sectRender();}});sectTick();sectSel=null;show('#sectM',true);sectRender();clearInterval(sectIv);sectIv=setInterval(()=>{if(!$('#sectM').classList.contains('on')){clearInterval(sectIv);return;}const S=SECT.load();if(S.up){if(SNOW()>=S.up.until){sectTick();sectRender();lobbyInfo();}else document.querySelectorAll('#sectM [data-tm]').forEach(e=>e.textContent=hms((S.up.until-SNOW())/1000));}
  let fin=false;document.querySelectorAll('#sectM [data-tm-q]').forEach(e=>{const l=(+e.dataset.tmQ-SNOW())/1000;if(l<=0)fin=true;e.textContent=hms(l);});if(fin)sectRender();},1000);}
window.addEventListener('resize',()=>{if($('#sectM').classList.contains('on'))sectRender();});
$('#sClose').addEventListener('click',()=>{show('#sectM',false);lobbyInfo();});
['#lzSect','#pzSect','#pzBuild'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',sectOpen);});

