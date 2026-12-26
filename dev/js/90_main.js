const GAMEKEYS=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
window.addEventListener('keydown',e=>{
  if(state==='lvup'&&/^Digit[1-4]$/.test(e.code)){choose(+e.code.slice(5)-1);e.preventDefault();return;}
  if(state==='lvup'&&(e.code==='KeyR'||e.code==='KeyS')){(e.code==='KeyR'?lvReroll:lvSkip)();e.preventDefault();return;}
  if(e.code==='Escape'||e.code==='KeyP'){if(state==='play'||state==='pause'){togglePause();e.preventDefault();}return;}
  if(state==='play'&&(e.code==='KeyE'||e.code==='KeyQ')){if(!e.repeat)ultimate();e.preventDefault();return;}
  if(state==='play'&&(e.code==='Space'||e.code==='ShiftLeft'||e.code==='ShiftRight')){if(!e.repeat)dash();e.preventDefault();return;}
  if(state==='play'||state==='pause'){keys[e.code]=true;if(GAMEKEYS.includes(e.code))e.preventDefault();}});
window.addEventListener('keyup',e=>{keys[e.code]=false;});
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false;joy=null;});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')togglePause();});
const lpt=e=>{const r=stage.getBoundingClientRect();return ROT?{x:e.clientY-r.top,y:r.right-e.clientX}:{x:e.clientX-r.left,y:e.clientY-r.top};};
cv.addEventListener('pointerdown',e=>{if(state!=='play')return;const q=lpt(e);joy={id:e.pointerId,x0:q.x,y0:q.y,x:q.x,y:q.y};try{cv.setPointerCapture(e.pointerId);}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!joy||e.pointerId!==joy.id)return;const q=lpt(e);joy.x=q.x;joy.y=q.y;});
const endJoy=e=>{if(joy&&e.pointerId===joy.id)joy=null;};
cv.addEventListener('pointerup',endJoy);cv.addEventListener('pointercancel',endJoy);

/* ---------- 루프 ---------- */
let last=performance.now();
const GAME_SPEED=0.65; // 이동·공격·이펙트 속도 (1 = 원래 속도). 몹 리젠과 생존시간은 실제 시간
function frame(now){const real=Math.min(0.25,Math.max(0,(now-last)/1000));last=now;
  try{const n=Math.max(1,Math.ceil(real/0.034)),rs=real/n;
    for(let k=0;k<n;k++){const dt=rs*GAME_SPEED;
      if(state==='play'){if(G.hitstop>0){G.hitstop-=rs;G.t+=rs;G.waveT-=rs;}else update(dt,rs);}
      else if(state==='dying'){updateFx(dt);G.overT-=dt;if(G.overT<=0){showOver();break;}}}
    if(state==='play')hud(real*GAME_SPEED);
    if(state!=='title'&&P)render();
    SND.scene();
  }catch(err){console.error(err);}
  requestAnimationFrame(frame);}
requestAnimationFrame(frame);
renderBoards();initRank();
