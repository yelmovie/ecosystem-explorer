// Same map-space compositing contract across the science maps; each facade is traced on its own terrain art.
const facades = [[0, [[111,279],[110,257],[123,235],[138,226],[181,224],[207,241],[215,256],[209,291],[194,304],[127,304]], [[128,271,11,12],[185,274,11,12]], [176,245,'water']],
  [1, [[260,98],[257,66],[260,47],[280,27],[333,25],[355,35],[369,65],[365,100],[349,114],[284,113]], [[274,58,12,27],[300,51,15,29],[326,51,15,28],[347,59,10,25]], [316,85,'sprout']],
  [2, [[563,144],[569,114],[595,86],[606,81],[624,98],[646,122],[653,149],[638,160],[591,163]], [[600,127,11,15],[616,129,9,12]], [598,111,'web']],
  [3, [[632,265],[647,244],[706,237],[735,251],[741,273],[731,305],[713,321],[648,319],[637,294]], [[648,269,13,11],[671,271,15,11],[700,269,15,12]], [687,255,'water']],
  [4, [[321,388],[331,359],[331,336],[356,311],[436,305],[476,323],[487,349],[482,391],[449,408],[351,411]], [[349,362,13,19],[372,361,13,20],[448,360,15,18]], [385,324,'solar']]];
const meeting = [417,236,true];
const clamp01 = value => Math.min(1, Math.max(0, value));

function halo(ctx,x,y,r,color,opacity) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,`rgba(${color},${opacity})`);g.addColorStop(1,`rgba(${color},0)`);
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}

// Only a newly recorded clear passed from the activity flow animates. Restored art itself is derived from the save.
export function buildingReveal(reduced, ids=[]) {
  let start;
  return now => {
    start ??= now;
    const eased=clamp01((now-start-120)/1150);
    return id=>!reduced&&ids.includes(id)?1-(1-eased)**3:1;
  };
}
export function paintRestoredBuildings(ctx,{width,height,completed,progress=()=>1}) {
  // 2026-11-30: only soft warm light. The facade shades, window rectangles, line glyphs and leaf marks painted here before
  // read as stray shapes on the art; map-web.js now shows restoration with the dry layer, ropes and returning animals.
  const count=facades.reduce((n,[id])=>n+(completed(id)?progress(id):0),0);
  ctx.save();ctx.scale(width/850,height/478);
  let active=0;
  for(const [id,,,[x,y]] of facades){
    const on=completed(id),amount=on?progress(id):0;
    if(amount>0){ctx.save();ctx.globalAlpha=amount;halo(ctx,x,y+14,80,'255,211,114',.2);ctx.restore();}
    if(on&&amount<1){const glow=Math.sin(amount*Math.PI);halo(ctx,x,y,72,'255,220,137',.55*glow);active=Math.max(active,glow);}
  }
  // Light gathers in the common square as records accumulate, even when animation is disabled.
  if(count>0)halo(ctx,meeting[0],meeting[1],count===facades.length?130:Math.max(1,16*count),'255,222,141',.024*count+active*.14);
  ctx.restore();
}
