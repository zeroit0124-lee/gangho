/* ---------- QA 훅 (?test=1 이면서 localhost 또는 테스트 서버일 때만) ---------- */
if(/[?&]test=1(&|$)/.test(location.search)&&(GH_DEV||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)))window.__t={
  get G(){return G},get P(){return P},get DISC(){return DISC},get SECT(){return SECT},get MUG(){return MUG},get MG(){return MG},
  get state(){return state},store,openLevelUp,choose,spawnEnemy,showOver,startGame,
  GH_DEV:()=>GH_DEV,
};
