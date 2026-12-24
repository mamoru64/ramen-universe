// Floating navigation over the upgrade list. The main tabs are always
// visible above the list, so the side buttons switch the sub-menu inside
// the current tab instead (its header scrolls away): production equipment
// <-> shop renovation, cooking <-> prep research, and the skill groups.
// The down button jumps to the last unlocked item, the frontier the player
// actually acts on, rather than the locked items at the very bottom.
;(()=>{
 const list=$('list'),top=$('navTop'),bottom=$('navBottom')
 function lastUnlocked(){
  const items=list.querySelectorAll('article:not(.locked)')
  return items[items.length-1]
 }
 function bottomTarget(){
  const el=lastUnlocked()
  if(!el)return list.scrollHeight
  return list.scrollTop+el.getBoundingClientRect().bottom-list.getBoundingClientRect().bottom
 }
 function sync(){
  top.disabled=list.scrollTop<=2
  bottom.disabled=bottomTarget()<=list.scrollTop+2
 }
 // Instant jumps: a smooth scroll can be cancelled by render() restoring
 // the scroll position, and the list is long in the late game.
 top.onclick=()=>{list.scrollTop=0;sync()}
 bottom.onclick=()=>{list.scrollTop=bottomTarget();sync()}
 function moveMenu(step){
  if(farmMode){
   farmTab^=1;farmRender()
  }else if(tab<2){
   choose(tab,selected[tab]^1)
  }else{
   scroll['perks'+perkGroup]=list.scrollTop
   perkGroup=(perkGroup+step+perkMenus.length)%perkMenus.length
   render();list.scrollTop=scroll['perks'+perkGroup]||0
  }
  chevSlide(list,step)
  requestAnimationFrame(sync)
 }
 $('navPrev').onclick=()=>moveMenu(-1)
 $('navNext').onclick=()=>moveMenu(1)
 list.addEventListener('scroll',sync,{passive:true})
 addEventListener('resize',sync)
 sync()
})()
