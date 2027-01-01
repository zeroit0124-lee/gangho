/* ---------- 본섭 규칙 (tools/build_live.py 가 만든 파일). 테스트 서버의 배율·지급·도구가 없다 ---------- */
const GH_DEV=false,GH_LIVE=false,DEV_RULE=false,LIVE_NET=true,SAVE_PRE='gh-';
const xgain=v=>v,DROP_X=1,dropN=(p,rnd=Math.random)=>{const n=Math.floor(p+1e-9);return n+(rnd()<p-n?1:0);};
const rlGold=()=>{},rlRun=()=>{};
