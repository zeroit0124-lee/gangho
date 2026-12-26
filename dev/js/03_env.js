/* ---------- 테스트 서버 (/dev/ 경로 또는 ?dev=1) ---------- */
// 저장 키를 ghdev- 로 분리하고, 서버 기능(랭킹·로그인·저장·선물)은 20_net 의 SB_ON 에서 끈다.
const GH_DEV=/\/dev(\/|$)/.test(location.pathname)||/[?&]dev=1(&|$)/.test(location.search);
if(GH_DEV){
  const mk=k=>typeof k==='string'&&k.startsWith('gh-')?'ghdev-'+k.slice(3):k;
  for(const f of ['get','set','del']){const o=store[f];store[f]=function(k,v){return o.call(store,mk(k),v);};}
  document.body.insertAdjacentHTML('beforeend','<div id="devBadge" style="position:fixed;right:0;top:58%;writing-mode:vertical-rl;z-index:2147483647;pointer-events:none;padding:6px 0;border-radius:4px 0 0 4px;background:rgba(200,30,40,.75);color:#fff;font:bold 10px/14px sans-serif">테스트 서버</div>');
  document.title='[테스트] '+document.title;
}
