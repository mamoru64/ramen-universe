// Low-resolution pixel kitchen. The game owns production, this layer only observes it.
const kitchen=(()=>{
 const area=$('serve'),belt=$('line'),sky=$('rain')
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 const moving=()=>a.motion??!media.matches
 let ctx,W,H,sw,sh,prev=0,clock=0,work=0,pulse=0,flow=0,load=0,skyClock=0,lastStage=-1,lastScore=-1
 const orders=[],drops=[]
 const ink='#24172a',white='#fff3d6',silver='#adbec9',steel='#56627a',orange='#fa8b23',yellow='#ffdb58',red='#ea3724',aqua='#6dfaec'
 const skins=[
 ['#471e16','#84391e','#bd5323','#fcad42'],['#402326','#763b25','#a64d24','#ffcc58'],
 ['#162531','#334553','#455969','#ffd647'],['#11142e','#1f3161','#325495','#66f7ff'],
 ['#220e2d','#551e42','#a04539','#ffb636'],['#190d38','#53268b','#9a42ac','#5cffff'],
 ['#edfaff','#adddea','#72b8da','#16768f']]
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 function rod(x,y,X,Y,d,c){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))))
  for(let j=0;j<=steps;j++)rect(x+(X-x)*j/steps-d/2,y+(Y-y)*j/steps-d/2,d,d,c)
 }
 function tile(x,y,w,h,c){rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,c)}
 function steam(x,y,t){
  for(let i=0;i<3;i++){
   let p=(t*.65+i/3)%1
   ctx.globalAlpha=.76*(1-p)
   rect(x+Math.sin(t*4+i*2)*2,y-p*11,2,3,white)
  }
  ctx.globalAlpha=1
 }
 function dish(x,y,phase,t){
  const blue='#418cd4'
  rect(x-6,y-1,13,3,ink);rect(x-5,y+1,11,3,ink);rect(x-3,y+4,7,2,ink)
  rect(x-2,y+4,5,1,blue);rect(x-4,y+1,9,2,blue);rect(x-3,y+3,7,1,'#225096')
  rect(x-5,y,11,2,white);rect(x-4,y+2,3,1,'#b5ebff')
  if(phase<1)return
  rect(x-5,y,11,1,orange);rect(x-3,y-1,7,2,yellow)
  if(phase<2)return
  for(let i=-4;i<3;i+=3){rect(x+i,y-5,3,5,ink);rect(x+i,y-4,2,3,'#28524b')}
  rect(x-4,y-2,5,2,'#ff9667');rect(x-1,y-2,4,2,'#6ab33b')
  rect(x+2,y-3,3,3,white);rect(x+3,y-2,1,1,orange)
  if(t!==null)steam(x+1,y-6,t)
 }
 function chef(x,y,phase){
  let bob=Math.round(Math.sin(phase)*1.3),j=y+bob
  tile(x-6,y+1,13,11,white);rect(x-4,y+4,9,8,'#303248')
  rod(x-4,y+1,x-2,y+5,2,'#303248');rod(x+4,y+1,x+2,y+5,2,'#303248')
  tile(x-6,j-11,13,12,'#ffb47b')
  rect(x-7,j-11,15,4,ink);rect(x-5,j-13,11,3,ink)
  rect(x-8,j-10,16,3,white);rect(x,j-10,3,3,red)
  rect(x-9,j-9,3,3,red);rect(x-12,j-8,4,2,white)
  rect(x-6,j-7,2,4,ink);rect(x-7,j-4,2,3,'#f09067')
  for(let u of [-1,4])rect(x+u,j-5,2,clock%4<.15?1:3,ink)
  rect(x+1,j-1,2,1,ink);rect(x-4,j-2,2,1,'#e57954')
  rod(x-6,y+4,x-9,y+9,4,ink);rod(x-6,y+4,x-9,y+8,2,white)
  let lift=Math.max(pulse,(Math.sin(phase)+1)/2)
  let px=x+18+Math.round(lift*4),py=y+6-Math.round(lift*14)
  rod(x+6,y+4,x+11,py+3,5,ink);rod(x+6,y+4,x+11,py+3,3,white)
  rod(x+10,py+4,px+5,py-2,2,ink);rod(x+10,py+3,px+5,py-3,1,'#ffa23c')
  tile(x+9,py+2,3,3,'#ffb47b')
  for(let i=0;i<4;i++){
   let length=2+Math.floor(lift*(6+i%3))
   for(let n=0;n<length;n++)rect(px-3+2*i+Math.sin(clock*6+n*.6),py+n,1,1,i%2?yellow:orange)
  }
  rect(px-5,py-1,11,2,silver);rect(px-3,py-3,7,2,yellow)
  if(lift>.6)for(let i=0;i<3;i++)rect(px+i*3-4,py+3+(clock*19+i*4)%9,1,2,'#c6faff')
 }
 function pot(x,y,rice){
  tile(x-8,y,17,10,rice?white:silver)
  rect(x-10,y+1,21,2,ink);rect(x-8,y+1,17,1,steel)
  rect(x+4,y+3,4,7,rice?'#edc39d':steel);rect(x-6,y+3,2,6,white)
  if(rice){tile(x-4,y+4,8,4,steel);rect(x-2,y+5,4,2,clock%1>.5?red:aqua);rect(x-6,y-2,13,2,white)}
  else{rect(x-7,y,15,1,orange);for(let i=-6;i<=6;i+=3)rect(x+i,y+11,2,1+Math.floor((clock*10+i+8)%3),yellow)}
  steam(x-4,y-2,clock);steam(x+3,y-3,clock+.6)
 }
 function robot(x,phase,accent,dir){
  let ex=x+dir*(9+4*Math.cos(phase)),ey=11+Math.sin(phase)*3
  let tx=x+dir*(18+Math.cos(phase)*4),ty=17+6*Math.sin(phase+.4)
  const color=currentKitchen>=3?accent:orange
  tile(x-5,0,11,5,steel);rect(x-4,3,9,1,accent)
  for(let [a1,b1,a2,b2] of [[x,4,ex,ey],[ex,ey,tx,ty]]){
   rod(a1,b1,a2,b2,7,ink);rod(a1,b1,a2,b2,5,color);rod(a1,b1-1,a2,b2-1,1,white)
  }
  for(let [u,v] of [[ex,ey],[x,4],[tx,ty]]){
   tile(u-2,v-2,5,5,steel);rect(u-1,v-1,3,3,silver);rect(u,v,1,1,ink)
  }
  let gap=Math.sin(phase)>.45?4:2
  for(let d of [-1,1])rod(tx+d,ty+3,tx+d*gap,ty+6,2,silver)
  if(gap===2){rect(tx-1,ty+4,3,4,'#2d7547');rect(tx+1,ty+6,2,2,yellow)}
  else for(let k=0;k<4;k++)rect(tx-2+k*2,ty+6+(clock*18+k*2)%5,1,1,k%2?yellow:'#63db4a')
 }
 function draw(){
  ctx=belt.getContext('2d');const i=Math.max(0,currentKitchen),[bg,panel,rail,accent]=skins[i]
  rect(0,0,W,H,bg)
  for(let x=0;x<W;x+=23){
   rect(x,0,1,36,panel);rect(x+2,2,20,2,rail)
   if(i>=2){
    tile(x+4,8,14,18,panel);rect(x+6,10,10,5,bg)
    for(let j=0;j<4;j++)rect(x+7+2*j,13,1,-1-Math.floor((clock*5+x+j)%3),accent)
    rect(x+6,18,9,1,rail);rect(x+7,21,2,2,(clock+x)%2>1?red:accent)
   }else{
    rect(x+4,5,14,9,panel);rect(x+8,5,1,9,bg);rect(x+13,5,1,9,bg)
    for(let j=0;j<3;j++){rect(x+5+j*5,6,2,2,'#f5cd87');rect(x+5+j*5,10,2,2,'#f5cd87')}
   }
  }
  rect(0,26,W,11,panel);rect(0,25,W,2,rail)
  let phase=work*3
  // Track the next bowl so the claw releases toppings just as it arrives.
  const station=Math.round(W*.52)+18
  let near=orders.reduce((best,b)=>Math.min(best,Math.abs(40+b.p*(W-33)-station)),100)
  let armPhase=phase+Math.max(0,1-near/20)*Math.atan2(Math.sin(1.17-phase),Math.cos(1.17-phase))
  if(a.g[1])pot(W-14,20,true)
  if(a.g[2]&&W>122){pot(69,20,false);rect(66,16+Math.sin(phase)*2,6,4,silver)}
  if(a.g[3]&&W>164)chef(W-55,18,phase+2)
  chef(16,18,phase)
  if(a.g[0])pot(35,22,false)
  if(i>=1)robot(Math.round(W*.52),armPhase,accent,1)
  if(i>=2&&W>113)robot(W-19,phase+2.4,accent,-1)
  if(i>=3&&W>206)robot(68,phase+1.6,accent,1)
  rect(0,36,W,9,ink);rect(0,37,W,2,accent);rect(0,39,W,4,rail)
  for(let x=(work*50)%12-12;x<W;x+=12){
   if(i){rect(x,39,6,4,steel);rect(x+2,40,2,2,accent)}
   else{rect(x,39,10,1,'#f29547');rect(x+2,42,8,1,'#8d2b15')}
  }
  if(!moving()){for(let k=48;k<W&&k<48+24*(1+Math.min(14,a.g.reduce((s,n)=>s+n,0)));k+=24)dish(k,30,2,null);return}
  for(const bowl of orders){
   let p=bowl.p,x=40+p*(W-33)
   let filled=i>0?x>=station-1:p>=.27
   if(p<.09)for(let k=0;k<4;k++)rect(x-3+k*2,19+Math.round(75*p),1,5,k%2?orange:yellow)
   dish(Math.round(x),30,p<.07?0:filled?2:1,clock+p)
  }
 }
 function resize(){
  if(!belt.clientWidth||!belt.clientHeight)return
  H=44;W=Math.max(88,Math.round(H*belt.clientWidth/belt.clientHeight))
  belt.width=W;belt.height=H
  sw=sky.width=Math.round(area.clientWidth/2);sh=sky.height=Math.round((area.clientHeight-belt.clientHeight)/2)
  draw()
 }
 function serveBowl(manual=false){
  if(!W||fin||!moving())return
  let min=16/(W-33)
  if(!orders.length||orders.at(-1).p>=min)orders.push({p:0})
  else if(manual)orders.at(-1).p=Math.min(.12,orders.at(-1).p+.03)
  if(manual)pulse=1
 }
 function rain(){
  if(drops.length>=24)return
  let left=Math.random()<.5
  drops.push({x:left?.04+.15*Math.random():.81+.15*Math.random(),y:-.12,v:.42+.4*Math.random(),phase:Math.random()*6})
 }
 function feed(v,manual=false){
  if(!moving()||fin||!W||document.hidden||!v)return
  if(manual||flow<=2)serveBowl(manual)
  if(manual){bowlFX.tap();rain();if(v>10n)rain()}
 }
 function run(now){
  if(fin)return
  requestAnimationFrame(run)
  if(!W||document.hidden||now-prev<40)return
  const score=taste()
  if(!moving()){
   prev=now
   if(lastStage!==currentKitchen||lastScore!==score){
    draw();bowlFX.draw(0,score);lastStage=currentKitchen;lastScore=score
   }
   return
  }
  const dt=Math.min(.1,(now-prev)/1000);prev=now;clock+=dt
  bowlFX.draw(dt,score)
  if(clock>=load){
   const v=rate()
   flow=v<=2000000n?Number(v)/1e6:2+Math.log10(Number(v.toString().slice(0,3))/100*10**Math.min(16,v.toString().length-7)/2)*.32
   load=clock+.35
  }
  work+=dt*(.67+flow*.32+pulse*1.4);pulse=Math.max(0,pulse-dt*2.5)
  for(const b of orders)b.p+=dt*(.27+flow*.056+pulse*.25)
  while(orders[0]?.p>1)orders.shift()
  if(flow>2&&(!orders.length||orders.at(-1).p>=(.27+flow*.056)/flow))serveBowl()
  skyClock+=dt*Math.max(0,flow-.65)*1.28
  if(skyClock>=1){rain();skyClock=0}
  draw()
  ctx=sky.getContext('2d');ctx.clearRect(0,0,sw,sh)
  for(let k=drops.length-1;k>=0;k--){
   const d=drops[k];d.y+=dt*d.v
   if(d.y>1.14){drops.splice(k,1);continue}
   ctx.globalAlpha=.86
   const x=Math.round(sw*d.x+Math.sin(clock*4+d.phase)*3),y=Math.round(sh*d.y)
   dish(x,currentKitchen===5?sh-y:y,2,null)
  }
  ctx.globalAlpha=1
 }
 function refresh(){
  orders.length=drops.length=0;lastStage=-1;bowlFX.clear()
  area.classList.toggle('still',!moving())
  if(W){sky.getContext('2d').clearRect(0,0,sw,sh);draw()}
 }
 return {feed,moving,refresh,start(){
  resize();refresh();new ResizeObserver(resize).observe(belt)
  media.addEventListener('change',refresh)
  requestAnimationFrame(run)
 }}
})()
