// Limited service is a ledger on actual bowl sales, never an extra source of bowls.
const limited=(()=>{
 const styles=['汁あり','汁なし','つけ麺','冷やし']
 const noodles=['細ストレート','中太手もみ','極太','酒◯製麺の家系麺','極細ストレート','太ちぢれ']
 const broths=['鶏清湯','煮干し','豚骨','家系豚骨鶏油','トリプル','鶏白湯','魚介豚骨','貝だし']
 const sauces=['醤油','塩','味噌','担々']
 const oils=['鶏油','背脂','花椒辣油','煮干し油','なし']
 const toppings=['海苔','ほうれん草','味玉','燻製チャーシュー','メンマ','玉ねぎ','辛肉味噌','ワンタン','辛ネギ','もやし','厚切りチャーシュー','きくらげ','卵黄','刻みチャーシュー','柚子','大葉']
 // Stable IDs are used by the recipe book, guests and medals. Extra toppings
 // and balance choices do not invalidate a signature dish.
 const combos=[
  ['shoyu','家系の本気の特製醤油らぁ麺',0,1,4,0,null,[3]],
  ['shio','家系の本気の特製淡麗らぁ麺',0,0,0,1,null,[7]],
  ['sapporo','札幌味噌・暖簾破り',0,1,2,2,null,[8,9]],
  ['karo','家郎',0,2,2,0,null,[9,10]],
  ['shop','ネギで目が覚める朝ラーショ',0,3,2,0,null,[8]],
  ['niboshi','煮干し会議、異議なし',0,0,1,1,null,[5]],
  ['paitan','雪どけ鶏白湯',0,0,5,1,null,[5]],
  ['hakata','替玉上等・博多豚骨',0,4,2,0,null,[11]],
  ['tsubame','背脂に雪が降る',0,5,1,0,1,[5]],
  ['tandan','赤い胡麻の反乱',0,1,2,3,2,[6,1]],
  ['abura','暖簾裏の油そば',1,5,null,0,0,[12,13]],
  ['tsuke','銀河の濃厚つけ麺',2,2,6,0,null,[4,14]],
  ['kai','貝だし、潮の向こう',0,0,7,1,null,[7]],
  ['cold','夏の冷やし煮干し',3,0,1,1,null,[15]],
  ['drytan','胡麻より先に醤油が来る汁なし担々',1,1,null,3,2,[6,1]],
  ['drykaro','汁なし家郎',1,2,null,0,1,[9,10]]
 ]
 const guests=[
  ['限定初日の人','家系以外の限定を一杯売る','告知を見て来た。普段は家系の店で、今日は何を炊いたんですか？'],
  ['限定巡礼者','異なる3ジャンルを売る','三度目だけど、毎回違う店に来た気がする。次は何を仕込むんです？']
 ]
 const defaults={style:0,noodle:0,broth:0,sauce:1,oil:4,strength:3,fat:3,hard:3,heat:3,tops:[],name:''}
 const db=()=>a.limited??={}
 // Legacy recipes used a separate 豚骨醤油 tare (index 4). Keep every
 // selected broth and convert only the redundant tare to 醤油 (index 0).
 function migrate(){
  const s=a.limited
  if(!s)return
  s.legacyCombos??={...s.found}
  for(const r of [s.draft,s.active?.recipe,s.report?.recipe,...(s.saved||[])]){
   if(r?.sauce===4)r.sauce=0
  }
  for(const e of [s.active,s.report]){
   if(e?.recipe&&BigInt(e.sold||0)>0n)(s.served??={})[recipeKey(e.recipe)]=true
  }
  if(s.genres)s.genres=Object.fromEntries(Object.keys(s.genres).map(id=>[id.replace(/\/4$/,'/0'),true]))
 }
 const speaker=id=>{
  const k=['limited-first','limited-pilgrim'].indexOf(id)
  return k<0?undefined:{name:guests[k][0],order:'本日の限定',sprite:'face',color:k===0?1:4}
 }
 const matched=r=>combos.find(([, ,s,n,b,t,o,x])=>r.style===s&&r.noodle===n&&(b===null||r.broth===b)&&r.sauce===t&&(o===null||r.oil===o)&&x.every(i=>r.tops.includes(i)))
 const signature=r=>[r.style,r.style===1?'dry':r.broth,r.sauce].join('/')
 // Reorder toppings or fine-tune seasoning without hiding an existing bowl.
 const recipeKey=r=>[signature(r),r.noodle,r.oil,[...r.tops].sort((a,b)=>a-b).join(',')].join('/')
 const revealed=r=>{
  const s=a.limited
  if(s?.served?.[recipeKey(r)])return true
  const row=matched(r)
  // Earlier saves knew the signature dish but did not track exact recipes.
  return !!(row&&s?.legacyCombos?.[row[0]]&&r.tops.length===row[7].length)
 }
 const recipeAxes=()=>[...radarLabels({}).slice(0,3),'ライス相性','海苔の存在感','家系らしさ']
 function flavour(r){
  const clamp=v=>Math.max(1,Math.min(5,v))
  return [
   r.hard,r.strength,r.fat,
   clamp(Math.round((r.strength+r.fat)/2)+Number(r.tops.includes(0)||r.tops.includes(8))),
   r.tops.includes(0)?5:1,
   clamp(1+Number(r.style===0&&r.broth===3)*2+Number(r.noodle===3)+Number(r.sauce===0&&r.oil===0))
  ]
 }
 const unlocked=()=>!!a.limited?.unlocked||a.g?.[15]>0
 const end=()=>a.limited?.active?.until||Infinity
 const found=()=>Object.keys(a.limited?.found||{})
 const metric=()=>{
  const ids=found()
  return {limitedCombos:ids.length,limitedTour:Number(['sapporo','tsubame','hakata'].every(id=>ids.includes(id))),limitedDry:combos.filter(([id,,style])=>style===1&&ids.includes(id)).length}
 }
 const pick=(i,r)=>{
  const p=regulars[i].prefs
  let d=Math.abs(p[0]-r.hard)+Math.abs(p[1]-r.strength)+Math.abs(p[2]-r.fat)
  if(r.sauce===3&&r.heat===5&&p[1]<=2)d+=2
  if(i===1&&r.tops.includes(0)&&r.strength>=3)d-=3
  if(i===21&&r.noodle===2&&r.strength<=3)d-=4
  if(i===3&&r.oil===0)d-=3
  if(i===13&&r.tops.includes(10)&&r.noodle===2)d-=4
  if((i===0||i===16)&&r.style===0&&r.broth===3)d-=3
  if(i===15&&r.broth===7&&r.sauce===1&&r.style!==1)d-=3
  return Math.max(0,d)
 }
 function eligible(r,stat){
  return regulars.flatMap((g,i)=>{
   if(!g.prefs||!bookUnlocked(i))return []
   const seen=bookSeen(i),recent=a.log.slice(0,3).map(x=>x[0])
   const line=bookLines(i).find((l,j)=>!l.extra&&!seen.includes(j)&&(!l.cond||(!stat||!stat.historical)&&condOK(l.cond))&&(!stat||!recent.includes(l.text)))
   return [{i,score:pick(i,r),line}]
  }).filter(x=>x.score<=4).sort((x,y)=>x.score-y.score||Number(!!y.line)-Number(!!x.line))
 }
 function visit(event,guaranteed,at=Date.now()){
  const options=eligible(event.recipe,{historical:at<Date.now()-1000}).filter(x=>x.line&&(!guaranteed||x.score<=2))
  if(!options.length)return false
  const chosen=guaranteed?options[0]:options[Math.floor(Math.random()*options.length)]
  // Unlike ambient chatter, the first matching guest can be recorded offline.
  bookRegister(chosen.line.text,chosen.i)
  queueVisit(event,regulars[chosen.i].name,chosen.line.text,chosen.i)
  return true
 }
 function queueVisit(event,name,line,id){
  ;(event.visits??=[]).push([name,line])
  const s=db(),queue=s.pendingQuotes??=[]
  queue.push([line,id])
  if(queue.length>60)queue.shift()
 }
 function guest(event,k){
  const s=db();s.guests??={}
  if(s.guests[k])return
  s.guests[k]=true
  queueVisit(event,guests[k][0],guests[k][2],k===0?'limited-first':'limited-pilgrim')
 }
 // Uplift rate, as an integer numerator kept on the active service (e.rate).
 // A signature combo earns +5% of the limited bowls' sales; without one,
 // each ◎ regular in the forecast (eligible score<=2) earns +0.5%, capped
 // at four people (+2%). Both are scaled by a period coefficient
 // 1.5-minutes/240 (5min≈×1.48, 30min ×1.375, 60min ×1.25, 120min ×1.0),
 // so a short, focused service pays a higher rate while a long one stays
 // the idle-friendly choice and never drops below the old rate. The medal
 // factor (100+bonus)/100 is applied per sale, as before.
 // With duration d ms clamped to 5..120 minutes, the coefficient is
 // (21600000-d)/14400000, so bonus = sold*price*e.rate*(100+medal) /
 // 288000000000 with e.rate = k*(21600000-d), k=10 for a combo and
 // k=min(◎ count,4) otherwise. Integer BigInt math throughout: no float
 // ever touches the (potentially huge) sales figure.
 const periodMs=e=>{
  const d=(e.until||0)-(e.start||0)
  return Number.isFinite(d)&&d>0?Math.min(7200000,Math.max(300000,d)):7200000
 }
 const rateFor=(r,e)=> (matched(r)?10:Math.min(4,eligible(r,false).filter(x=>x.score<=2).length))*(21600000-periodMs(e))
 const ratePct=rate=>rate*(100+(typeof medals!=='undefined'?medals.bonus('limited'):0))/2880000000
 function uplift(e,sold,under){
  // Computed once, on the first sale under this code. eligible() is too
  // heavy to run per sale, and a legacy in-progress save (no e.rate,
  // sold>0) simply gets its rate fixed on its next sale.
  if(e.rate==null)e.rate=rateFor(e.recipe,e)
  if(!e.rate)return 0n
  // Use the post-invasion price so events cannot bypass that loss.
  return sold*price(under)*BigInt(e.rate)*BigInt(100+medals.bonus('limited'))/288000000000n
 }
 function sale(v,at,under){
  const s=a.limited,e=s?.active
  if(!e||at<e.start||at>e.until)return
  const alloc=v+BigInt(e.rem||0),sold=alloc/10n
  e.rem=Number(alloc%10n)
  if(!sold)return
  const previous=BigInt(e.sold||0)
  e.sold=String(previous+sold)
  const bonus=uplift(e,sold,under)
  if(bonus){a.yen+=bonus;e.bonus=String(BigInt(e.bonus||0)+bonus)}
  if(previous)return
  s.legacyCombos??={...s.found}
  ;(s.served??={})[recipeKey(e.recipe)]=true
  const row=matched(e.recipe)
  e.combo=row?.[0]||'none'
  if(row){
   s.found??={}
   if(!s.found[row[0]]){
    s.found[row[0]]=true;e.discovered=row[1]
    if(!document.hidden&&at>=Date.now()-1000)toast('限定銘柄「'+row[1]+'」を発見！')
   }
  }
  s.genres??={}
  s.genres[signature(e.recipe)]=true
  if(e.recipe.style!==0||e.recipe.broth!==3||e.recipe.sauce!==0)guest(e,0)
  if(Object.keys(s.genres).length>=3)guest(e,1)
  visit(e,true,at)
 }
 function talk(now=Date.now()){
  if(document.hidden)return false
  const s=a.limited
  const e=s?.active
  if(!s?.pendingQuotes?.length&&e&&BigInt(e.sold||0)&&now<=e.until&&now-(e.lastVisit||e.start)>=18000&&(e.visits?.length||0)<8){
   e.lastVisit=now
   if(Math.random()<.45)visit(e,false)
  }
  // Sales and offline settlement can bring several guests at once. Use the
  // normal chatter cadence so every visit gets a turn on the shop's counter.
  if(!s?.pendingQuotes?.length)return false
  voice(...s.pendingQuotes.shift())
  return true
 }
 function close(now=Date.now()){
  const s=a.limited
  if(!s?.active)return
  s.report={...s.active,closed:now};delete s.active;s.unread=true
  db().unlocked=true
  sync()
 }
 function preserve(old){
  if(!old?.limited)return undefined
  const {active,...rest}=old.limited
  return active?{...rest,report:{...active,closed:Date.now()},unread:true}:rest
 }
 function sync(){
  const b=$('limitedBtn')
  if(!b)return
  b.hidden=farmMode||!(unlocked()||a.n>=10n**16n)
  b.disabled=fin
  const s=a.limited
  const label=s?.active?'限定 '+clockText(Math.max(0,s.active.until-Date.now())):s?.unread?'限定・結果':'限定営業'
  if(b.textContent!==label)b.textContent=label
  const badge=$('limitedSign')
  if(badge){badge.hidden=farmMode||!s?.active;const sign=s?.active?'限定営業中':'';if(badge.textContent!==sign)badge.textContent=sign}
  const timer=$('limitedTimer')
  if(timer&&s?.active){
   const e=s.active
   setText('limitedTimer',clockText(Math.max(0,e.until-Date.now())))
   setText('limitedSold',fmt(BigInt(e.sold||0))+'杯')
   setText('limitedBonus','¥'+fmt(BigInt(e.bonus||0)))
   const combo=$('limitedCombo')
   if(combo){
    const text=comboText(e)
    if(combo.textContent!==text){combo.textContent=text;combo.classList.toggle('gold',!!e.discovered)}
   }
   // Visits only ever append during a service, so the count is a
   // sufficient change signal; rebuild the list only when it grows.
   const visits=$('limitedVisits'),count=e.visits?.length||0
   if(visits&&visits.dataset.count!==String(count)){
    visits.dataset.count=String(count)
    visits.innerHTML=count?'<h3 class="limitedVisitsHead">来店者 '+count+'件</h3>'+visitsHTML(e.visits,5,true):'<small>来店者はまだいません</small>'
   }
   if($('limitedServingPlot')?.querySelector('.limitedMystery')&&revealed(e.recipe)){
    $('limitedServingPlot').innerHTML=plot(e.recipe)
   }
  }else if(timer&&s?.report&&$('modal').open){show()}
 }
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
 const setText=(id,text)=>{const el=$(id);if(el&&el.textContent!==text)el.textContent=text}
 const comboText=e=>{
  const rate=e.rate?'（上乗せ約+'+pctText(ratePct(e.rate))+'%）':''
  if(e.discovered)return '✨ 新規発見：限定銘柄「'+e.discovered+'」'+rate
  const row=combos.find(([id])=>id===e.combo)
  if(row)return '銘柄「'+row[1]+'」発見済み'+rate
  if(e.combo==='none'){
   // e.rate is fixed on the first sale; a legacy service that has not
   // sold under this code yet has no rate to show.
   if(e.rate==null)return '銘柄なし'
   return e.rate?'銘柄なし（相性上乗せ約+'+pctText(ratePct(e.rate))+'%）':'銘柄なし（上乗せなし）'
  }
  return '銘柄は最初の一杯で判明します'
 }
 const visitsHTML=(visits,limit,latestFirst)=>{
  const all=visits||[],shown=latestFirst?all.slice(-limit).reverse():all.slice(-limit)
  const omitted=all.length-shown.length
  return (omitted?'<small>他'+omitted+'件（直近'+shown.length+'件を表示）</small>':'')+
   '<ul class="limitedVisits">'+shown.map(([name,line])=>'<li><b>'+escape(name)+'</b>'+(line?'：'+escape(line):'')+'</li>').join('')+'</ul>'
 }
 const pctText=v=>String(Math.round(v*100)/100)
 const label=r=>r.name||[sauces[r.sauce],r.style===1?'まぜそば':r.style===2?'つけ麺':r.style===3?'冷やしらぁ麺':'らぁ麺'].join('')
 const select=(id,title,opts,v)=>'<label>'+title+'<select id="'+id+'">'+opts.map((x,i)=>'<option value="'+i+'"'+(v===i?' selected':'')+'>'+x+'</option>').join('')+'</select></label>'
 const summary=r=>[styles[r.style],noodles[r.noodle],r.style===1?'汁なし':broths[r.broth],sauces[r.sauce],...r.tops.map(x=>toppings[x])].join(' · ')
 function artwork(r){
  const colors=['#b69a66','#a78964','#cba271','#815339','#b87945','#eac895','#8e6248','#d7bc82']
  const hue=r.style===1?'#714532':r.sauce===2?'#a66237':r.sauce===3?'#b55335':colors[r.broth]
  const garnish=['▰','🥬','🥚','🥩','▥','🧅','🌶','🥟','🌶','🌱','🥩','▪','🥚','🥩','🍋','🌿']
  const items=r.tops.map((i,j)=>'<text x="'+[65,103,83][j]+'" y="'+[47,46,64][j]+'" font-size="19" text-anchor="middle">'+garnish[i]+'</text>').join('')
  return '<svg class="limitedBowl" viewBox="0 0 170 94" aria-hidden="true"><path d="M23 43 Q31 88 85 87 Q140 87 147 43" fill="#fff4dc" stroke="#682d25" stroke-width="3"/><ellipse cx="85" cy="42" rx="63" ry="29" fill="'+hue+'" stroke="#bf4534" stroke-width="6"/><path d="M35 40q12-17 24 0t24 0t24 0t24 0M35 47q12-17 24 0t24 0t24 0t24 0" fill="none" stroke="#f1ce83" stroke-width="'+[2,3.3,5,3.8,1.5,4][r.noodle]+'"/>'+items+(r.style===2?'<ellipse cx="143" cy="76" rx="16" ry="8" fill="#5f3224" stroke="#ebe0c9" stroke-width="3"/>':'')+'</svg>'
 }
 function plot(r,compare=null){
  const hidden=!revealed(r),prefs=flavour(r),labels=recipeAxes()
  const art=hidden?'<div class="limitedMystery" role="img" aria-label="未発見のラーメン"><svg viewBox="0 0 170 94" aria-hidden="true"><path d="M31 31Q43 16 71 20Q92 9 116 24Q130 25 137 34Q151 37 147 48Q133 88 85 88Q36 88 23 48Q19 37 31 31Z"/></svg><span aria-hidden="true">？？？？</span></div>':artwork(r)
  const chart=radarSVG({prefs},{labels,title:'限定レシピの味。'+labels.map((x,i)=>x+' '+prefs[i]).join('、'),comparison:compare?.prefs.slice(0,5)})
  return '<div class="limitedPlot'+(hidden?' isMystery':'')+'">'+art+chart+'</div>'
 }
 const guestSection=()=>unlocked()?'<h3 class="bookSection">限定営業の常連</h3>'+guests.map(([name,hint,line],i)=>'<p><b>'+(a.limited?.guests?.[i]?name:'？？？')+'</b><br><small>'+(a.limited?.guests?.[i]?line:hint)+'</small></p>').join(''):''
 function show(){
  if(fin)return
  if(!unlocked()){modal('<h2>限定営業</h2><p>「多元宇宙のれん分け」を1件建設すると、別ジャンルの暖簾を出せます。</p>');return}
  const s=db();s.unlocked=true
  if(s.active){
   const e=s.active
   modal('<h2>限定営業中</h2><div id="limitedServingPlot">'+plot(e.recipe)+'</div><h3>'+escape(label(e.recipe))+'</h3><p>'+escape(summary(e.recipe))+'</p><p id="limitedCombo" class="mint"></p><p class="limitedStats"><span>残り <b id="limitedTimer"></b></span><span>提供 <b id="limitedSold"></b></span><span>上乗せ <b id="limitedBonus" class="gold"></b></span></p><div id="limitedVisits"></div><button class="small" id="limitedStop">営業を終了</button>')
   $('limitedStop').onclick=()=>{close();save();show()};sync();return
  }
  s.unread=false
  const report=s.report
  const result=report?'<details open><summary>前回の営業結果</summary><p>'+escape(label(report.recipe))+'：'+fmt(BigInt(report.sold||0))+'杯 ／ 上乗せ ¥'+fmt(BigInt(report.bonus||0))+'</p>'+(report.discovered?'<p class="gold">限定銘柄「'+escape(report.discovered)+'」を発見！</p>':'')+(report.visits?.length?'<p>来店 '+report.visits.length+'件</p>'+visitsHTML(report.visits,8,false):'')+'</details>':''
  let r={...defaults,...s.draft};let mins=s.minutes||5,compare=null,compareTouched=false
  const known=regulars.map((g,i)=>({g,i})).filter(({g,i})=>g.prefs&&bookMet(i))
  modal('<h2>限定営業</h2>'+result+'<p class="mint">本店は通常通り。提供の最大1割が限定杯になります。</p><form id="limitedForm"></form><details><summary>限定レシピ帳 · 発見 '+found().length+' / '+combos.length+'</summary><div id="limitedBook"></div></details>'+guestSection())
  const form=$('limitedForm')
  const render=()=>{
   const compareField=known.length?'<label>常連の好みを重ねる<select id="limitedCompare"><option value="">比較しない</option>'+known.map(({g,i})=>'<option value="'+i+'"'+(i===compare?' selected':'')+'>'+escape(g.name)+'</option>').join('')+'</select></label><small>点線は図鑑の好み（相性◎の常連を自動選択・変更可）。6つ目の軸は比較しません。</small>':''
   form.innerHTML='<div id="limitedSavedChips"></div><div id="limitedPlot"></div><div class="limitedFields">'+
    select('ls','提供スタイル',styles,r.style)+select('ln','麺',noodles,r.noodle)+(r.style===1?'':select('lb','スープ',broths,r.broth))+select('lt',r.style===1?'タレ':'味付け',sauces,r.sauce)+select('lo','香味油',oils,r.oil)+select('ld','味の濃さ',['薄め','普通','濃いめ'],(r.strength-1)/2)+select('lf','油の量',['少なめ','普通','多め'],(r.fat-1)/2)+select('lh','麺の硬さ',['やわめ','普通','硬め'],(r.hard-1)/2)+(r.sauce===3?select('lc','辛さ',['控えめ','普通','辛め'],(r.heat-1)/2):'')+'</div>'+
    '<fieldset><legend>トッピング（最大3つ）</legend><div class="limitedTops">'+toppings.map((t,i)=>'<label><input type="checkbox" value="'+i+'"'+(r.tops.includes(i)?' checked':'')+'> '+t+'</label>').join('')+'</div></fieldset>'+
    '<label>黒板のメニュー名<input type="text" id="limitedName" maxlength="40" placeholder="空欄なら自動命名" value="'+escape(r.name)+'"></label><div id="limitedPreview"></div>'+compareField+
    '<label>期間（5〜120分）<input required type="number" id="limitedMinutes" min="5" max="120" step="1" value="'+mins+'"></label><div class="limitedActions">'+[5,30,120].map(n=>'<button class="small" type="button" data-time="'+n+'">'+(n===120?'2時間':n+'分')+'</button>').join('')+'</div><small>短いほど上乗せ率アップ（5分で約×1.48、2時間で×1.0）。長い営業は放置向きです。</small><div class="limitedActions"><button class="buy" type="submit">暖簾を出す</button><button class="small" id="limitedSave" type="button">レシピを保存</button></div>'
   const fields={ls:'style',ln:'noodle',lb:'broth',lt:'sauce',lo:'oil',ld:'strength',lf:'fat',lh:'hard',lc:'heat'}
   for(const [id,k] of Object.entries(fields)){const el=$(id);if(el)el.onchange=()=>{
    const n=Number(el.value);r[k]=['strength','fat','hard','heat'].includes(k)?1+n*2:n
    if(id==='ls'||id==='lt')render();else preview()
   }}
   if($('limitedCompare'))$('limitedCompare').onchange=ev=>{
    // A manual choice (including 比較しない) wins for the rest of this
    // form session; reopening the form re-enables the auto-suggestion.
    compareTouched=true
    compare=ev.target.value===''?null:Number(ev.target.value);preview()
   }
   // Name and duration do not change the visitor forecast, so those
   // edits reuse it instead of re-running the heavy eligible() scan.
   $('limitedName').oninput=ev=>{r.name=ev.target.value;preview(true)}
   $('limitedMinutes').oninput=ev=>{mins=Number(ev.target.value);preview(true)}
   form.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>{$('limitedMinutes').value=mins=Number(b.dataset.time);preview(true)})
   form.querySelectorAll('input[type=checkbox]').forEach(b=>b.onchange=()=>{
    const k=Number(b.value)
    if(b.checked&&r.tops.length<3)r.tops=[...r.tops,k]
    else if(b.checked)b.checked=false
    else r.tops=r.tops.filter(x=>x!==k)
    preview()
   })
   $('limitedSave').onclick=()=>{
    s.saved??=[]
    const copy={...r,tops:[...r.tops]}
    s.saved=[copy,...s.saved.filter(x=>JSON.stringify(x)!==JSON.stringify(copy))].slice(0,12)
    s.draft=copy;save();savedChips();toast('限定レシピを保存した')
   }
   savedChips()
   preview()
  }
  // Saved recipes live as one chip row at the top of the form (the only
  // recall route; the recipe book below lists signature dishes only).
  function savedChips(){
   const box=$('limitedSavedChips');if(!box)return
   const saved=s.saved||[]
   box.innerHTML=saved.length?'<span class="limitedChipsHead">保存</span><div class="limitedChipsRow">'+saved.map((recipe,i)=>'<button class="small limitedChip" type="button" data-recipe="'+i+'" title="'+escape(summary(recipe))+'" aria-label="保存レシピ「'+escape(label(recipe))+'」を呼び出す（'+escape(summary(recipe))+'）">🍜 '+escape(label(recipe))+'</button>').join('')+'</div>':''
   box.querySelectorAll('[data-recipe]').forEach(b=>b.onclick=()=>{const x=s.saved[Number(b.dataset.recipe)];r={...x,tops:[...x.tops]};render()})
   markChips()
  }
  function markChips(){
   const box=$('limitedSavedChips');if(!box)return
   box.querySelectorAll('[data-recipe]').forEach(b=>{
    const on=JSON.stringify(s.saved[Number(b.dataset.recipe)])===JSON.stringify(r)
    b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))
   })
  }
  let forecast=null
  function preview(reuse=false){
   const row=matched(r),near=combos.filter(([, ,st,n,b,t,o,x])=>st===r.style&&n===r.noodle&&(st===1||b===r.broth)&&t===r.sauce&&(o===null||o===r.oil)).find(z=>z[7].some(i=>!r.tops.includes(i)))
   const hint=row?(s.found?.[row[0]]?'銘柄：'+escape(row[1]):'新しい銘柄になりそう。まずは一杯出してみよう。'):near?'「'+escape(toppings[near[7].find(i=>!r.tops.includes(i))])+'」を合わせると、一杯の個性が立ちそう。':'組み合わせ自由。コンボがなくても、相性の良い常連は来ます。'
   // One eligible() scan feeds both the visitor names and the ◎ count
   // behind the affinity uplift; duration/name edits reuse the last scan.
   if(!reuse||!forecast){
    const list=eligible(r,false)
    forecast={good:list.filter(x=>x.score<=2).length,
     // First selectable ◎ regular (met, so present in the compare
     // select) from the same scan: no extra eligible() call.
     top:list.find(x=>x.score<=2&&bookMet(x.i))?.i??null,
     names:list.slice(0,4).map(x=>(x.score<=2?'◎ ':'○ ')+(bookMet(x.i)?regulars[x.i].name:'まだ会っていない常連'))}
   }
   // Auto-suggest the forecast's top ◎ regular for the radar overlay
   // until the user picks someone (or 比較しない) themselves.
   if(!compareTouched&&compare!==forecast.top){
    compare=forecast.top
    const sel=$('limitedCompare');if(sel)sel.value=compare===null?'':String(compare)
   }
   const {good,names}=forecast
   // Mirrors uplift(): combo +5%, otherwise +0.5% per ◎ regular up to
   // four, both scaled by the period coefficient 1.5-minutes/240 and
   // the medal factor. Limited bowls are at most a tenth of all bowls,
   // so the shop-wide figure is a tenth of the limited-bowl figure.
   const medal=typeof medals!=='undefined'?medals.bonus('limited'):0
   const m=Number.isFinite(mins)?Math.min(120,Math.max(5,mins)):5
   const coeff=1.5-m/240,pct=(row?5:Math.min(good,4)*.5)*coeff*(100+medal)/100
   const detail='（'+m+'分・期間係数×'+pctText(coeff)+(medal?'、勲章+'+medal+'%込み':'')+'、本店売上の最大+'+pctText(pct/10)+'%）'
   const returns=row?'<p class="gold">還元見込み：銘柄成立で限定杯の売上に約+'+pctText(pct)+'%上乗せ'+detail+'</p>'
    :good?'<p class="gold">還元見込み：相性◎'+good+'人で約+'+pctText(pct)+'%上乗せ'+(good>4?'（上限4人分）':'')+detail+'</p>'
    :'<p class="mint">還元見込み：上乗せなし（相性◎の常連がいると上乗せ）</p>'
   $('limitedPlot').innerHTML=plot(r,compare===null?null:regulars[compare])
   $('limitedPreview').innerHTML='<b>'+escape(label(r))+'</b><p>'+hint+'</p>'+returns+'<p>来店予想：'+(names.join(' ／ ')||'様子見')+'</p><small>'+(revealed(r)?'図鑑と同じ目盛りで、今の一杯を比べられます。':'初めてのレシピは、最初の一杯を出すと姿が見えます。')+'</small>'
   form.querySelectorAll('input[type=checkbox]').forEach(b=>b.disabled=!b.checked&&r.tops.length===3)
   markChips()
  }
  function book(){
   // Signature dishes only (saved recipes are recalled from the chip
   // row at the top). Undiscovered dishes hint at their style alone:
   // name and ingredients stay hidden.
   $('limitedBook').innerHTML='<ul>'+combos.map(([id,name,style])=>'<li>'+(s.found?.[id]?escape(name):'<span class="limitedUnknown">？？？（'+styles[style]+'）</span>')+'</li>').join('')+'</ul>'
  }
  form.onsubmit=ev=>{
   ev.preventDefault()
   if(s.active||fin||!Number.isInteger(mins)||mins<5||mins>120)return
   const now=Date.now();tick()
   if(fin)return
   const recipe={...r,name:r.name.trim(),tops:[...r.tops]}
   s.draft=recipe;s.minutes=mins
   s.active={recipe,start:now,until:now+mins*60000,sold:'0',bonus:'0',visits:[],rem:0}
   save();show()
  }
  save();render();book()
 }
 function init(){if(unlocked())db().unlocked=true;$('limitedBtn').onclick=show;sync()}
 return {init,migrate,speaker,sync,unlocked,end,sale,talk,close,preserve,metric,guestSection,matched,combos}
})()
