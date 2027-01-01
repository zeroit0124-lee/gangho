/* ---------- 계정 삭제 (사용자 2027-01-02): 설정에서 두 번 확인한 뒤 계정·문파·제자·기록을 서버와 이 기기에서 모두 지운다 ----------
   본섭은 비밀번호 네 자리를 다시 넣어야 한다. 서버에서 지우지 못하면 이 기기도 지우지 않는다. 서버 = docs/server/account_dev.sql */
async function accDelete(pin){
  LNET.leave=1;for(let i=0;i<30&&LNET.st==='load';i++)await new Promise(r=>setTimeout(r,100));   // 지도를 올리는 중이면 끝난 뒤에
  let st='ok';if(duelNetOn()&&(LIVE_NET||netMe())){try{st=(await netRpc('delete',{p_name:netName(),p_key:LIVE_NET?pin:netKey()})).status;}catch(e){console.warn('delete',e);st='net';}}else if(LIVE_NET)st='net';
  if(st!=='ok'&&st!=='none'){LNET.leave=0;return{bad:'비밀번호가 맞지 않습니다. 10번 틀리면 10분간 잠깁니다',locked:'여러 번 틀려 10분간 잠겼습니다',badpin:'숫자 네 자리를 넣어 주세요'}[st]||'서버에 연결되지 않아 지우지 못했습니다. 아무것도 지워지지 않았습니다';}
  ghMute=true;clearTimeout(ghT);ghT=0;store.set=()=>{};   // 새로 열리기 전에 다시 저장되지 않게
  try{Object.keys(localStorage).filter(k=>k.startsWith(SAVE_PRE)).forEach(k=>localStorage.removeItem(k));}catch(_){}
  location.reload();return'';}
/* 설정 창의 단추. card = 설정 창 안, close = 닫기 */
function accDelBtn(card,close){return btn_('sbtn accDel','계정 삭제',()=>{
  const lead=(...x)=>{card.textContent='';card.append(el_('p','accDelT','계정 삭제'),...x);};
  const ask=()=>{const w=LIVE_NET?'':'삭제',inp=el_('input','accDelIn'),err=el_('p','accDelE'),go=btn_('sbtn accDel','영구 삭제',async()=>{go.disabled=no.disabled=true;err.textContent='지우는 중입니다';const r=await accDelete(inp.value.trim());if(r){err.textContent=r;no.disabled=false;inp.value='';paint();}}),no=btn_('sbtn sub','취소',close),paint=()=>{go.disabled=w?inp.value.trim()!==w:!/^[0-9]{4}$/.test(inp.value.trim());};
    inp.type=w?'text':'password';inp.maxLength=4;inp.autocomplete='off';if(!w)inp.inputMode='numeric';inp.setAttribute('aria-label',w?'삭제라고 적기':'비밀번호 네 자리');inp.addEventListener('input',paint);err.setAttribute('role','alert');paint();
    lead(el_('p',null,w?'정말 지우려면 「'+w+'」라고 적어 주세요.':'정말 지우려면 비밀번호 네 자리를 넣어 주세요.'),inp,err,go,no);inp.focus();};
  lead(el_('p',null,'「'+(ACC.id||'무명객')+'」 계정의 문파, 제자, 무공, 재화와 대련·레이드·명인록 기록이 모두 지워집니다.'),el_('p','dlgSmall','지우면 되돌릴 수 없습니다.'),btn_('sbtn accDel','계속',ask),btn_('sbtn sub','취소',close));});}
