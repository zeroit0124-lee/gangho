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
 // 제자 최대 육성: 고른 제자만, 자질·재능·장착은 그대로. 무공 개방과 강화
 const D=t.DISC.load(),keep=D.list.slice(),study=D.study,own={...D.own};
 const mk=n=>{const q=t.rcNew(D,'su');q.n=n;q.lv=7;q.rlm=0;q.pf={};D.list.push(q);return q;},a=mk('갑'),b=mk('을'),same=q=>JSON.stringify([q.jl,q.tal,q.tal2,q.eq,q.personality]),a0=same(a);
 const inc=s=>[...document.querySelectorAll('#setM button')].find(x=>x.textContent.startsWith(s)).click();
 window.devSettings();click('제자 최대 육성');click('취소');if(a.lv!==7)throw Error('cancel');
 click('제자 최대 육성');inc('갑');
 if(a.lv!==50||t.rlmOf(a)!==4||t.qiTick(a).years!==60||Object.keys(t.MUG).some(id=>t.pfRank(a,id)!==4)||same(a)!==a0)throw Error('max one');
 if(b.lv!==7||t.rlmOf(b)!==0)throw Error('only chosen');
 window.devSettings();click('제자 최대 육성');inc('제자 모두');if(b.lv!==50||t.rlmOf(b)!==4)throw Error('max all');
 D.own={};D.study={};S.studies=[{k:'syg',id:'syg2',amount:7,start:0,until:future}];const frag=+t.store.get('gh-scroll')||0;
 window.devSettings();click('무공 전체 개방');
 for(const s of Object.values(t.SETS))for(const id of s.slice(1))if(!t.DISC.own(id))throw Error('open '+id);
 if(Object.keys(t.SECRET).some(id=>!t.DISC.own(id))||!t.DISC.own('aura')||S.studies.length||(+t.store.get('gh-scroll'))!==frag+7)throw Error('open rest');
 window.devSettings();click('무공 강화 모두 최대');if(t.studyLevel('syg')!==10||t.studyLevel('jy')!==10)throw Error('study max');
 if(window.devMaxStudy()||window.devOpenArts())throw Error('repeat');
 D.list=keep;D.study=study;D.own=own;t.DISC.save();t.SECT.save();
}
