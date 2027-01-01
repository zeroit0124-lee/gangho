() => {
  const t=window.__t,q=t.DISC.load().list.at(-1);
  for(const ids of [['sj','sx','tsap'],['bd','bd2','bd3']]){
    if(!t.mainArtState([ids[0],null,ids[2],ids[1]]).active||
       t.mainArtState([ids[0],ids[1],ids[1]]).active||
       t.mainArtState([ids[0],ids[1],'iyc']).active)throw Error('main art combo');
    if(t.mainArtSlot({lv:19},{cs:ids}).classList.contains('active'))throw Error('locked main art');
  }
  const first=t.slotCands(q,0).map(c=>c.id);
  if(first.length!==22||Object.keys(t.SETS).some(id=>!first.includes(id)))throw Error('first slot coverage');
  const eq=t.newEq('sword');eq.cs[1]='mh';
  if(t.eqWith({...q,eq},0,{id:'mh'}).cs.join()!=='mh,,,,')throw Error('duplicate first');
  const normal=document.createElement('div'),ult=document.createElement('div');
  t.mwCodex(normal,'mg');t.mwCodex(ult,'ult');
  if(ult.querySelectorAll('.mwDexRow').length!==4||!ult.textContent.includes('Lv.30'))throw Error('ultimate tab');
  for(const n of ['태극검진','만천화우']){
    if(normal.textContent.includes(n)||!ult.textContent.includes(n))throw Error(n);
  }
  for(const [grade,ids] of [[0,["cj","gt","cps"]],[1,["ycg","ny","leaf"]],[2,["gj","mh","bud"]]]){
    for(const id of ids)if(t.MUG[id].gr!==grade)throw Error("grade "+id);
  }
  if(t.studyCost("mh")!==15||t.studyCost("gj")!==15||t.studyCost("cj")!==5)throw Error("research costs");
  if(t.slotGrid({q,E:q.eq}).children.length!==12||t.slotOpen(1).cs.join()!=='1,0,0,0,0'||t.slotOpen(29).ult||!t.slotOpen(30).ult)throw Error('slot gates');
  if(!['iyc','cj','gt','md','byt','chh'].every(id=>t.slotCands({...q,eq:t.newEq('dagger')},1).some(c=>c.id===id)))throw Error('common');
  if(t.setOf('sx')!=='sj'||t.setOf('iyc')!=='iyc')throw Error('sets');
  q.eq=t.eqWith(q,9,{id:'aura'});
  t.DISC.save();
}
