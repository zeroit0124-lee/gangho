/* ---------- 내 제자 (커스텀 캐릭터) · 외공 / 심법 ---------- */
const DGK=['g0','g3','g4'],NGMAX=8;
var MUG={
 sj:{ic:'mi_SW01',n:'삼재검법',g:0,t:'main',ln:'sword',hz:'三',c:'#9fc3ff',d:'앞쪽 부채꼴 베기. 기본 검법'},
 bd:{ic:'mi_DG01',n:'비도술',g:0,t:'main',ln:'dagger',hz:'飛',c:'#e6e0c8',d:'가장 가까운 적에게 비도를 던진다. 기본 암기'},
 tn:{n:'토납법',g:0,t:'sim',hz:'吐',c:'#9be3b0',d:'40초마다 생명력 8% 회복'},
 hw:{n:'곤원공',g:1,t:'sim',hz:'元',c:'#ffb070',cost:2,buy:['gold',2000],d:'공격력 +10%'},
 tc:{n:'태청심법',g:2,t:'sim',hz:'淸',c:'#a8d8ff',cost:3,buy:['geum',4],d:'받는 피해 -10% · 공격 간격 -8%'},
 ny:{n:'낙엽검법',g:1,t:'ext',ln:'sword',hz:'葉',c:'#9be36b',cost:2,buy:['gold',1500],d:'벨 때마다 잎사귀 검기가 여러 갈래로 날아간다'},
 cj:{n:'철질려',g:1,t:'ext',ln:'dagger',hz:'菱',c:'#c8ccd8',cost:2,buy:['gold',1500],d:'마름쇠를 뿌려 밟은 적을 느리게 하고 피해'},
 iyc:{n:'이연참',g:1,t:'ext',ln:'sword',ic:'sk_dbl_h',cost:2,buy:['gold',2000],up:['hwasan',3],d:'벨 때 확률로 한 번 더 벤다'},
 gt:{n:'관일표',g:1,t:'ext',ln:'dagger',ic:'sk_pierce_d',cost:2,buy:['gold',1500],up:['dang',2],d:'비도가 일직선의 적을 꿰뚫는다'},
 md:{n:'단장독침',g:1,t:'ext',ln:'dagger',ic:'sk_poison_d',cost:2,buy:['gold',2000],up:['dang',3],d:'비도에 독을 발라 지속 피해'},
 mh:{n:'매화검법',g:2,t:'ext',ln:'sword',hz:'梅',c:'#ff9ac0',cost:3,buy:['geum',3],d:'꽃잎 검기가 원형으로 퍼져 주변을 벤다'},
 py:{n:'폭우이화',g:2,t:'ext',ln:'dagger',hz:'針',c:'#dfe7f0',cost:3,buy:['geum',3],d:'바늘을 부채꼴로 쏟아낸다'},
 gj:{ic:'mi_EX01',n:'금종조',g:2,t:'ext',hz:'鐘',c:'#ffd36b',cost:3,buy:['geum',4],d:'주기적으로 피해 1회를 막는 금빛 보호막'},
 ygs:{n:'어검술',g:2,t:'ext',ln:'sword',ic:'sk_fly_h',cost:3,buy:['geum',3],up:['hwasan',2],d:'베기마다 비검이 날아가 꿰뚫는다'},
 yb:{n:'연환비도',g:2,t:'ext',ln:'dagger',ic:'sk_bounce_d',cost:3,buy:['geum',3],up:['dang',6],d:'맞힌 비도가 다음 적에게 튕긴다'},
 nj:{n:'뇌전일섬',g:3,t:'ext',ln:'sword',hz:'雷',c:'#8fd0ff',cost:4,frag:5,unlock:['gold',1500],d:'번개 검기가 적 사이를 튀며 연쇄 피해'},
 hy:{n:'혈영보',g:3,t:'ext',hz:'血',c:'#ff6070',cost:3,frag:5,unlock:['gold',1500],d:'대시 경로에 핏빛 잔상이 남아 적을 벤다'},
 moon:{n:'월하난무',g:3,t:'ext',ln:'sword',ic:'sk_moon',cost:4,ref:'moon',up:['hwasan',4],d:'달빛 검기가 적 위로 내리꽂힌다'},
 mist:{n:'만천독무',g:3,t:'ext',ln:'dagger',ic:'sk_mist',cost:4,ref:'mist',up:['dang',4],d:'지나간 자리에 독안개'},
 tjh:{n:'태극혜검',g:4,t:'ext',ln:'sword',ic:'sk_neigong',cost:5,ref:'tjh',up:['hwasan',5],d:'태극 검진이 주변을 연속으로 벤다'},
 tdg:{n:'천독마공',g:4,t:'ext',ln:'dagger',ic:'sk_ult_d',cost:5,ref:'tdg',up:['dang',5],d:'독기를 폭발시켜 넓은 범위를 중독'}};
for(const k of ['ny','cj','mh','py','nj','hy','tn','hw','tc'])MUG[k].ic='mi_'+k;   // 그림 아이콘 9종(martial3)
(()=>{for(const [k,m] of Object.entries(MUG)){if(m.ic)continue;const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');
  const gr=g.createRadialGradient(48,40,6,48,48,60);gr.addColorStop(0,'#3a3226');gr.addColorStop(1,'#120f0b');g.fillStyle=gr;g.fillRect(0,0,96,96);
  g.strokeStyle=m.c;g.globalAlpha=.55;g.lineWidth=3;g.strokeRect(5,5,86,86);g.globalAlpha=1;g.fillStyle=m.c;g.shadowColor=m.c;g.shadowBlur=14;
  g.font='bold 58px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(m.hz,48,52);SKI['mg_'+k]=c.toDataURL();}})();
const icOf=k=>MUG[k].ic||('mg_'+k);
/* 옛 빌드의 「내 제자」 탭은 제자가 1명 이상이라고 가정한다. 0명이면 list 를 빼고 noDisc 표시로 저장해, 옛 빌드는 기본 제자를 스스로 만들고
   새 빌드는 손대지 않은(Lv1·경험치 0) 그 제자를 다시 뺀다. */
function packMg2(d){if(d&&d.list&&!d.list.length)return JSON.stringify(Object.assign({},d,{list:undefined,noDisc:1}));if(d)delete d.noDisc;return JSON.stringify(d);}
function unpackMg2(d){if(!d.noDisc)return;const q=d.list&&d.list[0];if(!d.list||(d.list.length===1&&q.n==='대제자'&&(q.lv|0)<=1&&!q.exp&&!q.post)){d.list=[];d.use=0;d.cur=0;}delete d.noDisc;}
var DISC={d:null,load(){if(this.d)return this.d;let d=null;try{d=JSON.parse(store.get('gh-mg2')||'null');}catch(_){}
    if(d)unpackMg2(d);
    if(!d){d={own:{},frag:{},use:0,list:[],cur:0,ver:2,pos:{head:null,elder:[]}};const L=MG.load();
      if(L.hwasan[3])d.own.iyc=1;if(L.hwasan[2])d.own.ygs=1;if(L.dang[2])d.own.gt=1;if(L.dang[3])d.own.md=1;if(L.dang[4])d.own.yb=1;this.d=d;this.save();}
    d.own=d.own||{};d.frag=d.frag||{};if(!d.list){d.list=[{id:1,n:'대제자',lv:1,exp:0,eq:d.eq||{main:'sj',ext:[],sim:'tn'},post:null}];d.cur=0;delete d.eq;}for(const q of d.list){if(!q.look&&window.DYEK)q.look={robe:DYEK.robe[(q.id|0)%7],hair:'blk'};q.st=q.st||{hp:0,ng:0,wu:0};q.pt=q.pt||0;if(q.eq)q.eq.ext=q.eq.ext||[];q.lv=q.lv||1;q.exp=q.exp||0;}if(!(d.cur<d.list.length))d.cur=0;this.d=d;if(typeof discMigrate==='function')discMigrate(d);mergeScroll(d);return d;},
  save(){if(this.d&&typeof syncMirror==='function'&&this.d.ver===2)syncMirror(this.d);store.set('gh-mg2',packMg2(this.d));},
  own(k){const m=MUG[k];if(!m)return false;if(m.g===0||this.load().own[k])return true;if(m.ref)return MG.unl(m.ref);return !!this.load().own[k];},
  use(){return !!this.load().use;},setUse(v){const d=this.load();if(!!d.use===!!v)return;d.use=v?1:0;this.save();},
  eq(){const q=this.cur();return q?q.eq:null;},cur(){const d=this.load();return d.list[d.cur]||null;},
  ngMax(q){q=q||this.cur();return q?7+q.lv+((q.st&&q.st.ng)|0):0;},line(){return eqWeapon(this.eq())==='sword'?'sword':'dagger';},body(){return this.line()==='sword'?'hwasan':'dang';},
  ng(q){q=q||this.cur();if(!q)return 0;const e=q.eq;return [...e.cs.slice(1),e.ex,e.si,e.mv].reduce((n,k)=>n+((k&&MUG[k]&&MUG[k].cost)||0),0);}};
function discLabel(){return fighterLabel();}
const NUPS={
 ny:{name:'낙엽검법',ic:'mi_ny',max:5,d:()=>`벨 때마다 잎사귀 검기 ${P.ny?(2+P.ny)+'갈래 → ':''}${3+(P.ny||0)}갈래 (피해 증가)`,ap:()=>{P.ny=(P.ny||0)+1;}},
 cj:{name:'철질려',ic:'mi_cj',max:5,d:()=>`마름쇠 ${P.cj?P.cj+'단계 → ':''}${(P.cj||0)+1}단계 (범위·피해 증가, 주기 단축)`,ap:()=>{P.cj=(P.cj||0)+1;}},
 mh:{name:'매화검법',ic:'mi_mh',max:5,d:()=>`꽃잎 검기 ${P.mh?P.mh+'단계 → ':''}${(P.mh||0)+1}단계 (범위·피해 증가, 주기 단축)`,ap:()=>{P.mh=(P.mh||0)+1;}},
 py:{name:'폭우이화',ic:'mi_py',max:5,d:()=>`바늘 ${P.py?(8+3*P.py)+'개 → ':''}${11+3*(P.py||0)}개 (주기 단축)`,ap:()=>{P.py=(P.py||0)+1;}},
 gj:{name:'금종조',ic:'mi_EX01',max:5,d:()=>`보호막 재생 ${P.gj?Math.max(8,20-3*(P.gj-1))+'초 → ':''}${Math.max(8,20-3*(P.gj||0))}초마다`,ap:()=>{P.gj=(P.gj||0)+1;if(P.gj===1)P.gjT=1;}},
 nj:{name:'뇌전일섬',ic:'mi_nj',max:5,d:()=>`번개가 ${P.nj?(3+P.nj)+'명 → ':''}${4+(P.nj||0)}명까지 튄다 (피해 증가, 주기 단축)`,ap:()=>{P.nj=(P.nj||0)+1;}},
 hy:{name:'혈영보',ic:'mi_hy',max:5,d:()=>`대시 잔상 ${P.hy?P.hy+'단계 → ':''}${(P.hy||0)+1}단계 (피해·지속 증가)`,ap:()=>{P.hy=(P.hy||0)+1;}}};
/* 제자 출전: 외형·이름·레벨/오성 보너스·기본 약화값 (무공은 36_loadout) */
function discApply(C0){P.disc=1;PSPR.disc=buildDiscSpr(P.sect,C0.look||{});P.dname=C0.n+' Lv'+C0.lv;const st=C0.st||{};P.dmgK=newbieK(C0.lv);P.bonus+=.02*(C0.lv-1)+.03*(st.wu|0);
  if(P.sect==='hwasan'){P.range=58;P.swing=0.8;P.targets=2;P.mdmg=0.85;}else{P.rate=1.0;P.ddm=0.85;}}
function discDrop(e,d){const D=DISC.load();for(const k of ['nj','hy']){if(DISC.own(k))continue;const m=MUG[k];if(m.ln&&m.ln!==P.ld.w)continue;const p=(d.boss?0.4:d.elite?0.12:0)*(1+perOf(P.ld.q,'frag'));
  const n=p?dropN(p):0;if(n){addScroll(n);G.frags=G.frags||{};G.frags[k]=(G.frags[k]|0)+n;text(e.x,e.y-e.r-54,'비급 조각 +'+n,'#ff9ab0');SND.sfx('sfx_pickup');}}}
function discLeaf(){const a0=Math.atan2(P.dy,P.dx),n=2+P.ny;for(let i=0;i<n;i++){const a=a0+(i/(n-1)-.5)*.8;G.np.push({x:P.x,y:P.y-6,vx:Math.cos(a)*380,vy:Math.sin(a)*380,life:.55*P.natureArea,r:9,dmg:18*atkMul()*(1+.12*(P.ny-1)),pierce:2,hits:[],sh:'leaf',src:P.ld.byId.ny});}}
function nearFrom(x,y,R,skip){let best=null,bd=R*R;query(x,y,R,tmp);for(const e of tmp){if(e.dead||skip.includes(e.id))continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;best=e;}}return best;}
function discUpdate(dt){const am=atkMul();
  if(P.tnP){P.tnT-=dt;if(P.tnT<=0){P.tnT=P.tnP;if(P.hp<P.maxHp){heal(P.maxHp*.08);text(P.x,P.y-44,'토납법','#9be3b0');}}}
  if(P.gj&&!P.shield){P.gjT=(P.gjT==null?1:P.gjT)-dt;if(P.gj&&P.gjT<=0){P.shield=1;P.gjA=0;ring(P.x,P.y,30,10,.35,'#ffd36b');}}
  if(P.cj){P.cjT=(P.cjT||1)-dt;if(P.cjT<=0){P.cjT=Math.max(2.2,5-.6*(P.cj-1))*P.cdK;const tg=nearest(260);const x=tg?tg.x:P.x+P.dx*80,y=tg?tg.y:P.y+P.dy*80;G.dz.push({x,y,r:(42+6*P.cj)*(P.sx.cj?1.15:1)*P.natureArea,t:4,k:0,kind:'cj',seed:Math.random()*1000});SND.sfx('sfx_dart',{vol:.35,rate:.7});}}
  if(P.mh){P.mhT=(P.mhT||1.5)-dt;if(P.mhT<=0){P.mhT=Math.max(2,4.5-.5*(P.mh-1))*P.cdK;const R=(90+14*P.mh)*(P.sx.mh?1.15:1)*P.natureArea;SND.sfx('sfx_sword_spin',{vol:.5,rate:1.2});ring(P.x,P.y,10,R,.45,'#ff9ac0');bfx('mh',P.x,P.y-12,R*2.4,.5);
    for(let q=0;q<10;q++){const a=q/26*6.283;part(P.x+Math.cos(a)*20,P.y+Math.sin(a)*20,Math.cos(a)*R*2.2,Math.sin(a)*R*2.2,.45,q%3?'#ff9ac0':'#ffffff',3);}
    query(P.x,P.y,R,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-P.x,e.y-P.y)>R+e.r)continue;damage(e,30*am*(1+.2*(P.mh-1)),e.x-P.x,e.y-P.y,140,false,true,true,P.ld.byId.mh);}}}
  if(P.py){P.pyT=(P.pyT||1.2)-dt;if(P.pyT<=0){P.pyT=Math.max(1.6,3.5-.35*(P.py-1))*P.cdK;const tg=nearest(520);const b=tg?Math.atan2(tg.y-P.y,tg.x-P.x):Math.atan2(P.dy,P.dx);const n=8+3*P.py+(P.sx.py?3:0)+(P.ld.art==="py"?P.artCount:0);SND.sfx('sfx_dart',{vol:.5,rate:1.3});bfx('py',P.x+Math.cos(b)*70,P.y-6+Math.sin(b)*70,200,.4,b);
    for(let i=0;i<n;i++){const a=b+(i/(n-1)-.5)*1.1+rand(-.04,.04),sp=rand(520,640);G.np.push({x:P.x,y:P.y-6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.7*P.natureArea,r:6,dmg:12*am*(1+.15*(P.py-1)),pierce:1,hits:[],sh:'needle',src:P.ld.byId.py});}}}
  if(P.nj){P.njT=(P.njT||1)-dt;if(P.njT<=0){P.njT=Math.max(1.4,3.2-.35*(P.nj-1))*P.cdK;let cur=nearest(320);if(cur){SND.sfx('sfx_sword_energy',{vol:.45,rate:1.5});let px=P.x,py=P.y-10;const ids=[];const n=3+P.nj+(P.sx.nj?1:0);
    for(let k=0;k<n&&cur;k++){G.bolts.push({x0:px,y0:py,x1:cur.x,y1:cur.y-8,t:.22});damage(cur,28*am*(1+.2*(P.nj-1)),cur.x-px,cur.y-py,80,false,false,true,P.ld.byId.nj);bfx('nj',cur.x,cur.y-36,100,.3);ids.push(cur.id);px=cur.x;py=cur.y-8;
      let nb=null,bd=170*170;query(px,py,170,tmp);for(const o of tmp){if(o.dead||ids.includes(o.id))continue;const d2=(o.x-px)**2+(o.y-py)**2;if(d2<bd){bd=d2;nb=o;}}cur=nb;}}}}
  if(P.hy&&P.dashT>0&&!P.hyOn){P.hyOn=1;bfx('hy',P.x,P.y-14,140,.45,Math.atan2(P.dvy,P.dvx));}if(P.dashT<=0)P.hyOn=0;
  if(P.hy&&P.dashT>0){P.hyk=(P.hyk||0)-dt;if(P.hyk<=0){P.hyk=.03;G.dz.push({x:P.x,y:P.y+6,r:26,t:.9+.15*P.hy,dmg:0.5*mainHit()*P.hyE,k:0,kind:'hy',set:P.hySet});}}
  if(P.windOn){const W=MVFX.wind;let d=Math.hypot(P.x-P.wx,P.y-P.wy);const end=P.dashT<=0;   // 지나간 길을 거리 간격으로 채운다(30·60fps 같은 자국)
    while(d>=W.gap||(end&&d>0)){const q=Math.min(1,W.gap/d);P.wx+=(P.x-P.wx)*q;P.wy+=(P.y-P.wy)*q;G.dz.push({x:P.wx,y:P.wy+6,r:W.r,t:W.life,k:0,kind:'wind',a:Math.atan2(P.dvy,P.dvx)});d=Math.hypot(P.x-P.wx,P.y-P.wy);}
    if(end)P.windOn=0;}
  let j=0;for(const z of G.dz){z.t-=dt;z.k-=dt;
    if(z.kind==='wind'){if(z.k<=0){z.k=MVFX.wind.tick;query(z.x,z.y,z.r,tmp);for(const e of tmp){if(e.dead||e.reaper||Math.hypot(e.x-z.x,e.y-z.y)>z.r+e.r)continue;e.wsT=MVFX.wind.dur*P.dotK;}}if(z.t>0)G.dz[j++]=z;continue;}
    if(z.kind==='byt'&&z.t<=0){query(z.x,z.y,z.r,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-z.x,e.y-z.y)>z.r+e.r)continue;damage(e,z.dmg,e.x-z.x,e.y-z.y,200,true,false,true,z.src);}ring(z.x,z.y,10,z.r,0.4,'#ffa04d');skillBurst('byt',z.x,z.y,z.r,.32);SND.sfx('sfx_poison_burst',{vol:.6});}if(z.k<=0){z.k=z.kind==='hy'?1e9:.5;const zs=z.kind==='burn'?SRC_BURN:SRC_HY;query(z.x,z.y,z.r,tmp);const hit=tmp.slice();for(const e of hit){if(e.dead||Math.hypot(e.x-z.x,e.y-z.y)>z.r+e.r)continue;if(z.set){if(z.set.has(e.id))continue;z.set.add(e.id);}
      if(z.kind==='cj'){damage(e,(6+4*P.cj)*am,0,0,0,false,false,true,P.ld.byId.cj);e.slT=.6*P.dotK;}else damage(e,z.dmg,0,0,0,false,false,true,zs);}}if(z.t>0)G.dz[j++]=z;}G.dz.length=j;
  j=0;for(const p of G.np){p.life-=dt;if(p.home){const t=G.enemies.length?nearFrom(p.x,p.y,260,p.hits):null;if(t){const cur=Math.atan2(p.vy,p.vx);let df=Math.atan2(t.y-p.y,t.x-p.x)-cur;df=Math.atan2(Math.sin(df),Math.cos(df));const a=cur+Math.max(-6*dt,Math.min(6*dt,df)),sp=Math.hypot(p.vx,p.vy);p.vx=Math.cos(a)*sp;p.vy=Math.sin(a)*sp;}}p.x+=p.vx*dt;p.y+=p.vy*dt;let alive=p.life>0;if(alive&&!p.deco){query(p.x,p.y,p.r+4,tmp);for(const e of tmp){if(e.dead||p.hits.includes(e.id))continue;
      if((e.x-p.x)**2+(e.y-p.y)**2<(e.r+p.r)**2){damage(e,p.dmg,p.vx,p.vy,50,false,false,true,p.src||null);if(p.psn&&!e.dead){e.psn=Math.min(3,(e.pT>0?e.psn:0)+1);e.pT=3*P.dotK;}p.hits.push(e.id);if(--p.pierce<=0){alive=false;break;}}}}if(alive)G.np[j++]=p;}G.np.length=j;
  j=0;for(const b of G.bolts){b.t-=dt;if(b.t>0)G.bolts[j++]=b;}G.bolts.length=j;
  if(P.shield)P.gjA=(P.gjA||0)+dt;
  if(G.bfx){j=0;for(const f of G.bfx){f.t+=dt;if(f.t<f.dur)G.bfx[j++]=f;}G.bfx.length=j;}}
function bfx(k,x,y,S,dur,a){const q=G.bfx||(G.bfx=[]);if(q.length<60)q.push({k,x,y,S,dur,a:a||0,t:0});}
const FXI={};const FXC={mh:[180,180,0,6],py:[180,180,0,6],gj:[256,256,0,3],gjb:[256,256,3,3],hy:[190,150,0,6],
  nj:[256,256,0,6],slash:[256,256,0,6],dagger:[256,256,0,6],after:[256,256,0,6],bleed:[256,256,0,6],impact:[256,256,0,6]};
Object.assign(FXC,{mh:[256,256,0,6]});
const FXNORM={mh:.6,nj:.85,gjb:.95}; // 밝은 바닥에서 하얗게 번지는 이펙트는 가산합성 대신 반투명 일반합성
function discRender(vis){if(!P)return;
  if(!FXI.mh)for(const k of ['mh','py','ny','gj','nj','hy','slash','dagger','after','bleed','impact']){const im=new Image();im.src=SIMG['fx_'+k];FXI[k]=im;}
  if(G.bfx&&G.bfx.length){ctx.save();ctx.globalCompositeOperation='lighter';for(const f of G.bfx){const c=FXC[f.k],F=FXI[f.k==='gjb'?'gj':f.k];if(!c||!F||!F.complete)continue;const i=c[2]+Math.min(c[3]-1,Math.floor(f.t/f.dur*c[3])),h=f.S*c[1]/c[0];ctx.save();if(FXNORM[f.k]){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=FXNORM[f.k];}ctx.translate(f.x,f.y);if(f.a){ctx.rotate(f.a);}ctx.drawImage(F,i*c[0],0,c[0],c[1],-f.S/2,-h/2,f.S,h);ctx.restore();}ctx.restore();}
  for(const z of G.dz){if(!vis(z.x,z.y))continue;const a=Math.min(1,z.t/.4);
    if(z.kind==='wind'){ctx.globalAlpha=.8*a;ctx.strokeStyle='#d8efff';ctx.lineWidth=2.5;const c=Math.cos(z.a),s=Math.sin(z.a),w=Math.sin(G.t*9+z.x*.07+z.y*.05)*5;for(const o of [-9,7]){const ox=z.x-s*(o+w),oy=z.y+c*(o+w)*.6;ctx.beginPath();ctx.moveTo(ox-c*11,oy-s*11);ctx.lineTo(ox+c*11,oy+s*11);ctx.stroke();}continue;}
    if(z.kind==='burn'){ctx.globalAlpha=.4*a;ctx.fillStyle='#ff6a1f';ctx.beginPath();ctx.ellipse(z.x,z.y,z.r,z.r*.55,0,0,6.283);ctx.fill();ctx.globalAlpha=.9*a;ctx.strokeStyle='#5a1400';ctx.lineWidth=2.5;ctx.stroke();continue;}
    if(z.kind==='byt'){/* 아군 예고: 적 장판(주황·붉은 실선)과 달리 청록 점선 */ctx.globalAlpha=.16;ctx.fillStyle='#35e0d0';ctx.beginPath();ctx.ellipse(z.x,z.y,z.r,z.r*.55,0,0,6.283);ctx.fill();ctx.globalAlpha=.95;ctx.setLineDash([10,7]);ctx.strokeStyle='rgba(0,30,34,.85)';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#6ff5e6';ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;continue;}
    if(z.kind==='cj'){ctx.globalAlpha=.18*a;ctx.fillStyle='#9aa0b0';ctx.beginPath();ctx.ellipse(z.x,z.y,z.r,z.r*.55,0,0,6.283);ctx.fill();ctx.globalAlpha=.95*a;ctx.fillStyle='#e2e6ee';let sd=z.seed;
      for(let q=0;q<10+P.cj*2;q++){sd=(sd*9301+49297)%233280;const rr=sd/233280*z.r*.9,aa=q*2.4,x=z.x+Math.cos(aa)*rr,y=z.y+Math.sin(aa)*rr*.55;ctx.fillRect(x-3,y-.5,6,1.5);ctx.fillRect(x-.5,y-3,1.5,6);}}
    else{ctx.globalAlpha=.42*a;ctx.fillStyle='#c8323c';ctx.beginPath();ctx.ellipse(z.x,z.y,z.r,z.r*.5,0,0,6.283);ctx.fill();}}
  ctx.globalAlpha=1;
  for(const p of G.np){if(!vis(p.x,p.y))continue;if(drawSkillBolt(p))continue;if(p.sh==='qi'){const a=Math.atan2(p.vy,p.vx);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);ctx.fillStyle='rgba(255,224,160,.85)';ctx.beginPath();ctx.arc(-p.r*.6,0,p.r*1.6,-1.2,1.2);ctx.arc(-p.r*1.2,0,p.r*1.4,.9,-.9,true);ctx.fill();ctx.strokeStyle='rgba(60,30,8,.85)';ctx.lineWidth=2.5;ctx.stroke();ctx.restore();}else if(p.sh==='needle'){ctx.beginPath();ctx.moveTo(p.x-p.vx*.04,p.y-p.vy*.04);ctx.lineTo(p.x,p.y);ctx.strokeStyle='rgba(12,16,30,.7)';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=p.home?'#8eff74':'#b5e7ff';ctx.lineWidth=p.home?3:2;ctx.stroke();}
    else{const F=FXI.ny;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));if(F&&F.complete){ctx.globalCompositeOperation='lighter';const i=Math.min(5,Math.max(0,Math.floor((1-p.life/.55)*6)));ctx.drawImage(F,i*160,0,160,160,-52,-40,80,80);}else{ctx.fillStyle='#7fd04f';ctx.beginPath();ctx.ellipse(0,0,11,4.5,0,0,6.283);ctx.fill();}ctx.restore();}}
  for(const b of G.bolts){ctx.globalAlpha=Math.min(1,b.t/.12);ctx.strokeStyle='#9fd8ff';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(b.x0,b.y0);for(let i=1;i<6;i++){const t=i/6;ctx.lineTo(b.x0+(b.x1-b.x0)*t+rand(-9,9),b.y0+(b.y1-b.y0)*t+rand(-9,9));}ctx.lineTo(b.x1,b.y1);ctx.stroke();ctx.lineWidth=1.2;ctx.strokeStyle='#ffffff';ctx.stroke();}
  ctx.globalAlpha=1;
  if(P.shield&&FXI.gj&&FXI.gj.complete){const i=Math.min(2,Math.floor((P.gjA||0)/.3*3));ctx.save();ctx.globalAlpha=i<2?1:.9+.08*Math.sin(G.t*5);ctx.drawImage(FXI.gj,i*256,0,256,256,P.x-46,P.y-12-48,92,92);ctx.restore();}
  else if(P.shield){ctx.globalAlpha=.4+.15*Math.sin(G.t*6);ctx.strokeStyle='#ffd36b';ctx.lineWidth=3;ctx.beginPath();ctx.arc(P.x,P.y-12,26,0,6.283);ctx.stroke();ctx.globalAlpha=.12;ctx.fillStyle='#ffd36b';ctx.fill();ctx.globalAlpha=1;}}
function discUI(){const D=DISC.load();if(!D.list.length){$('#mgBody').textContent='아직 제자가 없습니다. 문파의 객잔에서 모집하세요.';return;}const E=DISC.eq(),NGM=DISC.ngMax(),B=$('#mgBody');B.textContent='';const line=DISC.line(),ng=DISC.ng();
  const h=t=>{const e=document.createElement('h3');e.textContent=t;B.append(e);};
  const top=document.createElement('div');top.className='dtop';
  const ub=document.createElement('button');ub.className='duse'+(D.use?' on':'');const hd=DISC.head();ub.disabled=!hd;ub.textContent=!hd?'장문인을 임명하면 출전할 수 있습니다':D.use?'✔ 장문인으로 출전 중':'장문인으로 출전하기';ub.addEventListener('click',()=>{DISC.setUse(!D.use);SND.sfx('sfx_click');discUI();lobbyInfo();});
  const ngb=document.createElement('span');ngb.className='dng';ngb.innerHTML='내공 <b>'+ng+' / '+NGM+'</b>';top.append(ub,ngb);B.append(top);
  const ch=document.createElement('div');ch.className='dchips';D.list.forEach((q,qi)=>{const c=document.createElement('button');c.className='dchip'+(qi===D.cur?' on':'');c.innerHTML='<b></b><small></small>';c.querySelector('b').textContent=q.n;c.querySelector('small').textContent='Lv '+q.lv+(q.post?' · '+BLD[q.post].n:'');c.addEventListener('click',()=>{D.cur=qi;DISC.save();SND.sfx('sfx_click');discUI();lobbyInfo();});ch.append(c);});B.append(ch);
  const slots=document.createElement('div');slots.className='dslots';
  const slot=(lab,k,empty)=>{const d=document.createElement('div');d.className='dslot'+(k?'':' empty');const im=document.createElement('img');if(k)im.src=SKI[icOf(k)];else im.alt='';
    const t=document.createElement('small');t.textContent=lab;const n=document.createElement('b');n.textContent=k?MUG[k].n:empty;d.append(t,k?im:document.createElement('i'),n);
    if(k&&MUG[k].t==='ext')d.addEventListener('click',()=>{E.ext=E.ext.filter(x=>x!==k);DISC.save();SND.sfx('sfx_click');discUI();});slots.append(d);};
  slot('주무공',E.main);for(let i=0;i<3;i++)slot('외공 '+(i+1),E.ext[i],'비어 있음');slot('심법',E.sim);B.append(slots);lookUI(B,DISC.cur());
  const note=document.createElement('p');note.className='dnote';note.textContent='주무공이 기본 공격을 정하고, 외공은 레벨업 때 선택지로 나옵니다. 장착한 외공을 누르면 해제됩니다. 지금 계열: '+(line==='sword'?'검':'암기');B.append(note);
  const row=(k)=>{const m=MUG[k],own=DISC.own(k),r=document.createElement('div');const eqd=E.main===k||E.sim===k||E.ext.includes(k);r.className='mgrow'+(eqd?' done':'');
    const im=document.createElement('span');im.className='dico';im.innerHTML='<img alt="" src="'+SKI[icOf(k)]+'"><img class="f" alt="" src="'+SIMG['fr'+[1,3,4][mugGr(m)]]+'">';const b=document.createElement('b');b.textContent=m.n;
    b.insertAdjacentHTML('beforeend','<span class="dgr '+DGK[mugGr(m)]+'">'+gradeName(k)+'</span><span class="dty">'+(m.t==='sim'?'심법':m.t==='main'?'주무공':'외공')+(m.ln?' · '+(m.ln==='sword'?'검':'암기'):'')+(m.cost?' · 내공 '+m.cost:'')+'</span>');
    const sp=document.createElement('span');let how='';if(!own){if(m.buy)how=' · 상점가 '+mgPayTxt(k);else if(m.frag)how=' · 비급 조각 '+mgFrag(k)+'/'+mgCost(k).frag+(mgPayTxt(k)?' · '+mgPayTxt(k):'')+' (장경각 연구)';else if(m.ref)how=' · 비급 개방 필요';}
    sp.textContent=m.d+how;const bt=document.createElement('button');let lb,dis=false,act=null;
    if(!own){if(m.buy){const why=mgBlock(k);lb=(why?why+' · ':'구매 · ')+mgPayTxt(k);dis=!!why;act=()=>{if(mgPay(k)){SND.sfx('sfx_reward');devToast('',m.n+' 습득!');}};}
      else if(m.frag){lb=mgFrag(k)<mgCost(k).frag?'조각 '+mgFrag(k)+'/'+mgCost(k).frag:'장경각에서 해방';dis=true;}
      else{lb='미개방';dis=true;}}
    else if(eqd){lb=m.t==='ext'?'해제':'장착 중';dis=m.t!=='ext';act=()=>{E.ext=E.ext.filter(x=>x!==k);};}
    else if(m.t==='main'){lb='장착';act=()=>{E.main=k;E.ext=E.ext.filter(x=>!MUG[x].ln||MUG[x].ln===m.ln);};}
    else if(m.t==='sim'){const need=ng-((MUG[E.sim]&&MUG[E.sim].cost)||0)+(m.cost||0);const q=DISC.cur(),why=qiBlock(q,k);lb=why||(need>NGM?'내공 부족':'장착');dis=!!why||need>NGM;act=()=>qiConfirm(q,k,()=>{if(qiEquip(q,k)){E.sim=k;DISC.save();mgRender();}},B.closest('.screen')||B);}
    else{if(m.ln&&m.ln!==line){lb=(m.ln==='sword'?'검':'암기')+' 전용';dis=true;}else if(E.ext.length>=3){lb='칸 부족';dis=true;}else if(ng+(m.cost||0)>NGM){lb='내공 부족';dis=true;}else{lb='장착';act=()=>{E.ext.push(k);};}}
    bt.textContent=lb;bt.disabled=dis;if(!dis&&!own)bt.classList.add('ready');bt.addEventListener('click',()=>{if(dis||!act)return;act();DISC.save();if(own)SND.sfx('sfx_click');mgRender();lobbyInfo();});r.append(im,b,sp,bt);B.append(r);};
  h('주무공');Object.keys(MUG).filter(k=>MUG[k].t==='main').forEach(row);
  h('외공');Object.keys(MUG).filter(k=>MUG[k].t==='ext').sort((a,b)=>mugGr(MUG[a])-mugGr(MUG[b])).forEach(row);
  h('심법');Object.keys(MUG).filter(k=>MUG[k].t==='sim').sort((a,b)=>mugGr(MUG[a])-mugGr(MUG[b])).forEach(row);}


function addScroll(n){
  if(Number.isSafeInteger(n)&&n>0)store.set('gh-scroll',String((Number(store.get('gh-scroll'))||0)+n));
}
// 각 계정의 구 저장에서 실제 남아 있는 전용 조각만 옮기고 원본 잔액을 비운다.
function mergeScroll(d){
  const old=MG.load();let total=0;
  for(const src of [d,old])for(const [k,n] of Object.entries(src.frag)){
    if((MUG[k]||MGNEW[k])&&Number.isSafeInteger(n)&&n>0){total+=n;delete src.frag[k];}
  }
  if(total){addScroll(total);MG.save();DISC.save();}
}
