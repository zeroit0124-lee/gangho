/* ---------- 강호 지도: 전경과 열네 지역 (사용자 2027-01-01: 중국 무협지도, 전경에서 지역을 누르면 그 지역 지도가 열린다) ----------
   세계는 5×5 칸 위의 지역 14곳이고 한 지역은 한 변 56칸(1칸 = 그림 40px)이다. 좌표는 세계 전체에서 하나로 이어져 지역이 달라도 거리를 잴 수 있다.
   땅·강·산·나무는 번호로만 정해져 누구에게나 같다. 나무와 바닥은 사냥터 그림을 다시 쓴다.
   자리(lot) = 지역 번호 × 49 + 칸(7×7). 이름난 문파는 정해진 자리, 임의 문파는 흩어진 자리, 산과 물은 비우고, 남은 빈터에 유저가 들어선다 */
const GW={n:56,u:40,c:560,lot:8,side:7,z:[.35,1.5]};
/* c, r = 세계에서의 자리. b = [바탕, 섞이는 땅, 섞이는 정도], mt = 산 그림과 산이 될 비율, p·l = 전경 그림에서의 위치(세로·가로, %) */
const GW_REG=[
  {n:'감숙',d:'공동·곤륜',c:1,r:1,b:['dry','mid',.52],mt:['dry',.26],p:[29,29],l:[28,30]},
  {n:'하북',d:'하북팽가',c:2,r:1,b:['mid','wood',.56],mt:['green',.16],p:[52,27.5],l:[49,26]},
  {n:'요동',d:'모용세가',c:3,r:1,b:['mid','wood',.5],mt:['green',.2],p:[76,26],l:[70,28]},
  {n:'섬서',d:'화산·종남',c:1,r:2,b:['mid','dry',.6],mt:['karst',.24],p:[30,45],l:[27,50]},
  {n:'하남',d:'소림·개방',c:2,r:2,b:['mid','wood',.6],mt:['green',.14],p:[53,44],l:[47,48]},
  {n:'안휘',d:'남궁세가',c:3,r:2,b:['mid','wood',.5],mt:['karst',.2],p:[72,43],l:[67,49]},
  {n:'사천',d:'아미·청성·당가',c:1,r:3,b:['wood','mid',.56],mt:['green',.26],p:[28,61],l:[28,70]},
  {n:'호북',d:'무당·제갈',c:2,r:3,b:['mid','wood',.54],mt:['karst',.18],p:[51,60.5],l:[48,70]},
  {n:'강남',d:'해남파',c:3,r:3,b:['mid','wood',.62],mt:['green',.14],p:[74,60],l:[69,69]},
  {n:'천산',d:'마교·천산파',c:0,r:2,b:['dry','north',.4],mt:['snow',.34],p:[11,38],l:[9,46]},
  {n:'설원',d:'북해빙궁',c:2,r:0,b:['north'],mt:['snow',.24],p:[54,9.5],l:[52,9]},
  {n:'남만',d:'야수궁·점창',c:1,r:4,b:['jungle','wood',.66],mt:['green',.22],p:[24,82],l:[22,90]},
  {n:'남해',d:'태양궁',c:3,r:4,b:['red'],mt:['dry',.2],p:[62,81],l:[63,89]},
  {n:'동해',d:'동영',c:4,r:2,b:['mid','wood',.6],mt:['green',.1],p:[90,46],l:[92,52]}];
/* 이름난 문파(대련의 임의 문파 1위부터와 같은 차례): [이름, 지역, 칸 x, 칸 y, 그림]. 번호가 대련 순위 이름과 이어지므로 새 문파는 맨 뒤에 더한다 */
const GW_SECT=[['마교',9,2,3,'demon'],['소림사',4,3,3,'shaolin'],['무당파',7,2,1,'wudang'],['북해빙궁',10,3,2,'ice'],['화산파',3,4,2,'huashan'],['남궁세가',5,2,3,'clan'],['야수궁',11,1,3,'beast'],['태양궁',12,3,3,'sun'],['동영',13,3,3,'dong'],['개방',4,5,1,''],['아미파',6,1,4,'emei'],['사천당가',6,4,1,'tang'],['곤륜파',0,0,1,'kunlun'],['하북팽가',1,3,2,'clan'],['제갈세가',7,5,5,'clan'],['모용세가',2,2,2,'clan'],['종남파',3,2,4,'wudang'],['청성파',6,2,0,'emei'],['공동파',0,4,4,'huashan'],['점창파',11,5,1,'kunlun'],['천산파',9,5,1,'kunlun'],['해남파',8,4,5,''],
  ['산동악가',1,4,4,'clan'],['혈교',8,2,2,'demon'],['살문',4,1,5,''],['녹림',3,4,5,''],['장강수로채',7,3,2,''],['오독문',11,3,1,'tang']];
const GW_PER=GW.side**2,GW_LOTS=GW_REG.length*GW_PER;
const gwR=(i,j,k=0)=>(_h(i*7+k*131+11,j*13+k*57+3)%10000)/10000;
const gwRegAt=(x,y)=>{const c=Math.floor(x/GW.n),r=Math.floor(y/GW.n);return GW_REG.findIndex(g=>g.c===c&&g.r===r);};
const gwRegOf=l=>Math.floor(l/GW_PER);
/* 자리의 가운데(세계 좌표). 줄이 맞지 않게 조금씩 흩는다 */
const gwLot=l=>{const R=GW_REG[gwRegOf(l)],k=l%GW_PER,i=R.c*GW.side+k%GW.side,j=R.r*GW.side+Math.floor(k/GW.side);return[(i+.5)*GW.lot+(gwR(i,j,1)-.5)*3,(j+.5)*GW.lot+(gwR(i,j,2)-.5)*3];};

/* ---------- 땅의 모양 ---------- */
/* 황하와 장강, 지류. 세계 좌표로 이어진다 */
const GW_RIVER=[{yel:1,w:1.7,p:[[50,76],[66,81],[78,74],[92,84],[106,90],[122,97],[134,106],[150,106],[168,116],[186,113],[204,118],[226,114]]},
  {w:1.9,p:[[50,200],[66,196],[80,186],[94,188],[106,200],[120,206],[136,200],[150,188],[168,186],[184,196],[200,198],[228,194]]},{w:.8,p:[[70,112],[74,126],[86,136],[82,150],[88,168],[80,186]]},{w:.9,p:[[58,232],[72,238],[82,250],[78,264],[90,282]]}];
const GW_LAKE=[[124,214,5.2],[207,181,4.6],[128,30,6],[158,18,4.2]];   // 동정호, 태호, 설원의 얼음 호수
const gwSeg=(x,y,P_)=>{let m=1e9;for(let i=1;i<P_.length;i++){const [a,b]=P_[i-1],[c,d]=P_[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(a+u*t-x,b+v*t-y));}return m;};
/* 물의 깊이: 0보다 크면 물(칸 단위의 거리와 비슷). yel = 황하만 */
function gwWater(x,y,yel){const R=GW_REG[gwRegAt(x,y)],nx=x+(_vn(x*.16,y*.16)-.5)*5,ny=y+(_vn(x*.16+40,y*.16+7)-.5)*5;let s=-9;
  for(const r of GW_RIVER)if(!!r.yel===!!yel)s=Math.max(s,r.w-gwSeg(nx,ny,r.p));if(yel||!R)return s;
  for(const [a,b,c] of GW_LAKE)s=Math.max(s,c-Math.hypot((nx-a)*.8,ny-b));
  const w=(_vn(x*.11+3,y*.11)-.5)*9,lx=x-R.c*GW.n,ly=y-R.r*GW.n;
  if(R.c===3&&R.r<4)s=Math.max(s,lx-50+w);if(R.r===4&&R.c===3)s=Math.max(s,lx-46+w,ly-50+w*.6);
  if(R.c===4)s=Math.max(s,Math.min(Math.hypot((lx-27)*.82,ly-28)-17+w*.9,Math.hypot(lx-50,ly-11)-4+w*.3,Math.hypot(lx-8,ly-49)-4.4+w*.3));
  return s;}
const gwWet=(x,y)=>Math.max(gwWater(x,y),gwWater(x,y,1));
/* 칸의 땅 */
function gwAt(x,y){const R=GW_REG[gwRegAt(x,y)];if(!R)return'mid';return R.b[1]&&_vn(x*.13+7,y*.13)>R.b[2]?R.b[1]:R.b[0];}
/* 자리의 쓰임을 한 번만 정한다: bots[번호] = 자리, free = 빈터(중원 가까이부터), mt = 산 */
const gwPlan=(()=>{let m=null;return()=>m||=(()=>{const all=Array.from({length:GW_LOTS},(_,i)=>i),bots=[0,...GW_SECT.map(([,r,i,j])=>r*GW_PER+j*GW.side+i)],used=new Set(bots.slice(1)),mt=new Set(),wet=new Set();
  for(const l of all){const [x,y]=gwLot(l);if([[0,0],[2.3,0],[-2.3,0],[0,1.6],[0,-1.6]].some(([a,b])=>gwWet(x+a,y+b)>-.2))wet.add(l);else if(!used.has(l)&&gwR(l,l*3,9)<GW_REG[gwRegOf(l)].mt[1])mt.add(l);}
  const ok=l=>!wet.has(l)&&!mt.has(l)&&!used.has(l),by=GW_REG.map((_,r)=>all.filter(l=>gwRegOf(l)===r&&ok(l)));
  for(let b=GW_SECT.length+1,t=0;b<=DUEL.bots;t++){const L=by[t%GW_REG.length];if(L.length<9&&t<2000)continue;const l=L.splice(_h(b*17+5,t*29+b)%L.length,1)[0];used.add(l);bots[b++]=l;}
  const far=l=>{const [x,y]=gwLot(l);return Math.hypot(x-140,y-140);};return{bots,mt,wet,free:all.filter(ok).sort((a,b)=>far(a)-far(b))};})();})();
const gwBots=()=>gwPlan().bots,gwFree=()=>gwPlan().free;
/* 내 자리. 문파를 세울 때 지도에서 고른다(M.lot). 아직 고르지 않았으면 문파 이름으로 정한 임시 자리 */
const gwChosen=(S=SECT.load())=>Number.isInteger(gMapData(S).lot)&&S.map.lot>=0&&S.map.lot<GW_LOTS;
function gwHome(S=SECT.load()){const M=gMapData(S);if(!gwChosen(S)){let h=0;for(const c of (S.name||'문파')+(S.founded||0))h=(h*31+c.charCodeAt(0))|0;return gwFree()[Math.abs(h)%30];}return M.lot;}
/* 산채·철광 따위가 생길 한 곳(세계 좌표). 셋 중 둘은 내 지역, 하나는 이웃 지역. 물·문파 자리·산·다른 터와 겹치지 않는다. 없으면 null */
function gwRand(S,taken,rnd){const home=gwHome(S),[hx,hy]=gwLot(home),H=GW_REG[gwRegOf(home)],near=GW_REG.filter(R=>R!==H&&Math.hypot(R.c-H.c,R.r-H.r)<1.5),where=near.length&&rnd()<.34?near[Math.floor(rnd()*near.length)]:H,close=where===H&&rnd()<.5;
  for(let t=0;t<400;t++){let x,y;const R=t>300?H:where;if(close&&t<200){const a=rnd()*Math.PI*2,d=4+rnd()*9;x=hx+Math.cos(a)*d;y=hy+Math.sin(a)*d;}else{x=R.c*GW.n+3+rnd()*(GW.n-6);y=R.r*GW.n+3+rnd()*(GW.n-6);}
    const ri=gwRegAt(x,y);if(GW_REG[ri]!==R||[x-R.c*GW.n,y-R.r*GW.n].some(v=>v<3||v>GW.n-3)||gwWet(x,y)>-1.3||taken.some(([u,v])=>Math.abs(u-x)<2.7&&Math.abs(v-y)<2.5))continue;let ok=true;
    for(let k=0;ok&&k<GW_PER;k++){const [u,v]=gwLot(ri*GW_PER+k);if(Math.abs(u-x)<2.8&&Math.abs(v-y)<2.7)ok=false;}if(ok)return[+x.toFixed(2),+y.toFixed(2)];}return null;}
/* 가는 곳: [x, y] = 터, 1000부터 = 문파 자리 */
const gwXY=spot=>Array.isArray(spot)?spot:gwLot(spot-1000);
const gwFar=(spot,S=SECT.load())=>{const [a,b]=gwLot(gwHome(S)),[x,y]=gwXY(spot);return Math.hypot(a-x,b-y);};
/* 가는 시간(분): 터 10~60분, 문파 20~60분. 멀수록 오래 걸린다 */
const gwMin=(spot,S)=>{const d=gwFar(spot,S);return Math.round(Array.isArray(spot)?Math.max(10,Math.min(60,7+d*.75)):Math.max(20,Math.min(60,16+d*.4)));};
const gwTxt=(x,y)=>{const R=GW_REG[gwRegAt(x,y)];return R?R.n+' ('+Math.round(x-R.c*GW.n)+', '+Math.round(y-R.r*GW.n)+')':'';};

/* ---------- 땅 그리기 ---------- */
const GW_IM={};let gwWait=null;
const GW_DECO={mid:{obs:[['tree1',5],['tree2',5],['tree_pink',2],['bush1',2],['bush3',2],['rock_s0',1],['rock_big',1],['stump',1],['bamboo',2]],dec:[['flower1',2],['flower2',2],['flower3',2],['grass1',4],['grass2',4],['grass3',4],['pebble1',1]],d:.16},
  wood:{obs:[['tree1',6],['tree2',6],['tree_pink',1],['bamboo',4],['bush1',2],['rock_moss',1]],dec:[['grass1',4],['grass2',4],['flower1',1]],d:.5}};
GW_DECO.pink={obs:[['tree_pink',6],['tree1',3],['bamboo',2],['rock_moss',1]],dec:GW_DECO.mid.dec,d:.26};
const GW_EF={north:['north',.24],dry:['thunder',.16],jungle:['south',.55],red:['south',.16]};   // 정예 사냥터 그림을 쓰는 땅
function gwLoad(){return gwWait||=(async()=>{if(!WT2.plain)await loadWorldImages();Object.assign(GW_IM,WS);GW_IM.g_mid=WT2.plain;GW_IM.g_wood=WT2.forest;const get=async(k,f)=>{const im=await loadImg('assets/'+f+'.webp');if(!im.failed)GW_IM[k]=im;};
  await Promise.all([...['green','karst','snow','dry'].map(k=>get('mt_'+k,'gw-mt-'+k)),get('sea','gw-sea'),get('ship','gw-ship'),...Object.entries(GW_EF).map(([k,[id,d]])=>{const F=EF[id].map,skip=k==='dry'?['crystal']:k==='red'?['tree','bush']:[];GW_DECO[k]={obs:F.obs.filter(([n])=>!skip.includes(n)).map(([n,w])=>[id+n,w]),dec:F.dec.map(([n,w])=>[id+n,w]),d};
    return Promise.all([...F.obs,...F.dec].map(([n])=>get(id+n,'ef-'+id+'-'+n)).concat(get('g_'+(k==='jungle'?'_':k),'ef-'+id+'-ground')));})]);GW_IM.g_jungle=GW_IM.g_wood;gwMade.clear();})().catch(e=>{gwWait=null;console.warn('world',e);});}
/* 큰길: 이웃한 지역의 가운데를 잇는다 */
const GW_ROAD=(()=>{const L=[],mid=(c,r)=>[c*56+28+(gwR(c,r,20)-.5)*10,r*56+28+(gwR(c,r,21)-.5)*10],has=(c,r)=>GW_REG.some(g=>g.c===c&&g.r===r&&g.c<4);
  for(const g of GW_REG)for(const [a,b] of [[1,0],[0,1]]){let c=g.c+a,r=g.r+b;if(!has(g.c,g.r)||!has(c,r))continue;const [x,y]=mid(g.c,g.r),[u,v]=mid(c,r),n=Math.hypot(u-x,v-y);L.push(Array.from({length:61},(_,k)=>{const t=k/60,w=Math.sin(t*Math.PI*2+g.c)*4*Math.sin(t*Math.PI);return[x+(u-x)*t-(v-y)/n*w,y+(v-y)*t+(u-x)/n*w];}));}return L;})();
const gwRoad=(x,y)=>GW_ROAD.some(R=>R.some(([a,b])=>Math.abs(a-x)<1.5&&Math.abs(b-y)<1.4));
const gwPick=(L,r)=>{let s=0;for(const x of L)s+=x[1];r*=s;for(const x of L)if((r-=x[1])<=0)return x[0];return L[0][0];};
/* 만든 땅 조각은 최근 24장만 남긴다. 휴대폰은 캔버스 메모리 한도가 있어 쌓아 두면 지도가 비어 버린다 */
const gwMade=new Map(),GW_KEEP=24,gwFreeCv=c=>{c.width=c.height=0;};
function gwTrim(){for(const [k,c] of gwMade){if(gwMade.size<=GW_KEEP)break;if(c.parentNode)continue;gwMade.delete(k);gwFreeCv(c);}}
/* 지역 ri 의 (ci, cj) 번째 조각 */
function gwChunk(ri,ci,cj){const key=ri+','+ci+','+cj;let c=gwMade.get(key);if(c){gwMade.delete(key);gwMade.set(key,c);return c;}const tmp=[];const U=GW.u,C=GW.c,k=C/U,R=GW_REG[ri],ox=R.c*GW.n+ci*k,oy=R.r*GW.n+cj*k,in_=(x,y)=>gwRegAt(x,y)===ri;c=mkCv(C,C);const g=c.getContext('2d');g.fillStyle='#2c4721';g.fillRect(0,0,C,C);
  const cl=(x,y)=>[Math.max(R.c*GW.n+.01,Math.min((R.c+1)*GW.n-.01,x)),Math.max(R.r*GW.n+.01,Math.min((R.r+1)*GW.n-.01,y))];   // 이웃 지역의 땅이 가장자리에 번지지 않게
  const fill=(im,T)=>{const t=mkCv(C,C),q=t.getContext('2d');tmp.push(t);if(typeof im==='string'){q.fillStyle=im;q.fillRect(0,0,C,C);}else for(let y=-(oy*U%T);y<C;y+=T)for(let x=-(ox*U%T);x<C;x+=T)q.drawImage(im,x,y,T+1,T+1);return[t,q];};
  const mask=(q,n,f)=>{const m=(k+4)*n,a=mkCv(m,m),w=(tmp.push(a),a.getContext('2d')),id=w.createImageData(m,m);for(let j=0;j<m;j++)for(let i=0;i<m;i++)id.data[(j*m+i)*4+3]=255*Math.max(0,Math.min(1,f(...cl(ox+(i+.5)/n-2,oy+(j+.5)/n-2))));w.putImageData(id,0,0);q.globalCompositeOperation='destination-in';q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(a,-2*U,-2*U,(k+4)*U,(k+4)*U);};
  // 바닥: 바탕 위에 섞이는 땅 한 겹
  const base=GW_IM['g_'+R.b[0]],alt=R.b[1]&&GW_IM['g_'+R.b[1]];if(base)g.drawImage(fill(base,240)[0],0,0);if(alt){const [t,q]=fill(alt,240);mask(q,1,(x,y)=>gwAt(x,y)===R.b[1]?1:0);g.drawImage(t,0,0);}
  if(R.b[0]==='jungle'){g.fillStyle='rgba(8,40,14,.2)';g.fillRect(0,0,C,C);}
  // 길
  g.save();g.translate(-ox*U,-oy*U);g.lineJoin=g.lineCap='round';const road=()=>{for(const Q of GW_ROAD){g.beginPath();Q.forEach(([x,y],i)=>i?g.lineTo(x*U,y*U):g.moveTo(x*U,y*U));g.stroke();}};
  for(const [w,s] of [[38,'rgba(70,52,30,.3)'],[28,'rgba(184,150,104,.55)'],[15,'rgba(214,184,136,.35)']]){g.lineWidth=w;g.strokeStyle=s;road();}g.restore();
  // 물: 모래톱 → 물. 황하는 누런 물
  for(const yel of [0,1]){let any=false;for(let j=-1;j<=k+1&&!any;j+=1)for(let i=-1;i<=k+1;i+=1)if(gwWater(...cl(ox+i,oy+j),yel)>-2){any=true;break;}if(!any||!GW_IM.sea)continue;
    const cold=R.b[0]==='north';{const [t,q]=fill(cold?'#dfeaf6':'#dcc48e',0);mask(q,3,(x,y)=>(gwWater(x,y,yel)+(R.c>2||cold?1.1:.55))*2);g.globalAlpha=.92;g.drawImage(t,0,0);g.globalAlpha=1;}
    {const [t,q]=fill(GW_IM.sea,320);if(yel){q.fillStyle='rgba(206,138,38,.6)';q.fillRect(0,0,C,C);}else if(R.c<3||cold){q.fillStyle=cold?'rgba(150,214,246,.5)':'rgba(40,140,190,.28)';q.fillRect(0,0,C,C);}mask(q,3,(x,y)=>gwWater(x,y,yel)*3+.5);g.drawImage(t,0,0);}}
  // 다리: 길이 강을 지나는 곳에 돌판
  g.save();g.translate(-ox*U,-oy*U);for(const [w,s] of [[30,'#4c4338'],[24,'#a79a86'],[3,'#c9bda8']]){g.lineWidth=w;g.strokeStyle=s;g.lineCap='butt';for(const Q of GW_ROAD)for(let i=1;i<Q.length;i++){const [a,b]=Q[i-1],[e,f]=Q[i];if(Math.abs(a-ox-k/2)>k||Math.abs(b-oy-k/2)>k||gwWet((a+e)/2,(b+f)/2)<-.7)continue;g.beginPath();g.moveTo(a*U,b*U);g.lineTo(e*U+(e-a)*4,f*U+(f-b)*4);g.stroke();}}
  // 문파 자리: 다져진 땅
  const P_=gwPlan(),lots=Array.from({length:GW_PER},(_,i)=>ri*GW_PER+i).filter(l=>{const [x,y]=gwLot(l);return x>ox-5&&x<ox+k+5&&y>oy-3&&y<oy+k+7&&!P_.wet.has(l);});
  for(const l of lots){if(P_.mt.has(l))continue;const [x,y]=gwLot(l),G_=g.createRadialGradient(x*U,y*U,10,x*U,y*U,2*U);G_.addColorStop(0,'rgba(190,164,122,.26)');G_.addColorStop(.7,'rgba(170,140,98,.16)');G_.addColorStop(1,'rgba(150,120,80,0)');g.save();g.translate(0,y*U*.38);g.scale(1,.62);g.fillStyle=G_;g.fillRect((x-2)*U,(y-2)*U,4*U,4*U);g.restore();}
  // 산, 나무와 바위, 풀
  const L=[],all=lots.map(l=>gwLot(l)),mt=GW_IM['mt_'+R.mt[0]];for(const l of lots)if(P_.mt.has(l)&&mt){const [x,y]=gwLot(l);L.push([mt,x,y+1.7,.66+gwR(l,5,11)*.16]);}
  for(let y=Math.floor(oy)-2;y<oy+k+4;y++)for(let x=Math.floor(ox)-2;x<ox+k+2;x++){if(!in_(x+.5,y+.5))continue;const kind=R.c===4||R.r===3&&R.c===3&&gwAt(x+.5,y+.5)==='wood'?'pink':gwAt(x+.5,y+.5),D=GW_DECO[kind];if(!D)continue;const px=x+gwR(x,y,3),py=y+gwR(x,y,4),wet=gwWet(px,py);if(wet>-.9){if(wet>5&&R.c>2&&gwR(x,y,12)<.006&&GW_IM.ship)L.push([GW_IM.ship,px,py,.5]);continue;}
    const clear=all.some(([a,b])=>Math.abs(a-px)<2.5&&Math.abs(b-py)<2.3)||gwRoad(px,py);if(!clear&&gwR(x,y,5)<D.d*_vn(x*.3,y*.3+20)*1.5)L.push([GW_IM[gwPick(D.obs,gwR(x,y,6))],px,py,.95]);else if(gwR(x,y,7)<.34)L.push([GW_IM[gwPick(D.dec,gwR(x,y,8))],px,py,.85]);}
  g.imageSmoothingEnabled=true;for(const [im,x,y,s] of L.sort((a,b)=>a[2]-b[2]))if(im)g.drawImage(im,x*U-im.width*s/2,y*U-im.height*s,im.width*s,im.height*s);
  g.restore();tmp.forEach(gwFreeCv);if(GW_IM.g_mid&&GW_IM.sea){gwMade.set(key,c);gwTrim();}return c;}

/* ---------- 전경: 지역 단추 ---------- */
function gwOver(){const box=el_('div','gwOver'),S=SECT.load(),M=gMapData(S),pick=gMapPick,home=!pick&&gwRegOf(gwHome(S)),taken=new Set(LNET.rows.map(r=>r.lot));
  GW_REG.forEach((R,i)=>{const b=btn_('gwReg'+(i===home?' home':''),null,()=>{SND.sfx('sfx_click');gwEnter(i);}),im=el_('img'),top=GW_SECT.find(s=>s[1]===i&&s[4]);b.dataset.reg=i;for(const [k,v] of [['--px',R.p[0]],['--py',R.p[1]],['--lx',R.l[0]],['--ly',R.l[1]]])b.style.setProperty(k,v+'%');
    im.src=gMapImg(top?'x-'+top[4]:'sect4');im.alt='';b.append(im,el_('b',null,R.n),el_('small',null,pick?'빈터 '+gwFree().filter(l=>gwRegOf(l)===i&&!taken.has(l)).length:R.d));let say=R.n+' · '+R.d;
    if(!pick){const at=M.sites.filter(s=>gwRegAt(...s.spot)===i),ms=at.filter(s=>GMAP_K[s.k].ms).length,foe=at.filter(s=>gMapFight(s)&&!GMAP_K[s.k].ms).length,t=el_('span','gwTag');if(i===home)t.append(el_('i','me','우리 문파'));if(i===STORM.reg&&stormOn(S))t.append(el_('i','storm','뇌우의 밤'));if(ms)t.append(el_('i','ms','임무 '+ms));if(foe)t.append(el_('i','foe','토벌 '+foe));if(at.length-foe-ms)t.append(el_('i','mat','자원 '+(at.length-foe-ms)));if(t.children.length){b.append(t);say+=' · '+[...t.children].map(e=>e.textContent).join(' · ');}}
    b.setAttribute('aria-label',say);box.append(b);});const near=r=>gwRegAt(...gwXY(r.site.spot))===home;if(!pick)for(const r of M.runs){if(near(r)){const e=el_('i','team');e.dataset.run=r.id;box.querySelector('.gwReg.home .gwTag').prepend(e);continue;}const e=btn_('gwTeam',null,()=>{SND.sfx('sfx_click');gwEnter(gwRegAt(...gwXY(r.site.spot)),r.site.spot);});e.dataset.run=r.id;e.append(el_('b'),el_('span'));box.append(e);}return box;}
/* 전경 위의 팀: 다른 지역으로 가면 그 사이를 움직이고, 우리 지역 안이면 지역 이름 아래 줄로 보인다 */
function gwOverWalk(){const M=gMapData(),box=gMapBody_.querySelector('.gwOver');if(!box)return;const wide=box.clientWidth>box.clientHeight,at=(x,y)=>{const i=gwRegAt(x,y),R=GW_REG[i],c=wide?R.l:R.p;return[c[0]+((x/GW.n-R.c)-.5)*(wide?9:14),c[1]+((y/GW.n-R.r)-.5)*(wide?12:9)];};
  for(const e of box.querySelectorAll('.gwTag .team')){const r=M.runs.find(r=>r.id===+e.dataset.run);if(r){const h=gMapPos(r).st==='home';e.textContent=gMapRunTxt(r)+(h?'':' '+durTxt(Math.ceil(gMapLeft(r)/60)*60));e.classList.toggle('home',h);}}
  for(const e of box.querySelectorAll('.gwTeam')){const r=M.runs.find(r=>r.id===+e.dataset.run);if(!r)continue;const {p,st}=gMapPos(r),a=at(...gwLot(gwHome())),b=at(...gwXY(r.site.spot));e.style.left=a[0]+(b[0]-a[0])*p+'%';e.style.top=a[1]+(b[1]-a[1])*p+'%';e.classList.toggle('home',st==='home');e.children[0].textContent=gMapRunTxt(r);e.children[1].textContent=st==='home'?'받기':durTxt(Math.ceil(gMapLeft(r)));}}
/* 지역 지도를 연다. to = 가운데에 둘 세계 좌표 */
function gwEnter(i,to){const V=gwV;if(V.reg!==i){V.reg=i;V.ground.textContent='';gwMiniBg=null;}gMapSel=V.keep?gMapSel:null;gMapRender();gwZoom(V.z);const R=GW_REG[i],t=to||(!gMapPick&&gwRegOf(gwHome())===i?gwLot(gwHome()):[(R.c+.5)*GW.n,(R.r+.5)*GW.n]);gwGo(...t);}
const gwExit=()=>{gwV.reg=null;gMapSel=null;gMapRender();};

/* ---------- 보는 창: 끌기·확대·작은 지도 ---------- */
const gwV={z:.85,reg:null,view:null,land:null,ground:null,mini:null,pos:null};
function gwView(){const view=el_('div','mapView'),size=el_('div','gwSize'),land=el_('div','mapLand'),ground=el_('div','gwGround'),marks=el_('div','gwMarks');land.append(ground,marks);size.append(land);view.append(size);
  const box=el_('div','gwBox'),tools=el_('div','gwTools'),pos=el_('div','gwPos'),mini=el_('canvas','gwMini');mini.width=mini.height=160;mini.setAttribute('role','img');mini.setAttribute('aria-label','작은 지도');
  const b=(t,n,f)=>{const e=btn_('svBtn',t,f);e.setAttribute('aria-label',n);return e;};tools.append(b('＋','크게 보기',()=>gwZoom(gwV.z*1.3)),b('－','작게 보기',()=>gwZoom(gwV.z/1.3)),b('⌂','내 문파로',()=>gwGo(...gwLot(gMapPick?gMapPick.lot??gwFree()[0]:gwHome()))),b('전경','강호 전경 보기',()=>{SND.sfx('sfx_click');gwExit();}));
  box.append(view,mini,tools,pos);Object.assign(gwV,{view,size,land,ground,marks,mini,pos,box});
  let raf=0;view.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;gwDraw();});},{passive:true});
  // 마우스로 끌기(손가락은 화면이 알아서 넘긴다), 바퀴와 두 손가락으로 확대
  let d=null;view.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)d={x:e.clientX,y:e.clientY,l:view.scrollLeft,t:view.scrollTop,on:false};});
  window.addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d.x,y=e.clientY-d.y;if(!d.on&&Math.hypot(x,y)<5)return;d.on=true;view.scrollLeft=d.l-x;view.scrollTop=d.t-y;});
  window.addEventListener('pointerup',()=>{if(d?.on)view.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();},{capture:true,once:true});d=null;});
  view.addEventListener('wheel',e=>{e.preventDefault();const r=view.getBoundingClientRect();gwZoom(gwV.z*(e.deltaY<0?1.12:1/1.12),e.clientX-r.left,e.clientY-r.top);},{passive:false});
  let p=null;const two=e=>{const [a,b]=e.touches,r=view.getBoundingClientRect();return{d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top};};
  view.addEventListener('touchstart',e=>{if(e.touches.length===2)p={...two(e),z:gwV.z};},{passive:true});view.addEventListener('touchmove',e=>{if(!p||e.touches.length!==2)return;e.preventDefault();const t=two(e);gwZoom(p.z*t.d/p.d,t.x,t.y);},{passive:false});view.addEventListener('touchend',e=>{if(e.touches.length<2)p=null;},{passive:true});
  mini.addEventListener('click',e=>{const r=mini.getBoundingClientRect();const R=GW_REG[gwV.reg];gwGo((R.c+(e.clientX-r.left)/r.width*.999)*GW.n,(R.r+(e.clientY-r.top)/r.height*.999)*GW.n);});
  return box;}
function gwZoom(z,cx=gwV.view.clientWidth/2,cy=gwV.view.clientHeight/2){const V=gwV,v=V.view;if(V.reg==null||!v.clientWidth)return;const S_=GW.n*GW.u,lo=Math.max(GW.z[0],v.clientWidth/S_,v.clientHeight/S_);z=Math.max(lo,Math.min(GW.z[1],z));const x=(v.scrollLeft+cx)/V.z,y=(v.scrollTop+cy)/V.z;V.z=z;
  V.size.style.width=V.size.style.height=S_*z+'px';V.land.style.transform='scale('+z+')';V.land.style.setProperty('--iz',String(1/z));v.scrollLeft=x*z-cx;v.scrollTop=y*z-cy;gwDraw();}
function gwGo(x,y){const i=gwRegAt(x,y);if(i<0)return;if(gwV.reg!==i){gwEnter(i,[x,y]);return;}const v=gwV.view,k=GW.u*gwV.z;x-=GW_REG[i].c*GW.n;y-=GW_REG[i].r*GW.n;v.scrollLeft=x*k-v.clientWidth/2;v.scrollTop=y*k-v.clientHeight/2;gwDraw();}
/* 사파리는 화면에서 뗐다가 다시 붙인 캔버스를 그리지 않는다(지도를 나갔다 오면 땅이 비었다). 한 점을 제자리에 다시 그려 깨운다 */
const gwWake=c=>{if(c.width)c.getContext('2d').drawImage(c,0,0,1,1,0,0,1,1);};
/* 보이는 조각만 붙이고 나머지는 뗀다 */
function gwDraw(){const V=gwV,v=V.view;if(V.reg==null||!v||!v.clientWidth)return;const C=GW.c*V.z,n=Math.ceil(GW.n*GW.u/GW.c),keep=new Set();
  for(let j=Math.max(0,Math.floor(v.scrollTop/C));j<=Math.min(n-1,Math.floor((v.scrollTop+v.clientHeight)/C));j++)for(let i=Math.max(0,Math.floor(v.scrollLeft/C));i<=Math.min(n-1,Math.floor((v.scrollLeft+v.clientWidth)/C));i++){const c=gwChunk(V.reg,i,j);keep.add(c);if(c.parentNode!==V.ground){c.style.left=i*GW.c+'px';c.style.top=j*GW.c+'px';V.ground.append(c);gwWake(c);}}
  for(const c of [...V.ground.children])if(!keep.has(c))c.remove();
  const k=GW.u*V.z,x=(v.scrollLeft+v.clientWidth/2)/k,y=(v.scrollTop+v.clientHeight/2)/k;V.pos.textContent=GW_REG[V.reg].n+' ('+Math.round(x)+', '+Math.round(y)+')';gwMiniDraw();}
let gwMiniBg=null;
function gwMiniDraw(){const V=gwV,R=GW_REG[V.reg],c=V.mini,g=c.getContext('2d'),s=160/GW.n,X=R.c*GW.n,Y=R.r*GW.n,col={mid:[92,138,58],wood:[58,104,44],north:[214,226,242],dry:[150,136,110],jungle:[40,92,42],red:[170,104,66]};
  if(!gwMiniBg){gwMiniBg=mkCv(56,56);const b=gwMiniBg.getContext('2d'),id=b.createImageData(56,56);for(let i=0;i<3136;i++){const x=X+i%56+.5,y=Y+Math.floor(i/56)+.5;id.data.set([...(gwWater(x,y,1)>0?[206,160,74]:gwWater(x,y)>0?[36,104,140]:col[gwAt(x,y)]),255],i*4);}b.putImageData(id,0,0);}
  g.imageSmoothingEnabled=true;g.drawImage(gwMiniBg,0,0,160,160);const dot=(l,f,r)=>{if(gwRegOf(l)!==V.reg)return;const [x,y]=gwLot(l);g.fillStyle='#1a110c';g.beginPath();g.arc((x-X)*s,(y-Y)*s,r+1.5,0,7);g.fill();g.fillStyle=f;g.beginPath();g.arc((x-X)*s,(y-Y)*s,r,0,7);g.fill();};
  for(const r of lootRows())dot(r.lot,r.user?'#c9b6ff':'#fff2cf',r.bot<=GW_SECT.length?5:3.5);if(!gMapPick)for(const q of gMapData().sites){const [x,y]=q.spot;if(gwRegAt(x,y)!==V.reg)continue;g.fillStyle=GMAP_K[q.k].ms?'#ffd24a':gMapFight(q)?'#ff5a45':'#8ff08a';g.fillRect((x-X)*s-4,(y-Y)*s-4,8,8);}if(!gMapPick||gMapPick.lot!=null)dot(gMapPick?gMapPick.lot:gwHome(),'#ffd23f',7);
  const v=V.view,k=GW.u*V.z;g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(v.scrollLeft/k*s,v.scrollTop/k*s,v.clientWidth/k*s,v.clientHeight/k*s);}
