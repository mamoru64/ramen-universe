// Coordinates use the 300 × 200 illustration plane. The browser crops both layers together.
const bowlFX=(()=>{
 const surface=$('aroma'),pen=surface.getContext('2d')
 pen.scale(2,2)
 const palettes=[
  ['#fff1d9','#ffbc47'],['#ffecd4','#ffc655'],['#fff1db','#ffcf61'],
  ['#d7faff','#83ffff'],['#ffe0c4','#ff8c48'],['#f0dbff','#ff99ee'],['#72ccef','#54ddff']
 ]
 const tau=Math.PI*2
 let splash=-10,time=0,count=0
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
 function steam(x,y,length,seed,tone,boost){
  const age=time*(.27+.015*seed),height=length*(1+.065*Math.sin(age*4+seed))
  const path=new Path2D()
  for(let j=0;j<=42;j++){
   let p=j/42
   const wave=Math.sin(9*p-age*6+seed)+.45*Math.sin(15*p-age*8+seed*.6)
   let u=x+(2+6*p)*wave+6*p*Math.sin(seed+time*.8)
   if(currentKitchen===4)u+=(164-u)*p*p*.84
   path.lineTo(u,y-height*p)
  }
  const grad=pen.createLinearGradient(0,y,0,y-height)
  grad.addColorStop(0,tone+'00')
  grad.addColorStop(.19,tone+'cc')
  grad.addColorStop(.52,tone+'94')
  grad.addColorStop(1,tone+'00')
  pen.strokeStyle=grad;pen.lineJoin='round';pen.lineCap='round'
  const intensity=.81+.28*Math.sin(time*1.8+seed)+boost*.44
  for(const [size,alpha] of [[13,.045],[8,.09],[4,.145],[1.6,.23]]){
   pen.lineWidth=size;pen.globalAlpha=alpha*intensity;pen.stroke(path)
  }
 }
 function draw(dt){
  time+=dt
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
  const light=(time*.27)%1
  for(let j=0;j<oil.length;j++){
   let [x,y]=oil[j]
   if(stage>=5&&x>180)continue
   y+=stage===4?5:0
   const b=Math.sin(time*3+j*7)*.5+.5
   const gleam=Math.max(0,1-Math.abs((x-60)/175-light)*7)
   haze(x,y,4+3*b,tone,.08+.14*b+.32*gleam)
   pen.globalAlpha=.22+.7*b;pen.fillStyle='#fff4b8'
   pen.fillRect(x-1+Math.round(b),y,1+Math.round(b*3),.8)
   star(x,y,(3.2+1.1*b)*gleam,tone)
  }
  const glow=(1+Math.sin(time*2.1))*.5
  haze(egg[0],egg[1],14,tone,.06+.16*glow+.22*boost)
  star(egg[0]-6,egg[1]-4,5.5*Math.pow(glow,5),tone)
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
 return {draw,tap(){if(time-splash>.18){splash=time;count++}},clear(){pen.clearRect(0,0,300,200)}}
})()
