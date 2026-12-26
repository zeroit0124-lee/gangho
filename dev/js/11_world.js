/* ---------- 사냥터(랜덤 맵 4종) ---------- */
const WB=2560;
const WMD={"tiles": {"plain": ["assets/feb2066c01c7.webp", "assets/b1f8056cfde1.webp", "assets/520054796629.webp", "assets/661e1c0bb82d.webp", "assets/92c9c6698878.webp", "assets/fd376562fb6c.webp"], "mount": ["assets/950843b565d0.webp", "assets/b01d5bfd6dce.webp", "assets/c2a49c07a8a8.webp", "assets/351566595189.webp", "assets/84c6eb9d3706.webp", "assets/fe276789fefc.webp"], "forest": ["assets/13a9085d7958.webp", "assets/3568e6091e1e.webp", "assets/d66e65369c55.webp", "assets/1c01b1de1ec3.webp", "assets/89db49cb12fe.webp", "assets/ddf53ddbd328.webp"], "river": ["assets/547d0417c9e2.webp", "assets/92011e3475d8.webp", "assets/cb7c6b82c7f1.webp", "assets/c6fd6f25dfae.webp", "assets/efce243719e1.webp", "assets/09c3417296d7.webp"]}, "spr": {"rock_big": "assets/fa703a41d1b6.webp", "rock_moss": "assets/af04497061d9.webp", "tree1": "assets/b6921f29c594.webp", "tree2": "assets/50d2a392e2c8.webp", "tree_pink": "assets/5da87a8f605c.webp", "bush1": "assets/730d86008907.webp", "bush2": "assets/f41b0c37e907.webp", "bush3": "assets/71815fab0cba.webp", "bush4": "assets/3b12e7f8bb4c.webp", "bamboo": "assets/f15bc2be133c.webp", "stump": "assets/7e5f4ec91f64.webp", "srock1": "assets/2d492e7fe31f.webp", "srock2": "assets/a68e155d85f5.webp", "flower1": "assets/5ba30d3244f4.webp", "flower2": "assets/c80ae99e5dce.webp", "flower3": "assets/a137b5e07dc1.webp", "pebble1": "assets/bd64b6381895.webp", "pebble2": "assets/ef75f273259a.webp", "pebble3": "assets/aa8006913180.webp", "grass1": "assets/43c9d454abb8.webp", "grass2": "assets/afc25ea35ccb.webp", "grass3": "assets/a9e38cf9502c.webp", "waterfall": "assets/e1534ab281d8.webp", "fallrock": "assets/ab1bca76fb13.webp", "pond1": "assets/4d20c3d6aebe.webp", "pond2": "assets/91ad2ed266c9.webp", "lily": "assets/078bc2688101.webp", "rock49": "assets/af36ecc0fd9f.webp", "reeds": "assets/ff93b3deee5e.webp", "banner1": "assets/90aa130907b5.webp", "banner2": "assets/66b168d977e2.webp", "lantern1": "assets/2cb38213cfd7.webp", "lantern2": "assets/2e40ca680fa8.webp", "rock_s0": "assets/63093653e7ab.webp", "rock_s1": "assets/e9acb0e6009b.webp", "rock_s2": "assets/e1cc7a9c68dd.webp"}, "tiles2": {"plain": "assets/2e5a0dccc7fa.webp", "forest": "assets/72844e6eee95.webp", "mount": "assets/87d6279c39b3.webp", "river": "assets/4ef6abaf84b0.webp"}};
const WT={},WS={},WT2={};
// 새 바닥(v0.5): 테마별 512px 타일 한 장을 T2(월드) 크기로 반복. 일시정지 버튼이나 ?oldground=1 로 예전 바닥
const T2=320,NG2=()=>!(typeof GH_DEV!=='undefined'&&GH_DEV&&store.get('gh-ground')==='old')&&!/[?&]oldground=1/.test(location.search);
const wmapP=(async()=>{for(const m in WMD.tiles)WT[m]=await Promise.all(WMD.tiles[m].map(loadImg));for(const k in WMD.spr)WS[k]=await loadImg(WMD.spr[k]);for(const m in WMD.tiles2)WT2[m]=await loadImg(WMD.tiles2[m]);})();
const COL={tree1:[.16,.94],tree2:[.16,.94],tree_pink:[.16,.94],rock_big:[.38,.72],rock_moss:[.38,.7],rock_s0:[.4,.72],rock_s1:[.38,.72],rock_s2:[.4,.72],bush1:[.33,.75],bush2:[.33,.75],bush3:[.33,.75],bush4:[.33,.75],bamboo:[.26,.92],stump:[.38,.62],srock1:[.38,.66],srock2:[.38,.66],waterfall:[.42,.64],fallrock:[.4,.64],pond1:[.43,.56],pond2:[.43,.58],rock49:[.38,.7],banner1:[.18,.95],banner2:[.18,.95],lantern1:[.25,.93],lantern2:[.25,.93]};
const MAPS4={
 plain:{name:'평야',out:'#2c4721',base:[['plain',0,10],['plain',1,3],['plain',2,3],['plain',3,.6],['plain',5,.4]],patch:[['plain',4]],pt:.7,n:200,nd:520,
   obs:[['tree1',3],['tree2',3],['tree_pink',1],['rock_big',2],['rock_s0',2],['rock_s1',1],['rock_s2',2],['bush1',2],['bush2',2],['bush3',2],['bush4',2],['stump',2]],
   dec:[['flower1',2],['flower2',2],['flower3',2],['grass1',3],['grass2',3],['grass3',3],['pebble1',1],['pebble2',1],['pebble3',1]],edge:['tree1','tree2','bush2','bush4']},
 mount:{name:'산지',out:'#24262c',base:[['mount',3,10],['mount',1,4]],patch:null,tint:'rgba(70,72,78,.42)',T:144,n:210,nd:300,
   obs:[['rock_big',4],['rock_moss',4],['rock_s0',3],['rock_s1',2],['rock_s2',3],['srock1',2],['srock2',2],['stump',1]],
   dec:[['pebble1',3],['pebble2',3],['pebble3',3]],edge:['rock_moss','rock_big','rock_s2']},
 forest:{name:'숲',out:'#18301a',base:[['forest',1,10]],patch:null,n:250,nd:520,
   obs:[['tree1',5],['tree2',5],['tree_pink',2],['bamboo',3],['bush1',2],['bush2',2],['bush3',2],['bush4',2]],
   dec:[['flower1',2],['flower2',2],['flower3',2],['grass1',3],['grass2',3],['grass3',3]],edge:['tree1','tree2','bamboo']},
 river:{name:'개울가',out:'#22401f',base:[['river',4,10]],patch:[['river',5],['river',3]],pt:.62,n:190,nd:360,
   obs:[['pond1',4],['pond2',4],['waterfall',1.5],['fallrock',3],['rock49',3]],
   dec:[['reeds',4],['lily',.0001]],edge:['fallrock','rock49','pond2']}};
const WM={m:null,obs:[],dec:[],grid:new Map()};
const wpick=a=>{let s=0;for(const x of a)s+=x[x.length-1];let r=Math.random()*s;for(const x of a){r-=x[x.length-1];if(r<=0)return x;}return a[0];};
const gk=(x,y)=>((x>>8)+64)*1024+((y>>8)+64);
function nearObs(x,y,R,out){out.length=0;const a=(x-R)>>8,b=(x+R)>>8,c=(y-R)>>8,d=(y+R)>>8;for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const L=WM.grid.get((i+64)*1024+(j+64));if(L)for(const o of L)out.push(o);}return out;}
function addObs(k,x,y,solid,s){const im=WMD.spr[k]?WS[k]:null,c=COL[k]||[.3,.8];s=s||2;const w=(im?im.width:60)*s;const o={k,x,y,s,r:solid?c[0]*w:0,by:c[1]};WM.obs.push(o);const key=gk(x|0,y|0);let L=WM.grid.get(key);if(!L)WM.grid.set(key,L=[]);L.push(o);return o;}
const _no=[];
function buildWorld(force){const ids=Object.keys(MAPS4),id=force||ids[(Math.random()*ids.length)|0],M=MAPS4[id];WM.id=id;WM.m=M;WM.obs=[];WM.dec=[];WM.grid=new Map();GC.clear();
  for(let t=-WB;t<=WB;t+=120)for(const [x,y] of [[t,-WB-30],[t,WB+60],[-WB-40,t],[WB+40,t]])addObs(M.edge[(Math.random()*M.edge.length)|0],x+rand(-25,25),y+rand(-20,20),false,2.2);
  let tries=0,cnt=0;while(cnt<M.n&&tries<M.n*40){tries++;const x=rand(-WB+160,WB-160),y=rand(-WB+160,WB-160);if(x*x+y*y<460*460)continue;
    const k=wpick(M.obs)[0],im=WS[k];if(!im)continue;const r=COL[k][0]*im.width*2;let ok=true;
    for(const o of nearObs(x,y,360,_no)){if(o.r&&Math.hypot(o.x-x,o.y-y)<o.r+r+130){ok=false;break;}}
    if(ok){addObs(k,x,y,true,2);cnt++;}}
  for(let i=0;i<M.nd;i++){const k=wpick(M.dec)[0];WM.dec.push({k,x:rand(-WB,WB),y:rand(-WB,WB),s:1.7});}}
function pushObs(o,rad,slide){if(!WM.m)return false;let hit=false;for(const b of nearObs(o.x,o.y,rad+120,_no)){if(!b.r)continue;const dx=o.x-b.x,dy=o.y-b.y,rr=b.r+rad,d2=dx*dx+dy*dy;if(d2<rr*rr){const d=Math.sqrt(d2)||0.01,k=rr-d;o.x+=dx/d*k;o.y+=dy/d*k;if(slide){o.x+=-dy/d*slide;o.y+=dx/d*slide;}hit=true;}}return hit;}
const _h=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return (h^(h>>>16))>>>0;};
const _vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,s=t=>t*t*(3-2*t),r=(a,b)=>(_h(a,b)%1000)/1000;const a=r(xi,yi),b=r(xi+1,yi),c=r(xi,yi+1),d=r(xi+1,yi+1),u=s(fx),v=s(fy);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
const GC=new Map(),CHK=512;
/* 바닥 덧그림(흙·물) 한 조각: 타일 한 장에 둥글게 흐려지는 가면을 씌워 네모 경계를 없앤다 */
const SOFTP=new Map();
function softPatch(e,T){const key=e[0]+e[1]+':'+T;let c=SOFTP.get(key);if(c)return c;const n=Math.round(T*1.8),im=WT[e[0]][e[1]];c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.drawImage(im,0,0,n,n);   // 한 장을 늘려 그린다(이어 깔면 타일 안쪽에 줄무늬가 생김)
  const r=g.createRadialGradient(n/2,n/2,n*.24,n/2,n/2,n*.5);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-in';g.fillStyle=r;g.fillRect(0,0,n,n);SOFTP.set(key,c);return c;}
function gchunk(ix,iy){const key=ix*100000+iy;let c=GC.get(key);if(c){GC.delete(key);GC.set(key,c);return c;}
  const M=WM.m,T=M.T||96,ox=ix*CHK,oy=iy*CHK;c=document.createElement('canvas');c.width=c.height=CHK;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle=M.out;g.fillRect(0,0,CHK,CHK);
  const bg=NG2()&&WT2[WM.id];
  if(bg){g.imageSmoothingEnabled=true;for(let ty=Math.floor(oy/T2)*T2;ty<oy+CHK;ty+=T2)for(let tx=Math.floor(ox/T2)*T2;tx<ox+CHK;tx+=T2){if(tx<-WB-T2||tx>WB+T2||ty<-WB-T2||ty>WB+T2)continue;g.drawImage(bg,tx-ox,ty-oy,T2+1,T2+1);}g.imageSmoothingEnabled=false;}
  const soft=bg&&M.patch?1:0;   // 덧그림은 가장자리가 흐려지며 이웃 칸까지 번지므로 한 칸 바깥부터
  for(let ty=Math.floor(oy/T)-soft;ty<=Math.floor((oy+CHK)/T)+soft;ty++)for(let tx=Math.floor(ox/T)-soft;tx<=Math.floor((ox+CHK)/T)+soft;tx++){const wx=tx*T,wy=ty*T;if(wx<-WB-T||wx>WB+T||wy<-WB-T||wy>WB+T)continue;const h=_h(tx,ty);let e;
    if(M.patch&&_vn(tx*.17,ty*.17)>M.pt)e=M.patch[h%M.patch.length];else{let sm=0;for(const b of M.base)sm+=b[2];let r=h%1000/1000*sm;e=M.base[0];for(const b of M.base){r-=b[2];if(r<=0){e=b;break;}}}
    if(bg&&!(M.patch&&M.patch.includes(e)))continue; // 새 바닥 위에는 물웅덩이 조각만 덧그림
    const im=WT[e[0]]&&WT[e[0]][e[1]];if(!im)continue;
    if(soft){const b=softPatch(e,T),jx=((h>>>8)%100/100-.5)*T*.24,jy=((h>>>16)%100/100-.5)*T*.24,o=(b.width-T)/2;g.drawImage(b,wx-ox-o+jx,wy-oy-o+jy);}else g.drawImage(im,wx-ox,wy-oy,T+1,T+1);}
  if(M.tint){g.fillStyle=M.tint;g.fillRect(0,0,CHK,CHK);}
  for(const d of WM.dec){const im=WS[d.k];if(!im)continue;const w=im.width*d.s,h=im.height*d.s,l=d.x-w/2,t=d.y-h;if(l>ox+CHK||l+w<ox||t>oy+CHK||t+h<oy)continue;g.drawImage(im,(l-ox)|0,(t-oy)|0,w|0,h|0);}
  GC.set(key,c);if(GC.size>36)GC.delete(GC.keys().next().value);return c;}
function drawGround(cx,cy){const M=WM.m;if(!M)return;ctx.fillStyle=M.out;ctx.fillRect(cx-4,cy-4,VW+8,VH+8);
  for(let iy=Math.floor(cy/CHK);iy<=Math.floor((cy+VH)/CHK);iy++)for(let ix=Math.floor(cx/CHK);ix<=Math.floor((cx+VW)/CHK);ix++){if(ix*CHK>WB+200||(ix+1)*CHK<-WB-200||iy*CHK>WB+200||(iy+1)*CHK<-WB-200)continue;ctx.drawImage(gchunk(ix,iy),ix*CHK,iy*CHK,CHK+1,CHK+1);}
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-WB-400,-WB-400,WB*2+800,300);ctx.fillRect(-WB-400,WB+100,WB*2+800,300);ctx.fillRect(-WB-400,-WB-100,300,WB*2+200);ctx.fillRect(WB+100,-WB-100,300,WB*2+200);}
let OL=[],oi=0;
function prepObs(cx,cy){OL.length=0;oi=0;if(!WM.m)return;nearObs(cx+VW/2,cy+VH/2,Math.max(VW,VH)/2+260,OL);OL=OL.filter(o=>o.x>cx-200&&o.x<cx+VW+200&&o.y>cy-40&&o.y<cy+VH+260).sort((a,b)=>a.y-b.y);}
function flushObs(y){while(oi<OL.length&&OL[oi].y<=y){const o=OL[oi++],im=WS[o.k];if(!im)continue;const w=im.width*o.s,h=im.height*o.s,l=o.x-w/2,t=o.y-h*o.by;
  const behind=P&&o.y>P.y&&l<P.x+34&&l+w>P.x-34&&t<P.y+24;if(behind)ctx.globalAlpha=.4;/* 주인공 근처에서 앞을 가리는 것은 반투명 */ctx.drawImage(im,l|0,t|0,w|0,h|0);ctx.globalAlpha=1;}}

