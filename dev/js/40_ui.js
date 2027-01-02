/* ---------- 사운드 ---------- */
/* 로비의 좁은 재화 칸: 천만부터는 만 단위로 줄인다 */
const bigTxt=n=>n>=1e7?fmt(Math.floor(n/1e4))+'만':fmt(n);
const SND=(()=>{const A={"bgm_battle": "assets/95fed9179829.mp3", "bgm_boss": "assets/ae6df8416131.mp3", "bgm_lobby": "assets/f4f3f83c665d.mp3", "bgm_result": "assets/b2bca38a8e1e.mp3", "bgm_title": "assets/d38c3f78d367.mp3", "sfx_boss_spawn": "assets/fdf40e94f717.mp3", "sfx_click": "assets/55a262cb80b5.mp3", "sfx_construction": "assets/3b5f9d5e7f29.mp3", "sfx_dart": "assets/3be6e74e5e91.mp3", "sfx_dash": "assets/311adf909265.mp3", "sfx_hurt": "assets/9ae1d7b17cf7.mp3", "sfx_level_up": "assets/66529948e49d.mp3", "sfx_monster_hit": "assets/5ed7c026579a.mp3", "sfx_pickup": "assets/f845e31abd92.mp3", "sfx_poison_burst": "assets/68907479ef93.mp3", "sfx_poison_needle": "assets/32a4ee07f247.mp3", "sfx_reward": "assets/923fea133b36.mp3", "sfx_sword_energy": "assets/aefa2147620a.mp3", "sfx_sword_slash": "assets/ad3652fc4184.mp3", "sfx_sword_spin": "assets/ae52d1e4ba01.mp3", "sfx_upgrade": "assets/91ded252f1a4.mp3", "sfx_warning": "assets/af5ab3c7a611.mp3"},D={"bgm_battle": 29.09090625, "bgm_boss": 27.4285625, "bgm_lobby": 21.81815625, "bgm_result": 18.94734375, "bgm_title": 26.66665625, "sfx_boss_spawn": 2.4, "sfx_click": 0.07, "sfx_construction": 0.6, "sfx_dart": 0.13, "sfx_dash": 0.3, "sfx_hurt": 0.45, "sfx_level_up": 1.4, "sfx_monster_hit": 0.16, "sfx_pickup": 0.4, "sfx_poison_burst": 1.1, "sfx_poison_needle": 0.4, "sfx_reward": 0.7, "sfx_sword_energy": 0.8, "sfx_sword_slash": 0.28, "sfx_sword_spin": 0.75, "sfx_upgrade": 0.8, "sfx_warning": 0.9};
  let ac=null,master,bgmG,sfxG,curSrc=null,curG=null,curK='',want='',muted=store.get('gh-mute')==='1';const buf={},last={};
  function init(){if(ac)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{ac=new C();}catch(_){return;}
    master=ac.createGain();master.gain.value=muted?0:1;master.connect(ac.destination);bgmG=ac.createGain();bgmG.gain.value=0.42;bgmG.connect(master);sfxG=ac.createGain();sfxG.gain.value=0.85;sfxG.connect(master);
    const order=Object.keys(A).sort((a,b)=>(a===want?-1:b===want?1:0));
    for(const k of order){const ok=d=>{buf[k]=d;if(k===want&&curK!==k)play(k);};const dec=ab=>{try{const pr=ac.decodeAudioData(ab,ok,()=>{});if(pr&&pr.then)pr.catch(()=>{});}catch(_){}};
      if(A[k].indexOf('assets/')===0){fetch(A[k]).then(r=>r.arrayBuffer()).then(dec).catch(()=>{});}else{const bin=atob(A[k]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);dec(u.buffer);}}}
  function lead(d,k){const ch=d.getChannelData(0),lim=Math.min(ch.length,Math.round(d.sampleRate*0.08));let i=0;while(i<lim&&Math.abs(ch[i])<1e-4)i++;return i/d.sampleRate;}
  function play(k){if(!ac||!buf[k])return;const t=ac.currentTime;
    if(curSrc){const g=curG,s=curSrc;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+0.6);try{s.stop(t+0.65);}catch(_){}}
    const d=buf[k],s=ac.createBufferSource(),g=ac.createGain();s.buffer=d;s.loop=true;const t0=lead(d,k),len=D[k]||d.duration;s.loopStart=t0;s.loopEnd=Math.min(d.duration,t0+len);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+0.8);s.connect(g);g.connect(bgmG);s.start(t,t0);curSrc=s;curG=g;curK=k;}
  function bgm(k){want=k;if(k!==curK&&buf[k])play(k);}
  function sfx(k,o){if(!ac||muted||!buf[k]||ac.state!=='running')return;o=o||{};const now=ac.currentTime,gap=o.gap==null?0.03:o.gap;if(last[k]&&now-last[k]<gap)return;last[k]=now;
    const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[k];s.playbackRate.value=o.rate||1;g.gain.value=o.vol==null?1:o.vol;s.connect(g);g.connect(sfxG);s.start(now);}
  function setMute(m){muted=m;store.set('gh-mute',m?'1':'0');if(master)master.gain.setTargetAtTime(m?0:1,ac.currentTime,0.05);document.querySelectorAll('.sndT').forEach(b=>{b.setAttribute('aria-pressed',String(!m));if(b.dataset.lab)b.textContent=m?'소리 켜기':'소리 끄기';});}
  function unlock(){init();if(ac&&ac.state==='suspended'&&!document.hidden)ac.resume().catch(()=>{});}
  ['pointerdown','keydown','touchend'].forEach(ev=>addEventListener(ev,unlock,{capture:true,passive:true}));
  document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{});});
  function scene(){let k;if($('#start').classList.contains('on'))k='bgm_title';else if($('#lobby').classList.contains('on'))k='bgm_lobby';else if(state==='over')k='bgm_result';else if(P&&G.boss&&!G.boss.dead)k='bgm_boss';else if(P)k='bgm_battle';else k='bgm_title';if(k!==want)bgm(k);}
  return{sfx,bgm,scene,setMute,get muted(){return muted;}};})();
document.querySelectorAll('.sndT').forEach(b=>b.addEventListener('click',()=>SND.setMute(!SND.muted)));SND.setMute(SND.muted);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.dataset.dev&&!b.closest('#hud')&&!b.classList.contains('opt'))SND.sfx('sfx_click',{vol:.55});},true);

const UIA={"logo": "assets/7573169f5158.webp", "r_gold": "assets/af9f57b8f11f.webp", "r_gem": "assets/2135c4fdeb67.webp", "r_jade": "assets/9f46401ade7f.webp", "i_mail": "assets/5748815726eb.webp", "i_bell": "assets/4062426d00c4.webp", "i_gear": "assets/74a899d6982f.webp", "m_battle": "assets/311c5b018a02.webp", "m_char": "assets/cd199ab8911b.webp", "m_skill": "assets/20c973fbdf51.webp", "m_mugong": "assets/e969351257b3.webp", "m_equip": "assets/b2d656aca811.webp", "m_dex": "assets/afb33045927e.webp", "m_achv": "assets/35ba254b744d.webp", "m_shop": "assets/eef1135d50e8.webp", "p_main": "assets/ui-panel-main.webp", "p_tab": "assets/c75892806da3.webp", "p_banner": "assets/f0b6def5893c.webp", "p_paper": "assets/4e13a7d3d5d5.webp", "p_plate": "assets/2749d5c0e47f.webp", "rf_purple": "assets/2e0932ec8568.webp", "rf_blue": "assets/e34fbbf5caaf.webp", "rf_gold": "assets/6260a07e9f06.webp", "rf_red": "assets/f7a69d00869f.webp", "b_ex": "assets/921377775351.webp", "b_new": "assets/4e9f029a641a.webp", "b_hot": "assets/d4b088e15d3c.webp", "bar_lv": "assets/381989afdc87.webp", "btn_start": "assets/btn-start.webp", "btn_form": "assets/cd3cb822996e.webp", "btn_up": "assets/02ced187a524.webp", "btn_promo": "assets/ea7e8600af43.webp", "btn_ok": "assets/a5d2b18cb71d.webp", "btn_no": "assets/dc715295ecd6.webp", "btn_lock": "assets/a956af3c5683.webp"};
const PV2={"bg": "assets/lobby-bg-p.webp", "logo": "assets/15bf7c38fd9f.webp", "prof": "assets/9f0c0f652e17.webp", "r_gold": "assets/511d6c77c379.webp", "r_silver": "assets/f69c3cda6a76.webp", "banner1": "assets/886b07bcd46e.webp", "banner2": "assets/63df425f98a1.webp", "m_sect": "assets/206c22f9eaad.webp", "m_member": "assets/0f3ef60acb57.webp", "m_union": "assets/216d70d8b9bd.webp", "m_battle": "assets/5110259f5dda.webp", "m_train": "assets/626748e90524.webp", "m_build": "assets/5a7a446450a4.webp", "m_expand": "assets/9b7cf7e43dc1.webp", "m_research": "assets/e64de353238c.webp", "m_shop": "assets/f656bc99cae4.webp", "s_gear": "assets/1acb8faf9f0e.webp", "s_sound": "assets/8a00aeaa52c4.webp", "s_mail": "assets/9bbab6e6901c.webp", "s_trophy": "assets/9d54ab3f435c.webp", "s_cal": "assets/6523f81848be.webp", "s_gift": "assets/376c86fdf344.webp", "s_scroll": "assets/f6a267d00b47.webp", "plate": "assets/4ee62865578d.webp"};
// 가려진 로비와 메뉴 그림은 브라우저가 표시 시점에 읽는다.
document.querySelectorAll('#lobby img, img[data-ui],img[data-pv2]').forEach(im=>{im.loading='lazy';});
document.querySelectorAll('[data-pv2]').forEach(e=>{e.src=PV2[e.dataset.pv2];});document.querySelectorAll('[data-pv2bg]').forEach(e=>{e.style.backgroundImage='url("'+PV2[e.dataset.pv2bg]+'")';});
const BG={pstart:'assets/4936d43e802c.webp',plobby:'assets/b1ae2c66b4e6.webp',start:'assets/34308f017658.webp',lobby:'assets/lobby-bg-l.webp'};
document.querySelectorAll('[data-ui]').forEach(e=>{e.src=UIA[e.dataset.ui];});
document.querySelectorAll('[data-bg]').forEach(e=>{const u=BG[e.dataset.bg];if(e.tagName==='IMG')e.src=u;else e.style.backgroundImage='url("'+u+'")';});
const ACC={get id(){return (store.get('gh-name')||'').trim();},get nick(){return (store.get('gh-nick')||'').trim();},get gold(){return +(store.get('gh-gold')||0)||0;},get geum(){return +(store.get('gh-geum')||0)||0;},get scroll(){return +(store.get('gh-scroll')||0)||0;},get aexp(){return +(store.get('gh-aexp')||0)||0;}};
const accLv=x=>{let L=1,need=1500;while(x>=need){x-=need;L++;need=Math.round(need*1.25);}return{L,cur:x,need};};
let zTT=0;function devToast(nm,txt){SND.sfx('sfx_construction',{vol:.7});const t=[...document.querySelectorAll('.screen.on .z-toast')].filter(e=>e.offsetParent).pop()||$('#lobby .z-toast');t.textContent=txt||(nm+' · 개발중입니다');t.classList.add('on');clearTimeout(zTT);zTT=setTimeout(()=>t.classList.remove('on'),1500);}
document.querySelectorAll('#start [data-dev],#lobby [data-dev]').forEach(b=>b.addEventListener('click',()=>devToast(b.dataset.dev)));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.close,false)));
/* 시작 화면 */
const acId=$('#acId'),acNick=$('#acNick'),acMsg=$('#acMsg'),acAgree=$('#acAgree');
acId.value=ACC.id;acNick.value='';
let agreed=store.get('gh-agree')==='1';const setAgree=v=>{agreed=v;acAgree.setAttribute('aria-checked',String(v));$('#pAgree').setAttribute('aria-checked',String(v));store.set('gh-agree',v?'1':'0');};setAgree(agreed);
acAgree.addEventListener('click',()=>setAgree(!agreed));
$('#acTerms').addEventListener('click',()=>show('#terms',true));
$('#termsOk').addEventListener('click',()=>{setAgree(true);show('#terms',false);});
let dupOk='',dupWarn='';
const say=(t,c)=>{for(const m of [acMsg,$('#pMsg')]){m.textContent=t;m.className='z-msg'+(c?' '+c:'');}};
acId.addEventListener('input',()=>{dupOk='';say('');});
function checkId(){/* 아이디 정책 확정 전: 막지 않고 정리만 해서 통과 */
  let id=acId.value.replace(/[<>\s]/g,'').slice(0,8);if(!id)id=ACC.id||('무명객'+Math.floor(Math.random()*900+100));
  acId.value=id;if(typeof pId!=='undefined'&&pId)pId.value=id;dupOk=id;say('');return true;}
$('#acDup').addEventListener('click',checkId);
function goLobby(){consReturn();document.querySelectorAll('#csM,#injM').forEach(e=>e.classList.remove('on'));state='title';$('#hud').classList.remove('on');['#over','#pause','#lvup','#start','#dex','#terms','#skillM','#rankM','#mgM','#mwM','#infoM','#huntM','#fdM','#mlM','#msM'].forEach(s=>show(s,false));show('#lobby',true);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);orient();lobbyInfo();renderBoards();heroLoop();}
const toLobby=goLobby;
function enter(){const ae=document.activeElement;if(ae&&ae.blur)ae.blur();kbLock(false);if((!acId.value.trim()||dupOk!==acId.value.trim())&&!checkId())return;
  if(!agreed){say('이용약관 및 개인정보처리방침에 동의해 주세요.','bad');return;}
  const id=acId.value.trim(),nick='',typed=acNick.value.trim();
  if(!SB_ON){finishEnter(id,nick);return;}
  const saved=store.get('gh-acct')===id?store.get('gh-pin'):null,pin=typed||saved;
  if(!pin){say('비밀번호 숫자 4자리를 입력해 주세요. 처음 쓰는 아이디면 지금 입력한 번호로 계정이 만들어집니다.','bad');acNick.focus();return;}
  if(!/^[0-9]{4}$/.test(pin)){say('비밀번호는 숫자 4자리예요.','bad');return;}
  say('접속 중…');$('#acStart').disabled=true;
  ghLogin(id,pin).then(j=>{$('#acStart').disabled=false;
    if(j.status==='ok'||j.status==='new'){say('');store.set('gh-pin',pin);adoptSave(id,j.save);acNick.value=pNick.value='';finishEnter(id,nick);if(j.status==='new')setTimeout(()=>banner('계정 생성','「'+id+'」 · 비밀번호를 잊지 마세요'),300);}
    else say(j.status==='bad'?(typed?'비밀번호가 맞지 않아요. (10번 틀리면 10분간 잠깁니다)':'비밀번호를 입력해 주세요.'):j.status==='locked'?'여러 번 틀려 10분간 잠겼어요. 잠시 뒤 다시 시도해 주세요.':'아이디나 비밀번호 형식이 맞지 않아요.','bad');})
  .catch(()=>{$('#acStart').disabled=false;say('');store.set('gh-pin',pin);acNick.value=pNick.value='';finishEnter(id,nick);setTimeout(()=>banner('오프라인','서버에 연결할 수 없어 이 기기 기록으로 시작합니다'),300);});}
function ghClaim(){const id=ACC.id,pin=store.get('gh-pin');if(!SB_ON||!id||!pin||store.get('gh-acct')!==id)return;
  ghRpc('gh_claim',{p_name:id,p_pin:pin}).then(j=>{const g=j&&j.gift;if(!g||!Object.keys(g).length)return;
    const r={};if(+g.gold|0)r.gold=+g.gold|0;if(+g.geum|0)r.geum=+g.geum|0;if(+g.scroll|0)r.scroll=+g.scroll|0;
    {const c=cardClean(g.cards);if(c.length)r.cards=c;}   // 제자 카드 [{apt, tal}]
    if(Object.keys(r).length){mailSend({src:'gift',title:g.msg?String(g.msg).slice(0,40):'운영자의 선물',r});SECT.save();ghSyncNow();lobbyInfo();mailRender();SND.sfx('sfx_reward');devToast('','선물이 우편으로 도착했습니다');}}).catch(()=>{});}
setInterval(()=>{if(state==='title')ghClaim();},60000);
function finishEnter(id,nick){setTimeout(ghClaim,1200);store.set('gh-name',id);if(nick)store.set('gh-nick',nick);$('#nm').value=id;goLobby();}
/* ---------- 계정 (아이디 + 4자리 비밀번호) · 진행 저장 ---------- */
const SYNCK=['gh-sect2','gh-mg2','gh-aexp','gh-best','gh-geum','gh-gold','gh-mg','gh-scroll','gh-sect','gh-nick'];
let ghBad=0,ghMute=false,ghT=0,pinCtx=null;
const ghLogin=(id,pin)=>ghRpc('gh_login',{p_name:id,p_pin:pin});
function snapSave(){const o={};for(const k of SYNCK){const v=store.get(k);if(v!=null)o[k]=v;}const t=store.get('gh-sat');if(t)o['gh-sat']=t;o['gh-ver']='286';return o;}   // gh-sat = 마지막으로 바뀐 때
function adoptSave(id,sv){const has=sv&&typeof sv==='object'&&Object.keys(sv).length>0,prev=store.get('gh-acct'),newer=has&&prev===id&&(+store.get('gh-sat')||0)>(+sv['gh-sat']||0);ghMute=true;
  if(newer)setTimeout(ghSyncNow,100);   // 이 기기의 기록이 더 새것이면(서버에 못 올린 채 끝남) 덮어쓰지 않고 다시 올린다
  else if(has){if(sv['gh-sat'])store.set('gh-sat',String(sv['gh-sat']));else store.del('gh-sat');for(const k of SYNCK){if(sv[k]!=null)store.set(k,String(sv[k]));else store.del(k);}}
  else if(prev&&prev!==id){for(const k of SYNCK)if(k!=='gh-sect')store.del(k);}
  ghMute=false;store.set('gh-acct',id);MG.d=null;DISC.d=null;SECT.d=null;localBest=+(store.get('gh-best')||0)||0;
  const s2=store.get('gh-sect');if(s2==='dang'||s2==='hwasan')sect=s2;if(!has)setTimeout(ghSyncNow,100);}
function ghSyncNow(ka){clearTimeout(ghT);ghT=0;const id=ACC.id,pin=store.get('gh-pin');if(!SB_ON||!id||!pin||store.get('gh-acct')!==id)return;
  const sv=snapSave(),big=ka&&new Blob([JSON.stringify(sv)]).size>60000;   // 창을 닫으며 보내는 것은 64KB까지만 된다
  ghRpc(LIVE_NET?'gh2_save':'gh_save',{p_name:id,p_pin:pin,p_save:sv},ka&&!big).then(r=>{if(r==='ok'){ghBad=0;return;}if(!ghBad++)devToast('','서버에 저장되지 않았습니다. 이 기기에는 남아 있습니다');ghT=setTimeout(ghSyncNow,60000);}).catch(()=>{ghT=setTimeout(ghSyncNow,30000);});}
window.ghSync=k=>{if(ghMute||!SYNCK.includes(k))return;if(SB_ON&&typeof SNOW==='function')store.set('gh-sat',String(Math.round(SNOW())));clearTimeout(ghT);ghT=setTimeout(ghSyncNow,2500);};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&ghT)ghSyncNow(true);});
const pinIn=$('#pinIn'),pinMsg=$('#pinMsg');
function pinSay(t,ok){pinMsg.textContent=t;pinMsg.className='pinmsg'+(ok?' ok':'');}
function openPin(id,nick,why){pinCtx={id,nick};$('#pinT').textContent='「'+id+'」 비밀번호';
  $('#pinD').innerHTML='처음 쓰는 아이디면 지금 입력한 <b>숫자 4자리</b>로 계정이 만들어집니다.<br>이미 쓰던 아이디면 그 비밀번호를 입력하세요.<br>같은 아이디·비밀번호로 다른 기기에서도 이어서 할 수 있어요.';
  pinIn.value='';pinSay(why==='bad'?'비밀번호가 바뀌었어요. 다시 입력해 주세요.':why==='locked'?'여러 번 틀려 10분간 잠겼어요.':'');$('#pinOk').disabled=false;show('#pinM',true);setTimeout(()=>pinIn.focus(),60);}
function closePin(){show('#pinM',false);pinCtx=null;const ae=document.activeElement;if(ae&&ae.blur)ae.blur();kbLock(false);}
async function pinGo(){if(!pinCtx)return;const pin=pinIn.value.trim();if(!/^[0-9]{4}$/.test(pin)){pinSay('숫자 4자리를 입력해 주세요.');return;}
  const {id,nick}=pinCtx;$('#pinOk').disabled=true;pinSay('확인 중…',true);
  try{const j=await ghLogin(id,pin);
    if(j.status==='ok'||j.status==='new'){store.set('gh-pin',pin);adoptSave(id,j.save);closePin();finishEnter(id,nick);if(j.status==='new')setTimeout(()=>banner('계정 생성','「'+id+'」 · 비밀번호를 잊지 마세요'),300);return;}
    pinSay(j.status==='bad'?'비밀번호가 맞지 않아요. (10번 틀리면 10분간 잠깁니다)':j.status==='locked'?'여러 번 틀려 10분간 잠겼어요. 잠시 뒤 다시 시도해 주세요.':'아이디나 비밀번호 형식이 맞지 않아요.');}
  catch(e){store.set('gh-pin',pin);closePin();finishEnter(id,nick);setTimeout(()=>banner('오프라인','서버에 연결할 수 없어 이 기기 기록으로 시작합니다'),300);return;}
  $('#pinOk').disabled=false;}
$('#pinOk').addEventListener('click',pinGo);$('#pinNo').addEventListener('click',closePin);
pinIn.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();pinGo();}});
pinIn.addEventListener('input',()=>{pinIn.value=pinIn.value.replace(/\D/g,'').slice(0,4);});
$('#acStart').addEventListener('click',enter);
/* 키보드: 입력 중엔 화면 크기를 고정하고, 닫히면 원래대로 */
let kbH=0,kbW=0;
function kbLock(on){const de=document.documentElement,b=document.body;
  if(on){if(kbH)return;kbH=stage.clientHeight;kbW=stage.clientWidth;Object.assign(stage.style,{position:'absolute',inset:'auto',left:'0',top:'0',width:kbW+'px',height:kbH+'px'});de.style.overflow=b.style.overflow='auto';b.style.height=kbH+'px';}
  else{if(!kbH)return;kbH=0;['position','inset','left','top','width','height'].forEach(k=>stage.style[k]='');de.style.overflow=b.style.overflow='';b.style.height='';
    const fix=()=>{window.scrollTo(0,0);de.scrollTop=0;b.scrollTop=0;resize();orient();};fix();setTimeout(fix,80);setTimeout(fix,400);}}
document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('input:not([type=hidden])'))kbLock(true);});
document.addEventListener('focusout',e=>{if(e.target.matches&&e.target.matches('input'))setTimeout(()=>{const a=document.activeElement;if(!a||!a.matches||!a.matches('input:not([type=hidden])'))kbLock(false);},60);});
if(window.visualViewport){let vh0=visualViewport.height;visualViewport.addEventListener('resize',()=>{const h=visualViewport.height;if(kbH&&h>vh0+80&&h>=kbH*0.85){const a=document.activeElement;if(a&&a.blur)a.blur();kbLock(false);}vh0=h;});}

/* 세로형 */
const pId=$('#pId'),pNick=$('#pNick');pId.value=acId.value;pNick.value=acNick.value;
pId.addEventListener('input',()=>{acId.value=pId.value;dupOk='';say('');});pNick.addEventListener('input',()=>{pNick.value=pNick.value.replace(/\D/g,'').slice(0,4);acNick.value=pNick.value;});
acId.addEventListener('input',()=>{pId.value=acId.value;});acNick.addEventListener('input',()=>{acNick.value=acNick.value.replace(/\D/g,'').slice(0,4);pNick.value=acNick.value;say('');});
[pId,pNick].forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();enter();}}));
$('#pAgree').addEventListener('click',()=>setAgree(!agreed));$('#pTerms').addEventListener('click',()=>show('#terms',true));$('#pStart').addEventListener('click',enter);
$('#pzStart').addEventListener('click',startGame);
$('#pzRank').addEventListener('click',()=>{renderBoards();show('#rankM',true);});
$('#pzSkill').addEventListener('click',()=>openMg());
document.querySelectorAll('.lzs2,.lzs3').forEach(b=>b.addEventListener('click',()=>{sect=b.dataset.s;store.set('gh-sect',sect);DISC.setUse(0);lobbyInfo();}));
$('#pzDex').addEventListener('click',()=>show('#dex',true));

[acId,acNick].forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();enter();}}));
/* 로비 */
$('#lzDex').addEventListener('click',()=>show('#dex',true));
const BIGI={};
/* 긴 이름은 잘리지 않게 칸에 맞춰 글자를 줄인다 */
function fitNames(){const pn=$('#pzName'),ps=$('#pzSub'),ln=$('#lzName').parentElement;
  if(pn.dataset.full){pn.textContent=pn.dataset.full;ps.textContent=ps.dataset.full;}
  const shrink=(e,min)=>{e.style.fontSize='';if(!e.clientWidth)return;let fs=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth&&fs>min){fs-=.5;e.style.fontSize=fs+'px';}};
  shrink(pn,pn.dataset.split?9:7);shrink(ln,7);shrink(ps,8);
  /* 「이름 · 문파명」이 가장 작은 글씨로도 안 들어가면 문파명은 둘째 줄로 (나눈 뒤 두 줄 다시 맞춤) */
  if(pn.clientWidth&&pn.scrollWidth>pn.clientWidth&&pn.dataset.split){const [a,b]=JSON.parse(pn.dataset.split);pn.textContent=a;ps.textContent=b;shrink(pn,9);shrink(ps,8);}}
/* 로비 칸·직위 칸의 긴 이름. 폭은 Range 실측(정수인 scrollWidth 는 1px 안쪽 넘침을 놓친다).
   로비 칸은 늘 한 줄(7px 까지 축소), 직위 칸은 8.5px 까지 줄이고 넘치면 네 글자씩 두 줄 */
const textOver=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width>e.getBoundingClientRect().width+.01;};
function fitCards(){for(const e of document.querySelectorAll('.lbSlot b,.mwSeat b')){e.style.cssText='';if(!e.clientWidth)continue;e.style.whiteSpace='nowrap';const seat=!!e.closest('.mwSeat');let fs=parseFloat(getComputedStyle(e).fontSize);
    while(textOver(e)&&fs>(seat?8.5:7)){fs-=.25;e.style.fontSize=fs+'px';}if(seat&&textOver(e)){e.style.whiteSpace='normal';e.style.wordBreak='break-all';e.style.fontSize='9px';e.style.lineHeight='1.15';e.style.maxWidth=(Math.ceil(e.textContent.length/2)+.3)+'em';}}}
addEventListener('resize',()=>requestAnimationFrame(()=>{fitNames();fitCards();}));if(document.fonts)document.fonts.ready.then(()=>{fitNames();fitCards();});
function lobbyInfo(){requestAnimationFrame(fitNames);requestAnimationFrame(()=>ldPaint());$('#nm').value=ACC.id;const SS=SECT.load(),sn=SS.founded?SS.name:'',who=(ACC.id||'무명객')+(sn?' · '+sn:'');$('#lzName').textContent=who;$('#lzNick').textContent=ACC.nick?'별호 「'+ACC.nick+'」':'최고 점수 '+fmt(localBest);
  const a=accLv(ACC.aexp);$('#lzLv').textContent='Lv.'+a.L;$('#lzExp').style.width=(a.cur/a.need*100).toFixed(1)+'%';$('#lzGold').textContent=bigTxt(ACC.gold);$('#lzGeum').textContent=fmt(ACC.geum);$('#lzScroll').textContent=fmt(ACC.scroll);
  $('#lzSectN').textContent=discLabel();
  document.querySelectorAll('.lzs,.lzs2,.lzs3').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.s===sect)));$('#pzSectN').textContent=discLabel();
  {const pn=$('#pzName'),ps=$('#pzSub'),sub=ACC.nick?'별호 「'+ACC.nick+'」':'최고 점수 '+fmt(localBest);pn.textContent=sn?who:'Lv.'+a.L+' '+who;ps.textContent=(sn?'Lv.'+a.L+' · ':'')+sub;
    pn.dataset.full=pn.textContent;ps.dataset.full=ps.textContent;pn.dataset.split=sn?JSON.stringify([ACC.id||'무명객',sn+' · Lv.'+a.L]):'';}$('#pzGold').textContent=bigTxt(ACC.gold);$('#pzGeum').textContent=fmt(ACC.geum);$('#pzScroll').textContent=fmt(ACC.scroll);
  const pc=$('#lzPf'),g=pc.getContext('2d');const draw=im=>{g.clearRect(0,0,160,160);g.imageSmoothingEnabled=true;const k=230/im.height;g.drawImage(im,80-im.width*k/2,-8,im.width*k,im.height*k);};
  const draw2=im=>{draw(im);const p2=$('#pzPf');if(p2){const g2=p2.getContext('2d');g2.clearRect(0,0,160,160);g2.drawImage(pc,0,0);}};if(BIGI[sect])draw2(BIGI[sect]);else loadImg(PASSETS[sect+'_big']).then(im=>{BIGI[sect]=im;draw2(im);}).catch(()=>{});if(window.lobbyPick)lobbyPick();}
document.querySelectorAll('.lzs').forEach(b=>b.addEventListener('click',()=>{sect=b.dataset.s;store.set('gh-sect',sect);DISC.setUse(0);lobbyInfo();}));
let heroOn=false;function heroLoop(){if(heroOn)return;heroOn=true;const c=$('#lzHero'),g=c.getContext('2d');let lastFrame=-1;
  const tick=t=>{if(!$('#lobby').classList.contains('on')){heroOn=false;return;}
    // 숨 쉬는 동작은 초당 열 장이면 충분하다
    const frameIndex=Math.floor(t/100);
    if(frameIndex===lastFrame){requestAnimationFrame(tick);return;}
    lastFrame=frameIndex;g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';const H=PSPR.dang&&lbHeroLook();
    if(H){g.globalAlpha=.45;g.fillStyle='#000';g.beginPath();g.ellipse(480,858,170,30,0,0,6.283);g.fill();g.globalAlpha=1;heroPaint(g,...H,0,490,866,{u:2.5,bob:.5-.5*Math.cos(t/480)});}
    const c2=$('#pzHero');if(c2&&c2.offsetParent){const g2=c2.getContext('2d');g2.clearRect(0,0,c2.width,c2.height);g2.drawImage(c,0,0);}
    requestAnimationFrame(tick);};requestAnimationFrame(tick);}

