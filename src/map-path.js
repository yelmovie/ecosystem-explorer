// Coordinates are traced against the visible walkways of ecology-map-v3.webp.
export const W = 960, H = 540;
const artPoint = ([x,y]) => ({ x:x/1672*W, y:y/941*H });
export const PLAZA = artPoint([814,469]);
const artRoutes = [
  [[814,469],[729,487],[627,511],[544,542],[471,589],[405,621],[323,632]],
  [[814,469],[762,421],[704,360],[649,302],[619,260],[623,233]],
  [[814,469],[880,432],[927,408],[973,374],[1034,346],[1095,329],[1166,311],[1190,299]],
  [[814,469],[903,492],[997,529],[1099,574],[1182,615],[1261,638],[1340,641]],
  [[814,469],[812,535],[813,573],[814,602]],
];
const routes = artRoutes.map(path=>path.map(artPoint));
const markers = [[322,449],[623,112],[1191,170],[1340,472],[815,705]].map(artPoint);
export const door = i => routes[i]?.at(-1);
export const markerPosition = i => ({ left:markers[i].x/W*100, top:markers[i].y/H*100 });
// The plaza-to-door walkway of a place (map-web.js lays its food-web rope along it).
export const routeLine = i => routes[i];
// A point on a place's walkway, `dist` map units back from its door towards the plaza (never past the walkway's middle).
export function beforeDoor(i, dist) {
  const path=routes[i].slice().reverse(), total=path.slice(1).reduce((n,p,k)=>n+Math.hypot(p.x-path[k].x,p.y-path[k].y),0);
  return alongPath(path, Math.min(dist,total/2));
}
// Stop on the actual walkway, not beside a moving sprite. The patrol moves
// up to 40% of reach from its home, leaving half the reach for the approach.
export function encounterApproach(home, from, reach) {
  return alongPath(routeOnPaths(from,home).reverse(), reach/2);
}
function alongPath(path, dist) {
  let left=dist;
  for(let k=1;k<path.length;k++){const a=path[k-1],b=path[k],len=Math.hypot(b.x-a.x,b.y-a.y);if(len===0)continue;if(left<=len)return {x:a.x+(b.x-a.x)*left/len,y:a.y+(b.y-a.y)*left/len};left-=len;}
  return {...path.at(-1)};
}
const segments = routes.flatMap((path,branch)=>path.slice(1).map((b,i)=>({a:path[i],b,branch,i})));
const radius = s => s.branch===2&&s.i>=2&&s.i<=4 ? 12 : 15;
const pointOnSegment = (p,{a,b}) => {
  const dx=b.x-a.x,dy=b.y-a.y;
  const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));
  const x=a.x+dx*t,y=a.y+dy*t;
  return {x,y,dist:Math.hypot(x-p.x,y-p.y)};
};
function nearest(p) {
  return segments.reduce((best,segment)=>{
    const hit=pointOnSegment(p,segment);
    return hit.dist<best.dist?{...hit,segment}:best;
  },{dist:Infinity});
}
export function walkable(p) {
  return Math.hypot(p.x-PLAZA.x,p.y-PLAZA.y)<26 ||
    segments.some(segment=>pointOnSegment(p,segment).dist<=radius(segment));
}
const within = ({x,y})=>({x,y});
export function routeOnPaths(from,target,{exact=false}={}) {
  const a=nearest(from),b=nearest(target);
  if(!exact&&b.dist>38&&!walkable(target))return [];
  const end=exact?target:within(b);
  if(a.segment.branch===b.segment.branch){
    const path=routes[a.segment.branch],i=a.segment.i,j=b.segment.i;
    const between=i<j?path.slice(i+1,j+1):i>j?path.slice(j+1,i+1).reverse():[];
    return [within(a),...between,end];
  }
  const up=routes[a.segment.branch].slice(0,a.segment.i+1).reverse();
  const down=routes[b.segment.branch].slice(1,b.segment.i+1);
  return [within(a),...up,...down,end];
}
