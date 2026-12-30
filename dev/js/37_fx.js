/* 공격 판정과 같은 월드 좌표. 기존 rings의 수명과 정리를 공유한다. */
function skillBurst(id,x,y,r,life,angle=0){
  if(G.rings.length<64)G.rings.push({fx:id,x,y,r1:r,life,max:life,angle});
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
function drawSkillBolt(p){
  const id=p.src?.id;
  if(!p.artKey&&id!=='dwg')return false;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));
  const unit=p.r/(id==='dwg'?14:12);ctx.scale(unit,unit);
  if(id==='sx'){
    // 先人指路: 칼끝은 투사체의 앞쪽 경계에 고정한다.
    ctx.translate(11,0);
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(-40,side*19,-100,side*5);
      fxStroke('#16446c',4);fxStroke('#8ff9ff',2);
    }
    fxBlade(64,6,'#36c5ff');
    fxKite(-6,0,14,2,'#fff9bf');fxKite(-6,0,2,12,'#fffbe1');
  }else if(id==='leaf'){
    ctx.beginPath();ctx.moveTo(8,0);ctx.quadraticCurveTo(-35,-28,-95,4);
    fxStroke('#103a23',5);fxStroke('#bbff77',2);
    for(let i=0;i<6;i++){
      const a=G.t*12+i*2.45;
      fxPetal(-i*14,Math.sin(a)*i*3,a,12-i,i%2?'#ffb73b':'#b4ed48');
    }
    fxKite(0,0,17,7,'#215b27');fxKite(0,0,15,5,'#daff74');
  }else if(p.artKey){
    const color=ART_BOOK[p.artKey][6];
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-60,0);fxStroke('#152338',6);fxStroke(color,3);
    if(p.form==='wave'){
      ctx.beginPath();ctx.arc(-8,0,18,-1.25,1.25);fxStroke(color,7);fxStroke('#fffde0',2);
    }else if(p.psn||p.src.w==='dagger'){
      fxKite(-8,0,19,4,color);fxKite(-4,0,13,1,'#ffffff');
      for(let j=1;j<5;j++)fxKite(-11*j,Math.sin(G.t*20+j)*5,3,2,color);
    }else fxBlade(p.home?35:48,5,color);
  }else{
    ctx.beginPath();ctx.moveTo(-19,-29);ctx.quadraticCurveTo(42,0,-19,29);
    ctx.quadraticCurveTo(12,0,-19,-29);ctx.closePath();
    fxStroke('#402553',5);ctx.fillStyle='#ddb2ff';ctx.fill();fxStroke('#fff7cf',2);
  }
  ctx.restore();return true;
}
function drawSkillBurst(f){
  const k=f.life/f.max,t=1-k,r=f.r1;
  ctx.save();ctx.globalAlpha=Math.min(1,k*2);ctx.translate(f.x,f.y);ctx.rotate(f.angle);
  if(ART_BOOK[f.fx]||EXTRA_CS[f.fx]?.[5]==='quake'&&!['tsap','bud'].includes(f.fx)){
    const color=ART_BOOK[setOf(f.fx)][6],reach=r*(1-k**4);
    ctx.rotate(t*2);
    for(let i=0;i<8;i++){
      ctx.rotate(Math.PI/4);ctx.beginPath();ctx.arc(0,0,reach,0,.69);
      fxStroke('#1d152b',6*k+1);fxStroke(color,4*k+1);
      fxKite(reach,0,10*k,4,color);fxKite(reach,0,6*k,2,'#fffde8');
    }
  }else if(f.fx==='tsap'){
    const spread=Math.min(1,t*5+.3);
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);fxStroke('#592c14',5);fxStroke('#ffc051',2);
    for(let i=0;i<10;i++){
      ctx.rotate(Math.PI/5);
      const end=r*spread*(.8+.16*Math.sin(i*8));
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(end*.34,5);ctx.lineTo(end*.52,-4);
      ctx.lineTo(end*.67,2);ctx.lineTo(end,0);fxStroke('#451c12',5*k+1);fxStroke('#ffe57c',2*k);
      fxKite(end,-12*Math.sin(t*Math.PI),6*k,4*k,'#ffc25e');
    }
    ctx.rotate(Math.PI/2+.42);ctx.translate(-Math.max(0,1-t*9)*45,0);
    fxBlade(r*1.32,10,'#e47c19');fxKite(0,0,6*k,49*k,'#fff3a0');
    fxKite(0,0,29*k,4*k,'#fffef1');
  }else if(f.fx==='bud'){
    const bloom=1-k**4;
    ctx.rotate(t*.9);ctx.globalAlpha*=.88;
    for(let i=0;i<5;i++){
      ctx.rotate(Math.PI*2/5);
      fxPetal(r*.16,0,0,r*.79*bloom,'rgba(255,100,158,.78)');
      fxPetal(r*.88*bloom,0,t*6,12,'#ffd0da');
      fxKite(r*.53*bloom,r*.4*bloom,3,3,'#ffeda0');
    }
  }else if(f.fx==='byt'){
    for(let i=0;i<14;i++){
      ctx.rotate(Math.PI/7);fxKite(r*(1-k*k)*.8,0,r*.35*k,5*k,i%2?'#ff6129':'#fff0a3');
    }
  }else{
    const c=f.fx==='leaf'?'#ceff77':f.fx==='iyc'?'#ffd467':'#8af7ff';
    ctx.rotate(.7);fxKite(0,0,r*k,3,c);fxKite(0,0,2,r*.72*k,'#fffbd5');
  }
  ctx.restore();
}
