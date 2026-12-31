()=>{
 const t=window.__t,S=t.SECT.load();S.lv.quest=10;S.b.quest=2;t.sectTick();t.qbData().cards=[{id:1,k:'near'},{id:2,k:'bandit'}];
 const a=t.missionTeam('pyo','near'),b=t.missionTeam('quest','bandit');
 if(!a.length||!b.length||a.length>2||t.pyoData().length||t.qbData().run.length)throw Error('dispatch preview');
 if(!t.pyoStart('near',a)||t.missionTeam('quest','bandit').some(id=>a.includes(id)))throw Error('double assignment');
 const r=t.pyoData()[0];r.until=1;
 if(t.qbSlots().used!==1)throw Error('shared slots');
 if(!t.pyoClaim(r)||t.pyoClaim(r))throw Error('payout');
}
