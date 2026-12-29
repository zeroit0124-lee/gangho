()=>{
 const t=window.__t,q=t.DISC.load().list[0],cv=document.createElement('canvas');
 cv.width=81;cv.height=64;
 const ctx=cv.getContext('2d');ctx.fillStyle='#262549';ctx.fillRect(0,0,81,64);
 const before=t.dyeCanvas(cv,'hwasan',q.look).toDataURL(),stats=JSON.stringify(t.jl(q));
 Object.assign(q.look,{hairShape:'bun',robeShape:'cape'});
 if(before===t.dyeCanvas(cv,'hwasan',q.look).toDataURL()||stats!==JSON.stringify(t.jl(q)))throw Error('look');
 t.DISC.save();
}
