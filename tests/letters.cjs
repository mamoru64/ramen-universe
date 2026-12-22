const assert = require('node:assert/strict')
const source = require('node:fs').readFileSync(require.resolve('../letters.js'), 'utf8')
const start = new Function('$','modal','localStorage','addEventListener',source)
const key = 'iekei-universe-letters-read'
const data = new Map()
const storage = {getItem:k=>data.get(k), setItem:(k,v)=>data.set(k,v)}
function boot(store=storage){
 const view = {
  classList:{toggle:(name,on)=>view[name]=on},
  setAttribute:(name,value)=>view[name]=value
 }
 const elements = {letters:view,mailClose:{},modal:{close:()=>view.html=null}}
 start(id=>elements[id],html=>view.html=html,store,(name,fn)=>view[name]=fn)
 view.close=()=>elements.mailClose.onclick()
 return view
}
const tab=boot(), other=boot()
assert.ok(tab.unread)
assert.match(tab['aria-label'],/新着/)
tab.onclick()
assert.match(tab.html,/新着/)
assert.equal(tab.unread,false)
tab.close()
assert.equal(tab.html,null)
other.storage({key})
assert.equal(other.unread,false)
assert.deepEqual([...data.keys()],[key])
const reload=boot()
assert.equal(reload.unread,false)
reload.onclick()
assert.doesNotMatch(reload.html,/新着/)
data.set(key,String(Number(data.get(key))-1))
assert.ok(boot().unread)
const blocked=boot({getItem(){throw Error()},setItem(){throw Error()}})
blocked.onclick()
assert.equal(blocked.unread,false)
console.log('Update letters OK')
