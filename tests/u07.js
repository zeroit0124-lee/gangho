()=>{
 const t=window.__t,S=t.SECT.load(),D=t.DISC.load(),[m,q]=D.list;
 S.lv.train=1;t.asgSet({t:'trn',b:'train',i:0},q.id);m.pf={sj:1e6};S.kyo.train=[{q:m.id,f:'sword'}];
 const b=t.trainBonus(q);
 if(b.of('sj')<=b.of('ny'))throw Error('individual coaching');
 S.kyo.train=[];
 const id=q.eq.cs[0],v=q.pf[id]||0;
 t.sectTick2(S,D,1);
 if(!(q.pf[id]>v))throw Error('unassisted training');
 S.trn=[];q.post=null;
}
