() => {
  const t=window.__t,q=t.DISC.load().list.at(-1);
  if(t.slotGrid({q,E:q.eq}).children.length!==15||t.slotOpen(1).cs.join()!=='1,0,0,0,0'||t.slotOpen(29).ult||!t.slotOpen(30).ult)throw Error('slot gates');
  if(!t.slotCands({...q,eq:t.newEq('dagger')},1).some(c=>c.id==='iyc'))throw Error('common');
  if(t.setOf('sx')!=='sj'||t.setOf('iyc')!=='iyc')throw Error('sets');
  q.eq=t.eqWith(q,9,{id:'aura'});
  t.DISC.save();
}
