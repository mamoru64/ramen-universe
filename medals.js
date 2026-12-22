// Each record is a lifetime best. Decimal strings keep even late universes exact.
const medals=(()=>{
 const sections=['営業','厨房','宇宙','隠し']
 const rows=[
  ['first',0,'暖簾を出す','ひとつの宇宙で提供','bowls',1,'杯'],
  ['street',0,'路地裏の行列','ひとつの宇宙で提供','bowls',100,'杯'],
  ['crowd',0,'丼の返却口が足りない','ひとつの宇宙で提供','bowls',10000,'杯'],
  ['orbit',0,'出前は軌道上まで','ひとつの宇宙で提供','bowls',200000000,'杯'],
  ['hole',0,'光も帰れぬ濃厚さ','ひとつの宇宙で提供','bowls',10n**14n,'杯'],
  ['hand',0,'平ザルにまめ','丼をタップ','taps',100,'回'],
  ['master',0,'腕一本で一万杯','丼をタップ','taps',10000,'回'],
  ['rush',0,'一秒で満席','自動提供の最高記録','auto',1000,'杯/秒'],
  ['pot',1,'火入れの朝','大寸胴を同時に保有','pots',5,'台'],
  ['robot',1,'新人は充電中','湯切りロボを導入','robot',1,'台'],
  ['factory',1,'工場も店のうち','全自動スープ工場を保有','factory',10,'棟'],
  ['craft',1,'寸胴の番人','美味しさの最高記録','taste',100,'点'],
  ['deep',1,'レンゲが止まらない','美味しさの最高記録','taste',1000,'点'],
  ['study',1,'仕込み帳が二冊目','仕込み研究の合計','food',60,'段'],
  ['skill',1,'一人で一ロット','調理の修行の合計','ops',50,'段'],
  ['prep',1,'明日の分まで','時間制の仕込みを受け取る','batch',10,'回'],
  ['defend',2,'星を越えた常連','宇宙評判の合計','rep',1,''],
  ['peace',2,'四つの宇宙に暖簾を','撃退した勢力','factions',4,'勢力'],
  ['name',2,'銀河の総本山','宇宙評判の合計','rep',100,''],
  ['album',2,'虚無まで出店','店内アルバムを解放','album',7,'枚'],
  ['end',2,'最後の一杯','宇宙を崩壊させる','loops',1,'回'],
  ['again',2,'十度目の閉店','宇宙を崩壊させる','loops',10,'回'],
  ['thirty',2,'ビッグバン常連客','宇宙を崩壊させる','loops',30,'回'],
  ['rank',2,'免許皆伝','スペシャルスキルの最高ランク','rank',20,''],
  ['bare',3,'店主しかいない','生産設備ゼロで100杯を提供','bare',1],
  ['seven',3,'確変、麺かため','丼を通算777回タップ','taps',777],
  ['balance',3,'全部普通で','仕込み研究6種をすべて同じ段に揃える（各3段以上）','balance',1],
  ['army',3,'昨日の敵は今日の常連','一度のタップで2勢力を同時に撃退','double',1],
  ['clone',3,'発注した覚えがない','一種類の生産設備が1万台以上自己増殖','copies',10000],
  ['all',3,'七つの暖簾','スペシャルスキル7種類をすべて習得','types',7]
 ]
 const glyph='<svg viewBox="0 0 32 38" aria-hidden="true"><path fill="currentColor" stroke="none" d="M7 19h18l4 18-9-5-4 5-4-5-9 5z"/><circle cx="16" cy="15" r="13" fill="var(--coin)" stroke-width="2.5"/><path d="m16 6 2.6 5.5 6.1.8-4.5 4.3 1.2 6.1-5.4-3-5.4 3 1.2-6.1-4.5-4.3 6.1-.8z" fill="currentColor" stroke="none"/></svg>'
 const book=()=>a.medals
 const count=i=>rows.filter(([id,section])=>(i===undefined||i===section)&&book().won[id]).length
 let selected=0,timerId,shown='',viewKey=''
 function mark(){
  const btn=$('medals')
  btn.classList.toggle('new',!!book().unread.length)
  btn.setAttribute('aria-label','勲章 '+count()+' / '+rows.length+(book().unread.length?'　新着あり':''))
 }
 function init(){
  const legacy=!a.medals&&(a.loop||a.n>0n||a.g.some(Boolean))
  a.medals??={best:{},won:{},unread:[],queue:[]}
  $('medals').onclick=open
  document.addEventListener('visibilitychange',pump)
  check(legacy)
  mark();pump()
 }
 function add(key){
  const b=book().best
  b[key]=String(BigInt(b[key]||0)+1n)
 }
 function check(legacy=false){
  const b=book()
  const stats={
   bowls:a.loop?first*step**BigInt(a.loop-1):a.n,auto:rate()/scale,
   pots:a.g[0],robot:a.g[4],factory:a.g[5],taste:taste(),food:sum(a.food),ops:sum(a.ops),
   rep:sum(a.rep),factions:a.rep.filter(Boolean).length,album:(a.album||0)+1,
   loops:a.loop+Number(a.n>=end),rank:Math.max(...a.ranks),types:a.ranks.filter(Boolean).length,
   copies:(a.copies?.g||[]).reduce((max,n)=>Math.max(max,n||0),0),
   bare:Number(!a.g.some(Boolean)&&a.n>=100n),
   balance:Number(a.food[0]>=3&&a.food.every(n=>n===a.food[0]))
  }
  if(a.n>stats.bowls)stats.bowls=a.n
  let dirty=false
  for(const [k,v] of Object.entries(stats)){
   if(BigInt(v)>BigInt(b.best[k]||0)){b.best[k]=String(v);dirty=true}
  }
  const won=[]
  for(const [id,,,,key,goal] of rows){
   if(!b.won[id]&&BigInt(b.best[key]||0)>=BigInt(goal)){
    b.won[id]=true;b.unread.push(id);won.push(id)
   }
  }
  if(won.length){
   b.queue.push(...(legacy&&won.length>1?['+'+won.length]:won))
   mark();pump()
  }
  if($('medalList')&&$('modal').open&&(dirty||won.length||shown!==b.best.taps+'/'+b.best.batch))refresh()
 }
 function pump(){
  const b=book()
  if(timerId||document.hidden||!b.queue.length)return
  const snack=$('medalSnack'),id=b.queue[0]
  const row=rows.find(r=>r[0]===id)
  snack.innerHTML=glyph+'<span><small>'+(row?(row[1]===3?'隠し勲章を獲得！':'勲章を獲得！'):'これまでの記録を反映')+'</small>'+(row?row[2]:id.slice(1)+'個の勲章を獲得！')+'</span>'
  snack.hidden=false
  if(snack.showPopover&&!snack.matches(':popover-open'))snack.showPopover()
  timerId=setTimeout(()=>{
   if(snack.hidePopover&&snack.matches(':popover-open'))snack.hidePopover()
   snack.hidden=true;timerId=0
   if(!document.hidden)b.queue.shift()
   pump()
  },2600)
 }
 function open(){
  const fresh=book().unread
  selected=fresh.length?rows.find(r=>r[0]===fresh.at(-1))[1]:0
  modal('<div id="medalHead"><div class="row"><h2>勲章帳</h2><strong id="medalTotal"></strong><button id="medalClose" aria-label="勲章帳を閉じる">×</button></div><div id="medalTabs"></div></div><div id="medalList"></div><small>獲得した勲章と最高記録は宇宙崩壊後も残ります。タップと仕込みの受取は実績導入後から集計します。</small>')
  $('medalClose').onclick=()=>$('modal').close()
  sections.forEach((x,i)=>{
   const btn=document.createElement('button')
   btn.onclick=()=>{selected=i;refresh();$('modal').scrollTop=0}
   $('medalTabs').append(btn)
  })
  viewKey='';refresh()
 }
 function refresh(){
  const b=book()
  shown=b.best.taps+'/'+b.best.batch
  const current=rows.filter(r=>r[1]===selected)
  const total=count()
  $('medalTotal').textContent=total+' / '+rows.length+' 獲得'
  Array.from($('medalTabs').children).forEach((btn,i)=>{
   const group=rows.filter(r=>r[1]===i)
   const label=sections[i]+'<small>'+count(i)+' / '+group.length+'</small>'
   if(btn.innerHTML!==label)btn.innerHTML=label
   btn.setAttribute('aria-pressed',i===selected)
   btn.classList.toggle('new',i!==selected&&group.some(([id])=>b.unread.includes(id)))
  })
  const html=current.map(([id,i,title,desc,key,goal,unit])=>{
   const earned=b.won[id],hidden=i===3&&!earned
   const target=BigInt(goal),v=earned?target:BigInt(b.best[key]||0)
   const pct=Number(v*10000n/target)/100
   const gauge=i===3?'':'<div class="medalGauge"><progress max="100" value="'+pct+'" aria-label="'+title+'"></progress><small>'+fmt(v)+' / '+fmt(target)+unit+'</small></div>'
   return '<div class="award '+(earned?'earned':'')+'">'+glyph+'<div><strong>'+(hidden?'？？？？':title)+'</strong>'+(earned?'<b>獲得済</b>':'')+(hidden?'':'<small>'+desc+'</small>'+gauge)+'</div></div>'
  }).join('')
  if(viewKey!==html){$('medalList').innerHTML=html;viewKey=html}
  b.unread=b.unread.filter(id=>!current.some(r=>r[0]===id))
  mark()
 }
 return {init,check,add}
})()
