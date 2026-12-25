// Browser smoke test for the real entry point (no production save used).
// Run from the repo root: CHROME=/path/to/chrome node tests/limited-browser.cjs
const fs=require('node:fs'), {resolve}=require('node:path'), {pathToFileURL}=require('node:url')
const {spawnSync}=require('node:child_process')
const assert=require('node:assert/strict')
let html=fs.readFileSync('index.html','utf8')
html=html.replace('<main>',`<script>
window.testErrors=[];
addEventListener('error',e=>testErrors.push(e.message));
Date.now=()=>1000000;
const testSeed={g:Array(16).fill(0),n:'1000',yen:'1000',loop:0,book:{0:[0]},t:Date.now(),log:[['また来たよ','limited-pilgrim','999']]};
testSeed.g[15]=1;
const legacy={style:1,noodle:2,broth:2,sauce:4,oil:1,strength:3,fat:3,hard:3,heat:3,tops:[9,10],name:''};
testSeed.limited={draft:{...legacy,tops:[]},saved:[legacy],report:{recipe:legacy},genres:{'0/2/0':true,'0/2/4':true}};
localStorage.setItem('iekei-universe-v1',JSON.stringify(testSeed));
</script><main>`)
html+=`
<script>
try {
 const ok=(v,m)=>{if(!v)throw Error(m)};
 const chooseValue=(key,value)=>{const f=document.getElementById(key);f.value=value;f.dispatchEvent(new Event('change'));};
 ok(!$('limitedBtn').hidden,'existing save unlock');
 ok($('author').textContent==='限定巡礼者'&&$('quote').textContent==='また来たよ','saved guest ID renders on reload');
 ok(a.limited.draft.sauce===0&&a.limited.saved[0].sauce===0&&a.limited.report.recipe.sauce===0,'migrate old recipes');
 ok(Object.keys(a.limited.genres).join()==='0/2/0','deduplicate migrated genres');
 $('limitedBtn').click();
 ok([...$('lt').options].map(o=>o.textContent).join('/')==='醤油/塩/味噌/担々','no duplicate tare');
 // Form UX (letters 51): saved recipes are chips at the top of the form,
 // the recipe book lists signature dishes only, undiscovered dishes hint
 // at their style, and no ◎ regular means no auto compare suggestion.
 const chips=()=>[...document.querySelectorAll('#limitedSavedChips [data-recipe]')];
 ok(chips().length===1&&chips()[0].textContent.includes('醤油まぜそば'),'saved recipe chip at form top');
 ok($('limitedSavedChips').compareDocumentPosition($('limitedPlot'))&Node.DOCUMENT_POSITION_FOLLOWING,'chips sit above the radar');
 ok(!$('limitedBook').querySelector('[data-recipe]'),'recipe book has no saved-recipe buttons');
 ok($('limitedBook').textContent.includes('？？？（汁なし）')&&$('limitedBook').textContent.includes('？？？（つけ麺）')&&$('limitedBook').textContent.includes('？？？（冷やし）'),'undiscovered dishes hint at style');
 ok(!$('limitedBook').textContent.includes('雪どけ鶏白湯'),'undiscovered dish name stays hidden');
 ok($('limitedCompare').value==='','no auto compare without a ◎ regular');
 ok($('limitedPreview').textContent.includes('還元見込み：上乗せなし')&&$('limitedPreview').textContent.includes('相性◎の常連がいると上乗せ'),'preview without combo or affinity shows no uplift');
 ok($('modal').textContent.includes('短いほど上乗せ率アップ'),'period hint near presets');
 ok($('limitedPlot').querySelector('.limitedMystery').textContent.includes('？？？？'),'first recipe shows silhouette');
 const outline=$('limitedPlot').querySelector('.radarRing:nth-of-type(5)').getBoundingClientRect().width;
 const shadow=$('limitedPlot').querySelector('.limitedMystery path').getBoundingClientRect().width;
 ok(shadow>=outline,'silhouette covers the radar at phone width');
 // Radar readability (letters 51): strong label halo, and the ？？？？
 // badge clears every axis label.
 const axisLabel=$('limitedPlot').querySelector('.radar text');
 ok(parseFloat(getComputedStyle(axisLabel).strokeWidth)>=4&&Number(getComputedStyle(axisLabel).fontWeight)>=700,'axis labels have a strong halo');
 const badge=$('limitedPlot').querySelector('.limitedMystery span').getBoundingClientRect();
 const overlaps=[...$('limitedPlot').querySelectorAll('.radar text')].some(t=>{const r=t.getBoundingClientRect();return badge.left<r.right&&r.left<badge.right&&badge.top<r.bottom&&r.top<badge.bottom});
 ok(!overlaps,'mystery badge clears the axis labels');
 const fill=()=>$('limitedPlot').querySelector('.radarFill').getAttribute('points');
 const oldPlot=fill();chooseValue('ld',2);ok(fill()!==oldPlot,'richness moves taste plot immediately');
 chooseValue('limitedCompare',0);
 ok($('limitedPlot').querySelector('.radarComparison'),'guide overlay for a known regular');
 ok(!$('limitedCompare').textContent.includes('創造神'),'unmet guests are hidden');
 chooseValue('ls',1);ok(!$('lb'),'dry hides broth');
 chooseValue('ln',2);chooseValue('lt',0);chooseValue('lo',1);
 for(const x of [9,10,8])document.querySelector('#limitedForm input[type=checkbox][value="'+x+'"]').click();
 ok(document.querySelector('#limitedForm input[type=checkbox][value="0"]').disabled,'three toppings max');
 $('limitedName').value='<img src=bad>';
 $('limitedName').dispatchEvent(new Event('input'));
 ok(!$('limitedPreview').querySelector('img'),'escape custom name');
 // Spec change (letters 50): the default 5-minute service carries the
 // period coefficient 1.5-5/240≈1.48, so the combo preview is 5%*1.48.
 ok($('limitedPreview').textContent.includes('限定杯の売上に約+7.4%上乗せ')&&$('limitedPreview').textContent.includes('期間係数×1.48')&&$('limitedPreview').textContent.includes('本店売上の最大+0.74%'),'preview with combo at 5min shows period-scaled return');
 $('limitedMinutes').value='120';$('limitedMinutes').dispatchEvent(new Event('input'));
 ok($('limitedPreview').textContent.includes('限定杯の売上に約+5%上乗せ')&&$('limitedPreview').textContent.includes('期間係数×1')&&$('limitedPreview').textContent.includes('本店売上の最大+0.5%'),'typing 120min updates preview to the old flat rate');
 document.querySelector('[data-time="5"]').click();
 ok($('limitedPreview').textContent.includes('約+7.4%上乗せ'),'preset button updates preview');
 $('limitedSave').click();
 ok(chips().length===2&&chips()[0].getAttribute('aria-pressed')==='true','save draft adds a marked chip at the top');
 ok(!$('limitedBook').querySelector('[data-recipe]'),'saving does not add book buttons');
 document.querySelector('[data-time="30"]').click();
 $('limitedForm').requestSubmit();
 ok($('limitedServingPlot').querySelector('.limitedMystery'),'still hidden before the first bowl');
 const start=a.limited.active.start,old=a.n;
 ok(a.limited.active.until-start===1800000,'duration');
 gain(10n,false,start+1);ok(a.n===old+10n,'no double production');
 ok(a.limited.active.sold==='1'&&a.limited.found.drykaro,'combo discovery');
 limited.sync();ok($('limitedServingPlot').querySelector('.limitedBowl')&&!$('limitedServingPlot').querySelector('.limitedMystery'),'first bowl reveals the artwork in place');
 const guestText='告知を見て来た。';
 ok($('modal').textContent.includes(guestText)&&$('limitedVisits').textContent.includes('限定初日の人'),'visitor name and line in limited panel');
 ok($('limitedCombo').textContent.includes('新規発見')&&$('limitedCombo').textContent.includes('汁なし家郎'),'discovered combo in limited panel');
 ok($('limitedSold').textContent==='1杯'&&$('limitedBonus').textContent.startsWith('¥'),'sold and bonus in limited panel');
 $('modal').close();
 Date.now=()=>start+14000;
 tick();
 ok($('author').textContent==='限定初日の人'&&$('quote').textContent.includes(guestText),'limited guest shown in main comment');
 reviewHistory();
 ok($('reviews').textContent.includes(guestText)&&$('reviews').textContent.includes('限定初日の人'),'limited guest in normal review history');
 $('modal').close();
 settle(start,start+1800001,true);save();$('limitedBtn').click();
 ok($('modal').textContent.includes('汁なし家郎'),'offline result');
 ok(document.querySelector('details .limitedVisits')?.textContent.includes(guestText),'visitor line in report');
 const saved=JSON.parse(localStorage.getItem('iekei-universe-v1')).limited;
 ok(!a.limited.active&&saved.found.drykaro&&Object.keys(saved.served).length===1,'persistent discovery');
 const bowl=$('limitedPlot').querySelector('.limitedBowl');
 ok(bowl,'known recipe stays visible when editing');
 ok(bowl.querySelector('ellipse').getBoundingClientRect().width>=outline,'revealed bowl covers the radar at phone width');
 chooseValue('lh',0);ok($('limitedPlot').querySelector('.limitedBowl'),'fine-tuning does not obscure a known recipe');
 document.querySelector('#limitedForm input[type=checkbox][value="8"]').click();
 ok($('limitedPlot').querySelector('.limitedMystery'),'new ingredients are a new recipe');
 $('modal').close();regularBook();ok($('modal').textContent.includes('限定初日の人'),'guest book');
 $('modal').close();
 // --- Period coefficient + affinity uplift (letters 50) ---
 // Unlock every regular so the affinity recipe below has >=4 ◎ regulars.
 a.book=Object.fromEntries(regulars.map((_,i)=>[i,[0]]));
 const T=Date.now(),medal=medals.bonus('limited'),unit=price(false);
 const svc=(recipe,mins,extra={})=>a.limited.active={recipe,start:T,until:T+mins*60000,sold:'0',bonus:'0',visits:[],rem:0,...extra};
 const sell100=()=>{const yen=a.yen;limited.sale(1000n,T+1,false);return a.yen-yen};
 const expectBonus=e=>100n*unit*BigInt(e.rate)*BigInt(100+medal)/288000000000n;
 const comboRecipe={style:1,noodle:2,broth:0,sauce:0,oil:1,strength:3,fat:3,hard:3,heat:3,tops:[9,10],name:''};
 const affinityRecipe={style:0,noodle:0,broth:3,sauce:0,oil:0,strength:3,fat:3,hard:3,heat:3,tops:[0],name:''};
 const lonelyRecipe={style:0,noodle:0,broth:0,sauce:3,oil:4,strength:1,fat:5,hard:1,heat:5,tops:[],name:''};
 ok(!limited.matched(affinityRecipe)&&!limited.matched(lonelyRecipe),'affinity/lonely recipes are not combos');
 // Combo at 120min keeps the old flat rate exactly; shorter pays more.
 let e=svc(comboRecipe,120),bonus120=sell100();
 ok(e.rate===144000000&&bonus120===100n*unit*BigInt(100+medal)/2000n,'combo 120min rate is the old flat 5%');
 e=svc(comboRecipe,5);const bonus5=sell100();
 ok(e.rate===213000000&&bonus5===expectBonus(e)&&bonus5>bonus120,'combo 5min rate scaled by period coefficient');
 e=svc(comboRecipe,30);sell100();
 ok(e.rate===198000000,'combo 30min rate');
 // Non-combo with >=4 ◎ regulars caps at four people (+2% base).
 e=svc(affinityRecipe,5);const affinityBonus=sell100();
 ok(e.rate===85200000&&affinityBonus===expectBonus(e),'affinity uplift caps at 4 regulars');
 const keptRate=e.rate;a.book={};ok(sell100()===affinityBonus&&e.rate===keptRate,'rate fixed once, not recomputed per sale');
 a.book=Object.fromEntries(regulars.map((_,i)=>[i,[0]]));
 // Non-combo with no ◎ regular earns nothing.
 e=svc(lonelyRecipe,5);
 ok(sell100()===0n&&e.rate===0&&e.bonus==='0','no affinity, no uplift');
 // Medal factor multiplies the whole rate.
 const realBonus=medals.bonus;medals.bonus=k=>k==='limited'?20:realBonus(k);
 e=svc(comboRecipe,120);const medalBonus=sell100();medals.bonus=realBonus;
 ok(medalBonus===100n*unit*120n/2000n,'medal factor applies on top of period coefficient');
 // Legacy in-progress saves (no e.rate, already sold) fix their rate on
 // the next sale and keep the bonus accumulated so far.
 e=svc(comboRecipe,120,{sold:'50',bonus:'123',combo:'drykaro'});const legacyBonus=sell100();
 ok(e.rate===144000000&&e.sold==='150'&&e.bonus===String(123n+legacyBonus),'legacy combo service gains a rate without losing bonus');
 e=svc(affinityRecipe,30,{sold:'50',bonus:'123',combo:'none'});const legacyAffinity=sell100();
 ok(e.rate===79200000&&legacyAffinity===expectBonus(e)&&e.bonus===String(123n+legacyAffinity),'legacy non-combo service gains affinity rate');
 // Serving modal shows the affinity rate for a non-combo service.
 $('limitedBtn').click();
 ok($('limitedCombo').textContent.includes('銘柄なし（相性上乗せ約+'+String(Math.round(2*1.375*(100+medal))/100)+'%）'),'serving modal shows affinity uplift');
 $('modal').close();delete a.limited.active;
 // Preview: affinity return follows the duration input immediately.
 $('limitedBtn').click();
 chooseValue('ls',0);chooseValue('ln',0);chooseValue('lb',3);chooseValue('lt',0);chooseValue('lo',0);
 chooseValue('ld',1);chooseValue('lf',1);chooseValue('lh',1);
 for(const x of [9,10,0])document.querySelector('#limitedForm input[type=checkbox][value="'+x+'"]').click();
 ok($('limitedPreview').textContent.includes('相性◎')&&$('limitedPreview').textContent.includes('上限4人分'),'preview shows affinity headcount and cap');
 $('limitedMinutes').value='5';$('limitedMinutes').dispatchEvent(new Event('input'));
 ok($('limitedPreview').textContent.includes('で約+2.96%上乗せ'),'preview affinity at 5min');
 $('limitedMinutes').value='120';$('limitedMinutes').dispatchEvent(new Event('input'));
 ok($('limitedPreview').textContent.includes('で約+2%上乗せ')&&$('limitedPreview').textContent.includes('期間係数×1'),'preview affinity at 120min');
 // --- Form UX (letters 51): auto compare suggestion + chip recall ---
 // The affinity recipe has ◎ regulars, so the compare select was
 // auto-filled with the forecast's first ◎ regular and the dotted
 // overlay is already drawn.
 const firstGood=$('limitedPreview').textContent.match(/来店予想：◎ ([^／]+)/)?.[1].trim();
 ok(firstGood&&$('limitedCompare').selectedOptions[0].textContent===firstGood,'compare auto-suggests the top ◎ regular');
 ok($('limitedPlot').querySelector('.radarComparison'),'auto-suggested overlay is drawn');
 // A manual 比較しない is respected across recipe changes...
 chooseValue('limitedCompare','');
 chooseValue('lh',2);chooseValue('lh',1);
 ok($('limitedCompare').value===''&&!$('limitedPlot').querySelector('.radarComparison'),'manual no-compare survives recipe changes');
 // ...and so is a manual pick of another regular.
 const other=[...$('limitedCompare').options].find(o=>o.value!==''&&o.textContent!==firstGood).value;
 chooseValue('limitedCompare',other);chooseValue('lh',0);chooseValue('lh',1);
 ok($('limitedCompare').value===other,'manual compare pick survives recipe changes');
 // Reopening the form re-enables the suggestion.
 $('modal').close();$('limitedBtn').click();
 chooseValue('ls',0);chooseValue('ln',0);chooseValue('lb',3);chooseValue('lt',0);chooseValue('lo',0);
 chooseValue('ld',1);chooseValue('lf',1);chooseValue('lh',1);
 const topBox=x=>document.querySelector('#limitedForm input[type=checkbox][value="'+x+'"]');
 if(topBox(8).checked)topBox(8).click();
 for(const x of [9,10,0])if(!topBox(x).checked)topBox(x).click();
 ok($('limitedCompare').value!==''&&$('limitedCompare').selectedOptions[0].textContent===$('limitedPreview').textContent.match(/来店予想：◎ ([^／]+)/)[1].trim(),'reopening re-suggests the top ◎ regular');
 // Chip recall applies the whole saved recipe and marks the chip;
 // editing afterwards unmarks it.
 ok(chips().length===2,'two saved chips after reopening');
 chips()[1].click();
 ok($('ls').value==='1'&&$('ln').value==='2'&&document.querySelector('#limitedForm input[type=checkbox][value="9"]').checked&&document.querySelector('#limitedForm input[type=checkbox][value="10"]').checked,'chip tap recalls the saved recipe');
 ok(chips()[1].getAttribute('aria-pressed')==='true'&&chips()[1].classList.contains('on'),'recalled chip is marked');
 chooseValue('ln',0);
 ok(chips()[1].getAttribute('aria-pressed')==='false','editing unmarks the chip');
 // Discovered dishes show their name in the book; no saved recipes
 // means no chip row at all.
 ok($('limitedBook').textContent.includes('汁なし家郎'),'discovered dish named in the book');
 a.limited.saved=[];$('modal').close();$('limitedBtn').click();
 ok(!chips().length&&$('limitedSavedChips').textContent==='','no saved recipes, no chip row');
 $('modal').close();
 ok(!testErrors.length,testErrors.join(';'));
 document.body.insertAdjacentHTML('beforeend','<output>LIMITED_BROWSER_OK</output>');
} catch (e) {
 const out=document.createElement('output');
 out.textContent='LIMITED_BROWSER_FAIL '+e.message+' '+testErrors.join(';');
 document.body.append(out);
}
</script>`
const file=resolve('.__limited_browser_'+process.pid+'.html')
try{
 fs.writeFileSync(file,html,{flag:'wx'})
 const c=spawnSync(process.env.CHROME||'chromium',['--headless','--no-sandbox','--disable-gpu','--window-size=390,844','--virtual-time-budget=3000','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:25000,maxBuffer:8e6})
 if(c.error)throw c.error
 assert.equal(c.status,0,c.stderr)
 assert.match(c.stdout.match(/<output>[^<]*<\/output>/g)?.pop()||'',/^<output>LIMITED_BROWSER_OK<\/output>$/)
 console.log('Limited service browser smoke OK')
}finally{if(fs.existsSync(file))fs.unlinkSync(file)}
