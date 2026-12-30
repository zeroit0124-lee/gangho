async () => {
  const t=window.__t;
  await t.passetsP;
  function check(ok,m){if(!ok)throw Error('U05 '+m)}
  const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
  const result={};
  for(const body of ['hwasan','dang']){
    const base=t.PSPR[body],seen=new Set();
    for(const [hairShape] of t.HAIR_STYLES)for(const [robeShape] of t.ROBE_STYLES)
    for(const hair of Object.keys(t.DYE.hair))for(const robe of Object.keys(t.DYE.robe)){
      const cv=t.dyeCanvas(base.idle[0].n,body,{hairShape,robeShape,hair,robe});
      const data=pixels(cv);
      check(data.some((v,i)=>i%4===3&&v),'empty frame');
      seen.add(cv.toDataURL());
    }
    result[body]=seen.size;
    // Inspect the shoulder seam for every approved pair, using the layered sprite.
    for(const [hairShape] of t.HAIR_STYLES)for(const [robeShape] of t.ROBE_STYLES){
      const cv=t.dyeCanvas(base.idle[0].n,body,{hairShape,robeShape,hair:'brn',robe:'grn'});
      const d=pixels(cv),x=body==='hwasan'?43:39;
      for(const y of [34,35]){
        const solid=[-2,-1,0,1,2].filter(dx=>d[4*(cv.width*y+x+dx)+3]>128);
        check(solid.length>=3,[body,hairShape,robeShape,y,'neck'].join('/'));
      }
    }
    check(seen.size===700,body+' combinations '+seen.size);
    for(const [id] of t.HAIR_STYLES.slice(1)){
      const sp=t.buildDiscSpr(body,{hairShape:id,robeShape:'wander',hair:'wht',robe:'red'});
      for(const action of ['idle','walk','run','atk','fin','dash','hurt','death']){
        check(sp[action].length===base[action].length,action);
        for(const f of sp[action]){
          const n=pixels(f.n),flip=pixels(f.f),white=pixels(f.wn);
          let count=0;
          for(let i=3;i<n.length;i+=4){
            const x=(i>>2)%sp.w;
            check(n[i]===white[i],action+' flash');
            if(n[i])count++;
            if(action!=='death')check(n[i]===flip[i+(sp.w-1-2*x)*4],action+' mirror');
          }
          check(count>50,action+' missing');
        }
      }
    }
  }
  return result;
}
