/* ---------- 정예 사냥터 (사용자 2027-01-01): 일반 4곳과 따로, 전용 몹·상태이상·특산 보상. Lv40 이후의 목표 ----------
   전투 흐름(파·스폰·레벨업·보상)은 사냥터 전투를 그대로 쓰고 여기서는 표와 몹, 보스의 공격만 더한다. 전투 중에는 G.ef={id,st} */
const EF_SET={waves:50,skip:10,t0:120,
  /* 첫 파와 마지막 파에서 단계 배율에 곱하는 값: 시작은 부드럽고 뒤로 갈수록 세다 */
  ramp:{hp:[.5,2.1],atk:[.7,1]},mob:.1,elite:.5,boss:.75,open:3,day:2,
  /* 단계 [권장 레벨, 적 체력, 적 공격, 보상] */
  st:[{lv:40,hp:3.5,atk:2.6,rew:3.5},{lv:45,hp:5,atk:2.9,rew:4.5},{lv:50,hp:6.5,atk:3.1,rew:6}]};
/* mob = [종류, 기준이 되는 일반 적의 값, 나오는 비중]. prize = 이겼을 때 특산 [주는 것(상점과 같은 형식), 단계별 개수, 단계별 확률%(없으면 항상)] */
/* col = 위험 표시 색 */
const EF={
  north:{name:'북해',d:'얼음 궁전이 다스리는 눈벌판. 둔화에 걸리면 경공도 쓸 수 없다.',st:['slow','inner'],col:'#e8243e',prize:[[{mat:'jung'},[1,2,3]]],
    map:{out:'#7f95b8',tint:'rgba(44,66,104,.2)',n:190,nd:420,obs:[['pine',5],['dead',2],['crystal',3],['rock',3],['rocks',2]],dec:[['shards',2],['grass',4]],edge:['pine','pine','rock']},
    col_:{pine:[.15,.95],dead:[.18,.95],crystal:[.38,.8],rock:[.4,.78],rocks:[.4,.7]},
    mob:[['wolf','설랑',{hp:48,spd:80,r:15,exp:3,dmg:1,col:'#9fc4ff'},6],['guard','빙궁 무사',{hp:92,spd:52,r:16,exp:4,dmg:1,col:'#6f9ad0'},5],['spirit','얼음 정령',{hp:60,spd:64,r:14,exp:3,dmg:1,col:'#8fe0ff',fly:1},4]],
    elite:['빙궁 검수','얼음 검이 소리 없이 다가온다'],boss:['북해 빙궁주','눈보라가 걷히고 궁의 주인이 나선다'],
    /* 그림: 칸 너비·높이·몸 가운데 */
    art:{wolf:[92,49,38],guard:[86,55,41],spirit:[80,55,38],elite:[98,71,37],boss:[134,104,68],spike:[97,103]}},
  south:{name:'남만',d:'만왕이 다스리는 밀림. 혼란에 걸리면 움직이는 방향이 반대가 된다.',st:['conf','burn'],col:'#ff2a55',prize:[[{mat:'herb'},[10,20,30]],[{cs:'sansam'},[1,1,1],[20,40,60]]],
    map:{out:'#3f4a24',tint:'rgba(24,40,12,.18)',n:200,nd:440,obs:[['tree',5],['palm',4],['pillar',2],['bush',3],['rocks',2]],dec:[['flower',2],['fern',4]],edge:['tree','palm','tree']},
    col_:{tree:[.2,.95],palm:[.14,.95],pillar:[.34,.85],bush:[.36,.7],rocks:[.4,.7]},
    mob:[['warrior','밀림 전사',{hp:92,spd:52,r:16,exp:4,dmg:1,col:'#c9a05a'},5],['hunter','독침 사냥꾼',{hp:58,spd:62,r:14,exp:3,dmg:1,col:'#8fc45a'},4],['panther','표범',{hp:48,spd:82,r:15,exp:3,dmg:1,col:'#f0a83c'},6]],
    elite:['밀림 주술사','방울 소리가 어지럽게 울린다'],boss:['만왕','밀림의 왕이 도끼를 치켜든다'],
    art:{warrior:[88,65,32],hunter:[92,58,27],panther:[97,43,44],elite:[103,80,42],boss:[115,108,62],spike:[102,106]}},
  blood:{name:'혈곡',d:'혈교가 숨어든 붉은 골짜기. 출혈로 생명력이 새고 내상으로 회복이 막힌다.',st:['bleed','inner'],col:'#ffe14a',prize:[[{scroll:1},[3,6,9]],[{mat:'jeol'},[1,1,1],[5,10,15]]],
    map:{out:'#3a1418',tint:'rgba(50,6,14,.2)',n:190,nd:420,obs:[['tree',4],['dead',4],['crystal',3],['rock',3],['rocks',2]],dec:[['shards',2],['grass',4]],edge:['tree','dead','rock']},
    col_:{tree:[.18,.95],dead:[.18,.95],crystal:[.38,.8],rock:[.4,.78],rocks:[.4,.7]},
    mob:[['cult','혈교도',{hp:56,spd:70,r:15,exp:3,dmg:1,col:'#e0485a'},6],['corpse','혈강시',{hp:100,spd:48,r:16,exp:4,dmg:1,col:'#9fb0d8'},5],['bat','흡혈박쥐',{hp:46,spd:80,r:14,exp:3,dmg:1,col:'#d83a4a',fly:1},4]],
    elite:['혈검객','핏빛 검이 삿갓 아래에서 빛난다'],boss:['혈교 장로','붉은 기운이 골짜기를 덮는다'],
    art:{cult:[73,55,25],corpse:[71,61,21],bat:[74,57,34],elite:[110,74,41],boss:[143,106,54],spike:[100,103]}},
  toxic:{name:'독지',d:'독기가 가라앉은 늪. 중독은 세 겹까지 쌓이고 산성 독액은 살을 태운다.',st:['psn','burn'],col:'#ff3b3b',prize:[[{qi:1},[1,1,1]],[{qi:2},[1,1,1],[5,10,15]]],
    map:{out:'#2b301c',tint:'rgba(20,34,10,.18)',n:190,nd:420,obs:[['tree',5],['shroom',3],['pool',2],['rock',3],['rocks',2]],dec:[['caps',2],['reed',4]],edge:['tree','tree','rock']},
    col_:{tree:[.18,.95],shroom:[.3,.88],pool:[.46,.62],rock:[.4,.78],rocks:[.4,.7]},
    mob:[['snake','독사',{hp:46,spd:78,r:14,exp:3,dmg:1,col:'#3fae8f'},6],['toad','독두꺼비',{hp:98,spd:48,r:17,exp:4,dmg:1,col:'#a8b23c'},4],['leper','독인',{hp:66,spd:60,r:15,exp:3,dmg:1,col:'#8fd04a'},5]],
    elite:['독문 살수','초록 칼날이 안개를 가른다'],boss:['만독지주','거대한 독거미가 늪에서 기어 나온다'],
    art:{snake:[86,49,26],toad:[88,45,32],leper:[94,59,27],elite:[84,57,40],boss:[142,99,57],spike:[90,102]}},
  thunder:{name:'천산',d:'벼락이 그치지 않는 바위산. 감전되면 멈칫하고 봉혈되면 경공과 필살기를 쓸 수 없다.',st:['shock','seal'],col:'#ff3a4a',prize:[[{mat:'ore'},[10,20,30]],[{mat:'hy'},[1,1,2]]],
    map:{out:'#3c4150',tint:'rgba(24,28,50,.2)',n:190,nd:420,obs:[['dead',4],['pillar',4],['crystal',2],['rock',4],['rocks',2]],dec:[['shards',3],['grass',4]],edge:['pillar','rock','pillar']},
    col_:{dead:[.18,.95],pillar:[.38,.88],crystal:[.38,.8],rock:[.4,.78],rocks:[.4,.7]},
    mob:[['ape','바위 원숭이',{hp:104,spd:50,r:17,exp:4,dmg:1,col:'#b08a6a'},4],['hawk','번개 매',{hp:46,spd:80,r:14,exp:3,dmg:1,col:'#6f8ae0',fly:1},5],['bandit','천산 도적',{hp:60,spd:66,r:15,exp:3,dmg:1,col:'#a8a8b8'},6]],
    elite:['천산 검객','검 끝에 번개가 맺힌다'],boss:['뇌령노괴','북소리와 함께 벼락이 떨어진다'],
    art:{ape:[89,64,41],hawk:[83,66,34],bandit:[81,62,34],elite:[78,78,39],boss:[109,107,61],spike:[96,112]}}};
const efKey=(id,k)=>'ef_'+id+'_'+k;
for(const id in EF){const F=EF[id],fix=L=>L.map(([k,w])=>[efKey(id,k),w]);
  MAPS4[id]={...F.map,name:F.name,obs:fix(F.map.obs),dec:fix(F.map.dec),edge:F.map.edge.map(k=>efKey(id,k))};for(const k in F.col_)COL[efKey(id,k)]=F.col_[k];
  for(const [k,n,v] of F.mob){ET[efKey(id,k)]={...v,n};MSPRKEY[efKey(id,k)]=efKey(id,k);}}

/* ---------- 열림·단계·하루 특산 횟수 ---------- */
function efData(S=SECT.load()){const d=S.ef||(S.ef={open:0,st:{},n:0}),day=msDates().day;if(d.day!==day){d.day=day;d.n=0;}return d;}
const efOpen=()=>!!efData().open,efMax=id=>Math.min(EF_SET.st.length,(efData().st[id]|0)+1);
function efCan(id){return Object.hasOwn(EF,id)&&efOpen();}
const efStage=id=>Math.max(1,Math.min(efMax(id),store.get('gh-eg')|0||1));
const efRamp=k=>{const r=EF_SET.ramp[k];return r?r[0]+(r[1]-r[0])*Math.min(1,G.wave/EF_SET.waves):1;};
const gMul=k=>G.ef?EF_SET.st[G.ef.st-1][k]*efRamp(k):k==='atk'?GRADE_ATK[G.grade||1]:GRADE_REWARD[G.grade||1];
const waveMax=()=>G.ef?EF_SET.waves:100;
/* 정예: 5·15·25…파 한 명, 10·20…파 두 명, 마지막 파 보스 */
const efKind=n=>n===EF_SET.waves?'final':n%5===0?'elite':'';

/* ---------- 그림: 처음 고르거나 들어갈 때 한 번만 받는다 ---------- */
const efWait={};
function efLoad(id){return efWait[id]||=(async()=>{const F=EF[id],src=k=>'assets/ef-'+id+'-'+k+'.webp',get=k=>loadImg(src(k)),
    cell=(im,c,w,h)=>spriteVariants((flip,white)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');if(flip){g.translate(w,0);g.scale(-1,1);}g.drawImage(im,c*w,0,w,h,0,0,w,h);if(white){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w,h);}return cv;});
  const act=async(k,two)=>{const [w,h,ax]=F.art[k],im=await get(k),[a,b,c,d]=[0,1,2,3].map(i=>cell(im,i,w,h));MSPR[efKey(id,k)]={w,h,ax,ax2:w-ax,idle:[a],move:[a,a,b,b],atk:two?[a,a,c,c,c]:[c,c,d,d],...(two?{death:[c,d,d]}:{})};};
  const props=Object.keys(F.col_).concat(F.map.dec.map(x=>x[0]));
  await Promise.all([...F.mob.map(m=>act(m[0])),act('elite',1),act('boss',1),...props.map(async k=>{const im=await get(k);if(!im.failed)WS[efKey(id,k)]=im;}),get('ground').then(im=>{if(!im.failed)WT2[id]=im;})]);
  const [pw,ph]=F.art.spike,im=await get('spike'),M=MSPR[efKey(id,'boss')];M.pw=pw;M.ph=ph;
  M.pat=[.35,.8,1,1].map(s=>{const cv=document.createElement('canvas');cv.width=pw;cv.height=ph;cv.getContext('2d').drawImage(im,0,0,pw,ph,0,ph*(1-s),pw,ph*s);return{n:cv};});})().catch(e=>{delete efWait[id];throw e;});}

/* ---------- 전투 ---------- */
function efStart(id){G.ef={id,st:efStage(id),pat:0};G.grade=5;}   // 등급을 따르는 나머지(장보도 등)는 5등급과 같다
function efPick(){const L=EF[G.ef.id].mob;let r=Math.random()*L.reduce((a,m)=>a+m[3],0);for(const m of L)if((r-=m[3])<=0)return efKey(G.ef.id,m[0]);return efKey(G.ef.id,L[0][0]);}
/* 정예·보스의 [그림, 이름, 알림] */
const efFoe=t=>{const F=EF[G.ef.id];return[efKey(G.ef.id,t),...F[t]];};
/* 보스의 공격 세 가지를 차례로: 발밑과 양옆 · 나를 향해 뻗는 줄 · 보스 둘레 */
function efPat(e){const c=EF[G.ef.id].col,a=Math.atan2(P.y-e.y,P.x-e.x),put=(x,y,warn,r=46)=>{const o={x,y};clampArena(o);G.hazards.push({x:o.x,y:o.y,sk:e.sk,t:0,warn,r,hit:false,col:c});},k=G.ef.pat++%3;
  if(k===0){put(P.x,P.y,.95,50);for(const s of [-1,1])put(P.x+Math.cos(a+1.57*s)*104,P.y+Math.sin(a+1.57*s)*104,1.05);}
  else if(k===1)for(let i=1;i<7;i++)put(e.x+Math.cos(a)*i*74,e.y+Math.sin(a)*i*74,.6+i*.14);
  else for(let i=0;i<9;i++)put(e.x+Math.cos(i*.698)*128,e.y+Math.sin(i*.698)*128,1.1);}
/* 맞았을 때 걸리는 확률: 일반·정예·보스 */
const efSt=e=>{const d=ET[e?.t]||{};return d.elite?EF_SET.elite:d.boss||e?.sk?EF_SET.boss:EF_SET.mob;};

/* ---------- 보상·기록 ---------- */
/* 특산 하나를 준다. 행낭이 차면 우편으로 */
function efGive(g,n,S,rnd=Math.random){const nm=shopName(g);if(g.mat)bagOf(S).mat[g.mat]=(bagOf(S).mat[g.mat]|0)+n;else if(g.scroll)addScroll(n);
  else{const L=Object.keys(qiElements),k=g.cs||qiItem(g.qi,L[Math.floor(rnd()*L.length)]);if(bagGive({t:'cs',k,x:0,n},'정예 사냥터 특산')==='mail')return[g.qi?CSM[k].n:nm,'+'+n+' (우편)'];return[g.qi?CSM[k].n:nm,'+'+n];}return[nm,'+'+n];}
const efPrizeTxt=(F,st)=>F.prize.map(([g,ns,ps])=>shopName(g)+' '+ns[st-1]+'개'+(ps?'('+ps[st-1]+'%)':'')).join(' · ');
function efFinish(rnd=Math.random){const E=G.ef,F=EF[E.id],S=SECT.load(),d=efData(S),out=[];if(!G.clear)return out;
  if(E.st>(d.st[E.id]|0)){d.st[E.id]=E.st;if(E.st<EF_SET.st.length)out.push([F.name,'정예 '+(E.st+1)+'단계가 열렸습니다']);}
  if(d.n<EF_SET.day){d.n++;for(const [g,ns,ps] of F.prize)if(!ps||rnd()*100<ps[E.st-1])out.push(efGive(g,ns[E.st-1],S,rnd));out.push(['오늘의 특산',d.n+'/'+EF_SET.day]);}
  SECT.save();return out;}
/* 일반 3등급 이상에서 100파를 넘으면 열린다 */
function efUnlock(){const d=efData();if(d.open||G.ef||G.cm||!G.clear||G.grade<EF_SET.open)return false;d.open=1;SECT.save();return true;}

/* ---------- 사냥터 고르기 ---------- */
const efHuntTxt=()=>{const id=huntId();return EF[id]?EF[id].name+' · 정예 '+efStage(id)+'단계 ▾':'';};
let efPickSt=1;
function efRender(list,det){const open=efOpen(),F=EF[huntSel]||EF.north,id=EF[huntSel]?huntSel:'north';huntSel=id;
  for(const k in EF){const f=EF[k],b=btn_('huntRow'+(k===id?' sel':''),null,()=>{huntSel=k;SND.sfx('sfx_click');efPickSt=efStage(k);huntRender();});b.setAttribute('aria-pressed',String(k===id));b.append(el_('b',null,f.name),el_('small',null,f.st.map(s=>ST[s].n).join(' · ')));list.append(b);}
  const cv=el_('canvas','efArt');cv.width=560;cv.height=120;cv.setAttribute('aria-hidden','true');efLoad(id).then(()=>efPaint(cv,id)).catch(()=>cv.remove());
  const gr=el_('div','huntGrades ef'),max=efMax(id);efPickSt=Math.min(efPickSt,max);EF_SET.st.forEach((s,i)=>{const n=i+1,b=btn_('huntGr'+(n===efPickSt?' sel':''),null,()=>{efPickSt=n;huntRender();});b.append(el_('b',null,n+'단계'),el_('small',null,n>max?'잠김':'Lv'+s.lv));b.disabled=!open||n>max;b.setAttribute('aria-pressed',String(n===efPickSt));gr.append(b);});
  const s=EF_SET.st[efPickSt-1],mul=el_('div','huntMul');for(const t of ['적 체력 ×'+s.hp,'적 공격 ×'+s.atk,'보상 ×'+s.rew,EF_SET.waves+'파 · 갈수록 강해짐','상태이상 '+EF_SET.mob*100+'%','정예 '+EF_SET.elite*100+'% · 보스 '+EF_SET.boss*100+'%'])mul.append(el_('span',null,t));
  const pill=[...new Set(F.st.map(stPill))].map(k=>CSM[k].n).join(', ');
  det.append(el_('h4','eqTitle',F.name+' · 정예 사냥터'),cv,gr,el_('p','efTx',F.d),el_('p','efTx','상태이상 '+F.st.map(k=>ST[k].n).join(' · ')+' · 준비할 약 '+pill),el_('p','efTx','특산 '+efPrizeTxt(F,efPickSt)+' · '+EF_SET.waves+'파를 넘으면, 하루 '+EF_SET.day+'번 (오늘 '+efData().n+'/'+EF_SET.day+')'),mul);
  const ok=btn_('huntOk',open?F.name+' · 정예 '+efPickSt+'단계로 정하기':'일반 '+EF_SET.open+'등급에서 100파를 넘으면 열립니다',()=>{store.set('gh-hunt',id);store.set('gh-eg',String(efPickSt));SND.sfx('sfx_click');show('#huntM',false);lobbyInfo();});ok.disabled=!open;det.append(ok);
  if(GH_DEV&&(!open||efMax(id)<EF_SET.st.length))det.append(btn_('svBtn','테스트 · 정예 모두 열기',()=>{const d=efData();d.open=1;for(const k in EF)d.st[k]=EF_SET.st.length;SECT.save();huntRender();}));}
/* 그곳의 몹을 나란히 그린다 */
function efPaint(cv,id){const g=cv.getContext('2d'),F=EF[id];g.clearRect(0,0,560,120);g.imageSmoothingEnabled=false;if(WT2[id]){g.globalAlpha=.55;for(let x=0;x<560;x+=180)g.drawImage(WT2[id],x,0,180,180);g.globalAlpha=1;}
  let x=8;for(const k of [...F.mob.map(m=>m[0]),'elite','boss']){const M=MSPR[efKey(id,k)],im=M.move[0].n,s=1.08;g.drawImage(im,x,116-M.h*s,M.w*s,M.h*s);x+=k==='elite'?100:M.w*s+4;}}
