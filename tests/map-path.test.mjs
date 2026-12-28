import test from 'node:test';
import assert from 'node:assert/strict';
import { encounterApproach } from '../src/map-encounters.js';
import { villainPatrol } from '../src/map-villain-patrol.js';
import { beforeDoor, door, PLAZA, routeOnPaths, walkable } from '../src/map-path.js';

test('the painted path network connects the plaza and every location in both directions', () => {
  const stops=[PLAZA,...Array.from({length:5},(_,i)=>door(i))];
  for(const from of stops)for(const destination of stops){
    const route=routeOnPaths(from,destination,{exact:true});
    assert.deepEqual(route.at(-1),destination);
    let last=from;
    for(const next of route){
      const steps=Math.max(1,Math.ceil(Math.hypot(next.x-last.x,next.y-last.y)));
      for(let i=0;i<=steps;i++){
        assert.ok(walkable({x:last.x+(next.x-last.x)*i/steps,y:last.y+(next.y-last.y)*i/steps}),
          'the route must stay on the walkable path at turns and bridges');
      }
      last=next;
    }
  }
});

test('a tap on distant water does not send the explorer across it', () => {
  const river={x:548,y:110};
  assert.equal(walkable(river),false);
  assert.deepEqual(routeOnPaths(PLAZA,river),[]);
});

test('a single tap on a patrolling villain gives a reachable stop on every walkway', () => {
  const reach = 53, radius = .4 * reach;
  const starts = [PLAZA, ...Array.from({length: 5}, (_,i) => door(i))];
  for (let i=0; i<5; i++) {
    const home = beforeDoor(i,58);
    for (const from of starts) {
      const stop = routeOnPaths(from,encounterApproach(home,from,reach)).at(-1);
      assert.ok(stop && walkable(stop), 'no valid stop on walkway ' + i);
      for (let t=0; t<4100; t+=50) {
        const patrol = villainPatrol(t,i);
        const x = home.x + radius * patrol.x, y = home.y + radius * .28 * patrol.y;
        assert.ok(Math.hypot(stop.x-x,stop.y-y)<=reach, 'out of reach on walkway ' + i);
      }
    }
  }
});
