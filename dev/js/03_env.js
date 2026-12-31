/* ---------- 테스트 서버 (/dev/ 경로 또는 ?dev=1) ---------- */
// 저장 키를 ghdev- 로 분리하고, 서버 기능(랭킹·로그인·저장·선물)은 20_net 의 SB_ON 에서 끈다.
const GH_DEV=/\/dev(\/|$)/.test(location.pathname)||/[?&]dev=1(&|$)/.test(location.search);
/* 경험치·숙련 획득 배율은 여기 한 곳. 테스트 서버만 ×100 (사용자 12/27 22:45). 판 안의 기(레벨 업) 경험치에는 쓰지 않는다 */
const DEV_X=100,xgain=v=>GH_DEV?v*DEV_X:v;
/* 전투 드랍 배율도 여기 한 곳. 테스트 서버만 ×100. 확률이 100%를 넘으면 그만큼 여러 개 (15% → 15개). dropN(확률) = 떨어지는 개수 */
const DROP_X=GH_DEV?100:1,dropN=(p,rnd=Math.random)=>{const e=p*DROP_X,n=Math.floor(e+1e-9);return n+(rnd()<e-n?1:0);};
if(GH_DEV){
  const mk=k=>typeof k==='string'&&k.startsWith('gh-')?'ghdev-'+k.slice(3):k;
  for(const f of ['get','set','del']){const o=store[f];store[f]=function(k,v){return o.call(store,mk(k),v);};}
  // 테스트 저장 세대. 값을 바꾸면 다음 접속 때 ghdev- 저장만 한 번 비운다. 운영 저장(gh-)은 건드리지 않는다.
  const DEV_SAVE='v2-2';
  try{if(localStorage.getItem('ghdev-build')!==DEV_SAVE){
    for(const k of Object.keys(localStorage))if(k.startsWith('ghdev-'))localStorage.removeItem(k);
    localStorage.setItem('ghdev-build',DEV_SAVE);}}catch(_){}
  document.body.insertAdjacentHTML('beforeend','<div id="devBadge" style="position:fixed;right:0;top:50%;transform:translateY(-50%);white-space:nowrap;writing-mode:vertical-rl;z-index:2147483647;pointer-events:none;padding:5px 0;border-radius:3px 0 0 3px;background:rgba(200,30,40,.75);color:#fff;font:bold 8px/9px sans-serif">테스트 서버 · 경험치·숙련·드랍 ×'+DEV_X+' · 서버 저장 안 됨</div>');
  document.title='[테스트] '+document.title;
}
