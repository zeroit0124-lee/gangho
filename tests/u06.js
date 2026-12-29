()=>{
 const t=window.__t,S=t.SECT.load(),q=t.DISC.load().list[0];
 if(t.unlockLv('lib')!==3||t.unlockLv('quest')!==8||t.BUILD_PAR(30)!==7||t.bdTime('main',2)!==360)throw Error('build');
 if(t.bdCost("train",2)!==1150||t.bdCost("main",6)!==10057||t.bdCost("bank",10)!==Math.round(6000*1.15**9))throw Error("V2 cost");
 S.lv.bank=1;
 const a={t:'dep',b:'bank'};
 if(!t.asgSet(a,q.id)||t.asgGet(a)!==q.id||Math.abs(t.dangEff('bank')-t.officerEff(q,'bank')/2)>1e-6)throw Error('deputy');
 t.asgSet(a,null);
}
