import {bindConceptFocus,emphasizeConcept} from './concept-focus.js';
const vocabulary={p01:['자라','번식','생물','특징'],p02:['생물','비생물 요소','생태계'],p03:['생산자','소비자','분해자','양분'],p04:['분해자','분해','비교'],p05:['먹히는 생물','먹는 생물','화살표'],p06:['한 갈래','여러 갈래','끊겼어','남았어'],p07:['오염','환경 변화','영향'],p08:['오염원','서식처','같은 조건','전후'],p09:['더러운 물','살 곳','먹이'],p10:['빛','물','흙','먹이 길','시험','고치는']};
const titles={p01:['살아가는 특징','자라는 생물','여러 특징 관찰'],p02:['생물','비생물 요소','함께 이루는 생태계'],p03:['생산자','소비자','분해자'],p04:['한 역할 변화','분해자의 역할','복원하고 비교'],p05:['식물 → 메뚜기','메뚜기 → 개구리·참새','먹히는 쪽 → 먹는 쪽'],p06:['사슬과 그물',
'메뚜기가 사라지면','남은 먹이 길'],p07:['오염 원인','환경 변화','생물의 영향'],p08:['변화 전','대책 실행','같은 조건 비교'],p09:['오염원 막기','살 곳 만들기','돌아온 생물'],p10:['요소와 먹이 길','변화 시험','고치고 확인']};
export function mountConceptRecall(modal,video,id,clip,reduced){
 modal._conceptRecallCleanup?.();
 const caption=document.createElement('p');caption.className='concept-caption';caption.setAttribute('role','status');caption.setAttribute('aria-live','polite');video.after(caption);
 const controller=new AbortController();let last=-1;
 const cues=clip.cues||[0,4,8];const at=t=>cues.reduce((n,c,i)=>t>=c?i:n,0);
 const update=()=>{const i=at(video.currentTime);if(i!==last){last=i;caption.innerHTML=emphasizeConcept(clip.lines[i],vocabulary[id]);}};
 video.addEventListener('timeupdate',update,{signal:controller.signal});video.addEventListener('seeked',update,{signal:controller.signal});update();
 const cleanupFocus=bindConceptFocus(modal,video,{steps:titles[id].map((term,i)=>({at:cues[i],term})),terms:vocabulary[id],caption,anchor:video,controls:false,reduced});
 if(video.textTracks[0])video.textTracks[0].mode='hidden';
 const cleanup=()=>{controller.abort();cleanupFocus();caption.remove();if(modal._conceptRecallCleanup===cleanup)modal._conceptRecallCleanup=null;};
 modal._conceptRecallCleanup=cleanup;modal.addEventListener('close',cleanup,{once:true,signal:controller.signal});
 return cleanup;
}
