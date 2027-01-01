/* 공격 판정과 같은 월드 좌표. 기존 rings의 수명과 정리를 공유한다. */
function skillBurst(id,x,y,r,life,angle=0,shape=null){
  if(G.rings.length<64)G.rings.push({fx:id,x,y,r1:r,life,max:life,angle,shape});
}
function fxStroke(color,width){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function fxKite(x,y,w,h,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x+w,y);ctx.lineTo(x,y-h);
  ctx.lineTo(x-w,y);ctx.lineTo(x,y+h);ctx.closePath();ctx.fill();
}
function fxPetal(x,y,a,size,color){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(size,size);
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-.2,-.65,1.2,-.52,.94,0);
  ctx.bezierCurveTo(1.2,.52,-.2,.65,0,0);ctx.fillStyle=color;ctx.fill();
  fxStroke('#74243c',.07);fxKite(.36,0,.34,.06,'#fff6ca');ctx.restore();
}
function fxBlade(length,width,tint){
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-length*.26,-width);
  ctx.lineTo(-length,-width*.58);ctx.lineTo(-length,width*.58);
  ctx.lineTo(-length*.26,width);ctx.closePath();
  fxStroke('#172234',4);ctx.fillStyle=tint;ctx.fill();
  ctx.fillStyle='#fffdf0';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-length*.26,-width);
  ctx.lineTo(-length,-width*.58);ctx.lineTo(-length,0);ctx.fill();
  fxKite(-length,0,5,width*2.2,'#ffbe48');
  fxKite(-length,0,2,width*1.7,'#fffee1');
  fxKite(-length-9,0,10,2,'#ffce75');
}
// 끝으로 갈수록 밝아지는 유성 꼬리. 진행 방향은 호출부의 회전을 따른다.
function meteor(length,size,phase,color){
  ctx.save();ctx.scale(length,size);
  for(const [w,c] of color?[[1,color+'70'],[.68,color],[.38,'#eefaff'],[.17,'#ffffff']]:[[1,'#3449bb86'],[.68,'#509fff'],[.38,'#98faff'],[.17,'#ffffff']]){
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-1,0);
    ctx.quadraticCurveTo(-.3,-w*.24,-.09,-w*.79);
    ctx.bezierCurveTo(.045,-w,.045,w,-.09,w*.79);
    ctx.quadraticCurveTo(-.3,w*.16,-1,0);ctx.fill();
  }
  ctx.restore();
  for(let i=0;i<8;i++){
    const u=(i*.381+phase)%1;
    fxKite(-u*length,Math.sin(i*9+phase*4)*size*(.4+u),size*.32*(1-u),1.3,i%2?'#fffada':'#8eeaff');
  }
  fxKite(-size*.56,0,size*.14,size*1.24,'#fffce8');
}
function plumDrift(r,t,count){
  for(let i=0;i<count;i++){
    const a=i*2.4+t*(1+i%3*.32),d=r*(.45+.54*((i*7)%13)/12);
    const s=(7+i%5)*(1-.37*t);
    fxPetal(Math.cos(a)*d,Math.sin(a)*d,a+1.8+t*5+i,s,i%3? '#ff719d':'#ffdae2');
  }
}
/* 암기 여섯 무공의 날아가는 모습(d_arts, 무공마다 2장). 지금 좌표계의 원점이 암기 끝이다 */
/* 그림이 없는 독공은 은침·독표 그림에 색을 입힌다 */
const DART_TINT=['mbd','dch','cdp','odj'];
const DART_IX={mbd:0,dch:3,cdp:4,odj:4,bd:0,yb:1,shb:2,py:3,mist:4,tlm:5};
function artDart(base,k,p){const S=FXS.d_arts,i=DART_IX[base];if(!S||i==null)return false;const f0=S.fr[i*2+(Math.floor(G.t*12+p.x*.05)&1)],fr=DART_TINT.includes(base)?bladeFrame(f0,base):f0;
  ctx.imageSmoothingEnabled=k<.6;
  // 꼬리는 날아온 거리만큼만 보인다
  if(p.fx0==null||p.fa!==p.a){p.fx0=p.x-p.vx*.02;p.fy0=p.y-p.vy*.02;p.fa=p.a;}const w=Math.min(150,48+Math.hypot(p.x-p.fx0,p.y-p.fy0)/k);
  ctx.drawImage(fr,150-w,0,w,S.ch,8+(5-w)*k,-S.ch*k/2,w*k,S.ch*k);return true;}
/* 범위 그림 4장(시작·확장·최대·사라짐)을 반경 r 에 맞춘다 */
function areaArt(key,r,k,t,turn=0,at=[0,.12,.28,.7]){const S=FXS[key];if(!S)return;let i=0;while(i<3&&t>=at[i+1])i++;ctx.rotate(t*turn);ctx.imageSmoothingEnabled=false;ctx.globalAlpha=Math.min(1,k*4);ctx.drawImage(S.fr[i],-r,-r,2*r,2*r);}
function drawSkillBolt(p){
  if(p.sh==='dragon'){drawDragon(p);return true;}
  const id=p.src?.id,base=p.artKey||setOf(id);
  if(!ART_BOOK[base]&&base!=='chh')return false;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));
  const unit=p.r/(id==='dwg2'?14:12);ctx.scale(unit,unit);
  if(base==='yus'||base==='mh'){
    if(base==='yus')meteor(94,11,G.t*3);
    else{
      paintTrail('h_swirl','mh',.5+.35*Math.sin(G.t*20),-40,-15,52,30);
      plumDrift(17,G.t%1,6);
      for(let i=1;i<=7;i++)fxPetal(-i*11,Math.sin(i+G.t*11)*i*1.5,i+G.t*6,13-i,'#ffb5ce');
    }
    ctx.restore();return true;
  }
  const wave=p.form==='wave'||base==='dwg'||base==='moon';
  const dart=p.psn||p.src?.w==='dagger';
  if(dart&&!(base==='odj'&&p.form==='wave')&&(p.sh!=='needle'||base==='py')&&artDart(p.weaponDart?'bd':base,p.sh==='needle'?1:p.form==='fan'?.72:.9,p)){ctx.restore();return true;}
  if(dart&&!wave)paintTrail('h_fsword',base,.35,-92,-10,95,20);
  const w=wave?83:dart?93:88,h=wave?58:dart?21:25;
  paintTrail(wave?'h_cres':dart?'d_dart':'h_fsword',p.tone||base,.5+.15*Math.sin(G.t*23),10-w,-h/2,w,h);
  if(base==='ny'){
    ctx.beginPath();ctx.moveTo(8,0);ctx.quadraticCurveTo(-35,-28,-95,4);
    fxStroke('#103a23',5);fxStroke(artColor(base),2);
    for(let i=0;i<6;i++){
      const a=G.t*12+i*2.45;
      fxPetal(-i*14,Math.sin(a)*i*3,a,12-i,(i%2?'#ffb73b':'#b4ed48'));
    }
    fxKite(0,0,17,7,'#215b27');fxKite(0,0,15,5,artColor(base));
  }else if(base==='nj'){
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(8,0);
      for(let i=1;i<8;i++)ctx.lineTo(-10*i,side*Math.sin(i*7+G.t*44)*9);
      fxStroke('#5746b8',5);fxStroke('#ebfaff',2);
    }
  }else if(dart){
    for(let j=1;j<5;j++)fxKite(-11*j,Math.sin(G.t*20+j)*5,3,2,artColor(base));
  }
  ctx.restore();return true;
}
// 원본 검광의 명암과 흰 칼날은 유지하고 계열마다 푸른 부분만 채색한다.
const bladeTints=new WeakMap();
/* 그림에 입히는 색. 무공 표시색이 옅어 검광이 흐려 보이는 계열만 진한 색을 따로 둔다 */
const BLADE_TINT={hmd:'#d00a2a',mbd:'#4a52a8',nrb:'#4f9a2a',prg:'#1ea6d0',hpg:'#22b8d8',nhc:'#2f8bff',cmd:'#d8122e',hwd:'#c07a2e',akc:'#ff6a3a',bbj:'#4ac4ff',yyj:'#ff5a1a',jwg:'#4a6cff',bng:'#ffd83a',sil:'#ff7a2a',yug:'#58c8e4',cpg:'#3cd07c',mk:'#ffb020',moon:'#7a86ff',nj:'#8d5cff'};
function bladeFrame(frame,family,color=BLADE_TINT[family]||artColor(family)){
  if(!family||family==='sj')return frame;
  let cache=bladeTints.get(frame);
  if(!cache){cache=new Map();bladeTints.set(frame,cache);}
  if(cache.has(color))return cache.get(color);
  const c=document.createElement('canvas');c.width=frame.width;c.height=frame.height;
  const g=c.getContext('2d');g.drawImage(frame,0,0);
  const pixels=g.getImageData(0,0,c.width,c.height),v=pixels.data;
  const tint=color.slice(1).match(/../g).map(h=>parseInt(h,16));
  for(let i=0;i<v.length;i+=4){
    if(!v[i+3])continue;
    const light=Math.min(v[i],v[i+1],v[i+2]),peak=Math.max(v[i],v[i+1],v[i+2]);
    const blue=peak-light,gain=.28+.72*peak/255;
    for(let j=0;j<3;j++)v[i+j]=light+blue*gain*tint[j]/255;
  }
  g.putImageData(pixels,0,0);cache.set(color,c);return c;
}
function paintTrail(key,family,t,x,y,w,h){
  const frames=FXS[key]?.fr;
  if(!frames?.length)return;
  const frame=frames[Math.max(0,Math.min(frames.length-1,Math.floor(t*frames.length)))];
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(bladeFrame(frame,family),x,y,w,h);ctx.restore();
}
const underFx=f=>f.fx==='bud'||f.fx==='nj3'||f.fx==='shb3'||f.fx==='tlmnet'||f.fx?.startsWith('slam:');   // 몸을 가리지 않게 발밑에 그리는 범위 이펙트
const BLADE_EDGE=[76,87,95,105,108];
// 기본 베기는 몸을 가리지 않게 위로 벨 때 캐릭터 뒤에 그린다
const bladeBehind=f=>f.fx==='sj'&&!f.shape?.width&&Math.sin(f.angle)<-.38;
function drawBlade(f,k,t){
  const spin=f.fx==='weaponSword',line=!!f.shape?.width;
  const sheet=FXS[spin?'h_swirl':line?'h_fsword':'h_cres'];
  if(!sheet)return;
  const r=f.r1*(spin||line?1:MAIN_FX.r),phase=Math.min(1,t*1.5);
  const frame=sheet.fr[Math.min(sheet.fr.length-1,Math.floor(phase*sheet.fr.length))];
  const family=f.shape?.family==='tjh'?f.shape.flip?'tjB':'tjA':f.shape?.family||'sj';   // 태극혜검은 붉은 검과 푸른 검이 번갈아 나간다
  ctx.imageSmoothingEnabled=false;
  ctx.globalAlpha=(spin||line?1:CHOP[f.shape?.family]?.9:MAIN_FX.a)*Math.min(1,k*4);
  if(spin){
    const w=r*2.08,h=w*sheet.ch/sheet.cw;
    ctx.drawImage(frame,-w/2,2-h/2,w,h);
  }else if(line){
    const {from,width}=f.shape,len=r-from,h=width*2;
    ctx.drawImage(frame,from,-h/2,len,h);
    if(t>.24){
      const spark=Math.sin((t-.24)/.76*Math.PI);
      fxKite(r,0,15*spark,2,'#faffff');fxKite(r,0,2,13*spark,'#ffffff');
    }
  }else{
    // 칼날 바깥쪽은 판정 반경에, 안쪽은 몸 앞에 맞춘다. 원본 프레임마다 다른 칼날 끝을 기준으로 놓는다.
    const sx=r*.86/107,sy=r*2*Math.sin(Math.min(1.5,f.shape?.half||SLASH.half))/71,front=r*(.88+.12*phase);
    if(f.shape?.flip)ctx.scale(1,-1);
    ctx.drawImage(bladeFrame(frame,family),front-BLADE_EDGE[sheet.fr.indexOf(frame)]*sx,-37*sy,sheet.cw*sx,sheet.ch*sy);
    if(family==='ny'){
      for(let i=0;i<6;i++){
        const a=-.72+i*.28,rr=r*(.75+.28*t);
        fxPetal(Math.cos(a)*rr,Math.sin(a)*rr,a+t*4,9*k,i%2?artColor(family):'#ffe4ad');
      }
    }
  }
  // 각진 픽셀 파편은 검광 외곽에서 흩어진다.
  const n=spin?13:7;
  for(let i=0;i<n;i++){
    const a=spin?i*2.4+t*.45:(i/(n-1)-.5)*1.68;
    const dist=r*(.72+.34*t+.13*Math.sin(i*13));
    const x=line?f.shape.from+(r-f.shape.from)*i/n:dist*Math.cos(a);
    const y=line?Math.sin(i*11)*f.shape.width*1.1:dist*Math.sin(a)*(spin?.58:1);
    const size=(i%3+2)*Math.sin(t*Math.PI);
    ctx.fillStyle='#092963';ctx.fillRect(x-1,y-1,size+2,size+2);
    ctx.fillStyle=artColor(family);ctx.fillRect(x,y,size,size);
  }
}
/* 찌르기 검광: 베기와 같은 픽셀 그림 5장(h_thrust). 그림의 끝(x 162)과 손 쪽 반폭(25)을 판정(37_combat triHit)의 길이·폭에 맞춘다 */
/* 1초식은 자주 나가므로 2·3초식보다 작고 옅게 그린다. a = 진하기, w = 찌르기 폭, r = 베기 크기 (사용자 12/31) */
const MAIN_FX={a:.62,w:.72,r:.88};
const THR_TIP=162,THR_HALF=25,THR_AT=[0,.08,.18,.32,.68],THR_TINT={yus:'#2f9bff',nj:'#8d5cff',mh:'#ff4a8f',yk:'#3f9bff',yr:'#12c878',bs:'#8a4dff'};
function drawThrust(f,k,t){const sheet=FXS.h_thrust;if(!sheet)return;const L=f.r1,fam=f.shape.family,c=artColor(fam),sx=L/THR_TIP,M=fam==='sj'?{a:.85,w:.9}:MAIN_FX,sy=f.shape.tri*1.12*M.w/THR_HALF;   // 태산압정(sj)은 3초식이라 더 또렷하게
  let i=0;while(i<4&&t>=THR_AT[i+1])i++;
  ctx.globalAlpha=M.a*Math.min(1,k*4);ctx.imageSmoothingEnabled=false;ctx.drawImage(bladeFrame(sheet.fr[i],fam,THR_TINT[fam]),0,-sheet.ch/2*sy,sheet.cw*sx,sheet.ch*sy);
  const n=5,out=Math.sin(t*Math.PI);
  if(fam==='mh')for(let j=0;j<3;j++)fxPetal(L*(.45+j*.2),Math.sin(j*2.4+t*5)*(f.shape.tri*.8+16*t),j+t*6,(9-j*.6)*Math.min(1,k*2),j%2?'#ff84ad':'#ffe4ad');
  // 베기와 같은 각진 픽셀 파편. 뇌전일섬은 지그재그로 튄다
  for(let j=0;j<n;j++){const u=(j+.5)/n,s=j%2?1:-1,x=L*(.2+.8*u)+t*22,y=s*(f.shape.tri*(1.1-u)+4+t*(14+j%3*8)),z=(j%3+2)*out;
    ctx.fillStyle='#092963';ctx.fillRect(x-1,y-1,z+2,z+2);ctx.fillStyle=j%3?c:'#ffffff';ctx.fillRect(x,y,z,z);
    if(fam==='nj'){ctx.fillStyle='#ebe2ff';ctx.fillRect(x+4,y+s*3,z+3,1.5);ctx.fillRect(x+7,y+s*3,1.5,s*5);ctx.fillRect(x+7,y+s*8,z+4,1.5);}}}
/* 매화산개: 원래 매화검법 그림(fx_mh 네 번째 장)에서 오린 꽃잎 [x,y,폭,높이]이 바람을 타고 돌며 판정 반경까지 날린다 */
const PETALS=[[897,12,54,52],[815,52,54,34],[950,82,62,52],[800,138,60,60],[924,190,68,38],[846,208,42,40]];
function petalStorm(r,k,t){const F=FXI.mh;ctx.save();ctx.rotate(t*.9);ctx.globalAlpha=.3*Math.min(1,k*3);const w=r*(.55+.45*Math.min(1,t*2.2));paintTrail('h_swirl','mh',t,-w,-w*.82,2*w,1.64*w);ctx.restore();
  if(!(F?.complete&&F.naturalWidth)){plumDrift(r*(1-k**5),t,22);return;}
  ctx.imageSmoothingEnabled=true;const n=64;
  for(let i=0;i<n;i++){const q=(i*.618)%1,late=(i%5)*.05,u=Math.max(0,Math.min(1,(t-late)/(.98-late)));if(!u)continue;
    const far=r*(.42+.66*Math.sqrt((i+.5)/n)),d=far*(1-(1-u)**2.2),a=i*2.4+u*(1.9+q*1.1),flutter=Math.sin(u*9+i*1.7);
    const [x,y,pw,ph]=PETALS[i%PETALS.length],size=(.27+.27*q)*(1-.2*u);
    ctx.save();ctx.translate(Math.cos(a)*d+u*r*.12,Math.sin(a)*d*.94-Math.sin(u*Math.PI)*8+flutter*4);ctx.rotate(a+flutter*.9+u*3);ctx.scale(size,size*(.55+.45*Math.abs(Math.cos(u*7+i))));
    ctx.globalAlpha=Math.min(1,u*6)*Math.min(1,(1-u)*2.6);ctx.drawImage(F,x,y,pw,ph,-pw/2,-ph/2,pw,ph);ctx.restore();}}
/* 태극회류: 붉고 푸른 태극 그림(h_taegeuk 6장)이 피어나 돌다가 조각으로 풀린다. 칼날 끝을 판정 반경에 맞춘다 */
function drawTaegeuk(){const S=FXS.h_taegeuk;if(!S||!P.tjh)return;const el=(G.tjD||2.5)-G.tjT,left=G.tjT,i=el<.08?0:el<.18?1:left<.14?5:left<.3?4:2+((el*4|0)%2),R=tjR(),k=R*2.04/S.cw;
  ctx.save();ctx.translate(P.x,P.y+4);ctx.scale(1,.88);ctx.rotate((P.tjA||0)*.5);ctx.imageSmoothingEnabled=false;
  // 피어날 때만 또렷하고, 도는 동안은 적과 바닥이 비치게 옅다
  ctx.globalAlpha=Math.min(.7-.32*Math.min(1,Math.max(0,el-.2)/.35),left*6);ctx.drawImage(S.fr[i],-S.cw*k/2,-S.ch*k/2,S.cw*k,S.ch*k);ctx.restore();}
/* 검의 급소: 붉은 빛이 벤 방향으로 가늘게 가른다 */
function critFx(e,kx,ky){skillBurst('vital',e.x,e.y-6,e.r*1.9+14,.26,Math.atan2(ky,kx)+(Math.random()-.5)*.9);}
function drawVital(r,k,t){const w=r*(.5+.6*Math.min(1,t*4));ctx.globalAlpha=Math.min(1,k*2.5);fxKite(0,0,w,5*k+1,'#7a0e12');fxKite(0,0,w*.9,3.4*k+.6,'#ff4a3a');fxKite(0,0,w*.6,1.8*k+.3,'#fff3e0');ctx.rotate(1.35);fxKite(0,0,w*.42,2.2*k+.4,'#ff8a5a');}
function drawSkillBurst(f){
  const k=f.life/f.max,t=1-k,r=f.r1;
  ctx.save();ctx.globalAlpha=Math.min(1,k*2);{const own=f.fx==='sj'||f.fx==='weaponSword'||f.fx==='thrust';ctx.translate(own?P.x:f.x,own?P.y:f.y);}ctx.rotate(f.angle);   // 휘두른 검광은 걷는 캐릭터를 따라간다
  const base=setOf(f.fx);
  if(f.fx.startsWith('slam:')){drawSlam(f,r,k,t);
  }else if(f.fx==='vital'){drawVital(r,k,t);
  }else if(f.fx==='bloom'){drawBloom(r,k,t);
  }else if(f.fx==='thrust'){drawThrust(f,k,t);
  }else if(f.fx==='yus3'){
    const reach=r*(1-k**4);
    paintTrail('h_burst','yus',t,-reach,-reach*.85,2*reach,1.55*reach);
    for(let i=0;i<7;i++){
      const a=i*2.4,d=reach*(.52+.47*(i%3)/2);
      ctx.save();ctx.translate(Math.cos(a)*d,Math.sin(a)*d);
      ctx.rotate(1.95);meteor(r*k*(.62+i%3*.15),7*k+1,t+i);ctx.restore();
    }
  }else if(f.fx==='sj'||f.fx==='weaponSword'||f.shape?.width){
    drawBlade(f,k,t);
  }else if(f.fx==='weaponDarts'){
    paintTrail('d_spin','bd',t,-r,-r*.65,2*r,1.3*r);
    for(let i=0;i<8;i++){
      ctx.rotate(Math.PI/4);
      const d=r*(1-k*k);
      fxKite(d,0,10*k,2,'#fff9d7');
      ctx.beginPath();ctx.moveTo(d,0);ctx.quadraticCurveTo(d*.6,-12*k,d*.2,0);fxStroke('#ffcb66',2*k);
    }
  }else if(f.fx==='shb3'){areaArt('d_petal',r*1.12,k,t,.9);
  }else if(f.fx==='tlmnet'){areaArt('d_net',r,k,t,.25);
  }else if(f.fx==='hop'){
    // 튕긴 암기가 다음 적까지 그리는 궤적
    ctx.globalAlpha=k*.9;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(r*.5,-r*.16,r*(1-k*k),0);fxStroke('#7a3205',6*k+1);fxStroke('#ff9a2e',3.5*k+.6);fxStroke('#fff1c4',1.4*k);
  }else if(f.fx==='nj3'&&FXS.h_storm){
    // 뇌운진: 먹구름 고리와 번개가 판정 반경까지 터지는 그림 4장
    const S=FXS.h_storm,i=t<.1?0:t<.26?1:t<.68?2:3,w=r*2.3;
    ctx.rotate(t*.5);ctx.imageSmoothingEnabled=false;ctx.globalAlpha=Math.min(1,k*4);ctx.drawImage(S.fr[i],-w/2,-w/2,w,w);
  }else if(EXTRA_CS[f.fx]?.[5]==='quake'&&base!=='mh'){
    const color=artColor(base),reach=r*(1-k**4);
    const sheet=base==='mist'||base==='cdp'?'d_cloud':base==='shb'?'d_spin':base==='nj'?'h_burst':'h_swirl';
    paintTrail(sheet,base,t,-reach,-reach*.76,2*reach,1.52*reach);
    for(let i=0;i<8;i++){
      ctx.rotate(Math.PI/4);
      if(base==='nj'){
        ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(reach*.43,9);ctx.lineTo(reach*.61,-6);ctx.lineTo(reach,0);
        fxStroke(color,5);fxStroke('#fff',1.6);
      }else if(base==='mist'||base==='cdp'){
        ctx.beginPath();ctx.arc(reach*.68,0,reach*.35,0,Math.PI*2);ctx.fillStyle=color+'64';ctx.fill();
      }else if(base==='shb')fxKite(reach*.7,0,reach*.26,4,color);
      else if(base==='tjh'){ctx.save();ctx.translate(reach,0);fxBlade(reach*.7,4,color);ctx.restore();}
      ctx.beginPath();ctx.arc(0,0,reach,0,.69);
      fxStroke(color,3*k+1);fxStroke('#fff3d0',k);
      fxKite(reach,0,10*k,4,color);fxKite(reach,0,6*k,2,'#fffde8');
    }
  }else if(f.fx==='bud'){petalStorm(r,k,t);
  }else if(f.fx==='byt'){
    paintTrail('h_burst','byt',t,-r,-r,2*r,1.6*r);
    for(let i=0;i<14;i++){
      ctx.rotate(Math.PI/7);fxKite(r*(1-k*k)*.8,0,r*.35*k,5*k,i%2?'#ff6129':'#fff0a3');
    }
  }else{
    const source=f.fx.split(':').pop(),c=artColor(source);
    paintTrail('h_burst',setOf(source),t,-r,-r,2*r,1.5*r);
    ctx.rotate(.7);fxKite(0,0,r*k,3,c);fxKite(0,0,2,r*.72*k,'#fffbd5');
  }
  ctx.restore();
}
