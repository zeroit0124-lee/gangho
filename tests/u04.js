()=>{
 const t=window.__t;
 if(t.MUG.ygs.gr!==2||t.studyCost('ygs')!==15)throw Error('어검술 절세');
 const entries=Object.values(t.CS_DEF);
 if(entries.length!==109||entries.some(d=>!['쾌','중','환'].includes(d.nature)))throw Error('nature coverage');
 const mix=t.natureBonus(['sx','iyc','sj','leaf'].map(id=>({def:t.CS_DEF[id]})));
 if(mix.쾌!==.1||mix.중!==.05||mix.환!==.05)throw Error('nature stacks');
 if(entries.some(d=>d.el||d.yy||!d.natures.length||d.natures.length>2))throw Error('element or nature');
 if(Object.keys(t.SETS).length!==34||entries.filter(d=>d.common).length!==7)throw Error('art totals');
 if(t.mainArtState(['bd','cj','gt']).active||t.mainArtState(['sj','iyc','byt','cj']).active)throw Error('common set');
 const sample=t.natureBonus(['sj','tsap','sx','bud','iyc'].map(id=>({def:t.CS_DEF[id]})));
 if(sample.극!==.03||sample.중!==.1||sample.쾌!==.1||sample.환!==.05)throw Error('dual traits');
 const dex=document.createElement('div');t.mwCodex(dex,'mg');
 if(!dex.textContent.includes('어검술 절세 · 쾌 · 속도 +5%'))throw Error('nature label');
 const q={...t.DISC.load().list[0],permanentDamage:false},base=t.maxHpOf(q);
 q.permanentDamage=true;
 if(t.maxHpOf(q)!==Math.floor(base*.95)||t.maxHpOf(q)!==t.maxHpOf({...q,permanentDamage:true}))throw Error("nonstacking damage");
 if(t.waveKind(5)!=='elite'||t.waveKind(90)!=='boss'||t.waveKind(100)!=='final'||t.waveSeconds(6)!==13||t.waveSeconds(30)!==11)throw Error('wave');
 if(t.conflictOf({qi:{lock:'water'}},'tjh')!==''||t.conflictOf({qi:{lock:'yin'}},'iyc'))throw Error('conflict');
 const p=t.combatProfile({tal2:['sword3','sharp'],inherited:'iron'},'sword');
 if(p.weapon!==.15||p.sharp!==.05||p.iron!==.1)throw Error('combat');
 Object.assign(t.G,{wave:100,clear:true,kills:3,grade:5,elites:10,bosses:10,skipN:0});
 if(t.score()!==500015||t.runPay().passed!==100)throw Error('score');
}
