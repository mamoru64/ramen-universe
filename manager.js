// 自動購入マネージャー（後半のQoL自動化）。
// soup.js の後、game.js の前に読み込む。game.js 側の関数・変数
// (a, $, gear, milestones, fin, shopping, farmMode, fmt, modal, toast,
//  baseRate, price, scale, cost, maxOrder, duration, occupied, slots,
//  complete, workTiming, save, render) と audit.js の auditNoBuild は
// 実行時に参照するので、トップレベルでは呼ばない。
// セーブ形式: a.manager = {hired:0|1, on:0|1}
// 雇用は一度きりで周回を越えて継続する。買うのは生産設備のみで、
// 店舗改装・修行・研究・スキルは買わない。進行の門にはしない。
const managerMinCost=10n**12n // 雇用費の最低額 ¥1兆
const managerIntervalMs=2000 // 自動購入の判定間隔（約2秒に1回）
const managerMaxQty=50 // 1回の購入上限（節目の最大間隔150→200と同じ）
let managerLastCheck=-Infinity
const managerUnlocked=()=>a.loop>=1||a.n>=10n**14n
// 旧セーブ（a.manager なし）や壊れた型を補完・初期化する。
function managerNormalize(){
 if(!a.manager||typeof a.manager!=='object'||Array.isArray(a.manager))a.manager={hired:0,on:0}
 // オブジェクト自体は差し替えない（保持している参照が古くならないように）。
 a.manager.hired=a.manager.hired?1:0
 a.manager.on=a.manager.hired&&a.manager.on?1:0
 for(const k of Object.keys(a.manager))if(k!=='hired'&&k!=='on')delete a.manager[k]
 return a.manager
}
// 雇用費: 自動提供の売上1時間分（最低 ¥1兆）。割り算は最後に行い、
// baseRate()/scale の切り捨てで安くならないようにする。
function managerCost(){
 const c=baseRate()*3600n*price()/scale
 return c>managerMinCost?c:managerMinCost
}
function managerInit(){
 managerNormalize()
 const b=$('manager')
 if(b)b.onclick=()=>managerClick()
 managerSync()
}
// ボタンの表示/非表示と文言を現在の状態に合わせる。
// tick() から毎回呼ばれるので、変化したときだけDOMを触る。
function managerSync(){
 const b=$('manager')
 if(!b)return
 const hired=!!a.manager?.hired,on=!!a.manager?.on
 const hidden=!managerUnlocked()
 if(b.hidden!==hidden)b.hidden=hidden
 const label=hired?'🤖 '+(on?'ON':'OFF'):'🤖 雇用'
 if(b.textContent!==label)b.textContent=label
 const aria=hired?'自動購入マネージャー（'+(on?'ON':'OFF')+'、タップで切替）'
  :'自動購入マネージャーを雇用する'
 if(b.getAttribute?.('aria-label')!==aria)b.setAttribute?.('aria-label',aria)
 if(b.title!=='自動購入マネージャー')b.title='自動購入マネージャー'
 if(hired)b.setAttribute?.('aria-pressed',String(on))
 else b.removeAttribute?.('aria-pressed')
 b.classList?.toggle('managerOn',hired&&on)
}
function managerClick(){
 managerNormalize()
 if(!managerUnlocked())return toast('自動購入マネージャーは、銀河の総本山（累計100兆杯）か2周目以降に解放されます')
 if(a.manager.hired){
  a.manager.on=a.manager.on?0:1
  managerSync();save()
  return
 }
 managerOpen()
}
function managerOpen(){
 managerNormalize()
 if(a.manager.hired)return managerSync()
 if(fin)return toast('宇宙崩壊後は雇用できません')
 const c=managerCost(),afford=a.yen>=c
 modal('<h2>🤖 自動購入マネージャー</h2>'+
  '<p>雇用すると、約2秒ごとに生産設備を自動で買い足します。いちばん安い解放済み設備を、次の節目（5・10・25・50・100・150・200台）まで、1回に最大'+managerMaxQty+'台ずつ購入します。</p>'+
  '<p>使うのは所持金の半分までで、貯金を全部溶かすことはありません。建設枠が埋まっている間や、同じ設備を建設中、設備購入禁止査察中は買いません。</p>'+
  '<p><small>買うのは生産設備のみです。店舗改装・修行・仕込み研究・スキルは買いません。雇用は一度きりで、宇宙崩壊を越えて継続し、ボタンでいつでもON/OFFできます。</small></p>'+
  '<p>雇用費 <b class="gold">¥'+fmt(c)+'</b><small>自動提供の売上1時間分（最低 ¥'+fmt(managerMinCost)+'）　所持金 ¥'+fmt(a.yen)+'</small></p>'+
  '<button class="buy" id="managerHire"'+(afford?'':' disabled')+'>'+
  (afford?'¥'+fmt(c)+' で雇用する':'所持金が足りません')+'</button>')
 const hire=$('managerHire')
 if(hire)hire.onclick=()=>managerHire()
}
function managerHire(){
 managerNormalize()
 if(a.manager.hired)return false
 if(!managerUnlocked()){toast('自動購入マネージャーは、銀河の総本山（累計100兆杯）か2周目以降に解放されます');return false}
 if(fin){toast('宇宙崩壊後は雇用できません');return false}
 // 雇用費は押した時点の売上1時間分で再計算する。
 const c=managerCost()
 if(a.yen<c){toast('所持金が足りません（雇用費 ¥'+fmt(c)+'）');managerOpen();return false}
 a.yen-=c
 a.manager.hired=1;a.manager.on=1
 const m=$('modal')
 if(m&&m.open)m.close()
 managerSync()
 toast('自動購入マネージャーを雇用しました（自動購入 ON）')
 if(!farmMode)render()
 save()
 return true
}
// tick() から毎回呼ばれる。判定そのものは約2秒に1回だけ行う。
// 購入したら true、それ以外は false を返す。
function managerTick(now=Date.now()){
 managerSync()
 if(!a.manager?.hired||!a.manager?.on||fin||shopping||auditNoBuild())return false
 if(now-managerLastCheck<managerIntervalMs)return false
 managerLastCheck=now
 const budget=a.yen/2n
 if(budget<=0n)return false
 const jobs=a.jobs||[]
 // 候補: 解放済み（render() の locked 判定と同じ）で、同じ設備の
 // 建設ジョブが進行中でないもの。工期がある場合は建設枠の空きが
 // あるときだけ候補にする。
 let best=-1,bestCost=null
 for(let i=0;i<gear.length;i++){
  const locked=i>=16?a.n<gear[i][2]:i>=3&&!a.g[i-1]
  if(locked)continue
  if(jobs.some(j=>j.k==='g'&&j.i===i))continue
  if(duration('g',i,a.g[i])>0&&occupied(0)>=slots(0))continue
  const c=cost('g',i,a.g[i])
  if(bestCost===null||c<bestCost){best=i;bestCost=c}
 }
 if(best<0||bestCost>budget)return false
 const count=a.g[best]
 const next=milestones.find(m=>m>count)
 // 次の節目まで（節目を全部超えていたら最大50台）と、予算内で
 // 買える個数の小さい方。1回で節目を2つ以上またがない。
 const cap=next?next-count:managerMaxQty
 const qty=Math.min(cap,maxOrder('g',best,count,Infinity,budget).qty)
 if(qty<=0)return false
 let c=0n
 for(let j=0;j<qty;j++)c+=cost('g',best,count+j)
 if(c>budget)return false // maxOrder と食い違っても予算は絶対に超えない
 // 購入ボタン onclick と同じ手順。トーストやセリフは出さない。
 a.yen-=c
 const span=duration('g',best,count)
 if(span>0)(a.jobs??=[]).push({k:'g',i:best,left:qty,span,until:now+span,timing:workTiming})
 else complete('g',best,qty,true)
 // Only the equipment list shows what changed (counts/prices); on other
 // pages a plain update() refreshes money and button states without a
 // full list rebuild every two seconds.
 if(!farmMode){if(page()==='g')render();else update()}
 save()
 return true
}
