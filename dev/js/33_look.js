/* ---------- 제자 외형 (염색) ---------- */
var DYE={robe:{blue:['청','#102040','#7fb4ff'],red:['적','#3a0d10','#ff6b5e'],grn:['녹','#0f2a18','#7fd08a'],pur:['자','#2a1240','#c08aff'],blk:['흑','#121117','#6a6878'],gold:['금','#3a2a08','#ffd36b'],wht:['백','#4a4640','#fffaf0']},
  hair:{blk:['흑','#0b0a10','#4a4656'],wht:['백','#6d6a70','#f4f2f7'],brn:['갈','#24140a','#a8743c'],red:['적','#2a0808','#d8443c']}};
var DYEK={robe:Object.keys(DYE.robe),hair:Object.keys(DYE.hair)};
const hexc=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
// 같은 원본 프레임과 설정의 재렌더링만 재사용한다. 장면마다 무한 누적하지 않는다.
const dyeCache=new WeakMap();
function dyeCanvas(src,body,look){
  const key=[body,look.hair,look.robe,look.hairShape,look.robeShape].join('/');
  const cache=dyeCache.get(src)||new Map();
  if(cache.has(key))return cache.get(key);
  const frame=makeDyeFrame(src,body,look);
  if(cache.size>=8)cache.delete(cache.keys().next().value);
  cache.set(key,frame);dyeCache.set(src,cache);return frame;
}
function makeDyeFrame(src,body,look){const w=src.width,h=src.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  if(lookAtlas?.naturalWidth===1402&&!(src.pose?.nm==='death'&&src.pose.c>0)){
    dressPose(g,src,body,look);return c;
  }
  g.drawImage(src,0,0);const id=g.getImageData(0,0,w,h),d=id.data;
  const R=DYE.robe[look.robe]||DYE.robe.blue,H=DYE.hair[look.hair]||DYE.hair.blk,r0=hexc(R[1]),r1=hexc(R[2]),h0=hexc(H[1]),h1=hexc(H[2]);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]<20)continue;const r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),v=mx,sa=mx?(mx-mn)/mx:0;let hu=0;
    if(mx!==mn){if(mx===r)hu=((gg-b)/(mx-mn)+6)%6;else if(mx===gg)hu=(b-r)/(mx-mn)+2;else hu=(r-gg)/(mx-mn)+4;hu*=60;}
    // 파츠를 불러오지 못한 경우에도 원본 피부의 밝은 부분을 무복 색으로 바꾸지 않는다.
    if(hu<50&&r>gg&&gg>b&&v>.45)continue;
    if(((hu<50||hu>340)&&sa>.12&&sa<.7&&v>.45)||(hu>=30&&hu<=62&&sa>.45&&v>.4))continue;
    let t=-1,A,B;if(v<.33&&y/h<.62){t=Math.min(1,v/.33);A=h0;B=h1;}
    else if(body==='hwasan'?(sa<.3&&v>.45):(hu>=220&&hu<=325&&v>=.17)){t=body==='hwasan'?Math.min(1,(v-.45)/.55):Math.min(1,(v-.17)/.5);A=r0;B=r1;}
    if(t<0)continue;d[i]=A[0]+(B[0]-A[0])*t;d[i+1]=A[1]+(B[1]-A[1])*t;d[i+2]=A[2]+(B[2]-A[2])*t;}
  g.putImageData(id,0,0);

  return c;}
// 승인 시트의 목 중심을 원점으로 삼는다. 머리 뒤로 내려오는 부분은 어깨 뒤에 배치한다.
const HAIR_STYLES=[['','기본'],['bun','상투'],['long','장발'],['tail','땋은 머리'],['bob','단발']];
const ROBE_STYLES=[['','무복'],['dao','도복'],['wander','협객복'],['trim','금장 장포'],['cape','망토']];
const LOOK_CELLS={
 hwasan:{hair:[[213,157],[463,157],[727,157],[977,157],[1231,157]],robe:[[213,680],[465,680],[727,680],[981,680],[1247,680]]},
 dang:{hair:[[214,422],[465,422],[728,422],[978,422],[1232,422]],robe:[[214,944],[466,944],[726,944],[981,944],[1246,944]]}
};
const lookLayers=new Map();
function lookLayer(body,kind,style,color){
  const key=[body,kind,style,color].join('/');
  if(lookLayers.has(key))return lookLayers.get(key);
  const hair=kind==='hair',styles=hair?HAIR_STYLES:ROBE_STYLES;
  const index=Math.max(0,styles.findIndex(([id])=>id===style));
  const [cx,cy]=LOOK_CELLS[body][kind][index];
  const palette=DYE[kind][color]||DYE[kind][hair?'blk':'blue'];
  const dark=hexc(palette[1]),light=hexc(palette[2]);
  const cv=document.createElement('canvas');cv.width=56;cv.height=62;
  const g=cv.getContext('2d',{willReadFrequently:true});
  g.drawImage(lookAtlas,cx-152,cy-124,224,248,0,0,56,62);
  const id=g.getImageData(0,0,56,62),d=id.data;
  for(let i=0;i<d.length;i+=4){
    const x=i/4%56-38,y=Math.floor(i/224)-31;
    const r=d[i],v=d[i+1],b=d[i+2];
    // 목 안쪽의 짙은 옷깃은 시트 배경색과 겹친다.
    const collar=Math.abs(x)<=3&&y>=-2&&y<4;
    const bg=!collar&&Math.abs(r-37)+Math.abs(v-43)+Math.abs(b-55)<19;
    const behind=x< -16&&y<16;
    const part=hair?(y<0||behind&&index===2||index===3&&x< -17&&y<19||index===0&&behind):
      y>=0&&(!behind||(index===4||index===2)&&y>4&&(r>v*1.15||r<30));
    if(bg||!part||x>13){d[i+3]=0;continue;}
    const gold=r>v+10&&v>b+14&&r>100;
    const skin=r>155&&r>=v&&v>=b-8;
    const face=hair&&x>=-6&&y>=-14&&x<=9&&(skin||y>=-6&&x>=-2||x>=3&&x<=6&&y>=-10);
    // 염색 전에 시트의 얼굴 명암만 살리고 머리카락과 눈 윤곽은 남긴다.
    const cheek=hair&&y>=-13&&y<=-2&&x>=(y< -8?2:-3)&&x<=7;
    const cool=b>r+15&&v>r&&b>=150;
    if(cheek&&(cool||r>=106&&r>=v-10&&b<=r+38)){
      const shade=Math.max(0,Math.min(1,((cool?b:r)-100)/145));
      d[i]=159+96*shade;d[i+1]=95+129*shade;d[i+2]=75+111*shade;
      continue;
    }
    if((!hair&&(gold||skin))||face||Math.max(r,v,b)<32)continue;
    // 협객복과 망토는 검은 속옷을 유지한다.
    if(!hair&&(index===2||index===4)&&r<v*1.4)continue;
    const original=hair?['blk','blk','wht','brn','red'][index]:['blue','grn','red','pur','red'][index];
    if(color===original)continue;
    const t=Math.min(1,Math.max(0,(Math.max(r,v,b)-32)/(hair?[78,78,213,135,112][index]:175)));
    for(let j=0;j<3;j++)d[i+j]=dark[j]+(light[j]-dark[j])*t;
  }
  g.putImageData(id,0,0);lookLayers.set(key,cv);return cv;
}
// 원본의 동작별 목 좌표. 이동 중 하체 및 공격 시 무기와 잔상은 원래 프레임에서 가져온다.
const LOOK_ANCHORS={
 hwasan:{dash:[[45,41],[49,43],[48,45]],atk:[[43,34],[49,37],[49,41],[45,40],[43,40],[42,41]],fin:[[43,34],[48,39],[49,39],[45,39],[44,39],[40,39]],hurt:[[43,40]]},
 dang:{walk:[[39,35],[39,36],[39,35],[39,34],[39,35]],run:[[46,41],[46,39],[46,41],[46,42],[46,40]],dash:[[46,42],[47,43],[47,44],[47,44]],atk:[[39,35],[40,37],[43,38],[43,37],[40,36]],hurt:[[44,41]]}
};
function dressPose(g,src,body,look){
  const {nm='idle',c=0,flip=false}=src.pose||{};
  const sword=body==='hwasan',idle=nm==='idle'||nm==='death';
  const [x,y]=LOOK_ANCHORS[body][nm]?.[c]||[sword?43:39,35];
  const hair=lookLayer(body,'hair',look.hairShape,look.hair||'blk');
  const robe=lookLayer(body,'robe',look.robeShape,look.robe||'blue');
  const w=src.width,h=src.height;
  const stride=nm==='walk'||nm==='run'||nm==='dash';
  g.save();g.imageSmoothingEnabled=false;
  if(flip){g.translate(w,0);g.scale(-1,1);}
  const bob=idle?[0,-1,-1,0,1,0][c]||0:0;
  g.drawImage(hair,x-38,y-31+bob);
  const hem=idle?28:Math.min(stride?13:15,h-y-2);
  g.drawImage(robe,0,31,56,idle?28:hem,x-38,y+bob,56,hem-bob);
  g.restore();
  if(!idle){
    const base=PSPR[body][nm][c].n;
    g.save();
    if(flip){g.translate(w,0);g.scale(-1,1);}
    const legs=y+hem-1;
    g.drawImage(base,0,legs,w,h-legs,0,legs,w,h-legs);
    if(nm==='atk'||nm==='fin'){
      const edge=x+4;
      g.drawImage(base,edge,y-4,w-edge,legs-y+4,edge,y-4,w-edge,legs-y+4);
    }
    g.restore();
  }
}
const flashCache=new WeakMap();
function flashFrame(frame){
  if(flashCache.has(frame))return flashCache.get(frame);
  const cv=document.createElement('canvas');cv.width=frame.width;cv.height=frame.height;
  const g=cv.getContext('2d');g.drawImage(frame,0,0);g.globalCompositeOperation='source-in';
  g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);flashCache.set(frame,cv);return cv;
}
function buildDiscSpr(body,look){const S=PSPR[body];if(!S)return null;const o={w:S.w,h:S.h,ax:S.ax,ax2:S.ax2,oy:S.oy},memo=new Map();
  for(const k in S){const v=S[k];if(!Array.isArray(v))continue;o[k]=v.map(fr=>{if(memo.has(fr))return memo.get(fr);const z={n:dyeCanvas(fr.n,body,look),f:dyeCanvas(fr.f,body,look),};z.wn=flashFrame(z.n);z.wf=flashFrame(z.f);memo.set(fr,z);return z;});}return o;}
// 원본 프레임의 투명 여백(검 81px, 암기 65px)을 제외하고 발끝을 맞춘다.
const portraitBounds=new WeakMap();
function drawDiscPortrait(cv,fr,body,close=false){
  let bounds=portraitBounds.get(fr);
  if(!bounds){
    const w=fr.width,h=fr.height,d=fr.getContext('2d').getImageData(0,0,w,h).data;
    let top=h,bottom=-1;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(d[(y*w+x)*4+3]<128)continue;
      top=Math.min(top,y);bottom=y;break;
    }
    if(bottom<top)return;
    bounds={top,height:bottom-top+1};portraitBounds.set(fr,bounds);
  }
  const g=cv.getContext('2d'),w=cv.width,h=cv.height;
  const size=close?h*1.38:Math.min(w*.93,h*.95);
  const k=size/bounds.height,center=body==='hwasan'?40:36;
  g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
  g.drawImage(fr,w/2-center*k,(close?2:h-size)-bounds.top*k,fr.width*k,fr.height*k);
}
function lookUI(B,q,done){q.look=q.look||{robe:'blue',hair:'blk'};const body=eqWeapon(q.eq)==='sword'?'hwasan':'dang';const box=document.createElement('div');box.className='dlook';
  const cv=document.createElement('canvas');cv.width=120;cv.height=120;box.append(cv);
  const draw=()=>{const g=cv.getContext('2d');g.clearRect(0,0,120,120);const S=PSPR[body];if(!S){passetsP.then(draw);return;}const fr=dyeCanvas(S.idle[0].n,body,q.look);drawDiscPortrait(cv,fr,body);};draw();
  const right=document.createElement('div');right.className='dlookr';
  const row=(lab,key)=>{const r=document.createElement('div');r.className='dlrow';const t=document.createElement('small');t.textContent=lab;r.append(t);
    for(const k of DYEK[key]){const b=document.createElement('button');b.className='ddye'+(q.look[key]===k?' on':'');b.style.background='linear-gradient(135deg,'+DYE[key][k][2]+','+DYE[key][k][1]+')';b.title=DYE[key][k][0];b.setAttribute('aria-label',lab+' '+DYE[key][k][0]);
      b.addEventListener('click',()=>{q.look[key]=k;DISC.save();SND.sfx('sfx_click');done?done():discUI();});r.append(b);}right.append(r);};
  const tt=document.createElement('b');tt.textContent=q.n+' · '+(body==='hwasan'?'검객':'암기술사')+' 체형';right.append(tt);const shapes=(key,label,items)=>{
    const line=el_('div','dlrow');line.append(el_('small',null,label));
    for(const [id,name] of items){
      const b=btn_('mwChip',name,()=>{q.look[key]=id;DISC.save();done?done():discUI();});
      b.setAttribute('aria-pressed',String((q.look[key]||'')===id));line.append(b);
    }
    right.append(line);
  };
  shapes('hairShape','머리',HAIR_STYLES);row('머리색','hair');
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

