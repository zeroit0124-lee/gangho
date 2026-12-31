()=>{
 const t=window.__t,S=t.SECT.load(),bag=t.bagOf();
 S.lv.arm=30;bag.mat.ore=10000;bag.mat.hy=10000;t.store.set('gh-gold','999999');
 for(const p of ['w','a','c']){
  if(!t.armStart(p,'n','sword',0))throw Error('craft '+p);
  t.armData().jobs[0].until=1;
  const o=t.armClaim(0),item=bag.it.find(i=>i.p===p);
  if(o.item.p!==p||t.armClaim(0)||t.enhDo(item.u)||item.en)throw Error('enh');
  if(!(p==='c'?t.eqSell(item.u):t.eqDismantle(item.u)))throw Error('salvage');
 }
}
