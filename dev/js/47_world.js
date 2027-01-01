/* ---------- 강호 전도: 끌어서 돌아다니는 넓은 지도 (사용자 2027-01-01 「오픈월드 같은 맵에 문파가 들어서는 것」) ----------
   한 변 160칸(1칸 = 그림 40px). 땅·나무·바위·길은 번호로만 정해져 누구에게나 같은 모습이다. 그림은 사냥터와 정예 사냥터의 것을 다시 쓴다.
   자리(lot) 400곳 = 20×20. 임의 문파 100곳이 정해진 자리에 있고, 나와 다른 유저는 남은 자리에 중원부터 들어선다 */
const GW={n:160,u:40,c:480,lot:8,side:20,mid:.5,z:[.45,1.5]};
const GW_R={mid:{n:'중원',out:'#2c4721'},north:{n:'북해'},blood:{n:'혈곡'},toxic:{n:'독지'},south:{n:'남만'},thunder:{n:'천산'}};
const GW_SEC=['north','blood','toxic','south','thunder'];   // 위쪽부터 시계 방향
const gwR=(i,j,k=0)=>(_h(i*7+k*131+11,j*13+k*57+3)%10000)/10000;
/* 자리의 가운데(칸). 줄이 맞지 않게 조금씩 흩는다 */
const gwLot=l=>{const i=l%GW.side,j=Math.floor(l/GW.side);return[(i+.5)*GW.lot+(gwR(i,j,1)-.5)*3.2,(j+.5)*GW.lot+(gwR(i,j,2)-.5)*3.2];};
const gwMid=l=>{const [x,y]=gwLot(l),c=GW.n/2;return Math.hypot(x-c,y-c);};
/* 칸이 어느 땅인가 */
function gwAt(x,y){const c=GW.n/2,dx=x-c+(_vn(x*.09,y*.09)-.5)*22+(_vn(x*.7+3,y*.7)-.5)*5,dy=y-c+(_vn(x*.09+50,y*.09+9)-.5)*22+(_vn(x*.7+31,y*.7+17)-.5)*5;if(Math.hypot(dx,dy)<c*GW.mid*1.08)return'mid';
  return GW_SEC[Math.floor(((Math.atan2(dy,dx)+Math.PI/2+Math.PI/5+Math.PI*2)%(Math.PI*2))/(Math.PI*2/5))%5];}
/* 임의 문파의 자리: 1위는 강호 한가운데, 10위 안은 중원, 나머지는 흩어진다 */
const gwBots=(()=>{let m=null;return()=>m||=(()=>{const L=Array.from({length:GW.side**2},(_,i)=>i).sort((a,b)=>gwMid(a)-gwMid(b)),near=L.slice(1,70),out=[0,L[0]],used=new Set([L[0]]);
  const far=L.slice(70);for(let b=2;b<=DUEL.bots;b++){const P_=b<=35?near:far;let i=0,l;do l=P_[_h(b*17+5,i++*29+b)%P_.length];while(used.has(l));used.add(l);out[b]=l;}return out;})();})();
/* 유저가 들어설 수 있는 자리: 임의 문파가 없는 곳, 중원부터. 바깥 줄은 비운다 */
const gwFree=(()=>{let m=null;return()=>m||=(()=>{const B=new Set(gwBots());return Array.from({length:GW.side**2},(_,i)=>i).filter(l=>!B.has(l)&&l%GW.side&&l%GW.side<GW.side-1&&l>=GW.side&&l<GW.side*(GW.side-1)).sort((a,b)=>gwMid(a)-gwMid(b));})();})();
/* 내 자리. 문파를 세울 때 지도에서 고른다(M.lot). 아직 고르지 않았으면 문파 이름으로 정한 임시 자리 */
const gwChosen=(S=SECT.load())=>Number.isInteger(gMapData(S).lot)&&S.map.lot>=0&&S.map.lot<GW.side**2;
function gwHome(S=SECT.load()){const M=gMapData(S);if(!gwChosen(S)){let h=0;for(const c of (S.name||'문파')+(S.founded||0))h=(h*31+c.charCodeAt(0))|0;return gwFree()[Math.abs(h)%30];}return M.lot;}
/* 산채·철광 따위가 생길 아무 데나 한 곳(칸 좌표). 절반은 내 문파 가까이, 나머지는 멀리. 문파 자리·다른 터와 겹치지 않는다. 없으면 null */
function gwRand(S,taken,rnd){const [hx,hy]=gwLot(gwHome(S));for(let t=0;t<200;t++){const a=rnd()*Math.PI*2,d=rnd()<.5?4+rnd()*8:12+rnd()*30,x=hx+Math.cos(a)*d,y=hy+Math.sin(a)*d;if(x<6||y<6||x>GW.n-6||y>GW.n-6)continue;
    const ci=Math.floor(x/GW.lot),cj=Math.floor(y/GW.lot);let ok=!taken.some(([u,v])=>Math.abs(u-x)<2.7&&Math.abs(v-y)<2.5);for(let j=cj-1;ok&&j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){if(i<0||j<0||i>=GW.side||j>=GW.side)continue;const [u,v]=gwLot(j*GW.side+i);if(Math.abs(u-x)<2.8&&Math.abs(v-y)<2.7){ok=false;break;}}
    if(ok)return[+x.toFixed(2),+y.toFixed(2)];}return null;}
/* 가는 곳: [x, y] = 터, 1000부터 = 문파 자리 */
const gwXY=spot=>Array.isArray(spot)?spot:gwLot(spot-1000);
const gwFar=(spot,S=SECT.load())=>{const [a,b]=gwLot(gwHome(S)),[x,y]=gwXY(spot);return Math.hypot(a-x,b-y);};
/* 가는 시간(분): 터 10~60분, 문파 20~60분. 멀수록 오래 걸린다 */
const gwMin=(spot,S)=>{const d=gwFar(spot,S);return Math.round(Array.isArray(spot)?Math.max(10,Math.min(60,6+d*1.15)):Math.max(20,Math.min(60,16+d*.5)));};

/* ---------- 땅 그리기 ---------- */
const GW_IM={};let gwWait=null;
const GW_DECO={mid:{obs:[['tree1',5],['tree2',5],['tree_pink',2],['bush1',2],['bush3',2],['rock_s0',1],['rock_big',1],['stump',1],['bamboo',2],['pond1',1]],dec:[['flower1',2],['flower2',2],['flower3',2],['grass1',4],['grass2',4],['grass3',4],['pebble1',1]]}};
function gwLoad(){return gwWait||=(async()=>{if(!WT2.plain)await loadWorldImages();Object.assign(GW_IM,WS);GW_IM.g_mid=WT2.plain;GW_IM.g_wood=WT2.forest;
  await Promise.all(GW_SEC.map(async id=>{const F=EF[id].map,K=[...F.obs,...F.dec].map(x=>x[0]);GW_DECO[id]={obs:F.obs.map(([k,w])=>[id+k,w]),dec:F.dec.map(([k,w])=>[id+k,w])};
    await Promise.all([...new Set([...K,'ground'])].map(async k=>{const im=await loadImg('assets/ef-'+id+'-'+k+'.webp');if(!im.failed)GW_IM[k==='ground'?'g_'+id:id+k]=im;}));}));gwMade.clear();})().catch(e=>{gwWait=null;console.warn('world',e);});}
/* 큰길: 강호 한가운데에서 다섯 땅으로 */
const GW_ROAD=Array.from({length:5},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/5,c=GW.n/2;return Array.from({length:120},(_,k)=>{const d=k,w=Math.sin(k*.18+i*2)*Math.min(5,k*.2);return[c+Math.cos(a)*d-Math.sin(a)*w,c+Math.sin(a)*d+Math.cos(a)*w];});});
const gwRoad=(x,y)=>GW_ROAD.some(R=>R.some(([a,b])=>Math.abs(a-x)<1.9&&Math.abs(b-y)<1.9));
const gwPick=(L,r)=>{let s=0;for(const x of L)s+=x[1];r*=s;for(const x of L)if((r-=x[1])<=0)return x[0];return L[0][0];};
const gwMade=new Map();
function gwChunk(ci,cj){const key=ci+','+cj;let c=gwMade.get(key);if(c)return c;const U=GW.u,C=GW.c,k=C/U,ox=ci*k,oy=cj*k;c=mkCv(C,C);const g=c.getContext('2d');g.fillStyle=GW_R.mid.out;g.fillRect(0,0,C,C);
  // 바닥: 땅마다 한 겹씩, 경계는 부드럽게 번진다
  const fill=(im,T)=>{const t=mkCv(C,C),q=t.getContext('2d');q.imageSmoothingEnabled=true;for(let y=-(oy*U%T);y<C;y+=T)for(let x=-(ox*U%T);x<C;x+=T)q.drawImage(im,x,y,T+1,T+1);return[t,q];};
  const m=k+4,cell=[],kinds=new Set();for(let j=0;j<m;j++)for(let i=0;i<m;i++){const x=ox+i-2+.5,y=oy+j-2+.5,r=gwAt(x,y);cell.push(r);kinds.add(r);if(r==='mid'&&_vn(x*.13+7,y*.13)>.56)cell[cell.length-1]='wood';}if(cell.includes('wood'))kinds.add('wood');
  for(const r of ['mid','wood',...GW_SEC]){const im=GW_IM['g_'+r];if(!kinds.has(r)||!im)continue;const [t,q]=fill(im,240);if(r!=='mid'){const a=mkCv(m,m),w=a.getContext('2d'),id=w.createImageData(m,m);cell.forEach((v,i)=>{id.data[i*4+3]=v===r?255:0;});w.putImageData(id,0,0);q.globalCompositeOperation='destination-in';q.imageSmoothingQuality='high';q.drawImage(a,-2*U,-2*U,m*U,m*U);}g.drawImage(t,0,0);}
  // 길
  g.save();g.translate(-ox*U,-oy*U);g.lineJoin=g.lineCap='round';for(const [w,s] of [[40,'rgba(70,52,30,.32)'],[30,'rgba(184,150,104,.55)'],[16,'rgba(214,184,136,.35)']]){g.lineWidth=w;g.strokeStyle=s;for(const R of GW_ROAD){g.beginPath();R.forEach(([x,y],i)=>i?g.lineTo(x*U,y*U):g.moveTo(x*U,y*U));g.stroke();}}
  // 문파 자리: 다져진 땅
  for(let j=Math.floor((oy-4)/GW.lot);j<=Math.floor((oy+k+4)/GW.lot);j++)for(let i=Math.floor((ox-4)/GW.lot);i<=Math.floor((ox+k+4)/GW.lot);i++){if(i<0||j<0||i>=GW.side||j>=GW.side)continue;const [x,y]=gwLot(j*GW.side+i),G_=g.createRadialGradient(x*U,y*U,10,x*U,y*U,2*U);G_.addColorStop(0,'rgba(190,164,122,.26)');G_.addColorStop(.7,'rgba(170,140,98,.16)');G_.addColorStop(1,'rgba(150,120,80,0)');g.save();g.translate(0,y*U*.38);g.scale(1,.62);g.fillStyle=G_;g.fillRect((x-2)*U,(y-2)*U,4*U,4*U);g.restore();}
  // 나무와 바위, 풀
  const L=[];for(let y=Math.floor(oy)-2;y<oy+k+4;y++)for(let x=Math.floor(ox)-2;x<ox+k+2;x++){if(x<0||y<0||x>=GW.n||y>=GW.n)continue;const r=gwAt(x+.5,y+.5),D=GW_DECO[r];if(!D)continue;const px=x+gwR(x,y,3),py=y+gwR(x,y,4),lot=gwLot(Math.min(GW.side-1,Math.floor(y/GW.lot))*GW.side+Math.min(GW.side-1,Math.floor(x/GW.lot)));
    const thick=r==='mid'?(_vn(x*.13+7,y*.13)>.56?.5:.14):.3,clear=Math.abs(lot[0]-px)<2.5&&Math.abs(lot[1]-py)<2.3||gwRoad(px,py);if(!clear&&gwR(x,y,5)<thick*_vn(x*.3,y*.3+20)*1.5)L.push([gwPick(D.obs,gwR(x,y,6)),px,py,.95]);else if(gwR(x,y,7)<.34)L.push([gwPick(D.dec,gwR(x,y,8)),px,py,.85]);}
  g.imageSmoothingEnabled=true;for(const [n,x,y,s] of L.sort((a,b)=>a[2]-b[2])){const im=GW_IM[n];if(im)g.drawImage(im,x*U-im.width*s/2,y*U-im.height*s,im.width*s,im.height*s);}
  // 강호의 끝: 구름
  for(const [x0,y0,x1,y1] of [[0,0,5,0],[GW.n,0,GW.n-5,0],[0,0,0,5],[0,GW.n,0,GW.n-5]]){const a=g.createLinearGradient(x0*U,y0*U,x1*U,y1*U);a.addColorStop(0,'rgba(206,218,236,.95)');a.addColorStop(1,'rgba(206,218,236,0)');g.fillStyle=a;g.fillRect(x1?Math.min(x0,x1)*U:0,y1?Math.min(y0,y1)*U:0,x1?5*U:GW.n*U,y1?5*U:GW.n*U);}
  g.restore();if(GW_IM.g_mid){gwMade.set(key,c);if(gwMade.size>40){const k0=gwMade.keys().next().value;gwMade.get(k0).remove();gwMade.delete(k0);}}return c;}

/* ---------- 보는 창: 끌기·확대·작은 지도 ---------- */
const gwV={z:.85,view:null,land:null,ground:null,mini:null,pos:null};
function gwView(){const view=el_('div','mapView'),size=el_('div','gwSize'),land=el_('div','mapLand'),ground=el_('div','gwGround'),marks=el_('div','gwMarks');land.append(ground,marks);size.append(land);view.append(size);
  const box=el_('div','gwBox'),tools=el_('div','gwTools'),pos=el_('div','gwPos'),mini=el_('canvas','gwMini');mini.width=mini.height=160;mini.setAttribute('role','img');mini.setAttribute('aria-label','작은 지도');
  const b=(t,n,f)=>{const e=btn_('svBtn',t,f);e.setAttribute('aria-label',n);return e;};tools.append(b('＋','크게 보기',()=>gwZoom(gwV.z*1.3)),b('－','작게 보기',()=>gwZoom(gwV.z/1.3)),b('⌂','내 문파로',()=>gwGo(...gwLot(gMapPick?gMapPick.lot??gwFree()[0]:gwHome()))));
  box.append(view,mini,tools,pos);Object.assign(gwV,{view,size,land,ground,marks,mini,pos,box});
  let raf=0;view.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;gwDraw();});},{passive:true});
  // 마우스로 끌기(손가락은 화면이 알아서 넘긴다), 바퀴와 두 손가락으로 확대
  let d=null;view.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)d={x:e.clientX,y:e.clientY,l:view.scrollLeft,t:view.scrollTop,on:false};});
  window.addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d.x,y=e.clientY-d.y;if(!d.on&&Math.hypot(x,y)<5)return;d.on=true;view.scrollLeft=d.l-x;view.scrollTop=d.t-y;});
  window.addEventListener('pointerup',()=>{if(d?.on)view.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();},{capture:true,once:true});const was=d?.on;d=null;if(was)setTimeout(()=>{},0);});
  view.addEventListener('wheel',e=>{e.preventDefault();const r=view.getBoundingClientRect();gwZoom(gwV.z*(e.deltaY<0?1.12:1/1.12),e.clientX-r.left,e.clientY-r.top);},{passive:false});
  let p=null;const two=e=>{const [a,b]=e.touches,r=view.getBoundingClientRect();return{d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top};};
  view.addEventListener('touchstart',e=>{if(e.touches.length===2)p={...two(e),z:gwV.z};},{passive:true});view.addEventListener('touchmove',e=>{if(!p||e.touches.length!==2)return;e.preventDefault();const t=two(e);gwZoom(p.z*t.d/p.d,t.x,t.y);},{passive:false});view.addEventListener('touchend',e=>{if(e.touches.length<2)p=null;},{passive:true});
  mini.addEventListener('click',e=>{const r=mini.getBoundingClientRect();gwGo((e.clientX-r.left)/r.width*GW.n,(e.clientY-r.top)/r.height*GW.n);});
  return box;}
function gwZoom(z,cx=gwV.view.clientWidth/2,cy=gwV.view.clientHeight/2){const V=gwV,v=V.view,S_=GW.n*GW.u,lo=Math.max(GW.z[0],v.clientWidth/S_,v.clientHeight/S_);z=Math.max(lo,Math.min(GW.z[1],z));const x=(v.scrollLeft+cx)/V.z,y=(v.scrollTop+cy)/V.z;V.z=z;
  V.size.style.width=V.size.style.height=S_*z+'px';V.land.style.transform='scale('+z+')';V.land.style.setProperty('--iz',String(1/z));v.scrollLeft=x*z-cx;v.scrollTop=y*z-cy;gwDraw();}
function gwGo(x,y){const v=gwV.view,k=GW.u*gwV.z;v.scrollLeft=x*k-v.clientWidth/2;v.scrollTop=y*k-v.clientHeight/2;gwDraw();}
/* 보이는 조각만 붙이고 나머지는 뗀다 */
function gwDraw(){const V=gwV,v=V.view;if(!v||!v.clientWidth)return;const C=GW.c*V.z,n=Math.ceil(GW.n*GW.u/GW.c),keep=new Set();
  for(let j=Math.max(0,Math.floor(v.scrollTop/C));j<=Math.min(n-1,Math.floor((v.scrollTop+v.clientHeight)/C));j++)for(let i=Math.max(0,Math.floor(v.scrollLeft/C));i<=Math.min(n-1,Math.floor((v.scrollLeft+v.clientWidth)/C));i++){const c=gwChunk(i,j);keep.add(c);if(c.parentNode!==V.ground){c.style.left=i*GW.c+'px';c.style.top=j*GW.c+'px';V.ground.append(c);}}
  for(const c of [...V.ground.children])if(!keep.has(c))c.remove();
  const k=GW.u*V.z,x=(v.scrollLeft+v.clientWidth/2)/k,y=(v.scrollTop+v.clientHeight/2)/k;V.pos.textContent=GW_R[gwAt(x,y)].n+' ('+Math.round(x)+', '+Math.round(y)+')';gwMiniDraw();
  // 멀리 있는 문파는 그리지 않는다
  for(const e of V.marks.querySelectorAll('.mapSect,.mapLot')){const a=parseFloat(e.style.left)*V.z,b=parseFloat(e.style.top)*V.z;e.style.display=a>v.scrollLeft-260&&a<v.scrollLeft+v.clientWidth+120&&b>v.scrollTop-60&&b<v.scrollTop+v.clientHeight+260?'':'none';}}
let gwMiniBg=null;
function gwMiniDraw(){const V=gwV,c=V.mini,g=c.getContext('2d'),s=160/GW.n,col={mid:[74,112,52],north:[150,176,208],blood:[128,58,52],toxic:[104,86,120],south:[92,112,44],thunder:[120,114,104]};
  if(!gwMiniBg){gwMiniBg=mkCv(80,80);const b=gwMiniBg.getContext('2d'),id=b.createImageData(80,80);for(let i=0;i<6400;i++){const q=col[gwAt((i%80)*2+1,Math.floor(i/80)*2+1)];id.data.set([...q,255],i*4);}b.putImageData(id,0,0);}
  g.imageSmoothingEnabled=true;g.drawImage(gwMiniBg,0,0,160,160);const dot=(l,f,r)=>{const [x,y]=gwLot(l);g.fillStyle=f;g.beginPath();g.arc(x*s,y*s,r,0,7);g.fill();};for(const r of lootRows())dot(r.lot,r.user?'#c9b6ff':'#e9dcc0',r.user?3:1.8);for(const q of gMapData().sites){const [x,y]=q.spot;g.fillStyle=gMapFight(q)?'#ff6a55':'#8fe08a';g.fillRect(x*s-2,y*s-2,4.5,4.5);}if(!gMapPick||gMapPick.lot!=null)dot(gMapPick?gMapPick.lot:gwHome(),'#ffd23f',5);
  const v=V.view,k=GW.u*V.z;g.strokeStyle='#fff';g.lineWidth=2.5;g.strokeRect(v.scrollLeft/k*s,v.scrollTop/k*s,v.clientWidth/k*s,v.clientHeight/k*s);}
