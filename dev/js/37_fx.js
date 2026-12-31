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
function drawSkillBolt(p){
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
  if(dart&&!wave)paintTrail('h_fsword',base,.35,-92,-10,95,20);
  const w=wave?83:dart?93:88,h=wave?58:dart?21:25;
  paintTrail(wave?'h_cres':dart?'d_dart':'h_fsword',base,.5+.15*Math.sin(G.t*23),10-w,-h/2,w,h);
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
function bladeFrame(frame,family){
  if(!family||family==='sj')return frame;
  let cache=bladeTints.get(frame);
  if(!cache){cache=new Map();bladeTints.set(frame,cache);}
  if(cache.has(family))return cache.get(family);
  const c=document.createElement('canvas');c.width=frame.width;c.height=frame.height;
  const g=c.getContext('2d');g.drawImage(frame,0,0);
  const pixels=g.getImageData(0,0,c.width,c.height),v=pixels.data;
  const tint=artColor(family).slice(1).match(/../g).map(h=>parseInt(h,16));
  for(let i=0;i<v.length;i+=4){
    if(!v[i+3])continue;
    const light=Math.min(v[i],v[i+1],v[i+2]),peak=Math.max(v[i],v[i+1],v[i+2]);
    const blue=peak-light,gain=.28+.72*peak/255;
    for(let j=0;j<3;j++)v[i+j]=light+blue*gain*tint[j]/255;
  }
  g.putImageData(pixels,0,0);cache.set(family,c);return c;
}
function paintTrail(key,family,t,x,y,w,h){
  const frames=FXS[key]?.fr;
  if(!frames?.length)return;
  const frame=frames[Math.max(0,Math.min(frames.length-1,Math.floor(t*frames.length)))];
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(bladeFrame(frame,family),x,y,w,h);ctx.restore();
}
const BLADE_EDGE=[76,87,95,105,108];
// 기본 베기는 몸을 가리지 않게 위로 벨 때 캐릭터 뒤에 그린다
const bladeBehind=f=>f.fx==='sj'&&!f.shape?.width&&Math.sin(f.angle)<-.38;
function drawBlade(f,k,t){
  const spin=f.fx==='weaponSword',line=!!f.shape?.width;
  const sheet=FXS[spin?'h_swirl':line?'h_fsword':'h_cres'];
  if(!sheet)return;
  const r=f.r1,phase=Math.min(1,t*1.5);
  const frame=sheet.fr[Math.min(sheet.fr.length-1,Math.floor(phase*sheet.fr.length))];
  const family=f.shape?.family||'sj';
  ctx.imageSmoothingEnabled=false;
  ctx.globalAlpha=Math.min(1,k*4);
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
    const sx=r*.86/107,sy=r*2*Math.sin(SLASH.half)/71,front=r*(.88+.12*phase);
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
/* 찌르기 검광: 손 쪽이 넓고 끝이 뾰족한 삼각형. 판정(37_combat triHit)과 같은 길이·폭으로 그린다 */
function fxTri(x0,x1,w,notch,color){ctx.beginPath();ctx.moveTo(x0,-w);ctx.lineTo(x1,0);ctx.lineTo(x0,w);ctx.lineTo(x0+(x1-x0)*notch,0);ctx.closePath();if(color){ctx.fillStyle=color;ctx.fill();}}
function drawThrust(f,k,t){const L=f.r1,W=f.shape.tri,fam=f.shape.family,c=artColor(fam),grow=1-(1-Math.min(1,t/.32))**3,tail=Math.max(0,(t-.42)/.58),x0=15+(L*.8-15)*tail**1.5,x1=L*(.3+.7*grow),w=W*(1.25-.35*tail)*(.55+.45*grow);
  ctx.globalAlpha=Math.min(1,k*2.2);
  // 바깥 기운: 겹친 큰 삼각형
  ctx.save();ctx.globalCompositeOperation='lighter';fxTri(x0-8,x1+14,w*1.55,.3,c+'30');fxTri(x0-4,x1+7,w*1.25,.26,c+'4a');ctx.restore();
  // 옆 칼바람 두 장
  for(const s of [-1,1]){ctx.save();ctx.translate(x0,s*w*.62);ctx.rotate(s*.07);fxTri(-10,(x1-x0)*.72,w*.3,.35,'#16223c');fxTri(-8,(x1-x0)*.69,w*.2,.35,c);ctx.restore();}
  // 몸통: 어두운 테 → 계열색 → 밝은 속 → 흰 심
  fxTri(x0-3,x1+4,w+2.5,.2,'#131d36');fxTri(x0,x1,w,.22,c);
  const g=ctx.createLinearGradient(x0,0,x1,0);g.addColorStop(0,c);g.addColorStop(.55,'#eef8ff');g.addColorStop(1,'#ffffff');
  fxTri(x0+(x1-x0)*.08,x1-2,w*.66,.2,g);fxTri(x0+(x1-x0)*.26,x1-1,w*.3,.12,'#ffffff');
  // 앞으로 밀려 나가는 삼각 물결
  for(let i=0;i<3;i++){const u=(t*2.1+i/3)%1,x=x0+(x1-x0)*(.12+.72*u),h=w*(1-.8*(x/L))*1.18;ctx.beginPath();ctx.moveTo(x-9,-h);ctx.lineTo(x+7,0);ctx.lineTo(x-9,h);ctx.globalAlpha=Math.min(1,k*2)*(1-u)*.9;fxStroke('#ffffff',1.8);}
  ctx.globalAlpha=Math.min(1,k*2.2);
  // 흩어지는 삼각 파편
  for(let i=0;i<9;i++){const s=i%2?1:-1,u=((i*.37)%1),x=x0+(x1-x0)*(.2+.75*u)+t*26,y=s*(w*(1-.7*u)+6+t*(16+i%3*9)),z=(5+i%3*2)*k;ctx.save();ctx.translate(x,y);ctx.rotate(s*.35);fxTri(-z,z*1.7,z*.6,.3,i%3?c:'#ffffff');ctx.restore();}
  // 계열 장식
  if(fam==='mh')for(let i=0;i<7;i++)fxPetal(x1*(.25+i*.12),Math.sin(i*2.4+t*5)*(w*.7+16*t),i+t*6,(10-i*.6)*Math.min(1,k*2),i%2?'#ff84ad':'#ffe4ad');
  else if(fam==='nj')for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(x0,s*w);for(let i=1;i<=7;i++){const u=i/7;ctx.lineTo(x0+(x1-x0)*u,s*(w*(1-u)+(i<7?(i%2?8:-3):0)));}fxStroke('#5746b8',4);fxStroke('#f3ecff',1.6);}
  else if(fam==='yus')for(let i=0;i<6;i++){const x=x0+(x1-x0)*(.1+i*.15),y=(i%2?1:-1)*(w*.8+t*18);fxKite(x,y,5*k,1.3,'#fffbd5');fxKite(x,y,1.3,5*k,'#fffbd5');}
  else for(let i=0;i<4;i++)fxKite(x1*(.4+i*.16),(i%2?1:-1)*w*.5,8*k,2,'#ffbe48');
  // 끝 섬광
  const z=Math.sin(Math.min(1,t/.55)*Math.PI);if(z>0){fxKite(x1,0,24*z,3.2,'#ffffff');fxKite(x1,0,3.2,19*z,'#ffffff');fxKite(x1,0,11*z,7*z,c);fxKite(x1,0,6*z,4*z,'#ffffff');}}
function drawSkillBurst(f){
  const k=f.life/f.max,t=1-k,r=f.r1;
  ctx.save();ctx.globalAlpha=Math.min(1,k*2);{const own=f.fx==='sj'||f.fx==='weaponSword'||f.fx==='thrust';ctx.translate(own?P.x:f.x,own?P.y:f.y);}ctx.rotate(f.angle);   // 휘두른 검광은 걷는 캐릭터를 따라간다
  const base=setOf(f.fx);
  if(f.fx==='thrust'){drawThrust(f,k,t);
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
  }else if(EXTRA_CS[f.fx]?.[5]==='quake'&&base!=='mh'){
    const color=artColor(base),reach=r*(1-k**4);
    const sheet=base==='mist'?'d_cloud':base==='shb'?'d_spin':base==='nj'?'h_burst':'h_swirl';
    paintTrail(sheet,base,t,-reach,-reach*.76,2*reach,1.52*reach);
    for(let i=0;i<8;i++){
      ctx.rotate(Math.PI/4);
      if(base==='nj'){
        ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(reach*.43,9);ctx.lineTo(reach*.61,-6);ctx.lineTo(reach,0);
        fxStroke(color,5);fxStroke('#fff',1.6);
      }else if(base==='mist'){
        ctx.beginPath();ctx.arc(reach*.68,0,reach*.35,0,Math.PI*2);ctx.fillStyle=color+'64';ctx.fill();
      }else if(base==='shb')fxKite(reach*.7,0,reach*.26,4,color);
      else if(base==='tjh'){ctx.save();ctx.translate(reach,0);fxBlade(reach*.7,4,color);ctx.restore();}
      ctx.beginPath();ctx.arc(0,0,reach,0,.69);
      fxStroke(color,3*k+1);fxStroke('#fff3d0',k);
      fxKite(reach,0,10*k,4,color);fxKite(reach,0,6*k,2,'#fffde8');
    }
  }else if(f.fx==='bud'){
    const bloom=r*(1-k**5);
    ctx.rotate(t*1.3);
    paintTrail('h_swirl','mh',t,-bloom,-bloom*.82,2*bloom,1.64*bloom);
    plumDrift(bloom,t,22);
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
