// The dashboard stays mounted while purchase lists are rebuilt.
const meters=(()=>{
 const dock=$('meters'),bubble=$('meterNote'),body=$('meterDetails'),buttons={}
 const items=[
  ['taste','美味しさ','M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'],
  ['world','宇宙の進行度','M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M5 11C-7 23 12 17 20 10Q26 4 17 7'],
  ['factions','宇宙評判','M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-6'],
  ['build','建設','M3 19l9-10 3 3-9 10zM8 5l3-3 6 3 5 5-4 4-4-5z'],
  ['practice','修行','M4 9l8 3 4-5 5-5M4 9q-1 9 7 11l5-13M4 9l4-4 8 2M7 11l4 9M8 5l4 7']
 ]
 let open=null,lastText='',lastInfo='',lastUpdate=0
 const label=(button,text)=>{if(button.getAttribute('aria-label')!==text)button.setAttribute('aria-label',text)}
 function init(){
  dock.classList.toggle('hasWork',!!a.loop)
  for(const [id,name,path] of items){
   if(!a.loop&&(id==='build'||id==='practice'))continue
   const b=document.createElement('button')
   b.className='meter';b.dataset.kind=id;b.setAttribute('aria-controls','meterNote')
   b.setAttribute('aria-expanded','false');label(b,name)
   b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg><span class="strips" aria-hidden="true"></span>'
   b.onclick=()=>toggle(id)
   dock.append(b);buttons[id]=b
  }
 }
 function fill(id,values){
  const strips=buttons[id].lastElementChild
  if(strips.childElementCount!==values.length)strips.innerHTML='<span><i></i></span>'.repeat(values.length)
  values.forEach((value,i)=>{
   const track=strips.children[i],bar=track.firstElementChild
   track.classList.toggle('vacant',value==null)
   const width=Math.round(Math.max(0,Math.min(1,value||0))*10000)/100+'%'
   if(bar.style.width!==width)bar.style.width=width
  })
 }
 function jobsText(l,now){
  const list=a.jobs.filter(j=>lane(j.k)===l),name=l?'修行':'建設'
  const title=name+'　'+list.length+' / '+slots(l)+'枠'
  const id=l?'practice':'build'
  const details=open===id&&list.map(j=>{
   const left=Math.max(0,j.until-now)
   const total=remainingWork(j,now)
   return '<div class="task"><b>'+groups[j.k][j.i][0]+'</b><small>あと '+clockText(left)+(j.left>1?' ／ 残り'+j.left+'件<br>すべて完了まで '+clockText(total):'')+'</small></div>'
  })
  const values=list.map(j=>1-(j.until-now)/(j.span||jobDuration(j,a[j.k][j.i])))
  // Compact large teams without losing individual timers in the popover.
  if(slots(l)>27&&values.length>26)values.splice(26,Infinity,Math.max(...values.slice(26)))
  while(values.length<Math.min(27,slots(l)))values.push(null)
  fill(id,values)
  label(buttons[id],title+' '+list.map(j=>groups[j.k][j.i][0]+' あと'+clockText(j.until-now)).join('、'))
  if(open===id)note(title,'<small>速度 ×'+speed(l)+(!l&&evolution.stage(6)?'・新規 ×'+evolution.artisan()+' 補正':'')+(slots(l)>27?'（27枠に集約）':'')+'</small>'+(details.join('')||'<p>すべての枠が空いています。</p>'))
 }
 function note(title,html){
  const value='<strong>'+title+'</strong>'+html
  if(lastText!==value){
   lastText=value;body.innerHTML=value;place()
  }
 }
 function update(force=false){
  // The gauges move slowly; refreshing them on every 150ms tick meant a
  // taste breakdown, a price breakdown and giant-number formatting for
  // aria labels several times a second. Twice a second is plenty for the
  // bars, and an open popover (or an explicit toggle) still updates live.
  const nowMs=Date.now()
  if(!force&&!open&&nowMs-lastUpdate<450)return
  lastUpdate=nowMs
  const t=taste(),goal=nextGoal(t),l=level(),[start,name]=stages[l],next=stages[l+1],target=next?.[0]||end
  fill('taste',[t/goal]);fill('world',[next?Number((a.n-start)*10000n/(target-start))/10000:1])
  fill('factions',a.rep.map(v=>v?1:0))
  const fame=famePercent(sum(a.rep))
  label(buttons.taste,'美味しさ '+fmt(t)+'点　一杯 '+fmt(price())+'円')
  label(buttons.world,(a.loop+1)+'周目　Lv.'+(l+1)+' '+name+(next?'　次まで '+fmt(target-a.n)+'杯':''))
  label(buttons.factions,'宇宙評判　売上 +'+fame+'%')
  if(a.loop){const now=Date.now();jobsText(0,now);jobsText(1,now)}
  if(open==='taste'){
   const {craft,recipe,harmony}=breakdown()
   note('美味しさ　'+fmt(t)+'点','<p>一杯 '+fmt(price())+'円<br>再来店 ＋'+repeat(t)+'%</p><small>基本40 ＋ 設備'+craft+'<br>仕込み'+recipe+' ＋ 相性'+harmony+'</small><p>あと'+(goal-t)+'点で再来店 ＋'+repeat(goal)+'%</p>')
  }
  if(open==='world')note('Lv.'+(l+1)+'　'+name,'<p>'+(a.loop+1)+'周目 · 基礎提供力 ×'+mult()+'</p>'+(next?'<small>次は「'+next[1]+'」<br>あと '+fmt(target-a.n)+'杯</small>':'')+'<p>宇宙崩壊　'+fmt(end)+'杯</p><small>次周の崩壊　'+fmt(nextEnd)+'杯</small>')
  if(open==='factions'){
   const key=a.rep.join('/')+'/'+a.ranks.join('/')+'/'+defense()+'/'+medals.bonus('guard')
   if(key!==lastInfo){lastInfo=key;invasion.summary(body);place()}
   invasion.refresh()
  }
 }
 function place(){
  if(!open)return
  const r=buttons[open].getBoundingClientRect(),mid=r.top+r.height/2
  const x=Math.round(r.right+10)
  bubble.style.left=x+'px'
  bubble.style.width=Math.min(290,innerWidth-x-6)+'px'
  const h=bubble.offsetHeight,y=Math.max(6,Math.min(innerHeight-6-h,mid-h/2))
  bubble.style.top=y+'px'
  bubble.style.setProperty('--arrow',Math.min(h-14,Math.max(14,mid-y))+'px')
 }
 function close(){
  if(open)buttons[open].setAttribute('aria-expanded','false')
  open=null;bubble.hidden=true
 }
 function toggle(id){
  if(typeof infoNote!=='undefined')infoNote.close()
  const same=open===id;close()
  if(same)return
  open=id;lastText=lastInfo=''
  buttons[id].setAttribute('aria-expanded','true')
  bubble.hidden=false
  $('toStudy').hidden=id!=='taste'
  update(true);bubble.scrollTop=0;body.scrollTop=0;place()
 }
 $('toStudy').onclick=()=>{close();choose(1,1)}
 $('hideNote').onclick=()=>{if(open)buttons[open].focus();close()}
 document.addEventListener('pointerdown',e=>{if(open&&!dock.contains(e.target)&&!bubble.contains(e.target))close()},true)
 document.addEventListener('keydown',e=>{if(open&&e.key==='Escape')$('hideNote').click()})
 addEventListener('resize',place)
 return {init,update,close}
})()

// Icon-first info popover: cash / stat icons show details downward,
// mirroring #meterNote's look and close behaviour (outside tap / × / Esc).
const infoNote=(()=>{
 const bubble=$('infoNote'),body=$('infoDetails')
 const anchors={cash:$('cashLabel'),total:$('totalLabel'),rate:$('rateLabel')}
 let open=null,lastText=''
 const sales=()=>rate()*price()/scale
 function farmRows(kind){
  const def=farmDefs[farmKey],f=farmState(farmKey),stock=f[def.stock],q=farmShipQuote(farmKey)
  const head='<strong>'+def.emoji+' '+def.name+' Lv.'+farmLevel()+'</strong>'
  if(kind==='rate')return head+'<p>自動収穫 '+farmFmtRate(farmRateMilli())+' '+def.unit+'/秒<br>手収穫 +'+farmFmtRate(farmTapMilli())+' '+def.unit+'</p>'
   +'<small>'+seasonNames[farmSeason()]+' ×'+(farmSeasonMult()/100)+' · '+farmWeatherText()+'<br>還元 味 +'+farmTasteOf(farmKey)+'% · 提供 +'+farmAutoOf(farmKey)+'%</small>'
  if(kind==='total')return head+'<p>累計収穫 '+fmt(f.total)+' '+def.unit+'</p>'
   +'<small>節目 '+farmMilestones()+'（全生産 +'+farmMilestones()+'%）<br>還元 味+'+farmTasteOf(farmKey)+'% · 提供+'+farmAutoOf(farmKey)+'%</small>'
  return head+'<p>'+def.crop+'在庫 '+fmt(stock)+' '+def.unit+'</p>'
   +'<small>相場 '+q.market+'% · 出荷見込み ¥'+fmt(q.yen)
   +'<br>出荷可能 '+fmt(q.qty)+' '+def.unit+'（自動生産1時間分まで）</small>'
 }
 function shopRows(kind){
  if(kind==='cash')return '<strong>所持金</strong><p>'+fmt(a.yen)+' 円</p>'
   +'<small>一杯 '+fmt(price())+' 円 · 美味しさ '+taste()+'点<br>自動提供 '+showRate(rate())+' 杯/秒<br>売上 '+fmt(sales())+' 円/秒</small>'
  if(kind==='rate')return '<strong>自動提供</strong><p>'+showRate(rate())+' 杯/秒</p>'
   +'<small>売上 '+fmt(sales())+' 円/秒 · 一杯 '+fmt(price())+' 円<br>手作業 +'+showRate(hit())+' 杯</small>'
  const l=level(),next=stages[l+1]
  return '<strong>累計提供数</strong><p>'+fmt(a.n)+' 杯</p>'
   +'<small>'+(a.loop+1)+'周目 · Lv.'+(l+1)+' '+stages[l][1]
   +(next?'<br>次は「'+next[1]+'」まで '+fmt(next[0]-a.n)+' 杯':'')
   +'<br>宇宙崩壊まで '+fmt(end-a.n)+' 杯</small>'
 }
 function place(){
  if(!open)return
  const r=anchors[open].getBoundingClientRect()
  const w=Math.min(300,innerWidth-12)
  bubble.style.width=w+'px'
  const x=Math.max(6,Math.min(innerWidth-6-w,r.left+r.width/2-w/2))
  bubble.style.left=x+'px'
  const h=bubble.offsetHeight
  let top=r.bottom+8
  if(top+h>innerHeight-6)top=Math.max(6,r.top-8-h)
  bubble.style.top=top+'px'
  bubble.style.setProperty('--arrow',Math.min(w-14,Math.max(14,r.left+r.width/2-x))+'px')
 }
 function update(){
  if(!open)return
  const value=farmMode?farmRows(open):shopRows(open)
  if(lastText!==value){lastText=value;body.innerHTML=value;place()}
 }
 function close(){
  if(open)anchors[open].setAttribute('aria-expanded','false')
  open=null;bubble.hidden=true
 }
 function toggle(kind){
  const same=open===kind;close()
  if(same)return
  meters.close()
  open=kind;lastText=''
  anchors[kind].setAttribute('aria-expanded','true')
  bubble.hidden=false
  update();bubble.scrollTop=0;body.scrollTop=0;place()
 }
 for(const [kind,anchor] of Object.entries(anchors))if(anchor)anchor.onclick=()=>toggle(kind)
 $('hideInfo').onclick=()=>{if(open)anchors[open].focus();close()}
 document.addEventListener('pointerdown',e=>{
  if(open&&!bubble.contains(e.target)&&!Object.values(anchors).some(a=>a&&a.contains(e.target)))close()
 },true)
 document.addEventListener('keydown',e=>{if(open&&e.key==='Escape')$('hideInfo').click()})
 addEventListener('resize',place)
 return {update,close}
})()
