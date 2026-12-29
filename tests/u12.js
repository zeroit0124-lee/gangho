()=>{
 const t=window.__t,S=t.SECT.load(),D=t.DISC.load(),a=D.list[1],b=D.list.at(-1);
 S.lv.elder=1;a.qi.years=40;b.deviation=true;b.permanentDamage=true;
 if(!t.procedureStart('calm',a,b)||!t.fightBlock(a)||t.procedureStart('wash',a,b))throw Error('lock');
 const j=t.procedureList()[0];
 if(t.procedurePrice(j)!==8||t.procedureFinish(j))throw Error('timer');
 t.store.set('gh-geum','8');
 if(!t.procedureFinish(j,true)||t.procedureFinish(j,true)||b.deviation||!b.permanentDamage||!a.inj||Math.abs(a.qi.years-20)>.01)throw Error('procedure');
}
