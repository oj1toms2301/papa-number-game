'use strict';
// A shuffled deck per range. Paths draw their starting number separately.
const numbers = (() => {
  const ranges=[[20,30],[31,40]];
  const pathLength=4;
  function range(stage,trim=0){
    const [lo,hi]=ranges[stage];
    return Array.from({length:hi-lo+1-trim},(_,i)=>lo+i)
  }
  function mix(a){
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  // Only these paths can go past the range on the home screen.
  const crossings=[[27,28],[29,37]];
  function drawStart(s){
    if(!s.starts.length){
      // Five paths: one crossing in each outer pair and a plain middle.
      const [a,b,c]=mix(range(s.stage,pathLength));
      const [x,y]=mix([...crossings[s.stage]]);
      const first=mix([a,x]);
      if(first.at(-1)===(s.lastStart??s.last-(pathLength-1)))first.reverse();
      s.starts=[...mix([c,y]),b,...first]
    }
    s.lastStart=s.starts.pop();
    return s.lastStart
  }
  function question(s,mode){
    if(mode==='N'){
      const target=ranges[s.stage][1];
      return {target,values:Array.from({length:11},(_,i)=>target-10+i)}
    }
    if(mode==='Q'){
      // Keep the original listening/fruit deck intact. Zero singles need no tap.
      const pool=range(s.stage).filter(n=>n%10);
      if(!Array.isArray(s.singles)||!s.singles.length||!s.singles.every(n=>pool.includes(n))){
        s.singles=mix(pool);
        if(s.singles.at(-1)===s.lastSingle)s.singles.reverse()
      }
      const target=s.lastSingle=s.singles.pop();
      return {target,values:[target-target%10]}
    }
    if(mode==='D'){
      const n=drawStart(s);
      const values=Array.from({length:pathLength},(_,i)=>n+i);
      return {target:values.at(-1),values}
    }
    if(!s.deck.length){
      s.deck=mix(range(s.stage));
      if(s.deck.at(-1)===s.last)s.deck.reverse()
    }
    const n=s.deck.pop();
    const other=mix(range(s.stage).filter(x=>x!==n));
    return {target:n, values:mix([n,...other.slice(0,2)])}
  }
  function groups(n){
    return Array.from({length:Math.ceil(n/10)},(_,i)=>Math.min(n-i*10,10))
  }
  return {ranges,range,mix,question,groups,pathLength,crossings}
})();
if(typeof module!=='undefined')module.exports=numbers;
