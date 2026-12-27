/* ---------- 입력 ---------- */
document.querySelectorAll('.sect').forEach(b=>b.addEventListener('click',()=>{sect=b.dataset.s;document.querySelectorAll('.sect').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));
const savedSect=store.get('gh-sect');if(savedSect==='dang'||savedSect==='hwasan'){sect=savedSect;document.querySelectorAll('.sect').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.s===sect)));}
$('#nm').value=store.get('gh-name')||'';if(sect)document.querySelectorAll('.lzs').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.s===sect)));
$('#startBtn').addEventListener('click',startGame);
$('#nm').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();startGame();}});
$('#pauseBtn').addEventListener('click',togglePause);
$('#ultBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();ultimate();});
document.querySelectorAll('.itm').forEach((b,i)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();useCons(i);});b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();useCons(i);}});});
$('#dashBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dash();});
$('#dashBtn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();dash();}});
$('#resumeBtn').addEventListener('click',togglePause);
/* 포기는 한 번 더 확인. 체력 30% 미만에서 포기하면 출전 제자는 쓰러진 것처럼 부상 (runEnd) */
function quitAsk(){const d=dlgBox($('#pause'),'판을 포기할까요?');d.c.append(el_('p',null,quitNote()));
  d.btns(btn_('sbtn sub','취소',d.close),btn_('sbtn gold','포기',()=>{if(state!=='pause')return;d.close();G.quit=1;show('#pause',false);showOver();}));}
$('#quitBtn').addEventListener('click',quitAsk);
$('#againBtn').addEventListener('click',startGame);
$('#homeBtn').addEventListener('click',()=>toLobby());
