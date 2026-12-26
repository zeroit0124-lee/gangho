/* ---------- 입력 ---------- */
document.querySelectorAll('.sect').forEach(b=>b.addEventListener('click',()=>{sect=b.dataset.s;document.querySelectorAll('.sect').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));
const savedSect=store.get('gh-sect');if(savedSect==='dang'||savedSect==='hwasan'){sect=savedSect;document.querySelectorAll('.sect').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.s===sect)));}
$('#nm').value=store.get('gh-name')||'';if(sect)document.querySelectorAll('.lzs').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.s===sect)));
$('#startBtn').addEventListener('click',startGame);
$('#nm').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();startGame();}});
$('#pauseBtn').addEventListener('click',togglePause);
$('#ultBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();ultimate();});
document.querySelectorAll('.itm').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(state==='play')text(P.x,P.y-56,'소모품 · 준비 중','#ffd36b',1.4);}));
$('#dashBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dash();});
$('#dashBtn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();dash();}});
$('#resumeBtn').addEventListener('click',togglePause);
const groundLab=()=>{$('#groundBtn').textContent=NG2()?'바닥: 새 그림':'바닥: 예전';};
$('#groundBtn').addEventListener('click',()=>{store.set('gh-ground',NG2()?'old':'new');GC.clear();groundLab();});groundLab();
if(!(typeof GH_DEV!=='undefined'&&GH_DEV))$('#groundBtn').style.display='none';   // 개발용: 테스트 서버에서만
$('#quitBtn').addEventListener('click',()=>{show('#pause',false);showOver();});
$('#againBtn').addEventListener('click',startGame);
$('#homeBtn').addEventListener('click',()=>toLobby());
