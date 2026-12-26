// Pointer events work with fingers, pens and mice. Tap alternatives stay in the UI.
// 2026-12-22: a finger that bounces, or a child who taps one spot again and again, sends taps a fraction of a second
// apart. The later ones landed on whatever the first had just put there: they undid the pick, chose on the next screen,
// or pressed a button in a dialog that had only just opened. A tap on another spot (the second organism of a link) is
// never dropped, and neither are keyboard presses or the teacher's auto-play (detail 0).
export const bounced = (e, last) => e.detail > 0 && e.timeStamp - last.t < 300 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 40;
export function mountInteractions({app,applyDrop,connectDrop,onScrub,onLens}) {
  // 2026-12-26: each finger keeps its own drag. A palm resting on the tablet comes first, so the finger that drags is often not the primary one.
  const drags=new Map();let suppressedUntil=0;
  const clear=drag=>{
    if(!drag)return;
    drag.ghost?.remove();drag.wire?.remove();drag.source.classList.remove('dragging');
    document.querySelectorAll('.drop-ready').forEach(e=>e.classList.remove('drop-ready'));
    try{if(drag.source.hasPointerCapture(drag.id))drag.source.releasePointerCapture(drag.id);}catch{}
    drags.delete(drag.id);
  };
  document.addEventListener('pointerdown',e=>{
    if(e.button!==0||document.querySelector('dialog[open]'))return;
    const source=e.target.closest('[data-drag],button.web-node,.time-scene:not([data-reading])');
    if(!source||!app.contains(source)||source.getAttribute('aria-disabled')==='true')return; // shut until the clue is looked at again
    if([...drags.values()].some(d=>d.source===source))return; // a second finger never moves what is already held
    const drag={source,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,kind:source.dataset.drag|| (source.classList.contains('time-scene')?'scrub':'edge')};
    drags.set(e.pointerId,drag);source.setPointerCapture(e.pointerId);
    if(drag.kind==='scrub'){e.preventDefault();onScrub(e.clientX,source);}
  });
  document.addEventListener('pointermove',e=>{
    const drag=drags.get(e.pointerId);if(!drag)return;
    if(drag.kind==='scrub'){onScrub(e.clientX,drag.source);return;}
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
    e.preventDefault();
    if(!drag.moved){
      drag.moved=true;drag.source.classList.add('dragging');
      if(drag.kind==='edge'){
        const ns='http://www.w3.org/2000/svg';drag.wire=document.createElementNS(ns,'svg');drag.wire.classList.add('drag-wire');
        const line=document.createElementNS(ns,'line');line.setAttribute('x1',drag.x);line.setAttribute('y1',drag.y);drag.wire.append(line);document.body.append(drag.wire);
      }else{
        drag.ghost=drag.source.cloneNode(true);drag.ghost.removeAttribute('id');drag.ghost.className=`drag-ghost ${drag.kind}-ghost`;drag.ghost.setAttribute('aria-hidden','true');document.body.append(drag.ghost);
      }
    }
    if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';}
    if(drag.wire){drag.wire.firstChild.setAttribute('x2',e.clientX);drag.wire.firstChild.setAttribute('y2',e.clientY);}
    document.querySelectorAll('.drop-ready').forEach(n=>n.classList.remove('drop-ready'));
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drop],button.web-node');
    if(target&&target!==drag.source&&(drag.kind==='edge'?target.dataset.action===drag.source.dataset.action:target.dataset.drop===drag.kind))target.classList.add('drop-ready');
  },{passive:false});
  document.addEventListener('pointerup',e=>{
    const drag=drags.get(e.pointerId);if(!drag)return;
    const {source,kind,moved}=drag;
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drop],button.web-node');
    const item=source.dataset.item,action=source.dataset.action,value=source.dataset.value;
    clear(drag);
    if(kind==='scrub'||moved)suppressedUntil=Date.now()+400;
    if(kind==='lens'){onLens(e.clientX,e.clientY,moved);return;}
    if(!moved)return;
    if(kind==='edge'&&target&&target!==source&&target.dataset.action===action)connectDrop(value,target.dataset.value);
    else if(target?.dataset.drop===kind)applyDrop(kind,item,target.dataset.group,[e.clientX,e.clientY]);
  });
  document.addEventListener('pointercancel',e=>clear(drags.get(e.pointerId)));
  window.addEventListener('hashchange',()=>drags.forEach(clear));
  return {isSuppressed:()=>Date.now()<suppressedUntil};
}
