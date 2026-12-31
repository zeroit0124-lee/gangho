/* ---------- 스프라이트: Ninja Adventure Asset Pack (pixel-boy & AAA, CC0) 기반 재채색·수정 ---------- */
const ASSETS={"bandit": "assets/f563ff34d4a0.webp", "bat": "assets/b24bc39a66ca.webp", "boss": "assets/3f56e24f1001.webp", "dang": "assets/39b495208969.webp", "elite": "assets/30d782ec4c94.webp", "grass": "assets/5f1a7cd2b3ac.webp", "heart": "assets/7dcc3b4f859c.webp", "hwasan": "assets/603213aeed20.webp", "magyo": "assets/ca3db153a9f5.webp", "murim": "assets/825ca7081b27.webp", "shadow": "assets/2efb076c815e.webp", "wolf": "assets/5a2c3d941848.webp"};
const SC={hwasan:3,dang:3,bandit:3,murim:3,magyo:3,elite:4,boss:6,wolf:3,bat:3};
const SPR={};
const dirOf=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0);
/* 그림 한 장이 없어도 게임은 시작한다: 실패하면 투명한 1×1 로 대신하고 failed 표시(맵 그림은 건너뜀) */
function loadImg(src){return new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>{console.warn('그림을 불러오지 못했습니다: '+src);const c=document.createElement('canvas');c.width=c.height=1;c.failed=true;res(c);};i.src=src;});}
function cut(img,fx,fy,sc,white){const c=document.createElement('canvas');c.width=16*sc;c.height=16*sc;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(img,fx*16,fy*16,16,16,0,0,16*sc,16*sc);if(white){g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);}return c;}
const GROUND={pat:null,T:384};
const MAPSRC='';let MAPI=null;const MAPS=2,MAPOX=-775*MAPS,MAPOY=-500*MAPS;const mapP=Promise.resolve();
const ARENA_OLD=[[-1150,-360],[-910,-530],[-590,-510],[-350,-430],[330,-430],[610,-530],[850,-520],[1130,-400],[1110,-160],[1330,-60],[1350,280],[1110,380],[810,460],[570,580],[370,700],[-390,710],[-670,660],[-950,520],[-1170,360],[-1470,280],[-1490,120],[-1230,0],[-1250,-160]];
const ARENA=[[-2510,-2510],[2510,-2510],[2510,2510],[-2510,2510]];
function inArena(x,y){let c=false;for(let i=0,j=ARENA.length-1;i<ARENA.length;j=i++){const a=ARENA[i],b=ARENA[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function clampArena(o){if(G.cm){cmClamp(o);return;}if(inArena(o.x,o.y))return;let bx=o.x,by=o.y,bd=1e18;for(let i=0,j=ARENA.length-1;i<ARENA.length;j=i++){const a=ARENA[j],b=ARENA[i],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((o.x-a[0])*dx+(o.y-a[1])*dy)/(dx*dx+dy*dy))),px=a[0]+dx*t,py=a[1]+dy*t,d=(px-o.x)**2+(py-o.y)**2;if(d<bd){bd=d;bx=px;by=py;}}o.x=bx;o.y=by;}
document.documentElement.style.setProperty('--heart','url('+ASSETS.heart+')');
const loadBaseSprites=async()=>{const imgs={};await Promise.all(Object.keys(ASSETS).map(async k=>{imgs[k]=await loadImg(ASSETS[k]);}));
  for(const k in SC){const sc=SC[k],img=imgs[k],rows=img.height/16,fr=[];
    for(let d=0;d<4;d++){fr[d]=[];for(let f=0;f<5;f++){const row=Math.min(f,rows-1)>=4&&rows<5?0:Math.min(f,rows-1);fr[d][f]={n:cut(img,d,row,sc,false),wn:cut(img,d,row,sc,true),w:16*sc,h:16*sc};}}
    SPR[k]=fr;}
  const T=GROUND.T,c=document.createElement('canvas');c.width=c.height=T;const g=c.getContext('2d');g.imageSmoothingEnabled=false;let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const n=imgs.grass.width/16;for(let y=0;y<T/48;y++)for(let x=0;x<T/48;x++){const t=r()<0.72?0:1+((r()*(n-1))|0);g.drawImage(imgs.grass,t*16,0,16,16,x*48,y*48,48,48);}
  g.fillStyle='rgba(18,28,22,.22)';g.fillRect(0,0,T,T);GROUND.pat=ctx.createPattern(c,'repeat');
  
};
const PASSETS={"hwasan_sheet": "assets/060a9562851e.webp", "dang_sheet": "assets/44e64acadc0b.webp", "hwasan_big": "assets/97a375fbba50.webp", "dang_big": "assets/6075b88d9abd.webp"};
const PMETA={"hwasan": {"cw": 81, "ch": 64, "ax": 38, "rows": {"idle": 6, "dash": 3, "atk": 6, "fin": 6, "hurt": 1, "death": 7}, "order": ["idle", "dash", "atk", "fin", "hurt", "death"]}, "dang": {"cw": 65, "ch": 65, "ax": 35, "rows": {"idle": 5, "walk": 5, "run": 5, "dash": 4, "atk": 5, "hurt": 1, "death": 3}, "order": ["idle", "walk", "run", "dash", "atk", "hurt", "death"]}};
const PSPR={};
let lookAtlas;
const passetsP=(async()=>{const bodies=['hwasan','dang'];
  const [atlas,...sheets]=await Promise.all([loadImg("assets/u05-looks.png"),...bodies.map(who=>loadImg(PASSETS[who+'_sheet']))]);
  lookAtlas=atlas;
  await Promise.all(bodies.map(async (who,index)=>{const img=sheets[index],m=PMETA[who],o={failed:!!img.failed,w:m.cw,h:m.ch,ax:m.ax,oy:26};
  m.order.forEach((nm,r)=>{o[nm]=[...Array(m.rows[nm]).keys()].map(c=>{const mk=(flip,white)=>{const cv=document.createElement('canvas');cv.width=m.cw;cv.height=m.ch;cv.pose={nm,c,flip,failed:!!img.failed};const g=cv.getContext('2d');if(flip){g.translate(m.cw,0);g.scale(-1,1);}g.drawImage(img,c*m.cw,r*m.ch,m.cw,m.ch,0,0,m.cw,m.ch);if(white){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,m.cw,m.ch);}return cv;};return{n:mk(false,false),f:mk(true,false),wn:mk(false,true),wf:mk(true,true)};});});
  if(!o.walk)o.walk=o.idle;if(!o.run)o.run=o.dash;if(!o.fin)o.fin=o.atk;PSPR[who]=o;o.ax2=m.cw-m.ax;
  const big=await loadImg(PASSETS[who+'_big']);document.querySelectorAll('canvas[data-p="'+who+'"]').forEach(cv2=>{const x=cv2.getContext('2d');x.clearRect(0,0,cv2.width,cv2.height);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(big,(cv2.width-big.width)>>1,cv2.height-big.height);});}));})();
const FXA={"h_cres": {"uri": "assets/8a3d9beb7af4.webp", "cw": 110, "ch": 74, "n": 5, "align": "c"}, "h_thrust": {"uri": "assets/cdc3f5e58b53.webp", "cw": 180, "ch": 62, "n": 5, "align": "c"}, "h_taegeuk": {"uri": "assets/241120eea82a.webp", "cw": 208, "ch": 208, "n": 6, "align": "c"}, "h_moon": {"uri": "assets/cada541c17be.webp", "cw": 120, "ch": 160, "n": 4, "align": "b"}, "h_storm": {"uri": "assets/1edb98a9fe5a.webp", "cw": 168, "ch": 168, "n": 4, "align": "c"}, "d_arts": {"uri": "assets/27aae86ccc10.webp", "cw": 150, "ch": 31, "n": 12, "align": "c"}, "d_petal": {"uri": "assets/568a6baf1c56.webp", "cw": 160, "ch": 160, "n": 4, "align": "c"}, "d_fog": {"uri": "assets/55eb2786d2a2.webp", "cw": 160, "ch": 160, "n": 4, "align": "c"}, "d_net": {"uri": "assets/6b0e9335f9bc.webp", "cw": 160, "ch": 160, "n": 4, "align": "c"}, "h_swirl": {"uri": "assets/1d63432e4e4b.webp", "cw": 96, "ch": 62, "n": 3, "align": "c"}, "h_fsword": {"uri": "assets/37a609efe7fd.webp", "cw": 101, "ch": 29, "n": 5, "align": "c"}, "h_burst": {"uri": "assets/9ddb2e8f5b37.webp", "cw": 95, "ch": 61, "n": 5, "align": "b"}, "h_form": {"uri": "assets/9094fdbfc002.webp", "cw": 122, "ch": 89, "n": 5, "align": "b"}, "h_wave": {"uri": "assets/164d0338ac3a.webp", "cw": 347, "ch": 43, "n": 1, "align": "c"}, "d_fan": {"uri": "assets/92ecb6cf2be2.webp", "cw": 103, "ch": 84, "n": 8, "align": "c"}, "d_spin": {"uri": "assets/ccd0f3c5d0cb.webp", "cw": 113, "ch": 70, "n": 8, "align": "c"}, "d_dart": {"uri": "assets/636d29de43dc.webp", "cw": 126, "ch": 28, "n": 6, "align": "r"}, "d_cloud": {"uri": "assets/9d0d9b8a43a9.webp", "cw": 124, "ch": 93, "n": 9, "align": "b"}};
const FXS={};const loadEffects=()=>Promise.all(Object.keys(FXA).map(async k=>{const a=FXA[k],img=await loadImg(a.uri);FXS[k]={cw:a.cw,ch:a.ch,al:a.align,fr:[...Array(a.n).keys()].map(i=>{const cv=document.createElement('canvas');cv.width=a.cw;cv.height=a.ch;cv.getContext('2d').drawImage(img,i*a.cw,0,a.cw,a.ch,0,0,a.cw,a.ch);return cv;})};}));
function sfx(o){o.t=0;G.sfx.push(o);return o;}
function drawFX(f,cx,cy,DZ){const S=FXS[f.k];if(!S)return;const n=S.fr.length;const i=f.at?f.at.filter(u=>f.t/f.dur>=u).length-1:f.loop?Math.floor(f.t*f.loop)%n:Math.min(n-1,Math.floor(f.t/f.dur*n));const im=S.fr[i];const fade=f.t>f.dur*0.7?Math.max(0,1-(f.t-f.dur*0.7)/(f.dur*0.3)):1;ctx.globalAlpha=fade*(f.alpha||1);
  const x=f.follow?P.x+(f.ox||0):f.x,y=f.follow?P.y+(f.oy||0):f.y,a=f.ang||0,c=Math.cos(a)*f.sc*DZ,s=Math.sin(a)*f.sc*DZ,fy=f.fl?-1:1;
  ctx.setTransform(c,s,-s*fy,c*fy,(x-cx)*DZ,(y-cy)*DZ);ctx.drawImage(f.fam?bladeFrame(im,f.fam):im,S.al==='r'?-S.cw:-S.cw/2,S.al==='b'?-S.ch:-S.ch/2);ctx.setTransform(DZ,0,0,DZ,-cx*DZ,-cy*DZ);ctx.globalAlpha=1;}
const MASSETS={"wolf": "assets/8b8caee02cc8.webp", "ghost": "assets/65be4c99bd89.webp", "bandit": "assets/7505130dd79f.webp", "boar": "assets/671d2a393aa8.webp", "tiger": "assets/dc2e443850c1.webp", "golem": "assets/d2b32a889fa1.webp", "ghostred": "assets/e1296401b8ed.webp"};
const MMETA={"wolf": {"cw": 62, "ch": 31, "nc": 3, "ax": 31, "atk": [0, 1, 2]}, "ghost": {"cw": 69, "ch": 44, "nc": 4, "ax": 31, "atk": [0, 1, 2, 3]}, "bandit": {"cw": 74, "ch": 52, "nc": 4, "ax": 32, "atk": [0, 1, 2, 3]}, "boar": {"cw": 74, "ch": 38, "nc": 3, "ax": 35, "atk": [0, 1, 2]}, "tiger": {"cw": 92, "ch": 48, "nc": 3, "ax": 48, "atk": [0, 1, 2]}, "golem": {"cw": 136, "ch": 102, "nc": 4, "ax": 67, "atk": [0, 1, 1, 0]}, "ghostred": {"cw": 69, "ch": 44, "nc": 4, "ax": 31, "atk": [0, 1, 2, 3]}};
const MSPR={},MSPRKEY={wolf:'wolf',bat:'ghost',bandit:'bandit',murim:'boar',magyo:'ghostred',elite:'tiger',boss:'golem'};
// 사용한 방향과 피격 프레임만 한 번씩 생성한다.
function spriteVariants(make,flip=true){
  let n,f,wn,wf;
  const frames={get n(){return n??=make(false,false)},get wn(){return wn??=make(false,true)}};
  if(flip)Object.defineProperties(frames,{
    f:{get(){return f??=make(true,false)}},
    wf:{get(){return wf??=make(true,true)}}
  });
  return frames;
}
const loadMonsters=()=>Promise.all(Object.keys(MMETA).map(async k=>{const img=await loadImg(MASSETS[k]),m=MMETA[k];const cut2=(c,r)=>{const mk=(flip,white)=>{const cv=document.createElement('canvas');cv.width=m.cw;cv.height=m.ch;const g=cv.getContext('2d');if(flip){g.translate(m.cw,0);g.scale(-1,1);}g.drawImage(img,c*m.cw,r*m.ch,m.cw,m.ch,0,0,m.cw,m.ch);if(white){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,m.cw,m.ch);}return cv;};return spriteVariants(mk);};
  const row=r=>Array.from({length:m.nc},(_,c)=>cut2(c,r));MSPR[k]={idle:row(0),move:row(1),atk:m.atk.map(c=>cut2(c,2)),w:m.cw,h:m.ch,ax:m.ax,ax2:m.cw-m.ax};}));
const BASSETS={"swords": {"img": "assets/2f0ead978976.webp"}, "beast": {"img": "assets/8bdf296f8578.webp"}, "sorc": {"img": "assets/d77fbde011e5.webp"}, "dragon": {"img": "assets/de663e7fb0ec.webp", "pat": "assets/8343d7f9a145.webp"}, "general": {"img": "assets/9fa5bc0d7235.webp", "pat": "assets/cab7f1b0cc2b.webp"}, "fox": {"img": "assets/aa260d0c2fc7.webp", "pat": "assets/58fa034c564b.webp"}};
const BMETA={"swords": {"cw": 89, "ch": 63, "ax": 52, "order": ["move", "atk", "death"], "counts": [4, 4, 4]}, "beast": {"cw": 116, "ch": 56, "ax": 50, "order": ["move", "atk", "death"], "counts": [4, 3, 2]}, "sorc": {"cw": 99, "ch": 59, "ax": 45, "order": ["move", "atk", "death"], "counts": [4, 4, 4]}, "dragon": {"cw": 197, "ch": 79, "ax": 112, "order": ["move", "atk", "atk2", "death"], "counts": [4, 4, 3, 3], "pw": 74, "ph": 77, "pn": 4}, "general": {"cw": 138, "ch": 85, "ax": 60, "order": ["move", "atk", "atk2", "death"], "counts": [4, 3, 3, 3], "pw": 105, "ph": 81, "pn": 3}, "fox": {"cw": 190, "ch": 78, "ax": 69, "order": ["move", "atk", "atk2", "death"], "counts": [4, 4, 4, 3], "pw": 121, "ph": 66, "pn": 3}};
const ELITES=[['swords','흑의 검객','검은 삿갓의 자객이 나타났다'],['beast','혈랑수호수','피에 굶주린 수호수가 포효한다'],['sorc','음월도사','달빛 아래 요술이 피어난다'],['tiger','백호','사나운 맹수를 조심하라']];
const BOSSES=[['golem','석마령','돌의 마물이 깨어났다'],['general','마군대장','마군의 깃발이 오른다'],['fox','구미호','아홉 꼬리의 요호가 미소 짓는다'],['dragon','천뢰룡','하늘이 갈라지며 천둥이 친다']];
const loadBosses=()=>Promise.all(Object.keys(BMETA).map(async k=>{const m=BMETA[k],img=await loadImg(BASSETS[k].img);
  const cut3=(src,c,r,w,h,flipOK)=>{const mk=(flip,white)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');if(flip){g.translate(w,0);g.scale(-1,1);}g.drawImage(src,c*w,r*h,w,h,0,0,w,h);if(white){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w,h);}return cv;};return spriteVariants(mk,flipOK);};
  const o={w:m.cw,h:m.ch,ax:m.ax,ax2:m.cw-m.ax};m.order.forEach((nm,r)=>{o[nm]=Array.from({length:m.counts[r]},(_,c)=>cut3(img,c,r,m.cw,m.ch,true));});o.idle=o.move;
  if(BASSETS[k].pat){const pi=await loadImg(BASSETS[k].pat);o.pat=Array.from({length:m.pn},(_,c)=>cut3(pi,c,0,m.pw,m.ph,false));o.pw=m.pw;o.ph=m.ph;}
  MSPR[k]=o;}));
const GEMR=["..c..",".cCc.","cCCcc",".ccc.","..c.."];
function gemSprite(c1,c2){const c=document.createElement('canvas');c.width=10;c.height=10;const g=c.getContext('2d');const P=[[4,0],[3,1],[4,1],[5,1],[2,2],[3,2],[4,2],[5,2],[6,2],[3,3],[4,3],[5,3],[4,4]];
  g.fillStyle='#141b1b';for(const[x,y]of P)g.fillRect(x*2-2+1,y*2,4,4);g.fillStyle=c1;for(const[x,y]of P)g.fillRect(x*2-1+1,y*2+1,2,2);g.fillStyle=c2;g.fillRect(7,3,2,2);return{n:c,w:10,h:10};}
const GEM=[gemSprite('#3f8cff','#d6ebff'),gemSprite('#3fbf6f','#d6ffe2'),gemSprite('#e2b552','#fff4c8')];
const SHADOW=(()=>{const c=document.createElement('canvas');c.width=32;c.height=10;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.32)';x.beginPath();x.ellipse(16,5,15,4.5,0,0,Math.PI*2);x.fill();return c;})();
const DART=(()=>{const c=document.createElement('canvas');c.width=26;c.height=10;const g=c.getContext('2d');
  const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  // 비도: 오른쪽이 칼끝. 외곽선 → 칼날 → 손잡이 → 붉은 술
  px(9,3,13,4,'#141b1b');px(22,4,2,2,'#141b1b');px(5,2,4,6,'#141b1b');px(3,3,3,4,'#141b1b');
  px(10,4,12,2,'#dfe7f0');px(22,4,1,1,'#ffffff');px(10,5,12,1,'#8fa0b4');
  px(9,3,1,4,'#e0b54a');px(6,4,3,2,'#6b4428');
  px(0,2,4,1,'#c8323c');px(0,4,4,2,'#e0414f');px(1,7,3,1,'#c8323c');
  return c;})();

