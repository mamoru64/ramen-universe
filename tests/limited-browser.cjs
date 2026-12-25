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
 ok($('limitedPreview').textContent.includes('還元見込み：上乗せなし'),'preview without combo shows no uplift');
 ok($('limitedPlot').querySelector('.limitedMystery').textContent.includes('？？？？'),'first recipe shows silhouette');
 const outline=$('limitedPlot').querySelector('.radarRing:nth-of-type(5)').getBoundingClientRect().width;
 const shadow=$('limitedPlot').querySelector('.limitedMystery path').getBoundingClientRect().width;
 ok(shadow>=outline,'silhouette covers the radar at phone width');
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
 ok($('limitedPreview').textContent.includes('限定杯の売上に約+5%上乗せ')&&$('limitedPreview').textContent.includes('本店売上の最大+0.5%'),'preview with combo shows numeric return');
 $('limitedSave').click();
 ok($('limitedBook').querySelectorAll('[data-recipe]').length===2,'save draft');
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
