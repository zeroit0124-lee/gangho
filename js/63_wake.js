/* ---------- 전투 깨달음과 기본 절세 (사용자 2027-01-01 밤·2027-01-02) ----------
   강호 전투를 하면 그 판의 주무공 계열에 깨달음이 쌓이고, 100%가 되면 그 계열의 기본 절세 1초식을 바로 익힌다.
   2·3초식은 그 뒤 장경각에서 공용 비급 조각으로 연구한다. 깨닫기 전에는 연구할 수 없다(이미 한 초식이라도 익힌 무공은 그대로).
   저장 = SECT.d.wake {계열: 0~100}. 수치는 임시값 */
const WAKE={need:100,clear:10,grade:.1,min:5};   // 100파를 모두 넘기면 clear %, 등급마다 +grade 배, min 파를 넘겨야 쌓인다
const WAKE_ART={slash:['mk','검 베기'],thrust:['nj','검 찌르기'],throw:['tlm','투척'],poison:['mist','독공'],blade:['pd','도'],spear:['bs','창'],staff:['hm','봉'],axe:['gc','대부'],fist:['my','권장']};
const WAKE_OF=Object.fromEntries(Object.entries(WAKE_ART).map(([l,[k]])=>[k,l]));
const WAKE_POISON=['md','chh',...POISON_ART];   // 하나라도 차고 있으면 독공으로 본다
const wakeOf=(l,S=SECT.load())=>(S.wake||={})[l]||0;
/* 장착한 초식으로 계열을 정한다: 1초식의 무기와 모양 */
function wakeLine(cs){const d=CS_DEF[cs?.[0]];if(!d)return null;if(d.w==='dagger')return cs.some(k=>k&&WAKE_POISON.includes(setOf(k)))?'poison':'throw';return d.w==='sword'?(d.basic==='thrust'?'thrust':'slash'):d.sub||d.w;}
/* 깨달았는가. 기본 절세가 아닌 무공은 언제나 참 */
const wakeOk=k=>!WAKE_OF[k]||groupSkills(k).some(id=>DISC.own(id));
const wakeTxt=k=>'전투 깨달음 '+Math.floor(wakeOf(WAKE_OF[k]))+'% · '+(n=>n+(/[투척독공창봉장]$/.test(n)?'으로':'로'))(WAKE_ART[WAKE_OF[k]][1])+' 싸우면 오릅니다';
const wakeGain=(passed,grade=1)=>passed<WAKE.min?0:Math.round(WAKE.clear*Math.min(100,passed)/100*(1+WAKE.grade*(grade-1))*10)/10;
/* 얻기. 돌려주는 값 = {k, add, now, done} */
function wakeAdd(l,v,S=SECT.load()){const k=WAKE_ART[l]?.[0];if(!k||!(v>0)||wakeOk(k))return null;const now=Math.min(WAKE.need,Math.round((wakeOf(l,S)+v)*10)/10),done=now>=WAKE.need;S.wake[l]=now;
  if(done){const id=groupSkills(k)[0],ref=MUG[id].ref;if(ref){MG.load().unl[ref]=1;MG.save();}DISC.load().own[id]=1;DISC.save();}SECT.save();return{k,add:v,now,done};}
/* 판이 끝났을 때: 제자로 싸운 판만. 결과 화면에 보일 줄을 돌려준다 */
function wakeRun(passed){const q=G.fighter?.k==='head'?G.fighter.q:null;if(!q)return[];const o=wakeAdd(wakeLine(q.eq?.cs),wakeGain(passed,G.grade||1));if(!o)return[];
  if(o.done){SND.sfx('sfx_level_up');return[['전투 깨달음',studyName(o.k)+' 습득']];}return[['전투 깨달음',studyName(o.k)+' '+Math.floor(o.now)+'% (+'+o.add+')']];}
