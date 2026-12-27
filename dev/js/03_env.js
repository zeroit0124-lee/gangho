/* ---------- 테스트 서버 (/dev/ 경로 또는 ?dev=1) ---------- */
// 저장 키를 ghdev- 로 분리하고, 서버 기능(랭킹·로그인·저장·선물)은 20_net 의 SB_ON 에서 끈다.
const GH_DEV=/\/dev(\/|$)/.test(location.pathname)||/[?&]dev=1(&|$)/.test(location.search);
/* 경험치·숙련 획득 배율은 여기 한 곳. 테스트 서버만 ×50 (사용자 2026-12-27). 판 안의 기(레벨 업) 경험치에는 쓰지 않는다 */
const DEV_X=50,xgain=v=>GH_DEV?v*DEV_X:v;
if(GH_DEV){
  const mk=k=>typeof k==='string'&&k.startsWith('gh-')?'ghdev-'+k.slice(3):k;
  for(const f of ['get','set','del']){const o=store[f];store[f]=function(k,v){return o.call(store,mk(k),v);};}
  document.body.insertAdjacentHTML('beforeend','<div id="devBadge" style="position:fixed;right:0;top:50%;transform:translateY(-50%);white-space:nowrap;writing-mode:vertical-rl;z-index:2147483647;pointer-events:none;padding:5px 0;border-radius:3px 0 0 3px;background:rgba(200,30,40,.75);color:#fff;font:bold 8px/9px sans-serif">테스트 서버 · 경험치·숙련 ×'+DEV_X+' · 서버 저장 안 됨</div>');
  document.title='[테스트] '+document.title;
}
