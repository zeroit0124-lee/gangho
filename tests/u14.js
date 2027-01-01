()=>{
 const t=window.__t,S=t.SECT.load();S.lv.quest=10;S.b.quest=2;t.sectTick();
 const L=t.DISC.load().list,a=L[0].id,b=L[1].id;t.teamSet(0,0,a);t.teamSet(1,0,b);
 if(!t.teamSet(1,1,a)||t.teamData()[0].includes(a)||t.teamSet(2,0,a)||t.teamSet(0,3,a))throw Error('one team each');
 t.pyoData().push({k:'near',qs:[a],until:1,rew:1234});const r=t.pyoData()[0];
 if(!t.pyoClaim(r)||t.pyoClaim(r))throw Error('payout');
}
