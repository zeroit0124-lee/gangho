()=>{
 const t=window.__t,q=t.DISC.load().list.at(-1),S=t.SECT.load();S.lv.elix=1;
 q.deviation=true;t.injure(q,'run');t.store.set('gh-geum','0');
 if(t.healOne(q))throw Error('unpaid');
 t.store.set('gh-geum','1');
 if(!t.healOne(q)||q.inj||!q.deviation||+t.store.get('gh-geum')||t.healOne(q))throw Error('treatment');
 q.deviation=false;t.DISC.save();
}
