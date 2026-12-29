import { observations } from './data.js';
import { p06Step } from './progress.js';
import { nextMove } from './restore-day.js';
import { gardenMove } from './glass-garden.js';

// Plans contain only observation and experiment controls, never answer actions.
const pause=message=>({kind:'pause',message});
const action=(name,value='',message='관찰 중')=>({kind:'action',action:name,value:String(value),message});
export const playbackDelay=speed=>900/([.5,1,2].includes(speed)?speed:1);

export function playbackStep(id,d,cursor=0){
  if(!d)return pause('활동을 열어 줘');
  switch(id){
    case'p01':{
      if(d.current&&!d.found.includes(d.current))return pause('설명을 고를 차례');
      const next=observations.find(o=>!d.found.includes(o.id));
      return next?action('observe',next.id):pause('관찰 완료');
    }
    case'p02':case'p03':case'p05':case'p07':return pause('직접 선택하는 활동');
    case'p04':
      if(!d.ran)return pause('예상을 먼저 골라 줘');
      if(d.step<2)return action('experiment-advance',d.step+1,'시간 변화 관찰 중');
      if(!d.restored)return pause('달라진 것을 고를 차례');
      return pause('관찰 기록을 고를 차례');
    case'p06': // Each experiment runs on its own. Never choose a prediction, animal or reason for the class.
      return pause(p06Step(d)==='predict'?'예상을 먼저 골라 줘':'그림을 보고 직접 골라 줘');
    case'p08':{
      const next=['water','trees'].find(k=>!d.care.includes(k));
      if(next)return action('river-care',next,'한쪽 물가 돌보는 중');
      if(d.position>=100)return pause('달라진 곳을 누를 차례');
      return action('time-jump',Math.min(100,d.position+25),'두 물가의 시간 보내는 중');
    }
    case'p09':{
      const next=nextMove(d);
      return next.play?action('restore',next.play,'물가를 돌보는 중'):pause(next.pause);
    }
    case'p10':{
      if(d.phase!=='design')return pause('유리 속 생태계에서 시험해');
      const next=gardenMove(d);
      return next.play?action('garden',next.play,'유리 속 생태계 시험 중'):pause(next.pause);
    }
    default:return pause('직접 탐험해 봐');
  }
}
