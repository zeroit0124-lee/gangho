()=>{
 const t=window.__t,S=t.SECT.load(),p=t.prodData(S);
 S.lv.mine=S.lv.bank=S.lv.herb=10;
 t.sectTick2(S,t.DISC.load(),48);
 for(const k of ['ore','hy','herb'])if(Math.abs(p[k]-12*t.prodRate(k))>.001)throw Error('storage '+k);
 if(S.cash!==t.bankRate()*12)throw Error('bank limit');
 p.sh=2;
 if(t.prodHarvest('herb',()=>0).san!==2||t.prodHarvest('herb',()=>0).san)throw Error('rare harvest');
 t.productionSummary(document.createElement('div'),'mine');
}
