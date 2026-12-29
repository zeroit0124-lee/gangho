()=>{
 const t=window.__t,D=t.DISC.load(),n=D.list.length;
 t.store.set('gh-geum','100');
 if(!t.rcDo(true,10)||t.rcPending().length!==10||D.list.length!==n||+t.store.get('gh-geum'))throw Error('ten');
 const ids=t.rcPending().map(q=>q.id);
 if(new Set(ids).size!==10||!t.rcDecide(ids[0],true)||t.rcDecide(ids[0],true))throw Error('accept');
 for(const id of ids.slice(1))t.rcDecide(id,false);
 if(D.list.length!==n+1||t.rcPending().length)throw Error('discard');
}
