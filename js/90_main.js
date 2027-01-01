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
/* 전투 배속 1×·2×·3×: 1× 와 같은 크기의 업데이트를 배속 수만큼 되풀이한다(dt 를 키우지 않으므로 충돌·타수·재타격 대기가 같다).
   G.t 는 업데이트마다 늘어 「게임 속 시간」이 된다(점수·기록·서버 검사 기준). 렌더는 프레임당 1번. */
const SPEEDS=[1,2,3],SPD_BUDGET=10;   // ms: 1× 몫을 넘는 반복은 이 시간이 지나면 버린다(느린 기기 보호, 밀린 몫은 쌓지 않음)
let gameSpd=+store.get('gh-spd');if(!SPEEDS.includes(gameSpd))gameSpd=1;
function spdShow(){const b=$('#spdBtn');b.textContent=gameSpd+'×';b.setAttribute('aria-label','전투 배속 '+gameSpd+'배, 눌러서 바꾸기');b.classList.toggle('fast',gameSpd>1);}
$('#spdBtn').addEventListener('click',e=>{gameSpd=SPEEDS[(SPEEDS.indexOf(gameSpd)+1)%SPEEDS.length];store.set('gh-spd',String(gameSpd));spdShow();SND.sfx('sfx_click');e.currentTarget.blur();});
spdShow();
/* 한 프레임 몫(real 초)의 게임 진행. 돌린 업데이트 수를 돌려준다. 레벨업·일시정지·결과 화면에서는 멈춘다. */
function stepGame(real){const n=Math.max(1,Math.ceil(real/0.034)),rs=real/n,dt=rs*GAME_SPEED,t0=performance.now();let done=0;
  if(state==='dying'){for(let k=0;k<n&&state==='dying';k++){updateFx(dt);G.overT-=dt;if(G.overT<=0){showOver();break;}}return 0;}
  for(let k=0,N=n*gameSpd;k<N&&state==='play';k++){if(k>=n&&(performance.now()-t0)*(k+1)/k>SPD_BUDGET)break;   // 다음 반복까지의 예상 시간
    if(G.hitstop>0){G.hitstop-=rs;G.t+=rs;G.waveT-=rs;}else update(dt,rs);done++;}
  return done;}
function frame(now){const real=Math.min(0.25,Math.max(0,(now-last)/1000));last=now;
  try{stepGame(real);
    if(state==='play')hud(real*GAME_SPEED);
    if(state!=='title'&&P)render();
    SND.scene();
  }catch(err){console.error(err);}
  requestAnimationFrame(frame);}
requestAnimationFrame(frame);
renderBoards();initRank();
