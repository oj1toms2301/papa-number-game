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
  function draw(s,path){
    const key=path?'starts':'deck', stage=s.stage;
    const offset=path?pathLength-1:0;
    if(!s[key].length){
      s[key]=mix(range(stage,offset));
      if(s[key].at(-1)===s.last-offset)s[key].reverse()
    }
    return s[key].pop()
  }
  function question(s,mode){
    const n=draw(s,mode==='D');
    if(mode==='D'){
      const values=Array.from({length:pathLength},(_,i)=>n+i);
      return {target:values.at(-1),values}
    }
    const other=mix(range(s.stage).filter(x=>x!==n));
    return {target:n, values:mix([n,...other.slice(0,2)])}
  }
  function groups(n){
    return Array.from({length:Math.ceil(n/10)},(_,i)=>Math.min(n-i*10,10))
  }
  return {ranges,range,mix,question,groups,pathLength}
})();
if(typeof module!=='undefined')module.exports=numbers;
