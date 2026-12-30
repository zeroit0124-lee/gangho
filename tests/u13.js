()=>{
 const t=window.__t,S=t.SECT.load(),p=t.prodData(S);
 for(const k of ['bank','mine','herb','elix','arm']){
   for(const [level,n] of [[0,0],[1,1],[9,1],[10,2],[19,2],[20,3],[30,3]]){
     if(t.slotsOf(k,'wk',level)!==n)throw Error(k+' workers '+level);
   }
 }
 S.lv.mine=S.lv.bank=S.lv.herb=10;
 t.sectTick2(S,t.DISC.load(),48);
 for(const k of ['ore','hy','herb'])if(Math.abs(p[k]-12*t.prodRate(k))>.001)throw Error('storage '+k);
 if(S.cash!==t.bankRate()*12)throw Error('bank limit');
 p.sh=2;
 if(t.prodHarvest('herb',()=>0).san!==2||t.prodHarvest('herb',()=>0).san)throw Error('rare harvest');
 t.productionSummary(document.createElement('div'),'mine');
}
