/* ---------- 소식 (사용자 12/31): 로비 달력 단추. 공지와 출석 두 탭. 출석은 임무에서 옮겨 왔고 받는 규칙(하루 첫 접속, 우편)은 그대로다 ----------
   공지는 새 것을 맨 위에 더한다. id 는 다시 쓰지 않는다(읽음 표시에 쓴다). */
const NOTICE=[
  {id:'n19',d:'2027-01-01',t:'새 무기, 도',b:['느리지만 넓고 무겁게 베어 적을 밀쳐내는 도가 생겼습니다. 입문 단문도법은 처음부터 쓸 수 있고, 광풍쾌도와 패도무쌍은 장경각에서 연구합니다.','철방에서 도를 만들 수 있고, 도를 쓰는 제자도 찾아옵니다. 도법마다 비전무공이 하나씩 있습니다.','심법 이름을 다듬었습니다. 상승은 「공」, 절세는 「신공」으로 끝납니다. 효과와 숙련은 그대로입니다.']},
  {id:'n18',d:'2027-01-01',t:'심법 스물네 가지와 비전무공',b:['여덟 속성마다 입문·상승·절세 심법이 하나씩 생겼습니다. 상승과 절세는 저마다 다른 고유 효과를 지닙니다. 천독마공은 혼원공으로 이름이 바뀌었습니다.','비전무공이 18종으로 늘고 전투에서 눈에 보이는 오의가 되었습니다. 검법과 암기의 비전은 그 무공이 1초식일 때 힘을 냅니다. 숙련 S인 무공의 비전을 장경각에서 연구하세요.']},
  {id:'n17',d:'2027-01-01',t:'의사당 두 팀과 지도 임무',b:['의사당에서 두 팀을 짜고, 강호 지도에서 장소를 눌러 보냅니다. 협행과 호위도 이제 지도에 생깁니다.','길 위의 팀과 남은 시간이 지도에 보이고, 금자로 바로 끝낼 수 있습니다. 팀이 둘로 줄어든 만큼 한 번의 보상이 올랐습니다. Lv10 정원은 16명입니다.','팀을 누르면 임무를 하는 모습을 볼 수 있습니다. 돌아온 팀의 보상은 우편으로 오고, 팀은 바로 다시 보낼 수 있습니다.']},
  {id:'n16',d:'2027-01-01',t:'관문과 산적 습격',b:['장문전 Lv10에 관문을 지을 수 있습니다. 제자를 세 명까지 배치해 문파를 지키세요.','지도에 남겨 둔 산적과 마적이 쳐들어옵니다. 막지 못하면 장원에 쌓인 은자와 재료의 10%를 잃습니다. 「습격 중」 표시가 붙은 소굴을 먼저 토벌하면 습격이 사라집니다.']},
  {id:'n15',d:'2027-01-01',t:'강호 지도',b:['로비의 지도를 누르면 강호 전경이 펼쳐집니다. 지역을 골라 들어가 산채를 토벌하고 철광을 채굴하세요. 소림과 무당부터 마교와 북해빙궁까지 열네 지역에 자리 잡고 있습니다.','산적을 그냥 두면 농지와 철광을 빼앗깁니다. 장문전 Lv10부터는 다른 문파를 약탈할 수 있습니다.']},
  {id:'n14',d:'2027-01-01',t:'정리와 새 협행',b:['대련 코인과 레이드 코인이 무훈 코인 하나로 합쳐졌습니다. 가진 코인은 그대로 더해졌습니다.','비전 칸이 2칸으로 줄고, 일반 사냥터마다 자주 나오는 적이 달라졌습니다. 협행 「마음 수행」을 다녀오면 제자의 성격을 바꿀 수 있습니다.']},
  {id:'n13',d:'2027-01-01',t:'새 캐릭터 그림',b:['캐릭터를 새로 그렸습니다. 걷고 공격하는 동작이 생겼습니다.','문원에서 제자의 외형을 바꿀 때 남녀를 고를 수 있습니다.']},
  {id:'n12',d:'2027-01-01',t:'무공 강화가 달라졌습니다',b:['무공 강화에 시간이 걸립니다. +1은 10분, +10은 12시간이고 금자로 바로 끝낼 수 있습니다.','실패해도 단계는 그대로이고, 다음 성공률이 10%p 오릅니다. 이미 올린 단계는 바뀌지 않습니다.']},
  {id:'n11',d:'2027-01-01',t:'정예 사냥터 네 곳 추가',b:['남만·혈곡·독지·천산이 열렸습니다. 곳마다 적과 상태이상, 특산이 다릅니다.','특산은 다섯 곳을 합쳐 하루 2번 얻습니다. 독지에는 피독단과 요상단을 함께 챙기세요.']},
  {id:'n10',d:'2027-01-01',t:'정예 사냥터 · 북해',b:['일반 3등급에서 100파를 넘으면 정예 사냥터가 열립니다. 첫 번째는 북해입니다.','50파를 넘으면 신수의 정수를 얻습니다. 둔화와 내상을 거니 요상단을 챙기세요.']},
  {id:'n9',d:'2027-01-01',t:'장비 강화',b:['철방에서 장비를 강화할 수 있습니다. 하급 +3, 중급 +6, 명품 +10까지입니다.','실패해도 장비와 단계는 그대로이고, 다음 성공률이 10%p 오릅니다.']},
  {id:'n8',d:'2027-01-01',t:'상태이상과 약',b:['강호 2등급부터 정예와 보스가 상태이상을 겁니다. 출혈·내상·중독·화상·둔화·감전·혼란·봉혈 8가지입니다.','중독은 피독단으로, 나머지는 요상단으로 풉니다. 두 약 모두 전투 칸에 넣을 수 있고 의약당에서 만듭니다.']},
  {id:'n7',d:'2027-01-01',t:'천마레이드',b:['비무대에서 신승·검황·천마·혈마·독마 중 한 명과 직접 겨룹니다. 하루 3번입니다.','상대마다 통하지 않는 무공이 다릅니다. 천마는 암기에, 검황은 검에 강합니다.']},
  {id:'n6',d:'2027-01-01',t:'상점이 열렸습니다',b:['일반·금자 상점은 매일 0시, 대련·레이드 상점은 월요일 0시에 새 물건이 들어옵니다.','대련과 신수레이드에 참가하거나 주간 순위에 들면 전용 코인을 얻습니다.']},
  {id:'n5',d:'2026-12-31',t:'로비를 새로 정리했습니다',b:['임무·행낭·명인록을 왼쪽에 모았습니다.','공지와 출석은 우편 옆 달력에서 볼 수 있습니다.']},
  {id:'n4',d:'2026-12-31',t:'신수레이드 주간 순위',b:['그 주 최고 피해량으로 순위를 겨룹니다. 월요일 0시에 신수와 순위가 새로 시작합니다.','순위에 따라 은자와 신수의 정수를 우편으로 드립니다. 1위는 칭호 「신수를 꺾은 자」도 받습니다.']},
  {id:'n3',d:'2026-12-31',t:'철방 명품제작',b:['철방 Lv20부터 신수의 정수로 명품 장비를 만들 수 있습니다. 실패하지 않습니다.']},
  {id:'n2',d:'2026-12-31',t:'기본 호법 금분세수',b:['호법에서 내려온 무당·당문 호법을 은퇴시키면 상급 영약 1개를 받습니다.','은퇴는 되돌릴 수 없습니다.']},
  {id:'n1',d:'2026-12-31',t:'다른 유저와 대련',b:['배치해 둔 제자가 다른 유저의 상대로도 나옵니다. 순위에 따라 매주 보상을 드립니다.']}];
const noticeSeen=()=>new Set(String(store.get('gh-notice')||'').split(',')),noticeNew=()=>{const s=noticeSeen();return NOTICE.filter(n=>!s.has(n.id)).length;};
const attMail=()=>mailList().find(m=>m.src==='att'&&!m.got)||null;
const newsCount=()=>noticeNew()+(attMail()?1:0);
const newsBody=msScreen('newsM','공지와 출석');let newsTab='no',newsFresh=new Set();
function newsOpen(){msReady=true;msTick();const s=noticeSeen();newsFresh=new Set(NOTICE.filter(n=>!s.has(n.id)).map(n=>n.id));newsTab=newsFresh.size||!attMail()?'no':'att';show('#newsM',true);newsRender();}
function newsRender(){if(!$('#newsM').classList.contains('on'))return;const M=SECT.load().ms;newsBody.textContent='';
  const tabs=el_('div','msTabs'),body=el_('div','msBodyIn');tabs.setAttribute('role','tablist');
  for(const [k,n] of [['no','공지'],['att','출석']]){const b=btn_('msTab',n,()=>{newsTab=k;SND.sfx('sfx_click');newsRender();});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(newsTab===k));if(k==='att'&&attMail()||k==='no'&&noticeNew())b.append(el_('i','newsDot'));tabs.append(b);}
  if(newsTab==='att'){msAtt(M,body);const m=attMail(),why=m&&mailBlocked(m),b=btn_('msGo newsGet',m?why||m.title+' 보상 받기':'오늘 보상을 받았습니다',()=>{if(!mailTake(m.id))return;newsRender();msPaint();devToast('','출석 보상을 받았습니다');});b.disabled=!m||!!why;body.append(b);}
  else{for(const n of NOTICE){const e=el_('article','newsRow'),h=el_('div','msTop'),t=el_('b',null,n.t);if(newsFresh.has(n.id))t.append(el_('em','newsNew','새 소식'));h.append(t,el_('small',null,n.d.slice(5).replace('-','.')));e.append(h);for(const p of n.b)e.append(el_('p',null,p));body.append(e);}
    if(noticeNew()){store.set('gh-notice',NOTICE.map(n=>n.id).join(','));msPaint();tabs.querySelector('.newsDot')?.remove();if(attMail()&&!tabs.lastChild.querySelector('.newsDot'))tabs.lastChild.append(el_('i','newsDot'));}}
  const cols=el_('div','msCols');cols.append(tabs,body);newsBody.append(msHead('newsM','공지 · 출석'),cols);}
