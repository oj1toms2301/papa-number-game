'use strict';
// Keep old path queue bounds for saved islands.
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
  // Only 27 reaches the first boundary without showing a locked number.
  const crossings=[[27],[29,37]];
  function question(s,mode){
    if(mode==='N'){
      const high=ranges[s.stage][1],low=high-10;
      // One 29 lead-in on the second island, before the regular 30–40 line.
      const starts=Array.from({length:8},(_,i)=>low+i);
      if(s.stage)starts.push(29);
      if(!Array.isArray(s.roadDeck)||!s.roadDeck.length||
         !s.roadDeck.every(n=>starts.includes(n))||new Set(s.roadDeck).size!==s.roadDeck.length){
        // 27 and 37 have only one possible destination. Put each after
        // a short start that cannot reach it, including across deck changes.
        const deck=s.roadDeck=mix(starts.filter(n=>n!==high-3));
        if(deck.at(-1)===s.roadStart)deck.reverse();
        const before=mix(deck.filter(n=>n+6<high))[0];
        deck.splice(deck.indexOf(before),0,high-3)
      }
      const start=s.roadStart=s.roadDeck.pop();
      const goals=[3,4,5,6].map(d=>start+d).filter(n=>n<=high&&n!==s.roadGoal);
      const target=s.roadGoal=mix(goals)[0];
      const first=Math.min(start,low);
      return {start,target,values:Array.from({length:high-first+1},(_,i)=>first+i)}
    }
    if(mode==='Q'){
      // Draw ordinary shell rounds separately from the zero and memory rounds.
      const pool=range(s.stage).filter(n=>n%10);
      if(!Array.isArray(s.singles)||!s.singles.length||!s.singles.every(n=>pool.includes(n))){
        s.singles=mix(pool);
        if(s.singles.at(-1)===s.lastSingle)s.singles.reverse()
      }
      const target=s.lastSingle=s.singles.pop();
      return {target,values:[target-target%10]}
    }
    if(mode==='H'){
      const small=Math.random()<.25;
      const pool=range(s.stage);
      // Reserve room to widen the gap on the same side of the answer.
      const target=mix(pool.filter(n=>Math.abs(n-easier({small},s.stage))>=4))[0];
      const other=target+(small?1:-1)*(1+Math.floor(Math.random()*3));
      return {small,target,values:mix([target,other])}
    }
    if(mode==='D'){
      const edge=(s.plays?.D??0)%5===2;
      const delta=edge?(s.stage?-1:1):Math.random()<.5?1:-1;
      const low=s.stage?30:20;
      const start=edge?30-delta:low+(delta<0?1:0)+Math.floor(Math.random()*10);
      const target=start+delta;
      return {start,target,delta,values:mix([start,target,mix([start-delta,target+delta].filter(n=>n>=low&&n<=low+10))[0]])}
    }
    if(!s.deck.length){
      s.deck=mix(range(s.stage));
      if(s.deck.at(-1)===s.last)s.deck.reverse()
    }
    const n=s.deck.pop();
    const other=mix(range(s.stage).filter(x=>x!==n));
    return {target:n, values:mix([n,...other.slice(0,2)])}
  }
  function easier(q,stage){return ranges[stage][q.small?1:0]}
  function choices(target,low){
    const first=Math.min(low+8,Math.max(low,target-Math.floor(Math.random()*3)));
    return mix([first,first+1,first+2])
  }
  // Special rounds are counted by completed games, independently on each island.
  function play(s,mode){
    const turn=s.plays?.[mode]??0;
    if(mode==='Q'&&turn%4===3){
      const low=s.stage?30:20;
      const target=low+1+Math.floor(Math.random()*5);
      return {flash:true,target,values:choices(target,low)}
    }
    if(mode==='Q'&&turn%8===5){
      const target=s.stage?40:turn%16===5?20:30;
      return {target,values:[target]}
    }
    const q=numbers.question(s,mode);
    if(mode==='N'&&turn%4===3){
      // Always leave a numbered landmark on each side of the hiding spots.
      q.locate=true;
      q.target=ranges[s.stage][1]-9+Math.floor(Math.random()*9)
    }
    // Begin with a familiar in-range set, then contrast tens twice in three rounds.
    if(mode==='C'&&turn%3!==0){
      const pair=q.target+(q.target<30?10:-10);
      if(!q.values.includes(pair))q.values[q.values.findIndex(n=>n!==q.target)]=pair
    }
    return q
  }
  function groups(n){
    return Array.from({length:Math.ceil(n/10)},(_,i)=>Math.min(n-i*10,10))
  }
  return {ranges,range,mix,question,play,easier,groups,pathLength,crossings}
})();
if(typeof module!=='undefined')module.exports=numbers;
