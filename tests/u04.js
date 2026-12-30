()=>{
 const t=window.__t;
 if(t.MUG.ygs.gr!==2||t.studyCost('ygs')!==15)throw Error('어검술 절세');
 const entries=Object.values(t.CS_DEF);
 if(entries.length!==26||entries.some(d=>!['쾌','중','환'].includes(d.nature)))throw Error('nature coverage');
 const mix=t.natureBonus(['sx','iyc','sj','leaf'].map(id=>({def:t.CS_DEF[id]})));
 if(mix.쾌!==.06||mix.중!==.03||mix.환!==.03)throw Error('nature stacks');
 const dex=document.createElement('div');t.mwCodex(dex,'mg');
 if(!dex.textContent.includes('어검술 절세 · 쾌 · 속도 +3%'))throw Error('nature label');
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
