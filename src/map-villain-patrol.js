// A short loop around a building, with a pause to show off before turning back.
export function villainPatrol(now, phase=0){
 const t=((now+phase*743)%4100)/4100;
 const walk=t<.36||t>=.56&&t<.89;
 const part=t<.36?t/.36:t<.56?1:t<.89?1-(t-.56)/.33:0;
 const x=(.5-.5*Math.cos(part*Math.PI))*2-1;
 return {x,y:Math.sin(part*Math.PI)*(t<.56?1:-1),direction:t<.56?1:-1,step:walk?'walk':'showoff'};
}

// A patrol can move off the path. Aim from the walkable home towards the
// player, leaving room for the patrol's 40% of reach as well as the player.
export function encounterApproach(home, from, reach) {
  const dx = from.x - home.x, dy = from.y - home.y;
  const distance = Math.hypot(dx, dy);
  const step = Math.min(30, reach / 2);
  if (distance <= step) return { x: from.x, y: from.y };
  return { x: home.x + dx * step / distance, y: home.y + dy * step / distance };
}
