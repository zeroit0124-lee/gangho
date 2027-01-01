async () => {
  // 제자 그림: 남녀 × 검/암기 × 머리 5 × 옷 5, 염색, 동작(걷기 4장), 좌우 뒤집기, 초상
  const t=window.__t;
  await t.passetsP;
  function check(ok,m){if(!ok)throw Error('U05 '+m)}
  const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
  const hash=cv=>cv.toDataURL();
  const result={};
  for(const body of ['hwasan','dang'])for(const sex of ['m','f']){
    const seen=new Set();
    for(const [hairShape] of t.HAIR_STYLES)for(const [robeShape] of t.ROBE_STYLES){
      const look={sex,hairShape,robeShape,hair:'brn',robe:'grn'},sp=t.buildDiscSpr(body,look),id=[body,sex,hairShape,robeShape].join('/');
      check(!sp.failed,id+' failed');
      const cv=sp.idle[0].n,d=pixels(cv);let top=99,bot=0,blue=0,n=0;
      for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){const i=4*(y*cv.width+x);if(!d[i+3])continue;n++;top=Math.min(top,y);bot=Math.max(bot,y);if(d[i+2]>110&&d[i+2]>d[i]*1.6&&d[i+2]>d[i+1]*1.3)blue++;}
      check(n>600&&top>=0&&top<16&&bot>=62,id+' size '+[n,top,bot]);check(blue<12,id+' undyed '+blue);
      seen.add(hash(cv));
      check(new Set(sp.walk.map(f=>hash(f.n))).size===4,id+' walk');
      const card=document.createElement('canvas');card.width=120;card.height=150;t.drawDiscPortrait(card,cv,body);
      const c=pixels(card),rows=[];for(let y=0;y<150;y++)for(let x=0;x<120;x++)if(c[4*(120*y+x)+3]>=128){rows.push(y);break;}
      check(rows[0]>=1&&rows[0]<=40&&rows.at(-1)>=140,id+' portrait '+[rows[0],rows.at(-1)]);
    }
    check(seen.size===25,body+sex+' shapes '+seen.size);result[body+'/'+sex]=seen.size;
    const dye=new Set();for(const hair of Object.keys(t.DYE.hair))for(const robe of Object.keys(t.DYE.robe))dye.add(hash(t.dyeCanvas(null,body,{sex,hair,robe})));
    check(dye.size===28,body+sex+' dyes '+dye.size);
    const sp=t.buildDiscSpr(body,{sex,hairShape:'tail',robeShape:'wander',hair:'wht',robe:'red'});
    for(const action of ['idle','walk','run','atk','fin','dash','hurt','death'])for(const f of sp[action]){
      const n=pixels(f.n),flip=pixels(f.f),white=pixels(f.wn);let count=0;
      for(let i=3;i<n.length;i+=4){const x=(i>>2)%sp.w;check(!!n[i]===!!white[i],action+' flash');if(n[i])count++;check(n[i]===flip[i+(sp.w-1-2*x)*4],action+' mirror');}
      check(count>400,action+' missing '+count);
    }
  }
  return result;
}
