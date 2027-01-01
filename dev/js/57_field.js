/* ---------- 정예 사냥터 (사용자 2027-01-01): 일반 4곳과 따로, 전용 몹·상태이상·특산 보상. Lv40 이후의 목표 ----------
   전투 흐름(파·스폰·레벨업·보상)은 사냥터 전투를 그대로 쓰고 여기서는 표와 몹, 보스의 공격만 더한다. 전투 중에는 G.ef={id,st} */
const EF_SET={waves:50,skip:10,t0:120,
  /* 첫 파와 마지막 파에서 단계 배율에 곱하는 값: 시작은 부드럽고 뒤로 갈수록 세다 */
  ramp:{hp:[.5,2.1],atk:[.7,1]},mob:.1,elite:.5,boss:.75,open:3,day:2,
  /* 단계 [권장 레벨, 적 체력, 적 공격, 보상] */
  st:[{lv:40,hp:3.5,atk:2.6,rew:3.5},{lv:45,hp:5,atk:2.9,rew:4.5},{lv:50,hp:6.5,atk:3.1,rew:6}]};
/* mob = [종류, 기준이 되는 일반 적의 값, 나오는 비중]. prize = 이겼을 때 특산(단계만큼) */
/* col = 위험 표시 색 */
const EF={
  north:{name:'북해',d:'얼음 궁전이 다스리는 눈벌판. 둔화에 걸리면 경공도 쓸 수 없다.',st:['slow','inner'],col:'#e8243e',prize:{mat:'jung',n:[1,2,3]},
    map:{out:'#7f95b8',tint:'rgba(44,66,104,.2)',n:190,nd:420,obs:[['pine',5],['dead',2],['crystal',3],['rock',3],['rocks',2]],dec:[['shards',2],['grass',4]],edge:['pine','pine','rock']},
    col_:{pine:[.15,.95],dead:[.18,.95],crystal:[.38,.8],rock:[.4,.78],rocks:[.4,.7]},
    mob:[['wolf','설랑',{hp:48,spd:80,r:15,exp:3,dmg:1,col:'#9fc4ff'},6],['guard','빙궁 무사',{hp:92,spd:52,r:16,exp:4,dmg:1,col:'#6f9ad0'},5],['spirit','얼음 정령',{hp:60,spd:64,r:14,exp:3,dmg:1,col:'#8fe0ff',fly:1},4]],
    elite:['빙궁 검수','얼음 검이 소리 없이 다가온다'],boss:['북해 빙궁주','눈보라가 걷히고 궁의 주인이 나선다'],
    /* 그림: 칸 너비·높이·몸 가운데 */
    art:{wolf:[92,49,38],guard:[86,55,41],spirit:[80,55,38],elite:[98,71,37],boss:[134,104,68],spike:[97,103]}},
  south:{name:'남만',soon:1,st:['conf','burn']},blood:{name:'혈곡',soon:1,st:['bleed','inner']},toxic:{name:'독지',soon:1,st:['psn','burn']},thunder:{name:'천산',soon:1,st:['shock','seal']}};
const efKey=(id,k)=>'ef_'+id+'_'+k;
for(const id in EF){const F=EF[id];if(F.soon)continue;const fix=L=>L.map(([k,w])=>[efKey(id,k),w]);
  MAPS4[id]={...F.map,name:F.name,obs:fix(F.map.obs),dec:fix(F.map.dec),edge:F.map.edge.map(k=>efKey(id,k))};for(const k in F.col_)COL[efKey(id,k)]=F.col_[k];
  for(const [k,n,v] of F.mob){ET[efKey(id,k)]={...v,n};MSPRKEY[efKey(id,k)]=efKey(id,k);}}

/* ---------- 열림·단계·하루 특산 횟수 ---------- */
function efData(S=SECT.load()){const d=S.ef||(S.ef={open:0,st:{},n:0}),day=msDates().day;if(d.day!==day){d.day=day;d.n=0;}return d;}
const efOpen=()=>!!efData().open,efMax=id=>Math.min(EF_SET.st.length,(efData().st[id]|0)+1);
function efCan(id){return Object.hasOwn(EF,id)&&!EF[id].soon&&efOpen();}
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
function efFinish(){const E=G.ef,F=EF[E.id],S=SECT.load(),d=efData(S),out=[];if(!G.clear)return out;
  if(E.st>(d.st[E.id]|0)){d.st[E.id]=E.st;if(E.st<EF_SET.st.length)out.push([F.name,'정예 '+(E.st+1)+'단계가 열렸습니다']);}
  if(d.n<EF_SET.day){d.n++;const n=F.prize.n[E.st-1];bagOf(S).mat[F.prize.mat]=(bagOf(S).mat[F.prize.mat]|0)+n;out.push([shopName({mat:F.prize.mat}),'+'+n+' (오늘 '+d.n+'/'+EF_SET.day+')']);}
  SECT.save();return out;}
/* 일반 3등급 이상에서 100파를 넘으면 열린다 */
function efUnlock(){const d=efData();if(d.open||G.ef||G.cm||!G.clear||G.grade<EF_SET.open)return false;d.open=1;SECT.save();return true;}

/* ---------- 사냥터 고르기 ---------- */
const efHuntTxt=()=>{const id=huntId();return EF[id]?EF[id].name+' · 정예 '+efStage(id)+'단계 ▾':'';};
let efPickSt=1;
function efRender(list,det){const open=efOpen(),F=EF[huntSel]||EF.north,id=EF[huntSel]?huntSel:'north';huntSel=id;
  for(const k in EF){const f=EF[k],b=btn_('huntRow'+(k===id?' sel':''),null,()=>{huntSel=k;SND.sfx('sfx_click');efPickSt=efStage(k);huntRender();});b.disabled=!!f.soon;b.setAttribute('aria-pressed',String(k===id));b.append(el_('b',null,f.name),el_('small',null,f.soon?'준비 중':f.st.map(s=>ST[s].n).join(' · ')));list.append(b);}
  const cv=el_('canvas','efArt');cv.width=560;cv.height=120;cv.setAttribute('aria-hidden','true');efLoad(id).then(()=>efPaint(cv,id)).catch(()=>cv.remove());
  const gr=el_('div','huntGrades ef'),max=efMax(id);efPickSt=Math.min(efPickSt,max);EF_SET.st.forEach((s,i)=>{const n=i+1,b=btn_('huntGr'+(n===efPickSt?' sel':''),null,()=>{efPickSt=n;huntRender();});b.append(el_('b',null,n+'단계'),el_('small',null,n>max?'잠김':'Lv'+s.lv));b.disabled=!open||n>max;b.setAttribute('aria-pressed',String(n===efPickSt));gr.append(b);});
  const s=EF_SET.st[efPickSt-1],mul=el_('div','huntMul');for(const t of ['적 체력 ×'+s.hp,'적 공격 ×'+s.atk,'보상 ×'+s.rew,EF_SET.waves+'파 · 갈수록 강해짐','상태이상 '+EF_SET.mob*100+'%','정예 '+EF_SET.elite*100+'% · 보스 '+EF_SET.boss*100+'%'])mul.append(el_('span',null,t));
  const pill=[...new Set(F.st.map(stPill))].map(k=>CSM[k].n).join(', ');
  det.append(el_('h4','eqTitle',F.name+' · 정예 사냥터'),cv,el_('p','efTx',F.d),el_('p','efTx','상태이상 '+F.st.map(k=>ST[k].n).join(' · ')+' · 준비할 약 '+pill),el_('p','efTx','특산 '+shopName({mat:F.prize.mat})+' '+F.prize.n[efPickSt-1]+'개 · '+EF_SET.waves+'파를 넘으면, 하루 '+EF_SET.day+'번 (오늘 '+efData().n+'/'+EF_SET.day+')'),gr,mul);
  const ok=btn_('huntOk',open?F.name+' · 정예 '+efPickSt+'단계로 정하기':'일반 '+EF_SET.open+'등급에서 100파를 넘으면 열립니다',()=>{store.set('gh-hunt',id);store.set('gh-eg',String(efPickSt));SND.sfx('sfx_click');show('#huntM',false);lobbyInfo();});ok.disabled=!open;det.append(ok);
  if(GH_DEV&&(!open||efMax(id)<EF_SET.st.length))det.append(btn_('svBtn','테스트 · 정예 모두 열기',()=>{const d=efData();d.open=1;for(const k in EF)d.st[k]=EF_SET.st.length;SECT.save();huntRender();}));}
/* 그곳의 몹을 나란히 그린다 */
function efPaint(cv,id){const g=cv.getContext('2d'),F=EF[id];g.clearRect(0,0,560,120);g.imageSmoothingEnabled=false;if(WT2[id]){g.globalAlpha=.55;for(let x=0;x<560;x+=180)g.drawImage(WT2[id],x,0,180,180);g.globalAlpha=1;}
  let x=8;for(const k of [...F.mob.map(m=>m[0]),'elite','boss']){const M=MSPR[efKey(id,k)],im=M.move[0].n,s=1.08;g.drawImage(im,x,116-M.h*s,M.w*s,M.h*s);x+=k==='elite'?100:M.w*s+4;}}
