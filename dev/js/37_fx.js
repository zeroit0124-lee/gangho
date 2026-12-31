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
function drawSkillBolt(p){
  const id=p.src?.id,base=p.artKey||setOf(id);
  if(!ART_BOOK[base]&&base!=='chh')return false;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));
  const unit=p.r/(id==='dwg'?14:12);ctx.scale(unit,unit);
  if(base==='ny'||base==='mh'){
    const petal=base==='mh';
    ctx.beginPath();ctx.moveTo(8,0);ctx.quadraticCurveTo(-35,-28,-95,4);
    fxStroke('#103a23',5);fxStroke(artColor(base),2);
    for(let i=0;i<6;i++){
      const a=G.t*12+i*2.45;
      fxPetal(-i*14,Math.sin(a)*i*3,a,12-i,petal?(i%2?'#ff6396':'#ffd3dc'):(i%2?'#ffb73b':'#b4ed48'));
    }
    fxKite(0,0,17,7,'#215b27');fxKite(0,0,15,5,artColor(base));
  }else if(base==='nj'){
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(8,0);
      for(let i=1;i<8;i++)ctx.lineTo(-10*i,side*Math.sin(i*7+G.t*44)*9);
      fxStroke('#5746b8',5);fxStroke('#ebfaff',2);
    }
  }else if(base!=='dwg'&&base!=='moon'){
    const color=artColor(base);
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
    fxStroke('#402553',5);ctx.fillStyle=artColor(base);ctx.fill();fxStroke('#fff7cf',2);
  }
  ctx.restore();return true;
}
function drawSkillBurst(f){
  const k=f.life/f.max,t=1-k,r=f.r1;
  ctx.save();ctx.globalAlpha=Math.min(1,k*2);ctx.translate(f.x,f.y);ctx.rotate(f.angle);
  const base=setOf(f.fx);
  if(f.fx==='sj'||f.fx==='weaponSword'){
    const full=f.fx==='weaponSword',edge=full?Math.PI:Math.PI/4;
    if(full)ctx.rotate(t*3.8);
    const end=edge*(2*Math.min(1,t*5+.1)-1);
    // 끝으로 갈수록 가늘어지는 검광과 뒤따르는 잔상.
    for(let j=0;j<(full?2:1);j++){
      const start=full?end-Math.PI:-edge;
      ctx.rotate(j*Math.PI);
      ctx.beginPath();ctx.arc(0,0,r,start,end);
      for(let i=28;i>=0;i--){
        const u=i/28,a=start+(end-start)*u,inner=r*(1-.27*Math.sin(Math.PI*u)*k);
        ctx.lineTo(inner*Math.cos(a),inner*Math.sin(a));
      }
      ctx.closePath();ctx.fillStyle='#459bddbc';ctx.fill();fxStroke('#113b65',1.7);
      ctx.beginPath();ctx.arc(0,0,r-1,start,end);fxStroke('#bcfaff',4*k+1);fxStroke('#fff',1.5);
      for(let i=1;i<=6;i++){
        const a=start+(end-start)*i/7;
        fxKite(Math.cos(a)*(r-7),Math.sin(a)*(r-7),4*k,1.6,'#fff5bd');
      }
      fxKite(Math.cos(end)*r,Math.sin(end)*r,11*k,2,'#fffad7');
    }
  }else if(f.shape){
    const {from,width}=f.shape,tip=from+(r-from)*Math.min(1,t*5+.15);
    if(f.fx==='sx'){
      const len=tip-from;
      ctx.beginPath();ctx.moveTo(from,width*.8);
      ctx.bezierCurveTo(from+len*.27,-width*1.4,tip-len*.32,-width,tip,0);
      ctx.quadraticCurveTo(from+len*.65,width*.9,from,width*.8);
      ctx.fillStyle='#408dd8b0';ctx.fill();fxStroke('#163862',3);fxStroke('#abf5ff',1.4);
      ctx.beginPath();ctx.moveTo(from,width*.8);ctx.quadraticCurveTo(from+len*.42,-width,tip,0);
      fxStroke('#eaffff',4*k+1);
    }else{
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(tip*.4,-width*.7);ctx.lineTo(tip,0);ctx.lineTo(tip*.4,width*.7);
      ctx.closePath();ctx.fillStyle='#53b9ec';ctx.fill();fxStroke('#143350',4);fxStroke('#aefaff',2);
      fxKite(tip*.54,0,tip*.47,2.8,'#fff');
    }
    fxKite(tip,0,16*k,3,'#fffce5');fxKite(tip,0,3,13*k,'#fffce5');
  }else if(f.fx==='weaponDarts'||EXTRA_CS[f.fx]?.[5]==='quake'&&base!=='mh'){
    const color=artColor(base),reach=r*(1-k**4);
    for(let i=0;i<8;i++){
      ctx.rotate(Math.PI/4);
      if(base==='nj'){
        ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(reach*.43,9);ctx.lineTo(reach*.61,-6);ctx.lineTo(reach,0);
        fxStroke(color,5);fxStroke('#fff',1.6);
      }else if(base==='mist'){
        ctx.beginPath();ctx.arc(reach*.68,0,reach*.35,0,Math.PI*2);ctx.fillStyle=color+'64';ctx.fill();
      }else if(base==='shb')fxKite(reach*.7,0,reach*.26,4,color);
      else if(base==='tjh'||base==='yus'){ctx.save();ctx.translate(reach,0);fxBlade(reach*.7,4,color);ctx.restore();}
      ctx.beginPath();ctx.arc(0,0,reach,0,.69);
      fxStroke('#1d152b',6*k+1);fxStroke(color,4*k+1);
      fxKite(reach,0,10*k,4,color);fxKite(reach,0,6*k,2,'#fffde8');
    }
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
    const c=artColor(f.fx.split(':').pop());
    ctx.rotate(.7);fxKite(0,0,r*k,3,c);fxKite(0,0,2,r*.72*k,'#fffbd5');
  }
  ctx.restore();
}
