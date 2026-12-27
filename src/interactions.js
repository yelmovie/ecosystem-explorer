// Pointer events work with fingers, pens and mice. Tap alternatives stay in the UI.
// 2026-12-22: a finger that bounces, or a child who taps one spot again and again, sends taps a fraction of a second
// apart. The later ones landed on whatever the first had just put there: they undid the pick, chose on the next screen,
// or pressed a button in a dialog that had only just opened. A tap on another spot (the second organism of a link) is
// never dropped, and neither are keyboard presses or the teacher's auto-play (detail 0).
export const bounced = (e, last) => e.detail > 0 && e.timeStamp - last.t < 300 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 40;
// A resting primary touch can still produce a native click. Only the p08 picture
// counts that click as an observation. Leave the hold-to-compare button alone.
function guardRiverObservation(win){
  let first=null, ignored=null;
  const spot=e=>e.target.closest?.('[data-action="time-read"]');
  win.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch')return;
    if(!e.isPrimary){if(first)first.shared=true;return;}
    ignored=null;
    const target=spot(e);
    first=target?{id:e.pointerId,target,at:e.timeStamp,shared:false}:null;
  },true);
  const finish=e=>{
    if(!first||first.id!==e.pointerId)return;
    if(first.shared||e.type==='pointercancel'||e.timeStamp-first.at>1000){
      ignored={target:first.target,at:e.timeStamp};
    }
    first=null;
  };
  win.addEventListener('pointerup',finish,true);
  win.addEventListener('pointercancel',finish,true);
  win.addEventListener('click',e=>{
    if(!ignored||!e.isTrusted||!e.detail||e.pointerType&&e.pointerType!=='touch')return;
    if(e.timeStamp-ignored.at<500&&spot(e)===ignored.target){e.preventDefault();e.stopImmediatePropagation();}
    ignored=null;
  },true);
}
// 2026-12-27: a browser sends a click only for the first finger on the screen. While a palm rests there, a short steady press of another
// finger is passed on as one click. It listens at the very end, so whatever stops its own pointerdown (map attack, direction keys) is left alone.
export function passFingerTaps(win){
  guardRiverObservation(win);
  const taps=new Map();let passedAt=-Infinity;
  win.addEventListener('pointerdown',e=>{passedAt=-Infinity;if(!e.isPrimary&&!e.button)taps.set(e.pointerId,{on:e.target,x:e.clientX,y:e.clientY,at:e.timeStamp});});
  win.addEventListener('pointercancel',e=>taps.delete(e.pointerId));
  win.addEventListener('pointerup',e=>{
    const tap=taps.get(e.pointerId);taps.delete(e.pointerId);
    // 9px is where a drag starts; a longer rest is a palm.
    if(!tap||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>=9||e.timeStamp-tap.at>1000||!tap.on.isConnected||tap.on.closest?.(':disabled'))return;
    passedAt=e.timeStamp;
    tap.on.dispatchEvent(new win.MouseEvent('click',{bubbles:true,cancelable:true,composed:true,view:win,detail:1,clientX:tap.x,clientY:tap.y}));
  });
  // Should a browser send its own click for that release after all, it is the same press.
  win.addEventListener('click',e=>{if(e.isTrusted&&e.detail&&e.timeStamp-passedAt<500){passedAt=-Infinity;e.preventDefault();e.stopImmediatePropagation();}},true);
}
// The p04 and p08 before-photo buttons do not reliably get :active on touch.
function mountPhotoComparison(){
  let held=null;
  const release=()=>{
    if(!held)return;
    delete held.photo.dataset.comparing;
    held=null;
  };
  document.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.pointerType!=='touch'||held)return;
    const photo=e.target.closest('.first-photo');
    if(!photo)return;
    held={photo,id:e.pointerId};
    photo.dataset.comparing='true';
  },true);
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    document.addEventListener(type,e=>{if(held?.id===e.pointerId)release();},true);
  }
  window.addEventListener('blur',release);
  window.addEventListener('hashchange',release);
}
export function mountInteractions({app,applyDrop,connectDrop,onScrub,onLens}) {
  mountPhotoComparison();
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
