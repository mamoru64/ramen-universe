const fs=require('fs'),assert=require('node:assert/strict')
const src=['evolution.js','fever.js','invasion.js','medals.js','limited.js','game.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n').split('evolution.init(last);')[0]
const failures=[]
function test(name,body,loop=30,overrides={}){
 const data={n:'0',yen:'0',loop,g:[],log:[],t:1000000,...overrides}
 try{
 new Function('data','assert',`
 const Math=Object.create(globalThis.Math),elements={},$=id=>elements[id]??={dataset:{},style:{},classList:{toggle(){}},append(){},querySelectorAll(){return[]},showModal(){},close(){}},document={createElement:()=>({setAttribute(){},prepend(){}})},sprites={},regulars=[],reviewHistory=()=>{},localStorage={getItem:()=>JSON.stringify(data),setItem(){}},meters={close(){},update(){},init(){}},kitchen={moving:()=>false,feed(){},refresh(){}},icon=()=>{}
 // regulars.js / farm.js / scenes.js are not concatenated: stub their surface
 // as "no book, no farm" so numeric bonuses stay 0 and balance asserts hold.
 const regularBook=()=>{},bookRegister=()=>{},bookTalk=()=>false,bookBadge=()=>{},bookBonus=()=>0,visitorTalk=()=>false,portrait=()=>{},showKitchen=()=>{}
 let farmMode=false,farmTab=0
 const farmTastePoints=()=>0,farmAutoBonus=()=>0,farmVarFound=()=>0,farmUpdate=()=>{},farmSyncButton=()=>{},farmRender=()=>{},farmHarvest=()=>{},farmForceExit=()=>{},farmTick=()=>{},farmInit=()=>{}
 // audit.js is not concatenated either: hooks return "no bonus, no constraint"
 // (false/0) so balance asserts hold exactly as before the audit feature.
 const auditAuto=()=>0,auditTastePct=()=>0,auditNoRepeat=()=>false,auditNoTap=()=>false,auditFarmOff=()=>false,auditNoFever=()=>false,auditNoBuild=()=>false,auditHalfTaste=()=>false,auditNoBook=()=>false,auditNoAlly=()=>false,auditGain=()=>{},auditSync=()=>{},auditInit=()=>{}
 // soup.js is not concatenated either: no taste bonus, no buff, no section.
 const soupTastePct=()=>0,soupBuff=()=>false,soupTick=()=>{},soupInit=()=>{},soupSection=()=>'',soupBind=()=>{}
 // manager.js is not concatenated either: no auto-purchase in balance tests.
 const managerInit=()=>{},managerTick=()=>{}
 // ally.js is not concatenated either: no alliance bonus, and summary()'s
 // ally line/button/bind are no-ops (summary is called in a raid test).
 const allyTastePct=()=>0,allySalePct=()=>0,allyFarmPct=()=>0,allyAutoPct=()=>0,allyInit=()=>{},allySummaryLine=()=>'',allyButton=()=>'',allyBind=()=>{}
 // event.js is not concatenated either: no seasonal event, so balance
 // asserts hold on any calendar date (incl. event days like 12/24).
 const eventTastePct=()=>0,eventAutoPct=()=>0,eventSalePct=()=>0,eventInit=()=>{},eventTick=()=>{}
 // order.js is not concatenated either: no order ticket, no buff, so
 // balance asserts hold (gain/settle/tick hooks are no-ops).
 const orderTastePct=()=>0,orderAutoPct=()=>0,orderGain=()=>0,orderInit=()=>{},orderTick=()=>{}
 `+src+`
 render=update=toast=voice=()=>{};finish=()=>{fin=true}
 a.medals={best:{},won:{},unread:[],queue:[]};$('medals').setAttribute=()=>{};const now=Date.now(),r=a.ranks
 `+body)(data,assert)
 console.log(name,'OK')
 }catch(e){failures.push(name);console.log(name,'FAIL');console.error(e)}
}
test('baseline',`assert.equal(cost('g',0,1),10800n);assert.equal(cost('food',0,0),31500n);assert.equal(hit(),scale);assert.equal(duration('g',1,1),0);settle(now,now+5000);specialMenu(false)`,0)
test('tiers',`assert.deepEqual([0,1,3,5,10,20,30].map(evolution.raids),[[360,600,0],[120,180,15],[75,120,30],[45,75,45],[30,45,60],[15,30,90],[10,20,120]])
r.fill(20);assert.equal(slots(1),3);assert.equal(cost('g',0,1),8100n);assert.equal(cost('shop',0,0),18000n);assert.equal(cost('food',0,0),15750n);assert.equal(evolution.tapCut(),800);a.food.fill(100);assert.equal(evolution.artisan(),5)
assert.deepEqual([1,3,5,10,20,30].map(evolution.period),[60000,50000,40000,30000,20000,15000]);specialMenu(false);openPrep()`)
test('split, mutation, cap',`r[3]=20;complete('g',0,1,true);assert.equal(a.g[0],2);Math.random=()=>0;evolution.grow();assert.deepEqual(a.g.slice(0,3),[3,1,0]);complete('g',1,1,true);assert.equal(a.g[1],3);a.g[15]=1;evolution.grow();assert.equal(a.g[16],0);evolution.grant('g',0,1e10);assert.equal(cost('g',0,a.g[0]),10800n);assert.equal(duration('g',0,a.g[0]),5000);a.shop[0]=1;evolution.grow();assert.equal(a.shop[0],2)`)
test('shorten multiple items',`a.jobs=[{k:'g',i:0,left:4,until:now+3000},{k:'ops',i:0,left:2,until:now+5000}];evolution.cut(now,15000,true);assert.equal(a.g[0],3);assert.equal(a.ops[0],0);assert.equal(a.jobs[0].until,now+9000);evolution.cut(now,20000);assert.equal(a.ops[0],2);assert.equal(a.g[0],4);assert.equal(a.n,0n);assert.equal(a.jobs.length,0)`)
test('double raid, support and cooldown',`Math.random=()=>0.5;r[5]=20;r[2]=30;a.g[0]=10;a.n=100n;a.jobs=[{k:'ops',i:0,left:10,until:now+5000}];a.nextRaid=now-1;invasion.check(now);assert.equal(new Set(a.raid.ids).size,2);invasion.defend(now);assert.equal(sum(a.rep),4);assert.equal(a.jobs.length,0);assert(!a.raid);assert(a.nextRaid>=now+15000&&a.nextRaid<=now+30000);let base=rate();let z=settle(now,now+60000,true);assert.equal(z,base*45n/scale);assert.equal(a.supportUntil,undefined);invasion.summary($('body'));$('callRaid').onclick();assert(a.raid);invasion.defend(Date.now());$('callRaid').onclick();assert(!a.raid)`)
test('offline 72h',`Math.random=()=>0.5;r[3]=30;a.perks[5]=6;a.g[0]=10;a.shop[1]=2;evolution.init(now);settle(now,now+72*3600000,true);assert.equal(a.g[0],1e9+10);assert.equal(a.shop[1],52);assert(a.n>0n);assert.equal(a.nextCopy,now+72*3600000+15000)`)
test('legacy raid and offline boundary',`a.raid={id:0,hits:14,until:now+5000};invasion.defend(now);assert.equal(a.rep[0],1);assert(!a.raid);r[3]=5;a.g[0]=100;a.nextCopy=now+40000;settle(now,now+39999,true);assert.equal(a.g[0],100);settle(now+39999,now+40000,true);assert.equal(a.g[0],112);assert.equal(a.nextCopy,now+80000)`)
test('single-tap multi-target damage',`r[5]=10;a.raid={id:0,ids:[0,3],hits:14,until:now+45000};invasion.defend(now);assert.equal(a.rep[0],2);assert.equal(a.raid.id,3);assert.equal(a.raid.hits,15);invasion.expire(now+45001);assert(!a.raid);assert.equal(a.rep[3],0)`)
test('medals: two simultaneous awards, stable after repeat checks',`
 document.hidden=true
 medals.check()
 assert.deepEqual(a.medals.queue,[])
 a.n=1n;medals.check();assert.deepEqual(a.medals.queue,['first'])
 a.n=100n;medals.check();medals.check()
 assert.deepEqual(a.medals.queue,['first','street','bare'])
 for(let i=0;i<777;i++)medals.add('taps')
 medals.check()
 assert(a.medals.won.seven&&a.medals.won.hand)
 a.g[0]=3;medals.check();a.g[0]=0;medals.check()
 assert.equal(a.medals.best.pots,'3')
`,0)
test('medals: migrate, exact high scores and earned record after collapse',`
 document.hidden=true;medals.check(true)
 assert.equal(a.medals.queue.length,1);assert(a.medals.won.end)
 assert.equal(a.medals.best.bowls,String(10n**242n))
 a.n=end;medals.check()
 assert(a.medals.won.thirty)
 const location={reload(){}}
 reset(30,0)
 assert(a.medals.won.thirty);assert.equal(a.medals.best.bowls,String(end))
`,29)
test('medals: copies from non-contiguous equipment slots',`
 document.hidden=true
 evolution.grant('g',4,10000);medals.check()
 assert(a.medals.won.clone)
 assert.equal(a.medals.best.copies,'10000')
`,10)
test('medals: migrate reputation conservatively and restore bonuses once',`
 document.hidden=true;document.addEventListener=()=>{}
 r[5]=5;a.rep=[11,8,1,0];a.medals.best.taps='10000';a.medals.won.master=true
 medals.init()
 assert.equal(a.medals.best.wins,'11')
 assert.equal(a.medals.best.foe0,'6')
 assert(medals.bonus('hand')>=4)
 const prior=hit()
 medals.init();assert.equal(hit(),prior)
 a.raid={id:0,hits:14,until:now+45000};invasion.defend(now)
 assert.equal(a.rep[0],13);assert.equal(a.medals.best.wins,'12')
 assert.equal(a.medals.best.foe0,'7')
 assert.equal(a.medals.best.counter,'1')
 assert.equal(a.medals.streak,1)
 a.raid={id:3,hits:0,until:now};invasion.expire(now)
 assert.equal(a.medals.streak,0)
`)
test('medals: two invaders count as two wins, one battle',`
 document.hidden=true;r[2]=25;r[5]=10
 a.raid={id:0,ids:[0,1],hits:0,until:now+45000,manual:true,pair:true}
 invasion.defend(now);medals.check()
 assert.equal(a.medals.best.wins,'2');assert.equal(a.medals.streak,1)
 assert.equal(a.medals.best.pairs,'1')
 assert(a.medals.won.army&&a.medals.won.invite&&a.medals.won.one)
 assert.equal(a.medals.best.foe0,'1');assert.equal(a.medals.best.foe1,'1')
 assert(defense()>26);assert(price(true)*100n>price(false)*65n)
`)
test('medals: all 100 unlock and affect actual calculations',`
 document.hidden=true
 a.g.fill(10000);a.shop.fill(10);a.food.fill(400);a.ops.fill(400);a.rep.fill(500);a.album=6
 r.fill(50);a.n=end;a.jobs=Array(10).fill({});a.copies={g:[10000]}
 const b=a.medals;b.streak=30
 for(const k of ['taps','counter','built','wins','batch','pairs','foe0','foe1','foe2','foe3','bare','rice','seats','double','lastSecond','one','invite'])medals.add(k,1000000)
 recipes.forEach((_,i)=>medals.add('batch'+i,10))
 const initial=[rate(),hit(),price(),prepYield(0),speed(0),speed(1),defense()]
 medals.check();medals.check()
 assert.equal(Object.keys(b.won).length,100)
 const after=[rate(),hit(),price(),prepYield(0),speed(0),speed(1),defense()]
 after.forEach((x,i)=>assert(x>initial[i]))
 assert.equal(medals.bonus('guard'),14);assert.equal(medals.bonus('strike'),15);assert.equal(medals.bonus('auto'),94);assert.equal(medals.bonus('sale'),90)
`,100)
test('accelerated collapse targets and intermediate equipment thresholds',`
 assert.equal(end,10n**1874n)
 assert.equal(nextEnd,10n**1998n)
 assert.equal(nextGrowth,10n**124n)
 assert.equal(gear.length,74)
 for(let i=0;i<100;i++){
  const start=tierGoal(i*2),mid=tierGoal(i*2+1),goal=tierGoal(i*2+2)
  assert(start<mid&&mid<goal)
  assert.equal(goal/start,10n**BigInt(8+i*4))
  assert.equal(mid/start,goal/mid)
  if(i<a.loop){
   assert.equal(gear[16+i*2][2],start)
   assert.equal(gear[17+i*2][2],mid)
  }
 }
 a.n=end-1n;assert.equal(level(),stages.length-2)
 gain(1n);assert(fin);assert.equal(a.n,end)
`,29,{curve:2})
test('old completed universe keeps its finish and switches at reset',`
 assert.equal(end,10n**90n)
 assert.equal(a.n,end)
 assert.equal(gear.at(-1)[2],10n**86n)
 assert.equal(nextEnd,10n**278n)
 const location={reload(){}}
 reset(10,1);assert.equal(a.curve,2);assert.equal(a.previousEnd,String(end))
`,9,{n:String(10n**90n)})
test('migrated medal history uses the actual previous target',`
 document.hidden=true
 medals.check()
 assert.equal(a.medals.best.bowls,String(10n**90n))
 assert.equal(a.medals.won['bowls_'+(10n**100n)],undefined)
 assert.equal(end,10n**278n)
`,10,{curve:2,previousEnd:String(10n**90n)})
test('compact price for Lv.510 pork broth',`
 r[1]=20
 const value=cost('food',0,510)
 assert.equal(value,15750n*10n**510n)
 assert.equal(fmt(value,13),'1.575e514')
 assert.equal(fmt(10n**52n,13),'1.000e52')
 assert.equal(fmt(10n**52n),'1恒河沙')
 assert.equal(fmt(31500n,13),'3.15万')
`)
test('MAX exact budgets, cache, limits and rounded equipment',`
 for(const k of ['g','food','shop','ops','perks']){
  const limit=k==='ops'?limits()[0]:k==='perks'?perks[0][4]:Infinity
  for(const count of [0,3,8]){
   let sum=0n
   for(let n=1;n<=Math.min(limit-count,120);n++){
    sum+=cost(k,0,count+n-1)
    if(![1,2,60,120,limit-count].includes(n))continue
    const less=maxOrder(k,0,count,limit,sum-1n)
    assert.equal(less.qty,n-1)
    assert.equal(less.sum+less.next,sum)
    const exact=maxOrder(k,0,count,limit,sum)
    assert.equal(exact.qty,n);assert.equal(exact.sum,sum)
    if(n===limit-count)assert.equal(maxOrder(k,0,count,limit,sum*100n).qty,n)
    assert.equal(totalDuration(k,0,count,n),Array.from({length:n},(_,j)=>duration(k,0,count+j)).reduce((x,y)=>x+y))
   }
  }
 }
 r[0]=20;evolution.grant('g',0,500)
 const budget=10n**515n,q=maxOrder('g',0,500,Infinity,budget)
 assert(q.sum<=budget&&q.sum+q.next>budget)
 let expected=0n
 for(let i=0;i<q.qty;i++)expected+=cost('g',0,500+i)
 assert.equal(q.sum,expected)
 assert.equal(q.next,cost('g',0,500+q.qty))
`)
test('MAX large previews match exact charges and update at the next yen',`
 for(const i of [0,5,16,20]){
  for(const count of [0,80]){
   const balance=10n**160n
   quotes.clear()
   const preview=maxOrder('g',i,count,Infinity,balance,true)
   const exact=maxOrder('g',i,count,Infinity,balance)
   assert.equal(preview.qty,exact.qty)
   assert.equal(fmt(preview.sum,13),fmt(exact.sum,13))
   assert(preview.sum+preview.next<=exact.sum+exact.next)
   quotes.clear()
   const threshold=exact.sum+exact.next
   assert.equal(maxOrder('g',i,count,Infinity,threshold-1n,true).qty,exact.qty)
   assert.equal(maxOrder('g',i,count,Infinity,threshold,true).qty,exact.qty+1)
   assert.equal(maxOrder('g',i,count,Infinity,threshold).sum,threshold)
  }
 }
`)
test('perks: migrate original save and expand limits',`
 assert.deepEqual(a.perks,[10,10,4,3,8,6,...Array(10).fill(0)])
 assert.equal(speed(0),6);assert.equal(speed(1),6);assert.equal(hours(),72)
 assert.equal(slots(0),5);assert.equal(slots(1),4)
 assert.deepEqual(perks.map((_,i)=>perkLimit(i)).slice(0,6),[136,136,37,8,74,18])
 assert.equal(slots(1,perkLimit(3)),9)
 r[1]=20;assert.equal(slots(1,perkLimit(3)),9)
 assert.deepEqual(perkMenus.flatMap(menu=>menu.slice(1)).sort((a,b)=>a-b),perks.map((_,i)=>i))
 for(let i=0;i<perks.length;i++){
  const count=a.perks[i],limit=perkLimit(i)
  let budget=0n
  for(let n=count;n<limit;n++)budget+=cost('perks',i,n)
  assert.equal(maxOrder('perks',i,count,limit,budget-1n).qty,limit-count-1)
  const q=maxOrder('perks',i,count,limit,budget*10n)
  assert.equal(q.qty,limit-count);assert.equal(q.sum,budget);assert.equal(q.next,null)
  assert(!/NaN|undefined/.test(perkValue(i,limit)))
 }
`,29,{perks:[10,10,4,3,8,6]})
test('perks: craft, prep, offline and combat effects',`
 a.g[0]=10;a.food[0]=5;a.food[1]=3
 const t=taste(),h=hit()
 a.perks[6]=4;assert(hit()>h)
 a.perks[7]=5;assert.equal(tapBuildCut(),50)
 a.perks[8]=3;assert.equal(taste(),t+9)
 a.perks[9]=10;assert.equal(prepSeconds(900),450)
 const before=prepYield(0)
 a.perks[10]=10;assert.equal(prepYield(0),rate()*675n/scale);assert(prepYield(0)>before)
 a.perks[5]=18;assert.equal(hours(),168)
 a.perks[11]=10;assert.equal(produce(100000,true),rate()*130n/scale)
 a.perks[12]=6;assert.equal(defense(),7)
 const low=price(true);a.perks[13]=5;assert(price(true)>low)
 a.perks[14]=3;a.raid={id:0,ids:[0],hits:14,until:now+30000}
 a.jobs=[{k:'ops',i:0,span:5000,left:1,until:now+5000}]
 invasion.defend(now);assert.equal(a.jobs[0].until,now+2000)
 const sale=price(false);a.perks[15]=2;assert(price(false)>sale)
`,0)
test('balance: late normal skills and R1 special multipliers',`
 a.perks=perks.map((_,i)=>perkLimit(i))
 a.g[0]=100;a.food.fill(100);a.shop[2]=25;a.rep.fill(1)
 assert.equal(speed(0),18.6);assert.equal(speed(1),18.6)
 assert.equal(handTenths(),252);assert.equal(pairPoints(),12.6)
 assert.equal(famePercent(1),12.8);assert.equal(raidCut(),10200)
 assert.equal(workCut(),118);assert.equal(prepSpeed(),262)
 assert.equal(potBonus(102),142);assert.equal(nightBonus(73),93)
 const metrics=[()=>speed(0),()=>breakdown().harmony,hit,rate,()=>prepYield(0),()=>famePercent(1),taste]
 const base=metrics.map(f=>f())
 for(let i=0;i<metrics.length;i++){
  r[i]=1
  assert(metrics[i]()>base[i])
  if(i===0)assert.equal(speed(0),46.5)
  if(i===1)assert.equal(pairPoints(),25.2)
  if(i===2)assert.equal(defense(),14)
  if(i===5){assert.equal(famePercent(1),25.6);assert.equal(invasion.unit(1000n,false),2024n)}
  if(i===6)assert.equal(taste()-base[i],12*25+Math.floor((breakdown().recipe+breakdown().harmony)/4))
  r[i]=0
 }
`,29)
test('balance: full training slots still benefit from both special tiers',`
 a.perks[3]=8
 for(const [rank,bonus] of [[0,0],[3,20],[10,40]]){
  r[1]=rank
  assert.equal(slots(1),9);assert.equal(trainingBonus(),bonus)
  assert.equal(speed(1),(rank+1)*(100+bonus)/100)
  assert.equal(perkLimit(3),8)
 }
 assert.equal(speed(1,0,3),4.8)
 a.perks[3]=6;assert.equal(slots(1),9);assert.equal(trainingBonus(),0)
 assert.equal(speed(1),11)
`)
test('timing: entry pacing, tier progression and paid-level bands',`
 assert.equal(duration('g',0,0),3000)
 assert.equal(duration('food',0,0),8000)
 assert.equal(duration('perks',5,10),0)
 for(const k of ['g','shop','ops','food']){
  const i=groups[k].length-1
  assert(duration(k,i,0)>duration(k,i,0,1))
  for(let j=1;j<=i;j++)assert(duration(k,j,100)>duration(k,j-1,100))
  for(const level of [60,120,240,480,960]){
   assert.equal(duration(k,i,level*2)-duration(k,i,level),k==='g'?60000:120000)
  }
 }
 assert.equal(duration('food',0,510),494000)
 assert.equal(duration('g',73,0),557000)
 assert.equal(clockText(90061000),'1日1時間1分1秒')
`,29)
test('timing: MAX totals match individual steps with boosts and free copies',`
 r[0]=5;r[1]=10;r[6]=3;a.perks[0]=35;a.perks[1]=42;a.food.fill(200)
 const before=duration('g',3,0);evolution.grant('g',3,1000000)
 for(const [k,i] of [['g',3],['shop',4],['ops',2],['food',5]]){
  const n=59+evolution.copies(k,i)
  for(const version of [1,workTiming]){
   let ms=0
   for(let j=0;j<3000;j++)ms+=duration(k,i,n+j,version)
   assert.equal(totalDuration(k,i,n,3000,version),ms)
  }
 }
 assert.equal(duration('g',3,1000000),before)
`,29)
test('timing: old queued orders keep their entire schedule after reload',`
 a.food[5]=119
 for(const version of [undefined,workTiming]){
  a.food[5]=119
  const span=duration('food',5,119,version??1)
  const job={k:'food',i:5,left:4,span,until:now+span,timing:version}
  a.jobs=JSON.parse(JSON.stringify([job]))
  const total=remainingWork(a.jobs[0],now)
  if(!version)assert.equal(total,4*143000)
  else assert(total>4*143000)
  settle(now,now+total-1,true)
  assert.equal(a.food[5],122);assert.equal(a.jobs[0].left,1)
  settle(now+total-1,now+total,true)
  assert.equal(a.food[5],123);assert.equal(a.jobs.length,0)
 }
`,29)
test('timing: first universe remains instant for all upgrades',`
 for(const k of Object.keys(groups))assert.equal(totalDuration(k,groups[k].length-1,500,5000),0)
`,0)
test('boss: exact 10x taps after skill rounding, saved target, 100s once',`
 Math.random=()=>0;a.n=100n;a.nextRaid=now;a.perks[12]=5
 invasion.check(now);assert(a.raid.boss)
 assert.equal(a.raid.until,now+60000)
 assert.equal(a.raid.targets[0],30)
 a.raid=JSON.parse(JSON.stringify(a.raid))
 for(let i=0;i<29;i++)invasion.defend(now)
 assert(a.raid);assert(!a.feverUntil)
 invasion.defend(now)
 assert(!a.raid);assert.equal(a.feverUntil,now+100000);assert.equal(a.rep[0],1)
 a.nextRaid=now+1;invasion.check(now+1);assert(!a.raid.boss)
 assert.equal(a.raid.until,now+45001)
`)
test('boss: 15 percent boundary, timeout, no reward',`
 a.n=100n;a.nextRaid=now;Math.random=()=>.15;invasion.check(now)
 assert(!a.raid.boss);assert.equal(a.raid.until,now+45000)
 invasion.expire(now+45000);a.nextRaid=now+45001;Math.random=()=>.149
 invasion.check(now+45001);assert(a.raid.boss)
 invasion.defend(a.raid.until);assert(!a.raid);assert(!a.feverUntil);assert.equal(sum(a.rep),0)
`)
test('boss: both armies must fall, support and fever expire separately',`
 r[5]=20;a.g[0]=2;Math.random=()=>0;a.n=100n;a.nextRaid=now
 invasion.check(now)
 for(let i=0;i<150;i++)invasion.defend(now)
 assert.equal(a.raid.ids.length,1);assert(!a.feverUntil)
 for(let i=0;i<30;i++)invasion.defend(now)
 assert(!a.raid);assert.equal(rate(),20n*halfUnits()*scale/2n*5n)
 settle(now,now+30000,true);assert(!a.supportUntil);assert(a.feverUntil)
 settle(now+30000,now+100000,true);assert(!a.feverUntil)
`)
test('fever: 10x production and revenue, never 100x, including overnight rollover',`
 a.g[0]=2
 const auto=rate(),manual=hit(),prep=prepYield(0),yen=price(false)
 a.feverUntil=now+100000
 assert.equal(rate(),auto*10n);assert.equal(hit(),manual*10n)
 assert.equal(batchYield({id:0,amount:String(prep)}),prep*10n)
 const queued={id:0,amount:String(prepBase(0))}
 assert.equal(prepYield(0),prep*10n)
 const output=settle(now,now+125000,true)
 assert.equal(output,1025n);assert.equal(a.yen,1025n*yen)
 assert.equal(batchYield(queued),prep);assert.equal(hit(),manual);assert.equal(rate(),auto)
`,0)
test('fever: music only while audible, visible and within the 100-second window',`
 let notes=0,stopped=0
 const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}
 ctx={state:'running',currentTime:0,createGain:()=>({gain:{...param},connect(){},disconnect(){stopped++}}),createOscillator:()=>({frequency:param,connect(v){return v},start(){notes++},stop(){}})}
 a.feverUntil=now+100000
 try{
  a.audio=false;fever.sync();assert.equal(notes,0)
  a.audio=true;fever.sync();assert(notes>0)
  fever.sync();assert.equal(stopped,0)
  document.hidden=true;fever.sync();assert.equal(stopped,1)
  document.hidden=false;fever.sync()
  a.audio=false;fever.sync();assert.equal(stopped,2)
  a.audio=true;fever.sync();a.feverUntil=now-1;fever.sync()
  assert.equal(stopped,3);assert($('fever').hidden)
 }finally{fever.stop()}
`)
test('medals: ranks for old saves, hidden spoilers, totals and filters',`
 document.hidden=true;document.addEventListener=()=>{}
 const awardTabs=$('medalTabs')
 awardTabs.children=[];awardTabs.append=b=>awardTabs.children.push(b)
 document.createElement=()=>({setAttribute(){},classList:{toggle(){}}})
 a.medals.expanded=true
 a.medals.won={first:true,master:true}
 medals.init();$('medals').onclick()
 assert.match($('rankTotals').innerHTML,/プラチナ<.span>0 . 26/)
 assert.match($('rankTotals').innerHTML,/金<.span>1 . 47/)
 assert.match($('medalList').innerHTML,/銅<.span><.span><div><strong>暖簾を出す/)
 assert.match($('medalList').innerHTML,/金<.span><.span><div><strong>腕一本で一万杯/)
 const awardRanks=[]
 for(const tab of awardTabs.children){
  tab.onclick()
  const html=$('medalList').innerHTML
  awardRanks.push(...html.matchAll(/data-rank="([a-z]+)"/g))
 }
 assert.equal(awardRanks.length,131)
 awardTabs.children[4].onclick()
 assert.equal(($('medalList').innerHTML.match(/？？？？/g)||[]).length,22)
 assert(!$('medalList').innerHTML.includes('data-rank'))
 a.medals.won.rainbow=true;awardTabs.children[4].onclick()
 assert.match($('medalList').innerHTML,/プラチナ<.span><.span><div><strong>七色の師範代/)
 $('medalPending').onchange({target:{checked:true}})
 assert(!$('medalList').innerHTML.includes('七色の師範代'))
 Object.assign(a.medals.won,{bare:true,seven:true,balance:true,army:true,clone:true,all:true,lastSecond:true,one:true,invite:true,pairs:true,even:true,rice:true,seats:true,crew:true,recipeBook:true,overnight:true,mirror:true,spacePot:true,legion:true})
 $('medalPending').onchange({target:{checked:false}})
 assert.equal(($('medalList').innerHTML.match(/data-rank=/g)||[]).length,20)
`,0)
test('medals: platinum notification includes a rank label and medal color',`
 const setTimeout=()=>1
 a.medals.queue=['taps_1000000']
 a.n=1n;medals.check()
 assert.equal($('medalSnack').dataset.rank,'platinum')
 assert.match($('medalSnack').innerHTML,/プラチナ ・ 勲章を獲得！/)
 assert.match($('medalSnack').innerHTML,/百万回の麺上げ/)
`,0)
test('rank rewards: existing medals use the new rates once, including fractional guard',`
 document.hidden=true;document.addEventListener=()=>{}
 a.medals.expanded=true
 const won=a.medals.won
 for(const [id,amount] of [['hand',2],['taps_1000',4],['master',6],['taps_100000',10]]){
  const prior=medals.bonus('hand')
  won[id]=true;medals.init()
  assert.equal(medals.bonus('hand'),prior+amount)
 }
 medals.init();assert.equal(hit(),1220000n)
 won.wins_10=true;medals.init()
 assert.equal(medals.bonus('guard'),0.5)
 assert.equal(invasion.unit(1000n,true),655n)
 assert.equal(invasion.unit(1000n,false),1000n)
 won.one=true;medals.init();assert.equal(defense(),2)
 won.army=true;medals.init();assert.equal(defense(),4)
 assert.deepEqual(a.medals.queue,[])
`,0)
// Run every test even if one fails, but keep the exit code honest.
test('limited: recipes, first sale, deadline, medal ranks and persistence',`
 const recipe={style:1,noodle:2,broth:0,sauce:0,oil:1,strength:3,fat:3,hard:3,heat:3,tops:[9,10],name:'自由名'}
 assert.equal(limited.combos.length,16)
 assert.equal(limited.matched(recipe)[0],'drykaro')
 assert.equal(limited.matched({...recipe,style:0}),undefined)
 assert.equal(limited.matched({...recipe,style:0,broth:2})[0],'karo')
 const oldActive={recipe:{...recipe,sauce:4}}
 a.limited={active:oldActive}
 limited.migrate()
 assert.equal(oldActive.recipe.sauce,0)
 assert.equal(limited.matched({...recipe,tops:[9]}),undefined)
 assert.equal(limited.unlocked(),false)
 complete('g',15,1,true)
 assert.equal(limited.unlocked(),true)
 a.limited.active={recipe,start:now,until:now+5000,sold:'0',bonus:'0'}
 limited.sale(9n,now,false);assert.equal(a.limited.active.sold,'0')
 limited.sale(1n,now,false);assert.equal(a.limited.active.sold,'1')
 // Spec change (letters 50): the 5s service clamps to the 5-minute period
 // coefficient 1.5-5/240, so the combo uplift is 5%*355/240=71/960 of
 // the limited bowls' sales instead of the old flat price/20.
 assert.equal(a.limited.active.bonus,String(price(false)*71n/960n))
 assert.equal(a.limited.active.discovered,'汁なし家郎')
 assert.equal(limited.metric().limitedDry,1)
 limited.sale(100n,now+5001,false);assert.equal(a.limited.active.sold,'1')
 settle(now,now+6000,true);assert.equal(a.limited.active,undefined)
 assert.equal(a.limited.report.closed,now+5000)
 assert.equal(limited.preserve(a).found.drykaro,true)
 a.limited.found=Object.fromEntries(limited.combos.map(([id])=>[id,true]))
 medals.check()
 assert.equal(a.medals.won.limitedCombos_14,true)
 assert.equal(a.medals.won.limitedTour,true)
 assert.equal(a.medals.won.limitedDry,true)
`,0)
if(failures.length){console.error(failures.length+' test(s) failed: '+failures.join(', '));process.exitCode=1}
