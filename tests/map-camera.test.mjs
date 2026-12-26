import test from 'node:test';
import assert from 'node:assert/strict';
import {bindMapCameraPointer,createMapCamera} from '../src/map-camera.js';
const player={x:840,y:470},bounds={width:1672,height:941},size=[1280,800];
const see=(c,p)=>({x:c.x+p.x*c.scale,y:c.y+p.y*c.scale});
const close=(a,b)=>assert.ok(Math.abs(a-b)<.05,`${a} versus ${b}`);
const same=(a,b)=>{close(a.x,b.x);close(a.y,b.y);};

test('overview fits the map; hand framing and magnification survive overview and a viewport resize',()=>{
 const c=createMapCamera(bounds);c.resize(...size,player);
 assert.ok(c.scale*bounds.width>size[0]&&c.scale*bounds.height>size[1]);
 const point={x:665,y:412};
 c.zoomAt(c.scale*1.4,point,{x:640,y:400},player);
 const center=c.world({x:640,y:400}),zoom=c.scale/Math.max(1280/1672,800/941);
 c.overview(player);
 assert.equal(c.mode,'overview');
 assert.ok(c.scale*bounds.width<=size[0]+.001&&c.scale*bounds.height<=size[1]+.001);
 c.resize(1050,760,player);
 c.overview(player);
 assert.equal(c.mode,'hand');same(c.world({x:525,y:380}),center);
 close(c.scale/Math.max(1050/1672,760/941),zoom);
 c.overview(player);c.follow(player);assert.equal(c.mode,'follow');
});

test('zoom holds the centered point between fingers and hand movement is immediate',()=>{
 const c=createMapCamera(bounds);c.resize(...size,player);
 const anchor={x:575,y:359},target={x:595,y:371},point=c.world(anchor);
 c.zoomAt(c.scale*1.4,point,target,player);
 same(see(c,point),target);
 const old={x:c.x,y:c.y};
 c.pan(old,26,-16,player);same(c,{x:old.x+26,y:old.y-16});
});

test('follow easing is frame-rate independent and reduced motion snaps immediately',()=>{
 const a=createMapCamera(bounds);const b=createMapCamera(bounds);const c=createMapCamera({...bounds,reduced:()=>true});
 for(const x of [a,b,c])x.resize(...size,player);
 const goal={x:956,y:530},start=a.x;
 a.update(goal,.04);b.update(goal,.02);b.update(goal,.02);c.update(goal,.001);
 same(a,b);assert.ok(a.x<start&&a.x>c.x);
 a.update(goal,3);same(a,c);
});

// 2026-12-26: when the map takes a touch over, the picture it landed on loses it first. That is not the finger leaving.
test('the map follows one finger to the end, and lets go when the finger is really lost',()=>{
 class Item extends EventTarget{}
 const real={window:globalThis.window,document:globalThis.document,Node:globalThis.Node},win=new EventTarget();
 Object.assign(globalThis,{window:win,document:new EventTarget(),Node:Item});
 try{
  const inner=new Item(),surface=Object.assign(new Item(),{classList:{add(){},remove(){}},contains:()=>true,getBoundingClientRect:()=>({left:0,top:0}),setPointerCapture(id){surface.took=id;}});
  const c=createMapCamera(bounds),taps=[];c.resize(...size,player);
  bindMapCameraPointer(surface,{camera:c,player:()=>player,blocked:()=>false,onStart(){},onMove(){},onTap:e=>taps.push(e.clientX)});
  const send=(type,target,x)=>{for(const at of [surface,win]){const e=new Event(type);Object.defineProperty(e,'target',{value:target});at.dispatchEvent(Object.assign(e,{pointerId:7,button:0,clientX:x,clientY:300}));}};
  const drag=()=>{surface.took=0;const from=c.x;send('pointerdown',inner,600);send('pointermove',inner,585);assert.equal(surface.took,7);send('lostpointercapture',inner,585);return from;};
  let from=drag();for(const x of [570,540,480,450])send('pointermove',surface,x);close(c.x,from-150);
  send('pointerup',surface,450);send('lostpointercapture',surface,450);send('pointermove',surface,300);close(c.x,from-150);
  for(const end of ['pointercancel','lostpointercapture']){from=drag();send(end,surface,585);send('pointermove',surface,500);close(c.x,from-15);}
  assert.deepEqual(taps,[],'a drag never walks');
  send('pointerdown',inner,600);send('pointerup',inner,602);assert.deepEqual(taps,[602],'a tap still does');
 }finally{Object.assign(globalThis,real);}
});
