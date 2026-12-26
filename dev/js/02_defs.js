/* ---------- 데이터 ---------- */
const ET={
 wolf:{hp:12,spd:66,r:14,exp:1,dmg:1,col:'#8a8a96'},
 bat:{hp:8,spd:74,r:13,exp:1,dmg:1,col:'#6fa8ff',fly:1},
 bandit:{hp:26,spd:48,r:15,exp:2,dmg:1,col:'#a8703f'},
 murim:{hp:44,spd:56,r:17,exp:3,dmg:1,col:'#7a5a40'},
 magyo:{hp:78,spd:63,r:14,exp:4,dmg:1,col:'#c04060'},
 elite:{hp:520,spd:120,r:26,exp:40,dmg:1,col:'#e8e8f0',elite:1},
 boss:{hp:2200,spd:44,r:38,exp:220,dmg:2,col:'#8a8270',boss:1}
};
const IT={
 heal:{ch:'藥',name:'금창약',lab:'HP +30%',col:'#ff6b6b',w:40,desc:'생명력 30% 회복'},
 bomb:{ch:'爆',name:'벽력탄',lab:'BOMB',col:'#ff9a4d',w:14,desc:'주변 적 섬멸'},
 maxhp:{ch:'丹',name:'대환단',lab:'HP +50%',col:'#f2c94a',w:8,desc:'생명력 50% 회복'},
 lvup:{ch:'靈',name:'공청석유',lab:'LV UP',col:'#6fc3ff',w:10,desc:'즉시 레벨업'},
 atk:{ch:'力',name:'투신부',lab:'ATK UP',col:'#ff6070',w:13,desc:'15초간 공격력 +50%'},
 spd:{ch:'風',name:'경공비급',lab:'SPD UP',col:'#7be0b0',w:12,desc:'15초간 이동속도 +40%'},
 aspd:{ch:'速',name:'쾌공부',lab:'ATK SPD UP',col:'#c59bff',w:13,desc:'15초간 공격속도 +40%'},
 magnet:{ch:'吸',name:'흡성석',lab:'MAGNET',col:'#5ad1e6',w:10,desc:'맵의 모든 경험치 구슬을 끌어당김'}
};
const ICONDEF={"magnet":{"rows": ["................", "................", "..aaaa....aaaa..", "..awwa....awwa..", "..awwa....awwa..", "..aaaa....aaaa..", "..arra....arra..", "..arra....arra..", "..arra....arra..", "..arraa..aarra..", "..arrraaaarrra..", "...arrrrrrrra...", "....aRRRRRRa....", ".....aaaaaa.....", "................", "................"], "pal": {"a": "#141b1b", "w": "#e6edf3", "r": "#e0414f", "R": "#a8283a"}},"heal": {"rows": ["................", "......aaaa......", "......abba......", ".......aa.......", "......arra......", ".....arrrra.....", ".....arwrra.....", "......arra......", ".....arrrra.....", "....arrrrrra....", "....arwrrrra....", "....arrrrrra....", "....arrrrRra....", ".....aRRRRa.....", "......aaaa......", "................"], "pal": {"a": "#141b1b", "b": "#8a5a32", "r": "#e0414f", "R": "#a8283a", "w": "#ffd0d6"}}, "bomb": {"rows": ["................", "...........y....", "..........yoy...", "...........n....", "..........n.....", "......aaaan.....", "....aakkkkaa....", "...akkwkkkkka...", "..akkwwkkkkkka..", "..akwkkkkkkkka..", "..akkkkkkkkkka..", "..akkkkkkkkdda..", "...akkkkkkdda...", "....aakkkdaa....", "......aaaa......", "................"], "pal": {"a": "#141b1b", "k": "#3a3a48", "w": "#8a8aa0", "d": "#24242e", "y": "#ffe066", "o": "#ff8a3d", "n": "#8a5a32"}}, "maxhp": {"rows": ["................", "................", "......aaaa......", "....aayyyyaa....", "...ayYYyyyyya...", "..ayYyyrryyyya..", "..ayyyrrrryyya..", "..ayyyyrryyyya..", "..ayyyyyyyyyya..", "..addyyyyyydda..", "...adddyyddda...", "....aaddddaa....", "......aaaa......", "................", "................", "................"], "pal": {"a": "#141b1b", "y": "#f2c94a", "Y": "#fff2b0", "d": "#c08a2a", "r": "#c8323c"}}, "lvup": {"rows": ["................", "................", ".......aa.......", "......abba......", ".....abWbba.....", "....abWbbbba....", "...abWbbbbbba...", "...abWbbbbbba...", "...abbbbbbbda...", "...abbbbbbdda...", "...aabbbbddaa...", ".....aaddaa.....", ".....aaaaaa.....", "................", "................", "................"], "pal": {"a": "#141b1b", "b": "#6fc3ff", "W": "#ffffff", "d": "#3a7fd0"}}, "atk": {"rows": ["................", "....aaaaaaaa....", "....ayyyyyya....", "....ayrrrrya....", "....ayyrryya....", "....ayrrrrya....", "....ayyrryya....", "....ayrryrra....", "....ayyyyyya....", "....ayyrryya....", "....ayyrryya....", "....ayyyyyya....", "....aaaaaaaa....", ".......aa.......", ".......ar.......", "................"], "pal": {"a": "#141b1b", "y": "#f2d77a", "r": "#c8323c"}}, "spd": {"rows": ["................", "................", "..aaaaaaaaaaaa..", "..aGggggggggga..", "..aGgwwwwwwgga..", "..aGgwkkkkwgga..", "..aGgwwwwwwgga..", "..aGggggggggga..", "..aGgggJJgggga..", "..aGggJggJggga..", "..aGggggggggga..", "..awwwwwwwwwwa..", "..aaaaaaaaaaaa..", "................", "................", "................"], "pal": {"a": "#141b1b", "G": "#2f6346", "g": "#57b38a", "J": "#a6edc9", "w": "#efe6d8", "k": "#3a3a48"}}, "aspd": {"rows": ["................", "....aaaaaaaa....", "....appppppa....", "....appppvpa....", "....apppvvpa....", "....appvvppa....", "....apvvpppa....", "....appvvppa....", "....apppvvpa....", "....appppvpa....", "....appppppa....", "....appppppa....", "....aaaaaaaa....", ".......aa.......", ".......av.......", "................"], "pal": {"a": "#141b1b", "p": "#d4bff5", "v": "#5a2f86"}}};
const ICON={};for(const k in ICONDEF){const c=document.createElement('canvas');c.width=16;c.height=16;const g=c.getContext('2d');const d=ICONDEF[k];d.rows.forEach((r,y)=>{for(let x=0;x<16;x++){const ch=r[x];if(ch==='.')continue;g.fillStyle=d.pal[ch];g.fillRect(x,y,1,1);}});ICON[k]=c;}
function badge(x,y,txt,col,sz){ctx.font='800 '+(sz||11)+'px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(txt).width+10,h=(sz||11)+6;ctx.fillStyle='rgba(12,10,14,.82)';ctx.fillRect((x-w/2)|0,(y-h/2)|0,w|0,h);ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.strokeRect(((x-w/2)|0)+.5,((y-h/2)|0)+.5,(w|0)-1,h-1);ctx.fillStyle=col;ctx.fillText(txt,x,y+.5);ctx.textBaseline='alphabetic';}
{const ig=document.getElementById('itemGuide');if(ig)for(const k in IT){const d=IT[k],el=document.createElement('div');el.className='ig';const c=document.createElement('canvas');c.width=16;c.height=16;c.getContext('2d').drawImage(ICON[k],0,0);const b=document.createElement('b');b.textContent=d.name+' ';const lab=document.createElement('i');lab.textContent=d.lab;lab.style.color=d.col;const sm=document.createElement('small');sm.textContent=d.desc;const top=document.createElement('div');top.append(b,lab);el.append(c,top,sm);ig.append(el);}}
const BUFFN={atk:['ATK UP','#ff6070'],spd:['SPD UP','#7be0b0'],aspd:['ATK SPD UP','#c59bff']};
const MAXUP=8,MAXE=320,MAXP=700,MAXT=70,MAXG=380;
const UPS={
 dang:[
  {name:'암기 추가',ic:'sk_cnt_d',hz:'雙',d:()=>`한 번에 던지는 암기 ${P.cnt}개 → ${P.cnt+1}개`,ap:()=>{P.cnt++;}},
  {name:'속사',ic:'sk_rate_d',hz:'疾',d:()=>`발사 간격 ${P.rate.toFixed(2)}초 → ${(P.rate*0.86).toFixed(2)}초`,ap:()=>{P.rate*=0.86;}},
  {name:'관일표',ic:'sk_pierce_d',hz:'穿',d:()=>`비도가 일직선상의 적을 꿰뚫음 ${P.pierce}명 → ${P.pierce+1}명`,ap:()=>{P.pierce++;}},
  {name:'단장독침',ic:'sk_poison_d',hz:'毒',d:()=>`비도에 독을 바른다. 맞은 적이 3초간 중첩당 초당 ${P.poison?(3+3*P.poison)+' → ':''}${3+3*(P.poison+1)} 피해 (최대 3중첩)`,ap:()=>{P.poison++;}},
  {name:'만천독무',ic:'sk_mist',hz:'霧',lock:'mist',max:5,d:()=>`지나간 자리에 독안개 ${P.mist?(P.mist+' → '):''}${P.mist+1}단계 (범위·피해 증가)`,ap:()=>{P.mist++;}},
  {name:'천독마공',ic:'sk_ult_d',hz:'天',lock:'tdg',max:5,d:()=>`독기 폭발 ${P.tdg?(P.tdg+' → '):''}${P.tdg+1}단계 (범위·피해 증가, 주기 단축)`,ap:()=>{P.tdg++;}},
  {name:'연환비도',ic:'sk_bounce_d',hz:'連',d:()=>`맞힌 뒤 가장 가까운 적에게 튕겨 추가 타격 ${P.bounce}회 → ${P.bounce+1}회 (5레벨마다 등장)`,ap:()=>{P.bounce++;},every5:1}],
 hwasan:[
  {name:'검기 확장',ic:'sk_range_h',hz:'廣',d:()=>`타격 반경 ${Math.round(P.range)} → ${Math.round(P.range*1.08)}`,ap:()=>{P.range*=1.08;}},
  {name:'쾌검',ic:'sk_fast_h',hz:'快',d:()=>`타격 간격 ${P.swing.toFixed(2)}초 → ${(P.swing*0.92).toFixed(2)}초`,ap:()=>{P.swing*=0.92;}},
  {name:'어검술',ic:'sk_fly_h',hz:'御',d:()=>`베기마다 비검 ${P.fly||0}자루 → ${(P.fly||0)+1}자루, 관통 ${P.fly?2+P.fly:0} → ${3+(P.fly||0)}명`,ap:()=>{P.fly=(P.fly||0)+1;}},
  {name:'이연참',ic:'sk_dbl_h',hz:'連',d:()=>`벨 때 ${Math.round(Math.min(.75,.15*P.dbl)*100)}% → ${Math.round(Math.min(.75,.15*(P.dbl+1))*100)}% 확률로 한 번 더 벤다 (막타 제외)`,ap:()=>{P.dbl++;}},
  {name:'월하난무',ic:'sk_moon',hz:'月',lock:'moon',max:5,d:()=>`달빛 검기 ${P.moon?(2+P.moon)+'줄기 → ':''}${3+P.moon}줄기 (주기 단축)`,ap:()=>{P.moon++;}},
  {name:'태극혜검',ic:'sk_neigong',hz:'劍',lock:'tjh',max:5,d:()=>`태극 검진 ${P.tjh?(P.tjh+' → '):''}${P.tjh+1}단계 (범위·지속 증가, 주기 단축)`,ap:()=>{P.tjh++;}},
  {name:'태극연환',ic:'sk_multi_h',hz:'多',d:()=>`한 번에 베는 적 ${P.targets}명 → ${P.targets+1}명 (5레벨마다 등장)`,ap:()=>{P.targets+=1;},every5:1}]
};
const FALLBACK={name:'내공 증진',ic:'sk_tiandi',hz:'氣',d:()=>'모든 무공 완성. 공격력 +'+Math.round(Math.max(.02,.1-.02*P.ng)*100)+'% (찍을수록 줄어듦)',ap:()=>{P.bonus+=Math.max(.02,.1-.02*P.ng);P.ng++;}};
const rand=(a,b)=>a+Math.random()*(b-a);
const need=l=>Math.floor(4+(l-1)*4+Math.pow(l-1,1.6));
const fmt=n=>Math.round(n).toLocaleString('ko-KR');
const mmss=s=>{s=Math.floor(s);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}if(window.ghSync)window.ghSync(k);},del(k){try{localStorage.removeItem(k);}catch(e){}}};

