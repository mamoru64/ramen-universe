// Coordinates use the 300 × 200 illustration plane. The browser crops both layers together.
const bowlFX=(()=>{
 const surface=$('aroma'),pen=surface.getContext('2d')
 pen.scale(2,2)
 const palettes=[
  ['#fff1d9','#ffbc47'],['#ffecd4','#ffc655'],['#fff1db','#ffcf61'],
  ['#d7faff','#83ffff'],['#ffe0c4','#ff8c48'],['#f0dbff','#ff99ee'],['#72ccef','#54ddff']
 ]
 const tau=Math.PI*2
 let splash=-10,time=0,count=0,shine=null
 const wisps=[[99,104,87,.6],[137,110,77,3],[168,112,94,1.9],[212,106,74,4.8]]
 const oil=[[75,112],[95,101],[110,123],[143,135],[155,119],[164,132],[176,124],[183,136],[214,126],[222,109],[127,110],[159,109]]
 function haze(x,y,r,color,strength){
  const light=pen.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,color);light.addColorStop(1,color+'00')
  pen.globalAlpha=strength;pen.fillStyle=light;pen.fillRect(x-r,y-r,2*r,2*r)
 }
 function star(x,y,r,tone){
  if(r<.4)return
  haze(x,y,r*2.35,tone,.62)
  pen.globalAlpha=Math.min(1,r*.47)
  pen.fillStyle='#fffdea'
  pen.beginPath()
  for(let j=0;j<8;j++){
   const a=j*tau/8,d=j%2?r*.24:r
   pen.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d*1.28)
  }
  pen.closePath();pen.fill()
 }
 // Carry each bend upward with the vapor. Adjacent translucent ribbons
 // share a centerline but spread and twist independently near the top.
 function steam(x,y,length,seed,tone,boost){
  const phase=time*(1.65+.11*seed)+seed
  const height=length*(1+.09*Math.sin(phase*.7)+boost*.1)
  const grad=pen.createLinearGradient(0,y,0,y-height)
  grad.addColorStop(0,tone+'00')
  grad.addColorStop(.15,tone+'cc')
  grad.addColorStop(.46,tone+'a6')
  grad.addColorStop(.8,tone+'55')
  grad.addColorStop(1,tone+'00')
  pen.fillStyle=grad
  const intensity=.92+.14*Math.sin(phase)+boost*.35
  const center=[],width=[]
  for(let j=0;j<=40;j++){
   const p=j/40,wave=phase-9*p
   const drift=Math.sin(wave)+.32*Math.sin(1.71*wave+seed)+.6*Math.sin(time*1.15-3*p)
   let u=x+(1.8+13*p)*drift
   if(currentKitchen===4)u+=(164-u)*p*p*.86
   center.push(u)
   width.push((1.6+6*p)*(1+.36*Math.sin(phase*1.42-13*p)))
  }
  for(const [spread,alpha] of [[2.3,.055],[1.55,.09],[.96,.14],[.52,.16],[.23,.14]]){
   pen.beginPath()
   for(let j=0;j<=40;j++)pen.lineTo(center[j]-width[j]*spread,y-j*height/40)
   for(let j=40;j>=0;j--)pen.lineTo(center[j]+width[j]*spread,y-j*height/40)
   pen.closePath();pen.globalAlpha=alpha*intensity;pen.fill()
  }
  for(let i=0;i<3;i++){
   const p=(phase/tau+i/3)%1
   haze(center[Math.round(40*p)],y-height*p,5+13*p,tone,.19*Math.sin(p*Math.PI)*intensity)
  }
 }
 function broth(stage,tone,power){
  const cy=stage===4?118:114,span=stage>=5?57:86
  const cx=stage>=5?124:147
  const pulse=.91+.09*Math.sin(time*2.4)
  pen.save()
  pen.translate(cx,cy);pen.scale(1,.43)
  haze(0,0,span*1.23,tone,(.035+.29*power)*pulse)
  pen.restore()
  // Follow the front lip, stopping where the bowl dissolves.
  const start=stage>=5?1.42:.22
  pen.beginPath()
  pen.ellipse(147,cy,stage===4?81:87,stage===4?28:32,0,start,Math.PI-.24)
  pen.strokeStyle=tone;pen.lineCap='round'
  for(const [width,opacity] of [[10,.065],[5,.12],[1.3,.5]]){
   pen.globalAlpha=opacity*power*pulse;pen.lineWidth=width;pen.stroke()
  }
  for(let i=0;i<16;i++){
   const strength=Math.min(1,Math.max(0,power*16-i))
   if(!strength)break
   const p=(time*(.25+.035*(i%4))+i*.618)%1
   const x=cx+span*.94*Math.sin(2.4*i+.4)+4*Math.sin(p*5+i)
   const y=cy+9*Math.cos(i*4)-p*(23+36*power)
   star(x,y,strength*(1.6+2.4*power)*Math.sin(Math.PI*p)**2,i%3?tone:'#ffdc79')
  }
 }
 function draw(dt,score){
  time+=dt
  // A soft shoulder keeps the toppings readable even after many resets.
  const points=Math.max(0,score-40),target=points/(points+125)
  if(shine===null||!dt)shine=target
  else shine+=(target-shine)*(1-Math.exp(-dt*4))
  pen.clearRect(0,0,300,200)
  const stage=Math.max(0,currentKitchen),[mist,tone]=palettes[stage],age=time-splash
  const boost=Math.max(0,1-age/.88)
  const egg=stage===5?[210,88]:stage===4?[194,115]:[198,114]
  for(let i=0;i<wisps.length;i++){
   const [x,y,h,seed]=wisps[i]
   if(stage===6&&i===3)continue
   steam(x,stage===4?y+5:y,h,seed,mist,boost)
  }
  pen.globalCompositeOperation='lighter'
  broth(stage,tone,shine)
  const light=(time*.27)%1
  for(let j=0;j<oil.length;j++){
   let [x,y]=oil[j]
   if(stage>=5&&x>180)continue
   y+=stage===4?5:0
   const b=Math.sin(time*3+j*7)*.5+.5
   const gleam=Math.max(0,1-Math.abs((x-60)/175-light)*7)
   haze(x,y,4+3*b+4*shine,tone,.06+.12*b+.27*gleam+.22*shine)
   pen.globalAlpha=.22+.7*b;pen.fillStyle='#fff4b8'
   pen.fillRect(x-1+Math.round(b),y,1+Math.round(b*3),.8)
   star(x,y,(2.6+1.1*b+4*shine)*gleam,tone)
  }
  const glow=(1+Math.sin(time*2.1))*.5
  haze(egg[0],egg[1],14+6*shine,tone,.06+.16*glow+.22*boost+.18*shine)
  star(egg[0]-6,egg[1]-4,(4+4*shine)*Math.pow(glow,5),tone)
  if(boost){
   const cx=112+count%4*22
   for(let i=0;i<9;i++){
    const s=i*2.4+count
    const x=cx+Math.cos(s)*(9+age*57)
    const y=114+Math.sin(s)*11-age*(35+i*4)+age*age*18
    star(x,y,boost*(2.2+i%4),i%2?tone:'#ffe590')
   }
  }
  pen.globalAlpha=1;pen.globalCompositeOperation='source-over'
 }
 return {draw,tap(){if(time-splash>.18){splash=time;count++}},clear(){splash=-10;shine=null;pen.clearRect(0,0,300,200)}}
})()
