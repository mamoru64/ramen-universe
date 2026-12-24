// Each score is a permanent endorsement from another universe.
const invasion=(()=>{
 const factions=[
  ['醤油','醤油銀河','shoyu',15,'醤油艦隊の提督','濃いめ・燻製増し','醤油は澄んでこそ。豚骨で濁らせる店は我が艦隊が接収する！','あの豚骨を突き抜ける醤油のキレ……全艦、食券を買え。','母星に帰ってもあの燻香が鼻から抜けん。チャーシュー、土産で頼む。'],
  ['塩','結晶次元','shio',18,'塩の結晶騎士','薄め・鶏油多め','塩のひと粒まで見通せるスープこそ至高。茶色い海を浄化しに来た。','塩気が鶏油の甘みをここまで引き出すとは。剣を置く。レンゲをくれ。','結晶になるまで煮詰めたら母国で売れるぞ、このカエシ。'],
  ['味噌','赤味噌星雲','miso',21,'味噌星雲の大将','硬め・生姜多め','その寸胴、丸ごと味噌を溶いてやる。中華鍋の火力を思い知れ！','味噌なしでこのコクかよ。参った。すまんが半ライスも頼む。','ここの生姜、後半にひとつまみ入れると豚の甘さが戻るんだよな。'],
  ['二郎系','極太麺次元','mountain',24,'極太麺次元の総帥','大盛り・ニンニク','丼のフチが見えてるぞ。そんな盛りで我らの腹を満たせると思うな！','なるほど。ライスの方に山を築くのか。全軍、海苔を増せ！','あの短い麺、飯を食う隙ができるんだよ。よく考えたな。']
 ]
 Object.assign(sprites,{
  shoyu:'..kk....gg/..kk.ppggg/.ykkpppgooy/oyyoooooyyo/wwwwwwwwwww/.rrkrrrkrr/.rrwrrrwrr/..rrrrrrr/...wwwww/..o.y.y.o/...o...o',
  shio:'.....m/....mwm/..bmmwmmb/..wbmmmbyw/.yyyyyyyyy/bwwwwwwwwwb/.bbkbbbkbb/.bbmbbbmbb/..bwwwwwb/...bbbbb/..m..m..m',
  miso:'...g..gy/..yggyygo/.ooyyywwgo/oywowyyooyo/yyyyyyyyyyy/.ookoookoo/.oowooowoo/..orr r rro/...ooooo/...y.o.y/..o..y..o'.replaceAll(' ',''),
  mountain:'.....w/....wgw/...wgwww/..wwwwggw/..gwgwwww/.pwwwgwwwp/pppyyyyyppp/yyyyyyyyyyy/.yykyyykyy/..yyyyyyy/...wwwww/..y..y..y'
 })
 const offset=regulars.length
 for(const f of factions)regulars.push({name:f[4],order:f[5],sprite:f[2]})
 function init(){
  a.rep??=[0,0,0,0]
  a.deck??=[]
  a.nextRaid??=0
  a.foreignVisits??=0
 }
 const score=()=>famePercent(sum(a.rep))
 const active=(now=Date.now())=>!!a.raid&&now<a.raid.until
 const penalty=()=>Math.max(0,35-medals.bonus('guard')-2*a.perks[13])
 const unit=(base,under=active())=>base*BigInt(1000+sum(a.rep)*fameTenths())*BigInt(100+medals.bonus('sale'))*BigInt(under?200-2*penalty():200)/20000000n
 const reward=()=>a.ranks[5]>=5?2:1
 const bossChance=0.15
 const target=i=>a.raid.targets?.[i]??factions[i][3]
 const armies=()=>a.raid?.ids??(a.raid?[a.raid.id]:[])
 function schedule(now){
  const [lo,hi]=evolution.raids(a.ranks[5])
  a.nextRaid=now+1000*lo+Math.floor(Math.random()*(1000*(hi-lo)+1))
 }
 function adjust(now){
  if(a.nextRaid>now+1000*evolution.raids(a.ranks[5])[1])schedule(now)
 }
 function expire(now){
  if(!a.raid||active(now))return
  const id=armies()[0]
  a.medals.streak=0; schedule(a.raid.until);delete a.raid
  if(!fin){toast('撤退。売上回復');voice('時間切れだ。撤退するぞ。……次は開店前から並ぶ。',offset+id)}
 }
 function start(now,manual=false){
  const ids=[]
  while(ids.length<(a.ranks[5]>=10?2:1)){
   if(!a.deck.length)a.deck=[0,1,2,3]
   const pool=a.deck.filter(i=>!ids.includes(i))
   const pick=pool[Math.floor(Math.random()*pool.length)]
   a.deck.splice(a.deck.indexOf(pick),1);ids.push(pick)
  }
  const id=ids[0]
  const boss=!a.feverUntil&&Math.random()<bossChance
  a.raid={id,ids,hits:0,until:now+(boss?60000:45000),manual,pair:ids.length===2,taps:0,boss}
  // Snapshot the tap requirement so a medal earned mid-fight can't move the goal.
  if(boss){
   a.raid.targets=Object.fromEntries(ids.map(i=>[i,10*Math.ceil(factions[i][3]/defense())]))
   toast('ボス襲来！ 撃退で100秒間、提供・売上 ×10')
  }
  voice(boss?'この丼を空にできたら、うちの宇宙の全員を連れてくるぞ！':manual?'侵略要請が届いたんだが、どういうことだ？':factions[id][6],offset+id);beep(170);save()
 }
 function check(now){
  expire(now)
  if(fin||a.raid||document.hidden||$('modal').open||a.n<100n)return
  if(!a.nextRaid){a.nextRaid=now+12000;save()}
  else if(now>=a.nextRaid)start(now)
 }
 function declare(){
  const now=Date.now()
  if(fin||a.ranks[5]<3||a.n<100n||a.raid||a.callAt>now)return
  settle(last,now);last=now
  if(fin)return
  a.callAt=now+60000;meters.close();start(now,true);update()
 }
 function defend(now){
  expire(now)
  const battle=a.raid
  if(!battle||fin)return
  medals.add('counter')
  battle.taps=(battle.taps??(battle.hits?1:0))+1
  battle.hits+=battle.boss?1:defense()
  if(kitchen.moving())$('enemy').animate([{transform:'translateX(4px) rotate(9deg)'},{transform:'translateX(-3px)'},{transform:'none'}],{duration:145})
  const won=armies().filter(i=>battle.hits>=target(i))
  if(won.length){
   const left=armies().filter(i=>!won.includes(i))
   medals.victory(won,battle,now,!left.length)
   if(left.length){battle.ids=left;battle.id=left[0]}
   else{delete a.raid;schedule(now)}
   for(const id of won)a.rep[id]+=reward()
   const cut=(evolution.raids(a.ranks[5])[2]*1000+raidCut())*won.length
   const cleared=battle.boss&&!left.length
   if(cleared)a.feverUntil=now+100000
   if(a.ranks[5]>=20)a.supportUntil=now+30000
   evolution.cut(now,cut)
   const id=won[0]
   voice(cleared?'参った！ 約束通り、全宇宙で食いに来たぞ。全員ライス付きだ！':a.ranks[5]>=20?'先週まで敵だったのに、今月から店長だよ。':factions[id][7],offset+id)
   beep(880);render()
   toast(cleared?'ボス撃退！ 大繁盛フィーバー突入！':won.map(i=>factions[i][0]).join('・')+'撃退！ 評判＋'+reward()*won.length+(cut?'　全作業 −'+cut/1000+'秒':''))
   // Save on victory only. Serializing the whole state on every tap made
   // rapid defending lag with a huge late-game save; hit progress is
   // covered by the 3s periodic save and the pagehide/visibilitychange
   // saves in game.js, so at most a few seconds of hits can be lost.
   save()
  }
 }
 function show(){
  if(!$('attack'))return
  const on=active()&&!fin
  $('serve').classList.toggle('underAttack',on)
  $('attack').hidden=!on
  if(!on)return
  const {until,hits,boss}=a.raid,ids=armies(),key=(boss?'boss':'')+ids.join('/')
  $('attack').classList.toggle('boss',!!boss)
  $('bossPrize').hidden=!boss
  if($('enemy').dataset.target!==key){
   icon($('enemy'),factions[ids[0]][2]);$('enemy').dataset.target=key
   $('hostile').textContent=ids.map(i=>factions[i][0]).join('＋')+(boss?' BOSS':'襲来！')
  }
  const hp=Math.max(...ids.map(target))
  $('raidLoss').textContent='売上 −'+penalty()+'%'
  $('deadline').textContent=Math.max(0,Math.ceil((until-Date.now())/1000))+'秒'
  $('remainingHits').textContent=(ids.length>1?'同時迎撃 ':'丼を')+'あと'+Math.ceil((hp-hits)/(boss?1:defense()))+'回'
  $('resistance').style.width=(100*(1-hits/hp))+'%'
 }
 function refresh(){
  const b=$('callRaid'),now=Date.now()
  if(!b)return
  b.disabled=fin||a.n<100n||!!a.raid||a.callAt>now
  b.textContent=a.n<100n?'100杯で宣戦解禁':a.raid?'迎撃中':a.callAt>now?'再宣戦まで '+clockText(a.callAt-now):'宣戦布告'
 }
 function guest(){
  const ids=a.rep.flatMap((v,i)=>v?[i]:[])
  if(!ids.length||a.foreignVisits++%4!==0)return false
  let id=ids[Math.floor(a.foreignVisits/4)%ids.length]
  voice(factions[id][8],offset+id);return true
 }
 function summary(container){
  const r=a.ranks[5],[lo,hi,baseCut]=evolution.raids(r),cut=baseCut+raidCut()/1000
  container.innerHTML='<h2>宇宙別の評判</h2><b class="gold">恒久売上ボーナス ＋'+score()+'％</b>'+(r?'<small class="mint">のれん分け　自動提供 ＋'+branchTotal()+'％</small>':'')+allySummaryLine()+(r>=3?'<button class="buy" id="callRaid">宣戦布告</button>':'')+'<div id="armies"></div><p>丼をタップして1勢力撃退で評判＋'+reward()+'・売上＋'+famePercent(reward())+'％。周回後も有効。</p><small>100杯から襲来。通常45秒、ボス60秒。売上−'+penalty()+'％。次は'+lo+'〜'+hi+'秒後。閉店中の新規襲来なし。フィーバー中を除き15％でボス襲来。開始時の必要タップ数の10倍で全勢力を撃退すると、100秒間は提供数と売上総額が10倍。'+(cut?'1勢力撃退で全作業を'+cut+'秒短縮。':'')+(r>=10?'2勢力を同時迎撃。':'')+(r>=20?'撃退後30秒間は自動提供2倍。':'')+'</small>'
  if($('callRaid')){$('callRaid').onclick=declare;refresh()}
  factions.forEach((f,i)=>{
   const row=document.createElement('div'),c=document.createElement('canvas')
   row.className='army';icon(c,f[2])
   row.innerHTML='<div><b>'+f[0]+'軍</b><small>要 '+Math.ceil(f[3]/defense())+'回</small></div><div>評判 '+a.rep[i]+'<small class="mint">売上 +'+famePercent(a.rep[i])+'%</small></div>'+allyButton(i)
   row.prepend(c);$('armies').append(row)
  })
  allyBind(container)
 }
 return {refresh,adjust,init,unit,active,show,defend,check,expire,guest,summary,offset}
})()
