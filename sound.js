'use strict';
window.sound=(()=>{
  let context, current, source, ticket=0, media, finishMedia, unlocked=false;
  const buffers=new Map();
  function open(){
    try {
      context??=new (window.AudioContext||window.webkitAudioContext)();
      if(context.state!=='running')context.resume().catch(()=>{});
      if(!unlocked){
        const b=context.createBufferSource();
        b.buffer=context.createBuffer(1,1,context.sampleRate);
        b.connect(context.destination); b.start(); unlocked=true
      }
    } catch {}
    if(!media&&(!context||location.protocol==='file:')){
      media=new Audio('audio/go.m4a');media.playsInline=true;media.muted=true;
      media.play().then(()=>{if(media.muted)media.pause()}).catch(()=>{})
    }
  }
  // On touch Safari grants user activation at touchend. Retry on each gesture.
  for(const event of ['pointerdown','touchend','click','keydown'])
    addEventListener(event,open,{passive:true,capture:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stop();else if(unlocked)open()
  });
  function load(name){
    if(!context||location.protocol==='file:')return null;
    if(!buffers.has(name)){
      const result=fetch('audio/'+name+'.m4a',{signal:AbortSignal.timeout(4200)})
        .then(r=>r.arrayBuffer()).then(b=>context.decodeAudioData(b))
        .catch(()=>{buffers.delete(name);return null});
      buffers.set(name,result)
    }
    return buffers.get(name)
  }
  function stop(){
    ticket++; current=null;
    if(source){source.stop();source=null}
    media?.pause();
    finishMedia?.() // pause() does not fire ended.
  }
  async function say(...names){
    stop();
    const key=ticket;
    for(const name of names)if(typeof name==='string')load(name);
    for(const name of names){
      // Numeric entries are quiet gaps in milliseconds, cancelled by replay.
      if(typeof name==='number'){
        await new Promise(resolve=>setTimeout(resolve,name));
        if(key!==ticket)return;
        continue
      }
      const buffer=await load(name);
      if(key!==ticket)return;
      current=name;
      await new Promise(resolve=>{
        if(buffer){
          source=context.createBufferSource();source.buffer=buffer;
          source.connect(context.destination);source.onended=resolve;source.start()
        }else{
          media??=new Audio();media.muted=false;media.src='audio/'+name+'.m4a';
          const finish=()=>{
            if(finishMedia!==finish)return;
            finishMedia=media.onended=media.onerror=null;
            resolve()
          };
          finishMedia=media.onended=media.onerror=finish;
          media.play().catch(finish)
        }
      });
      if(key!==ticket)return;
      current=null;source=null
    }
  }
  function fx(type,step=0){
    if(!context)return;
    const notes={drop:[410],pop:[530,810],hop:[392,494,587].slice(step,step+1),
      glide:[330],win:[523,659,784,1046],soft:[300]}[type];
    notes.forEach((hz,i)=>{
      const start=context.currentTime+i*(type==='pop'?.047:.104);
      const osc=context.createOscillator(),gain=context.createGain();
      const len=type==='win'?.38:type==='soft'?.22:.15;
      osc.frequency.setValueAtTime(type==='win'?hz:hz*.72,start);
      osc.frequency.exponentialRampToValueAtTime(hz,start+.044);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(type==='soft'?.032:.058,start+.013);
      gain.gain.exponentialRampToValueAtTime(.0001,start+len);
      osc.connect(gain).connect(context.destination);osc.start(start);osc.stop(start+len+.01)
    })
  }
  return {open,stop,say,fx,get current(){return current},get status(){return context?.state}}
})();
