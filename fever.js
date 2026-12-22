// Original 144 BPM, 60 bars in 100 seconds. Schedule only a short lookahead
// so muting, changing tabs or collapsing a universe silences the band at once.
const fever=(()=>{
 const step=60/144/2
 const melody=[
  [76,79,81,0,84,0,79,81],[83,0,79,76,74,0,71,74],
  [72,76,79,0,81,84,0,81],[79,0,76,74,72,0,67,0],
  [69,72,76,77,0,81,79,77],[76,0,72,76,79,0,84,0],
  [81,77,74,0,78,81,84,0],[83,81,79,74,0,71,74,79]
 ]
 const chords=[[48,52,55],[47,50,55],[45,48,52],[43,48,52],[41,45,48],[40,43,48],[38,42,45],[43,47,50]]
 let bus,loop
 function stop(){
  clearInterval(loop);loop=undefined
  if(bus){bus.disconnect();bus=null}
 }
 function play(){
  if(bus||!ctx||ctx.state!=='running')return
  bus=ctx.createGain()
  bus.gain.value=.13;bus.connect(ctx.destination)
  const start=ctx.currentTime-(100000-(a.feverUntil-Date.now()))/1000+.035
  let index=Math.max(0,Math.ceil((ctx.currentTime-start)/step))
  function note(key,at,length,type,volume,drum=false){
   const o=ctx.createOscillator(),v=ctx.createGain()
   o.type=type
   o.frequency.setValueAtTime(440*2**((key-69)/12),at)
   if(drum)o.frequency.exponentialRampToValueAtTime(46,at+length)
   v.gain.setValueAtTime(.0001,at)
   v.gain.linearRampToValueAtTime(volume,at+.009)
   v.gain.exponentialRampToValueAtTime(.0001,at+length)
   o.connect(v).connect(bus);o.start(at);o.stop(at+length+.01)
  }
  function pump(){
   if(!a.audio||fin||document.hidden||!(a.feverUntil>Date.now()))return stop()
   index=Math.max(index,Math.floor((ctx.currentTime-start)/step))
   while(index<480&&start+index*step<ctx.currentTime+.32){
    const j=index%8,bar=Math.floor(index/8),part=bar%8
    const t=start+index*step+(j%2?.023:0),chord=chords[part]
    index++
    if(bar===59){
     if(j===0||j===3||j===5)for(const n of [48,64,67,72,84])note(n,t,j===5?.52:.24,'triangle',.27)
     continue
    }
    const phrase=melody[part],key=phrase[j]
    if(key){
     note(key,t,phrase[j+1]===0?.39:.23,'square',.16)
     if(bar%16>=8||bar<2)note(key+12,t,.18,'sine',.22)
    }
    if(j%2===0){
     note(chord[[0,2,0,1][j/2]],t,.36,'triangle',.52)
     note(52,t,.11,'sine',.4,true)
    }else{
     for(const n of chord)note(n+12,t,.15,'triangle',.2)
     note(104,t,.05,'square',.045)
    }
   }
  }
  loop=setInterval(pump,75);pump()
 }
 function sync(){
  const left=fin?0:Math.max(0,(a.feverUntil||0)-Date.now())
  const banner=$('fever'),sky=$('glitter')
  banner.hidden=!left
  $('serve').classList.toggle('rush',!!left)
  sky.hidden=!left||document.hidden||!kitchen.moving()
  if(!sky.hidden&&!sky.childElementCount){
   for(let i=0;i<46;i++){
    const star=document.createElement('i')
    star.style.cssText='left:'+((i*37)%100)+'%;--drift:'+((i*23)%78-39)+'px;--size:'+(5+i*7%15)+'px;animation-delay:-'+(i*1.57%5)+'s;animation-duration:'+(2.6+i*13%29/10)+'s'
    sky.append(star)
   }
  }
  if(left){
   $('feverTime').textContent=Math.ceil(left/1000)+'秒'
   $('feverBar').style.transform='scaleX('+left/100000+')'
  }
  if(left&&a.audio&&!document.hidden)play()
  else if(bus)stop()
 }
 return {sync,stop}
})()
