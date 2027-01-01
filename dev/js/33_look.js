/* ---------- 제자 외형 (염색) ---------- */
var DYE={robe:{blue:['청','#102040','#7fb4ff'],red:['적','#3a0d10','#ff6b5e'],grn:['녹','#0f2a18','#7fd08a'],pur:['자','#2a1240','#c08aff'],blk:['흑','#121117','#6a6878'],gold:['금','#3a2a08','#ffd36b'],wht:['백','#4a4640','#fffaf0']},
  hair:{blk:['흑','#0b0a10','#4a4656'],wht:['백','#6d6a70','#f4f2f7'],brn:['갈','#24140a','#a8743c'],red:['적','#2a0808','#d8443c']}};
var DYEK={robe:Object.keys(DYE.robe),hair:Object.keys(DYE.hair)};
const hexc=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
/* ---------- 캐릭터 그림 (사용자 2027-01-01: 또렷한 로비 그림, 걷는 동작, 남녀 분리) ----------
   제자 = 몸(옷 5 × 자세 10) + 머리(모양 5) + 검. 기본 호법은 통째 그림. 파란 천과 머리카락만 염색한다.
   자세 순서: 0 서기 · 1~4 걷기 · 5~7 공격 · 8 돌진 · 9 맞음. 큰 그림(hero-*)은 로비·초상, 줄인 그림(hero-*-s)은 전투용이다.
   b·s = 큰/줄인 칸 [너비, 높이, 목 x, 발 y], nk = 발에서 목까지 높이, h = 검 쥔 손 [목에서 x, 발에서 높이] */
const HERO_M={"bm":{"b":[285,173,183,170],"s":[62,39,39,36],"nk":[[154,154,154,154,154,145,147,129,140,150],[162,162,162,162,162,154,156,138,149,157],[156,156,156,156,156,149,150,128,145,151],[157,157,157,157,157,155,153,132,144,157],[164,164,164,164,164,154,153,131,145,158]],"h":[[-33,73,-26,74,-16,82,-32,72,-24,91,-44,89,69,120,53,54,-32,80,-8,88],[-36,76,-41,74,-25,86,-48,76,-36,88,-42,91,69,120,52,62,-32,80,-10,93],[-32,74,-30,67,-30,82,-20,71,-26,84,-42,91,74,121,58,48,-32,80,4,81],[-33,73,-26,74,-37,88,-32,72,-38,92,-46,92,72,120,52,55,-32,80,-11,89],[-30,74,-28,74,-30,84,-32,72,-26,94,-42,90,70,122,52,52,-20,84,9,96]]},"bf":{"b":[303,166,193,164],"s":[66,37,41,35],"nk":[[150,150,150,150,150,142,142,131,137,145],[155,155,155,155,155,149,149,137,142,153],[153,153,153,153,153,146,145,132,138,148],[156,156,156,156,156,151,151,133,142,155],[157,157,157,156,157,154,152,139,146,158]],"h":[[-39,72,-60,84,-57,84,-50,88,-54,87,-50,90,66,122,46,61,-76,98,-16,92],[-39,71,-48,82,-50,84,-45,86,-46,85,-43,96,66,122,48,64,-59,102,-20,85],[-40,71,-42,82,-50,84,-30,85,-34,89,-48,90,66,122,47,58,-62,91,-15,85],[-40,70,-48,82,-50,84,-45,86,-52,92,-50,90,66,122,46,59,-74,98,-28,97],[-39,71,-32,82,-50,84,-45,86,-46,88,-50,90,68,124,46,58,-66,88,-15,88]]},"head":{"b":[362,406,234,305],"s":[41,46,26,33]},"guard":{"b":[535,385,281,383],"s":[91,66,47,64],"top":[365,361,371,356,371,314,317,296,289,315,376,372,380,372,382,327,326,319,312,330]}};
const HAIR_STYLES=[['','기본'],['bun','상투'],['long','장발'],['tail','땋은 머리'],['bob','단발']];
const ROBE_STYLES=[['','무복'],['dao','도복'],['wander','협객복'],['trim','금장 장포'],['cape','망토']];
const SEX_N={m:'남',f:'여'},lookSex=(look,body)=>SEX_N[look?.sex]?look.sex:body==='dang'?'f':'m';
const HERO_K=4.85,HERO_HK=9.7,HERO_W=94,HERO_H=66,HERO_AX=47,HERO_FOOT=64;
const HERO_SW=[145,150,140,150,140,165,0,35,172,140],HERO_SP=[-48,-46,-51,-46,-51,-5,0,7,-16,-40],HERO_SG=[.3,.3,.3,.3,.3,.46,.56,.56,.5,.34];   // 창: 각도와 쥐는 자리   // 자세마다 검의 각도
const styleIx=(L,id)=>Math.max(0,L.findIndex(x=>x[0]===(id||'')));
const mkCv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
/* 파란 부분만 고른 색으로 바꾼 칸. 많이 쌓이지 않게 오래된 것부터 버린다 */
const heroCache=new Map();
function heroCell(img,small,col,row,kind,color){const key=[img,small,col,row,color].join('/');if(heroCache.has(key)){const v=heroCache.get(key);heroCache.delete(key);heroCache.set(key,v);return v;}
  const [w,h]=HERO_M[img.replace(/^hero-/,'')][small?'s':'b'],cv=mkCv(w,h),g=cv.getContext('2d',{willReadFrequently:true}),src=HERO_IMG[img+(small?'-s':'')];if(src&&!src.failed)g.drawImage(src,col*w,row*h,w,h,0,0,w,h);
  const P_=color&&DYE[kind][color];if(P_){const A=hexc(P_[1]),B=hexc(P_[2]),id=g.getImageData(0,0,w,h),d=id.data;
    for(let i=0;i<d.length;i+=4){const r=d[i],q=d[i+1],b=d[i+2];if(d[i+3]<20||b<70||b<r*1.45||b<q*1.18)continue;const t=Math.max(0,Math.min(1,(b-70)/185*.75+Math.min(1,r/150)*.25));for(let j=0;j<3;j++)d[i+j]=A[j]+(B[j]-A[j])*t;}g.putImageData(id,0,0);}
  heroCache.set(key,cv);if(heroCache.size>260)heroCache.delete(heroCache.keys().next().value);return cv;}
/* 자세 하나를 (X, Y)=발 자리에 그린다. u = 몸 그림 1픽셀의 크기, bob = 머리가 내려오는 양(전투 그림 픽셀) */
function heroPaint(g,body,look,pose,X,Y,o={}){const small=!!o.small,u=o.u||1,bob=o.bob||0,z=small?'s':'b',R=v=>small?Math.round(v):v;
  if(!look){const M=HERO_M.guard[z],c=heroCell('hero-guard',small,pose,body==='dang'?1:0),k=small?1:u*HERO_K/6.1,cut=small?27:165,top=Math.round(M[3]-HERO_M.guard.top[(body==='dang'?10:0)+pose]/(small?6.1:1))+cut,x=X-M[2]*k,y=Y-M[3]*k,dy=bob*(small?1:u*HERO_K);   // 기본 호법: 숨 쉴 때 머리만 내린다
    g.drawImage(c,0,top,M[0],M[1]-top,x,y+top*k,M[0]*k,(M[1]-top)*k);g.drawImage(c,0,0,M[0],top,x,y+dy,M[0]*k,top*k);return;}
  const sex=lookSex(look,body),n='b'+sex,M=HERO_M[n],m=M[z],row=styleIx(ROBE_STYLES,look.robeShape),K=small?HERO_K:1/u,hm=HERO_M.head[z],hk=small?1:u*.5;
  const bc=heroCell('hero-'+n,small,pose,row,'robe',look.robe||'blue'),k=small?1:u;g.drawImage(bc,X-m[2]*k,Y-m[3]*k,m[0]*k,m[1]*k);
  if(body!=='dang'&&body!=='fist'){const hx=X+R(M.h[row][pose*2]/K),hy=Y-R(M.h[row][pose*2+1]/K),blade=body==='blade',spear=body==='spear',ang=(spear?HERO_SP:HERO_SW)[pose],sw=HERO_IMG[spear?'hero-spear':blade?'hero-blade':'hero-sword'],r=9/K;
    if(sw&&!sw.failed){g.save();g.translate(hx,hy);g.rotate(ang*Math.PI/180);if(Math.abs(ang)>90)g.scale(1,-1);spear?g.drawImage(sw,-330*HERO_SG[pose]/K,-18/K,330/K,50/K):blade?g.drawImage(sw,-2/K,-26/K,124/K,50/K):g.drawImage(sw,2/K,-17/K,86/K,33/K);g.restore();
      g.save();g.beginPath();g.arc(hx,hy,r,0,6.283);g.clip();g.drawImage(bc,X-m[2]*k,Y-m[3]*k,m[0]*k,m[1]*k);g.restore();}}   // 주먹이 손잡이를 덮는다
  const hc=heroCell('hero-head',small,styleIx(HAIR_STYLES,look.hairShape),sex==='f'?2:pose===9?1:0,'hair',look.hair||'blk'),ny=Y-R((M.nk[row][pose]-11)/K)+(small?bob:bob*u*HERO_K);
  g.drawImage(hc,X-hm[2]*hk,ny-hm[3]*hk,hm[0]*hk,hm[1]*hk);}
/* 전투용 한 장면. 투명도는 딱 잘라 도트 느낌을 살린다. fall = 쓰러지는 각도 */
function heroFrame(body,look,pose,bob=0,fall=0){const cv=mkCv(HERO_W,HERO_H),g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
  if(fall){g.translate(HERO_AX+fall/90*20,HERO_FOOT-fall/90*19);g.rotate(-fall*Math.PI/180);heroPaint(g,body,look,pose,0,0,{small:1,bob});}else heroPaint(g,body,look,pose,HERO_AX,HERO_FOOT,{small:1,bob});
  const id=g.getImageData(0,0,HERO_W,HERO_H),d=id.data;for(let i=3;i<d.length;i+=4)d[i]=d[i]>110?255:0;g.putImageData(id,0,0);return cv;}
/* 동작 = [자세, 머리 내림, 쓰러진 각도] */
const HERO_ACT={idle:[[0],[0],[0,1],[0,1]],walk:[[1,1],[2],[3,1],[4]],dash:[[8],[8],[8]],atk:[[5],[6],[6],[7]],fin:[[5],[6],[7],[7]],hurt:[[9]],death:[[9],[9,1],[9,1,30],[9,1,60],[9,1,90],[9,1,90]]};
function heroSprite(body,look){const o={failed:!!(look?['hero-bm-s','hero-bf-s','hero-head-s']:['hero-guard-s']).some(k=>HERO_IMG[k]?.failed),w:HERO_W,h:HERO_H,ax:HERO_AX,ax2:HERO_W-HERO_AX,oy:26},memo={};
  for(const k in HERO_ACT)o[k]=HERO_ACT[k].map(a=>memo[a.join()]||=(()=>{let n;const z={get n(){if(!n){n=heroFrame(body,look,...a);n.hero={body,look};}return n;}};let f,wn,wf;
    Object.defineProperties(z,{f:{get(){return f??=flipFrame(z.n)}},wn:{get(){return wn??=flashFrame(z.n)}},wf:{get(){return wf??=flashFrame(z.f)}}});return z;})());
  o.run=o.walk;return o;}
function flipFrame(frame){const cv=mkCv(frame.width,frame.height),g=cv.getContext('2d');g.translate(cv.width,0);g.scale(-1,1);g.drawImage(frame,0,0);return cv;}
function flashFrame(frame){const cv=mkCv(frame.width,frame.height),g=cv.getContext('2d');g.drawImage(frame,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);return cv;}
/* 염색한 서 있는 모습(초상·목록용) */
const dyeCanvas=(src,body,look)=>heroSpriteOf(body,look).idle[0].n;
const heroSpr=new Map();
function heroSpriteOf(body,look){const key=body+[look.sex,look.hair,look.robe,look.hairShape,look.robeShape].join('/');if(!heroSpr.has(key)){heroSpr.set(key,heroSprite(body,{...look}));if(heroSpr.size>40)heroSpr.delete(heroSpr.keys().next().value);}return heroSpr.get(key);}
const buildDiscSpr=(body,look)=>PSPR[body]?heroSpriteOf(body,look):null;
/* 초상: 큰 그림에서 바로 그린다. close = 얼굴 위주. 전신은 검과 머리채까지 본 그림의 가운데를 칸 가운데에 맞춘다 (사용자 2027-01-01) */
function drawDiscPortrait(cv,fr,body,close=false){const g=cv.getContext('2d',{willReadFrequently:true}),w=cv.width,h=cv.height,look=fr.hero?.look||null,full=310,size=close?h*1.5:Math.min(w*1.4,h*.97),u=size/full;
  const draw=(x,dy=0)=>{g.clearRect(0,0,w,h);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';heroPaint(g,body,look,0,x,(close?size*1.01+2:h-2)-dy,{u});};
  if(close){const x=w/2+10*u;draw(x);const d=g.getImageData(0,0,w,h).data;let y=0;while(y<h&&!d.subarray(4*y*w,4*(y+1)*w).some((v,i)=>i%4===3&&v>60))y++;if(y<h&&y>h*.14)draw(x,y-h*.14);return;}   // 머리가 작은 모습도 얼굴이 가운데 오게 올린다
  draw(w/2);const d=g.getImageData(0,0,w,h).data;let a=w,b=-1,sum=0,n=0;for(let y=0;y<h;y+=2)for(let x=0;x<w;x++)if(d[4*(y*w+x)+3]>60){if(x<a)a=x;if(x>b)b=x;sum+=x;n++;}
  if(n)draw(w/2+(w-1)/2-((a+b)/2+sum/n)/2);}
function lookUI(B,q,done){q.look=q.look||{robe:'blue',hair:'blk'};const body=bodyOf(q);q.look.sex=lookSex(q.look,body);const box=document.createElement('div');box.className='dlook';
  const cv=document.createElement('canvas');cv.width=240;cv.height=240;box.append(cv);
  const draw=()=>{const g=cv.getContext('2d');g.clearRect(0,0,240,240);const S=PSPR[body];if(!S){passetsP.then(draw);return;}const fr=dyeCanvas(S.idle[0].n,body,q.look);drawDiscPortrait(cv,fr,body);};draw();
  const right=document.createElement('div');right.className='dlookr';
  const row=(lab,key)=>{const r=document.createElement('div');r.className='dlrow';const t=document.createElement('small');t.textContent=lab;r.append(t);
    for(const k of DYEK[key]){const b=document.createElement('button');b.className='ddye'+(q.look[key]===k?' on':'');b.style.background='linear-gradient(135deg,'+DYE[key][k][2]+','+DYE[key][k][1]+')';b.title=DYE[key][k][0];b.setAttribute('aria-label',lab+' '+DYE[key][k][0]);
      b.addEventListener('click',()=>{q.look[key]=k;DISC.save();SND.sfx('sfx_click');done?done():discUI();});r.append(b);}right.append(r);};
  const tt=document.createElement('b');tt.textContent=q.n+' · '+WPN[eqWeapon(q.eq)].who;right.append(tt);const shapes=(key,label,items)=>{
    const line=el_('div','dlrow');line.append(el_('small',null,label));
    for(const [id,name] of items){
      const b=btn_('mwChip',name,()=>{q.look[key]=id;DISC.save();done?done():discUI();});
      b.setAttribute('aria-pressed',String((q.look[key]||'')===id));line.append(b);
    }
    right.append(line);
  };
  shapes('sex','성별',Object.entries(SEX_N));shapes('hairShape','머리',HAIR_STYLES);row('머리색','hair');
  shapes('robeShape','의복',ROBE_STYLES);row('의복색','robe');box.append(right);B.append(box);}
let mgSect='hwasan';
function mgRender(){const D=MG.load(),s=mgSect;$('#mgGold').textContent=fmt(ACC.gold);$('#mgGeum').textContent=fmt(ACC.geum);$('#mgScroll').textContent=fmt(ACC.scroll);
  document.querySelectorAll('.mgtab').forEach(t=>t.setAttribute('aria-selected',String(t.dataset.s===s)));if(s==='disc'){discUI();return;}
  const B=$('#mgBody');B.textContent='';heroScrollUI(B,s,mgRender);}
/* 호법 비급 강화(기본 무공 강화·비급 개방): 옛 무공 화면과 문원 상태창이 함께 쓴다 */
function heroScrollUI(B,s,redraw){const D=MG.load();
  const h=t=>{const e=document.createElement('h3');e.textContent=t;B.append(e);};
  const row=(ic,title,tag,desc,btn,dis,done,extra)=>{const r=document.createElement('div');r.className='mgrow'+(done?' done':'');const im=document.createElement('img');im.src=SKI[ic];im.alt='';const b=document.createElement('b');b.textContent=title;if(tag)b.insertAdjacentHTML('beforeend',tag);const sp=document.createElement('span');sp.textContent=desc;const bt=document.createElement('button');bt.textContent=btn;bt.disabled=!!dis;r.append(im,b,sp,bt);B.append(r);return bt;};
  h('기본 무공 강화 · 비급 조각');
  MGBASE[s].forEach(([ic,nm,eff],i)=>{const l=D[s][i]|0,c=MGCOST[l];const pips='<span class="mgpips">'+Array.from({length:MGMAX},(_,k)=>'<i class="'+(k<l?'on':'')+'"></i>').join('')+'</span>';
    const bt=row(ic,nm,pips,'단계마다 '+eff+(l?' · 현재 '+l+'단계':''),l>=MGMAX?'완성':'강화 · 조각 '+c,l>=MGMAX||ACC.scroll<c,l>=MGMAX);
    bt.addEventListener('click',()=>{if(l>=MGMAX||ACC.scroll<c)return;store.set('gh-scroll',String(ACC.scroll-c));D[s][i]=l+1;MG.save();SND.sfx('sfx_upgrade');redraw();lobbyInfo();});});
  h('비급 무공 개방');
  for(const [k,m] of Object.entries(MGNEW)){if(m.sect!==s)continue;const got=MG.frag(k),ok=MG.unl(k),why=ok?'':mgBlock(k);
    const tag='<span class="grade '+(mugGr(MUG[k])===2?'g':'s')+'">'+gradeName(k)+'</span>';
    const desc=ok?m.desc+' — 개방됨: 레벨업 때 선택지로 등장합니다.':m.desc+' · 장경각 연구 · 비급 조각 '+got+'/'+m.need;
    const bt=row(m.ic,m.name,tag,desc,ok?'개방됨':'장경각 연구',ok||!!why,ok);if(!ok&&!why)bt.classList.add('ready');
    bt.addEventListener('click',()=>{if(!mgPay(k))return;SND.sfx('sfx_level_up');devToast('',m.name+' 개방! 이제 레벨업 때 등장합니다');redraw();lobbyInfo();});}
}
function openMg(){mgSect=DISC.use()?'disc':sect;mgRender();show('#mgM',true);}
document.querySelectorAll('.mgtab').forEach(t=>t.addEventListener('click',()=>{mgSect=t.dataset.s;mgRender();}));
$('#lzMugong').addEventListener('click',()=>mwOpen('st'));

