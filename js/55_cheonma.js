/* ---------- 천마레이드 (사용자 2027-01-01): 비무대에서 직접 조종해 신승·검황·천마·혈마·독마 중 고른 한 명과 겨룬다. 단계는 상대마다 따로 열린다(사용자 2027-01-02) ----------
   이동·무공·회피·피해 계산은 전투(10·12·13·14·37)를 그대로 쓰고, 여기에는 상대의 규칙(표·무공·상성)과 화면만 둔다.
   시간: 예고와 움직임은 전투 속도(GAME_SPEED)를 따르고, 제한 시간과 필살 간격은 실제 초다. 체력도 그 속도만큼 줄여 설계한 전투 길이를 지킨다 */
const CM={day:3,sec:180,gap:[2.6,2,1.6],at:[1,.6,.3],ult:20,title:'천하제일인',x0:-700,x1:700,y0:-265,y1:255,img:1.2,zoom:.85,spd:74,down:1.5,guard:.7,strong:.6,blade:.25,
  /* 멀리 도망만 다니지 못하게: r 보다 멀리 t 초 있으면 예고 warn 뒤에 끌려가거나 상태이상에 걸린다. gap = 다시 쓰기까지 (사용자 2027-01-01) */
  far:{r:240,t:2,warn:.8,gap:5,to:95},

  /* 단계 [권장 레벨, 체력, 피해 배율, 은자, 비급 조각, 무훈 코인, 절세 조각 확률, 첫 승리 비급 조각].
     체력은 권장 레벨 제자의 초당 피해를 재어 1단계 50초 ~ 5단계 90초쯤 걸리게 맞췄다. 6·7단계는 장비·강화·비전까지 갖춘 제자용 (사용자 2027-01-02: 기본 호법이 레벨 1에 3단계를 깨서 상향) */
  st:[[10,24000,1,2000,5,1,0,30],[20,56000,1.2,4000,10,1,0,60],[30,115000,1.4,6000,15,2,0,90],[40,220000,1.65,8000,20,2,.05,120],[50,360000,1.9,10000,25,3,.12,150],[50,520000,2.15,12500,30,4,.18,180],[50,720000,2.4,15000,36,5,.25,220]],
  /* 비무에서는 초식이 모두 5단계로 시작하지만, 레벨이 없는 기본 호법은 여기까지만. quick = 단계마다 상대의 쉬는 시간이 주는 비율 */
  hero:{hwasan:2,dang:3},quick:.05,
  order:['monk','sword','heaven','blood','poison']};
/* 상대: hp 체력 배율, dag 암기로 싸울 때 체력 배율, tip 상성. 무공 a: n 이름, d 피하는 법, r 닿는 거리(멀면 다가와서 쓴다) */
const CM_F={
  monk:{n:'신승',t:'소림의 살아 있는 부처',c:'#ffd36b',hp:1.1,dag:.6,noPsn:1,tip:'독이 통하지 않음 · 금강불괴 동안 암기를 튕겨 냄 · 내상을 입힘',a:[{n:'나한권',d:'앞 부채꼴. 옆이나 뒤로',r:120},{n:'금강불괴',d:'4초 동안 받는 피해 −70%, 암기 무효. 거리 벌리기',r:999},{n:'사자후',d:'둘레 원, 맞으면 밀려나고 내상. 멀리',r:130},{n:'백보신권',d:'긴 직선. 옆으로',r:460},{n:'여래신장',d:'필살 · 큰 손바닥 원. 밖으로',r:999}]},
  sword:{n:'검황',t:'천하의 검을 거느린 자',c:'#7fc8ff',hp:.95,dag:.7,tip:'검의 길을 꿰뚫어 검 피해 −25% · 출혈을 입힘',a:[{n:'쾌검',d:'짧은 돌진 두 번, 출혈. 옆으로 두 번',r:190},{n:'검기',d:'세 갈래 직선. 사이로',r:380},{n:'이기어검',d:'따라오는 검 세 자루. 달리다 꺾기',r:999},{n:'검막',d:'3초 동안 둘레를 도는 검. 붙지 않기',r:150},{n:'만검귀종',d:'필살 · 검비. 밝은 원 안으로',r:999}]},
  heaven:{n:'천마',t:'마교의 절대자',c:'#c07bff',hp:1,dag:.45,tip:'호신강기로 암기 피해 −60% · 혈을 봉함(봉혈)',a:[{n:'마기 폭발',d:'발밑 원 세 번. 계속 움직이기',r:999},{n:'흡성',d:'끌어당긴 뒤 폭발, 봉혈. 반대로 달리기',r:230},{n:'천마보',d:'등 뒤로 순간이동해 베기. 사라지면 회피',r:999},{n:'수라강기',d:'십자 뒤에 대각선. 빈 곳으로',r:260},{n:'천마군림',d:'필살 · 비무대 전체. 천마 곁만 안전',r:270}]},
  blood:{n:'혈마',t:'피로 강호를 물들인 자',c:'#ff5a5a',hp:.95,dag:.7,tip:'흡혈에 맞으면 체력을 되찾음 · 출혈을 입힘',a:[{n:'혈조',d:'앞 부채꼴, 출혈. 뒤로',r:120},{n:'혈무',d:'6초 동안 남는 안개. 밖으로',r:999},{n:'혈영분신',d:'분신 둘이 차례로 돌진. 옆으로',r:999},{n:'흡혈',d:'맞으면 혈마 체력 3% 회복. 꼭 피하기',r:200},{n:'혈해',d:'필살 · 바닥이 번갈아 물듦. 빈 쪽으로',r:999}]},
  poison:{n:'독마',t:'만독의 주인',c:'#9be36b',hp:.95,dag:.7,noPsn:1,tip:'독이 통하지 않음 · 맞으면 중독(최대 3겹)',a:[{n:'독침',d:'부채꼴 침 다섯 개. 사이로',r:320},{n:'독무',d:'천천히 따라오는 안개. 떨어지기',r:999},{n:'독지',d:'10초 동안 남는 장판. 자리 남기기',r:999},{n:'만독장',d:'짧은 직선. 옆으로',r:190},{n:'독룡',d:'필살 · 비무대를 가로지르는 띠. 띠 밖으로',r:999}]}};
const CM_FAR={monk:{n:'금룡수',pull:1},sword:{n:'검압',st:'slow'},heaven:{n:'허공섭물',pull:1},blood:{n:'혈쇄',pull:1,st:'bleed'},poison:{n:'독기',st:'psn'}};
const cmW=F=>F.k==='head'?eqWeapon(F.q.eq):F.s==='dang'?'dagger':'sword';
const cmHp=(foe,st,w)=>Math.round(CM.st[st-1][1]*CM_F[foe].hp*(w==='dagger'?CM_F[foe].dag:1)*GAME_SPEED);

/* ---------- 하루 횟수·상대·기록 ---------- */
/* op = 상대마다 열린 단계, sel = 상대마다 고른 단계, first = 단계마다 한 번뿐인 첫 승리 보상(상대와 상관없음) */
function cmData(S=SECT.load()){const d=S.cm||(S.cm={n:0,first:0,beat:0,foe:null}),day=msDates().day;if(d.day!==day){d.day=day;d.n=0;}
  if(!d.v7){d.v7=1;d.beat=0;}   // 마지막 단계가 7단계로 바뀌어 격파 기록을 새로 센다(이미 얻은 칭호는 그대로)
  if(!d.op){d.op={};d.sel={};d.beat=0;delete d.open;delete d.st;delete d.last;}   // 전에는 한 상대를 이기면 모두 열렸다. 누구를 이겼는지 남아 있지 않아 1단계부터 다시 연다
  for(const k of CM.order){d.op[k]=Math.max(1,Math.min(CM.st.length,d.op[k]|0));d.sel[k]=Math.max(1,Math.min(d.sel[k]|0||1,d.op[k]));}
  if(!Object.hasOwn(CM_F,d.foe||''))d.foe=CM.order[0];return d;}
const cmWon=(d,foe,st)=>st<CM.st.length?d.op[foe]>st:!!(d.beat>>CM.order.indexOf(foe)&1);
const cmLeft=()=>Math.max(0,CM.day-(cmData().n|0)),cmLock=()=>sectFounded()?'':'전투를 한 판 마치면 문파가 열립니다';
/* 결과 저장. win = 이김, cut = 깎은 체력 비율. 받은 것을 돌려준다 */
function cmPay(foe,st,win,cut,rnd=Math.random){
  const S=SECT.load(),d=cmData(S),[,,,gold,scroll,coin,jeol,first]=CM.st[st-1],r={gold:win?gold:Math.floor(gold*Math.max(0,Math.min(1,cut))),scroll:0,coin:0,jeol:0,first:0,open:0,title:''},bit=1<<(st-1);
  if(win){r.scroll=scroll;r.coin=coin;r.jeol=rnd()<jeol?1:0;if(!(d.first&bit)){d.first|=bit;r.first=first;}if(st===d.op[foe]&&st<CM.st.length){r.open=d.op[foe]=d.sel[foe]=st+1;}
    if(st===CM.st.length){d.beat|=1<<CM.order.indexOf(foe);S.titles=S.titles||[];if(d.beat===(1<<CM.order.length)-1&&!S.titles.includes(CM.title)){S.titles.push(CM.title);r.title=CM.title;}}
    coinOf(S).n+=coin;bagOf(S).mat.jeol=(bagOf(S).mat.jeol|0)+r.jeol;addScroll(r.scroll+r.first);}
  store.set('gh-gold',String(ACC.gold+r.gold));rlGold('cm',r.gold);d.foe=foe;SECT.save();return r;}

/* ---------- 그림 ---------- */
const cmImgs={},cmImg=k=>{if(!cmImgs[k]){const i=cmImgs[k]=new Image();i.onload=()=>(i.wait||[]).splice(0).forEach(f=>f());i.src='assets/cm-'+k+'.webp';}return cmImgs[k];};
const cmBg=()=>{if(!cmImgs.bg){cmImgs.bg=new Image();cmImgs.bg.src='assets/duel-arena.webp';}return cmImgs.bg;};
const CM_C=256,CM_AX=[110,110,110,105,128,128],CM_K=.5,CM_POSE={idle:0,walk:1,ready:2,atk:3,ult:4,down:5},CM_FX={palm:0,fist:1,sword:2,pillar:3,claw:4,wave:5};
const cmFoot=()=>(PSPR[P.disc&&PSPR.disc?'disc':P.sect]?.oy||26)-3;   // 발 높이: 바닥 표시와 몸을 같은 자리에 맞춘다
/* 상대 얼굴 (로비 단추·준비 화면). full 이면 온몸 */
/* 둥근 초상에서 얼굴과 어깨가 가운데 오게 하는 자리 [x, y, 너비] (사용자 2027-01-01) */
const CM_FACE={monk:[112,104,112],sword:[110,112,106],heaven:[127,108,118],blood:[154,114,112],poison:[146,122,112]};
function cmFace(cv,foe,full){const im=cmImg(foe),draw=()=>{const g=cv.getContext('2d'),w=cv.width;g.clearRect(0,0,w,w);g.imageSmoothingEnabled=true;if(full){g.drawImage(im,0,0,CM_C,CM_C,w*.06,0,w,w);return;}
    g.save();g.beginPath();g.arc(w/2,w/2,w*.46,0,6.283);g.fillStyle='#2a1420';g.fill();g.clip();const [fx,fy,fs]=CM_FACE[foe];g.drawImage(im,fx-fs/2,fy-fs/2,fs,fs,w*.04,w*.04,w*.92,w*.92);g.restore();g.lineWidth=w*.045;g.strokeStyle='#d9a441';g.beginPath();g.arc(w/2,w/2,w*.46,0,6.283);g.stroke();};
  if(im.complete&&im.naturalWidth)draw();else(im.wait||=[]).push(draw);}

/* ---------- 전투 시작 ---------- */
function cmBuild(foe,st){const F=CM_F[foe],w=P.ld.w;Object.assign(WM,{id:'arena',m:null,obs:[],dec:[],grid:new Map()});GC.clear();
  for(const S of P.ld.cs)if(S)S.lv=P.ld.who==='hero'?CM.hero[P.sect]||2:5;ldRecalc();P.x=-150;P.y=20;P.dx=1;P.dy=0;P.face=1;
  const def=enDef('boss'),hp=cmHp(foe,st,w)*(1-def),e={cm:1,def,po:100,pom:100,brk:0,bl:0,blT:0,blk:0,blD:0,hitT:null,root:0,frz:0,vulT:0,id:++G.eid,t:'boss',x:150,y:20,hp,mhp:hp,spd:CM.spd,r:26,exp:0,flash:0,kx:0,ky:0,ph:0,face:-1,dead:false,st:0,dt:3,nm:F.n,pose:'idle',poseT:0,alpha:1};
  G.enemies.push(e);G.boss=e;$('#bossbar b').textContent=F.n+' · '+st+'단계'+defTag(e);
  G.cm={foe,F,st,mul:CM.st[st-1][2],b:e,left:CM.sec,next:2,ult:0,busy:0,q:[],z:[],s:[],ghost:[],log:[],win:0,say:0,phase:0};ZOOM=cmZoom();$('#hud').classList.add('cmOn');}
function cmBegin(){const C=G.cm;banner(C.F.n+' · '+C.F.t,C.F.tip);SND.sfx('sfx_boss_spawn');}
async function cmStart(){const d=cmData();if(cmLock()||!cmLeft()||state==='play')return false;const F=fighter();if(F.k==='head'&&fightBlock(F.q)){cmSay(fightBlock(F.q));return false;}
  const foe=d.foe,st=d.sel[foe];await Promise.all([cmImg(foe),cmImg('fx'),cmBg()].map(i=>i.decode().catch(()=>{})));
  d.n=(d.n|0)+1;SECT.save();show('#cmM',false);await startGame(null,{foe,st});if(!G.cm||state!=='play'){d.n--;SECT.save();cmRender();show('#cmM',true);return false;}return true;}

/* ---------- 규칙: 받는 피해와 주는 피해 ---------- */
const cmClamp=o=>{o.x=Math.max(CM.x0,Math.min(CM.x1,o.x));o.y=Math.max(CM.y0,Math.min(CM.y1,o.y));};
function cmGuard(e,d,src){const C=G.cm;if(!C||C.win)return 0;const say=(t,c)=>{if(C.say<=0){C.say=.5;text(e.x,e.y-70,t,c,.8);}};
  if(src&&(src===SRC_DOT||src.id==='mist')&&C.F.noPsn){e.pT=0;e.psn=0;say('독 면역','#9be36b');return 0;}
  const dag=((src&&src.w)||P.ld.w)==='dagger'&&!(src&&src.dot);
  if(C.shield>0){if(dag){say('튕겨 냄','#ffe27a');for(let i=0;i<4;i++)part(e.x+rand(-24,24),e.y+rand(-30,10),rand(-120,120),rand(-120,40),.3,'#ffe9a8',3);return 0;}d*=1-CM.guard;}
  if(dag&&C.foe==='heaven')d*=1-CM.strong;if(C.foe==='sword'&&!(src&&src.dot)&&((src&&src.w)||P.ld.w)==='sword')d*=1-CM.blade;return d;}   // 천마는 암기에, 검황은 검에 강하다 (사용자 1/1)

/* 쓰러짐: 잠깐 자세를 보여 준 뒤 결과로 */
function cmFall(e){const C=G.cm;e.hp=1;C.win=CM.down;C.z=[];C.s=[];C.q=[];C.shield=0;e.alpha=1;e.pose='down';G.proj.length=0;SND.sfx('sfx_level_up');banner(C.F.n+' 격파','비무에서 이겼다');for(let i=0;i<40;i++){const a=Math.random()*6.283,s=rand(40,200);part(e.x,e.y,Math.cos(a)*s,Math.sin(a)*s,rand(.4,.9),i%2?C.F.c:'#ffffff',4);}}
const cmSafe=()=>P.inv>0||P.dashT>=-.1||state!=='play';
function cmHurt(pct,z){const C=G.cm;if(cmSafe()||C.win)return false;const b=P.hp;hurt(P.maxHp*pct/100*C.mul);if(P.hp>=b)return false;
  if(z&&z.st)stAdd(z.st);
  if(z&&z.on)z.on();return true;}

/* ---------- 공격 모양 ----------
   k: c 원 · f 부채꼴(h 반각) · l 직선(len 길이, w 너비) · safe 밖이 위험한 원 · str 세로 줄(w 너비, o 짝홀). warn 예고, act 남아 있는 시간(그동안 초당 pct) */
function cmZ(o){const z=Object.assign({t:0,warn:.8,hit:false,c:G.cm.F.c,x:0,y:0},o);G.cm.z.push(z);return z;}
function cmIn(z,x=P.x,y=P.y){const dx=x-z.x,dy=y-z.y,d=Math.hypot(dx,dy);
  if(z.k==='c')return d<z.r;if(z.k==='safe')return d>z.r;if(z.k==='str')return((Math.floor((x-CM.x0)/z.w)%2)+2)%2===z.o;
  if(z.k==='f'){const a=Math.atan2(dy,dx)-z.a;return d<z.r&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<z.h;}
  const t=dx*Math.cos(z.a)+dy*Math.sin(z.a);return t>-10&&t<z.len&&Math.abs(-dx*Math.sin(z.a)+dy*Math.cos(z.a))<z.w/2;}
function cmZones(dt){const C=G.cm;let j=0;for(const z of C.z){z.t+=dt;if(z.fol&&z.t>z.warn){const dx=P.x-z.x,dy=P.y-z.y,l=Math.hypot(dx,dy)||1;z.x+=dx/l*z.fol*dt;z.y+=dy/l*z.fol*dt;}
    if(!z.hit&&z.t>=z.warn){z.hit=true;if(!z.act){if(z.pct&&cmIn(z))cmHurt(z.pct,z);if(z.pct)cmBoom(z);}}
    if(z.hit&&z.act&&cmIn(z)){if(z.ring){if(!cmSafe())cmHurt(z.pct,z);}else stBurn(P.maxHp*z.pct/100*C.mul*dt);}
    if(z.own){z.x=C.b.x;z.y=C.b.y;}if(z.t<z.warn+(z.act||.4))C.z[j++]=z;}C.z.length=j;}
function cmBoom(z){G.shake=Math.max(G.shake,z.pct>30?12:5);SND.sfx(z.pct>30?'sfx_sword_spin':'sfx_sword_energy',{vol:.6,gap:.05});if(z.k==='c')ring(z.x,z.y+cmFoot(),z.r*.3,z.r,.35,z.c);}
/* 날아가는 것: 검·침 */
function cmShots(dt){const C=G.cm;let j=0;for(const s of C.s){s.life-=dt;if(s.home){const w=Math.atan2(P.y-s.y,P.x-s.x);let d=w-s.a;d=Math.atan2(Math.sin(d),Math.cos(d));s.a+=Math.max(-s.home*dt,Math.min(s.home*dt,d));}
    s.x+=Math.cos(s.a)*s.v*dt;s.y+=Math.sin(s.a)*s.v*dt;if(Math.hypot(P.x-s.x,P.y-s.y)<s.r+4&&cmHurt(s.pct,s))s.life=0;if(s.life>0&&s.x>CM.x0-60&&s.x<CM.x1+60&&s.y>CM.y0-60&&s.y<CM.y1+60)C.s[j++]=s;}C.s.length=j;}

/* ---------- 무공 25개. 걸리는 시간(예고 포함)을 돌려준다 ---------- */
const cmAim=()=>Math.atan2(P.y-G.cm.b.y,P.x-G.cm.b.x),cmLater=(t,f)=>G.cm.q.push({t,f});
const cmPose=(p,t)=>{const e=G.cm.b;e.pose=p;e.poseT=t;};
const cmHitPose=(warn,p='atk')=>{cmPose('ready',warn);cmLater(warn,()=>cmPose(p,.4));};
/* dur 초 동안 (x,y)로 미끄러진다 */
const cmSlide=(x,y,dur)=>{const o={x,y};cmClamp(o);G.cm.mv={x0:G.cm.b.x,y0:G.cm.b.y,x:o.x,y:o.y,t:0,d:dur};};
const CM_A={
  monk:[(C,b,a)=>{cmHitPose(.85);cmZ({k:'f',x:b.x,y:b.y,a,h:.55,r:150,warn:.85,pct:10,fx:'fist'});return 1;},
    C=>{cmPose('ready',.5);C.shield=4;C.away=4;SND.sfx('sfx_upgrade',{vol:.6});ring(C.b.x,C.b.y,10,90,.5,'#ffd36b');return .6;},
    (C,b)=>{cmHitPose(1.1,'ult');cmZ({k:'c',x:b.x,y:b.y,r:135,warn:1.1,pct:12,st:'inner',on:()=>{const d=cmAim();P.x+=Math.cos(d)*110;P.y+=Math.sin(d)*110;cmClamp(P);}});return 1.2;},
    (C,b,a)=>{cmHitPose(.9);cmZ({k:'l',x:b.x,y:b.y,a,len:620,w:72,warn:.9,pct:18,fx:'fist'});return 1.1;},
    C=>{cmHitPose(1.5,'ult');cmZ({k:'c',x:P.x,y:P.y,r:170,warn:1.5,pct:40,st:'inner',fx:'palm'});return 1.9;}],
  sword:[(C,b,a)=>{const go=a=>{const L=240,z=cmZ({k:'l',x:b.x,y:b.y,a,len:L,w:52,warn:.65,pct:8,st:'bleed',fx:'slash'});cmPose('ready',.65);cmLater(.65,()=>{cmPose('atk',.35);cmSlide(z.x+Math.cos(a)*(L-30),z.y+Math.sin(a)*(L-30),.14);});};go(a);cmLater(.9,()=>go(cmAim()));return 1.9;},
    (C,b,a)=>{cmHitPose(.7);for(const o of [-.5,0,.5])cmZ({k:'l',x:b.x,y:b.y,a:a+o,len:460,w:46,warn:.7,pct:12,fx:'slash'});return 1;},
    (C,b,a)=>{cmHitPose(.8,'ult');for(const o of [-1.2,0,1.2]){const x=b.x+Math.cos(a+o)*70,y=b.y+Math.sin(a+o)*70;cmZ({k:'c',x,y,r:22,warn:.8,pct:0,mark:1});cmLater(.8,()=>C.s.push({x,y,a:a+o,v:128,r:15,home:1,life:2.8,pct:10,k:'sword'}));}return 1.1;},
    (C,b)=>{cmPose('ready',3.6);cmZ({k:'c',x:b.x,y:b.y,r:100,warn:.8,act:3,pct:8,ring:1,own:1,fx:'blades'});return 3.8;},
    C=>{cmHitPose(1.4,'ult');let x,y;for(let i=0;i<20;i++){const t=Math.random()*6.283,o={x:P.x+Math.cos(t)*170,y:P.y+Math.sin(t)*170};cmClamp(o);x=o.x;y=o.y;if(Math.hypot(P.x-x,P.y-y)>130)break;}cmZ({k:'safe',x,y,r:85,warn:1.4,pct:40,st:'bleed',fx:'rain'});return 1.8;}],
  heaven:[C=>{cmPose('ready',1.2);const go=()=>cmZ({k:'c',x:P.x,y:P.y,r:60,warn:.9,pct:14,fx:'pillar'});go();cmLater(.45,go);cmLater(.9,go);cmLater(1.2,()=>cmPose('atk',.4));return 1.8;},
    (C,b)=>{cmHitPose(1.2,'ult');C.pull=1.2;cmZ({k:'c',x:b.x,y:b.y,r:135,warn:1.2,pct:15,st:'seal',fx:'pillar'});return 1.5;},
    (C,b)=>{const a=Math.atan2(P.dy,P.dx),o={x:P.x-Math.cos(a)*72,y:P.y-Math.sin(a)*72};C.ghost.push({x:b.x,y:b.y,f:b.face,t:.4});for(let i=0;i<16;i++)part(b.x+rand(-20,20),b.y+rand(-50,20),rand(-60,60),rand(-90,0),.5,'#8a3fd0',4);cmClamp(o);b.x=o.x;b.y=o.y;b.alpha=.2;C.fade=.8;SND.sfx('sfx_warning',{vol:.5});const d=cmAim();cmHitPose(.8);cmZ({k:'f',x:b.x,y:b.y,a:d,h:.9,r:135,warn:.8,pct:16,fx:'slash'});return 1;},
    (C,b)=>{const go=(o,w)=>{for(let i=0;i<4;i++)cmZ({k:'l',x:b.x,y:b.y,a:o+i*Math.PI/2,len:900,w:74,warn:w,pct:18,fx:'dark'});};cmHitPose(1,'ult');go(0,1);cmLater(1.1,()=>{cmHitPose(.8,'ult');go(Math.PI/4,.8);});return 2.3;},
    (C,b)=>{cmHitPose(1.6,'ult');cmZ({k:'safe',x:b.x,y:b.y,r:115,warn:1.6,pct:45,st:'seal',fx:'pillars'});return 2;}],
  blood:[(C,b,a)=>{cmHitPose(.75);cmZ({k:'f',x:b.x,y:b.y,a,h:.6,r:145,warn:.75,pct:12,st:'bleed',fx:'claw'});return .9;},
    C=>{cmPose('ready',.8);cmZ({k:'c',x:P.x,y:P.y,r:105,warn:.8,act:6,pct:4,fx:'fog'});return 1;},
    (C,b,a)=>{cmPose('ready',.8);[-1,1].forEach((s,i)=>{const o={x:P.x+Math.cos(a+s*1.4)*200,y:P.y+Math.sin(a+s*1.4)*200},w=.8+i*.55;cmClamp(o);const d=Math.atan2(P.y-o.y,P.x-o.x),z=cmZ({k:'l',x:o.x,y:o.y,a:d,len:420,w:60,warn:w,pct:10,fx:'claw'});C.ghost.push({x:o.x,y:o.y,f:Math.cos(d)<0?-1:1,t:w+.25,run:[z,w,d]});});return 1.7;},
    (C,b,a)=>{cmHitPose(.9);cmZ({k:'l',x:b.x,y:b.y,a,len:250,w:110,warn:.9,pct:12,st:'bleed',fx:'claw',on:()=>{b.hp=Math.min(b.mhp,b.hp+b.mhp*.03);text(b.x,b.y-80,'흡혈 +3%','#ff7a7a',1.2,18);}});return 1.2;},
    C=>{cmHitPose(1.5,'ult');[0,1,0].forEach((o,i)=>cmZ({k:'str',w:140,o:(o+(C.log.length&1))%2,warn:1.5+i*1.1,wait:i*1.1,pct:40,fx:'wave'}));return 4;}],
  poison:[(C,b,a)=>{cmHitPose(.6);for(let i=-2;i<=2;i++){const d=a+i*.34;cmZ({k:'l',x:b.x,y:b.y,a:d,len:420,w:16,warn:.6,pct:0,mark:1});cmLater(.6,()=>C.s.push({x:b.x+Math.cos(d)*20,y:b.y+Math.sin(d)*20,a:d,v:300,r:10,life:2,pct:6,st:'psn',k:'needle'}));}return .9;},
    (C,b,a)=>{cmPose('ready',.8);cmZ({k:'c',x:b.x+Math.cos(a)*60,y:b.y+Math.sin(a)*60,r:62,warn:.8,act:6,pct:3,fol:36,fx:'fog'});return 1;},
    C=>{cmPose('ready',.7);const n=C.z.filter(z=>z.fx==='pool').length;for(let i=0;i<(n>1?1:2);i++){const o=i?{x:P.x+rand(-190,190),y:P.y+rand(-150,150)}:{x:P.x,y:P.y};cmClamp(o);cmZ({k:'c',x:o.x,y:o.y,r:56,warn:.7,act:10,pct:5,fx:'pool'});}return .9;},
    (C,b,a)=>{cmHitPose(.8);cmZ({k:'l',x:b.x,y:b.y,a,len:260,w:96,warn:.8,pct:18,st:'psn',fx:'venom'});return 1.1;},
    C=>{cmHitPose(1.5,'ult');const a=[0,.45,-.45][Math.floor(Math.random()*3)]+(Math.random()<.5?Math.PI:0);cmZ({k:'l',x:P.x-Math.cos(a)*900,y:P.y-Math.sin(a)*900,a,len:1800,w:210,warn:1.5,pct:40,st:'psn',fx:'dragon'});return 2;}]};
/* 다음 무공: 필살은 30% 아래에서 20초마다. 나머지는 같은 것이 이어지지 않게, 닿는 것을 먼저 */
function cmPick(){const C=G.cm,r=C.b.hp/C.b.mhp,d=Math.hypot(P.x-C.b.x,P.y-C.b.y),last=C.log.at(-1);if(r<=CM.at[2]&&C.ult<=0)return 4;
  let L=[0,1,2,...(r<=CM.at[1]?[3]:[])].filter(i=>i!==last);if(C.foe==='monk'&&C.log.slice(-4).includes(1))L=L.filter(i=>i!==1);const near=L.filter(i=>C.F.a[i].r>=d-20);if(near.length&&Math.random()<.75)L=near;return L[Math.floor(Math.random()*L.length)];}
function cmCast(i){const C=G.cm,A=C.F.a[i];C.log.push(i);if(i===4){C.ult=CM.ult;SND.sfx('sfx_warning');}text(C.b.x,C.b.y-92,A.n,i===4?'#ffe27a':C.F.c,1.3,i===4?26:19);C.busy=CM_A[C.foe][i](C,C.b,cmAim());}

/* 거리 벌리기 견제: 상대가 쉬는 동안만 센다(필살을 피해 달아난 것은 세지 않는다). 예고 안에 다가가거나 경공의 무적으로 피한다 */
function cmFar(dt,l){const C=G.cm,R=CM.far,A=CM_FAR[C.foe];C.farGap=Math.max(0,(C.farGap||0)-dt);
  if(C.farW>0){C.farW-=dt;if(l<=R.r){C.farW=0;C.farT=0;C.farGap=1;return;}if(C.farW<=0){C.farT=0;C.farGap=R.gap;if(cmSafe())return;SND.sfx('sfx_sword_spin',{vol:.6});cmPose('atk',.4);if(A.st)stAdd(A.st);if(A.pull)C.drag={t:.32,d:.32,x:P.x,y:P.y};}return;}
  if(C.farGap>0||C.busy>0||C.z.some(z=>!z.hit&&!z.mark))return;C.farT=l>R.r?(C.farT||0)+dt:0;
  if(C.farT>=R.t){C.farW=R.warn;cmPose('ready',R.warn);text(P.x,P.y-66,C.F.n+'의 '+A.n,C.F.c,1.2,18);SND.sfx('sfx_warning',{vol:.5});}}
function cmDrag(dt){const C=G.cm,o=C.drag;if(!o)return;o.t-=dt;const k=Math.min(1,1-o.t/o.d),a=Math.atan2(o.y-C.b.y,o.x-C.b.x),tx=C.b.x+Math.cos(a)*CM.far.to,ty=C.b.y+Math.sin(a)*CM.far.to;P.x=o.x+(tx-o.x)*k;P.y=o.y+(ty-o.y)*k;cmClamp(P);if(k>=1)C.drag=null;}
/* 상대와 나를 잇는 사슬(예고·끌림)과, 가까워졌을 때 보이는 한계 둘레 */
function cmFarArt(){const C=G.cm,l=Math.hypot(P.x-C.b.x,P.y-C.b.y);if(C.win)return;ctx.save();
  if(l>CM.far.r*.8){ctx.globalAlpha=Math.min(.55,(l/CM.far.r-.8)*2);ctx.strokeStyle=C.F.c;ctx.lineWidth=2.5;ctx.setLineDash([10,9]);ctx.beginPath();ctx.arc(C.b.x,C.b.y,CM.far.r,0,6.283);ctx.stroke();ctx.setLineDash([]);}
  if(C.farW>0||C.drag){const k=C.drag?1:1-C.farW/CM.far.warn,x=C.b.x+(P.x-C.b.x)*k,y=C.b.y+(P.y-C.b.y)*k-16;for(const [w,c] of [[9,'#1a0808'],[4,C.F.c]]){ctx.globalAlpha=.9;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(CM_FAR[C.foe].pull?[14,6]:[4,10]);ctx.beginPath();ctx.moveTo(C.b.x,C.b.y-16);ctx.lineTo(x,y);ctx.stroke();}ctx.setLineDash([]);}
  ctx.restore();}

/* ---------- 한 걸음 (12_update 에서 부름). dt 전투 시간, rdt 실제 시간 ---------- */
function cmStep(e,dt,rdt){const C=G.cm;e.flash-=dt;e.sq=0;C.say-=dt;if(e.pT>0&&C.F.noPsn){e.pT=0;e.psn=0;}
  if(C.win){C.win-=dt;P.inv=1;if(C.win<=0){C.won=1;showOver();}return;}
  C.left-=rdt;if(C.left<=0){C.left=0;C.over=1;showOver();return;}
  const r=e.hp/e.mhp,ph=r<=CM.at[2]?2:r<=CM.at[1]?1:0;if(ph>C.phase){C.phase=ph;banner(ph===2?'필살을 준비한다':'기세가 바뀐다',C.F.a[ph+2].n+' · '+C.F.a[ph+2].d);ring(e.x,e.y,10,160,.6,C.F.c);}
  for(const k of ['shield','away','pull','fade'])if(C[k]>0)C[k]-=dt;C.ult-=rdt;C.next-=dt;C.busy-=dt;e.alpha=C.fade>0?1-.8*C.fade/.8:1;
  {const L=C.q;C.q=[];for(const q of L){q.t-=dt;if(q.t<=0)q.f();else C.q.push(q);}}
  if(state!=='play')return;
  cmZones(dt);cmShots(dt);if(state!=='play')return;
  for(const g of C.ghost)g.t-=dt;C.ghost=C.ghost.filter(g=>g.t>0);
  if(e.poseT>0){e.poseT-=dt;if(e.poseT<=0&&C.busy>0)e.pose='idle';}
  const dx=P.x-e.x,dy=P.y-e.y,l=Math.hypot(dx,dy)||1;cmFar(dt,l);cmDrag(dt);if(state!=='play')return;if(C.pull>0&&l>40){P.x-=dx/l*62*dt;P.y-=dy/l*62*dt;cmClamp(P);}
  e.kx=e.ky=0;if(C.mv){const m=C.mv;m.t+=dt;const k=Math.min(1,m.t/m.d);e.x=m.x0+(m.x-m.x0)*k;e.y=m.y0+(m.y-m.y0)*k;if(k>=1)C.mv=null;}
  if(C.busy>0||C.farW>0||C.drag)return;if(Math.abs(dx)>4)e.face=dx<0?-1:1;
  if(e.brk>0||e.frz>0||e.root>0){e.pose='idle';return;}
  if(C.next<=0){if(C.plan==null)C.plan=cmPick();const A=C.F.a[C.plan];if(l<=A.r||C.rush>.9){const i=C.plan;C.plan=null;C.rush=0;C.next=CM.gap[C.phase]*(1-CM.quick*(C.st-1));cmCast(i);return;}
    C.rush=(C.rush||0)+dt;e.pose='walk';e.x+=dx/l*e.spd*3.4*dt;e.y+=dy/l*e.spd*3.4*dt;cmClamp(e);return;}
  const v=C.away>0&&C.foe==='monk'?-.7:l>95?1:l<60?-.3:0;if(v){e.pose='walk';e.x+=dx/l*e.spd*v*dt;e.y+=dy/l*e.spd*v*dt;cmClamp(e);}else e.pose='idle';}

/* ---------- 그리기 (13_render 에서 부름) ---------- */
const cmZoom=()=>{const b=cmBg(),w=(b.naturalWidth||1342)*CM.img,h=(b.naturalHeight||896)*CM.img;return Math.max(CM.zoom,W/w,H/h);};
/* 바닥 그림의 28~80% 가 비무대 바닥이다 */
const cmRect=()=>{const b=cmBg(),w=(b.naturalWidth||1342)*CM.img,h=(b.naturalHeight||896)*CM.img;return[-w/2,-h*.54,w,h];};
function cmCam(cx,cy){const [x,y,w,h]=cmRect(),f=(v,a,b)=>a>b?(a+b)/2:Math.max(a,Math.min(b,v));return[Math.round(f(cx,x,x+w-VW)),Math.round(f(cy,y,y+h-VH))];}
function cmGround(cx,cy){const [x,y,w,h]=cmRect(),b=cmBg();ctx.fillStyle='#120c08';ctx.fillRect(cx-4,cy-4,VW+8,VH+8);ctx.imageSmoothingEnabled=true;if(b.naturalWidth)ctx.drawImage(b,x,y,w,h);cmUnder();ctx.imageSmoothingEnabled=false;}
function cmPath(z,g=0){ctx.beginPath();if(z.k==='c'||z.k==='safe')ctx.arc(z.x,z.y,Math.max(1,z.r+g),0,6.283);else if(z.k==='f'){ctx.moveTo(z.x,z.y);ctx.arc(z.x,z.y,z.r+g,z.a-z.h,z.a+z.h);ctx.closePath();}
  else if(z.k==='l'){const c=Math.cos(z.a),s=Math.sin(z.a),w=z.w/2;ctx.moveTo(z.x-s*w,z.y+c*w);ctx.lineTo(z.x+c*z.len-s*w,z.y+s*z.len+c*w);ctx.lineTo(z.x+c*z.len+s*w,z.y+s*z.len-c*w);ctx.lineTo(z.x+s*w,z.y-c*w);ctx.closePath();}
  else for(let i=z.o;CM.x0+i*z.w<CM.x1;i+=2)ctx.rect(CM.x0+i*z.w,CM.y0-14,Math.min(z.w,CM.x1-CM.x0-i*z.w),CM.y1-CM.y0+28);}
const cmFloor=()=>{ctx.beginPath();ctx.rect(CM.x0-20,CM.y0-20,CM.x1-CM.x0+40,CM.y1-CM.y0+40);};
function cmUnder(){const C=G.cm;ctx.save();ctx.translate(0,cmFoot());ctx.save();cmFloor();ctx.clip();
  for(const z of C.z){if(z.t<(z.wait||0))continue;const pre=!z.hit,k=Math.min(1,(z.t-(z.wait||0))/(z.warn-(z.wait||0)));
    if(z.k==='safe'){if(pre){ctx.globalAlpha=.16+.3*k;ctx.fillStyle='#d8242c';ctx.beginPath();ctx.rect(CM.x0-20,CM.y0-20,CM.x1-CM.x0+40,CM.y1-CM.y0+40);ctx.arc(z.x,z.y,z.r,0,6.283);ctx.fill('evenodd');ctx.globalAlpha=1;ctx.strokeStyle='#d8fff0';ctx.lineWidth=4;ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,6.283);ctx.stroke();ctx.globalAlpha=.25;ctx.fillStyle='#8fffd8';ctx.fill();}}
    else if(pre){const c=z.mark?z.c:'#e02a2a';ctx.globalAlpha=.14+.3*k;ctx.fillStyle=c;cmPath(z);ctx.fill();ctx.globalAlpha=.95;ctx.strokeStyle='#1a0808';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=z.mark?c:'#ff8a7a';ctx.lineWidth=2.5;ctx.stroke();
      if(z.k==='c'&&!z.mark){ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(z.x,z.y,z.r*k,0,6.283);ctx.stroke();}}
    else if(z.act&&!z.ring){const f=Math.min(1,(z.warn+z.act-z.t)*2);ctx.globalAlpha=.42*f;ctx.fillStyle=z.fx==='pool'?'#3f7a1c':z.c;cmPath(z,Math.sin(z.t*4)*3);ctx.fill();ctx.globalAlpha=.75*f;ctx.strokeStyle=z.c;ctx.lineWidth=2;ctx.stroke();
      for(let i=0;i<9;i++){const a=i*2.4+z.t*(i%2?.5:-.4),q=z.r*(.2+.75*((i*.37)%1)),s=z.fx==='pool'?5+3*Math.sin(z.t*5+i):z.r*.32;ctx.globalAlpha=(z.fx==='pool'?.8:.2)*f;ctx.fillStyle=z.fx==='pool'?'#b6f06a':z.c;ctx.beginPath();ctx.arc(z.x+Math.cos(a)*q,z.y+Math.sin(a)*q,s,0,6.283);ctx.fill();}}
    else if(!z.act&&!z.mark&&z.k!=='safe'){const f=1-(z.t-z.warn)/.4;ctx.globalAlpha=.55*f;ctx.fillStyle=z.c;cmPath(z);ctx.fill();ctx.globalAlpha=.8*f;ctx.fillStyle='#fff';if(z.k==='l'){cmPath({...z,w:z.w*.35*f});ctx.fill();}}}
  ctx.restore();ctx.globalAlpha=1;ctx.restore();}
function cmArt(k,x,y,w,a=0,al=1,fy=1){const im=cmImg('fx');if(!im.naturalWidth)return;ctx.save();ctx.globalAlpha=Math.max(0,al);ctx.imageSmoothingEnabled=true;ctx.translate(x,y);ctx.rotate(a);ctx.scale(1,fy);ctx.drawImage(im,CM_FX[k]*CM_C,0,CM_C,CM_C,-w/2,-w/2,w,w);ctx.restore();}
/* 맞는 순간의 그림. 부채꼴·직선은 방향대로 */
function cmHitArt(z){const t=(z.t-z.warn)/.4,f=1-t,ca=Math.cos(z.a||0),sa=Math.sin(z.a||0),fy=ca<0?-1:1;
  if(z.fx==='palm')cmArt('palm',z.x,z.y-60*(1-Math.min(1,t*4)),z.r*2.1,0,f*1.4);
  else if(z.fx==='fist'){const L=z.k==='l'?z.len:z.r;cmArt('fist',z.x+ca*L*Math.min(1,.35+t),z.y+sa*L*Math.min(1,.35+t),z.k==='l'?170:150,z.a,f*1.6,fy);}
  else if(z.fx==='claw'){const L=z.k==='l'?z.len*(.3+.5*t):z.r*.6;cmArt('claw',z.x+ca*L,z.y+sa*L,z.k==='l'?170:180,z.a,f*1.6,fy);}
  else if(z.fx==='pillar')cmArt('pillar',z.x,z.y-z.r*.55,Math.max(150,z.r*2),0,f*1.6);
  else if(z.fx==='pillars')for(let i=0;i<16;i++){const x=CM.x0+((i*.618)%1)*(CM.x1-CM.x0),y=CM.y0+((i*.377)%1)*(CM.y1-CM.y0);if(Math.hypot(x-z.x,y-z.y)>z.r+50)cmArt('pillar',x,y-50,170,0,f*1.5);}
  else if(z.fx==='rain')for(let i=0;i<34;i++){const x=CM.x0+((i*.618)%1)*(CM.x1-CM.x0),y=CM.y0+((i*.377)%1)*(CM.y1-CM.y0);if(Math.hypot(x-z.x,y-z.y)>z.r+20)cmArt('sword',x,y-120*Math.max(0,1-t*3)-30,110,Math.PI/2,f*1.6);}
  else if(z.fx==='wave')for(let i=z.o;CM.x0+i*z.w<CM.x1;i+=2)for(let j=0;j<4;j++)cmArt('wave',CM.x0+(i+.5)*z.w,CM.y0+70+j*140,z.w*1.12,0,f*1.4);
  else if(z.fx==='slash'){const n=z.k==='f'?1:3;ctx.save();ctx.globalAlpha=f;ctx.translate(z.x,z.y);ctx.rotate(z.a);for(let i=0;i<n;i++){const r=z.k==='f'?z.r*.85:z.len*(.3+.3*i),h=z.k==='f'?z.h:.22;ctx.strokeStyle=z.c;ctx.lineWidth=16*f+4;ctx.beginPath();ctx.arc(0,0,r,-h,h);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=6*f+1;ctx.stroke();}ctx.restore();}
  else if(z.fx==='venom'||z.fx==='dragon')for(let i=0;i<(z.fx==='dragon'?26:7);i++){const q=z.len*((i+.5)/(z.fx==='dragon'?26:7)),o=Math.sin(i*1.7+z.t*9)*z.w*.28,r=z.w*(.2+.1*Math.sin(i*2.3))*(.6+t);ctx.globalAlpha=f*.6;ctx.fillStyle=i%2?'#5fae2e':'#c6ff7a';ctx.beginPath();ctx.arc(z.x+ca*q-sa*o,z.y+sa*q+ca*o,r,0,6.283);ctx.fill();}}
function cmBody(im,p,x,y,face,al,white){ctx.save();ctx.globalAlpha=al;ctx.imageSmoothingEnabled=true;ctx.translate(x,y);if(face<0)ctx.scale(-1,1);if(white)ctx.filter='brightness(1.9)';ctx.drawImage(im,p*CM_C,0,CM_C,CM_C,-CM_AX[p]*CM_K,-248*CM_K,CM_C*CM_K,CM_C*CM_K);ctx.restore();}
function cmDraw(e){const C=G.cm,im=cmImg(C.foe),y=e.y+cmFoot();if(!im.naturalWidth)return;
  ctx.globalAlpha=.4*e.alpha;ctx.fillStyle='#120c08';ctx.beginPath();ctx.ellipse(e.x,y,34,10,0,0,6.283);ctx.fill();ctx.globalAlpha=1;
  for(const g of C.ghost){let {x,y:gy}=g;if(g.run){const [z,w,a]=g.run,k=Math.max(0,Math.min(1,(z.t-w+.08)/.25));x+=Math.cos(a)*z.len*k;gy+=Math.sin(a)*z.len*k;}cmBody(im,g.run&&g.run[0].t>g.run[1]-.08?3:2,x,gy+cmFoot(),g.f,.5);}
  let p=CM_POSE[e.pose]??0;if(e.pose==='walk')p=(G.ct*5|0)%2;const bob=e.pose==='idle'?Math.sin(G.ct*3)*1.5:0;cmBody(im,p,e.x,y+bob,e.face,e.alpha,e.flash>0&&!C.win);
  if(C.foe==='heaven'&&!C.win){ctx.globalAlpha=.22+.08*Math.sin(G.ct*5);ctx.strokeStyle='#b06bff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(e.x,y-48,46,60,0,0,6.283);ctx.stroke();}
  if(C.shield>0){{ctx.globalAlpha=.55+.2*Math.sin(G.ct*12);ctx.strokeStyle='#ffd36b';ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(e.x,y-48,56,68,0,0,6.283);ctx.stroke();ctx.globalAlpha=.16;ctx.fillStyle='#ffe9a0';ctx.fill();}}
  ctx.globalAlpha=1;}
function cmOver(){const C=G.cm,fo=cmFoot();ctx.save();ctx.translate(0,fo);cmFarArt();
  for(const z of C.z){if(z.hit&&!z.act&&!z.mark)cmHitArt(z);if(z.fx==='blades'&&z.hit)for(let i=0;i<6;i++){const a=z.t*5+i*1.047;cmArt('sword',z.x+Math.cos(a)*78,z.y-12+Math.sin(a)*78,80,a+Math.PI/2);}}
  for(const s of C.s){if(s.k==='sword')cmArt('sword',s.x,s.y-14,92,s.a);else{ctx.save();ctx.translate(s.x,s.y-14);ctx.rotate(s.a);ctx.strokeStyle='#13240a';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-22,0);ctx.lineTo(10,0);ctx.stroke();ctx.strokeStyle='#c6ff7a';ctx.lineWidth=3.5;ctx.stroke();ctx.restore();}}
  ctx.restore();ctx.globalAlpha=1;}
const cmHud=()=>{const C=G.cm;return[mmss(Math.ceil(C.left)),'천마레이드 '+C.st+'단계'];};

/* ---------- 결과 ---------- */
function cmEnd(){const C=G.cm;if(C.done)return;C.done=1;state='over';$('#hud').classList.remove('on','cmOn');$('#bossbar').classList.remove('on');consReturn();
  const win=!!C.won,cut=1-Math.max(0,C.b.hp)/C.b.mhp,r=cmPay(C.foe,C.st,win,cut),box=cmRes(),c=el_('div','cmCard'),cv=el_('canvas');cv.width=cv.height=160;cmFace(cv,C.foe);box.textContent='';SND.sfx(win?'sfx_reward':'sfx_hurt');
  c.append(cv,el_('h3',win?'win':'',win?'승리':'패배'),el_('p',null,C.F.n+' '+C.st+'단계 · '+(win?mmss(Math.round(CM.sec-C.left))+' 만에 격파':C.over?'시간이 다 됐습니다':G.quit?'포기했습니다':'쓰러졌습니다')));
  if(!win)c.append(el_('p','cmDim','깎은 체력 '+Math.floor(cut*100)+'%'));
  const g=el_('div','cmGain'),add=(ic,t)=>{const e=el_('span'),i=el_('img');if(ic){i.src=ic;i.alt='';e.append(i);}e.append(t);g.append(e);};if(r.gold)add(ITIC.gold||'','은자 +'+fmt(r.gold));if(r.scroll)add(ITIC.frag,'비급 조각 +'+r.scroll);if(r.first)add(ITIC.frag,'첫 승리 비급 조각 +'+r.first);if(r.coin)add(ITIC.coin,'무훈 코인 +'+r.coin);if(r.jeol)add(ITIC.jeol,'절세 비급 조각 +1');if(r.title)add('','칭호 「'+r.title+'」');c.append(g);
  if(r.open)c.append(el_('p','cmOpen',C.F.n+' '+r.open+'단계가 열렸습니다'));
  const b=el_('div','btns');b.append(btn_('svBtn','로비로',()=>{show('#cmR',false);toLobby();}),btn_('svBtn red','다음 비무 '+cmLeft()+'/'+CM.day,()=>{show('#cmR',false);toLobby();cmOpen();}));c.append(b);box.append(c);show('#cmR',true);b.lastChild.focus({preventScroll:true});}
function cmRes(){let m=$('#cmR');if(!m){m=el_('section','screen modal');m.id='cmR';m.setAttribute('aria-label','천마레이드 결과');$('#stage').append(m);}return m;}

/* ---------- 준비 화면: 상대와 단계, 출전할 사람을 고른다 ---------- */
let cmBody_=null;
const cmSay=t=>{const e=$('#cmM .z-toast');if(!e||!$('#cmM').classList.contains('on')){devToast('',t);return;}e.textContent=t;e.classList.add('on');clearTimeout(cmSay.t);cmSay.t=setTimeout(()=>e.classList.remove('on'),1800);};
function cmOpen(){const why=cmLock();if(why){devToast('',why);return;}SND.sfx('sfx_click');sectTick();cmBody_||=msScreen('cmM','천마레이드');cmRender();show('#cmM',true);}
function cmRender(){if(!cmBody_)return;const d=cmData(),F=CM_F[d.foe],left=cmLeft(),me=fighter(),w=cmW(me),keep=cmBody_.querySelector('.cmIn')?.scrollTop||0,op=d.op[d.foe],sel=d.sel[d.foe];cmBody_.textContent='';
  const pick=el_('div','cmWho cmFoe');pick.setAttribute('role','group');pick.setAttribute('aria-label','상대');for(const k of CM.order){const b=btn_('',null,()=>{d.foe=k;SECT.save();SND.sfx('sfx_click');cmRender();cmBadge();}),c=el_('canvas');c.width=c.height=96;cmFace(c,k);b.setAttribute('aria-pressed',String(k===d.foe));b.append(c,el_('b',null,CM_F[k].n),el_('small',null,cmWon(d,k,CM.st.length)?'모두 격파':d.op[k]+'단계'));pick.append(b);}
  const top=el_('div','raidTop'),cv=el_('canvas'),t=el_('div'),box=el_('div','cmIn'),L=el_('div'),R=el_('div');cv.width=cv.height=256;cmFace(cv,d.foe,1);cv.setAttribute('aria-label',F.n);top.style.backgroundImage='linear-gradient(90deg,#120c0800 25%,#120c08e6 60%),url(assets/duel-arena.webp)';
  t.append(el_('small',null,F.t),el_('b','raidN',F.n),el_('span',null,F.tip));if(d.beat)t.append(el_('span','raidBest',CM.st.length+'단계 격파 '+CM.order.filter((_,i)=>d.beat>>i&1).length+'/'+CM.order.length));top.append(cv,t);L.append(pick,top);
  const atk=el_('div','raidAtk');for(const x of F.a){const e=el_('p');e.append(el_('b',null,x.n),el_('span',null,x.d));atk.append(e);}{const A=CM_FAR[d.foe],e=el_('p');e.append(el_('b',null,A.n),el_('span',null,'멀리 떨어져 있으면 '+[A.pull&&'끌어당김',A.st&&ST[A.st].n].filter(Boolean).join('과 ')+'. 다가가거나 경공으로'));atk.append(e);}L.append(atk);
  const st=el_('div','cmSt');st.setAttribute('role','group');st.setAttribute('aria-label','단계');CM.st.forEach((s,i)=>{const b=btn_('',null,()=>{d.sel[d.foe]=i+1;SECT.save();cmRender();});b.append(el_('b',null,(i+1)+'단계'),el_('small',null,i<op?'Lv'+s[0]:'잠김'));b.disabled=i>=op;b.setAttribute('aria-pressed',String(sel===i+1));if(cmWon(d,d.foe,i+1))b.classList.add('done');st.append(b);});
  const s=CM.st[sel-1],pz=el_('div','cmPz');[['은자 '+fmt(s[3])],['비급 조각 '+s[4]],['무훈 코인 '+s[5]],...(s[6]?[['절세 비급 조각 '+s[6]*100+'%']]:[]),...(d.first>>(sel-1)&1?[]:[['첫 승리 비급 조각 '+s[7],'on']])].forEach(([x,c])=>pz.append(el_('span',c||'',x)));
  const who=el_('div','cmWho'),on=me.g||(me.k==='head'?'head':me.s);who.setAttribute('role','group');who.setAttribute('aria-label','출전할 사람');
  for(const [pk,n] of [['hwasan','무당 호법'],['head','장문인'],['dang','당문 호법']]){const q=pk==='head'?DISC.head():DISC.guard(pk),b=btn_('',null,()=>{lbPick(pk);cmRender();}),c=el_('canvas');c.width=c.height=96;b.disabled=pk==='head'&&!q;b.setAttribute('aria-pressed',String(pk===on));if(q)lbFace(c,{k:'q',id:q.id});else if(pk!=='head')lbFace(c,{k:'hero',s:pk});b.append(c,el_('b',null,q?q.n:n),el_('small',null,q?'Lv'+q.lv+' · '+WPN[eqWeapon(q.eq)].n:pk==='head'?'없음':n));who.append(b);}
  R.append(el_('h3',null,'단계'),st,pz,el_('h3',null,'출전'),who);const why=me.k==='head'?fightBlock(me.q):'';
  R.append(el_('p','cmTip',why||(w==='dagger'&&d.foe==='heaven'?'천마는 암기 피해를 60% 줄입니다. 가까이서 싸우는 무기가 유리합니다.':w==='dagger'&&F.dag!==1?'암기는 한 사람을 상대로 약해서, 암기로 싸우면 상대 체력이 '+F.dag+'배로 줄어듭니다.':w==='sword'&&d.foe==='sword'?'검 피해가 25% 줄어듭니다. 다른 무기가 유리합니다.':me.k!=='head'?'기본 호법은 레벨이 없어 무공이 낮은 단계로 시작합니다. 3단계부터는 제자로 겨루세요.':'장착한 무공이 모두 최대 레벨로 시작합니다. 제한 시간 3분.')));
  box.append(L,R);const go=btn_('duelGo',left?'비무 시작':'오늘 비무를 모두 마쳤습니다',cmStart);go.disabled=!left||!!why;const foot=el_('div','duelFoot');foot.append(go);
  cmBody_.append(msHead('cmM','천마레이드',el_('span','duelLeft','오늘 '+left+'/'+CM.day+'번')),box,foot);box.scrollTop=keep;}
/* 로비의 둥근 단추: 고른 상대의 얼굴 */
function cmLobby(){for(const [pre,host] of [['l','#lobby .lz'],['p','#lobby .pv2']]){const b=btn_('raidB cmB',null,cmOpen),cv=el_('canvas');cv.width=cv.height=192;b.id=pre+'zCm';b.setAttribute('aria-label','천마레이드');b.append(cv,el_('b',null,'천마레이드'),el_('i'));$(host).insertBefore(b,$(host+' .z-toast'));}cmBadge();}
function cmBadge(){const lock=cmLock(),d=lock?null:cmData(),f=d?d.foe:'heaven';document.querySelectorAll('.cmB').forEach(e=>{e.classList.toggle('lock',!!lock);e.querySelector('i').textContent=lock?'잠김':cmLeft()+'/'+CM.day;if(e.dataset.b!==f){e.dataset.b=f;cmFace(e.querySelector('canvas'),f);}});}
cmLobby();
