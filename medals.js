// Each record is a lifetime best. Decimal strings keep even late universes exact.
const medals=(()=>{
 const sections=['営業','厨房','宇宙','撃退','隠し','農場','挑戦']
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
  ['bare',4,'店主しかいない','生産設備ゼロで100杯を提供','bare',1],
  ['seven',4,'確変、麺かため','丼を通算777回タップ','taps',777],
  ['balance',4,'全部普通で','仕込み研究6種をすべて同じ段に揃える（各3段以上）','balance',1],
  ['army',4,'昨日の敵は今日の常連','一度のタップで2勢力を同時に撃退','double',1],
  ['clone',4,'発注した覚えがない','一種類の生産設備が1万台以上自己増殖','copies',10000],
  ['all',4,'七つの暖簾','スペシャルスキル7種類をすべて習得','types',7]
 ]
 const series=(section,key,desc,unit,goals,names)=>{
  goals.forEach((n,i)=>rows.push([key+'_'+n,section,names[i],desc,key,n,unit]))
 }
 series(0,'taps','丼をタップ','回',[1000,5000,30000,50000,100000,1000000],['湯切り千本ノック','右腕だけ太い','平ザル三万振り','指紋のない店主','腱まで家系','百万回の麺上げ'])
 series(0,'bowls','ひとつの宇宙で提供','杯',[10n**18n,10n**50n,10n**100n],['宇宙の底が見えた','星の数では足りない','グーゴル杯完売'])
 series(0,'auto','自動提供の最高記録','杯/秒',[10n**8n,10n**16n,10n**40n],['一億人同時入店','秒間一京の厨房','時間が麺に追いつかない'])
 series(1,'batch','時間制の仕込みを受け取る','回',[50,100,500,1000],['仕込みは閉店後に','百日分の鶏油','寸胴と暮らす','千釜入魂'])
 series(1,'built','自費で生産設備を完成','台',[1000,10000,50000],['厨房の不動産王','一万台の火加減','発注書が電話帳'])
 series(1,'ops','調理の修行の合計','段',[250,1000],['ロットの支配者','平ザルの向こう側'])
 series(1,'food','仕込み研究の合計','段',[500,2000],['継ぎ足しの系譜','出汁の博士号'])
 series(1,'taste','美味しさの最高記録','点',[10000],['味覚の限界突破'])
 series(2,'loops','宇宙を崩壊させる','回',[3,5,20,50,100],['三度目の創業','五代目創業者','宇宙の常連','半世紀分の終末','百回目も家系'])
 series(2,'rank','スペシャルスキルの最高ランク','',[5,10,30,50],['一芸に秀でる','専業店主','一筋三十段','道を極めし者'])
 series(2,'rep','宇宙評判の合計','',[500,2000],['星雲の行列','全次元口コミ一位'])
 series(2,'types','習得したスペシャルスキル','種',[4],['四刀流'])
 series(3,'wins','侵略勢力を通算撃退','回',[10,50,100,500,1000],['十戦錬磨','迎撃も通常営業','百戦の平ザル','銀河防衛本部','千客撃退'])
 series(3,'counter','侵略中に丼をタップ','回',[1000,10000],['迎撃千本ノック','戦場の麺上げ'])
 series(3,'streak','時間切れなしで連続撃退','戦',[30],['三十戦無敗'])
 const enemies=['醤油','塩','味噌','二郎系']
 const legends=['カエシの覇王','結晶次元の守り手','赤味噌星雲の英雄','極太麺の壁を越えて']
 enemies.forEach((name,i)=>series(3,'foe'+i,name+'軍を撃退','回',[1,10,100],[name+'軍に初勝利',name+'軍の天敵',legends[i]]))
 // 農場（自社農場シリーズ）。セクションは末尾に追加し、既存勲章の
 // section index と rows の並びは変えない。
 rows.push(['negiFarm',5,'ネギ畑を拓く','ネギ農園を開放','negiFarm',1,''])
 rows.push(['spinachFarm',5,'青菜の畑を拓く','ほうれん草農園を開放','spinachFarm',1,''])
 series(5,'negiTotal','ネギの累計収穫','本',[10000,100000000,10n**12n],['一万本の青さ','一億本の絨毯','一兆本の銀河'])
 // 品種発見は全農園合計（最大48種）。既存の6・12種の段階は据え置きで、
 // 24・48種の段階を追加する（達成済みが取り消される変更はしない）。
 series(5,'farmVars','農園の品種を発見（全農園合計）','種',[6,12,24,48],['変異種ハンター','品種図鑑コンプリート','品種図鑑の達人','全農園品種コンプリート'])
 series(5,'farmShips','農園の作物を出荷','回',[1,20],['初出荷','相場を読む目'])
 series(5,'farmGolden','黄金の作物を掴む','回',[10],['黄金を掴む手'])
 // 小麦農園（第三弾）。既存勲章のID・並びは変えず農場部門の末尾に追加。
 rows.push(['wheatFarm',5,'黄金の畑を拓く','小麦農園を開放','wheatFarm',1,''])
 // 牧場（第四弾・最終弾）。小麦（金）より上位のプラチナ扱い。
 rows.push(['ranchFarm',5,'豚骨の牧場を拓く','牧場を開放','ranchFarm',1,''])
 // 品評会（出品回数と最高ランク、いずれも全農園合算）。農場部門の末尾に追加。
 series(5,'farmContest','農園の品評会に出品（全農園合計）','回',[1,10,50,100],['初出品','品評会の常連','審査員泣かせ','伝説の出品者'])
 series(5,'farmContestBest','品評会の最高ランク（1=佳作〜4=伝説）','',[1,2,3,4],['佳作の青さ','優秀賞の貫禄','最優秀賞の格','伝説を出品した者'])
 const secret=(id,title,desc,key=id,n=1)=>rows.push([id,4,title,desc,key,n])
 secret('lastSecond','閉店間際の逆転','残り1秒以内に撃退する')
 secret('one','一振りで帰れ','最初の1タップで1勢力以上を撃退する')
 secret('invite','わざわざ呼びました','宣戦布告した戦いで全勢力を撃退する')
 secret('pairs','二杯ずつどうぞ','同時襲来を10戦すべて撃退する','pairs',10)
 secret('even','四方八方お得意様','4勢力をそれぞれ25回以上撃退する')
 secret('rice','ライス専門店','大寸胴ゼロでライス炊飯器を10台保有する')
 secret('seats','先に席だけ','生産設備ゼロでカウンターを増席する')
 secret('crew','工事中も営業中','建設と修行を合わせて10件同時に進める')
 secret('recipeBook','仕込み七変化','時間制の仕込みを全7種受け取る')
 secret('overnight','寝る子は炊ける','夜通し炊きの豚骨を10回受け取る','batch2',10)
 secret('mirror','工場の鏡合わせ','店内設備・ロボ・工場の品質を同じ段に揃える（各5段以上）')
 secret('rainbow','七色の師範代','全スペシャルスキルをR3以上にする')
 secret('spacePot','宇宙で店炊き','宇宙複製釜を100台保有する')
 secret('legion','機械の大行列','湯切りロボを1万台保有する','robot',10000)
 // 挑戦（査察・熟成・同盟・マネージャー・常連図鑑・農場連携）。
 // 新部門は末尾（index 6）に追加し、既存部門の index と rows の
 // 並びは変えない。熟成時間は消費で減る現在値だが、best が
 // 最高記録として保持するので勲章は取り消されない。
 // 査察は8種×3段階=最大24段階。最上位24段階を追加する（既存4段階の
 // ID・名前・目標は不変。thresholds 据え置きで24はプラチナになる）。
 series(6,'auditDone','家系警察の査察に合格（段階合計）','段階',[1,6,12,18,24],['査察初合格','家系警察のお墨付き','査察の常連','完全無欠の全部普通','査察皆伝・全部普通の極み'])
 series(6,'soupHours','呼び戻しスープの熟成分を溜める','時間',[10,100,1000],['呼び戻しの始まり','百時間の寸胴','千時間継ぎ足し'])
 rows.push(['ally',6,'昨日の敵は今日の同盟','いずれかの勢力と同盟を結ぶ','ally',1,''])
 rows.push(['manager',6,'任せた、マネージャー','自動購入マネージャーを雇用','manager',1,''])
 // 常連が25人になったため25人の段階を追加。IDは key+'_'+目標 で生成されるので
 // 既存の bookDone_22 は不変で bookDone_25 が新規追加される。22は名前だけ
 // 「常連二十二人衆」に変え、thresholds 据え置きでプラチナのまま（既獲得者の
 // 報酬ランクを下げない）。25もプラチナ。
 series(6,'bookDone','常連図鑑のセリフを集め切る','人',[1,5,11,22,25],['最初の常連を極める','常連五人衆','宇宙の常連制覇','常連二十二人衆','全常連コンプリート'])
 series(6,'farmLink','農場ネットワーク連携レベル','Lv',[5,15,30],['循環の始まり','農場ネットワーク','完全循環農場'])
 // 注文票（達成回数）。挑戦部門の末尾に追加し、既存勲章のID・並びは変えない。
 series(6,'orderDone','常連の注文票を達成','回',[1,10,50,100],['初注文票','太鼓判の常連','注文票五十枚綴り','注文票の達人'])
 // 土づくり度（牧場は牧草地）の4農園合計、最大400。挑戦部門の末尾に
 // 追加し、既存勲章のID・並びは変えない。単位は rank 等と同じく空。
 series(6,'farmSoil','農園の土づくり度合計','',[100,250,400],['土と向き合う','豊かな土壌','完全循環の土'])
 // Display and rewards share the same rank, independent of save order.
 series(6,'limitedCombos','限定銘柄を発見','種',[3,6,10,14],['限定はじめました','黒板が足りない','何屋か分からない名店','多元宇宙の麺博覧会'])
 secret('limitedTour','一軒だけのラーメン博物館','札幌味噌・燕三条風・博多豚骨を発見','limitedTour',1)
 secret('limitedDry','レンゲ、今日は休みです','汁なしを3銘柄発見','limitedDry',3)
 const metals=['bronze','silver','gold','platinum']
 const rankNames=['銅','銀','金','プラチナ']
 // Minimum goals for silver, gold and platinum, in the metric's own units.
 const thresholds={
  limitedCombos:[6,10,14],
  taps:[1000,10000,100000],bowls:[200000000,10n**18n,10n**100n],
  auto:[10n**8n,10n**16n,10n**40n],batch:[50,100,1000],built:[10000,50000],
  ops:[50,250,1000],food:[500,2000],taste:[1000,10000],
  loops:[3,10,50],rank:[5,20,50],rep:[100,500,2000],wins:[50,100,1000],
  counter:[1000,10000],foe:[10,100],
  negiTotal:[100000000,10n**12n],farmVars:[12],farmShips:[20],farmGolden:[50],
  farmContest:[10,50,100],farmContestBest:[2,3,4],
  auditDone:[6,12,18],soupHours:[10,100,1000],bookDone:[5,11,22],farmLink:[5,15,30],orderDone:[10,50,100]
 }
 const individual={
  limitedTour:2,limitedDry:1,
  pot:0,robot:0,factory:0,peace:1,album:1,types_4:1,streak_30:2,
  bare:0,seven:0,balance:1,army:2,clone:1,all:2,lastSecond:1,one:1,
  invite:0,pairs:2,even:2,rice:0,seats:0,crew:1,recipeBook:3,overnight:2,
  mirror:1,rainbow:3,spacePot:2,legion:2,
  negiFarm:0,spinachFarm:1,wheatFarm:2,ranchFarm:3,farmVars_12:2,farmVars_24:2,farmVars_48:3,
  ally:0,manager:1,farmSoil_100:1,farmSoil_250:2,farmSoil_400:3
 }
 function rankOf([id,,,,key,goal]){
  if(individual[id]!==undefined)return individual[id]
  const levels=thresholds[key.startsWith('foe')?'foe':key]
  return levels.filter(min=>goal>=min).length
 }
 const byRank=metals.map((_,rank)=>rows.filter(row=>rankOf(row)===rank))
 // Each medal gives one permanent, additive bonus within its category.
 const labels={limited:'限定営業の上乗せ',hand:'手作業',auto:'自動提供',sale:'売上',pot:'仕込み報酬',build:'新規建設速度',train:'新規修行速度',guard:'侵略時の減収を軽減',strike:'迎撃力'}
 const kinds={limitedCombos:'limited',limitedTour:'limited',limitedDry:'limited',taps:'hand',bowls:'sale',auto:'auto',pots:'auto',robot:'auto',factory:'auto',taste:'sale',food:'train',ops:'hand',batch:'pot',built:'build',rep:'sale',factions:'guard',album:'build',loops:'auto',rank:'train',types:'train',wins:'guard',counter:'hand',streak:'strike',negiFarm:'auto',spinachFarm:'auto',wheatFarm:'auto',ranchFarm:'auto',negiTotal:'sale',farmVars:'auto',farmShips:'sale',farmGolden:'auto',farmContest:'auto',farmContestBest:'sale',auditDone:'auto',soupHours:'sale',ally:'sale',manager:'build',bookDone:'auto',farmLink:'auto',orderDone:'auto',farmSoil:'auto'}
 const special={bare:'hand',seven:'hand',balance:'train',army:'strike',clone:'auto',all:'sale',lastSecond:'guard',one:'strike',invite:'guard',pairs:'strike',even:'sale',rice:'auto',seats:'build',crew:'build',recipeBook:'pot',overnight:'pot',mirror:'build',rainbow:'train',spacePot:'auto',legion:'auto'}
 const bonusText=(key,n)=>key==='guard'?'侵略時の減収を'+n+'ポイント軽減':labels[key]+' ＋'+n+(key==='strike'?'':'％')
 // Guard totals 14 points, leaving 1% loss even with the full 20-point perk.
 const percent=[2,4,6,10],guard=[0.5,1,1.5,3]
 const strike={silver:1,gold:2} // Only these two ranks grant whole hits.
 const totals={}
 const bonus=key=>totals[key]||0
 function tally(){
  for(const key of Object.keys(labels))totals[key]=0
  for(const row of rows)if(book().won[row[0]])totals[row[7]]+=row[8]
 }
 for(const row of rows){
  const [id,,,,key,goal]=row
  const kind=special[id]||kinds[key]||(goal===100?'strike':goal===10?'guard':'sale')
  const rank=rankOf(row)
  row[7]=kind
  row[8]=kind==='strike'?strike[metals[rank]]:kind==='guard'?guard[rank]:percent[rank]
 }
 const rewardText=row=>bonusText(row[7],row[8])
 const glyph='<svg viewBox="0 0 32 38" aria-hidden="true"><path fill="currentColor" stroke="none" d="M7 19h18l4 18-9-5-4 5-4-5-9 5z"/><circle cx="16" cy="15" r="13" fill="var(--coin)" stroke-width="2.5"/><path d="m16 6 2.6 5.5 6.1.8-4.5 4.3 1.2 6.1-5.4-3-5.4 3 1.2-6.1-4.5-4.3 6.1-.8z" fill="currentColor" stroke="none"/></svg>'
 const book=()=>a.medals
 const count=i=>rows.filter(([id,section])=>(i===undefined||i===section)&&book().won[id]).length
 let pendingOnly=false,selected=0,timerId,shown='',viewKey=''
 function mark(){
  const btn=$('medals')
  btn.classList.toggle('new',!!book().unread.length)
  btn.setAttribute('aria-label','勲章 '+count()+' / '+rows.length+(book().unread.length?'　新着あり':''))
 }
 function init(){
  const legacy=!a.medals?.expanded&&(a.loop||a.n>0n||a.g.some(Boolean))
  a.medals??={best:{},won:{},unread:[],queue:[]}
  const b=book()
  if(!b.expanded){
   // A pre-update save may include wins both before and after the double-reputation perk.
   a.rep.forEach((rep,i)=>b.best['foe'+i]=String(Math.ceil(rep/(a.ranks[5]>=5?2:1))))
   b.best.wins=String(sum(enemies.map((_,i)=>Number(b.best['foe'+i]))))
   b.expanded=true
  }
  tally()
  $('medals').onclick=open
  document.addEventListener('visibilitychange',pump)
  check(legacy)
  mark();pump()
 }
 function add(key,n=1){
  const b=book().best
  b[key]=String(BigInt(b[key]||0)+BigInt(n))
 }
 function victory(ids,battle,now,clear){
  add('wins',ids.length)
  for(const id of ids)add('foe'+id)
  if(ids.length===2)add('double')
  if(battle.until-now<=1000)add('lastSecond')
  if(battle.taps===1)add('one')
  if(clear){
   if(battle.manual)add('invite')
   if(battle.pair)add('pairs')
   book().streak=(book().streak||0)+1
  }
 }
 // Best records and goals are non-negative integers, some thousands of
 // digits long. Compare them as digit strings (length, then lexicographic)
 // instead of parsing both sides into BigInts on every check.
 const goalText=row=>row[9]??(row[9]=String(row[5]))
 const digitGt=(v,best)=>{
  const s=String(v),b=best||'0'
  if(s[0]==='-')return false // e.g. farmContestBest is -1 before any contest
  return s.length!==b.length?s.length>b.length:s>b
 }
 const digitGte=(best,goal)=>{
  const b=best||'0'
  return b.length!==goal.length?b.length>goal.length:b>=goal
 }
 // 土づくり度（牧場は牧草地）の合計。medals.js は farm.js より前に
 // 読み込まれ、init() の check() は farmNormalize() より前に走るため、
 // farm.js の farmSoil() と同じ導出をここで再現する: 開放済み農園は
 // 基準値 soil から soilAt 以降2分ごとに+1、上限100。soil が無い
 // 旧セーブの開放済み農園は farmNormalize() の補完と同じく80扱い
 // （基準時刻も現在に置き直されるので経過分は足さない）。soilAt が
 // 壊れている場合も補完と同じく現在扱いで、値だけ保つ。未開放は0。
 // 4農園分の定数時間で、check は1秒間引き済みなので性能問題はない。
 function farmSoilTotal(){
  const now=Date.now()
  let total=0
  for(const f of [a.farm,a.farm2,a.farm3,a.farm4]){
   if(!f||typeof f!=='object'||!f.open)continue
   if(!Number.isFinite(f.soil)){total+=80;continue}
   const base=Math.max(0,Math.min(100,Math.floor(f.soil)))
   const at=Number.isFinite(f.soilAt)&&f.soilAt>0?f.soilAt:now
   total+=Math.min(100,base+Math.floor(Math.max(0,now-at)/120000))
  }
  return total
 }
 function check(legacy=false){
  const b=book()
  const stats={
   ...((typeof limited!=='undefined')?limited.metric():{}),
   bowls:previousEnd,auto:rate()/scale,
   pots:a.g[0],robot:a.g[4],factory:a.g[5],taste:taste(),food:sum(a.food),ops:sum(a.ops),
   rep:sum(a.rep),factions:a.rep.filter(Boolean).length,album:(a.album||0)+1,
   loops:a.loop+Number(a.n>=end),rank:Math.max(...a.ranks),types:a.ranks.filter(Boolean).length,
   copies:(a.copies?.g||[]).reduce((max,n)=>Math.max(max,n||0),0),
   streak:b.streak||0,even:Number(enemies.every((_,i)=>Number(b.best['foe'+i])>=25)),
   rice:Number(!a.g[0]&&a.g[1]>=10),seats:Number(!a.g.some(Boolean)&&a.shop[0]>0),
   crew:Number(a.jobs.length>=10),recipeBook:Number(recipes.every((_,i)=>b.best['batch'+i])),
   mirror:Number(a.shop[2]>=5&&a.shop[2]===a.shop[3]&&a.shop[3]===a.shop[4]),
   rainbow:Number(Math.min(...a.ranks)>=3),spacePot:Number(a.g[16]>=100),
   bare:Number(!a.g.some(Boolean)&&a.n>=100n),
   balance:Number(a.food[0]>=3&&a.food.every(n=>n===a.food[0])),
   // 農場。起動直後（farmNormalize 前）は total が文字列のことがあるが
   // BigInt 変換で通る。未開放・旧セーブでも ?. で落ちないようにする。
   negiFarm:Number(!!a.farm?.open),spinachFarm:Number(!!a.farm2?.open),wheatFarm:Number(!!a.farm3?.open),ranchFarm:Number(!!a.farm4?.open),
   negiTotal:a.farm?.total??0n,
   farmVars:typeof farmVarFound==='function'?farmVarFound():0,
   farmShips:(a.farm?.shipped||0)+(a.farm2?.shipped||0)+(a.farm3?.shipped||0)+(a.farm4?.shipped||0),
   farmGolden:(a.farm?.golden||0)+(a.farm2?.golden||0)+(a.farm3?.golden||0)+(a.farm4?.golden||0),
   farmContest:(a.farm?.contestCount||0)+(a.farm2?.contestCount||0)+(a.farm3?.contestCount||0)+(a.farm4?.contestCount||0),
   farmContestBest:Math.max(-1,a.farm?.contestBest??-1,a.farm2?.contestBest??-1,a.farm3?.contestBest??-1,a.farm4?.contestBest??-1),
   // 挑戦。medals.js は farm/audit/soup/manager/ally より前に読み込まれ、
   // medals.init() の check() は各 Normalize より前に走るため、未初期化・
   // 旧セーブ・壊れた型でも ?. と typeof ガードで落ちないようにする。
   // 査察は a.audit.done の値合計（8種×3段階で最大24に丸める）。
   auditDone:Math.min(24,Object.values(a.audit?.done||{}).reduce((s,v)=>s+Math.max(0,Number(v)||0),0)),
   // 熟成は分単位の現在値。best が最高記録を保持する。
   soupHours:Math.floor(Math.max(0,Number(a.soup?.age)||0)/60),
   ally:Number(Number.isInteger(a.ally)&&a.ally>=0),
   manager:Number(!!a.manager?.hired),
   // 侵略勢力は bookLines が空で bookComplete が偽になるため数に入らない。
   bookDone:typeof bookComplete==='function'&&typeof regulars!=='undefined'?regulars.filter((_,i)=>bookComplete(i)).length:0,
   farmLink:typeof farmLinkLevel==='function'?farmLinkLevel():0,
   // 注文票の達成回数。medals.init() の check() は orderInit() より前に走るため
   // a.order が未初期化・未正規化でも落ちないよう ?. と数値ガードを通す。
   orderDone:Math.max(0,Math.floor(Number(a.order?.done)||0)),
   // 土づくり度は減らない現在値の合計（最大400）。best が最高記録を保持する。
   farmSoil:farmSoilTotal()
  }
  if(a.n>stats.bowls)stats.bowls=a.n
  let dirty=false
  for(const [k,v] of Object.entries(stats)){
   if(digitGt(v,b.best[k])){b.best[k]=String(v);dirty=true}
  }
  const won=[]
  for(const row of rows){
   const [id,,,,key]=row
   if(!b.won[id]&&digitGte(b.best[key],goalText(row))){
    b.won[id]=true;b.unread.push(id);won.push(id)
   }
  }
  if(won.length){
   tally()
   // 短時間に多数獲得しても通知が延々と流れないよう、4件以上は
   // 先頭2件だけ個別に知らせ、残りを '+N' 1件に集約する。
   // legacy（旧セーブ反映）は従来通り全件を '+N' に集約する。
   // won/unread の記録は集約しても全件分残る。
   b.queue.push(...(legacy&&won.length>1?['+'+won.length]
    :won.length>=4?[won[0],won[1],'+'+(won.length-2)]:won))
   mark();pump()
  }
  if($('medalList')&&$('modal').open&&(dirty||won.length||shown!==b.best.taps+'/'+b.best.batch))refresh()
  return won.length>0
 }
 // 既存セーブ等でキューがすでに長い場合の集約。個別IDが5件以上
 // 残っていたら、先頭（これから表示する1件）の次以降を '+N' 1件に
 // 畳む。途中の '+N' も件数に合算する。表示中の通知（timerId が
 // 立っている間）には触れず、queue の形式も変えない。
 function foldQueue(){
  const b=book(),q=b.queue
  const singles=q.filter(x=>!String(x).startsWith('+')).length
  if(singles<5||q.length<2)return
  let n=0
  for(const x of q.slice(1))n+=String(x).startsWith('+')?(parseInt(x.slice(1),10)||0):1
  if(n>1)b.queue=[q[0],'+'+n]
 }
 function pump(){
  const b=book()
  if(timerId||document.hidden||!b.queue.length)return
  foldQueue()
  const snack=$('medalSnack'),id=b.queue[0]
  const row=rows.find(r=>r[0]===id)
  const rank=row?rankOf(row):null
  snack.dataset.rank=row?metals[rank]:''
  snack.innerHTML=glyph+'<span><small>'+(row?rankNames[rank]+' ・ '+(row[1]===4?'隠し勲章を獲得！':'勲章を獲得！'):'これまでの記録を反映')+'</small>'+(row?row[2]+'<small>'+rewardText(row)+'</small>':id.slice(1)+'個の勲章を獲得！')+'</span>'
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
  pendingOnly=false
  const fresh=book().unread
  selected=fresh.length?rows.find(r=>r[0]===fresh.at(-1))[1]:0
  modal('<div id="medalHead"><div class="row"><h2>勲章帳</h2><strong id="medalTotal"></strong><button id="medalClose" aria-label="勲章帳を閉じる">×</button></div><div id="rankTotals" aria-label="全称号のランク別獲得数"></div><div id="medalTabs"></div><label class="awardFilter"><input type="checkbox" id="medalPending"> 未獲得のみ表示</label></div><details id="medalPerks"><summary>発動中の勲章ボーナス</summary><small id="medalStats"></small><small>銅・銀・金・プラチナの順に、1個あたり＋'+percent.join('／')+'％。減収軽減は'+guard.join('／')+'ポイント、迎撃力は銀＋'+strike.silver+'・金＋'+strike.gold+'。同じ効果は加算されます。</small></details><div id="medalList"></div><small>獲得した勲章と最高記録は宇宙崩壊後も残ります。ランクは達成条件の難しさを示します。隠し勲章のランクは獲得すると判明します。</small>')
  $('medalPending').onchange=e=>{pendingOnly=e.target.checked;refresh();$('modal').scrollTop=0}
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
  const current=rows.filter(r=>r[1]===selected&&(!pendingOnly||!b.won[r[0]]))
  const summary=Object.keys(labels).filter(k=>bonus(k)).map(k=>bonusText(k,bonus(k))).join(' ／ ')
  $('medalStats').textContent=summary||'勲章を獲得すると効果が重なります。'
  const total=count()
  $('medalTotal').textContent=total+' / '+rows.length+' 獲得'
  const breakdown=byRank.map((group,rank)=>{
   const won=group.filter(([id])=>b.won[id]).length
   return '<span data-rank="'+metals[rank]+'"><span class="rankTag">'+rankNames[rank]+'</span>'+won+' / '+group.length+'</span>'
  }).reverse().join('')
  if($('rankTotals').innerHTML!==breakdown)$('rankTotals').innerHTML=breakdown
  Array.from($('medalTabs').children).forEach((btn,i)=>{
   const group=rows.filter(r=>r[1]===i)
   const label=sections[i]+'<small>'+count(i)+' / '+group.length+'</small>'
   if(btn.innerHTML!==label)btn.innerHTML=label
   btn.setAttribute('aria-pressed',i===selected)
   btn.classList.toggle('new',i!==selected&&group.some(([id])=>b.unread.includes(id)))
  })
  const html=current.map(row=>{
   const [id,i,title,desc,key,goal,unit]=row
   const earned=b.won[id],hidden=i===4&&!earned
   const target=BigInt(goal),v=earned?target:BigInt(b.best[key]||0)
   const pct=Number(v*10000n/target)/100
   const gauge=i===4?'':'<div class="medalGauge"><progress max="100" value="'+pct+'" aria-label="'+title+'"></progress><small>'+fmt(v)+' / '+fmt(target)+unit+'</small></div>'
   const rank=rankOf(row)
   const badge=hidden?glyph:'<span class="rankBadge" data-rank="'+metals[rank]+'">'+glyph+'<span class="rankTag">'+rankNames[rank]+'</span></span>'
   return '<div class="award '+(earned?'earned':'')+'">'+badge+'<div><strong>'+(hidden?'？？？？':title)+'</strong>'+(earned?'<b>獲得済</b>':'')+(hidden?'':'<small>'+desc+'</small>'+gauge+'<small class="prize">'+rewardText(row)+'</small>')+'</div></div>'
  }).join('')||'<p class="mint">この部門は全勲章を獲得済みです。</p>'
  if(viewKey!==html){$('medalList').innerHTML=html;viewKey=html}
  b.unread=b.unread.filter(id=>!current.some(r=>r[0]===id))
  mark()
 }
 return {init,check,add,bonus,victory}
})()
