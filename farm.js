// 自社農場シリーズ第一弾「ネギ農園」。
// 将来ほうれん草農園・小麦農園・牧場を足すときは、farmDefs に定義を
// 追加し、a.farm の下に農場ごとの状態を持たせる想定。現時点では
// ネギ農園ひとつ分の状態を a.farm 直下に置いている。
// 本編 (game.js) へのフックは breakdown / baseRate / tick / render /
// update / choose / serve / reset / 起動時の farmInit() のみ。
let farmMode=false,farmTab=0,farmBuffUntil=0,farmGoldenAt=0,farmGoldenUntil=0,farmRefreshAt=null,farmSeasonSeen=-1,farmVarAt=0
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
   ['品種改良','star',800,4,20,'全生産 +20％／段・品種発見率アップ','青さと香りの強い品種を選抜する。変異種も見つけやすくなる。'],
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
// ネギ品種図鑑（変異種コレクション）。並び順はセーブIDなので変えない。
// [名前, レア度, 説明, 発見時セリフ, 話者(常連0-4), 農園全生産+%, 味+%, 提供+%, 条件, 未発見ヒント]
// 条件: ''=常時 / 'night'=深夜0-4時 / 'golden'=黄金の恵み中。どちらも繰り返し狙える。
const farmVars=[
 ['普通のネギ',1,'全部普通の相棒。刻めば青く、浮かべれば香る、家系の原点。','普通のネギだ。……これが一番難しいんだよ、普通は。',0,2,0,0,'','まずは畝をよく見てみよう。いつもの青さが、図鑑の始まり。'],
 ['極太ネギ',2,'指より太い。刻むと輪が大きく、海苔巻きライスの主役を奪う。','太いな。海苔で巻いたら飯が足りねえよ。',1,3,0,0,'','畝のどこかで、やけに太い影が育っている。'],
 ['細ネギ',2,'糸のように細く、スープの表面で繊細に泳ぐ。薬味の上品担当。','細いのに香りは立つ。やわめの麺に絡むと、いい仕事する。',2,3,0,0,'','風に揺れる細い青を探してみよう。'],
 ['曲がりネギ',2,'真っ直ぐ育つことを拒否した反骨のネギ。味は素直。','曲がってる。……だが、旨い。認めよう。',0,4,0,0,'','まっすぐな畝の中で、反抗している一本がいる。'],
 ['青々ネギ',3,'青さが濃すぎて、丼の中で春が始まる。鶏油の黄金と喧嘩しない。','青いなあ。鶏油の金と並ぶと、丼が春になる。',3,5,1,0,'','青さが一番濃い一本を狙おう。'],
 ['白根長ネギ',3,'白い部分が長く甘い。刻むと雪のようにスープへ降る。','白根が甘い。昔の店は、こういうネギを自慢してたもんだ。',4,5,0,0,'','土の下で長く伸びた白を探そう。'],
 ['家系警察公認ネギ',3,'系譜・青さ・刻み幅、すべて基準内。公認の証に青い帯を巻いている。','公認だ。青さ、香り、刻み幅。……文句のつけようがない。',0,6,1,0,'','基準を満たす一本は、畑のどこかで検品を待っている。'],
 ['深夜ネギ',3,'真夜中にだけ青く光る。深夜の家系に浮かべると、背徳感が増す。','深夜のネギは、昼の顔をしていない。……旨い。背徳だ。',4,6,0,1,'night','深夜0時から4時の畑で見つかるらしい。'],
 ['黄金ネギ品種',4,'黄金の恵みの中で実る品種。刻む前に拝むのが作法。','黄金の品種だと……。刻むな、まず拝め。いや、刻め。拝んでから刻め。',3,8,2,0,'golden','黄金の恵み（生産×3）が畑を包む間に見つかるらしい。'],
 ['宇宙ネギ',4,'星の光を吸って育った。刻むと断面に小さな銀河が見える。','断面に銀河が見える。……海苔巻きにしたら、宇宙が巻けるな。',1,10,0,2,'','地平線の向こう、星明かりの畑に育っている。'],
 ['概念ネギ',5,'「青さ」という概念そのもの。存在はするが、掴むと哲学になる。','概念を刻んだのか。青い。とにかく、概念として青い。',2,15,3,3,'','青さとは何か、畑で考え続けると現れるらしい。'],
 ['最後のネギ',5,'宇宙が崩壊しても残る一本。次の宇宙の最初の丼に浮かぶ。','最後のネギか。……よし、次の宇宙でも全部普通で頼む。',4,15,5,5,'','終わりの向こう側から、最後の一本が待っている。']
]
// 品種ごとのピクセル絵の描き方: [形, 葉, 葉の明部, 白根, 差し色]
const farmVarArt=[
 ['normal','#3fae4a','#63db4a','#f4f7e8','#2c7a34'],
 ['thick','#2f9e44','#57cc5e','#eef3d8','#1f7a33'],
 ['thin','#57b84a','#8fe388','#f7fbe9','#3a8f34'],
 ['bent','#3fae4a','#63db4a','#f4f7e8','#2c7a34'],
 ['vivid','#12b76a','#69f0ae','#e8fbe8','#c8ffd9'],
 ['longroot','#4caf50','#81c784','#ffffff','#d8e6c8'],
 ['police','#2e7d32','#4caf50','#f4f7e8','#2456c8'],
 ['night','#274b8f','#4a7fd4','#dfe8ff','#ffe9a3'],
 ['golden','#e8a812','#ffd94a','#fff0b0','#fff7cc'],
 ['cosmic','#6a3df0','#b388ff','#e6dcff','#ffe9a3'],
 ['concept','#37d5e8','#bffcff','#dffcff','#ff88e1'],
 ['last','#7ac74f','#c6ff8a','#ffffff','#ffce52']
]
const farmFresh=()=>({open:0,negi:0n,total:0n,gear:farmDef.gear.map(()=>0),research:farmDef.research.map(()=>0),t:Date.now(),golden:0,rem:0,vars:farmVars.map(()=>0),varsUnread:0})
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
 f.vars=farmVars.map((_,i)=>Math.max(0,Math.floor(f.vars?.[i])||0))
 f.varsUnread=Math.max(0,Math.floor(f.varsUnread)||0)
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
// 品種図鑑の効果。発見済み品種の分だけ割合で効く（再発見では増えない）。
// 起動直後（farmNormalize 前）に旧セーブで呼ばれても落ちないよう ?. で守る。
const farmVarFound=()=>farmVars.reduce((s,_,i)=>s+(a.farm?.vars?.[i]>0?1:0),0)
const farmVarSum=col=>farmVars.reduce((s,v,i)=>s+(a.farm?.vars?.[i]>0?v[col]:0),0)
const farmVarProd=()=>farmVarSum(5)
const farmVarComplete=()=>farmVarFound()>=farmVars.length
// 本編への還元。味は点数加算、自動提供は％加算。
// 還元は割合制。後半でも誤差にならないよう、味は基礎美味しさへの％、
// 提供は倍率として効く。レベル50・研究最大でどちらも約+200％。
// 品種分（味 最大+12％・提供 最大+11％）もここに足す。
const farmTastePercent=()=>farmOpen()?farmLevel()*(10+2*a.farm.research[3])/10+farmVarSum(6):0
const farmTastePoints=base=>farmOpen()?Math.floor(base*farmTastePercent()/100):0
const farmAutoBonus=()=>farmOpen()?Math.round(farmLevel()*(10+2*a.farm.research[4])/10)+farmVarSum(7):0
// 生産量は 1/1000 本単位の BigInt で扱う。
function farmRateMilli(){
 if(!farmOpen())return 0n
 let base=0n
 farmDef.gear.forEach((g,i)=>{
  const n=a.farm.gear[i];if(!n)return
  base+=BigInt(g[3])*BigInt(n)*pow(3,ranks(n))/pow(2,ranks(n))
 })
 // 品種分は (100+全生産％)/100、コンプリートでさらに ×1.5。
 const vars=BigInt(100+farmVarProd())*BigInt(farmVarComplete()?150:100)
 const mult=BigInt(100+25*a.farm.research[1])*BigInt(100+20*a.farm.research[2])*BigInt(100+farmMilestones())*BigInt(Math.round(farmSeasonMult()))*BigInt(farmBuff())*vars
 return base*mult/1000000000000n
}
function farmTapMilli(){
 const vars=BigInt(100+farmVarProd())*BigInt(farmVarComplete()?150:100)
 const base=1000n*BigInt(100+50*a.farm.research[0])*BigInt(100+20*a.farm.research[2])*BigInt(Math.round(farmSeasonMult()))*BigInt(farmBuff())*vars/10000000000n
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
 const book=document.createElement('button')
 book.type='button';book.className='farmVarBtn'
 const unread=a.farm.varsUnread||0
 book.innerHTML='📖 品種図鑑 '+farmVarFound()+'/'+farmVars.length+(unread?'<span class="farmVarBadge">'+(unread>99?'99+':unread)+'</span>':'')
 book.setAttribute('aria-label','ネギ品種図鑑を開く　発見 '+farmVarFound()+'/'+farmVars.length+(unread?'　新着 '+unread+' 件':''))
 book.onclick=farmVarBook
 top.prepend(book)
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
 if(Math.random()<farmVarChance())farmVarRoll()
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
 // 品種の自動発見は画面を開いている間だけ。1分あたりの期待値は
 // タップ1回分（farmVarChance）と同程度になるよう経過時間で割る。
 // 間隔が空いても一気に判定しないよう dt は1秒で頭打ちにする。
 const varDt=farmVarAt?Math.min(now-farmVarAt,1000):0
 farmVarAt=now
 if(varDt>0&&!document.hidden&&!$('modal')?.open&&Math.random()<1-Math.pow(1-farmVarChance(),varDt/60000))farmVarRoll(now)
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

// ---- ネギ品種図鑑（変異種コレクション） ----
// 発見は画面を開いている間だけ。タップ収穫で基礎2％、品種改良研究
// （research[2]）1段ごとに+0.2％（最大Lv.20で6％）。自動収穫は
// farmTick 側で1分あたり同程度の期待値になるよう判定する。
// 未発見を強く優先するので、コンプリートが現実的に進む。
const farmVarChance=()=>0.02+0.002*a.farm.research[2]
const farmVarEffectText=v=>'農園全生産 +'+v[5]+'%'+(v[6]?'・味 +'+v[6]+'%':'')+(v[7]?'・提供 +'+v[7]+'%':'')
function farmVarEligible(v,now){
 if(v[8]==='night')return new Date(now).getHours()<5
 if(v[8]==='golden')return farmBuff()>1
 return true
}
function farmVarRoll(now=Date.now()){
 if(!farmOpen()||fin||document.hidden)return false
 a.farm.vars??=farmVars.map(()=>0)
 const pool=[];let total=0
 farmVars.forEach((v,i)=>{
  if(!farmVarEligible(v,now))return
  let w=[0,100,60,35,18,8][v[1]]
  if(!a.farm.vars[i]){
   w*=12
   // 条件付きは狙える時間が限られるので、未発見の間はさらに寄せる。
   if(v[8]==='golden')w*=6
   if(v[8]==='night')w*=2
  }
  pool.push([i,w]);total+=w
 })
 if(!total)return false
 let pick=Math.random()*total,i=pool[pool.length-1][0]
 for(const [j,w] of pool){if((pick-=w)<0){i=j;break}}
 const v=farmVars[i],isNew=!a.farm.vars[i]
 const bonus=farmGrant(farmTapMilli()*BigInt(v[1]*5))
 a.farm.vars[i]++
 if(isNew){
  a.farm.varsUnread=(a.farm.varsUnread||0)+1
  toast('新品種発見！「'+v[0]+'」'+'★'.repeat(v[1])+'　'+farmVarEffectText(v)
   +(farmVarComplete()?'　図鑑コンプリート！農園生産 ×1.5':''))
  voice(v[3],v[4])
  beep(990)
  if(farmMode)farmRender()
  save()
 }else{
  toast('「'+v[0]+'」をまた見つけた！ ネギ +'+fmt(bonus)+' 本（'+a.farm.vars[i]+'回目）')
 }
 return true
}
// 品種ごとのピクセル絵。art.js のアイコンと同じ16×16の矩形描画で、
// 形と色だけ品種ごとに変える。未発見はCSSでシルエットにする。
function farmVarIcon(c,i){
 const [shape,leaf,light,stalk,accent]=farmVarArt[i]
 c.width=c.height=16
 const x=c.getContext('2d')
 const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)}
 if(shape!=='concept'){r(1,14,14,2,'#5d3a1e');r(3,14,4,1,'#7a4c26');r(10,15,4,1,'#7a4c26')}
 const drawLeaf=(topX,topY,botX,botY,w,bend=0,hollow=false)=>{
  for(let y=topY;y<=botY;y++){
   const t=(y-topY)/Math.max(1,botY-topY)
   const px=Math.round(topX+(botX-topX)*t+bend*Math.sin(t*Math.PI))
   if(hollow){r(px,y,1,1,light);r(px+w-1,y,1,1,leaf)}
   else{r(px,y,w,1,leaf);r(px,y,1,1,light)}
  }
 }
 const sparkle=(sx,sy,col)=>{r(sx,sy,1,1,col);r(sx-1,sy+1,3,1,col);r(sx,sy+2,1,1,col)}
 switch(shape){
  case 'thick':
   drawLeaf(1,3,5,8,3);drawLeaf(6,1,6,8,3);drawLeaf(11,3,8,8,3)
   r(6,8,4,6,stalk);r(6,8,1,6,light);break
  case 'thin':
   drawLeaf(2,2,6,9,1);drawLeaf(5,1,7,9,1);drawLeaf(9,1,8,9,1);drawLeaf(12,2,9,9,1)
   r(7,9,2,5,stalk);break
  case 'bent':
   drawLeaf(6,1,6,9,2,3);drawLeaf(9,2,7,9,2,3);drawLeaf(3,3,5,9,2,2)
   r(6,9,3,5,stalk);r(6,9,1,5,light);break
  case 'vivid':
   drawLeaf(1,4,5,9,2);drawLeaf(4,2,6,9,2);drawLeaf(7,1,7,9,2);drawLeaf(10,2,8,9,2);drawLeaf(13,4,9,9,2)
   r(6,9,3,5,stalk);sparkle(2,6,accent);sparkle(13,7,accent);break
  case 'longroot':
   drawLeaf(3,4,6,8,2);drawLeaf(7,3,7,8,2);drawLeaf(11,4,8,8,2)
   r(6,8,3,7,stalk);r(6,8,1,7,'#eef3d8');r(5,13,1,2,stalk);r(9,13,1,2,stalk);r(7,15,1,1,stalk);break
  case 'police':
   drawLeaf(2,2,6,9,2);drawLeaf(7,1,7,9,2);drawLeaf(11,2,8,9,2)
   r(6,9,4,5,stalk);r(6,10,4,2,accent);r(7,10,2,2,'#ffce52');break
  case 'night':
   drawLeaf(2,3,6,9,2);drawLeaf(7,2,7,9,2);drawLeaf(10,4,8,9,2)
   r(6,9,3,5,stalk)
   r(13,1,2,1,accent);r(12,2,1,3,accent);r(13,5,2,1,accent);r(3,1,1,1,accent);r(5,5,1,1,accent);break
  case 'golden':
   drawLeaf(2,2,6,9,2);drawLeaf(7,1,7,9,2);drawLeaf(11,2,8,9,2)
   r(6,9,3,5,stalk);sparkle(2,5,accent);sparkle(13,4,accent);sparkle(12,10,accent);break
  case 'cosmic':
   drawLeaf(2,3,6,9,2);drawLeaf(7,2,7,9,2);drawLeaf(11,3,8,9,2)
   r(6,9,3,5,stalk)
   r(2,1,1,1,accent);r(13,2,1,1,'#6dfaec');r(4,6,1,1,'#6dfaec');r(12,8,1,1,accent);r(8,5,1,1,accent);break
  case 'concept':
   drawLeaf(2,2,5,9,3,0,true);drawLeaf(6,1,6,9,3,0,true);drawLeaf(10,2,8,9,3,0,true)
   r(6,9,1,5,light);r(8,9,1,5,leaf);r(6,13,3,1,leaf)
   r(5,0,6,1,accent);r(3,2,1,1,accent);r(12,2,1,1,accent);r(3,6,1,1,accent);r(12,6,1,1,accent);break
  case 'last':
   r(5,0,6,1,accent);r(4,1,1,1,accent);r(11,1,1,1,accent)
   drawLeaf(7,3,7,9,2);drawLeaf(4,6,6,9,1);drawLeaf(11,6,9,9,1)
   r(7,9,2,5,stalk);r(7,9,1,5,'#eef3d8');break
  default:
   drawLeaf(2,2,6,9,2);drawLeaf(7,1,7,9,2);drawLeaf(11,2,8,9,2)
   r(6,9,3,5,stalk);r(6,9,1,5,light)
 }
}
function farmVarBook(){
 a.farm.varsUnread=0
 const found=farmVarFound(),complete=farmVarComplete()
 const cards=farmVars.map((v,i)=>{
  const n=a.farm.vars?.[i]||0,stars='★'.repeat(v[1])+'☆'.repeat(5-v[1])
  return n
   ?'<div class="varCard"><canvas></canvas><b>'+v[0]+'</b><span class="varStars">'+stars+'</span>'
    +'<span class="varEffect">'+farmVarEffectText(v)+'</span><small>'+v[2]+'</small>'
    +'<span class="varCount">発見 '+n+' 回</span></div>'
   :'<div class="varCard unknown"><canvas></canvas><b>？？？</b><span class="varStars">'+stars+'</span>'
    +'<small>'+v[9]+'</small><span class="varCount">未発見</span></div>'
 }).join('')
 modal('<div class="bookTop"><h2>ネギ品種図鑑</h2><small>収穫中に見つかる変異種のコレクション。品種改良研究で見つけやすくなります</small>'
  +'<div class="bookBar"><div style="width:'+Math.round(found/farmVars.length*100)+'%"></div></div>'
  +'<small class="bookStats">発見 '+found+' / '+farmVars.length+'　農園全生産 +'+farmVarProd()+'%・味 +'+farmVarSum(6)+'%・提供 +'+farmVarSum(7)+'%</small>'
  +'<small class="mint">'+(complete?'★ コンプリート済み　農園生産 ×1.5':'全品種コンプリートで農園生産 ×1.5')+'</small></div>'
  +'<div class="varGrid">'+cards+'</div>')
 document.querySelectorAll('.varCard canvas').forEach((c,i)=>farmVarIcon(c,i))
 if(farmMode)farmRender()
 save()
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
