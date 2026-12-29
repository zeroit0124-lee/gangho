()=>{
 const t=window.__t;
 const q={...t.DISC.load().list[0],permanentDamage:false},base=t.maxHpOf(q);
 q.permanentDamage=true;
 if(t.maxHpOf(q)!==Math.floor(base*.95)||t.maxHpOf(q)!==t.maxHpOf({...q,permanentDamage:true}))throw Error("nonstacking damage");
 if(t.waveKind(5)!=='elite'||t.waveKind(90)!=='boss'||t.waveKind(100)!=='final'||t.waveSeconds(6)!==13||t.waveSeconds(30)!==11)throw Error('wave');
 if(t.conflictOf({qi:{lock:'water'}},'tjh')!=='clash'||t.conflictOf({qi:{lock:'yin'}},'iyc'))throw Error('conflict');
 const p=t.combatProfile({tal2:['sword3','sharp'],inherited:'iron'},'sword');
 if(p.weapon!==.15||p.sharp!==.05||p.iron!==.1||t.runSafe())throw Error('combat');
 Object.assign(t.G,{wave:100,clear:true,kills:3,grade:5,elites:10,bosses:10,skipN:0});
 if(t.score()!==500015||t.runPay().passed!==100)throw Error('score');
}
