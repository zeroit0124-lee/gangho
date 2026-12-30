()=>{
 const t=__t,S=t.SECT.load(),future=Date.now()+36000000;
 Object.assign(S.lv,{main:5,inn:2,lib:0});
 S.b.lib=0;S.up=null;S.ups=[{k:'inn',to:3,until:future},{k:'lib',to:1,until:future}];
 t.SECT.save();
 const click=name=>[...document.querySelectorAll('#setM button')].find(b=>b.textContent===name).click();
 window.devSettings();click('건설된 건물 최대 레벨');click('취소');
 if(S.lv.inn!==2||S.lv.lib||S.ups.length!==2)throw Error('max cancel');
 click('건설된 건물 최대 레벨');click('최대 레벨 적용');
 if(S.lv.main!==30||S.lv.inn!==30||S.lv.lib||S.ups.length!==1||S.ups[0].k!=='lib')throw Error('max buildings');
}
