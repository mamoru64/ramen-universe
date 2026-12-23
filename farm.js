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
   ['出荷体制','rice',5000,5,15,'味への還元 +1点／段（農園レベルごと）','刻みたてを店へ。鮮度が味に直結する。'],
   ['配送網','shop',5000,5,15,'提供への還元 +1％／段（農園レベルごと）','支店への配送が速くなり、回転が上がる。'],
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
const farmTastePoints=()=>farmOpen()?farmLevel()*(3+a.farm.research[3]):0
const farmAutoBonus=()=>farmOpen()?farmLevel()*(1+a.farm.research[4]):0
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
 const label=farmMode?'🌱 ネギ農園 Lv.'+farmLevel()+'<small>味 +'+farmTastePoints()+' · 提供 +'+farmAutoBonus()+'%</small>'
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
  $('totalLabel').textContent='ネギ在庫'
  $('rateLabel').textContent='自動収穫'
  $('cashLabel').lastChild.textContent='ネギ'
  $('equipmentLabel').textContent='設備'
  $('trainingLabel').textContent='研究'
  document.querySelector('.normalServe').textContent='収穫する'
 }else{
  farmExitLabels()
  render()
 }
 farmSyncButton();update()
 if(farmMode)farmRender()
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
  +'<small class="mint">本編への還元：美味しさ +'+farmTastePoints()+'点 · 自動提供 +'+farmAutoBonus()+'%</small>'
 const nav=document.createElement('div');nav.className='labTabs'
 ;['設備','研究'].forEach((n,j)=>{
  const b=document.createElement('button')
  b.textContent=n;b.setAttribute('aria-pressed',farmTab===j)
  b.onclick=()=>{farmTab=j;farmRender()}
  nav.append(b)
 })
 top.append(nav)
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
    if(farmLevel()>beforeLevel)toast('ネギ農園 Lv.'+farmLevel()+'！ 味 +'+farmTastePoints()+'点 · 提供 +'+farmAutoBonus()+'%')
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
function farmHarvest(){
 beep(520+Math.random()*60)
 farmCollect(Date.now())
 const gain=farmGrant(farmTapMilli())
 const p=document.createElement('span')
 p.className='pop';p.textContent='+'+fmt(gain)+' 本'
 p.style.left=38+Math.random()*14+'%';p.style.top='52%'
 $('serve').append(p);setTimeout(()=>p.remove(),900)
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
