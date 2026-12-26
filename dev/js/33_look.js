/* ---------- 제자 외형 (염색) ---------- */
var DYE={robe:{blue:['청','#102040','#7fb4ff'],red:['적','#3a0d10','#ff6b5e'],grn:['녹','#0f2a18','#7fd08a'],pur:['자','#2a1240','#c08aff'],blk:['흑','#121117','#6a6878'],gold:['금','#3a2a08','#ffd36b'],wht:['백','#4a4640','#fffaf0']},
  hair:{blk:['흑','#0b0a10','#4a4656'],wht:['백','#6d6a70','#f4f2f7'],brn:['갈','#24140a','#a8743c'],red:['적','#2a0808','#d8443c']}};
var DYEK={robe:Object.keys(DYE.robe),hair:Object.keys(DYE.hair)};
const hexc=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function dyeCanvas(src,body,look){const w=src.width,h=src.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(src,0,0);const id=g.getImageData(0,0,w,h),d=id.data;
  const R=DYE.robe[look.robe]||DYE.robe.blue,H=DYE.hair[look.hair]||DYE.hair.blk,r0=hexc(R[1]),r1=hexc(R[2]),h0=hexc(H[1]),h1=hexc(H[2]);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]<20)continue;const r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),v=mx,sa=mx?(mx-mn)/mx:0;let hu=0;
    if(mx!==mn){if(mx===r)hu=((gg-b)/(mx-mn)+6)%6;else if(mx===gg)hu=(b-r)/(mx-mn)+2;else hu=(r-gg)/(mx-mn)+4;hu*=60;}
    if(((hu<50||hu>340)&&sa>.12&&sa<.7&&v>.45)||(hu>=30&&hu<=62&&sa>.45&&v>.4))continue;
    let t=-1,A,B;if(v<.33&&y/h<.62){t=Math.min(1,v/.33);A=h0;B=h1;}
    else if(body==='hwasan'?(sa<.3&&v>.45):(hu>=220&&hu<=325&&v>=.17)){t=body==='hwasan'?Math.min(1,(v-.45)/.55):Math.min(1,(v-.17)/.5);A=r0;B=r1;}
    if(t<0)continue;d[i]=A[0]+(B[0]-A[0])*t;d[i+1]=A[1]+(B[1]-A[1])*t;d[i+2]=A[2]+(B[2]-A[2])*t;}
  g.putImageData(id,0,0);return c;}
function buildDiscSpr(body,look){const S=PSPR[body];if(!S)return null;const o={w:S.w,h:S.h,ax:S.ax,ax2:S.ax2,oy:S.oy},memo=new Map();
  for(const k in S){const v=S[k];if(!Array.isArray(v))continue;o[k]=v.map(fr=>{if(memo.has(fr))return memo.get(fr);const z={n:dyeCanvas(fr.n,body,look),f:dyeCanvas(fr.f,body,look),wn:fr.wn,wf:fr.wf};memo.set(fr,z);return z;});}return o;}
function lookUI(B,q,done){q.look=q.look||{robe:'blue',hair:'blk'};const body=eqWeapon(q.eq)==='sword'?'hwasan':'dang';const box=document.createElement('div');box.className='dlook';
  const cv=document.createElement('canvas');cv.width=120;cv.height=120;box.append(cv);
  const draw=()=>{const g=cv.getContext('2d');g.clearRect(0,0,120,120);const S=PSPR[body];if(!S){passetsP.then(draw);return;}const fr=dyeCanvas(S.idle[0].n,body,q.look);g.imageSmoothingEnabled=false;const k=Math.min(120/fr.width,120/fr.height);g.drawImage(fr,(120-fr.width*k)/2,120-fr.height*k,fr.width*k,fr.height*k);};draw();
  const right=document.createElement('div');right.className='dlookr';
  const row=(lab,key)=>{const r=document.createElement('div');r.className='dlrow';const t=document.createElement('small');t.textContent=lab;r.append(t);
    for(const k of DYEK[key]){const b=document.createElement('button');b.className='ddye'+(q.look[key]===k?' on':'');b.style.background='linear-gradient(135deg,'+DYE[key][k][2]+','+DYE[key][k][1]+')';b.title=DYE[key][k][0];b.setAttribute('aria-label',lab+' '+DYE[key][k][0]);
      b.addEventListener('click',()=>{q.look[key]=k;DISC.save();SND.sfx('sfx_click');done?done():discUI();});r.append(b);}right.append(r);};
  const tt=document.createElement('b');tt.textContent=q.n+' · '+(body==='hwasan'?'검객':'암기술사')+' 체형';right.append(tt);row('의복','robe');row('머리','hair');box.append(right);B.append(box);}
let mgSect='hwasan';
function mgRender(){const D=MG.load(),s=mgSect;$('#mgGold').textContent=fmt(ACC.gold);$('#mgGeum').textContent=fmt(ACC.geum);$('#mgScroll').textContent=fmt(ACC.scroll);
  document.querySelectorAll('.mgtab').forEach(t=>t.setAttribute('aria-selected',String(t.dataset.s===s)));if(s==='disc'){discUI();return;}
  const B=$('#mgBody');B.textContent='';heroScrollUI(B,s,mgRender);}
/* 호법 비급 강화(기본 무공 강화·비전 개방): 옛 무공 화면과 문원 상태창이 함께 쓴다 */
function heroScrollUI(B,s,redraw){const D=MG.load();
  const h=t=>{const e=document.createElement('h3');e.textContent=t;B.append(e);};
  const row=(ic,title,tag,desc,btn,dis,done,extra)=>{const r=document.createElement('div');r.className='mgrow'+(done?' done':'');const im=document.createElement('img');im.src=SKI[ic];im.alt='';const b=document.createElement('b');b.textContent=title;if(tag)b.insertAdjacentHTML('beforeend',tag);const sp=document.createElement('span');sp.textContent=desc;const bt=document.createElement('button');bt.textContent=btn;bt.disabled=!!dis;r.append(im,b,sp,bt);B.append(r);return bt;};
  h('기본 무공 강화 · 비급 조각');
  MGBASE[s].forEach(([ic,nm,eff],i)=>{const l=D[s][i]|0,c=MGCOST[l];const pips='<span class="mgpips">'+Array.from({length:MGMAX},(_,k)=>'<i class="'+(k<l?'on':'')+'"></i>').join('')+'</span>';
    const bt=row(ic,nm,pips,'단계마다 '+eff+(l?' · 현재 '+l+'단계':''),l>=MGMAX?'완성':'강화 · 조각 '+c,l>=MGMAX||ACC.scroll<c,l>=MGMAX);
    bt.addEventListener('click',()=>{if(l>=MGMAX||ACC.scroll<c)return;store.set('gh-scroll',String(ACC.scroll-c));D[s][i]=l+1;MG.save();SND.sfx('sfx_upgrade');redraw();lobbyInfo();});});
  h('비전 무공 개방 · 비급');
  for(const [k,m] of Object.entries(MGNEW)){if(m.sect!==s)continue;const got=MG.frag(k),ok=MG.unl(k),cur=m.cost[0]==='gold'?ACC.gold:ACC.geum,cn=m.cost[0]==='gold'?'은자':'금자';
    const tag='<span class="grade '+m.grade+'">'+(m.grade==='g'?'금자급':'은자급')+'</span>';
    const desc=ok?m.desc+' — 개방됨: 레벨업 때 선택지로 등장합니다.':m.desc+' · 비급 조각 '+got+'/'+m.need+' ('+m.drop+') · '+cn+' '+fmt(m.cost[1]);
    const lb=ok?'개방됨':got<m.need?'조각 '+got+'/'+m.need:cur<m.cost[1]?cn+' 부족':'개방 · '+cn+' '+fmt(m.cost[1]);
    const bt=row(m.ic,m.name,tag,desc,lb,ok||got<m.need||cur<m.cost[1],ok);if(!ok&&got>=m.need&&cur>=m.cost[1])bt.classList.add('ready');
    bt.addEventListener('click',()=>{if(ok||got<m.need||cur<m.cost[1])return;store.set(m.cost[0]==='gold'?'gh-gold':'gh-geum',String(cur-m.cost[1]));if(m.cost[0]==='gold')rlGold('unl',-m.cost[1]);D.frag[k]=got-m.need;D.unl[k]=1;MG.save();SND.sfx('sfx_level_up');devToast('',m.name+' 개방! 이제 레벨업 때 등장합니다');redraw();lobbyInfo();});}
}
function openMg(){mgSect=DISC.use()?'disc':sect;mgRender();show('#mgM',true);}
document.querySelectorAll('.mgtab').forEach(t=>t.addEventListener('click',()=>{mgSect=t.dataset.s;mgRender();}));
$('#lzMugong').addEventListener('click',()=>mwOpen('st'));

