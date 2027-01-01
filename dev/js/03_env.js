/* ---------- 테스트 서버 (/dev/ 경로 또는 ?dev=1) ---------- */
// 저장 키를 ghdev- 로 분리하고, 서버 기능(랭킹·로그인·저장·선물)은 20_net 의 SB_ON 에서 끈다.
const GH_DEV=/\/dev(\/|$)/.test(location.pathname)||/[?&]dev=1(&|$)/.test(location.search);
/* 본섭과 똑같이 하기 (사용자 2027-01-02): 테스트 서버에서 배율·모집 확률·지급·테스트 도구를 끄고 본섭 규칙으로 논다. 저장은 ghlive- 로 따로 둔다. 설정에서 켜고 끈다 */
const LIVE_KEY='ghmode',GH_LIVE=GH_DEV&&(()=>{try{return localStorage.getItem(LIVE_KEY)==='live';}catch(_){return false;}})(),DEV_RULE=GH_DEV&&!GH_LIVE,SAVE_PRE=GH_LIVE?'ghlive-':'ghdev-';
/* 바꾸고 새로 연다. 처음 켤 때는 계정 이름만 가져오고 문파와 재화는 새로 시작한다 */
function liveMode(on){try{if(on&&localStorage.getItem('ghlive-acct')==null)for(const k of ['acct','name','nick','agree','ids','pin','pid','sect','mute']){const v=localStorage.getItem('ghdev-'+k);if(v!=null)localStorage.setItem('ghlive-'+k,v);}localStorage.setItem(LIVE_KEY,on?'live':'');}catch(_){}location.reload();}
const LIVE_NET=false;   // 본섭 묶음(tools/build_live.py)에서만 참
/* 경험치·숙련 획득 배율은 여기 한 곳. 테스트 서버만 ×100 (사용자 12/27 22:45). 판 안의 기(레벨 업) 경험치에는 쓰지 않는다 */
const DEV_X=100,xgain=v=>DEV_RULE?v*DEV_X:v;
/* 전투 드랍 배율도 여기 한 곳. 테스트 서버만 ×100. 확률이 100%를 넘으면 그만큼 여러 개 (15% → 15개). dropN(확률) = 떨어지는 개수 */
const DROP_X=DEV_RULE?100:1,dropN=(p,rnd=Math.random)=>{const e=p*DROP_X,n=Math.floor(e+1e-9);return n+(rnd()<e-n?1:0);};
if(GH_DEV){
  const mk=k=>typeof k==='string'&&k.startsWith('gh-')?SAVE_PRE+k.slice(3):k;
  for(const f of ['get','set','del']){const o=store[f];store[f]=function(k,v){return o.call(store,mk(k),v);};}
  // 테스트 저장 세대. 값을 바꾸면 다음 접속 때 ghdev- 저장만 한 번 비운다. 운영 저장(gh-)은 건드리지 않는다.
  const DEV_SAVE='v2-2';
  try{if(localStorage.getItem('ghdev-build')!==DEV_SAVE){
    for(const k of Object.keys(localStorage))if(k.startsWith('ghdev-'))localStorage.removeItem(k);
    localStorage.setItem('ghdev-build',DEV_SAVE);}}catch(_){}
  document.body.insertAdjacentHTML('beforeend','<div id="devBadge" style="position:fixed;left:50%;top:0;transform:translateX(-50%);white-space:nowrap;z-index:2147483647;pointer-events:none;padding:0 6px;border-radius:0 0 4px 4px;background:'+(GH_LIVE?'rgba(30,90,200,.8)':'rgba(200,30,40,.75)')+';color:#fff;font:bold 7px/8px sans-serif">'+(GH_LIVE?'본섭과 같은 규칙 · 테스트 서버':'테스트 서버 · 경험치 등 ×'+DEV_X+' · 서버 저장 안 됨')+'</div>');
  document.title='[테스트] '+document.title;
}
