// 自社農場シリーズ第一弾「ネギ農園」。
// 将来ほうれん草農園・小麦農園・牧場を足すときは、farmDefs に定義を
// 追加し、a.farm の下に農場ごとの状態を持たせる想定。現時点では
// ネギ農園ひとつ分の状態を a.farm 直下に置いている。
// 本編 (game.js) へのフックは breakdown / baseRate / tick / render /
// update / choose / serve / reset / 起動時の farmInit() のみ。
let farmMode=false,farmTab=0,farmBuffUntil=0,farmGoldenAt=0,farmGoldenUntil=0,farmRefreshAt=null,farmSeasonSeen=-1
const farmDefs={
 negi:{
  name:'ネギ農園',unit:'本',unlockYen:10n**14n,
  gear:[
   ['畝','rice',15,200,'土を盛って水はけを整えた畝。まずはここから。','畝がまっすぐだ。家系警察が測量に来たぞ。'],
   ['見習い農家','face',100,1000,'近所の若い衆が手伝ってくれる。賄いはもちろん全部普通。','賄いのラーメン目当てで来てるだろ。……俺もだ。'],
   ['軽トラ','shop',1100,8000,'収穫したネギを店まで一気に運ぶ。荷台は青々としている。','軽トラの荷台からネギの匂い。店の前で腹が鳴った。'],
   ['散水ドローン','robot',12000,47000,'畝の上を巡回して均一に水を撒く。湯切りロボの親戚。','ドローンが水撒いてる。あれ、湯切りの動きじゃねえか。'],
   ['ビニールハウス','shop',130000,260000,'季節を問わず青々と育つ。冬でもネギ増し放題。','真冬にこの青さか。スープに浮かべたら春の匂いがした。'],
   ['惑星農園','star',1400000,1400000,'惑星ひとつを丸ごと畑にした。自社農場の本気。','地平線までネギだ。もう海苔と間違えそうだよ。'],
   ['軌道農園','clock',20000000,7800000,'軌道上で育てて大気圏から出荷。再突入で軽く炙れる。','落ちてきたネギが香ばしい。炙りネギとして出してくれ。'],
   ['ネギ概念農園','star',330000000,44000000,'「青さ」という概念そのものを栽培している。収穫は哲学。','概念を刻んで乗せたのか。青い。とにかく青い。']
  ],
  research:[
   ['鎌の研ぎ直し','noodle',50,3,20,'収穫タップ +50％／段','手収穫が速くなる。'],
   ['土づくり','pot',120,3,20,'自動生産 +25％／段','堆肥は寸胴の出汁ガラ。循環している。'],
   ['品種改良','star',800,4,20,'全生産 +20％／段','青さと香りの強い品種を選抜する。'],
   ['出荷体制','rice',5000,5,15,'味への還元率が上がる（農園レベルごと）','刻みたてを店へ。鮮度が味に直結する。'],
   ['配送網','shop',5000,5,15,'提供への還元率が上がる（農園レベルごと）','支店への配送が速くなり、回転が上がる。'],
   ['夜間灌水','clock',20000,6,10,'留守中の生産効率 +5％／段','閉店後も畑は働く。初期効率は50％。'],
   ['黄金の種','coin',50000,6,10,'黄金ネギの出現間隔が短くなる','たまに黄金に輝くネギが実る。'],
   ['季節の読み','bowl',30000,6,10,'季節倍率の上振れが大きくなる','旬を逃さない読みが生産を押し上げる。']
  ]
 }
}
const farmDef=farmDefs.negi
const seasons=[['春',125],['夏',150],['秋',125],['冬',75]]
const farmFresh=()=>({open:0,negi:0n,total:0n,gear:farmDef.gear.map(()=>0),research:farmDef.research.map(()=>0),t:Date.now(),golden:0,rem:0})
const farmEligible=()=>a.n>=100000000000n||a.loop>=1
const farmOpen=()=>!!a.farm?.open
function farmNormalize(){
 if(!a.farm||typeof a.farm!=='object')a.farm=farmFresh()
 const f=a.farm
 f.open=f.open?1:0
 f.negi=typeof f.negi==='bigint'?f.negi:BigInt(f.negi||0)
 f.total=typeof f.total==='bigint'?f.total:BigInt(f.total||0)
 f.gear=farmDef.gear.map((_,i)=>f.gear?.[i]||0)
 f.research=farmDef.research.map((_,i)=>f.research?.[i]||0)
 f.t=f.t||Date.now();f.golden=f.golden||0;f.rem=f.rem||0
}
const farmSeason=()=>Math.floor(Date.now()/120000)%4
function farmSeasonMult(){
 const base=seasons[farmSeason()][1],lv=a.farm.research[7]
 return base>100?100+(base-100)*(100+10*lv)/100:base
}
const farmBuff=()=>Date.now()<farmBuffUntil?3:1
const farmMilestones=()=>a.farm.gear.reduce((r,n)=>r+ranks(n),0)
function farmLevel(){
 if(!farmOpen())return 0
 const digits=a.farm.total>0n?String(a.farm.total).length-1:0
 return digits+farmMilestones()
}
// 本編への還元。味は点数加算、自動提供は％加算。
// 還元は割合制。後半でも誤差にならないよう、味は基礎美味しさへの％、
// 提供は倍率として効く。レベル50・研究最大でどちらも約+200％。
const farmTastePercent=()=>farmOpen()?farmLevel()*(10+2*a.farm.research[3])/10:0
const farmTastePoints=base=>farmOpen()?Math.floor(base*farmTastePercent()/100):0
const farmAutoBonus=()=>farmOpen()?Math.round(farmLevel()*(10+2*a.farm.research[4])/10):0
// 生産量は 1/1000 本単位の BigInt で扱う。
function farmRateMilli(){
 if(!farmOpen())return 0n
 let base=0n
 farmDef.gear.forEach((g,i)=>{
  const n=a.farm.gear[i];if(!n)return
  base+=BigInt(g[3])*BigInt(n)*pow(3,ranks(n))/pow(2,ranks(n))
 })
 const mult=BigInt(100+25*a.farm.research[1])*BigInt(100+20*a.farm.research[2])*BigInt(100+farmMilestones())*BigInt(Math.round(farmSeasonMult()))*BigInt(farmBuff())
 return base*mult/100000000n
}
function farmTapMilli(){
 const base=1000n*BigInt(100+50*a.farm.research[0])*BigInt(100+20*a.farm.research[2])*BigInt(Math.round(farmSeasonMult()))*BigInt(farmBuff())/1000000n
 return base+farmRateMilli()*2n/100n
}
const farmFmtRate=v=>{
 const whole=v/1000n,dec=String(v%1000n).padStart(3,'0').replace(/0+$/,'')
 return fmt(whole)+(whole<10000n&&dec?'.'+dec:'')
}
function farmGrant(milli){
 const f=a.farm,whole=milli/1000n
 f.rem+=Number(milli%1000n)
 const extra=BigInt(Math.floor(f.rem/1000));f.rem%=1000
 const gain=whole+extra
 f.negi+=gain;f.total+=gain
 return gain
}
function farmCollect(now,offline=false){
 if(!farmOpen())return 0n
 const f=a.farm,elapsed=Math.max(0,now-f.t)
 f.t=now
 if(!elapsed)return 0n
 const capped=offline?Math.min(elapsed,hours()*3600000):elapsed
 const eff=offline?50+5*f.research[5]:100
 return farmGrant(farmRateMilli()*BigInt(capped)*BigInt(eff)/100000n)
}
const farmCost=(base,n)=>{const d=pow(50,n);return (BigInt(base)*pow(59,n)+d-1n)/d}
const farmResearchCost=i=>BigInt(farmDef.research[i][2])*BigInt(farmDef.research[i][3])**BigInt(a.farm.research[i])
function farmQtyCost(i,qty){
 let sum=0n;const count=a.farm.gear[i]
 for(let j=0;j<qty;j++)sum+=farmCost(farmDef.gear[i][2],count+j)
 return sum
}
function farmMaxQty(i){
 let qty=0,sum=0n;const count=a.farm.gear[i]
 while(qty<9999){
  const c=farmCost(farmDef.gear[i][2],count+qty)
  if(sum+c>a.farm.negi)break
  sum+=c;qty++
 }
 return {qty,sum,next:farmCost(farmDef.gear[i][2],count+qty)}
}
function farmInit(){
 farmNormalize()
 for(const id of['scenePrev','sceneNext']){const b=$(id);if(b)b.onclick=farmButton}
 const golden=$('goldenNegi')
 if(golden)golden.onclick=farmGoldenClick
 if(farmOpen()){
  const gain=farmCollect(Date.now(),true)
  if(gain>0n)setTimeout(()=>toast('留守中にネギを '+fmt(gain)+' 本収穫！'),600)
 }
 farmSyncButton()
}
function farmSyncButton(){
 const show=(farmOpen()||farmEligible())&&!fin
 for(const id of['scenePrev','sceneNext']){const b=$(id);if(b){b.hidden=!show;b.setAttribute('aria-label',farmMode?'ラーメン店へ移動':'ネギ農園へ移動')}}
 const chip=$('sceneChip');if(!chip)return
 chip.hidden=!show
 if(!show)return
 const label=farmMode?'🌱 ネギ農園 Lv.'+farmLevel()+'<small>味 +'+farmTastePercent()+'% · 提供 +'+farmAutoBonus()+'%</small>'
  :farmOpen()?'🍜 ラーメン店<small>› でネギ農園 Lv.'+farmLevel()+'</small>'
  :'🍜 ラーメン店<small>› でネギ農園を開放</small>'
 if(chip.innerHTML!==label)chip.innerHTML=label
}
function farmButton(){
 if(fin)return
 if(!farmOpen())return farmUnlockModal()
 farmMode=!farmMode
 document.body.classList.toggle('farmMode',farmMode)
 if(farmMode){
  farmTab=0
  tabs.forEach((k,x)=>$(k).classList.toggle('on',x===0))
  $('totalLabel').textContent='ネギ在庫'
  $('rateLabel').textContent='自動収穫'
  $('cashLabel').lastChild.textContent='ネギ'
  $('equipmentLabel').textContent='設備'
  $('trainingLabel').textContent='研究'
  document.querySelector('.normalServe').textContent='収穫する'
 }else{
  farmAnim.stop()
  farmExitLabels()
  tabs.forEach((k,x)=>$(k).classList.toggle('on',x===tab))
  render()
 }
 farmSyncButton();update()
 if(farmMode){farmRender();farmAnim.start()}
}
function farmExitLabels(){
  $('totalLabel').textContent='累計提供数'
  $('rateLabel').textContent='自動提供'
  $('cashLabel').lastChild.textContent='所持金'
  $('equipmentLabel').textContent='設備'
  $('trainingLabel').textContent='修行'
  document.querySelector('.normalServe').textContent='一杯つくる'
  farmRestoreUnits()
}
function farmForceExit(){
 if(!farmMode)return
 farmAnim.stop()
 farmMode=false
 document.body.classList.remove('farmMode')
 farmExitLabels()
}
function farmUnlockModal(){
 const price=farmDef.unlockYen,afford=a.yen>=price
 modal('<h2>🌱 ネギ農園</h2><p>自社農場シリーズ第一弾。店の窓の向こうに、ネギ畑を拓きます。</p><p>畝から惑星農園まで育てると、刻みたてのネギで<b class="gold">美味しさ</b>が上がり、配送網で<b class="gold">自動提供</b>も増えます。農園は宇宙崩壊を越えて継承されます。</p><p>開放費用 <b class="gold">¥'+fmt(price)+'</b>（所持金 ¥'+fmt(a.yen)+'）</p><button class="buy" id="farmUnlock"'+(afford?'':' disabled')+'>ネギ農園を開放する</button>')
 $('farmUnlock').onclick=()=>{
  if(a.yen<price||farmOpen())return
  a.yen-=price;a.farm.open=1;a.farm.t=Date.now()
  $('modal').close();save();update();farmSyncButton()
  voice('自社農園？ ネギの青さで店の格が決まる。……いい判断だ。',0)
  toast('ネギ農園を開放！ 窓のボタンから移動できます')
 }
}
function farmHeader(list){
 const top=document.createElement('div')
 top.className='tip tasting farmHead'
 const season=seasons[farmSeason()]
 top.innerHTML='<strong>🌱 ネギ農園 Lv.'+farmLevel()+'</strong>　'+season[0]+'（生産 ×'+(farmSeasonMult()/100)+'）'+(farmBuff()>1?'　<b class="gold">黄金の恵み ×3</b>':'')
  +'<small>累計収穫 '+fmt(a.farm.total)+' 本 · 節目 '+farmMilestones()+'（全生産 +'+farmMilestones()+'%）</small>'
  +'<small class="mint">本編への還元：美味しさ +'+farmTastePercent()+'% · 自動提供 +'+farmAutoBonus()+'%</small>'
 if(list.firstChild)list.firstChild.replaceWith(top);else list.append(top)
}
function farmRender(){
 const list=$('list'),y=list.scrollTop
 const view='farm'+farmTab
 if(list.dataset.page!==view){list.replaceChildren();list.dataset.page=view}
 farmRefreshAt=null
 let pos=1
 farmHeader(list)
 const rows=farmTab?farmDef.research:farmDef.gear
 rows.forEach((row,i)=>{
  const count=farmTab?a.farm.research[i]:a.farm.gear[i]
  const locked=!farmTab&&i>=3&&!a.farm.gear[i-1]
  const capped=farmTab&&count>=row[4]
  const rank=!farmTab?milestones.find(m=>m>count):null
  const want=bulk===MAX?0:bulk===-1?10:bulk
  let qty=0,c=0n
  if(!locked&&!capped){
   if(farmTab){qty=1;c=farmResearchCost(i)}
   else if(bulk===MAX){
    const q=farmMaxQty(i);qty=q.qty||1;c=q.qty?q.sum:q.next
    if(farmRefreshAt===null||q.sum+q.next<farmRefreshAt)farmRefreshAt=q.sum+q.next
   }else{qty=want;c=farmQtyCost(i,qty)}
  }
  let el=list.children[pos++]
  if(!el){
   el=document.createElement('article')
   el.innerHTML='<canvas></canvas><button class="itemInfo" type="button"><strong></strong><span></span><small class="mint"></small></button><button class="purchase" type="button"></button>'
   list.append(el)
  }
  const [canvas,details,b]=el.children
  const name=row[0],badge=(farmTab?'Lv.':'×')+fmt(count)+(farmTab?'/'+row[4]:'')
  const desc=locked?farmDef.gear[i-1][0]+'で解放':farmTab?row[5]:row[4]
  const summary=locked?'解放条件':capped?'上限到達':farmTab?row[6]
   :'自動 +'+farmFmtRate(BigInt(row[3])*pow(3,ranks(count))/pow(2,ranks(count)))+' 本/秒'+(rank?' · 保有'+rank+'で生産 ×1.5':'')
  details.firstChild.textContent=locked?'？？？':name
  details.children[1].innerHTML=locked?'解放条件':'<i>'+badge+'</i>'
  details.lastChild.textContent=summary
  details.setAttribute('aria-label',name+'の詳細 '+badge+' '+desc+' '+summary)
  details.onclick=()=>modal('<h2>'+(locked?'？？？':name)+' '+(locked?'':badge)+'</h2><p>'+desc+'</p><p>'+summary+'</p>'+(!locked&&!capped?'<small>'+fmt(c,13)+' 本</small>':''))
  icon(canvas,locked?'lock':row[1])
  el.classList.toggle('locked',locked)
  b.disabled=true;b.onclick=null;b.title=''
  b.classList.remove('compactPrice','stackedPrice')
  delete b.dataset.cost;b.removeAttribute('aria-label')
  if(locked)b.textContent='未解放'
  else if(capped)b.textContent='極めた'
  else{
   const amount=fmt(c,13),quantity=qty>1?'×'+qty+' ':''
   b.textContent=quantity+amount+' 本'
   b.classList.toggle('compactPrice',quantity.length+amount.length>=10)
   b.title=amount+'本'
   b.dataset.cost=c
   b.disabled=a.farm.negi<c
   b.setAttribute('aria-label',name+'を'+qty+'回購入 '+b.title)
   b.onclick=()=>{
    if(!b.isConnected||b.disabled)return
    farmCollect(Date.now())
    let buyQty=qty,buyCost=c
    if(!farmTab&&bulk===MAX){
     const q=farmMaxQty(i);if(!q.qty)return
     buyQty=q.qty;buyCost=q.sum
    }
    if(a.farm.negi<buyCost)return
    a.farm.negi-=buyCost;beep(660)
    const beforeLevel=farmLevel()
    if(farmTab)a.farm.research[i]++
    else{
     const first=!a.farm.gear[i]
     a.farm.gear[i]+=buyQty
     if(first&&row[5])voice(row[5],i%5)
     if(ranks(count)<ranks(count+buyQty))toast(name+' 増強！ 全生産 +1%')
    }
    if(farmLevel()>beforeLevel)toast('ネギ農園 Lv.'+farmLevel()+'！ 味 +'+farmTastePercent()+'% · 提供 +'+farmAutoBonus()+'%')
    farmRender();update();save()
   }
  }
 })
 // 余った行を消す（設備8件と研究8件で同数だが、将来の追加に備える）
 while(list.children.length>pos)list.lastChild.remove()
 list.scrollTop=y
 farmUpdate()
}
function farmUpdate(){
 $('total').textContent=fmt(a.farm.negi)
 $('total').nextElementSibling.textContent='本'
 $('rate').textContent=farmFmtRate(farmRateMilli())
 $('rate').nextElementSibling.textContent='本/秒'
 $('money').textContent=fmt(a.farm.negi)
 $('money').nextElementSibling.textContent='本'
 if($('power'))$('power').textContent='+'+farmFmtRate(farmTapMilli())+' 本'
 for(const b of $('list').querySelectorAll('button[data-cost]'))b.disabled=a.farm.negi<BigInt(b.dataset.cost)
 if(bulk===MAX&&farmRefreshAt!==null&&a.farm.negi>=farmRefreshAt)farmRender()
}
function farmRestoreUnits(){
 $('total').nextElementSibling.textContent='杯'
 $('rate').nextElementSibling.textContent='杯/秒'
 $('money').nextElementSibling.textContent='円'
}
function farmHarvest(e){
 beep(520+Math.random()*60)
 farmCollect(Date.now())
 const gain=farmGrant(farmTapMilli())
 const serve=$('serve'),r=serve.getBoundingClientRect()
 const px=e&&e.clientX?(e.clientX-r.left)/r.width:.45
 const py=e&&e.clientY?(e.clientY-r.top)/r.height:.5
 farmAnim.tap(px)
 const p=document.createElement('span')
 p.className='pop';p.textContent='+'+fmt(gain)+' 本'
 p.style.left=Math.max(4,Math.min(82,px*100-6))+'%'
 p.style.top=Math.max(8,Math.min(76,py*100-6))+'%'
 serve.append(p);setTimeout(()=>p.remove(),900)
 update();save()
}
function farmGoldenClick(){
 const now=Date.now()
 if(now>farmGoldenUntil)return
 farmGoldenUntil=0;$('goldenNegi').hidden=true
 farmCollect(now);a.farm.golden++
 if(Math.random()<0.5){
  const gain=farmGrant(farmRateMilli()*900n+farmTapMilli()*50n)
  toast('黄金ネギ！ '+fmt(gain)+' 本を一気に収穫')
  voice('黄金のネギだと……。刻むな、まず拝め。',3)
 }else{
  farmBuffUntil=now+60000
  toast('黄金の恵み！ 60秒間、農園の生産 ×3')
  voice('畑が光ってる。ネギが本気出してきたな。',1)
 }
 beep(880);update();if(farmMode)farmRender();save()
}
function farmTick(now){
 if(!farmOpen()||fin)return
 farmCollect(now)
 const season=farmSeason()
 if(season!==farmSeasonSeen){
  const first=farmSeasonSeen<0
  farmSeasonSeen=season
  if(!first&&farmMode){toast(seasons[season][0]+'になりました（生産 ×'+(farmSeasonMult()/100)+'）');farmRender()}
 }
 // 黄金ネギは画面を開いている間だけ現れる。
 if(!document.hidden&&!farmGoldenUntil&&now>=farmGoldenAt){
  if(farmGoldenAt){
   farmGoldenUntil=now+12000
   const g=$('goldenNegi')
   g.hidden=false
   g.style.left=8+Math.random()*76+'%'
   g.style.top=18+Math.random()*46+'%'
  }
  const base=240000/(1+0.25*a.farm.research[6])
  farmGoldenAt=now+base*(0.6+Math.random()*0.8)
 }
 if(farmGoldenUntil&&now>farmGoldenUntil){farmGoldenUntil=0;$('goldenNegi').hidden=true}
 if(farmMode)farmUpdate()
}

// ---- ネギ収穫アニメーション ----
// 本店の厨房 (kitchen.js) と同じ低解像度ピクセル描画。農園モード中だけ
// #serve 下部の帯に、畝の間を歩いてネギを抜きカゴに入れる農家を描く。
const farmAnim=(()=>{
 let cv,ctx,W=0,H=44,raf=0,prev=0,clock=0
 let fcv,fctx,FW=0,FH=0,spawnAt=0
 const parts=[],floaters=[]
 const shirts=['#3a6ea5','#c4553b','#4a8f5d']
 const farmers=[0,1,2].map(i=>({x:20+i*34,dir:i%2?-1:1,state:'walk',t:Math.random(),target:30+i*30,shirt:shirts[i]}))
 const ink='#24172a',skin='#ffb47b',straw='#f2d06b',soil='#5d3a1e',soil2='#7a4c26',leaf='#3fae4a',leaf2='#63db4a',stalk='#f4f7e8'
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 function rod(x,y,X,Y,d,c){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))))
  for(let j=0;j<=steps;j++)rect(x+(X-x)*j/steps-d/2,y+(Y-y)*j/steps-d/2,d,d,c)
 }
 const speed=()=>{
  const r=farmRateMilli()
  const digits=r>0n?r.toString().length:0
  return .7+Math.min(1.8,digits*.18)+(farmBuff()>1?.6:0)
 }
 const count=()=>1+(a.farm.gear[1]>0?1:0)+(a.farm.gear[5]>0?1:0)
 function tuft(x,y,s=1){
  for(let i=-1;i<=1;i++){
   rect(x+i*2,y-6*s,1,6*s,leaf)
   rect(x+i*2+(i>0?1:i<0?-1:0),y-8*s,1,3*s,leaf2)
  }
  rect(x-1,y-2,3,2,stalk)
 }
 function basket(x,y,fill){
  rect(x-7,y-6,15,2,ink);rect(x-6,y-5,13,5,'#b07a3f');rect(x-5,y,11,2,'#8a5a2b')
  for(let i=0;i<fill;i++)tuft(x-4+i*3,y-6,.7)
 }
 function farmer(f){
  const ground=H-6,bend=f.state==='bend'||f.state==='pull'
  const bob=f.state==='walk'?Math.abs(Math.sin(clock*9+f.x))*-1:0
  const x=f.x,y=ground+bob,lean=bend?f.dir*3:0
  // 脚と長靴
  const step=f.state==='walk'?Math.sin(clock*9+f.x)*3:1
  rod(x,y-8,x-2+step,ground,3,'#33415e');rod(x,y-8,x+2-step,ground,3,'#33415e')
  rect(x-4+step,ground-1,4,2,ink);rect(x+step,ground-1,4,2,ink)
  // 胴（作業着）と腕
  rod(x,y-8,x+lean,y-16,6,f.shirt)
  if(bend){
   rod(x+lean,y-15,x+f.dir*7,ground-3,3,f.shirt)
   rect(x+f.dir*7-1,ground-4,3,3,skin)
   if(f.state==='pull')tuft(x+f.dir*8,ground-4-Math.sin(Math.min(1,f.t*3)*Math.PI)*4,1)
  }else{
   rod(x,y-15,x-f.dir*4,y-9+step*.4,3,f.shirt)
   rod(x,y-15,x+f.dir*4,y-9-step*.4,3,f.shirt)
   if(f.state==='carry')tuft(x+f.dir*5,y-10,1)
  }
  // 頭と麦わら帽子
  rect(x+lean-3,y-22,7,6,skin)
  rect(x+lean+(f.dir>0?2:-3),y-19,2,2,ink)
  rect(x+lean-6,y-23,13,2,straw);rect(x+lean-3,y-26,7,3,straw);rect(x+lean-3,y-24,7,1,'#c4553b')
 }
 function drone(){
  const x=W*.3+Math.sin(clock*.7)*W*.18,y=8+Math.sin(clock*2.4)*2
  rect(x-5,y-2,11,4,'#56627a');rect(x-2,y-4,5,2,'#adbec9');rect(x-1,y+2,3,2,'#6dfaec')
  for(const d of[-1,1]){rod(x+d*4,y-2,x+d*9,y-4,2,ink);rect(x+d*9-3,y-5,7,1,'#d9e6ee')}
  for(let i=0;i<4;i++)rect(x-6+i*4,y+5+(clock*22+i*3)%9,1,2,'#7cc7e8')
 }
 function draw(){
  if(!ctx||!W)return
  ctx.clearRect(0,0,W,H)
  // 畝と土
  rect(0,H-12,W,12,soil)
  for(let x=0;x<W;x+=16){rect(x,H-12,10,3,soil2);rect(x+3,H-6,8,2,soil2)}
  for(let x=8;x<W-14;x+=13)tuft(x,H-9,1)
  basket(W-13,H-4,Math.min(4,1+Math.floor(clock/6)%4))
  if(a.farm.gear[3]>0)drone()
  if(a.farm.gear[7]>0)for(let i=0;i<6;i++)rect((i*37+clock*9)%W,4+(i*13)%16,2,2,'#fff3b0')
  for(let i=0;i<count();i++)farmer(farmers[i])
  for(const p of parts){
   if(p.kind==='negi')tuft(p.x,p.y,1)
   else rect(p.x,p.y,2,2,p.c)
  }
 }
 function step(f,dt){
  f.t+=dt*speed()
  if(f.state==='walk'){
   const d=f.target-f.x
   f.dir=d>=0?1:-1
   f.x+=f.dir*dt*16*speed()
   if(Math.abs(d)<2){f.state='bend';f.t=0}
  }else if(f.state==='bend'&&f.t>.55){f.state='pull';f.t=0}
  else if(f.state==='pull'&&f.t>.45){
   f.state='carry';f.t=0;f.target=W-22
   for(let i=0;i<5;i++)parts.push({kind:'dirt',x:f.x+f.dir*8,y:H-8,vx:(Math.random()-.5)*22,vy:-14-Math.random()*16,c:i%2?soil2:'#a9743f',life:.6})
  }else if(f.state==='carry'){
   const d=f.target-f.x
   f.dir=d>=0?1:-1
   f.x+=f.dir*dt*20*speed()
   if(Math.abs(d)<2){
    parts.push({kind:'negi',x:W-13,y:H-14,vx:0,vy:-16,life:.55})
    f.state='walk';f.t=0;f.target=12+Math.random()*(W-44)
   }
  }
  f.x=Math.max(8,Math.min(W-10,f.x))
 }
 function floatNegi(x,y,s,tilt){
  const c=fctx
  c.save();c.translate(x,y);c.rotate(tilt)
  c.fillStyle='#f4f7e8';c.fillRect(-1,0,3,9*s)
  c.fillStyle='#3fae4a'
  c.fillRect(-3,-9*s,2,10*s);c.fillRect(0,-12*s,2,13*s);c.fillRect(3,-8*s,2,9*s)
  c.fillStyle='#63db4a';c.fillRect(0,-12*s,1,6*s);c.fillRect(-3,-9*s,1,5*s)
  c.restore()
 }
 function drawFloat(dt){
  if(!fctx||!FW)return
  fctx.clearRect(0,0,FW,FH)
  if(kitchen.moving()){
   spawnAt-=dt
   if(spawnAt<=0&&floaters.length<26){
    floaters.push({x:8+Math.random()*(FW-16),y:FH+14,vy:9+Math.random()*10,s:.7+Math.random()*.9,phase:Math.random()*6.28})
    spawnAt=Math.max(.12,.9-speed()*.22)
   }
   for(let i=floaters.length-1;i>=0;i--){
    const f=floaters[i];f.y-=f.vy*speed()*dt
    if(f.y<-18)floaters.splice(i,1)
   }
  }
  for(const f of floaters){
   fctx.globalAlpha=Math.max(0,Math.min(.92,f.y/26))
   floatNegi(f.x+Math.sin(clock*1.6+f.phase)*4,f.y,f.s,Math.sin(clock*1.3+f.phase)*.16)
  }
  fctx.globalAlpha=1
 }
 function run(now){
  if(!farmMode){raf=0;return}
  raf=requestAnimationFrame(run)
  if(document.hidden||now-prev<40)return
  const dt=Math.min(.1,(now-prev)/1000);prev=now
  if(kitchen.moving()){
   clock+=dt
   for(let i=0;i<count();i++)step(farmers[i],dt)
   for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=70*dt
    if(p.life<=0||p.y>H)parts.splice(i,1)
   }
  }
  draw();drawFloat(dt)
 }
 function resize(){
  if(!cv||!cv.clientWidth||!cv.clientHeight)return
  H=44;W=Math.max(88,Math.round(H*cv.clientWidth/cv.clientHeight))
  cv.width=W;cv.height=H
  if(fcv&&fcv.clientWidth&&fcv.clientHeight){
   FH=150;FW=Math.max(88,Math.round(FH*fcv.clientWidth/fcv.clientHeight))
   fcv.width=FW;fcv.height=FH
  }
  draw();drawFloat(0)
 }
 return {
  start(){
   cv=$('farmAnim');if(!cv)return
   ctx=cv.getContext('2d')
   fcv=$('farmFloat');fctx=fcv?fcv.getContext('2d'):null
   if(!cv.dataset.observed){cv.dataset.observed=1;new ResizeObserver(resize).observe(cv)}
   resize()
   if(!raf){prev=performance.now();raf=requestAnimationFrame(run)}
  },
  stop(){if(raf)cancelAnimationFrame(raf);raf=0;parts.length=0;floaters.length=0},
  tap(px){
   if(!W)return
   const x=Math.max(8,Math.min(W-8,px*W))
   for(let i=0;i<3;i++)parts.push({kind:'negi',x:x+(i-1)*5,y:H-12,vx:(i-1)*10,vy:-34-Math.random()*14,life:.8})
   for(let i=0;i<6;i++)parts.push({kind:'dirt',x,y:H-8,vx:(Math.random()-.5)*30,vy:-12-Math.random()*18,c:i%2?soil2:'#a9743f',life:.6})
   if(!kitchen.moving())draw()
  }
 }
})()
