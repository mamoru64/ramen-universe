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
 const score=()=>a.rep.reduce((x,y)=>x+y,0)*3
 const active=(now=Date.now())=>!!a.raid&&now<a.raid.until
 const unit=(base,under=active())=>base*BigInt(100+score())*BigInt(under?65:100)/10000n
 function schedule(now){a.nextRaid=now+360000+Math.floor(Math.random()*240001)}
 function expire(now){
  if(!a.raid||active(now))return
  const id=a.raid.id
  schedule(a.raid.until);delete a.raid
  if(!fin){toast(factions[id][0]+'軍が撤退。売上回復');voice('時間切れだ。撤退するぞ。……次は開店前から並ぶ。',offset+id)}
 }
 function start(now){
  if(!a.deck.length)a.deck=[0,1,2,3]
  const id=a.deck.splice(Math.floor(Math.random()*a.deck.length),1)[0]
  a.raid={id,hits:0,until:now+45000}
  voice(factions[id][6],offset+id);beep(170);save()
 }
 function check(now){
  expire(now)
  if(fin||a.raid||document.hidden||$('modal').open||a.n<100n)return
  if(!a.nextRaid){a.nextRaid=now+12000;save()}
  else if(now>=a.nextRaid)start(now)
 }
 function defend(now){
  expire(now)
  const battle=a.raid
  if(!battle||fin)return
  const id=battle.id,f=factions[id]
  battle.hits+=a.special===2?2:1
  if(kitchen.moving())$('enemy').animate([{transform:'translateX(4px) rotate(9deg)'},{transform:'translateX(-3px)'},{transform:'none'}],{duration:145})
  if(battle.hits>=f[3]){
   a.rep[id]++;delete a.raid;schedule(now)
   voice(f[7],offset+id);beep(880)
   toast(f[0]+'軍を撃退！ '+f[1]+'の評判 +1　売上 +3%')
  }
  save()
 }
 function show(){
  $('fame').textContent='宇宙評判 +'+score()+'%'
  if(!$('attack'))return
  const on=active()&&!fin
  $('serve').classList.toggle('underAttack',on)
  $('attack').hidden=!on
  if(!on)return
  const {id,until,hits}=a.raid,f=factions[id]
  if($('enemy').dataset.target!==String(id)){
   icon($('enemy'),f[2]);$('enemy').dataset.target=String(id)
   $('hostile').textContent=f[0]+'軍 襲来！'
  }
  $('deadline').textContent=Math.max(0,Math.ceil((until-Date.now())/1000))+'秒'
  $('remainingHits').textContent='丼をあと'+Math.ceil((f[3]-hits)/(a.special===2?2:1))+'回タップ'
  $('resistance').style.width=(100*(1-hits/f[3]))+'%'
 }
 function guest(){
  const ids=a.rep.flatMap((v,i)=>v?[i]:[])
  if(!ids.length||a.foreignVisits++%4!==0)return false
  let id=ids[Math.floor(a.foreignVisits/4)%ids.length]
  voice(factions[id][8],offset+id);return true
 }
 function summary(){
  modal('<h2>宇宙別の評判</h2><b class="gold">恒久売上ボーナス ＋'+score()+'％</b><p>累計100杯から侵略が発生。45秒間、一杯の売上が35％下がります。丼を手動でタップして撃退しよう。</p><div id="armies"></div><p>撃退するたびに相手の宇宙で評判が1上がり、全店の売上に3％ずつ加算。周回後も残ります。</p><small>襲来は撤退・撃退から6〜10分後。ゲームを閉じている間は新たな侵略は発生しません。時間切れでも評判は下がりません。</small>')
  factions.forEach((f,i)=>{
   const row=document.createElement('div'),c=document.createElement('canvas')
   row.className='army';icon(c,f[2])
   row.innerHTML='<div><b>'+f[0]+'軍</b><small>'+f[1]+'・'+Math.ceil(f[3]/(a.special===2?2:1))+'回</small></div><div>評判 '+a.rep[i]+'<small class="mint">売上 +'+a.rep[i]*3+'%</small></div>'
   row.prepend(c);$('armies').append(row)
  })
 }
 $('fame').onclick=summary
 return {init,unit,active,show,defend,check,expire,guest}
})()
